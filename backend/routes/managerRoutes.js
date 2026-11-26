import express from 'express';
import authMiddleware, { requireManager } from '../middleware/authMiddleware.js';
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

router.use(authMiddleware, requireManager);

router.get('/headcount', async (req, res) => {
  const date = getTodayDate();
  const [totalStudents, meals] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Promise.all(
      MEAL_TYPES.map(async (mealType) => {
        const [eatingCount, skippingCount] = await Promise.all([
          Attendance.countDocuments({ date, mealType, status: 'Eating' }),
          Attendance.countDocuments({ date, mealType, status: 'Skipping' }),
        ]);

        return [
          mealType,
          {
            Eating: eatingCount,
            Skipping: skippingCount,
            estimatedFoodSavedKg: Number((skippingCount * 0.35).toFixed(2)),
          },
        ];
      })
    ),
  ]);

  const mealCounts = Object.fromEntries(meals);
  const estimatedFoodSavedKg = Number(
    Object.values(mealCounts)
      .reduce((total, meal) => total + meal.estimatedFoodSavedKg, 0)
      .toFixed(2)
  );

  return res.json({
    date,
    totalStudents,
    meals: mealCounts,
    estimatedFoodSavedKg,
  });
});

router.post('/menu', async (req, res) => {
  const { breakfast, lunch, dinner } = req.body || {};
  const menuItems = { breakfast, lunch, dinner };

  if (Object.values(menuItems).some((item) => typeof item !== 'string' || !item.trim())) {
    return res.status(400).json({
      message: 'Breakfast, lunch, and dinner must each have a menu description.',
    });
  }

  const date = getTodayDate();
  const menu = await Menu.findOneAndUpdate(
    { date },
    {
      $set: {
        breakfast: breakfast.trim(),
        lunch: lunch.trim(),
        dinner: dinner.trim(),
      },
      $setOnInsert: { date },
    },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return res.json({
    date: menu.date,
    Breakfast: menu.breakfast,
    Lunch: menu.lunch,
    Dinner: menu.dinner,
  });
});

export default router;