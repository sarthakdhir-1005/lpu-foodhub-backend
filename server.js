const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
dotenv.config();
connectDB();
const app = express();
app.use(cors({
  origin: [
    'https://lpu-foodhub.vercel.app',
    'https://partner-page-by-sarthak-harmeet.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
  ],
  credentials: true
}));
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/offers', require('./routes/offerRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.get('/', (req, res) => res.send('LPU FoodHub Backend Running'));
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on ' + PORT));