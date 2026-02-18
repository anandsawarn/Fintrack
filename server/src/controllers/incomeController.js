const Income = require("../models/Income");
const History = require("../models/History");
const { getMonthRange } = require("./expenseController");

const listIncomes = async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    const range = getMonthRange(req.query.month);
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }

    const incomes = await Income.find(filter).sort({ date: -1 });
    res.json(incomes);
  } catch (err) {
    next(err);
  }
};

const createIncome = async (req, res, next) => {
  try {
    const { source, amount, paymentMode, notes, date } = req.body;
    if (!source || !amount || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const income = await Income.create({
      user: req.userId,
      source,
      amount,
      paymentMode: paymentMode || "Bank",
      notes: notes || "",
      date
    });

    try {
      await History.create({ user: req.userId, type: "income", refId: income._id, action: "created", data: income.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write income history", e);
    }

    res.status(201).json(income);
  } catch (err) {
    next(err);
  }
};

const updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.userId });
    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    const fields = ["source", "amount", "paymentMode", "notes", "date"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        income[field] = req.body[field];
      }
    });

    await income.save();
    try {
      await History.create({ user: req.userId, type: "income", refId: income._id, action: "updated", data: income.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write income update history", e);
    }
    res.json(income);
  } catch (err) {
    next(err);
  }
};

const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    try {
      await History.create({ user: req.userId, type: "income", refId: income._id, action: "deleted", data: income.toObject(), date: new Date() });
    } catch (e) {
      console.error("Failed to write income delete history", e);
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

module.exports = { listIncomes, createIncome, updateIncome, deleteIncome };
