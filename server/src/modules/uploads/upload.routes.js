import express from 'express';
import {
  uploadSingleImage,
  uploadMultipleImages,
  removeImage,
} from './upload.controller.js';
import { upload } from '../../middleware/upload.middleware.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.post('/single', authenticate, requireAdmin, upload.single('image'), uploadSingleImage);
router.post('/multiple', authenticate, requireAdmin, upload.array('images', 10), uploadMultipleImages);
router.post('/delete', authenticate, requireAdmin, removeImage);

export default router;
