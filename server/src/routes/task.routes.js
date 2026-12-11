import express from 'express';
import { createTask, getTasks, getTask, updateTask, deleteTask } from '../controllers/task.controller.js';
import { protect } from '../middleware/auth.js';
import { validateTask, createTaskValidators, updateTaskValidators } from '../middleware/taskValidation.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Validation chains first, then the error checker
router.post('/', ...createTaskValidators, validateTask, createTask);
router.patch('/:id', ...updateTaskValidators, validateTask, updateTask);

router.get('/', getTasks);
router.get('/:id', getTask);
router.delete('/:id', deleteTask);

export default router;