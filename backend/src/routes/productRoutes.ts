import express, { Request, Response } from 'express';
import Product from '../models/Product';
import { protect, adminOnly, AuthRequest } from '../middleware/authMiddleware';

const router = express.Router();

const MAX_PRODUCT_IMAGES = 5;

const sanitizeImages = (images: unknown): string[] => {
  if (!Array.isArray(images)) return [];
  const cleaned = images
    .filter((url): url is string => typeof url === 'string' && url.trim() !== '')
    .map((url) => url.trim());

  return Array.from(new Set(cleaned)).slice(0, MAX_PRODUCT_IMAGES);
};

// @route   GET /api/products (Optional ?category= filter)
router.get('/', async (req: Request, res: Response) => {
  try {
    const filter = req.query.category
      ? { category: req.query.category as string }
      : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

// @route   GET /api/products/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch product' });
  }
});

// @route   POST /api/products (Admin: Add a new handicraft product)
router.post('/', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const sanitizedImages = sanitizeImages(req.body.images);

    if (sanitizedImages.length === 0) {
      res.status(400).json({ message: 'At least one product photo is required' });
      return;
    }

    const product = await Product.create({
      ...req.body,
      images: sanitizedImages,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Invalid product data' });
  }
});

// @route   PUT /api/products/:id (Admin: Modify an existing craft)
router.put('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const updatePayload = { ...req.body };

    if (req.body.images !== undefined) {
      const sanitizedImages = sanitizeImages(req.body.images);
      if (sanitizedImages.length === 0) {
        res.status(400).json({ message: 'At least one product photo is required' });
        return;
      }
      updatePayload.images = sanitizedImages;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update product' });
  }
});

// @route   DELETE /api/products/:id (Admin: Delete a craft)
router.delete('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product' });
  }
});

// @route   POST /api/products/:id/reviews (Submit a customer review)
router.post('/:id/reviews', protect, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const { rating, comment, image } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
      image,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();
    res.status(201).json({ message: 'Review added', reviews: product.reviews });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add review' });
  }
});

export default router;