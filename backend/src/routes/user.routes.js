const router=require('express').Router();const controller=require('../controllers/user.controller');const {protect,authorize}=require('../middlewares/auth.middleware');
router.get('/',protect,authorize('admin'),controller.list);
router.patch('/:id',protect,authorize('admin'),controller.update);
module.exports=router;
