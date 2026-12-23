import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { createTask, deleteTask, getTask, toggleTask, updateTask, viewTask } from '../controllers/task.Controller.js';

const router = express.Router();
router.post('/task', authMiddleware, createTask)
router.get('/task', authMiddleware, viewTask)
router.get('/task/:id', authMiddleware, getTask)
router.patch('/task/:id', authMiddleware, updateTask)
router.delete('/task/:id', authMiddleware, deleteTask)
router.patch('/task/:id/toggle', authMiddleware, toggleTask)



export default router;