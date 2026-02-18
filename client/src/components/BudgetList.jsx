const BudgetList = ({ budgets, onDelete }) => {
  if (!budgets.length) {
    return <p className="mt-4 text-sm text-dusk">No budgets yet.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {budgets.map((budget) => (
        <div
          key={budget._id}
          className="flex flex-col gap-2 rounded-2xl border border-dusk/10 bg-white px-4 py-3 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="font-display text-lg">₹{Number(budget.limit).toFixed(2)}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{budget.category}</p>
            <p className="text-xs text-dusk">{budget.month}</p>
          </div>
          <span className="rounded-full bg-sand px-3 py-1 text-xs uppercase tracking-[0.2em] text-dusk">
            {budget.carryForward ? "Carry-forward" : "No carry"}
          </span>
          <button
            onClick={() => onDelete(budget._id)}
            className="text-xs uppercase tracking-[0.2em] text-red-500"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default BudgetList;
