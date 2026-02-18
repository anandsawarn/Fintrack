const IncomeList = ({ incomes, onDelete }) => {
  if (!incomes.length) {
    return <p className="mt-6 text-sm text-dusk">No income entries yet.</p>;
  }

  return (
    <div className="mt-8 space-y-4">
      {incomes.map((income) => (
        <div
          key={income._id}
          className="flex flex-col gap-2 rounded-2xl border border-dusk/10 bg-white px-4 py-3 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="font-display text-lg">₹{Number(income.amount).toFixed(2)}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{income.source}</p>
            <p className="text-xs text-dusk">{new Date(income.date).toLocaleDateString()}</p>
          </div>
          <span className="rounded-full bg-sand px-3 py-1 text-xs uppercase tracking-[0.2em] text-dusk">
            {income.paymentMode || "Bank"}
          </span>
          <button
            onClick={() => onDelete(income._id)}
            className="text-xs uppercase tracking-[0.2em] text-red-500"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default IncomeList;
