const express = require("express");
const auth = require("../middleware/auth");
const {
	monthlySummary,
	yearlySummary,
	exportCsv,
	exportXlsx,
	exportPdf,
	historyList,
	transactionsList
} = require("../controllers/reportController");

const router = express.Router();

router.use(auth);
router.get("/monthly", monthlySummary);
router.get("/yearly", yearlySummary);
router.get("/history", historyList);
router.get("/transactions", transactionsList);
router.get("/export", exportCsv);
router.get("/export/xlsx", exportXlsx);
router.get("/export/pdf", exportPdf);

module.exports = router;
