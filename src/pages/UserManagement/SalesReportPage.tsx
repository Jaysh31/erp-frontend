import { useEffect, useMemo, useState, useRef } from "react";
import api from "../../services/api"; 
import "./ReportsPage.css";

type ReportRow = Record<string, any>;
type ColumnDef = {
  key: string;
  label: string;
  align?: "left" | "right";
  render?: (val: any) => string;
};

const getNativeDate = (date: Date) => date.toISOString().split("T")[0];
const formatDisplayDate = (dateString: string) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return isNaN(d.getTime()) ? dateString : d.toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' });
};

export function SalesReportPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Main applied states
  const [fromDate, setFromDate] = useState(getNativeDate(new Date(new Date().setDate(new Date().getDate() - 30))));
  const [toDate, setToDate] = useState(getNativeDate(new Date()));
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  // Temporary states for the popover
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempFromDate, setTempFromDate] = useState(fromDate);
  const [tempToDate, setTempToDate] = useState(toDate);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const [rows, setRows] = useState<ReportRow[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10); // Changed to state to support the "Show entries" dropdown
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Close popover when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("fromDate", fromDate);
      params.set("toDate", toDate);
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (minAmount) params.set("minAmount", minAmount);
      if (maxAmount) params.set("maxAmount", maxAmount);

      const response = await api.get(`/reports/sales_register?${params.toString()}`);
      const data = response.data;
      const rowsData = Array.isArray(data) ? data : (data.data ?? data.rows ?? []);
      
      setRows(rowsData as ReportRow[]);
      setTotal(Number(data.total ?? data.count ?? rowsData.length));
    } catch (e: any) {
      console.error("API Error:", e);
      setError("Network Error: Could not reach the server. Showing sample data.");
      setRows([
        { id: "1", invoiceDate: "2026-11-25", customerName: "Sample Customer X", invoiceNo: "SINV-001", amount: 8000, taxAmount: 1440, totalAmount: 9440 },
        { id: "2", invoiceDate: "2026-11-27", customerName: "Sample Customer Y", invoiceNo: "SINV-002", amount: 15000, taxAmount: 2700, totalAmount: 17700 },
      ]);
      setTotal(2);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [page, fromDate, toDate, limit]); // Added limit to dependencies

  // Apply button: reload with current min/max (and dates)
  const handleApply = () => {
    if (page !== 1) {
      setPage(1); // useEffect will reload
    } else {
      loadData();
    }
  };

  const handleApplyDates = () => {
    setFromDate(tempFromDate);
    setToDate(tempToDate);
    setPage(1);
    setShowDatePicker(false);
    // loadData will be triggered by the useEffect above
  };

  const handleClearDates = () => {
    setTempFromDate("");
    setTempToDate("");
  };

  const setQuickDate = (type: string) => {
    const today = new Date();
    let from = new Date();
    
    if (type === "Today") { /* from is today */ }
    else if (type === "7days") { from.setDate(today.getDate() - 7); }
    else if (type === "30days") { from.setDate(today.getDate() - 30); }
    else if (type === "month") { from = new Date(today.getFullYear(), today.getMonth(), 1); }

    setTempFromDate(getNativeDate(from));
    setTempToDate(getNativeDate(today));
  };

  const exportCSV = () => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]).join(",");
    const body = rows.map((r) => Object.values(r).join(",")).join("\n");
    const blob = new Blob([headers + "\n" + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales_register_${fromDate}_to_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: ColumnDef[] = [
    { key: "customerName", label: "Customer" },
    { key: "invoiceDate", label: "Date", render: (v) => formatDisplayDate(v) },
    { key: "invoiceNo", label: "Invoice #" },
    { key: "amount", label: "Amount", align: "right", render: (v) => `₹${(v || 0).toLocaleString()}` },
    { key: "taxAmount", label: "Tax", align: "right", render: (v) => `₹${(v || 0).toLocaleString()}` },
    { key: "totalAmount", label: "Total", align: "right", render: (v) => `₹${(v || 0).toLocaleString()}` },
  ];

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div>
          <h1>Sales Register</h1>
          <p>View all your customer invoices and sales data</p>
        </div>
        <div className="reports-actions">
          <button onClick={exportCSV} className="btn btn-primary" disabled={rows.length === 0}>
            <DownloadIcon /> Export CSV
          </button>
          <button onClick={loadData} disabled={loading} className="btn btn-outline">
            <RefreshIcon className={loading ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Filters (same UI as Purchase Register) */}
      <div className="filters-card">
        <div className="filters-title">
          <FilterIcon />
          Filter Sales
        </div>

        <div className="filter-grid">
          <div className="filter-group">
            <label>From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Min Amount (₹)</label>
            <input
              type="number"
              placeholder="0"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Max Amount (₹)</label>
            <input
              type="number"
              placeholder="50000"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
            />
          </div>

          <button className="btn btn-primary apply-btn" onClick={handleApply}>
            Apply
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error"><AlertIcon /> <span>{error}</span></div>}
      {loading && <div className="alert alert-loading">Fetching sales data...</div>}

      <div className="table-card">
        <div className="table-responsive">
          <table className="reports-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className={col.align === "right" ? "text-right" : ""}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && !loading ? (
                <tr><td colSpan={columns.length} className="empty-state">No sales records found.</td></tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id || index}>
                    {columns.map((col) => (
                      <td key={col.key} className={col.align === "right" ? "text-right" : ""}>
                        {col.render ? col.render(row[col.key]) : (row[col.key] || "-")}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Updated Pagination matching the provided image */}
        <div className="pagination" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 20px", flexWrap: "wrap", gap: "15px", borderTop: "1px solid #eaeaea" }}>
          
          {/* Left: Show entries */}
          <div className="pagination-left" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#555" }}>
            <span>Show:</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              style={{ padding: "5px 10px", borderRadius: "4px", border: "1px solid #ccc", outline: "none", cursor: "pointer" }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          {/* Middle: Page Controls */}
          <div className="pagination-controls" style={{ display: "flex", gap: "5px", alignItems: "center" }}>
            <button 
              onClick={() => setPage(1)} 
              disabled={page === 1} 
              className="btn btn-outline" 
              style={{ padding: "5px 10px", minWidth: "auto", background: page === 1 ? "#f5f5f5" : "#fff", color: page === 1 ? "#ccc" : "#333" }}
            >
              «
            </button>
            <button 
              onClick={() => setPage((p) => Math.max(1, p - 1))} 
              disabled={page === 1} 
              className="btn btn-outline" 
              style={{ padding: "5px 10px", minWidth: "auto", background: page === 1 ? "#f5f5f5" : "#fff", color: page === 1 ? "#ccc" : "#333" }}
            >
              ‹
            </button>
            
            <button 
              className="btn btn-primary" 
              style={{ padding: "5px 12px", minWidth: "auto", backgroundColor: "#5c5cff", color: "#fff", borderColor: "#5c5cff" }}
            >
              {page}
            </button>

            <button 
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
              disabled={page === totalPages} 
              className="btn btn-outline" 
              style={{ padding: "5px 10px", minWidth: "auto", background: page === totalPages ? "#f5f5f5" : "#fff", color: page === totalPages ? "#ccc" : "#333" }}
            >
              ›
            </button>
            <button 
              onClick={() => setPage(totalPages)} 
              disabled={page === totalPages} 
              className="btn btn-outline" 
              style={{ padding: "5px 10px", minWidth: "auto", background: page === totalPages ? "#f5f5f5" : "#fff", color: page === totalPages ? "#ccc" : "#333" }}
            >
              »
            </button>
          </div>

          {/* Right: Showing text */}
          <div className="pagination-right" style={{ fontSize: "14px", color: "#777" }}>
            Showing {total === 0 ? 0 : (page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} entries
          </div>

        </div>
      </div>
    </div>
  );
}

// ===== ICONS =====
const DownloadIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>);
const RefreshIcon = ({ className }: { className?: string }) => (<svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>);
const AlertIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>);
const CalendarIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>);
const ChevronDownIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>);
const FilterIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>);