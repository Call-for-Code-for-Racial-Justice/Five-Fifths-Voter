/* eslint no-undef: 0 */
describe("retired service worker", () => {
  it("should clear old caches and unregister itself", () => {
    cy.request("/service-worker.js").its("headers.content-type").should("contain", "javascript");
    cy.visit("/");
    // Times out if the worker or the cache never goes away
    cy.window().then({ timeout: 10000 }, async (win) => {
      const { serviceWorker } = win.navigator;
      await win.caches.open("old-precache");
      await serviceWorker.register("/service-worker.js");
      while ((await serviceWorker.getRegistrations()).length || (await win.caches.keys()).length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    });
  });
});
