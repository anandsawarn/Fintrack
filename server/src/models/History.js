const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["expense", "income", "emi"], required: true },
    refId: { type: mongoose.Schema.Types.ObjectId },
    action: { type: String },
    data: { type: mongoose.Schema.Types.Mixed },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("History", historySchema);
