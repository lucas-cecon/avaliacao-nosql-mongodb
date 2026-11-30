import { Router } from 'express';
import { list } from '../controllers/category.controller';
import { asyncHandler } from '../utils/async-handler';

const router = Router();
router.get('/', asyncHandler(list));
export default router;
