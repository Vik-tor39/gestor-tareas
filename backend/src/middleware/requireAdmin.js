function requireAdmin(req, res, next) {
  const roles = req.auth?.realm_access?.roles || [];
  if (!roles.includes('admin')) {
    return res.status(403).json({ error: 'Rol insuficiente' });
  }
  next();
}

module.exports = requireAdmin;
