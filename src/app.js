require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');
const connectDB    = require('./config/db');
const { general, ocr } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Register cron jobs (daily push notification reminder)
require('./services/cronService');

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' })); // 10mb needed for base64 image uploads
app.use(general);                          // global rate limit
app.use('/ocr', ocr);                     // tighter limit on OCR route

// ── Routes ────────────────────────────────────────────────────
app.use('/user',     require('./routes/user'));
app.use('/food',     require('./routes/food'));
app.use('/workout',  require('./routes/workout'));
app.use('/ocr',      require('./routes/ocr'));
app.use('/progress', require('./routes/progress'));

// Health check
app.get('/', (req, res) => res.json({ status: 'Loop API running' }));

// ── Global error handler (must be last) ──────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
