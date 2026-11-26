import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Dinner'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Eating', 'Skipping'],
      required: true,
    },
    pointsAwarded: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

attendanceSchema.index({ user: 1, date: 1, mealType: 1 }, { unique: true });

export default
  mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);