const Budget = require("../models/Budget");
const Expense = require("../models/Expense");
const { getMonthRange } = require("./expenseController");

const parseMonthKey = (monthKey) => {
  if (!monthKey) return null;
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return null;
  return { year, month };
};

const getPreviousMonthKey = (monthKey) => {
  const parsed = parseMonthKey(monthKey);
  if (!parsed) return null;
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
  date.setUTCMonth(date.getUTCMonth() - 1);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const listBudgets = async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.month) {
      filter.month = req.query.month;
    }
    const budgets = await Budget.find(filter).sort({ month: -1 });
    res.json(budgets);
  } catch (err) {
    next(err);
  }
};

const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, carryForward } = req.body;
    if (!category || !limit || !month) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const budget = await Budget.create({
      user: req.userId,
      category,
      limit,
      month,
      carryForward: carryForward !== false
    });
    res.status(201).json(budget);
  } catch (err) {
    next(err);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.userId });
    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    const fields = ["category", "limit", "month", "carryForward"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        budget[field] = req.body[field];
      }
    });

    await budget.save();
    res.json(budget);
  } catch (err) {
    next(err);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

const budgetAlerts = async (req, res, next) => {
  try {
    const range = getMonthRange(req.query.month);
    if (!range) {
      return res.status(400).json({ message: "Missing or invalid month" });
    }

    const budgets = await Budget.find({ user: req.userId, month: req.query.month });
    const categories = budgets.map((budget) => budget.category);

    const previousMonthKey = getPreviousMonthKey(req.query.month);
    const previousRange = getMonthRange(previousMonthKey);
    const previousBudgets = previousMonthKey
      ? await Budget.find({ user: req.userId, month: previousMonthKey })
      : [];
    const previousBudgetByCategory = previousBudgets.reduce((acc, budget) => {
      acc[budget.category] = budget;
      return acc;
    }, {});

    const expenses = await Expense.aggregate([
      {
        $match: {
          user: req.userId,
          category: { $in: categories },
          date: { $gte: range.start, $lt: range.end }
        }
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      }
    ]);

    const previousExpenses = previousRange
      ? await Expense.aggregate([
          {
            $match: {
              user: req.userId,
              category: { $in: categories },
              date: { $gte: previousRange.start, $lt: previousRange.end }
            }
          },
          {
            $group: {
              _id: "$category",
              total: { $sum: "$amount" }
            }
          }
        ])
      : [];

    const totalsByCategory = expenses.reduce((acc, row) => {
      acc[row._id] = row.total;
      return acc;
    }, {});

    const previousTotalsByCategory = previousExpenses.reduce((acc, row) => {
      acc[row._id] = row.total;
      return acc;
    }, {});

    const alerts = budgets.map((budget) => {
      const spent = totalsByCategory[budget.category] || 0;
      const previousBudget = previousBudgetByCategory[budget.category];
      const previousSpent = previousTotalsByCategory[budget.category] || 0;
      const previousRemaining = previousBudget
        ? Math.max(previousBudget.limit - previousSpent, 0)
        : 0;
      const carryForwardAmount = budget.carryForward ? previousRemaining : 0;
      const effectiveLimit = budget.limit + carryForwardAmount;
      const usagePercent = effectiveLimit ? (spent / effectiveLimit) * 100 : 0;
      const alertLevel = usagePercent >= 100 ? "100" : usagePercent >= 80 ? "80" : "ok";

      return {
        category: budget.category,
        limit: budget.limit,
        effectiveLimit,
        carryForwardAmount,
        spent,
        remaining: effectiveLimit - spent,
        usagePercent,
        alertLevel,
        over: spent > effectiveLimit
      };
    });

    res.json(alerts);
  } catch (err) {
    next(err);
  }
};

const budgetSuggestions = async (req, res, next) => {
  try {
    const parsed = parseMonthKey(req.query.month);
    if (!parsed) {
      return res.status(400).json({ message: "Missing or invalid month" });
    }

    const end = new Date(Date.UTC(parsed.year, parsed.month - 1, 1));
    const start = new Date(end);
    start.setUTCMonth(start.getUTCMonth() - 3);

    const totals = await Expense.aggregate([
      {
        $match: {
          user: req.userId,
          date: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      }
    ]);

    const suggestions = totals.map((row) => ({
      category: row._id,
      suggestedLimit: row.total / 3
    }));

    res.json({ month: req.query.month, suggestions });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  budgetAlerts,
  budgetSuggestions
};
