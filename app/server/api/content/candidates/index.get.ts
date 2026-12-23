export default defineEventHandler((event) => {
  const { race } = getQuery(event);
  if (typeof race !== "string" || !race) {
    throw createError({ statusCode: 400, statusMessage: "race is required" });
  }
  return listCandidates(race);
});
