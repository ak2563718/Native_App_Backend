import express from 'express'
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { deleteAllNotification, deleteOneNotification, getAllNotification, getSingleNotification, unReadNotificationCourn, updateAllNotificationStatus, updateNotificationStatus } from '../controllers/notification.Controller.js';

const router = express.Router()
router.get('/notification', authMiddleware, getAllNotification)
router.get('/notification/:id', authMiddleware, getSingleNotification)
router.patch('/notification/:id/read', authMiddleware, updateNotificationStatus)
router.patch('/notification/readall', authMiddleware, updateAllNotificationStatus)
router.get('/notification/unreadcount', authMiddleware, unReadNotificationCourn)
router.delete('/notification/:id', authMiddleware, deleteOneNotification)
router.delete('/notification', authMiddleware, deleteAllNotification)

export default router;