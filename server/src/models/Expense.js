const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    subCategory: { type: String },
    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Card", "EMI", "Bank"],
      default: "Cash"
    },
    receiptFileId: { type: mongoose.Schema.Types.ObjectId },
    receiptFileName: { type: String },
    receiptContentType: { type: String },
    tags: [{ type: String }],
    notes: { type: String },
    date: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expense", expenseSchema);
