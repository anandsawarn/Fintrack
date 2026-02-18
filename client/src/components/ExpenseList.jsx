const ExpenseList = ({ expenses, onDelete, onViewReceipt }) => {
  if (!expenses.length) {
    return <p className="mt-6 text-sm text-dusk">No expenses yet.</p>;
  }

  return (
    <div className="mt-8 space-y-4">
      {expenses.map((expense) => (
        <div
          key={expense._id}
          className="flex flex-col gap-2 rounded-2xl border border-dusk/10 bg-white px-4 py-3 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="font-display text-lg">₹{Number(expense.amount).toFixed(2)}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{expense.category}</p>
            {expense.subCategory && <p className="text-xs text-dusk">{expense.subCategory}</p>}
            <p className="text-xs text-dusk">{new Date(expense.date).toLocaleDateString()}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-dusk">
            <span className="rounded-full bg-sand px-3 py-1">
              {expense.paymentMode || "Cash"}
            </span>
            {expense.receiptFileId && (
              <button
                onClick={() => onViewReceipt(expense._id)}
                className="rounded-full border border-dusk/20 px-3 py-1 text-xs uppercase tracking-[0.2em]"
              >
                View receipt
              </button>
            )}
            {expense.tags?.map((tag) => (
              <span key={tag} className="rounded-full bg-sand px-3 py-1">
                {tag}
              </span>
            ))}
          </div>
          <button
            onClick={() => onDelete(expense._id)}
            className="text-xs uppercase tracking-[0.2em] text-red-500"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default ExpenseList;
