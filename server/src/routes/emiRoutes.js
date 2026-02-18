const express = require("express");
const auth = require("../middleware/auth");
const { listEmis, createEmi, updateEmi, deleteEmi, payEmi } = require("../controllers/emiController");

const router = express.Router();

router.use(auth);
router.get("/", listEmis);
router.post("/", createEmi);
router.put("/:id", updateEmi);
router.post("/:id/pay", payEmi);
router.delete("/:id", deleteEmi);

module.exports = router;
