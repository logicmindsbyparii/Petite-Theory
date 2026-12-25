import express, { Request, Response } from 'express';
import Product from '../models/Product';
import upload, { resolveImageUrl } from '../middleware/upload';
import requireAuth from '../middleware/authMiddleware';

const router = express.Router();

const parsePrice = (raw: unknown): number | undefined => {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const num = Number(raw);
  return Number.isNaN(num) ? undefined : num;
};

// GET all products
router.get('/', async (req: Request, res: Response) => {
  const products = await Product.find({});
  res.json(products);
});

// GET a product by ID
router.get('/:id', async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

// POST a new product
router.post('/', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
  const { title, description, price, category, isAvailable } = req.body;
  const imageUrl = await resolveImageUrl(req);

  const product = new Product({
    title,
    description,
    price: parsePrice(price),
    imageUrl,
    category,
    isAvailable
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
});

// PUT update product
router.put('/:id', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
  const { title, description, price, category, isAvailable } = req.body;
  const imageUrl = await resolveImageUrl(req);
  
  const product = await Product.findById(req.params.id);

  if (product) {
    product.title = title || product.title;
    product.description = description || product.description;
    if (price !== undefined) product.price = parsePrice(price);
    if (imageUrl) product.imageUrl = imageUrl;
    product.category = category || product.category;
    if (isAvailable !== undefined) {
      product.isAvailable = isAvailable;
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

// DELETE product
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

export default router;
