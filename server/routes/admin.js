import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import HomeSettings from '../models/HomeSettings.js';
import ContactMessage from '../models/ContactMessage.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { requireDB } from '../middleware/db.js';
import { resolveImageUrl, isCloudinaryConfigured } from '../cloudinary.js';
import { isDBConnected } from '../db.js';

const router = Router();

const DEFAULT_SLIDES = [
  { image: '/slide1.png', title: 'Transforming Spaces', subtitle: 'Into Extraordinary Experiences' },
  { image: '/slide2.png', title: 'Minimalist Elegance', subtitle: 'Crafted For Modern Living' },
  { image: '/slide3.png', title: 'Futuristic Workspaces', subtitle: 'Designed For Absolute Focus' },
];

const DEFAULT_MEGA = {
  festTag: '6.6 MID YEAR FESTIVAL',
  title: 'MEGA DEALS',
  discountText: 'UP TO 80% OFF ON PREMIUM LUXURY FURNITURE',
  datesLabel: '5 JUNE (8PM) - 10 JUNE',
  images: [
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&auto=format&fit=crop&q=80',
  ],
};

async function getOrCreateSettings() {
  let settings = await HomeSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await HomeSettings.create({
      key: 'default',
      slides: DEFAULT_SLIDES,
      megaDeals: DEFAULT_MEGA,
    });
  }
  return settings;
}

router.get('/stats', requireDB, requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [totalUsers, totalProducts, orders, categoryBreakdown] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.find().sort({ createdAt: -1 }),
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            stock: { $sum: '$quantity' },
            count: { $sum: 1 },
          },
        },
        { $sort: { stock: -1 } },
      ]),
    ]);

    const totalSales = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    res.json({
      success: true,
      data: {
        totalSales,
        totalOrders: orders.length,
        totalUsers,
        totalProducts,
        recentOrders: orders.slice(0, 8),
        categoryBreakdown,
      },
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
});

router.get('/home-settings', async (_req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ status: 'success', success: true, data: settings });
  } catch (err) {
    console.error('Home settings get error:', err);
    res.json({
      status: 'success',
      success: true,
      data: { slides: DEFAULT_SLIDES, megaDeals: DEFAULT_MEGA },
    });
  }
});

router.put('/home-settings', requireDB, requireAuth, requireAdmin, async (req, res) => {
  try {
    const { slides = [], megaDeals = {} } = req.body;

    const processedSlides = [];
    for (const slide of slides) {
      let image = slide.image || '';
      if (image.startsWith('data:image')) {
        image = await resolveImageUrl(image, 'ali-studio/carousel');
      }
      processedSlides.push({
        image,
        title: slide.title || '',
        subtitle: slide.subtitle || '',
      });
    }

    const dealImages = [];
    for (const img of megaDeals.images || []) {
      if (img?.startsWith('data:image')) {
        dealImages.push(await resolveImageUrl(img, 'ali-studio/deals'));
      } else if (img) {
        dealImages.push(img);
      }
    }

    const settings = await HomeSettings.findOneAndUpdate(
      { key: 'default' },
      {
        slides: processedSlides,
        megaDeals: {
          festTag: megaDeals.festTag || DEFAULT_MEGA.festTag,
          title: megaDeals.title || DEFAULT_MEGA.title,
          discountText: megaDeals.discountText || DEFAULT_MEGA.discountText,
          datesLabel: megaDeals.datesLabel || DEFAULT_MEGA.datesLabel,
          images: dealImages.length ? dealImages : DEFAULT_MEGA.images,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ status: 'success', success: true, data: settings, message: 'Home settings saved.' });
  } catch (err) {
    console.error('Home settings save error:', err);
    res.status(500).json({ status: 'error', success: false, message: err.message || 'Failed to save settings.' });
  }
});

router.get('/orders', requireDB, requireAuth, requireAdmin, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: orders });
  } catch (err) {
    console.error('Orders list error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
});

router.put('/orders/:id/payment-status', requireDB, requireAuth, requireAdmin, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: req.body.paymentStatus || 'Pending' },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    console.error('Payment status error:', err);
    res.status(500).json({ success: false, message: 'Failed to update payment status.' });
  }
});

/* ═══════════════════════════════════════════════════════
   PROFILE — GET current admin profile
═══════════════════════════════════════════════════════ */
router.get('/profile', requireAuth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Admin not found.' });
    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.image || '',
        role: user.urole,
      },
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
});

