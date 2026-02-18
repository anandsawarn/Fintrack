const express = require("express");
const auth = require("../middleware/auth");
const { streamReceipt } = require("../controllers/receiptController");

const router = express.Router();

router.use(auth);
router.get("/:fileId", streamReceipt);

module.exports = router;
