const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activity');
const safeUser = u => ({ id:u.id, _id:u.id, name:u.name, email:u.email, role:u.role, isActive:u.is_active ?? true, createdAt:u.created_at });
const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
const cookieOptions = () => ({ httpOnly:true, secure:process.env.NODE_ENV==='production', sameSite:process.env.NODE_ENV==='production'?'none':'lax', path:'/' });
const setCookie = (res, token) => res.cookie(process.env.COOKIE_NAME||'sii_token', token, { ...cookieOptions(), maxAge: 86400000 });
exports.register = asyncHandler(async (req,res) => {
  const name=String(req.body.name||'').trim(), email=String(req.body.email||'').trim().toLowerCase(), password=req.body.password;
  if(name.length<2||name.length>100) return res.status(400).json({success:false,message:'El nombre debe tener entre 2 y 100 caracteres'});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({success:false,message:'Correo electrónico inválido'});
  if(typeof password!=='string'||password.length<8||password.length>72) return res.status(400).json({success:false,message:'La contraseña debe tener entre 8 y 72 caracteres'});
  const hash=await bcrypt.hash(password,12);
  try {
    const {rows}=await query('INSERT INTO users(name,email,password) VALUES($1,$2,$3) RETURNING id,name,email,role,is_active,created_at',[name,email,hash]);
    setCookie(res,tokenFor(rows[0].id)); req.user={id:rows[0].id}; await logActivity(req,'user.registered','user',rows[0].id);
    res.status(201).json({success:true,message:'Usuario registrado correctamente',data:{user:safeUser(rows[0])}});
  } catch(e) { if(e.code==='23505') return res.status(409).json({success:false,message:'El correo ya está registrado'}); throw e; }
});
exports.login = asyncHandler(async(req,res)=>{
  const email=String(req.body.email||'').trim().toLowerCase(), password=req.body.password;
  const {rows}=await query('SELECT id,name,email,password,role,is_active,created_at FROM users WHERE email=$1',[email]); const u=rows[0];
  if(!u||!u.is_active||typeof password!=='string'||!(await bcrypt.compare(password,u.password))) return res.status(401).json({success:false,message:'Correo o contraseña incorrectos'});
  setCookie(res,tokenFor(u.id)); req.user={id:u.id}; await logActivity(req,'user.login','user',u.id);
  res.json({success:true,message:'Sesión iniciada correctamente',data:{user:safeUser(u)}});
});
exports.logout=asyncHandler(async(req,res)=>{res.clearCookie(process.env.COOKIE_NAME||'sii_token',cookieOptions());res.json({success:true,message:'Sesión cerrada correctamente'});});
exports.me=asyncHandler(async(req,res)=>res.json({success:true,data:{user:req.user}}));
exports.safeUser=safeUser;
exports.tokenFor=tokenFor;
exports.setCookie=setCookie;
