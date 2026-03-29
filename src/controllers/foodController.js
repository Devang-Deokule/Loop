const FoodLog = require('../models/FoodLog');

// GET /food/today
const getTodayLog = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
    const log = await FoodLog.findOne({ userId: req.user.uid, date: today });

    if (!log) {
      return res.json({ date: today, items: [], totals: { calories: 0, protein: 0 } });
    }

    const totals = log.items.reduce(
      (acc, item) => {
        acc.calories += item.calories;
        acc.protein  += item.protein;
        return acc;
      },
      { calories: 0, protein: 0 }
    );

    res.json({ date: today, items: log.items, totals });
  } catch (err) {
    next(err);
  }
};

// POST /food/add
const addFood = async (req, res, next) => {
  try {
    const { name, calories, protein, meal } = req.body;
    // Values already validated + coerced by validate middleware

    const today = new Date().toISOString().split('T')[0];

    const log = await FoodLog.findOneAndUpdate(
      { userId: req.user.uid, date: today },
      { $push: { items: { name, calories, protein, meal } } },
      { new: true, upsert: true }
    );

    res.status(201).json({ message: 'Food added', log });
  } catch (err) {
    next(err);
  }
};

// DELETE /food/item/:itemId
const deleteFood = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const log = await FoodLog.findOneAndUpdate(
      { userId: req.user.uid, date: today },
      { $pull: { items: { _id: req.params.itemId } } },
      { new: true }
    );

    if (!log) return res.status(404).json({ error: 'Log not found' });

    res.json({ message: 'Item removed', log });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTodayLog, addFood, deleteFood };
