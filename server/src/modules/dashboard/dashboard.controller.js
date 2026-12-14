import { Order } from '../orders/order.model.js';
import { Product } from '../products/product.model.js';
import { User } from '../users/user.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  // Run concurrent queries for dashboard metrics
  const [
    totalOrders,
    totalCustomers,
    totalProducts,
    paidOrders,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.find({ paymentStatus: 'PAID' }).select('total'),
    Order.find().sort({ createdAt: -1 }).limit(5),
    Product.find({ totalStock: { $lte: 5 } }).select('name sku totalStock price colors').limit(10),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  // Status breakdown
  const statusCounts = await Order.aggregate([
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  // Last 7 days daily sales
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const dailySales = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: sevenDaysAgo },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      metrics: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
      },
      lowStockProducts,
      recentOrders,
      statusCounts: statusCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      dailySales,
    },
  });
});
