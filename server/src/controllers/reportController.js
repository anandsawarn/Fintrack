const Expense = require("../models/Expense");
const Income = require("../models/Income");
const Emi = require("../models/Emi");
const History = require("../models/History");
const PDFDocument = require("pdfkit");
const XLSX = require("xlsx");
const { toCsv } = require("../utils/csv");
const { getMonthRange } = require("./expenseController");

const getCustomRange = ({ from, to }) => {
  if (!from || !to) {
    return null;
  }

  const start = new Date(from);
  const end = new Date(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
};

const getYearRange = (year) => {
  if (!year) {
    return null;
  }

  const parsed = Number(year);
  if (!parsed) {
    return null;
  }

  const start = new Date(Date.UTC(parsed, 0, 1));
  const end = new Date(Date.UTC(parsed + 1, 0, 1));
  return { start, end };
};

const monthlySummary = async (req, res, next) => {
  try {
    const range = getMonthRange(req.query.month);
    const match = { user: req.userId };
    if (range) {
      match.date = { $gte: range.start, $lt: range.end };
    }

    const results = await Expense.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const incomeMatch = { user: req.userId };
    if (range) {
      incomeMatch.date = { $gte: range.start, $lt: range.end };
    }

    const [incomeTotalRow] = await Income.aggregate([
      { $match: incomeMatch },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const expenseTotal = results.reduce((sum, item) => sum + item.total, 0);
    const incomeTotal = incomeTotalRow?.total || 0;
    res.json({ expenseTotal, incomeTotal, balance: incomeTotal - expenseTotal, byCategory: results });
  } catch (err) {
    next(err);
  }
};

const yearlySummary = async (req, res, next) => {
  try {
    const range = getYearRange(req.query.year);
    if (!range) {
      return res.status(400).json({ message: "Missing or invalid year" });
    }

    const expenseMatch = { user: req.userId, date: { $gte: range.start, $lt: range.end } };
    const incomeMatch = { user: req.userId, date: { $gte: range.start, $lt: range.end } };

    const [expenseTotals, incomeTotals] = await Promise.all([
      Expense.aggregate([
        { $match: expenseMatch },
        { $group: { _id: { $month: "$date" }, total: { $sum: "$amount" } } },
        { $sort: { _id: 1 } }
      ]),
      Income.aggregate([
        { $match: incomeMatch },
        { $group: { _id: { $month: "$date" }, total: { $sum: "$amount" } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    const expenseByMonth = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      total: 0
    }));
    const incomeByMonth = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      total: 0
    }));

    expenseTotals.forEach((row) => {
      expenseByMonth[row._id - 1].total = row.total;
    });
    incomeTotals.forEach((row) => {
      incomeByMonth[row._id - 1].total = row.total;
    });

    const expenseTotal = expenseTotals.reduce((sum, row) => sum + row.total, 0);
    const incomeTotal = incomeTotals.reduce((sum, row) => sum + row.total, 0);

    res.json({
      year: Number(req.query.year),
      expenseByMonth,
      incomeByMonth,
      expenseTotal,
      incomeTotal,
      balance: incomeTotal - expenseTotal
    });
  } catch (err) {
    next(err);
  }
};

const exportCsv = async (req, res, next) => {
  try {
    const range = getCustomRange(req.query) || getMonthRange(req.query.month);
    const filter = { user: req.userId };
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }

    const type = req.query.type === "income" ? "income" : req.query.type === "transactions" ? "transactions" : "expenses";

    if (type === "transactions") {
      const dataParam = req.query.data || "all"; // all|income|expenses|emis
      let rows = [];
      if (dataParam === "income" || dataParam === "all") {
        const incomes = await Income.find(filter).sort({ date: -1 });
        rows = rows.concat(incomes.map((r) => ({ __type: "income", row: r })));
      }
      if (dataParam === "expenses" || dataParam === "all") {
        const expenses = await Expense.find(filter).sort({ date: -1 });
        rows = rows.concat(expenses.map((r) => ({ __type: "expense", row: r })));
      }
      if (dataParam === "emis" || dataParam === "all") {
        const emis = await Emi.find(filter).sort({ dueDate: -1 });
        rows = rows.concat(emis.map((r) => ({ __type: "emi", row: r })));
      }
      if (dataParam === "history" || dataParam === "all") {
        const histories = await History.find({ user: req.userId }).sort({ date: -1 });
        rows = rows.concat(histories.map((h) => ({ __type: "history", row: h })));
      }

      const header = ["date", "type", "description", "amount", "meta"];
      const csv = toCsv({
        rows,
        header,
        mapRow: ({ __type, row }) => {
          if (__type === "income") {
            return [new Date(row.date).toISOString(), "income", row.source || "", row.amount, row.paymentMode || ""];
          }
          if (__type === "expense") {
            return [new Date(row.date).toISOString(), "expense", row.category || "", row.amount, (row.tags || []).join("|")];
          }
          if (__type === "emi") {
            return [new Date(row.dueDate || row.createdAt || Date.now()).toISOString(), "emi", row.name || "", row.amount, row.status || ""];
          }
          if (__type === "history") {
            const h = row;
            return [new Date(h.date || h.createdAt || Date.now()).toISOString(), "history", h.type + ": " + (h.action || ""), "", JSON.stringify(h.data || {})];
          }
          return ["", "", "", "", ""];
        }
      });

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=transactions.csv`);
      return res.send(csv);
    }

    // existing single-type CSV (income or expenses)
    const header =
      type === "income"
        ? ["date", "amount", "source", "paymentMode", "notes"]
        : ["date", "amount", "category", "subCategory", "paymentMode", "tags", "notes"];

    const rows =
      type === "income"
        ? await Income.find(filter).sort({ date: -1 })
        : await Expense.find(filter).sort({ date: -1 });

    const csv = toCsv({
      rows,
      header,
      mapRow: (row) =>
        type === "income"
          ? [
              new Date(row.date).toISOString(),
              row.amount,
              row.source,
              row.paymentMode || "",
              row.notes || ""
            ]
          : [
              new Date(row.date).toISOString(),
              row.amount,
              row.category,
              row.subCategory || "",
              row.paymentMode || "",
              (row.tags || []).join("|"),
              row.notes || ""
            ]
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=${type}.csv`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

const exportXlsx = async (req, res, next) => {
  try {
    const range = getCustomRange(req.query) || getMonthRange(req.query.month);
    const filter = { user: req.userId };
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }

    const type = req.query.type === "income" ? "income" : req.query.type === "transactions" ? "transactions" : "expenses";

    if (type === "transactions") {
      const dataParam = req.query.data || "all";
      let rows = [];
      if (dataParam === "income" || dataParam === "all") {
        const incomes = await Income.find(filter).sort({ date: -1 });
        rows = rows.concat(incomes.map((r) => ({ type: "income", date: r.date, amount: r.amount, desc: r.source || "", meta: r.paymentMode || "" })));
      }
      if (dataParam === "expenses" || dataParam === "all") {
        const expenses = await Expense.find(filter).sort({ date: -1 });
        rows = rows.concat(expenses.map((r) => ({ type: "expense", date: r.date, amount: r.amount, desc: r.category || "", meta: (r.tags || []).join("|") })));
      }
      if (dataParam === "emis" || dataParam === "all") {
        const emis = await Emi.find(filter).sort({ dueDate: -1 });
        rows = rows.concat(emis.map((r) => ({ type: "emi", date: r.dueDate || r.createdAt, amount: r.amount, desc: r.name || "", meta: r.status || "" })));
      }
      if (dataParam === "history" || dataParam === "all") {
        const histories = await History.find({ user: req.userId }).sort({ date: -1 });
        rows = rows.concat(histories.map((h) => ({ type: "history", date: h.date, amount: "", desc: `${h.type}: ${h.action || ""}`, meta: JSON.stringify(h.data || {}) })));
      }

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "transactions");
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      const nameToken = req.query.from && req.query.to ? `${req.query.from}_to_${req.query.to}` : req.query.month || "all";
      res.setHeader("Content-Disposition", `attachment; filename=transactions-${nameToken}.xlsx`);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      return res.send(buffer);
    }

    const rows =
      type === "income"
        ? await Income.find(filter).sort({ date: -1 })
        : await Expense.find(filter).sort({ date: -1 });

    const data = rows.map((row) =>
      type === "income"
        ? {
            date: row.date,
            amount: row.amount,
            source: row.source,
            paymentMode: row.paymentMode || "",
            notes: row.notes || ""
          }
        : {
            date: row.date,
            amount: row.amount,
            category: row.category,
            subCategory: row.subCategory || "",
            paymentMode: row.paymentMode || "",
            tags: (row.tags || []).join("|"),
            notes: row.notes || ""
          }
    );

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, type);

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    const nameToken = req.query.from && req.query.to
      ? `${req.query.from}_to_${req.query.to}`
      : req.query.month || "all";
    res.setHeader("Content-Disposition", `attachment; filename=${type}-${nameToken}.xlsx`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.send(buffer);
  } catch (err) {
    next(err);
  }
};

const exportPdf = async (req, res, next) => {
  try {
    const range = getCustomRange(req.query) || getMonthRange(req.query.month);
    const filter = { user: req.userId };
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }

    const type = req.query.type === "transactions" ? "transactions" : "summary";
    const dataParam = req.query.data || "all"; // income|expenses|emis|all

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader("Content-Type", "application/pdf");
    const nameToken = req.query.from && req.query.to
      ? `${req.query.from}_to_${req.query.to}`
      : req.query.month || "all";
    res.setHeader("Content-Disposition", `attachment; filename=${dataParam}-${type}-${nameToken}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text("Expense Tracker Report");
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Type: ${dataParam}`);
    doc.text(`View: ${type}`);
    if (req.query.from && req.query.to) {
      doc.text(`Range: ${req.query.from} to ${req.query.to}`);
    } else if (req.query.month) {
      doc.text(`Month: ${req.query.month}`);
    }
    doc.moveDown();

    if (type === "summary") {
      const [expenseSummary, incomeSummary] = await Promise.all([
        Expense.aggregate([
          { $match: filter },
          { $group: { _id: "$category", total: { $sum: "$amount" } } },
          { $sort: { total: -1 } }
        ]),
        Income.aggregate([
          { $match: filter },
          { $group: { _id: null, total: { $sum: "$amount" } } }
        ])
      ]);

      const expenseTotal = expenseSummary.reduce((sum, row) => sum + row.total, 0);
      const incomeTotal = incomeSummary[0]?.total || 0;

      doc.fontSize(14).text(`Income Total: ${incomeTotal.toFixed(2)}`);
      doc.fontSize(14).text(`Expense Total: ${expenseTotal.toFixed(2)}`);
      doc.fontSize(14).text(`Balance: ${(incomeTotal - expenseTotal).toFixed(2)}`);
      doc.moveDown();

      doc.fontSize(12).text("Category Breakdown:");
      doc.moveDown(0.5);
      expenseSummary.forEach((row) => {
        doc.text(`${row._id}: ${row.total.toFixed(2)}`);
      });
    } else {
      // transactions view - support income, expenses, emis or all combined
      const rows = [];
      if (dataParam === "income" || dataParam === "all") {
        const incomes = await Income.find(filter).sort({ date: -1 });
        incomes.forEach((row) => rows.push({ type: "income", date: row.date, text: `${new Date(row.date).toLocaleDateString()} | ${row.source || ""} | ${row.amount} | ${row.paymentMode || ""}` }));
      }
      if (dataParam === "expenses" || dataParam === "all") {
        const expenses = await Expense.find(filter).sort({ date: -1 });
        expenses.forEach((row) => rows.push({ type: "expense", date: row.date, text: `${new Date(row.date).toLocaleDateString()} | ${row.category || ""} | ${row.subCategory || ""} | ${row.amount} | ${row.paymentMode || ""}` }));
      }
      if (dataParam === "emis" || dataParam === "all") {
        const emis = await Emi.find(filter).sort({ dueDate: -1 });
        emis.forEach((row) => rows.push({ type: "emi", date: row.dueDate || row.createdAt, text: `${new Date(row.dueDate || row.createdAt).toLocaleDateString()} | ${row.name || ""} | ${row.amount} | ${row.status || ""}` }));
      }
        if (dataParam === "history" || dataParam === "all") {
          const histories = await History.find({ user: req.userId }).sort({ date: -1 });
          histories.forEach((h) => rows.push({ type: "history", date: h.date, text: `${new Date(h.date || h.createdAt).toLocaleDateString()} | history | ${h.type} | ${h.action || ""} | ${JSON.stringify(h.data || {})}` }));
        }

      // sort by date desc
      rows.sort((a, b) => new Date(b.date) - new Date(a.date));

      rows.forEach((r) => {
        doc.text(r.text);
      });
    }

    doc.end();
  } catch (err) {
    next(err);
  }
};



const historyList = async (req, res, next) => {
  try {
    const range = getCustomRange(req.query) || getMonthRange(req.query.month);
    const filter = { user: req.userId };
    if (range) {
      filter.date = { $gte: range.start, $lt: range.end };
    }
    // allow filtering by history type (expense|income|emi) and action (e.g. marked_paid)
    if (req.query.type) filter.type = req.query.type;
    if (req.query.action) filter.action = req.query.action;

    const histories = await History.find(filter).sort({ date: -1 }).limit(1000);
    res.json(histories);
  } catch (err) {
    next(err);
  }
};

module.exports = { monthlySummary, yearlySummary, exportCsv, exportXlsx, exportPdf, historyList };

const transactionsList = async (req, res, next) => {
  try {
    const range = getCustomRange(req.query) || getMonthRange(req.query.month);
    const filter = { user: req.userId };
    if (range) {
      // expenses and incomes use `date`, emis use `dueDate`, history use `date`
      filter.$or = [
        { date: { $gte: range.start, $lt: range.end } },
        { dueDate: { $gte: range.start, $lt: range.end } },
        { date: { $gte: range.start, $lt: range.end } }
      ];
    }

    const dataParam = req.query.data || "all";
    const rows = [];
    if (dataParam === "income" || dataParam === "all") {
      const incomes = await Income.find({ user: req.userId, ...(range ? { date: { $gte: range.start, $lt: range.end } } : {}) }).sort({ date: -1 });
      incomes.forEach((r) => rows.push({ date: r.date, type: "income", description: r.source || "", amount: r.amount, meta: r.paymentMode || "", raw: r }));
    }
    if (dataParam === "expenses" || dataParam === "all") {
      const expenses = await Expense.find({ user: req.userId, ...(range ? { date: { $gte: range.start, $lt: range.end } } : {}) }).sort({ date: -1 });
      expenses.forEach((r) => rows.push({ date: r.date, type: "expense", description: r.category || "", amount: r.amount, meta: (r.tags || []).join("|"), raw: r }));
    }
    if (dataParam === "emis" || dataParam === "all") {
      const emis = await Emi.find({ user: req.userId, ...(range ? { dueDate: { $gte: range.start, $lt: range.end } } : {}) }).sort({ dueDate: -1 });
      emis.forEach((r) => rows.push({ date: r.dueDate || r.createdAt, type: "emi", description: r.name || "", amount: r.amount, meta: r.status || "", raw: r }));
    }
    if (dataParam === "history" || dataParam === "all") {
      const histories = await History.find({ user: req.userId, ...(range ? { date: { $gte: range.start, $lt: range.end } } : {}) }).sort({ date: -1 });
      histories.forEach((h) => rows.push({ date: h.date, type: "history", description: `${h.type}: ${h.action || ""}`, amount: null, meta: JSON.stringify(h.data || {}), raw: h }));
    }

    rows.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

module.exports = { monthlySummary, yearlySummary, exportCsv, exportXlsx, exportPdf, historyList, transactionsList };

