const Expense = require("../models/Expense");
const History = require("../models/History");

const getMonthRange = (month) => {
  if (!month) {
    return null;
  }
  const [year, monthIndex] = month.split("-").map(Number);
  if (!year || !monthIndex) {
    return null;
  }
  const start = new Date(Date.UTC(year, monthIndex - 1, 1));
  const end = new Date(Date.UTC(year, monthIndex, 1));
  return { start, end };
};

const listExpenses = async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    const range = getMonthRange(req.query.month);
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const { amount, category, subCategory, paymentMode, tags, notes, date } = req.body;
    if (!amount || !category || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const expense = await Expense.create({
      user: req.userId,
      amount,
      category,
      subCategory: subCategory || "",
      paymentMode: paymentMode || "Cash",
      tags: tags || [],
      notes: notes || "",
      date
    });

    // record history
    try {
      await History.create({ user: req.userId, type: "expense", refId: expense._id, action: "created", data: expense.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write expense history", e);
    }

    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.userId });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const fields = ["amount", "category", "subCategory", "paymentMode", "tags", "notes", "date"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        expense[field] = req.body[field];
      }
    });

    await expense.save();
    try {
      await History.create({ user: req.userId, type: "expense", refId: expense._id, action: "updated", data: expense.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write expense update history", e);
    }
    res.json(expense);
  } catch (err) {
    next(err);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    try {
      await History.create({ user: req.userId, type: "expense", refId: expense._id, action: "deleted", data: expense.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write expense delete history", e);
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

module.exports = { listExpenses, createExpense, updateExpense, deleteExpense, getMonthRange };
