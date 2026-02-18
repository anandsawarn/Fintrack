import { useState, useEffect } from "react";

const ReportsView = ({ month, setMonth }) => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // fetch only EMI payment history entries (new -> old)
    const fetchPaymentsHistory = async () => {
      const base = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const token = localStorage.getItem("token") || "";
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const rangeQuery = fromDate && toDate ? `&from=${fromDate}&to=${toDate}` : "";
        const monthQuery = month ? `&month=${month}` : "";
        const url = `${base}/reports/history?type=emi&action=marked_paid${monthQuery}${rangeQuery}`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || `Failed to fetch (${res.status})`);
        }
        const data = await res.json();
        // map histories to rows expected by UI
        const rows = Array.isArray(data)
          ? data.map((h) => ({
              date: h.date || h.createdAt,
              type: "emi-payment",
              description: `${h.data?.emi?.name || "EMI"} — marked paid`,
              amount: h.data?.emi?.monthlyAmount || h.data?.emi?.totalAmount || null,
              raw: h
            }))
          : [];
        setRows(rows);
      } catch (err) {
        setError(err.message || "Failed to fetch transactions");
      } finally {
        setLoading(false);
      }
    };
    fetchPaymentsHistory();
  }, [month, fromDate, toDate]);

  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl">History</h2>
          <p className="text-sm text-dusk">Complete transaction history (new → old)</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-full border border-dusk/30 px-4 py-2 text-sm" />
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-full border border-dusk/30 px-4 py-2 text-sm" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-full border border-dusk/30 px-4 py-2 text-sm" />
          <ExportFilteredPdfButton month={month} fromDate={fromDate} toDate={toDate} />
        </div>
      </div>

      <div className="mt-6">
        {loading && <p className="text-sm text-dusk">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {!loading && !error && (
          <div className="mt-4 space-y-3">
            {rows.map((r, idx) => (
              <div key={idx} className="rounded-2xl border border-dusk/10 bg-sand px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-display">{new Date(r.date).toLocaleString()}</div>
                  <div className="text-xs text-dusk">{r.type} — {r.description}</div>
                </div>
                <div className="font-display">{r.amount ? `₹${Number(r.amount).toFixed(2)}` : ""}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReportsView;

const ExportFilteredPdfButton = ({ month, fromDate, toDate }) => {
  const download = async () => {
    const base = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const token = localStorage.getItem("token") || "";
    if (!token) {
      alert("You must be logged in to export reports.");
      return;
    }
    try {
      const rangeQuery = fromDate && toDate ? `&from=${fromDate}&to=${toDate}` : "";
      const monthQuery = month ? `&month=${month}` : "";
      const url = `${base}/reports/export/pdf?type=transactions&data=all${monthQuery}${rangeQuery}`;
      console.debug("Export PDF request:", { url, token: !!token });
      const res = await fetch(url, { method: 'GET', mode: 'cors', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        // try to extract server error message
        let body = null;
        try {
          body = await res.json();
        } catch (e) {
          try { body = await res.text(); } catch (e2) { body = null; }
        }
        const serverMsg = body && body.message ? body.message : (typeof body === 'string' ? body : null);
        throw new Error(serverMsg || `Export failed (${res.status})`);
      }
      const blob = await res.blob();
      const contentDisposition = res.headers.get("Content-Disposition") || "";
      let filename = `transactions-${new Date().toISOString().slice(0,10)}.pdf`;
      const match = /filename=([^;]+)/i.exec(contentDisposition);
      if (match) filename = match[1].replace(/\"/g, "");

      const urlObj = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = urlObj;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(urlObj);
    } catch (err) {
      console.error("Export failed", err);
      alert(`${err.message || "Export failed"}\nURL: ${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/reports/export/pdf`);
    }
  };

  return (
    <button onClick={download} className="rounded-full bg-ink/5 px-3 py-2 text-xs">
      Export filtered PDF
    </button>
  );
};
