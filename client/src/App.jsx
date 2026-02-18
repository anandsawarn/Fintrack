import { useEffect, useMemo, useState } from "react";
import { apiRequest, uploadReceipt } from "./api";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import ExpensesView from "./components/ExpensesView";
import IncomeView from "./components/IncomeView";
import EmiView from "./components/EmiView";
import BudgetsView from "./components/BudgetsView";
import ReportsView from "./components/ReportsView";

const monthKey = () => new Date().toISOString().slice(0, 7);

const initialExpenseForm = {
  amount: "",
  category: "",
  customCategory: "",
  subCategory: "",
  paymentMode: "Cash",
  tags: "",
  notes: "",
  date: new Date().toISOString().slice(0, 10)
};

const initialEmiForm = {
  name: "",
  dueDate: new Date().toISOString().slice(0, 10),
  status: "upcoming"
};
const initialEmiFormExtended = {
  ...initialEmiForm,
  bank: "",
  startDate: "",
  endDate: "",
  totalAmount: "",
  monthlyAmount: ""
};



const initialIncomeForm = {
  source: "",
  amount: "",
  paymentMode: "Bank",
  notes: "",
  date: new Date().toISOString().slice(0, 10)
};

const initialBudgetForm = {
  category: "",
  customCategory: "",
  limit: "",
  month: new Date().toISOString().slice(0, 7),
  carryForward: true
};

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [authMode, setAuthMode] = useState("login");
  const [expenseForm, setExpenseForm] = useState(initialExpenseForm);
  const [receiptFile, setReceiptFile] = useState(null);
  const [incomeForm, setIncomeForm] = useState(initialIncomeForm);
  const [emiForm, setEmiForm] = useState(initialEmiFormExtended);
  const [budgetForm, setBudgetForm] = useState(initialBudgetForm);
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [budgetSuggestions, setBudgetSuggestions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [emis, setEmis] = useState([]);
  const [month, setMonth] = useState(monthKey());
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emiLoading, setEmiLoading] = useState(false);
  const [incomeLoading, setIncomeLoading] = useState(false);
  const [budgetLoading, setBudgetLoading] = useState(false);

  const isAuthed = Boolean(token);

  const expensesSum = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const incomesSum = incomes.reduce((sum, income) => sum + Number(income.amount), 0);
  const expenseTotal = Math.max(Number(summary?.expenseTotal ?? 0), expensesSum);
  const incomeTotal = Math.max(Number(summary?.incomeTotal ?? 0), incomesSum);
  const balance = incomeTotal - expenseTotal;

  const upcomingEmis = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return emis
      .filter((emi) => new Date(emi.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [emis]);

  const overdueEmis = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return emis.filter((emi) => {
      if (emi.status === "paid") {
        return false;
      }
      return new Date(emi.dueDate) < today;
    });
  }, [emis]);

  const recentExpenses = useMemo(() => expenses.slice(0, 5), [expenses]);

  const fetchExpenses = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/expenses?month=${month}`, token });
    console.debug("fetchExpenses ->", data);
    setExpenses(Array.isArray(data) ? data : []);
  };

  const fetchSummary = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/reports/monthly?month=${month}`, token });
    console.debug("fetchSummary ->", data);
    setSummary(data || { expenseTotal: 0, incomeTotal: 0, balance: 0, byCategory: [] });
  };

  const fetchYearly = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/reports/yearly?year=${year}`, token });
    setYearly(data);
  };

  const fetchIncomes = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/incomes?month=${month}`, token });
    console.debug("fetchIncomes ->", data);
    setIncomes(Array.isArray(data) ? data : []);
  };

  const fetchBudgets = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/budgets?month=${month}`, token });
    setBudgets(data);
  };

  const fetchBudgetAlerts = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/budgets/alerts?month=${month}`, token });
    setBudgetAlerts(data);
  };

  const fetchBudgetSuggestions = async () => {
    if (!token) return;
    const data = await apiRequest({ path: `/budgets/suggestions?month=${month}`, token });
    setBudgetSuggestions(data.suggestions || []);
  };

  const fetchEmis = async () => {
    if (!token) return;
    const data = await apiRequest({ path: "/emis", token });
    console.debug("fetchEmis ->", data);
    setEmis(Array.isArray(data) ? data : []);
  };

  // debug computed EMIs when `emis` changes
  useEffect(() => {
    console.debug("computedEmis ->", { emis, upcomingEmis, overdueEmis });
  }, [emis, upcomingEmis, overdueEmis]);

  useEffect(() => {
    if (!token) return;
    fetchExpenses();
    fetchSummary();
    fetchIncomes();
    fetchBudgets();
    fetchBudgetAlerts();
    fetchBudgetSuggestions();
  }, [token, month]);

  useEffect(() => {
    if (!token) return;
    fetchEmis();
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetchYearly();
  }, [token, year]);

  useEffect(() => {
    setBudgetForm((prev) => ({ ...prev, month }));
  }, [month]);

  const handleAuth = async (path, payload) => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest({ path, method: "POST", body: payload });
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const resolvedCategory =
      expenseForm.category === "custom"
        ? expenseForm.customCategory.trim()
        : expenseForm.category;

    if (!resolvedCategory) {
      setError("Category is required");
      return;
    }

    try {
      const payload = {
        ...expenseForm,
        category: resolvedCategory,
        amount: Number(expenseForm.amount),
        tags: expenseForm.tags
          ? expenseForm.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
          : []
      };

      const created = await apiRequest({ path: "/expenses", method: "POST", body: payload, token });
      if (receiptFile) {
        await uploadReceipt({ expenseId: created._id, file: receiptFile, token });
      }
      setExpenseForm(initialExpenseForm);
      setReceiptFile(null);
      await fetchExpenses();
      await fetchSummary();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExpenseDelete = async (id) => {
    setError("");
    try {
      await apiRequest({ path: `/expenses/${id}`, method: "DELETE", token });
      await fetchExpenses();
      await fetchSummary();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleViewReceipt = async (id) => {
    setError("");
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/expenses/${id}/receipt`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (!res.ok) {
        throw new Error("Receipt not available");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => window.URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEmiSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setEmiLoading(true);
    try {
      // compute amount: prefer totalAmount, else monthlyAmount * term, else 0
      let computedAmount = undefined;
      if (emiForm.totalAmount) computedAmount = Number(emiForm.totalAmount);
      else if (emiForm.monthlyAmount && emiForm.startDate && emiForm.endDate) {
        try {
          const s = new Date(emiForm.startDate);
          const e = new Date(emiForm.endDate);
          const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
          if (months > 0) computedAmount = Number(emiForm.monthlyAmount) * months;
        } catch (e) {
          computedAmount = undefined;
        }
      }

      const payload = {
        ...emiForm,
        amount: computedAmount !== undefined ? Number(computedAmount) : 0,
        totalAmount: emiForm.totalAmount ? Number(emiForm.totalAmount) : undefined,
        monthlyAmount: emiForm.monthlyAmount ? Number(emiForm.monthlyAmount) : undefined,
        notes: emiForm.notes || undefined
      };
      if (emiForm._id) {
        // update existing EMI
        await apiRequest({ path: `/emis/${emiForm._id}`, method: "PUT", body: payload, token });
      } else {
        await apiRequest({ path: "/emis", method: "POST", body: payload, token });
      }
      setEmiForm(initialEmiFormExtended);
      await fetchEmis();
    } catch (err) {
      setError(err.message);
    } finally {
      setEmiLoading(false);
    }
  };

  const handleEmiDelete = async (id) => {
    setError("");
    try {
      await apiRequest({ path: `/emis/${id}`, method: "DELETE", token });
      await fetchEmis();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEmiPay = async (id) => {
    setError("");
    try {
      const promise = apiRequest({ path: `/emis/${id}/pay`, method: "POST", token });
      await promise;
      await fetchEmis();
      return promise;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleEmiStatusChange = async (id, newStatus) => {
    setError("");
    try {
      const payload = { status: newStatus };
      const promise = apiRequest({ path: `/emis/${id}`, method: "PUT", body: payload, token });
      await promise;
      await fetchEmis();
      return promise;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handleIncomeSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIncomeLoading(true);
    try {
      const payload = {
        ...incomeForm,
        amount: Number(incomeForm.amount)
      };

      await apiRequest({ path: "/incomes", method: "POST", body: payload, token });
      setIncomeForm(initialIncomeForm);
      await fetchIncomes();
      await fetchSummary();
      await fetchYearly();
    } catch (err) {
      setError(err.message);
    } finally {
      setIncomeLoading(false);
    }
  };

  const handleIncomeDelete = async (id) => {
    setError("");
    try {
      await apiRequest({ path: `/incomes/${id}`, method: "DELETE", token });
      await fetchIncomes();
      await fetchSummary();
      await fetchYearly();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBudgetSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBudgetLoading(true);
    try {
      const resolvedCategory =
        budgetForm.category === "custom"
          ? budgetForm.customCategory.trim()
          : budgetForm.category;

      if (!resolvedCategory) {
        setError("Budget category is required");
        setBudgetLoading(false);
        return;
      }

      const payload = {
        ...budgetForm,
        category: resolvedCategory,
        limit: Number(budgetForm.limit)
      };

      await apiRequest({ path: "/budgets", method: "POST", body: payload, token });
      setBudgetForm(initialBudgetForm);
      await fetchBudgets();
      await fetchBudgetAlerts();
    } catch (err) {
      setError(err.message);
    } finally {
      setBudgetLoading(false);
    }
  };

  const handleBudgetDelete = async (id) => {
    setError("");
    try {
      await apiRequest({ path: `/budgets/${id}`, method: "DELETE", token });
      await fetchBudgets();
      await fetchBudgetAlerts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
  };

  return (
    <div className="min-h-screen gradient-bg px-6 py-10 text-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <Navbar
          isAuthed={isAuthed}
          view={view}
          onNavigate={setView}
          onLogout={handleLogout}
          user={user}
          authMode={authMode}
          onAuthModeChange={setAuthMode}
        />

        {error && (
          <div className="rounded-xl border border-red-400 bg-red-100 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {!isAuthed ? (
          <main className="mx-auto w-full max-w-lg rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">{authMode === "login" ? "Welcome back" : "Create account"}</h2>
              <button
                onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                className="text-xs uppercase tracking-[0.2em] text-dusk"
              >
                {authMode === "login" ? "Need an account?" : "Have an account?"}
              </button>
            </div>
            <form className="mt-6 grid gap-4" onSubmit={(e) => {
              e.preventDefault();
              if (authMode === "login") {
                const email = e.target.email?.value || "";
                const password = e.target.password?.value || "";
                handleAuth("/auth/login", { email, password });
              } else {
                const name = e.target.name?.value || "";
                const email = e.target.email?.value || "";
                const password = e.target.password?.value || "";
                handleAuth("/auth/register", { name, email, password });
              }
            }}>
              {authMode === "register" && (
                <input name="name" placeholder="Name" className="w-full rounded-2xl border border-dusk/30 px-4 py-3" />
              )}
              <input name="email" type="email" placeholder="Email" className="w-full rounded-2xl border border-dusk/30 px-4 py-3" />
              <input name="password" type="password" placeholder="Password" className="w-full rounded-2xl border border-dusk/30 px-4 py-3" />
              <button type="submit" disabled={loading} className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand disabled:opacity-60">
                {loading ? "Please wait" : authMode === "login" ? "Login" : "Create"}
              </button>
            </form>
          </main>
        ) : (
          <main className="space-y-8">
            {view === "dashboard" && (
              <Dashboard
                expenseTotal={expenseTotal}
                incomeTotal={incomeTotal}
                balance={balance}
                month={month}
                setMonth={setMonth}
                summary={summary}
                upcomingEmis={upcomingEmis}
                overdueCount={overdueEmis.length}
                recentExpenses={recentExpenses}
                onNavigate={setView}
              />
            )}
            {view === "income" && (
              <IncomeView
                month={month}
                setMonth={setMonth}
                incomeTotal={incomeTotal}
                incomeForm={incomeForm}
                setIncomeForm={setIncomeForm}
                incomes={incomes}
                onSubmit={handleIncomeSubmit}
                onDelete={handleIncomeDelete}
                loading={incomeLoading}
              />
            )}
            {view === "expenses" && (
              <ExpensesView
                month={month}
                setMonth={setMonth}
                total={expenseTotal}
                expenseForm={expenseForm}
                setExpenseForm={setExpenseForm}
                receiptFile={receiptFile}
                setReceiptFile={setReceiptFile}
                expenses={expenses}
                onSubmit={handleExpenseSubmit}
                onDelete={handleExpenseDelete}
                onViewReceipt={handleViewReceipt}
              />
            )}
            {view === "budgets" && (
              <BudgetsView
                month={month}
                setMonth={setMonth}
                budgetForm={budgetForm}
                setBudgetForm={setBudgetForm}
                budgets={budgets}
                alerts={budgetAlerts}
                suggestions={budgetSuggestions}
                onSubmit={handleBudgetSubmit}
                onDelete={handleBudgetDelete}
                loading={budgetLoading}
              />
            )}
            {view === "emis" && (
              <EmiView
                emiForm={emiForm}
                setEmiForm={setEmiForm}
                emis={emis}
                onSubmit={handleEmiSubmit}
                onDelete={handleEmiDelete}
                onPay={handleEmiPay}
                onStatusChange={handleEmiStatusChange}
                loading={emiLoading}
              />
            )}
            {view === "reports" && (
              <ReportsView
                month={month}
                setMonth={setMonth}
                year={year}
                setYear={setYear}
                summary={summary}
                yearly={yearly}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
