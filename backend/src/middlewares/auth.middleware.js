const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
function readToken(req) {
  const name = process.env.COOKIE_NAME || 'sii_token';
  return req.cookies?.[name] || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7).trim() : null);
}
async function loadUser(req, token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const { rows } = await query('SELECT id,name,email,role,is_active FROM users WHERE id=$1', [decoded.id]);
  const u = rows[0];
  if (!u || !u.is_active) { const e = new Error('La cuenta no existe o está desactivada'); e.statusCode = 401; throw e; }
  req.user = { _id: u.id, id: u.id, name: u.name, email: u.email, role: u.role, isActive: u.is_active };
}
async function protect(req, res, next) {
  try { const token = readToken(req); if (!token) return res.status(401).json({ success: false, message: 'Debes iniciar sesión' }); await loadUser(req, token); next(); }
  catch (e) { if (['JsonWebTokenError','TokenExpiredError'].includes(e.name)) { e.statusCode = 401; e.message = 'Sesión inválida o expirada'; } next(e); }
}
async function optionalAuth(req, res, next) {
  try { const token = readToken(req); if (token) await loadUser(req, token); next(); } catch (_) { req.user = undefined; next(); }
}
function authorize(...roles) { return (req,res,next) => req.user && roles.includes(req.user.role) ? next() : res.status(403).json({success:false,message:'No tienes permisos para realizar esta acción'}); }
module.exports = { protect, optionalAuth, authorize };
