import { useState, useEffect } from "react";

const EmiList = ({ emis, onDelete, onEdit, onPay, onStatusChange }) => {
  const [localStatus, setLocalStatus] = useState({});
  const [confirm, setConfirm] = useState({ open: false, id: null });

  const getMonths = (start, end) => {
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

  useEffect(() => {
    // initialize local status map from props
    const map = {};
    emis.forEach((e) => (map[e._id] = e.status));
    setLocalStatus(map);
  }, [emis]);

  if (!emis.length) {
    return <p className="mt-6 text-sm text-dusk">No EMIs yet.</p>;
  }

  const showConfirm = (id) => setConfirm({ open: true, id });
  const hideConfirm = () => setConfirm({ open: false, id: null });

  const handleConfirmPay = async () => {
    const id = confirm.id;
    if (!id) return hideConfirm();
    // optimistic
    const prev = localStatus[id];
    setLocalStatus((s) => ({ ...s, [id]: "paid" }));
    hideConfirm();
    try {
      if (!onPay) throw new Error("No pay handler");
      await onPay(id);
    } catch (err) {
      // revert
      setLocalStatus((s) => ({ ...s, [id]: prev }));
      alert(err.message || "Failed to mark paid");
    }
  };

  const handleStatusChange = async (id, value) => {
    const prev = localStatus[id];
    setLocalStatus((s) => ({ ...s, [id]: value }));
    try {
      if (!onStatusChange) throw new Error("No status handler");
      await onStatusChange(id, value);
    } catch (err) {
      setLocalStatus((s) => ({ ...s, [id]: prev }));
      alert(err.message || "Failed to update status");
    }
  };

  return (
    <div className="mt-8 space-y-4">
      {emis.map((emi) => (
        <div
          key={emi._id}
          className="flex flex-col gap-2 rounded-2xl border border-dusk/10 bg-white px-4 py-3 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="font-display text-lg">₹{Number(emi.amount).toFixed(2)}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{emi.name}</p>
            <p className="text-xs text-dusk">Next payment: {emi.dueDate ? new Date(emi.dueDate).toLocaleDateString() : "-"}</p>
            {emi.bank && <p className="text-xs text-dusk">Bank: {emi.bank}</p>}
            <p className="text-xs text-dusk">
              <span className="font-semibold">Start Date:</span> {emi.startDate ? new Date(emi.startDate).toLocaleDateString() : "-"}
              <span className="mx-2">•</span>
              <span className="font-semibold">End Date:</span> {emi.endDate ? new Date(emi.endDate).toLocaleDateString() : "-"}
              {emi.startDate && emi.endDate && <span className="ml-2">• Term: {getMonths(emi.startDate, emi.endDate)} months</span>}
            </p>
            <p className="text-xs text-dusk/60">Note: Start and End dates define the EMI term used to auto-calculate total amount when monthly amount is set.</p>
            {emi.totalAmount && <p className="text-xs text-dusk">Total: ₹{Number(emi.totalAmount).toFixed(2)}</p>}
            {emi.monthlyAmount && <p className="text-xs text-dusk">Per month: ₹{Number(emi.monthlyAmount).toFixed(2)}</p>}
          </div>

          <div className="flex items-center gap-4">
            <select
              value={localStatus[emi._id] || emi.status}
              onChange={(e) => handleStatusChange(emi._id, e.target.value)}
              className="rounded-full border border-dusk/20 bg-white/80 px-3 py-1 text-xs"
              disabled={(localStatus[emi._id] || emi.status) === "paid"}
              title={(localStatus[emi._id] || emi.status) === "paid" ? "Payment completed — status locked" : "Change status"}
            >
              <option value="upcoming">Upcoming</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </select>

            <span className="rounded-full bg-sand px-3 py-1 text-xs uppercase tracking-[0.2em] text-dusk">
              {localStatus[emi._id] || emi.status}
            </span>

            <div className="flex items-center gap-3">
              { (localStatus[emi._id] || emi.status) !== "paid" && (
                <button
                  onClick={() => showConfirm(emi._id)}
                  className="text-xs uppercase tracking-[0.2em] text-green-600"
                >
                  Mark Paid
                </button>
              )}
              <button
                onClick={() => onEdit && onEdit(emi)}
                className="text-xs uppercase tracking-[0.2em] text-ink"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(emi._id)}
                className="text-xs uppercase tracking-[0.2em] text-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}

      {confirm.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h3 className="font-display text-lg">Confirm</h3>
            <p className="mt-2 text-sm text-dusk">Mark this EMI as paid?</p>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={hideConfirm} className="rounded-full border px-4 py-2">Cancel</button>
              <button onClick={handleConfirmPay} className="rounded-full bg-green-600 px-4 py-2 text-white">Yes, mark paid</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmiList;
