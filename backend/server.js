import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import authRoutes from './routes/authRoutes.js';
import mealRoutes from './routes/mealRoutes.js';
import managerRoutes from './routes/managerRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/manager', managerRoutes);

// Error Handling
app.use((error, req, res, next) => {
  console.error(error);
  return res.status(500).json({
    message: 'An unexpected server error occurred.',
  });
});

app.get("/", (req, res) => {
  res.send("MessSave Backend is running successfully!");
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });