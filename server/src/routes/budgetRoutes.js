const express = require("express");
const auth = require("../middleware/auth");
const {
  listBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  budgetAlerts,
  budgetSuggestions
} = require("../controllers/budgetController");

const router = express.Router();

router.use(auth);
router.get("/", listBudgets);
router.post("/", createBudget);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);
router.get("/suggestions", budgetSuggestions);
router.get("/alerts", budgetAlerts);

module.exports = router;
