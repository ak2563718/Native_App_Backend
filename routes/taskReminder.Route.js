import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { deleteReminder, scheduleReminder } from '../controllers/taskReminder.Controller.js';

const router = express.Router();
router.patch("/reminders/:id", authMiddleware, scheduleReminder)
router.delete("/reminders/:id", authMiddleware, deleteReminder)

export default router;