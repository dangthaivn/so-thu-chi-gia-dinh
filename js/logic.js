/* Sổ thu chi GĐ Fin Rich — hàm tính toán thuần (dùng chung cho app + test Node). */
(function (root) {
  function fmtVND(n) {
    n = Math.round(Number(n) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ";
  }
  function parseAmount(str) {
    if (typeof str === "number") return Math.max(0, Math.floor(str));
    return Math.max(0, parseInt(String(str || "").replace(/[^\d]/g, ""), 10) || 0);
  }
  function monthKey(d) {
    const dt = d instanceof Date ? d : new Date(d);
    return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0");
  }
  function sumByType(txs) {
    let income = 0, expense = 0;
    (txs || []).forEach((t) => {
      const a = Number(t.amount) || 0;
      if (t.type === "income") income += a; else expense += a;
    });
    return { income, expense, balance: income - expense };
  }
  function filterTx(txs, f) {
    f = f || {};
    return (txs || []).filter((t) => {
      if (f.month && monthKey(t.date) !== f.month) return false;
      if (f.type && f.type !== "all" && t.type !== f.type) return false;
      if (f.categoryId && t.categoryId !== f.categoryId) return false;
      if (f.memberId && t.memberId !== f.memberId) return false;
      if (f.q && !((t.note || "") + " " + (t.categoryName || "")).toLowerCase().includes(f.q.toLowerCase())) return false;
      return true;
    });
  }
  function last6Months(refMonthKey) {
    const out = [];
    let y = parseInt(refMonthKey.slice(0, 4), 10), m = parseInt(refMonthKey.slice(5, 7), 10);
    for (let i = 5; i >= 0; i--) {
      let mm = m - i, yy = y;
      while (mm <= 0) { mm += 12; yy -= 1; }
      out.push(yy + "-" + String(mm).padStart(2, "0"));
    }
    return out;
  }
  function monthTotals(txs, months) {
    return months.map((mk) => {
      const s = sumByType(filterTx(txs, { month: mk }));
      return { month: mk, income: s.income, expense: s.expense };
    });
  }
  function budgetStatus(spent, limit) {
    limit = Number(limit) || 0;
    if (limit <= 0) return { pct: 0, state: "none" };
    const pct = Math.round((spent / limit) * 100);
    return { pct, state: pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok" };
  }
  const api = { fmtVND, parseAmount, monthKey, sumByType, filterTx, last6Months, monthTotals, budgetStatus };
  root.STCLogic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
