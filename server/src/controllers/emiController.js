const Emi = require("../models/Emi");
const History = require("../models/History");

const listEmis = async (req, res, next) => {
  try {
    // use lean() for performance and compute runtime status client-agnostically
    const raw = await Emi.find({ user: req.userId }).sort({ dueDate: 1 }).lean().exec();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const emis = raw.map((e) => {
      const due = e.dueDate ? new Date(e.dueDate) : null;
      let computedStatus = e.status;
      if (e.status !== "paid") {
        if (due && due < today) computedStatus = "overdue";
        else computedStatus = "upcoming";
      }
      return { ...e, status: computedStatus };
    });
    res.json(emis);
  } catch (err) {
    next(err);
  }
};

const createEmi = async (req, res, next) => {
  try {
    const { name, amount, dueDate, status, bank, startDate, endDate, totalAmount, monthlyAmount } = req.body;
    if (!name || !amount || !dueDate) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let computedMonthly = monthlyAmount;
    // if totalAmount and a start/end are provided, compute monthly amount
    if ((!computedMonthly || Number.isNaN(Number(computedMonthly))) && totalAmount && startDate && endDate) {
      try {
        const s = new Date(startDate);
        const e = new Date(endDate);
        const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
        if (months > 0) computedMonthly = Number(totalAmount) / months;
      } catch (e) {
        computedMonthly = undefined;
      }
    }

    // if monthlyAmount + period provided but totalAmount missing, compute total
    let computedTotal = totalAmount;
    if ((!computedTotal || Number.isNaN(Number(computedTotal))) && computedMonthly && startDate && endDate) {
      try {
        const s = new Date(startDate);
        const e = new Date(endDate);
        const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
        if (months > 0) computedTotal = Number(computedMonthly) * months;
      } catch (e) {
        computedTotal = undefined;
      }
    }

    const emi = await Emi.create({
      user: req.userId,
      name,
      amount,
      bank: bank || "",
      dueDate,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      totalAmount: computedTotal || totalAmount || undefined,
      monthlyAmount: computedMonthly || undefined,
      status: status || "upcoming"
    });

    // record history for created EMI
    try {
      await History.create({
        user: req.userId,
        type: "emi",
        refId: emi._id,
        action: "created",
        data: emi.toObject(),
        date: new Date()
      });
    } catch (e) {
      // don't block main flow
      console.error("Failed to write EMI history", e);
    }

    res.status(201).json(emi);
  } catch (err) {
    next(err);
  }
};

const updateEmi = async (req, res, next) => {
  try {
    const emi = await Emi.findOne({ _id: req.params.id, user: req.userId });
    if (!emi) {
      return res.status(404).json({ message: "EMI not found" });
    }

    const fields = ["name", "amount", "dueDate", "status"];
      // include new fields
      const extra = ["bank", "startDate", "endDate", "totalAmount", "monthlyAmount"];
      const allFields = fields.concat(extra);
      const changed = {};
      allFields.forEach((field) => {
        if (req.body[field] !== undefined && String(emi[field]) !== String(req.body[field])) {
          changed[field] = { from: emi[field], to: req.body[field] };
          emi[field] = req.body[field];
        }
      });

    // if monthlyAmount + period present but totalAmount is empty, compute total
    try {
      if ((!emi.totalAmount || Number.isNaN(Number(emi.totalAmount))) && emi.monthlyAmount && emi.startDate && emi.endDate) {
        const s = new Date(emi.startDate);
        const e = new Date(emi.endDate);
        const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
        if (months > 0) emi.totalAmount = Number(emi.monthlyAmount) * months;
      }
    } catch (e) {
      // ignore compute errors
    }

    await emi.save();

    // if meaningful changes, write history
    if (Object.keys(changed).length) {
      try {
        await History.create({
          user: req.userId,
          type: "emi",
          refId: emi._id,
          action: "updated",
          data: { changed, emi: emi.toObject() },
          date: new Date()
        });
      } catch (e) {
        console.error("Failed to write EMI update history", e);
      }
    }

    res.json(emi);
  } catch (err) {
    next(err);
  }
};

const deleteEmi = async (req, res, next) => {
  try {
    const emi = await Emi.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!emi) {
      return res.status(404).json({ message: "EMI not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

const payEmi = async (req, res, next) => {
  try {
    const emi = await Emi.findOne({ _id: req.params.id, user: req.userId });
    if (!emi) return res.status(404).json({ message: "EMI not found" });
    if (emi.status === "paid") return res.json(emi);

    const old = { ...emi.toObject() };
    emi.status = "paid";
    await emi.save();

    try {
      await History.create({
        user: req.userId,
        type: "emi",
        refId: emi._id,
        action: "marked_paid",
        data: { from: old.status, to: emi.status, emi: emi.toObject() },
        date: new Date()
      });
    } catch (e) {
      console.error("Failed to write EMI pay history", e);
    }

    res.json(emi);
  } catch (err) {
    next(err);
  }
};

module.exports = { listEmis, createEmi, updateEmi, deleteEmi, payEmi };
