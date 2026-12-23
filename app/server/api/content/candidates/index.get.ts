export default defineEventHandler(async (event) => {
  const { race } = getQuery(event);
  if (typeof race !== "string" || !race) {
    throw createError({ statusCode: 400, statusMessage: "race is required" });
  }
  const candidates = await listCandidates(race);
  cacheContentResponse(event);
  return candidates;
});
