import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import * as ctrl from '../controllers/users.controller.js';

export const usersRouter = Router();

usersRouter.use(authenticate, requireRole('admin'));

usersRouter.get('/', ctrl.listUsers);
usersRouter.post('/', ctrl.createUser);
usersRouter.get('/:id', ctrl.getUser);
usersRouter.patch('/:id/role', ctrl.updateRole);
usersRouter.patch('/:id/password', ctrl.resetUserPassword);
usersRouter.delete('/:id', ctrl.deleteUser);
