export function optionalAuth(req, _res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return next();
  }

  // Add token verification later if you secure private endpoints.
  return next();
}
