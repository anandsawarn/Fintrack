const mongoose = require("mongoose");

const emiSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
      amount: { type: Number, required: true },
      bank: { type: String },
      dueDate: { type: Date, required: true },
      startDate: { type: Date },
      endDate: { type: Date },
      totalAmount: { type: Number },
      monthlyAmount: { type: Number },
    status: {
      type: String,
      enum: ["upcoming", "paid", "overdue"],
      default: "upcoming"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Emi", emiSchema);
