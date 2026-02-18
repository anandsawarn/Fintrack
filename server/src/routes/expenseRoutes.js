const express = require("express");
const auth = require("../middleware/auth");
const {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense
} = require("../controllers/expenseController");
// receipt handling removed

const router = express.Router();

router.use(auth);
router.get("/", listExpenses);
router.post("/", createExpense);
// receipt routes removed
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

module.exports = router;
