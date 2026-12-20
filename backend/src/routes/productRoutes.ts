import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product';
import { protect, adminOnly, AuthRequest } from '../middleware/authMiddleware';

const router = express.Router();

const MAX_PRODUCT_IMAGES = 5;

const getSingleParam = (value: string | string[] | undefined): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

const sanitizeImages = (images: unknown): string[] => {
  if (!Array.isArray(images)) return [];
  const cleaned = images
    .filter((url): url is string => typeof url === 'string' && url.trim() !== '')
    .map((url) => url.trim());

  return Array.from(new Set(cleaned)).slice(0, MAX_PRODUCT_IMAGES);
};

const recalculateProductRating = (reviews: { rating: number }[]) => {
  const numReviews = reviews.length;
  const rating =
    numReviews === 0
      ? 0
      : reviews.reduce((acc, item) => acc + item.rating, 0) / numReviews;
  return { numReviews, rating };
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
    const id = getSingleParam(req.params.id);
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }

    const product = await Product.findById(id);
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
    const id = getSingleParam(req.params.id);
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }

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
      id,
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
    const id = getSingleParam(req.params.id);
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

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

    const id = getSingleParam(req.params.id);
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'Invalid product ID' });
      return;
    }

    const { rating, comment, image } = req.body;
    const numRating = Number(rating);
    const trimmedComment = typeof comment === 'string' ? comment.trim() : '';

    if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
      res.status(400).json({ message: 'Rating must be between 1 and 5' });
      return;
    }
    if (!trimmedComment) {
      res.status(400).json({ message: 'Review comment is required' });
      return;
    }

    const product = await Product.findById(id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: numRating,
      comment: trimmedComment,
      image,
    };

    product.reviews.push(review);
    const stats = recalculateProductRating(product.reviews);
    product.numReviews = stats.numReviews;
    product.rating = stats.rating;

    await product.save();
    res.status(201).json({
      message: 'Review added',
      reviews: product.reviews,
      rating: product.rating,
      numReviews: product.numReviews,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add review' });
  }
});

// @route   PUT /api/products/:id/reviews/:reviewId (Edit own review)
router.put(
  '/:id/reviews/:reviewId',
  protect,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Not authorized' });
        return;
      }

      const id = getSingleParam(req.params.id);
      const reviewId = getSingleParam(req.params.reviewId);
      if (
        !id ||
        !reviewId ||
        !mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(reviewId)
      ) {
        res.status(400).json({ message: 'Invalid product or review ID' });
        return;
      }

      const numRating = Number(req.body.rating);
      const trimmedComment =
        typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

      if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
        res.status(400).json({ message: 'Rating must be between 1 and 5' });
        return;
      }
      if (!trimmedComment) {
        res.status(400).json({ message: 'Review comment is required' });
        return;
      }

      const product = await Product.findById(id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      const reviewIndex = product.reviews.findIndex(
        (r) => String((r as { _id?: unknown })._id ?? '') === reviewId
      );
      if (reviewIndex === -1) {
        res.status(404).json({ message: 'Review not found' });
        return;
      }

      const review = product.reviews[reviewIndex];
      const reviewUserId = review.user ? review.user.toString() : '';

      if (reviewUserId !== req.user._id.toString()) {
        res.status(403).json({ message: 'You can only edit your own review' });
        return;
      }

      review.rating = numRating;
      review.comment = trimmedComment;

      const stats = recalculateProductRating(product.reviews);
      product.numReviews = stats.numReviews;
      product.rating = stats.rating;

      await product.save();
      res.json({
        message: 'Review updated',
        reviews: product.reviews,
        rating: product.rating,
        numReviews: product.numReviews,
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update review' });
    }
  }
);

// @route   DELETE /api/products/:id/reviews/:reviewId (Delete own review, or admin delete)
router.delete(
  '/:id/reviews/:reviewId',
  protect,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Not authorized' });
        return;
      }

      const id = getSingleParam(req.params.id);
      const reviewId = getSingleParam(req.params.reviewId);
      if (
        !id ||
        !reviewId ||
        !mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(reviewId)
      ) {
        res.status(400).json({ message: 'Invalid product or review ID' });
        return;
      }

      const product = await Product.findById(id);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      const reviewIndex = product.reviews.findIndex(
        (r) => String((r as { _id?: unknown })._id ?? '') === reviewId
      );
      if (reviewIndex === -1) {
        res.status(404).json({ message: 'Review not found' });
        return;
      }

      const review = product.reviews[reviewIndex];
      const reviewUserId = review.user ? review.user.toString() : '';
      const isOwner = reviewUserId === req.user._id.toString();

      if (!isOwner && !req.user.isAdmin) {
        res
          .status(403)
          .json({ message: 'Not authorized to delete this review' });
        return;
      }

      product.reviews.splice(reviewIndex, 1);

      const stats = recalculateProductRating(product.reviews);
      product.numReviews = stats.numReviews;
      product.rating = stats.rating;

      await product.save();
      res.json({
        message: 'Review deleted',
        reviews: product.reviews,
        rating: product.rating,
        numReviews: product.numReviews,
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete review' });
    }
  }
);

export default router;