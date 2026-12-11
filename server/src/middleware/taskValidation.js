import { body, validationResult } from 'express-validator';

// Runs after the validator chains below; turns any failures into a 400.
export const validateTask = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array().map(e => e.path + ': ' + e.msg) });
  }
  next();
};

// Chains actually executed on POST /tasks (title is required).
export const createTaskValidators = [
  body('title').isString().trim().notEmpty().withMessage('title is required'),
  body('description').optional().isString(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional({ checkFalsy: true }).isISO8601(),
];

// Chains actually executed on PATCH /tasks/:id (everything optional, but must be valid if present).
export const updateTaskValidators = [
  body('title').optional().isString().trim().notEmpty().withMessage('title must not be empty'),
  body('description').optional().isString(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional({ checkFalsy: true }).isISO8601(),
];

export default { validateTask, createTaskValidators, updateTaskValidators };