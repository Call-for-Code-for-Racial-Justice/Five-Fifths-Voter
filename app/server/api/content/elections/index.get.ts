export default defineEventHandler((event) => {
  const { state, upcoming } = getQuery(event);
  if (typeof state !== "string" || !state) {
    throw createError({ statusCode: 400, statusMessage: "state is required" });
  }
  return listElections({ state, upcoming: upcoming === "true" });
});
