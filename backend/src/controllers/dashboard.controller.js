const { query } = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
exports.summary = asyncHandler(async(req,res)=>{
 const [users,projects,prototypes,requests,statuses,activity]=await Promise.all([
  query('SELECT COUNT(*)::int total, COUNT(*) FILTER (WHERE is_active)::int active FROM users'),
  query('SELECT COUNT(*)::int total, COUNT(*) FILTER (WHERE is_published)::int published FROM projects'),
  query('SELECT COUNT(*)::int total, COUNT(*) FILTER (WHERE status=\'draft\')::int drafts, COUNT(*) FILTER (WHERE status=\'ready\')::int ready FROM prototypes'),
  query('SELECT COUNT(*)::int total, COUNT(*) FILTER (WHERE status=\'pending\')::int pending FROM requests'),
  query('SELECT status,COUNT(*)::int total FROM requests GROUP BY status ORDER BY status'),
  query(`SELECT a.id,a.action,a.entity_type,a.entity_id,a.details,a.created_at,u.name AS user_name
         FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT 10`)
 ]);
 res.json({success:true,data:{users:users.rows[0],projects:projects.rows[0],prototypes:prototypes.rows[0],requests:requests.rows[0],requestsByStatus:statuses.rows,recentActivity:activity.rows}});
});
exports.activity = asyncHandler(async(req,res)=>{
 const page=Math.max(1,parseInt(req.query.page,10)||1),limit=Math.min(100,Math.max(1,parseInt(req.query.limit,10)||20)),offset=(page-1)*limit;
 const [count,data]=await Promise.all([
  query('SELECT COUNT(*)::int total FROM activity_logs'),
  query(`SELECT a.*,u.name AS user_name,u.email AS user_email FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT $1 OFFSET $2`,[limit,offset])
 ]);
 res.json({success:true,data:{activity:data.rows},pagination:{total:count.rows[0].total,page,limit,pages:Math.ceil(count.rows[0].total/limit)}});
});
