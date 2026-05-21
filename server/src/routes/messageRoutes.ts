import { Router } from 'express';
import {
    sendMessage,
    getConversation,
    getConversations,
    markMessageAsRead,
    markConversationAsRead,
    getUnreadMessageCount,
} from '../controllers/messageController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateSendMessage } from '../middlewares/validationMiddleware.js';

const router = Router();

router.post('/', protect, validateSendMessage, sendMessage);
router.get('/', protect, getConversations);
router.get('/unread-count', protect, getUnreadMessageCount);
router.get('/:userId', protect, getConversation);
router.put('/:userId/read-all', protect, markConversationAsRead);
router.put('/:id/read', protect, markMessageAsRead);

export default router;
