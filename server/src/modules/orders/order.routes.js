import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderDetail,
  trackOrder,
  cancelMyOrder,
  returnMyOrder,
  sendOrderInvoice,
  abandonPendingOrder,
  getOrderStatus,
  getAllOrdersAdmin,
  updateOrderStatus,
  deleteOrderAdmin,
} from './order.controller.js';
import { trackOrderShipment, adminShipOrder } from '../shiprocket/shiprocket.controller.js';
import { optionalAuth, authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

// Storefront & Customer routes
router.post('/checkout', optionalAuth, placeOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.post('/track', trackOrder);
router.get('/:id/track', authenticate, trackOrderShipment);
router.get('/:id/status', getOrderStatus);
router.get('/:id', optionalAuth, getOrderDetail);
router.post('/:id/cancel', authenticate, cancelMyOrder);
router.post('/:id/return', authenticate, returnMyOrder);
router.post('/:id/send-invoice', authenticate, sendOrderInvoice);
router.delete('/:id/abandon', optionalAuth, abandonPendingOrder);

// Admin routes
router.get('/admin/all', authenticate, requireAdmin, getAllOrdersAdmin);
router.patch('/admin/:id/status', authenticate, requireAdmin, updateOrderStatus);
router.post('/admin/:id/ship', authenticate, requireAdmin, adminShipOrder);
router.delete('/admin/:id', authenticate, requireAdmin, deleteOrderAdmin);

export default router;
