const path = require('path');
const fs = require('fs');
const os = require('os');
const backendEnvPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(backendEnvPath)) {
  require('dotenv').config({ path: backendEnvPath });
} else {
  require('dotenv').config();
}
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { seedDatabase } = require('./seeds/seed');

// Import routes
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const colorRoutes = require('./routes/colorRoutes');
const patternRoutes = require('./routes/patternRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Static asset folders
const uploadsDir = isServerless
  ? path.join(os.tmpdir(), 'smartwall-uploads')
  : path.join(__dirname, '../uploads');
const samplesDir = path.join(__dirname, '../samples');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!isServerless && !fs.existsSync(samplesDir)) {
  fs.mkdirSync(samplesDir, { recursive: true });
}

app.use('/uploads', express.static(uploadsDir));
if (fs.existsSync(samplesDir)) {
  app.use('/samples', express.static(samplesDir));
}

// Ensure DB connection & seeding complete before handling API requests (required in serverless)
let dbInitPromise = null;
function ensureDatabaseReady() {
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      await connectDB();
      await seedDatabase();
    })().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
}

app.use('/api', async (req, res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (err) {
    next(err);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/colors', colorRoutes);
app.use('/api/patterns', patternRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    appName: 'Smart Wall Paint Visualizer API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Serve Angular frontend in production (non-serverless)
const frontendDistPath = path.join(__dirname, '../../frontend/dist/frontend/browser');
if (!isServerless && fs.existsSync(frontendDistPath)) {
  console.log(`Serving Angular frontend build from: ${frontendDistPath}`);
  app.use(express.static(frontendDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/samples')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server when running directly (not as a Vercel serverless module)
if (!isServerless && require.main === module) {
  ensureDatabaseReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`====================================================`);
        console.log(`  Smart Wall Paint Visualizer Full-Stack Web App:`);
        console.log(`  URL: http://localhost:${PORT}`);
        console.log(`  Health API: http://localhost:${PORT}/api/health`);
        console.log(`====================================================`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

module.exports = app;
