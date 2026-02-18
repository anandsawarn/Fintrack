import BudgetForm from "./BudgetForm";
import BudgetAlerts from "./BudgetAlerts";
import BudgetSuggestions from "./BudgetSuggestions";
import BudgetList from "./BudgetList";

const BudgetsView = ({
  month,
  setMonth,
  budgetForm,
  setBudgetForm,
  budgets,
  alerts,
  suggestions,
  onSubmit,
  onDelete,
  loading
}) => {
  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Budgets</h2>
          <p className="text-sm text-dusk">Set category budgets and track usage.</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(event) => {
            setMonth(event.target.value);
            setBudgetForm({ ...budgetForm, month: event.target.value });
          }}
          className="rounded-full border border-dusk/30 px-4 py-2 text-sm"
        />
      </div>

      <BudgetForm form={budgetForm} setForm={setBudgetForm} onSubmit={onSubmit} loading={loading} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h3 className="font-display text-xl">Alerts</h3>
          <BudgetAlerts alerts={alerts} />
        </div>
        <div>
          <h3 className="font-display text-xl">Suggestions (3-month avg)</h3>
          <BudgetSuggestions suggestions={suggestions} />
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-display text-xl">Your budgets</h3>
        <BudgetList budgets={budgets} onDelete={onDelete} />
      </div>
    </section>
  );
};

export default BudgetsView;
