const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const attachReceipt = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Missing receipt file" });
    }

    const expense = await Expense.findOne({ _id: req.params.id, user: req.userId });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    expense.receiptFileId = req.file.id;
    expense.receiptFileName = req.file.filename;
    expense.receiptContentType = req.file.contentType;

    await expense.save();
    res.json({
      message: "Receipt uploaded",
      receiptFileId: expense.receiptFileId,
      receiptFileName: expense.receiptFileName
    });
  } catch (err) {
    next(err);
  }
};

const streamReceipt = async (req, res, next) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.fileId);
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "receipts"
    });

    res.setHeader("Content-Type", "application/octet-stream");
    bucket.openDownloadStream(fileId).on("error", () => {
      res.status(404).json({ message: "Receipt not found" });
    }).pipe(res);
  } catch (err) {
    next(err);
  }
};

const streamReceiptForExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.userId });
    if (!expense || !expense.receiptFileId) {
      return res.status(404).json({ message: "Receipt not found" });
    }

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "receipts"
    });

    res.setHeader("Content-Type", expense.receiptContentType || "application/octet-stream");
    bucket.openDownloadStream(expense.receiptFileId).on("error", () => {
      res.status(404).json({ message: "Receipt not found" });
    }).pipe(res);
  } catch (err) {
    next(err);
  }
};

module.exports = { attachReceipt, streamReceipt, streamReceiptForExpense };
