import { paymentModes } from "../data/constants";

const IncomeForm = ({ form, setForm, onSubmit, loading }) => {
  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <input
          value={form.source}
          onChange={(event) => setForm({ ...form, source: event.target.value })}
          placeholder="Income source"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
        <input
          type="number"
          value={form.amount}
          onChange={(event) => setForm({ ...form, amount: event.target.value })}
          placeholder="Amount"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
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
      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand disabled:opacity-60"
      >
        {loading ? "Saving" : "Add income"}
      </button>
    </form>
  );
};

export default IncomeForm;
