import express from 'express';
import { checkShippingPincode } from './shiprocket.controller.js';

const router = express.Router();

// Public pincode serviceability & rate check
router.get('/check', checkShippingPincode);

export default router;
