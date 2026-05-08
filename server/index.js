
require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Venue = require('./Venue');
const Service = require('./Service');
const BookingRoutes = require('./routes/bookings');
const authRoutes = require('./routes/auth');
const app = express();
const PORT = process.env.PORT || 5000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Middleware (must be before routes)
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Debug: log every request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Image upload endpoint
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image provided' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

// Auth routes
console.log('Mounting /api/auth routes...');
app.use('/api/auth', authRoutes);
// Bookings API
console.log('Mounting /api/bookings routes...');
app.use('/api/bookings', BookingRoutes);
console.log("🟡 Server file loaded...");

// Root-level test route
app.get('/test', (req, res) => {
  console.log('Root /test route hit');
  res.json({ message: 'Root test route working!' });
});

// Add a new service
app.post('/api/services', async (req, res) => {
  try {
    const service = new Service(req.body);
    await service.save();
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ error: 'Failed to add service', details: err.message });
  }
});

// Update a service
app.patch('/api/services/:id', async (req, res) => {
  try {
    const updated = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Service not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update service', details: err.message });
  }
});

// Delete a service
app.delete('/api/services/:id', async (req, res) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Service not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete service', details: err.message });
  }
});
// Add a new venue
app.post('/api/venues', async (req, res) => {
  try {
    const venue = new Venue(req.body);
    await venue.save();
    res.status(201).json(venue);
  } catch (err) {
    console.log('Venue creation error:', err);
    res.status(400).json({ error: 'Failed to add venue', details: err.message });
  }
});

// Update a venue
app.patch('/api/venues/:id', async (req, res) => {
  try {
    const updated = await Venue.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Venue not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update venue', details: err.message });
  }
});

// Delete a venue
app.delete('/api/venues/:id', async (req, res) => {
  try {
    const deleted = await Venue.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Venue not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete venue', details: err.message });
  }
});

app.get('/', (req, res) => {
  res.send(`🚀 Server is running on port ${PORT}`);
});

// Get all venues
app.get('/api/venues', async (req, res) => {
  try {
    const { owner } = req.query;
    const filter = owner ? { owner } : {};
    const venues = await Venue.find(filter);
    res.json(venues);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch venues' });
  }
});

// Get all services
app.get('/api/services', async (req, res) => {
  try {
    const { provider } = req.query;
    const filter = provider ? { provider } : {};
    const services = await Service.find(filter);
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});
// MongoDB connection (removed deprecated options)
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log('✅ Connected to MongoDB');

  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err);
});
