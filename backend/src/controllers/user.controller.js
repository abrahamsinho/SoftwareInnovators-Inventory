const { query } = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination } = require('../utils/pagination');
exports.list = asyncHandler(async (req,res) => {
 const {page,limit,offset}=getPagination(req.query);
 const search=String(req.query.search||'').trim().slice(0,100); const values=[]; let where='';
 if(search){values.push(`%${search}%`);where=`WHERE name ILIKE $1 OR email ILIKE $1`;}
 const count=await query(`SELECT COUNT(*)::int total FROM users ${where}`,values);
 values.push(limit,offset);
 const data=await query(`SELECT id,name,email,role,is_active,created_at,updated_at FROM users ${where} ORDER BY created_at DESC LIMIT $${values.length-1} OFFSET $${values.length}`,values);
 res.json({success:true,data:{users:data.rows},pagination:{total:count.rows[0].total,page,limit,pages:Math.ceil(count.rows[0].total/limit)}});
});
exports.update = asyncHandler(async(req,res)=>{
 const allowedRoles=['user','admin']; const sets=[],values=[];
 if(req.body.role!==undefined){if(!allowedRoles.includes(req.body.role))return res.status(400).json({success:false,message:'Rol inválido'});if(req.params.id===req.user.id&&req.body.role!=='admin')return res.status(400).json({success:false,message:'No puedes quitarte tu propio rol de administrador'});values.push(req.body.role);sets.push(`role=$${values.length}`);}
 if(req.body.isActive!==undefined){if(typeof req.body.isActive!=='boolean')return res.status(400).json({success:false,message:'isActive debe ser booleano'});if(req.params.id===req.user.id&&req.body.isActive===false)return res.status(400).json({success:false,message:'No puedes desactivar tu propia cuenta'});values.push(req.body.isActive);sets.push(`is_active=$${values.length}`);}
 if(!sets.length)return res.status(400).json({success:false,message:'Envía role o isActive'});
 values.push(req.params.id);const {rows}=await query(`UPDATE users SET ${sets.join(',')},updated_at=NOW() WHERE id=$${values.length} RETURNING id,name,email,role,is_active,created_at,updated_at`,values);
 if(!rows[0])return res.status(404).json({success:false,message:'Usuario no encontrado'});
 res.json({success:true,data:{user:rows[0]}});
});
