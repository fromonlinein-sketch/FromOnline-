import express from 'express';
import {
  getCollections,
  getCollectionBySlug,
  getAllCollectionsAdmin,
  createCollection,
  updateCollection,
  deleteCollection,
} from './collection.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateCollection } from './collection.validation.js';

const router = express.Router();

router.get('/', getCollections);
router.get('/:slug', getCollectionBySlug);

router.get('/admin/all', authenticate, requireAdmin, getAllCollectionsAdmin);
router.post('/admin', authenticate, requireAdmin, validate(validateCollection), createCollection);
router.put('/admin/:id', authenticate, requireAdmin, updateCollection);
router.delete('/admin/:id', authenticate, requireAdmin, deleteCollection);

export default router;
