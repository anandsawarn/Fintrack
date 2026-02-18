const BudgetSuggestions = ({ suggestions }) => {
  if (!suggestions.length) {
    return <p className="mt-4 text-sm text-dusk">No suggestions yet.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {suggestions.map((item) => (
        <div key={item.category} className="rounded-2xl border border-dusk/10 bg-white px-4 py-3">
          <p className="text-xs uppercase tracking-[0.2em] text-dusk">{item.category}</p>
          <p className="mt-2 font-display text-lg">₹{item.suggestedLimit.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
};

export default BudgetSuggestions;
