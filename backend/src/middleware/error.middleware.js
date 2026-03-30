export function notFoundHandler(_req, res) {
  return res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
  console.error(err);

  const status = err.statusCode || 500;
  const message = err.message || "Internal server error";

  return res.status(status).json({ error: message });
}
