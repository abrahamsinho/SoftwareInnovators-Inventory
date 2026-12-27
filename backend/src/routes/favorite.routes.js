const router=require('express').Router();
const {protect}=require('../middlewares/auth.middleware');
const {query}=require('../config/database');
const run=fn=>(req,res,next)=>fn(req,res).catch(next);
router.use(protect);
router.get('/',run(async(req,res)=>{const {rows}=await query('SELECT project_id FROM favorites WHERE user_id=$1',[req.user.id]);res.json({success:true,data:{ids:rows.map(r=>r.project_id)}});}));
router.put('/:id',run(async(req,res)=>{await query('INSERT INTO favorites(user_id,project_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[req.user.id,req.params.id]);res.json({success:true});}));
router.delete('/:id',run(async(req,res)=>{await query('DELETE FROM favorites WHERE user_id=$1 AND project_id=$2',[req.user.id,req.params.id]);res.json({success:true});}));
module.exports=router;
