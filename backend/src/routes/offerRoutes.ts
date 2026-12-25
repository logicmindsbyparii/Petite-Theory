import express, { Request, Response } from 'express';
import Offer from '../models/Offer';
import upload, { resolveImageUrl } from '../middleware/upload';
import requireAuth from '../middleware/authMiddleware';

const router = express.Router();

// The admin picks a day; the offer stays live until that day ends in India.
const parseEndDate = (raw?: string): Date | undefined => {
  if (!raw) return undefined;
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59+05:30` : raw);
};

// GET all offers (admin)
router.get('/', requireAuth, async (req: Request, res: Response) => {
  const offers = await Offer.find({}).sort({ createdAt: -1 });
  res.json(offers);
});

// GET offers currently live (public) - active flag + within the date window
router.get('/active', async (req: Request, res: Response) => {
  const now = new Date();
  const offers = await Offer.find({
    isActive: true,
    $and: [
      { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] },
    ],
  }).sort({ createdAt: -1 });
  res.json(offers);
});

// GET an offer by ID (admin)
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  const offer = await Offer.findById(req.params.id);
  if (offer) {
    res.json(offer);
  } else {
    res.status(404).json({ message: 'Offer not found' });
  }
});

// POST a new offer
router.post('/', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
  const { title, description, discountLabel, code, ctaLabel, ctaLink, startDate, endDate, isActive } = req.body;
  const imageUrl = await resolveImageUrl(req);

  const offer = new Offer({
    title,
    description,
    discountLabel,
    code,
    imageUrl,
    ctaLabel,
    ctaLink,
    startDate: startDate || undefined,
    endDate: parseEndDate(endDate),
    isActive,
  });

  const createdOffer = await offer.save();
  res.status(201).json(createdOffer);
});

// PUT update offer
router.put('/:id', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
  const { title, description, discountLabel, code, ctaLabel, ctaLink, startDate, endDate, isActive } = req.body;
  const imageUrl = await resolveImageUrl(req);

  const offer = await Offer.findById(req.params.id);

  if (offer) {
    offer.title = title || offer.title;
    offer.description = description;
    offer.discountLabel = discountLabel;
    offer.code = code;
    if (imageUrl) offer.imageUrl = imageUrl;
    offer.ctaLabel = ctaLabel;
    offer.ctaLink = ctaLink;
    offer.startDate = startDate || undefined;
    offer.endDate = parseEndDate(endDate);
    if (isActive !== undefined) {
      offer.isActive = isActive;
    }

    const updatedOffer = await offer.save();
    res.json(updatedOffer);
  } else {
    res.status(404).json({ message: 'Offer not found' });
  }
});

// DELETE offer
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const offer = await Offer.findById(req.params.id);
  if (offer) {
    await offer.deleteOne();
    res.json({ message: 'Offer removed' });
  } else {
    res.status(404).json({ message: 'Offer not found' });
  }
});

export default router;
