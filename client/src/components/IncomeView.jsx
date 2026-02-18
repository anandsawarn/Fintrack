import IncomeForm from "./IncomeForm";
import IncomeList from "./IncomeList";

const IncomeView = ({
  month,
  setMonth,
  incomeTotal,
  incomeForm,
  setIncomeForm,
  incomes,
  onSubmit,
  onDelete,
  loading
}) => {
  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Income</h2>
          <p className="text-sm text-dusk">Total income: ₹{incomeTotal.toFixed(2)}</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className="rounded-full border border-dusk/30 px-4 py-2 text-sm"
        />
      </div>
      <IncomeForm form={incomeForm} setForm={setIncomeForm} onSubmit={onSubmit} loading={loading} />
      <IncomeList incomes={incomes} onDelete={onDelete} />
    </section>
  );
};

export default IncomeView;
