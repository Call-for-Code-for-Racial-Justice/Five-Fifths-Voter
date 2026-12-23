export default defineEventHandler(async (event) => {
  const { race } = getQuery(event);
  const candidate = await getCandidate(
    getRouterParam(event, "id", { decode: true }) ?? "",
    typeof race === "string" ? race : undefined,
  );
  if (!candidate) throw createError({ statusCode: 404, statusMessage: "candidate not found" });
  cacheContentResponse(event);
  return candidate;
});
