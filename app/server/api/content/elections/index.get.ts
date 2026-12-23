export default defineEventHandler(async (event) => {
  const { state, upcoming } = getQuery(event);
  if (typeof state !== "string" || !state) {
    throw createError({ statusCode: 400, statusMessage: "state is required" });
  }
  const elections = await listElections({ state, upcoming: upcoming === "true" });
  cacheContentResponse(event);
  return elections;
});
