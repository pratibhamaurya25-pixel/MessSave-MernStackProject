import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import Attendance from '../models/Attendance.js';
import Menu from '../models/Menu.js';
import User from '../models/User.js';

const router = express.Router();
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner'];

function getTodayDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
}

router.get('/today', async (req, res) => {
  const date = getTodayDate();
  const defaultMenu = {
    breakfast: 'Poha, banana, and chai',
    lunch: 'Dal, rice, roti, and seasonal vegetables',
    dinner: 'Paneer curry, rice, and salad',
  };

  const menu = await Menu.findOneAndUpdate(
    { date },
    { $setOnInsert: { date, ...defaultMenu } },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
  );

  return res.json({
    date: menu.date,
    Breakfast: menu.breakfast,
    Lunch: menu.lunch,
    Dinner: menu.dinner,
  });
});

// This public endpoint only returns anonymous, hostel-wide totals for the landing page.
router.get('/impact', async (req, res) => {
  const date = getTodayDate();
  const [totalStudents, skippedMeals] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Attendance.countDocuments({ date, status: 'Skipping' }),
  ]);
  const estimatedFoodSavedKg = Number((skippedMeals * 0.35).toFixed(2));

  return res.json({
    date,
    totalStudents,
    mealsSavedToday: skippedMeals,
    estimatedFoodSavedKg,
  });
});

router.get('/my-attendance', authMiddleware, async (req, res) => {
  const date = getTodayDate();
  const [attendanceRecords, user] = await Promise.all([
    Attendance.find({ user: req.user.id, date }),
    User.findById(req.user.id).select('rewardPoints'),
  ]);

  if (!user) {
    return res.status(404).json({ message: 'User account was not found.' });
  }

  const meals = Object.fromEntries(MEAL_TYPES.map((mealType) => [mealType, null]));
  for (const record of attendanceRecords) {
    meals[record.mealType] = record.status;
  }

  return res.json({ date, meals, rewardPoints: user.rewardPoints });
});

router.post('/toggle', authMiddleware, async (req, res) => {
  const { date, mealType, status } = req.body || {};

  if (!isValidDate(date)) {
    return res.status(400).json({ message: 'Date must be a valid YYYY-MM-DD date.' });
  }

  if (!MEAL_TYPES.includes(mealType)) {
    return res.status(400).json({
      message: 'Meal type must be Breakfast, Lunch, or Dinner.',
    });
  }

  if (!['Eating', 'Skipping'].includes(status)) {
    return res.status(400).json({ message: 'Status must be Eating or Skipping.' });
  }

  const attendanceKey = { user: req.user.id, date, mealType };
  await Attendance.findOneAndUpdate(
    attendanceKey,
    {
      $set: { status },
      $setOnInsert: { pointsAwarded: false },
    },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  let rewardClaim = null;
  let rewardReversal = null;
  if (status === 'Skipping') {
    rewardClaim = await Attendance.findOneAndUpdate(
      { ...attendanceKey, status: 'Skipping', pointsAwarded: { $ne: true } },
      { $set: { pointsAwarded: true } },
      { returnDocument: 'after' }
    );
  } else {
    rewardReversal = await Attendance.findOneAndUpdate(
      { ...attendanceKey, status: 'Eating', pointsAwarded: true },
      { $set: { pointsAwarded: false } },
      { returnDocument: 'after' }
    );
  }

  const user = await User.findById(req.user.id).select('rewardPoints');

  if (!user) {
    return res.status(404).json({ message: 'User account was not found.' });
  }

  if (rewardClaim) {
    user.rewardPoints += 10;
    await user.save();
  } else if (rewardReversal) {
    user.rewardPoints = Math.max(0, user.rewardPoints - 10);
    await user.save();
  }

  return res.json({
    date,
    mealType,
    status,
    pointsAwarded: Boolean(rewardClaim),
    rewardPoints: user.rewardPoints,
  });
});

export default router;