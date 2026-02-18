const mongoose = require("mongoose");

const incomeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    source: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Card", "EMI", "Bank"],
      default: "Bank"
    },
    notes: { type: String },
    date: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Income", incomeSchema);
