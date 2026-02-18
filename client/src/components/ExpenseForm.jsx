import { categoryMap, defaultCategories, paymentModes } from "../data/constants";

const ExpenseForm = ({ form, setForm, onSubmit, receiptFile, setReceiptFile }) => {
  const subCategories =
    form.category && form.category !== "custom" ? categoryMap[form.category] || [] : [];

  const handleCategoryChange = (value) => {
    const nextSubCategories = value && value !== "custom" ? categoryMap[value] || [] : [];
    setForm({
      ...form,
      category: value,
      customCategory: value === "custom" ? form.customCategory : "",
      subCategory: nextSubCategories.includes(form.subCategory) ? form.subCategory : ""
    });
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <input
          type="number"
          value={form.amount}
          onChange={(event) => setForm({ ...form, amount: event.target.value })}
          placeholder="Amount"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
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
      {form.category && form.category !== "custom" && subCategories.length > 0 && (
        <select
          value={form.subCategory}
          onChange={(event) => setForm({ ...form, subCategory: event.target.value })}
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
        >
          <option value="">Select sub-category</option>
          {subCategories.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <input
          value={form.tags}
          onChange={(event) => setForm({ ...form, tags: event.target.value })}
          placeholder="Tags (comma separated)"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
        />
        <select
          value={form.paymentMode}
          onChange={(event) => setForm({ ...form, paymentMode: event.target.value })}
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
        >
          {paymentModes.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={form.date}
          onChange={(event) => setForm({ ...form, date: event.target.value })}
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
      </div>
      <textarea
        value={form.notes}
        onChange={(event) => setForm({ ...form, notes: event.target.value })}
        placeholder="Notes"
        className="h-24 w-full rounded-2xl border border-dusk/30 px-4 py-3"
      />
      <div className="flex flex-col gap-2">
        <label className="text-xs uppercase tracking-[0.2em] text-dusk">Receipt (image)</label>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => setReceiptFile(event.target.files?.[0] || null)}
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3 text-sm"
        />
        {receiptFile && <p className="text-xs text-dusk">Selected: {receiptFile.name}</p>}
      </div>
      <button
        type="submit"
        className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand"
      >
        Add expense
      </button>
    </form>
  );
};

export default ExpenseForm;
