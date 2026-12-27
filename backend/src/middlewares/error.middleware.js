function notFound(req, res, next) {
  const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';
  if (err.code === '23505') { statusCode = 409; message = 'Ya existe un registro con ese dato'; }
  else if (err.code === '23503') { statusCode = 400; message = 'La referencia indicada no existe o está relacionada con otros registros'; }
  else if (err.code === '22P02') { statusCode = 400; message = 'Identificador o dato con formato inválido'; }
  else if (['JsonWebTokenError', 'TokenExpiredError'].includes(err.name)) { statusCode = 401; message = 'Sesión inválida o expirada'; }
  else if (err.type === 'entity.too.large') { statusCode = 413; message = 'El contenido enviado supera el tamaño permitido'; }
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(statusCode).json({ success: false, message, ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {}) });
}
module.exports = { notFound, errorHandler };
