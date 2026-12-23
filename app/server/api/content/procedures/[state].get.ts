export default defineEventHandler(async (event) => {
  const procedure = await getProcedure(getRouterParam(event, "state", { decode: true }) ?? "");
  if (!procedure) throw createError({ statusCode: 404, statusMessage: "procedure not found" });
  cacheContentResponse(event);
  return procedure;
});
