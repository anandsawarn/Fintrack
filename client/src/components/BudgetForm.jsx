import { defaultCategories } from "../data/constants";

const BudgetForm = ({ form, setForm, onSubmit, loading }) => {
  const handleCategoryChange = (value) => {
    setForm({
      ...form,
      category: value,
      customCategory: value === "custom" ? form.customCategory : ""
    });
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <select
          value={form.category}
          onChange={(event) => handleCategoryChange(event.target.value)}
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        >
          <option value="">Select category</option>
          {defaultCategories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
          <option value="custom">Custom</option>
        </select>
        <input
          type="number"
          value={form.limit}
          onChange={(event) => setForm({ ...form, limit: event.target.value })}
          placeholder="Monthly limit"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
      </div>
      {form.category === "custom" && (
        <input
          value={form.customCategory}
          onChange={(event) => setForm({ ...form, customCategory: event.target.value })}
          placeholder="Custom category"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
      )}
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-dusk">
          <input
            type="checkbox"
            checked={form.carryForward}
            onChange={(event) => setForm({ ...form, carryForward: event.target.checked })}
          />
          Carry forward unused budget
        </label>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand disabled:opacity-60"
      >
        {loading ? "Saving" : "Add budget"}
      </button>
    </form>
  );
};

export default BudgetForm;
