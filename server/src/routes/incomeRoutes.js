const express = require("express");
const auth = require("../middleware/auth");
const {
  listIncomes,
  createIncome,
  updateIncome,
  deleteIncome
} = require("../controllers/incomeController");

const router = express.Router();

router.use(auth);
router.get("/", listIncomes);
router.post("/", createIncome);
router.put("/:id", updateIncome);
router.delete("/:id", deleteIncome);

module.exports = router;
