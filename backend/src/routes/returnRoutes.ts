import express, { Request, Response } from 'express';
import ReturnRequest from '../models/ReturnRequest';
import { protect, adminOnly, AuthRequest } from '../middleware/authMiddleware';

const router = express.Router();

// @route   POST /api/returns  (Customer submits a return request)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      productTitle,
      orderDate,
      reason,
    } = req.body;

    if (!customerName || !customerPhone || !productTitle || !orderDate || !reason) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    const request = await ReturnRequest.create({
      customerName,
      customerPhone,
      customerEmail,
      productTitle,
      orderDate,
      reason,
    });

    res.status(201).json(request);
  } catch (error) {
    console.error('POST /api/returns error:', error);
    res.status(500).json({ message: 'Failed to submit return request.' });
  }
});

// @route   GET /api/returns  (Admin fetches all return requests)
router.get('/', protect, adminOnly, async (_req: AuthRequest, res: Response) => {
  try {
    const requests = await ReturnRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('GET /api/returns error:', error);
    res.status(500).json({ message: 'Failed to load return requests.' });
  }
});

// @route   PUT /api/returns/:id  (Admin accepts or rejects a return request)
router.put('/:id', protect, adminOnly, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const updated = await ReturnRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Return request not found.' });
    }

    res.json(updated);
  } catch (error) {
    console.error('PUT /api/returns/:id error:', error);
    res.status(500).json({ message: 'Failed to update return request.' });
  }
});

export default router;