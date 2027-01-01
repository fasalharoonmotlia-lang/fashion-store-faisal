import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  SEED_BRAND,
  SEED_PRODUCTS,
  SEED_STORES,
  type SeedBrandConfig,
  type SeedProduct,
  type SeedStoreLocation,
} from './server/seedData.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');

type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

interface StoredOrderItem {
  productId: string;
  name: string;
  pricePkr: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  imageUrl: string;
}

interface StoredOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
  paymentMethod: 'Cash on Delivery';
  items: StoredOrderItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
}

interface StoredMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface StoredSubscriber {
  email: string;
  subscribedAt: string;
}

interface DatabaseState {
  brand: SeedBrandConfig;
  products: SeedProduct[];
  stores: SeedStoreLocation[];
  orders: StoredOrder[];
  messages: StoredMessage[];
  subscribers: StoredSubscriber[];
  adminPasswordHash: string | null;
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const activeSessions = new Map<string, number>();

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function loadDatabase(): DatabaseState {
  ensureDirectories();
  if (!fs.existsSync(STORE_FILE)) {
    const initial: DatabaseState = {
      brand: structuredClone(SEED_BRAND),
      products: structuredClone(SEED_PRODUCTS),
      stores: structuredClone(SEED_STORES),
      orders: [],
      messages: [],
      subscribers: [],
      adminPasswordHash: null,
    };
    saveDatabase(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    return {
      brand: parsed.brand || structuredClone(SEED_BRAND),
      products: Array.isArray(parsed.products) ? parsed.products : structuredClone(SEED_PRODUCTS),
      stores: Array.isArray(parsed.stores) ? parsed.stores : structuredClone(SEED_STORES),
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    };
  } catch {
    const fallback: DatabaseState = {
      brand: structuredClone(SEED_BRAND),
      products: structuredClone(SEED_PRODUCTS),
      stores: structuredClone(SEED_STORES),
      orders: [],
      messages: [],
      subscribers: [],
      adminPasswordHash: null,
    };
    saveDatabase(fallback);
    return fallback;
  }
}

function saveDatabase(state: DatabaseState): void {
  ensureDirectories();
  const tmpFile = `${STORE_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

let db: DatabaseState = loadDatabase();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
  if (derivedBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, keyBuf);
}

function verifyAdminPasscode(input: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const a = crypto.scryptSync(input, 'ff-admin-env-salt', 64);
    const b = crypto.scryptSync(envPass, 'ff-admin-env-salt', 64);
    return crypto.timingSafeEqual(a, b);
  }
  if (db.adminPasswordHash) {
    return verifyPasswordHash(input, db.adminPasswordHash);
  }
  return false;
}

function issueSessionToken(): string {
  const nonce = crypto.randomBytes(24).toString('hex');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(nonce)
    .digest('hex');
  const token = `${nonce}.${signature}`;
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expiry = activeSessions.get(token);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  const token = match?.[1];
  if (!isValidSessionToken(token)) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()]/g, '');
  return /^(\+92|92|0)?3\d{9}$/.test(digits) || /^(\+92|92|0)?[2-9]\d{8,10}$/.test(digits);
}

function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Serve uploaded product images safely (path traversal confined)
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = req.params.filename || '';
    if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.sendFile(resolved);
  });

  // Public Health
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      storage: 'server-json',
      envAdminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
      adminSetupRequired: !process.env.ADMIN_PASSWORD?.trim() && !db.adminPasswordHash,
    });
  });

  // Public Storefront Data
  app.get('/api/storefront', (_req: Request, res: Response) => {
    res.json({
      brand: db.brand,
      products: db.products,
      stores: db.stores,
    });
  });

  // Public Order Creation (server recalculates all prices & shipping)
  app.post('/api/orders', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const customerName = sanitizeText(body.customerName, 120);
    const phone = sanitizeText(body.phone, 40);
    const email = sanitizeText(body.email, 160);
    const address = sanitizeText(body.address, 400);
    const city = sanitizeText(body.city, 80);
    const postalCode = sanitizeText(body.postalCode, 20);
    const notes = sanitizeText(body.notes, 300);
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please provide a valid Pakistani mobile number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (address.length < 8) {
      res.status(400).json({ error: 'Please provide a complete delivery address.' });
      return;
    }
    if (!city) {
      res.status(400).json({ error: 'Please select a delivery city.' });
      return;
    }
    if (!/^[a-zA-Z0-9\s-]{3,12}$/.test(postalCode)) {
      res.status(400).json({ error: 'Please enter a valid postal code.' });
      return;
    }
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your order must include at least one item.' });
      return;
    }

    const orderItems: StoredOrderItem[] = [];
    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue;
      const entry = raw as Record<string, unknown>;
      const productId = sanitizeText(entry.productId, 120);
      const quantity = Math.floor(Number(entry.quantity));
      const selectedSize = sanitizeText(entry.selectedSize, 30);
      const selectedColor = sanitizeText(entry.selectedColor, 60);

      const product = db.products.find((p) => p.id === productId);
      if (!product || !product.inStock) {
        res.status(400).json({ error: `Product "${productId}" is unavailable.` });
        return;
      }
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 20) {
        res.status(400).json({ error: `Invalid quantity for "${product.name}".` });
        return;
      }
      if (product.stock < quantity) {
        res.status(400).json({
          error: `Only ${product.stock} unit(s) currently in stock for "${product.name}".`,
        });
        return;
      }

      orderItems.push({
        productId: product.id,
        name: product.name,
        pricePkr: product.pricePkr,
        selectedSize: selectedSize || product.sizes[0] || 'M',
        selectedColor: selectedColor || product.colors[0]?.name || 'Standard',
        quantity,
        imageUrl: product.imageUrl,
      });
    }

    if (orderItems.length === 0) {
      res.status(400).json({ error: 'No valid products found in order.' });
      return;
    }

    const subtotalPkr = orderItems.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
    const shippingPkr =
      subtotalPkr >= db.brand.freeShippingThresholdPkr ? 0 : db.brand.standardShippingFeePkr;
    const totalPkr = subtotalPkr + shippingPkr;

    // Decrement product stock atomically
    for (const item of orderItems) {
      const target = db.products.find((p) => p.id === item.productId);
      if (target) {
        target.stock = Math.max(0, target.stock - item.quantity);
        target.inStock = target.stock > 0;
      }
    }

    const now = new Date();
    const datePart = `${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}${String(now.getDate()).padStart(2, '0')}`;
    const orderId = `FF-${datePart}-${crypto.randomInt(1000, 9999)}`;

    const order: StoredOrder = {
      id: orderId,
      createdAt: now.toISOString(),
      status: 'Pending',
      customerName,
      phone,
      email,
      address,
      city,
      postalCode,
      notes,
      paymentMethod: 'Cash on Delivery',
      items: orderItems,
      subtotalPkr,
      shippingPkr,
      totalPkr,
    };

    db.orders.unshift(order);
    saveDatabase(db);

    res.status(201).json({
      orderId: order.id,
      status: order.status,
      subtotalPkr: order.subtotalPkr,
      shippingPkr: order.shippingPkr,
      totalPkr: order.totalPkr,
      message: 'Your Cash on Delivery order has been saved.',
    });
  });

  // Public Contact Form
  app.post('/api/contact', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 40);
    const message = sanitizeText(body.message, 2000);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone && !isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Message must be at least 10 characters long.' });
      return;
    }

    const entry: StoredMessage = {
      id: `MSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      message,
    };
    db.messages.unshift(entry);
    saveDatabase(db);

    res.status(201).json({
      id: entry.id,
      message: 'Thank you for contacting Fashion & Fashion. Our team has received your inquiry.',
    });
  });

  // Public Newsletter Signup
  app.post('/api/newsletter', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body.email, 160).toLowerCase();

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.unshift({ email, subscribedAt: new Date().toISOString() });
      saveDatabase(db);
    }

    res.status(201).json({
      message: 'You are subscribed to seasonal launches from Fashion & Fashion.',
    });
  });

  // Admin Auth Status
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
    res.json({
      envConfigured,
      setupRequired: !envConfigured && !db.adminPasswordHash,
    });
  });

  // One-Time First-Run Admin Setup (locks immediately once claimed or if ADMIN_PASSWORD env var is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSWORD?.trim()) {
      res.status(409).json({
        error: 'An administrator password is already configured via environment settings.',
      });
      return;
    }
    if (db.adminPasswordHash) {
      res.status(409).json({
        error: 'Administrator password has already been initialized.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Please choose an admin password of at least 8 characters.' });
      return;
    }

    db.adminPasswordHash = hashPassword(password);
    saveDatabase(db);

    const token = issueSessionToken();
    res.status(201).json({ token, message: 'Admin password saved. Signed in.' });
  });

  // Admin Login (verifies server-side only; no hardcoded credentials)
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the administrator password.' });
      return;
    }

    if (!process.env.ADMIN_PASSWORD?.trim() && !db.adminPasswordHash) {
      res.status(409).json({
        error: 'Admin password has not been set yet. Complete first-run setup.',
      });
      return;
    }

    if (!verifyAdminPasscode(password)) {
      res.status(401).json({ error: 'Incorrect administrator password.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ token });
  });

  // Admin Logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const header = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    if (match?.[1]) {
      activeSessions.delete(match[1]);
    }
    res.json({ ok: true });
  });

  // Protected Admin Routes
  app.get('/api/admin/orders', requireAdmin, (_req: Request, res: Response) => {
    res.json({ orders: db.orders });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const body = req.body as Record<string, unknown>;
    const status = sanitizeText(body.status, 30) as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const target = db.orders.find((o) => o.id === id);
    if (!target) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    target.status = status;
    saveDatabase(db);
    res.json({ order: target });
  });

  app.get('/api/admin/messages', requireAdmin, (_req: Request, res: Response) => {
    res.json({ messages: db.messages });
  });

  app.get('/api/admin/newsletter', requireAdmin, (_req: Request, res: Response) => {
    res.json({ subscribers: db.subscribers });
  });

  // Upload Product Image (validated base64 PNG/JPEG/WEBP <= 2.5MB)
  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Upload a valid PNG, JPG, or WebP image.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2.5 * 1024 * 1024) {
      res.status(413).json({ error: 'Image must be 2.5 MB or smaller.' });
      return;
    }

    ensureDirectories();
    const filename = `product-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ imageUrl: `/uploads/${filename}` });
  });

  // Create Product
  app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<SeedProduct>;
    const name = sanitizeText(body.name, 120);
    const pricePkr = Math.round(Number(body.pricePkr));
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 10)));
    const imageUrl = sanitizeText(body.imageUrl, 500);

    if (name.length < 2) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    if (!Number.isFinite(pricePkr) || pricePkr <= 0) {
      res.status(400).json({ error: 'Price in PKR must be greater than zero.' });
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Provide a valid image URL or upload an image.' });
      return;
    }

    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${crypto.randomBytes(2).toString('hex')}`;

    const newProduct: SeedProduct = {
      id: slug,
      sku: sanitizeText(body.sku, 40) || `FFM-${crypto.randomInt(1000, 9999)}`,
      name,
      category: body.category || 'kurta-collection',
      categoryLabel: sanitizeText(body.categoryLabel, 60) || "Men's Kurta Collection",
      collection: body.collection === 'unstitched' ? 'unstitched' : 'stitched',
      tags: Array.isArray(body.tags) && body.tags.length > 0 ? body.tags : ['traditional'],
      pricePkr,
      compareAtPricePkr:
        body.compareAtPricePkr && Number(body.compareAtPricePkr) > pricePkr
          ? Math.round(Number(body.compareAtPricePkr))
          : undefined,
      imageUrl,
      imagePosition: sanitizeText(body.imagePosition, 40) || '50% 15%',
      shortDescription:
        sanitizeText(body.shortDescription, 240) ||
        'Crafted for modern Pakistani men with timeless detailing.',
      description:
        sanitizeText(body.description, 1200) ||
        sanitizeText(body.shortDescription, 240) ||
        'Tailored garment by Fashion & Fashion.',
      fabricDetails:
        Array.isArray(body.fabricDetails) && body.fabricDetails.length > 0
          ? body.fabricDetails.map((d) => sanitizeText(d, 160)).filter(Boolean)
          : ['Premium breathable Pakistani fabric'],
      careInstructions:
        sanitizeText(body.careInstructions, 240) || 'Gentle cold wash or dry clean recommended.',
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes.map((s) => sanitizeText(s, 12)).filter(Boolean)
          : ['S', 'M', 'L', 'XL', 'XXL'],
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
              .filter((c) => c && typeof c.name === 'string' && typeof c.hex === 'string')
              .map((c) => ({
                name: sanitizeText(c.name, 40),
                hex: /^#[0-9a-fA-F]{3,8}$/.test(c.hex.trim()) ? c.hex.trim() : '#142238',
              }))
          : [{ name: 'Dark Navy', hex: '#142238' }],
      stock,
      isNewArrival: Boolean(body.isNewArrival),
      isBestSeller: Boolean(body.isBestSeller),
      isFeatured: Boolean(body.isFeatured),
      isOnSale: Boolean(body.compareAtPricePkr && Number(body.compareAtPricePkr) > pricePkr),
      inStock: stock > 0,
    };

    db.products.unshift(newProduct);
    saveDatabase(db);
    res.status(201).json({ product: newProduct });
  });

  // Update Product
  app.patch('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const target = db.products.find((p) => p.id === id);
    if (!target) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Partial<SeedProduct>;
    if (body.name !== undefined) target.name = sanitizeText(body.name, 120) || target.name;
    if (body.sku !== undefined) target.sku = sanitizeText(body.sku, 40) || target.sku;
    if (body.category !== undefined) target.category = body.category;
    if (body.categoryLabel !== undefined) {
      target.categoryLabel = sanitizeText(body.categoryLabel, 60) || target.categoryLabel;
    }
    if (body.collection === 'stitched' || body.collection === 'unstitched') {
      target.collection = body.collection;
    }
    if (Array.isArray(body.tags)) target.tags = body.tags;
    if (body.pricePkr !== undefined) {
      const price = Math.round(Number(body.pricePkr));
      if (!Number.isFinite(price) || price <= 0) {
        res.status(400).json({ error: 'Price must be positive.' });
        return;
      }
      target.pricePkr = price;
    }
    if (body.compareAtPricePkr !== undefined) {
      const cmp = body.compareAtPricePkr ? Math.round(Number(body.compareAtPricePkr)) : undefined;
      target.compareAtPricePkr = cmp && cmp > target.pricePkr ? cmp : undefined;
      target.isOnSale = Boolean(target.compareAtPricePkr);
    }
    if (body.stock !== undefined) {
      const stock = Math.max(0, Math.floor(Number(body.stock)));
      target.stock = stock;
      target.inStock = stock > 0;
    }
    if (body.imageUrl !== undefined) {
      if (!isSafeImageUrl(String(body.imageUrl))) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }
      target.imageUrl = sanitizeText(body.imageUrl, 500);
    }
    if (body.shortDescription !== undefined) {
      target.shortDescription = sanitizeText(body.shortDescription, 240);
    }
    if (body.description !== undefined) {
      target.description = sanitizeText(body.description, 1200);
    }
    if (Array.isArray(body.sizes)) {
      target.sizes = body.sizes.map((s) => sanitizeText(s, 12)).filter(Boolean);
    }
    if (Array.isArray(body.colors)) {
      target.colors = body.colors
        .filter((c) => c && typeof c.name === 'string' && typeof c.hex === 'string')
        .map((c) => ({
          name: sanitizeText(c.name, 40),
          hex: /^#[0-9a-fA-F]{3,8}$/.test(c.hex.trim()) ? c.hex.trim() : '#142238',
        }));
    }
    if (typeof body.isNewArrival === 'boolean') target.isNewArrival = body.isNewArrival;
    if (typeof body.isBestSeller === 'boolean') target.isBestSeller = body.isBestSeller;
    if (typeof body.isFeatured === 'boolean') target.isFeatured = body.isFeatured;

    saveDatabase(db);
    res.json({ product: target });
  });

  // Delete Product
  app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Update Brand Info
  app.put('/api/admin/brand', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<SeedBrandConfig>;
    db.brand = {
      ...db.brand,
      whatsappNumber:
        body.whatsappNumber !== undefined
          ? sanitizeText(body.whatsappNumber, 30)
          : db.brand.whatsappNumber,
      whatsappDisplay:
        body.whatsappDisplay !== undefined
          ? sanitizeText(body.whatsappDisplay, 60)
          : db.brand.whatsappDisplay,
      isWhatsappPlaceholder:
        typeof body.isWhatsappPlaceholder === 'boolean'
          ? body.isWhatsappPlaceholder
          : db.brand.isWhatsappPlaceholder,
      contactEmail:
        body.contactEmail !== undefined
          ? sanitizeText(body.contactEmail, 160)
          : db.brand.contactEmail,
      isEmailPlaceholder:
        typeof body.isEmailPlaceholder === 'boolean'
          ? body.isEmailPlaceholder
          : db.brand.isEmailPlaceholder,
      businessHours:
        body.businessHours !== undefined
          ? sanitizeText(body.businessHours, 160)
          : db.brand.businessHours,
      freeShippingThresholdPkr:
        body.freeShippingThresholdPkr !== undefined
          ? Math.max(0, Math.round(Number(body.freeShippingThresholdPkr)))
          : db.brand.freeShippingThresholdPkr,
      standardShippingFeePkr:
        body.standardShippingFeePkr !== undefined
          ? Math.max(0, Math.round(Number(body.standardShippingFeePkr)))
          : db.brand.standardShippingFeePkr,
    };
    saveDatabase(db);
    res.json({ brand: db.brand });
  });

  // Update Store Locations
  app.put('/api/admin/stores', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as { stores?: SeedStoreLocation[] };
    if (!Array.isArray(body.stores)) {
      res.status(400).json({ error: 'Invalid stores payload.' });
      return;
    }
    db.stores = body.stores.slice(0, 20).map((s) => ({
      id: sanitizeText(s.id, 60) || crypto.randomUUID(),
      label: sanitizeText(s.label, 120),
      city: sanitizeText(s.city, 120),
      addressPlaceholder: sanitizeText(s.addressPlaceholder, 260),
      hoursPlaceholder: sanitizeText(s.hoursPlaceholder, 120),
      phonePlaceholder: sanitizeText(s.phonePlaceholder, 60),
      isHeadOffice: Boolean(s.isHeadOffice),
      isPlaceholder: Boolean(s.isPlaceholder),
    }));
    saveDatabase(db);
    res.json({ stores: db.stores });
  });

  // Vite dev middleware or production static assets
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fashion & Fashion server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
