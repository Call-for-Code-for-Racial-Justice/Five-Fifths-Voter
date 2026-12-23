/* eslint no-undef: 0 */
const primaryRace = "Governor — Democratic Primary 2026";
const get = (url, qs) => cy.request({ url, qs, failOnStatusCode: false });

describe("content api", () => {
  it("should return a procedure for a state in any case", () => {
    for (const state of ["ga", "GA"]) {
      get(`/api/content/procedures/${state}`).then(({ status, body }) => {
        expect(status).to.eq(200);
        expect(body.region).to.eq("Georgia");
      });
    }
    get("/api/content/procedures/zz").its("status").should("eq", 404);
  });

  it("should list elections for a state by date", () => {
    get("/api/content/elections", { state: "ga" }).then(({ status, body }) => {
      expect(status).to.eq(200);
      const dates = body.map(e => e.date);
      expect(dates).to.include.members(["2026-05-19", "2026-06-16", "2026-11-03"]);
      expect(dates).to.deep.eq([...dates].sort());
      expect(body.every(e => e.region_code === "GA")).to.eq(true);
    });
    get("/api/content/elections", { state: "zz" }).its("body").should("deep.eq", []);
    get("/api/content/elections").its("status").should("eq", 400);
  });

  it("should leave past elections out of upcoming", () => {
    get("/api/content/elections", { state: "ga", upcoming: true }).then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body.map(e => e.fiveFifthsId)).not.to.include("ga-2026-midterms-primary");
    });
  });

  it("should return one election", () => {
    get("/api/content/elections/ga-2026-midterms").its("body.date").should("eq", "2026-11-03");
    get("/api/content/elections/nope").its("status").should("eq", 404);
  });

  it("should list candidates for a race in ballot order", () => {
    get("/api/content/candidates", { race: primaryRace }).then(({ status, body }) => {
      expect(status).to.eq(200);
      expect(body).to.have.length(7);
      const order = body.map(c => c.ballot_order);
      expect(order).to.deep.eq([...order].sort((a, b) => a - b));
    });
    get("/api/content/candidates", { race: "nope" }).its("body").should("deep.eq", []);
    get("/api/content/candidates").its("status").should("eq", 400);
  });

  it("should return one candidate, in a given race when asked", () => {
    const url = "/api/content/candidates/keisha-lance-bottoms";
    for (const race of [primaryRace, "ga-governor-2026"]) {
      get(url, { race }).its("body.race_id").should("eq", race);
    }
    get(url).its("body.name").should("eq", "Keisha Lance Bottoms");
    get(url, { race: "ga-senate-2026" }).its("status").should("eq", 404);
    get("/api/content/candidates/nope").its("status").should("eq", 404);
  });
});
