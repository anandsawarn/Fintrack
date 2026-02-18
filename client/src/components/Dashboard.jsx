import { useState } from "react";

const Dashboard = ({
  expenseTotal,
  incomeTotal,
  balance,
  month,
  setMonth,
  summary,
  upcomingEmis,
  overdueCount,
  recentExpenses,
  onNavigate
}) => {
  const expenseDisplay = Number.isFinite(Number(expenseTotal)) ? Number(expenseTotal) : 0;
  const incomeDisplay = Number.isFinite(Number(incomeTotal)) ? Number(incomeTotal) : 0;
  const balanceDisplay = Number.isFinite(Number(balance)) ? Number(balance) : incomeDisplay - expenseDisplay;
  const hasData = expenseDisplay > 0 || incomeDisplay > 0;
  const [showDebug, setShowDebug] = useState(false);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl">This month</h2>
            <p className="text-sm text-dusk">Balance: ₹{balanceDisplay.toFixed(2)}</p>
          </div>
          <input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="rounded-full border border-dusk/30 px-4 py-2 text-sm"
          />
        </div>
        {!hasData && (
          <div className="mt-4 rounded-2xl border border-dusk/10 bg-white px-4 py-3 text-sm text-dusk">
            No income or expenses for this month. Change the month selector or add a new entry.
          </div>
        )}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <button
            onClick={() => onNavigate("income")}
            className="rounded-2xl border border-dusk/10 bg-white px-4 py-4 text-left transition hover:shadow"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Income</p>
            <p className="font-display text-3xl">₹{incomeDisplay.toFixed(2)}</p>
          </button>
          <button
            onClick={() => onNavigate("expenses")}
            className="rounded-2xl border border-dusk/10 bg-white px-4 py-4 text-left transition hover:shadow"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Expenses</p>
            <p className="font-display text-3xl">₹{expenseDisplay.toFixed(2)}</p>
          </button>
          <button
            onClick={() => onNavigate("emis")}
            className="rounded-2xl border border-dusk/10 bg-white px-4 py-4 text-left transition hover:shadow"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Upcoming EMIs</p>
            <p className="font-display text-3xl">{upcomingEmis.length}</p>
          </button>
          <div className="rounded-2xl border border-dusk/10 bg-white px-4 py-4 text-left">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Next EMI reminder</p>
            {upcomingEmis.length ? (
              (() => {
                const n = upcomingEmis[0];
                return (
                  <div className="mt-2">
                    <div className="font-display">{n.name}</div>
                    <div className="text-xs text-dusk">Bank: {n.bank || "-"}</div>
                    <div className="text-xs text-dusk">Due: {new Date(n.dueDate).toLocaleDateString()}</div>
                    {n.monthlyAmount && <div className="text-sm">₹{Number(n.monthlyAmount).toFixed(2)} / month</div>}
                    {(n.startDate || n.endDate) && (
                      <div className="text-xs text-dusk">{n.startDate ? new Date(n.startDate).toLocaleDateString() : "-"} → {n.endDate ? new Date(n.endDate).toLocaleDateString() : "-"}</div>
                    )}
                  </div>
                );
              })()
            ) : (
              <p className="text-sm text-dusk">No upcoming EMIs.</p>
            )}
          </div>
          <button
            onClick={() => onNavigate("emis")}
            className="rounded-2xl border border-dusk/10 bg-white px-4 py-4 text-left transition hover:shadow"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Overdue</p>
            <p className="font-display text-3xl">{overdueCount}</p>
          </button>
        </div>
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl">Recent expenses</h3>
            <button
              onClick={() => onNavigate("expenses")}
              className="text-xs uppercase tracking-[0.2em] text-dusk"
            >
              View all
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {recentExpenses.length ? (
              recentExpenses.map((expense) => (
                <div key={expense._id} className="flex items-center justify-between rounded-2xl bg-sand px-4 py-3">
                  <div>
                    <p className="font-display">{expense.category}</p>
                    <p className="text-xs text-dusk">{new Date(expense.date).toLocaleDateString()}</p>
                  </div>
                  <p className="font-display text-lg">₹{Number(expense.amount).toFixed(2)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-dusk">No expenses yet.</p>
            )}
          </div>
        </div>
        <div className="mt-6">
          <button
            onClick={() => setShowDebug((s) => !s)}
            className="text-xs uppercase tracking-[0.2em] text-dusk"
          >
            {showDebug ? "Hide debug" : "Show debug"}
          </button>
          {showDebug && (
            <pre className="mt-4 max-h-64 overflow-auto rounded-md bg-[#f7f7f7] p-3 text-xs text-dusk">
              {JSON.stringify(
                {
                  summary,
                  expenseDisplay,
                  incomeDisplay,
                  balanceDisplay,
                  emis,
                  upcomingEmis,
                  overdueEmis
                },
                null,
                2
              )}
            </pre>
          )}
        </div>
      </section>

      <section className="rounded-3xl bg-ink p-6 text-sand shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl">Category summary</h2>
            <p className="text-sm text-sand/70">Spending breakdown for the month.</p>
          </div>
          <button
            onClick={() => onNavigate("reports")}
            className="rounded-full border border-sand/50 px-4 py-2 text-xs uppercase tracking-[0.2em]"
          >
            Reports
          </button>
        </div>
        <div className="mt-6 space-y-4">
          {summary?.byCategory?.length ? (
            summary.byCategory.map((item) => (
              <div key={item._id} className="flex items-center justify-between">
                <span className="text-sm uppercase tracking-widest text-sand/70">{item._id}</span>
                <span className="font-display text-xl">₹{item.total.toFixed(2)}</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-sand/70">No summary yet.</p>
          )}
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("budgets")}
            className="inline-flex items-center gap-2 rounded-full border border-sand/50 px-4 py-2 text-xs uppercase tracking-[0.2em]"
          >
            Manage budgets
          </button>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
