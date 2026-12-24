const jwt = require("jsonwebtoken");
const connectDatabase = require("../config/database");
const { query } = connectDatabase;
function readToken(req) {
 const cookieName=process.env.COOKIE_NAME||"sii_token";
 return req.cookies?.[cookieName] || (req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7).trim() : null);
}
async function loadUser(req, token) {
 const decoded=jwt.verify(token,process.env.JWT_SECRET);
 const {rows}=await query("SELECT id,name,email,role,is_active FROM users WHERE id=$1",[decoded.id]);
 const user=rows[0];
 if(!user||!user.is_active){const e=new Error("La cuenta no existe o está desactivada");e.statusCode=401;throw e;}
 req.user={_id:user.id,id:user.id,name:user.name,email:user.email,role:user.role,isActive:user.is_active};
}
async function protect(req,res,next){try{const token=readToken(req);if(!token)return res.status(401).json({success:false,message:"Debes iniciar sesión"});await loadUser(req,token);next();}catch(e){if(["JsonWebTokenError","TokenExpiredError"].includes(e.name)){e.statusCode=401;e.message="Sesión inválida o expirada";}next(e);}}
async function optionalAuth(req,res,next){try{const token=readToken(req);if(token)await loadUser(req,token);next();}catch(e){req.user=undefined;next();}}
function authorize(...roles){return(req,res,next)=>{if(!req.user||!roles.includes(req.user.role))return res.status(403).json({success:false,message:"No tienes permisos para realizar esta acción"});next();};}
module.exports={protect,optionalAuth,authorize};
