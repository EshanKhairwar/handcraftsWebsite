import express, { Request, Response } from 'express';
import SiteSettings from '../models/SiteSettings';
import { protect, adminOnly, AuthRequest } from '../middleware/authMiddleware';

const router = express.Router();

// @route   GET /api/settings
router.get('/', async (req: Request, res: Response) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json(settings);
  } catch (error) {
    console.error('GET /api/settings error:', error);
    res.status(500).json({ message: 'Failed to load site settings' });
  }
});

// @route   PUT /api/settings
router.put('/', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const {
      storeName,
      heroImage,
      makerImage,
      whatsappNumber,
      instagramUrl,
      categories,
      heroTitle,
      heroSubtitle,
      makerName,
      makerTitle,
      makerBio,
      storeTagline,
    } = req.body;

    const updateData: Record<string, any> = {};
    if (storeName !== undefined) updateData.storeName = storeName;
    if (heroImage !== undefined) updateData.heroImage = heroImage;
    if (makerImage !== undefined) updateData.makerImage = makerImage;
    if (whatsappNumber !== undefined) updateData.whatsappNumber = whatsappNumber;
    if (instagramUrl !== undefined) updateData.instagramUrl = instagramUrl;
    if (heroTitle !== undefined) updateData.heroTitle = heroTitle;
    if (heroSubtitle !== undefined) updateData.heroSubtitle = heroSubtitle;
    if (makerName !== undefined) updateData.makerName = makerName;
    if (makerTitle !== undefined) updateData.makerTitle = makerTitle;
    if (makerBio !== undefined) updateData.makerBio = makerBio;
    if (storeTagline !== undefined) updateData.storeTagline = storeTagline;

    // Filter out any legacy string entries and keep only valid { name, image } objects
    if (Array.isArray(categories)) {
      updateData.categories = categories.filter(
        (c) => c && typeof c === 'object' && c.name && c.image
      );
    }

    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(settings);
  } catch (error: any) {
    console.error('PUT /api/settings error:', error);
    res.status(500).json({
      message: error.message || 'Failed to update site settings',
    });
  }
});

export default router;