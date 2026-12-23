export default defineEventHandler(async (event) => {
  const election = await getElection(getRouterParam(event, "id", { decode: true }) ?? "");
  if (!election) throw createError({ statusCode: 404, statusMessage: "election not found" });
  cacheContentResponse(event);
  return election;
});
