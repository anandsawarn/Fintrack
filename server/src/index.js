const dotenv = require("dotenv");

dotenv.config();

const express = require("express");
const cors = require("cors");
const connectDb = require("./utils/connectDb");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const reportRoutes = require("./routes/reportRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const emiRoutes = require("./routes/emiRoutes");
const incomeRoutes = require("./routes/incomeRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// CORS: allow configurable origins via env `CORS_ORIGIN` or legacy `CLIENT_ORIGIN`.
// Support comma-separated list of origins. If no origin header (server-to-server), allow.
const rawOrigins = process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = rawOrigins.split(",").map((s) => s.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      // allow non-browser requests like curl/postman or same-origin
      if (!origin) return callback(null, true);

      // exact match or wildcard
      if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return callback(null, true);

      // allow Vercel-hosted frontends (any subdomain that ends with .vercel.app)
      try {
        if (typeof origin === 'string' && origin.endsWith('.vercel.app')) return callback(null, true);
      } catch (err) {
        // ignore and fall through to deny
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/emis", emiRoutes);
app.use("/api/incomes", incomeRoutes);

app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed", err);
    process.exit(1);
  });
