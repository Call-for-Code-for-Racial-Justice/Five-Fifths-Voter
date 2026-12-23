/* eslint no-undef: 0 */
const details = "/journey/election/five-fifths-details";
const visitAs = (state, url) =>
  cy.visit(url, { onBeforeLoad: win => win.localStorage.setItem("usa-state", state) });

describe("content pages", () => {
  it("should show state procedures without downloading a database", () => {
    cy.intercept(/sqlite|__nuxt_content/, cy.spy().as("database"));
    visitAs("ga", "/journey/register");
    cy.get("[href=\"https://gjp.org/voting/\"]").should("exist");
    visitAs("ga", "/journey/mailInBallot");
    cy.get("[href=\"https://georgia.gov/vote-absentee-ballot\"]").should("exist");
    visitAs("ga", "/journey/ballotReturn");
    cy.get("[href=\"https://sos.ga.gov/county-elections-offices\"]").should("exist");
    cy.get("@database").should("not.have.been.called");
  });

  it("should use national links when there is no state", () => {
    cy.visit("/journey/register");
    cy.get("[href=\"https://www.vote.org/register-to-vote/\"]").should("exist");
  });

  it("should show the next election on the vote page", () => {
    cy.fixture("upcoming-election.json").then((election) => {
      cy.intercept("GET", "/api/content/elections?*", [election]);
    });
    visitAs("ga", "/journey/voteInPerson");
    cy.contains("Test Upcoming Election");
    cy.get("#i-voted").should("exist");
  });

  it("should ask voters to check back when no election is coming up", () => {
    cy.intercept("GET", "/api/content/elections?*", []);
    visitAs("ga", "/journey/voteInPerson");
    cy.contains("Check back closer to election day");
    cy.get("#i-voted").should("not.exist");
  });

  it("should go from an election to a race to a candidate", () => {
    cy.visit(`${details}/ga-2026-midterms-primary`);
    cy.contains("a", "Governor — Democratic Primary 2026").click();
    cy.contains("7 candidates");
    cy.get("[href$=\"/amanda-duffy\"]").click();
    cy.contains("Amanda Duffy");
    cy.get("[href*=\"pbs.org/video/georgia-governors-race-democrats\"]").should("exist");
  });

  it("should render a candidate on the server and support links without a race", () => {
    cy.request(`${details}/ga-2026-midterms/ga-governor-2026/keisha-lance-bottoms`)
      .its("body").should("contain", "Keisha Lance Bottoms");
    cy.visit(`${details}/ga-2026-midterms/r/keisha-lance-bottoms`);
    cy.contains("Keisha Lance Bottoms");
  });

  it("should say when a candidate or race is not found", () => {
    cy.visit(`${details}/ga-2026-midterms/ga-governor-2026/nope`);
    cy.contains("Candidate not found.");
    cy.visit(`${details}/ga-2026-midterms/nope`);
    cy.contains("No candidates found");
  });
});
