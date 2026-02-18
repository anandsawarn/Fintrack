import ExpenseForm from "./ExpenseForm";
import ExpenseList from "./ExpenseList";

const ExpensesView = ({
  month,
  setMonth,
  total,
  expenseForm,
  setExpenseForm,
  receiptFile,
  setReceiptFile,
  expenses,
  onSubmit,
  onDelete,
  onViewReceipt
}) => {
  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Expenses</h2>
          <p className="text-sm text-dusk">Total spend: ₹{total.toFixed(2)}</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className="rounded-full border border-dusk/30 px-4 py-2 text-sm"
        />
      </div>
      <ExpenseForm
        form={expenseForm}
        setForm={setExpenseForm}
        onSubmit={onSubmit}
        receiptFile={receiptFile}
        setReceiptFile={setReceiptFile}
      />
      <ExpenseList expenses={expenses} onDelete={onDelete} onViewReceipt={onViewReceipt} />
    </section>
  );
};

export default ExpensesView;
