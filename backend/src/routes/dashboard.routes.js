const router=require('express').Router();const controller=require('../controllers/dashboard.controller');const {protect,authorize}=require('../middlewares/auth.middleware');
router.get('/summary',protect,authorize('admin'),controller.summary);
router.get('/activity',protect,authorize('admin'),controller.activity);
module.exports=router;