/* ═══════════════════════════════════════════════════════
   PROFILE — PATCH update name / email / avatar
═══════════════════════════════════════════════════════ */
router.patch('/profile', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, email, avatar } = req.body;
    const updates = {};
    if (name?.trim())   updates.name  = name.trim();
    if (email?.trim())  updates.email = email.trim().toLowerCase();
    if (avatar)         updates.image = avatar;          // stored in `image` field on User model

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updated) return res.status(404).json({ success: false, message: 'Admin not found.' });

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        avatar: updated.image || '',
        role: updated.urole,
      },
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

/* ═══════════════════════════════════════════════════════
   PASSWORD — POST change password
═══════════════════════════════════════════════════════ */
router.post('/change-password', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'Admin not found.' });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ success: true, message: 'Password changed successfully. Please sign in again.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
});

/* ═══════════════════════════════════════════════════════
   AVATAR UPLOAD — POST upload avatar to Cloudinary
═══════════════════════════════════════════════════════ */
router.post('/upload-avatar', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { avatar } = req.body; // base64 data-url from frontend
    if (!avatar) return res.status(400).json({ success: false, message: 'No image data provided.' });

    if (isCloudinaryConfigured()) {
      const url = await resolveImageUrl(avatar, 'mehfil/avatars');
      return res.json({ success: true, data: { url } });
    }
    // Cloudinary not configured — return base64 as-is (stored in DB as long string)
    res.json({ success: true, data: { url: avatar } });
  } catch (err) {
    console.error('Upload avatar error:', err);
    res.status(500).json({ success: false, message: 'Failed to upload avatar.' });
  }
});

/* ═══════════════════════════════════════════════════════
   NOTIFICATIONS — GET live notifications from real data
   Aggregates from: ContactMessage (inquiries) + Order (bookings)
   plus static system notifications
═══════════════════════════════════════════════════════ */
router.get('/notifications', requireAuth, requireAdmin, async (req, res) => {
  try {
    const notifications = [];

    // Inquiries from ContactMessage model
    if (isDBConnected && isDBConnected()) {
      try {
        const inquiries = await ContactMessage.find().sort({ createdAt: -1 }).limit(10);
        for (const inq of inquiries) {
          notifications.push({
            _id: `inq_${inq._id}`,
            type: 'inquiry',
            title: 'New Inquiry Received',
            message: `${inq.name} submitted a ${inq.type || 'general'} inquiry.`,
            read: false,
            createdAt: inq.createdAt,
          });
        }
      } catch {}

      // Recent orders (bookings)
      try {
        const orders = await Order.find().sort({ createdAt: -1 }).limit(10);
        for (const ord of orders) {
          notifications.push({
            _id: `ord_${ord._id}`,
            type: 'booking',
            title: 'New Booking / Order',
            message: `Order #${ord._id.toString().slice(-6).toUpperCase()} — ₨ ${(ord.totalAmount || 0).toLocaleString()}`,
            read: false,
            createdAt: ord.createdAt,
          });
        }
      } catch {}
    }

    // Sort by date descending
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // If no real data, return empty (frontend will show demo data)
    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error('Notifications error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications.' });
  }
});

/* ═══════════════════════════════════════════════════════
   NOTIFICATIONS — PATCH mark single notification read
═══════════════════════════════════════════════════════ */
router.patch('/notifications/:id/read', requireAuth, requireAdmin, (_req, res) => {
  res.json({ success: true });
});

/* ═══════════════════════════════════════════════════════
   NOTIFICATIONS — PATCH mark all notifications read
═══════════════════════════════════════════════════════ */
router.patch('/notifications/read-all', requireAuth, requireAdmin, (_req, res) => {
  res.json({ success: true });
});

/* ═══════════════════════════════════════════════════════
   NOTIFICATIONS — DELETE single notification
═══════════════════════════════════════════════════════ */
router.delete('/notifications/:id', requireAuth, requireAdmin, (_req, res) => {
  res.json({ success: true });
});

/* ═══════════════════════════════════════════════════════
   BOOKINGS — GET (maps Orders as Mehfil bookings)
═══════════════════════════════════════════════════════ */
router.get('/bookings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100).populate('userId', 'name email');
    const bookings = orders.map((o, i) => ({
      _id: o._id,
      bookingId: `MB-${1000 + i + 1}`,
      clientName: o.userId?.name || o.shippingAddress?.name || 'Guest',
      clientEmail: o.userId?.email || '',
      eventType: o.eventType || 'other',
      eventDate: o.eventDate || o.createdAt,
      packageName: o.packageName || o.items?.[0]?.name || '—',
      status: o.paymentStatus === 'Paid' ? 'confirmed' : o.status || 'pending',
      totalAmount: o.totalAmount || 0,
    }));
    res.json({ success: true, data: bookings });
  } catch (err) {
    console.error('Bookings list error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch bookings.' });
  }
});

export default router;
