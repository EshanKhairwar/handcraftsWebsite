import express, { Response } from 'express';
import Order, { IOrderItem } from '../models/Order';
import User from '../models/User';
import SiteSettings from '../models/SiteSettings';
import { protect, adminOnly, AuthRequest } from '../middleware/authMiddleware';
const router = express.Router();

// @route   POST /api/orders
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const { orderItems, shippingAddress, giftMessage, totalPrice } = req.body;

    if (!orderItems || orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      giftMessage,
      totalPrice,
    });

    // Clear user's cart after order is placed
    await User.findByIdAndUpdate(req.user._id, { cart: [] });

    // Build pre-filled WhatsApp message
    const itemsText = (orderItems as IOrderItem[])
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.title} (x${item.quantity}) - ₹${
            item.price * item.quantity
          }`
      )
      .join('\n');

    const orderCode = order._id.toString().slice(-6).toUpperCase();
    const message = `Hello! I'd like to confirm my handicraft order (#${orderCode}):

*Items:*
${itemsText}

*Total Amount:* ₹${totalPrice}
*Delivery Address:* ${shippingAddress.fullName}, ${shippingAddress.address}, ${shippingAddress.city} - ${shippingAddress.pincode}
*Contact:* ${shippingAddress.whatsappPhone}${
      giftMessage ? `\n*Gift Note:* "${giftMessage}"` : ''
    }

Please share payment details to proceed!`;

  const siteSettings = await SiteSettings.findOne();
const whatsappNumber =
  siteSettings?.whatsappNumber || process.env.WHATSAPP_NUMBER || '';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;

    res.status(201).json({ order, whatsappUrl });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// @route   GET /api/orders/myorders  (Customer fetches their own orders)
router.get('/myorders', protect, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your orders' });
  }
});

// @route   GET /api/orders  (Admin fetches all orders)
router.get('/', protect, adminOnly, async (_req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load orders' });
  }
});

// @route   PUT /api/orders/:id/status  (Admin updates order status / payment)
router.put(
  '/:id/status',
  protect,
  adminOnly,
  async (req: AuthRequest, res: Response) => {
    try {
      const { orderStatus, isPaid } = req.body;
      const validStatuses = [
        'Pending WhatsApp Confirmation',
        'Confirmed',
        'Artisan Preparing',
        'Shipped',
        'Delivered',
      ];

      if (orderStatus && !validStatuses.includes(orderStatus)) {
        res.status(400).json({ message: 'Invalid order status' });
        return;
      }

      const updateFields: Record<string, unknown> = {};
      if (orderStatus) updateFields.orderStatus = orderStatus;
      if (typeof isPaid === 'boolean') updateFields.isPaid = isPaid;

      const updated = await Order.findByIdAndUpdate(
        req.params.id,
        updateFields,
        { new: true }
      );

      if (!updated) {
        res.status(404).json({ message: 'Order not found' });
        return;
      }

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update order status' });
    }
  }
);

export default router;