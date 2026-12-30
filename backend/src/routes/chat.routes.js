const router = require('express').Router();
const controller = require('../controllers/chat.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

router.use(protect);

router.get('/mine', controller.getMine);
router.post('/mine/messages', validate(['message']), controller.sendMine);

router.get('/conversations', authorize('admin'), controller.listConversations);
router.get('/conversations/:conversationId', authorize('admin'), controller.getConversation);
router.post('/conversations/:conversationId/messages', authorize('admin'), validate(['message']), controller.sendAdmin);
router.patch('/conversations/:conversationId', authorize('admin'), validate(['status']), controller.updateConversation);

module.exports = router;
