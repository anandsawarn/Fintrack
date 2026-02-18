import { useEffect, useState } from "react";

const EmiForm = ({ form, setForm, onSubmit, loading }) => {
  const [manualTotal, setManualTotal] = useState(false);

  const monthCount = (start, end) => {
    try {
      const s = new Date(start);
      const e = new Date(end);
      if (isNaN(s) || isNaN(e) || e < s) return 0;
      const years = e.getFullYear() - s.getFullYear();
      const months = e.getMonth() - s.getMonth();
      const dayAdj = e.getDate() >= s.getDate() ? 1 : 0;
      return years * 12 + months + dayAdj;
    } catch (err) {
      return 0;
    }
  };

  // auto-calc total when monthly + period available and user didn't manually edit total
  useEffect(() => {
    const m = Number(form.monthlyAmount);
    if (!manualTotal && m > 0 && form.startDate && form.endDate) {
      const months = monthCount(form.startDate, form.endDate);
      if (months > 0) {
        const total = Number(m) * months;
        if (!form.totalAmount || Number(form.totalAmount) !== total) {
          setForm({ ...form, totalAmount: total });
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.monthlyAmount, form.startDate, form.endDate, manualTotal]);

  // if user types into total, consider it manual override
  const onTotalChange = (e) => {
    setManualTotal(true);
    setForm({ ...form, totalAmount: e.target.value });
  };

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold">EMI name</span>
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="e.g. Home loan EMI"
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
            required
          />
        </label>
        <div />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold">Next payment (Due date)</span>
          <input
            type="date"
            value={form.dueDate}
            onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
            required
          />
          <p className="text-xs text-dusk mt-1">Date of the next EMI installment.</p>
        </label>
        <label className="block">
          <span className="text-xs font-semibold">Status</span>
          <select
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
          >
            <option value="upcoming">Upcoming</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
          <p className="text-xs text-dusk mt-1">Choose current payment status.</p>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold">Bank / Lender</span>
          <input
            value={form.bank || ""}
            onChange={(e) => setForm({ ...form, bank: e.target.value })}
            placeholder="e.g. SBI, HDFC"
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold">Start Date (EMI term start)</span>
          <input
            type="date"
            value={form.startDate || ""}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
            aria-label="Start Date"
          />
          <p className="text-xs text-dusk mt-1">Start of the EMI term (used with End Date to compute term).</p>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold">End Date (EMI term end)</span>
          <input
            type="date"
            value={form.endDate || ""}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
            aria-label="End Date"
          />
          <p className="text-xs text-dusk mt-1">End of the EMI term (inclusive).</p>
        </label>
        <label className="block">
          <span className="text-xs font-semibold">Total amount</span>
          <input
            type="number"
            value={form.totalAmount || ""}
            onChange={onTotalChange}
            placeholder="Auto from monthly + period or enter manually"
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
          />
          <p className="text-xs text-dusk mt-1">Overall total over the term. Auto-calculated when Monthly EMI + period are set.</p>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold">Monthly EMI (per month)</span>
          <input
            type="number"
            value={form.monthlyAmount || ""}
            onChange={(e) => {
              setManualTotal(false);
              setForm({ ...form, monthlyAmount: e.target.value });
            }}
            placeholder="e.g. 300"
            className="mt-1 w-full rounded-2xl border border-dusk/30 px-4 py-3"
          />
          <p className="text-xs text-dusk mt-1">If set, total amount will be monthly × term (Start→End). Leave empty if you provide Total amount directly.</p>
        </label>
        <div />
      </div>
      <div className="mt-2">
        <label className="block">
          <span className="text-xs font-semibold">Notes (optional)</span>
          <textarea
            value={form.notes || ""}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Add any extra details about this EMI"
            className="mt-1 h-24 w-full rounded-xl border border-dusk/30 px-4 py-3 text-sm"
          />
          <p className="text-xs text-dusk mt-1">Optional notes shown in EMI details.</p>
        </label>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand disabled:opacity-60"
      >
        {loading ? "Saving" : "Add EMI"}
      </button>
    </form>
  );
};

export default EmiForm;
