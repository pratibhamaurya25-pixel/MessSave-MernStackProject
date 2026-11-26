import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      unique: true,
    },
    breakfast: {
      type: String,
      required: true,
      trim: true,
    },
    lunch: {
      type: String,
      required: true,
      trim: true,
    },
    dinner: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Menu || mongoose.model('Menu', menuSchema);