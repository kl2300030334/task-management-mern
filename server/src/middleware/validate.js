import { body, validationResult } from 'express-validator';

export const validateBody = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array().map(e => e.path + ': ' + e.msg) });
  }
  next();
};

export const requireEmail = body('email').isEmail().normalizeEmail();

export const requirePasswordLength = body('password')
  .matches(/[A-Z]/)
  .matches(/[0-9]/)
  .isLength({ min: 8 });

export default { validateBody, requireEmail, requirePasswordLength };