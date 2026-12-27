const { query } = require('../config/database');

async function logActivity(req, action, entityType = '', entityId = null, details = {}) {
  try {
    await query(
      `INSERT INTO activity_logs(user_id, action, entity_type, entity_id, details, ip_address)
       VALUES($1,$2,$3,$4,$5::jsonb,$6)`,
      [req.user?.id || req.user?._id || null, action, entityType, entityId,
       JSON.stringify(details), req.ip || null]
    );
  } catch (error) {
    console.error('No se pudo registrar actividad:', error.message);
  }
}
module.exports = { logActivity };
