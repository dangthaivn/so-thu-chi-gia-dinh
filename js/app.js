/* Sổ thu chi GĐ Fin Rich — v12. Phong cách ZaloPay. Demo = localStorage, có Firebase thật thì dùng Firestore.
 * Đăng nhập bằng tên đăng nhập (số điện thoại hoặc email). Admin: 0905040606 / 123456 (đổi sau lần đầu).
 * Mỗi tài khoản có 1 dataSpace: admin + tài khoản bật "Chia sẻ dữ liệu" dùng chung space "admin",
 * tài khoản không bật dùng space riêng. Firebase: mọi document mang spaceId, Auth dùng <số>@giadinh.local. */
(function () {
  "use strict";
  var L = window.STCLogic;
  var VERSION = "v12";
  var LS_DB = "stc_db_v1", LS_USERS = "stc_users_v1", LS_SESSION = "stc_session_v1", LS_REMEMBER = "stc_remember_v1";
  var ADMIN_LOGIN = "0905040606"; // tên đăng nhập quản trị (số điện thoại đã chuẩn hóa)
  var DEFAULT_PASS = "123456"; // mật khẩu mặc định cho tài khoản mới + tài khoản demo (Sếp đổi sau)
  var ICONS = ["food", "home", "car", "book", "health", "cart", "play", "salary", "briefcase", "gift", "plane", "shirt", "phone", "bolt", "pet", "grad", "idea", "apple", "coffee", "receipt"];
  var ICON_PATHS = {
    food: '<path d="M7 3v12a2 2 0 0 0 4 0V3"/><path d="M9 3v18"/><path d="M17 3c-2 0-3 2.5-3 5v4h3v12"/><path d="M14 11h4"/>',
    home: '<path d="M3 9.5 12 3l9 6.5"/><path d="M5 10v12h14V10"/><path d="M10 20v-6h4v12"/>',
    car: '<path d="M5 11l1.6-4.6A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.4L19 11"/><path d="M3 11h18v12a1 1 0 0 1-1 1h-1"/><path d="M5 16v-5"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/><path d="M9.3 17.5h5.4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    health: '<circle cx="12" cy="12" r="9"/><path d="M12 8v12"/><path d="M8 12h8"/>',
    cart: '<path d="M6 7h12l1.2 13H4.8L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    play: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16"/><path d="M17 4v16"/><path d="M3 9h4"/><path d="M3 15h4"/><path d="M17 9h4"/><path d="M17 15h4"/>',
    salary: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01"/><path d="M18 12h.01"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v12h14v-8"/><path d="M12 8v12"/><path d="M12 8s-4 .3-4-2.5S12 3.5 12 8z"/><path d="M12 8s4 .3 4-2.5S12 3.5 12 8z"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5c1.5-1.5 1.5-3 .8-3.8-.8-.8-2.3-.8-3.8.8L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.3c.4-.2.6-.6.5-1.1z"/>',
    shirt: '<path d="M20.4 3.6 16 2a4 4 0 0 1-8 0L3.6 3.6a2 2 0 0 0-1.5 2.4l1.2 4.8a2 2 0 0 0 2 1.5H6v12h12v-8h.7a2 2 0 0 0 2-1.5l1.2-4.8a2 2 0 0 0-1.5-2.4z"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    bolt: '<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/>',
    pet: '<path d="M12 13.5c-2.6 0-5 1.7-5 3.7 0 1.2 1 2.1 2.2 2.1 1 0 1.7-.6 2.8-.6s1.8.6 2.8.6c1.2 0 2.2-.9 2.2-2.1 0-2-2.4-3.7-5-3.7z"/><circle cx="7" cy="9.5" r="1.3"/><circle cx="11" cy="7.5" r="1.3"/><circle cx="15.5" cy="9.5" r="1.3"/>',
    grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 10v12"/>',
    idea: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    apple: '<path d="M12 20c-4 0-6.5-2.5-6.5-6 0-2 .8-4 2-5.5.8-1 1.8-1.5 3-1.3.5.1 1 .4 1.5.4s1-.3 1.5-.4c1.2-.2 2.2.3 3 1.3 1.2 1.5 2 3.5 2 5.5 0 3.5-2.5 6-6.5 6z"/><path d="M12 8c0-2.5 1-4.5 3-5.5"/>',
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M4 8h13v12a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z"/><path d="M7 2.5V5"/><path d="M11 2.5V5"/><path d="M15 2.5V5"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>'
  };
  function iconSvg(key) {
    var d = ICON_PATHS[key] || ICON_PATHS.receipt;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }
  var COLORS = ["#0068FF", "#0A84FF", "#00A6B6", "#7C3AED", "#DB2777", "#EA580C", "#059669", "#F59E0B", "#DC2626", "#64748B"];
  var MEMBER_COLORS = ["#0068FF", "#DB2777", "#0A84FF", "#F59E0B", "#7C3AED", "#059669"];

  var firebaseMode = false, db = null, auth = null;
  try {
    var cfg = (typeof STC_FIREBASE_CONFIG !== "undefined") ? STC_FIREBASE_CONFIG : null;
    if (cfg && cfg.apiKey && String(cfg.apiKey).indexOf("PASTE_") !== 0 && typeof firebase !== "undefined") {
      firebase.initializeApp(cfg);
      db = firebase.firestore(); auth = firebase.auth();
      firebaseMode = true;
    }
  } catch (e) { firebaseMode = false; }

  function uid() { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function todayStr() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.add("hidden"); }, 2400); }

  // ---------- Dữ liệu mặc định ----------
  function defaultCategories() {
    return [
      { id: "c-luong", type: "income", name: "Lương", icon: "salary", color: "#0068FF" },
      { id: "c-kd", type: "income", name: "Kinh doanh", icon: "briefcase", color: "#0A84FF" },
      { id: "c-thuong", type: "income", name: "Lãi / Thưởng", icon: "gift", color: "#F59E0B" },
      { id: "c-thu-khac", type: "income", name: "Thu khác", icon: "receipt", color: "#64748B" },
      { id: "c-an", type: "expense", name: "Ăn uống", icon: "food", color: "#EA580C" },
      { id: "c-nha", type: "expense", name: "Nhà cửa", icon: "home", color: "#0A84FF" },
      { id: "c-di", type: "expense", name: "Đi lại", icon: "car", color: "#F59E0B" },
      { id: "c-hoc", type: "expense", name: "Học hành", icon: "book", color: "#7C3AED" },
      { id: "c-yte", type: "expense", name: "Y tế", icon: "health", color: "#DB2777" },
      { id: "c-mua", type: "expense", name: "Mua sắm", icon: "cart", color: "#00A6B6" },
      { id: "c-giai", type: "expense", name: "Giải trí", icon: "play", color: "#059669" },
      { id: "c-chi-khac", type: "expense", name: "Chi khác", icon: "receipt", color: "#64748B" }
    ];
  }
  function defaultMembers() {
    return [
      { id: "m-ba", name: "Ba", color: "#0068FF" },
      { id: "m-me", name: "Mẹ", color: "#DB2777" },
      { id: "m-con", name: "Con", color: "#0A84FF" }
    ];
  }
  function seedTransactions() {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1;
    function d(day, moff) { var mm = m + moff, yy = y; while (mm <= 0) { mm += 12; yy--; } while (mm > 12) { mm -= 12; yy++; } return yy + "-" + String(mm).padStart(2, "0") + "-" + String(day).padStart(2, "0"); }
    return [
      { id: uid() + "a", type: "income", amount: 15000000, categoryId: "c-luong", categoryName: "Lương", date: d(5, 0), memberId: "m-ba", memberName: "Ba", method: "Chuyển khoản", note: "Lương tháng này", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "b", type: "expense", amount: 850000, categoryId: "c-an", categoryName: "Ăn uống", date: d(3, 0), memberId: "m-me", memberName: "Mẹ", method: "Tiền mặt", note: "Đi chợ tuần", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "c", type: "expense", amount: 1200000, categoryId: "c-nha", categoryName: "Nhà cửa", date: d(2, 0), memberId: "m-ba", memberName: "Ba", method: "Chuyển khoản", note: "Tiền điện nước", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "d", type: "expense", amount: 450000, categoryId: "c-di", categoryName: "Đi lại", date: d(1, 0), memberId: "m-ba", memberName: "Ba", method: "Tiền mặt", note: "Xăng xe", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "e", type: "income", amount: 2000000, categoryId: "c-kd", categoryName: "Kinh doanh", date: d(20, -1), memberId: "m-me", memberName: "Mẹ", method: "Chuyển khoản", note: "Bán hàng online", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "f", type: "expense", amount: 980000, categoryId: "c-an", categoryName: "Ăn uống", date: d(15, -1), memberId: "m-me", memberName: "Mẹ", method: "Tiền mặt", note: "Đi chợ", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "g", type: "expense", amount: 1500000, categoryId: "c-hoc", categoryName: "Học hành", date: d(10, -1), memberId: "m-con", memberName: "Con", method: "Chuyển khoản", note: "Học phí tháng trước", owner: "0905040606", createdAt: Date.now() },
      { id: uid() + "h", type: "income", amount: 14500000, categoryId: "c-luong", categoryName: "Lương", date: d(5, -1), memberId: "m-ba", memberName: "Ba", method: "Chuyển khoản", note: "Lương", owner: "0905040606", createdAt: Date.now() }
    ];
  }
  function defaultDB() {
    return { transactions: seedTransactions(), categories: defaultCategories(), members: defaultMembers(), budgets: { "c-an": 4000000, "c-nha": 2500000, "c-di": 1500000 }, settings: {} };
  }
  function defaultUsers() {
    return [
      { id: "admin", login: ADMIN_LOGIN, email: ADMIN_LOGIN, pass: "123456", name: "Quản trị", role: "admin", memberId: "m-ba", shared: true, spaceId: "admin" },
      { id: "member-demo", login: "thanhvien@giadinh.local", email: "thanhvien@giadinh.local", pass: "123456", name: "Thành viên", role: "member", memberId: "m-me", shared: false, spaceId: "u_member-demo" }
    ];
  }

  // ---------- Store ----------
  var store = { transactions: [], categories: [], members: [], budgets: {}, settings: {} };
  var user = null; // {email: tên đăng nhập đã chuẩn hóa, name, role, memberId}
  var dataSpace = "admin"; // space dữ liệu đang mở: "admin" (dùng chung) hoặc "u_<id>" (riêng)
  var accounts = []; // danh sách tài khoản đăng nhập (demo: localStorage; Firebase: collection users)
  var fbUsers = []; // bản sao users trên Firestore (chế độ Firebase)
  var currentMonth = L.monthKey(new Date());
  var histFilter = { type: "all", month: currentMonth, categoryId: "", memberId: "", q: "" };
  var txForm = { type: "expense", categoryId: "c-an", editingId: null };
  var catForm = { type: "expense", icon: "food", color: "#EA580C", editingId: null };
  var memberForm = { color: "#0068FF", editingId: null };

  function spaceKey(space) { return LS_DB + "_" + space; }
  function loadLocal(space) {
    space = space || dataSpace;
    try { var raw = localStorage.getItem(spaceKey(space)); if (raw) { store = JSON.parse(raw); return; } } catch (e) {}
    if (space === "admin") {
      // Migrate dữ liệu demo cũ (key chung chưa tách space) sang space admin, không mất dữ liệu mẫu.
      try { var legacy = localStorage.getItem(LS_DB); if (legacy) { store = JSON.parse(legacy); saveLocal(space); return; } } catch (e) {}
    }
    // Space riêng bắt đầu trống (chỉ danh mục + thành viên mặc định), không thấy gì của admin.
    store = space === "admin" ? defaultDB() : { transactions: [], categories: defaultCategories(), members: defaultMembers(), budgets: {}, settings: {} };
    saveLocal(space);
  }
  function saveLocal(space) { space = space || dataSpace; try { localStorage.setItem(spaceKey(space), JSON.stringify(store)); } catch (e) {} }
  function loadUsers() {
    var u;
    try { var raw = localStorage.getItem(LS_USERS); if (raw) u = JSON.parse(raw); } catch (e) {}
    if (!u) u = defaultUsers();
    var changed = false;
    u.forEach(function (x) {
      if (!x.login) { x.login = L.normalizeLogin(x.email || ""); changed = true; }
      // Migrate tài khoản admin cũ (admin@giadinh.local) sang 0905040606, giữ nguyên mật khẩu đã đổi (nếu có).
      if (L.normalizeLogin(x.email || "") === "admin@giadinh.local" || L.normalizeLogin(x.login || "") === "admin@giadinh.local") {
        x.login = ADMIN_LOGIN; x.email = ADMIN_LOGIN; x.id = "admin"; x.role = "admin"; x.shared = true; x.spaceId = "admin"; changed = true;
      }
      if (!x.id) { x.id = uid(); changed = true; }
      if (x.role === "admin") { x.shared = true; x.spaceId = "admin"; }
      else if (x.shared) x.spaceId = "admin";
      else if (!x.spaceId) { x.spaceId = "u_" + x.id; changed = true; }
    });
    // Bảo đảm luôn có tài khoản thành viên demo cũ để không kẹt đăng nhập.
    if (!u.some(function (x) { return L.normalizeLogin(x.login || x.email || "") === "thanhvien@giadinh.local"; })) {
      u.push({ id: "member-demo", login: "thanhvien@giadinh.local", email: "thanhvien@giadinh.local", pass: "123456", name: "Thành viên", role: "member", memberId: "m-me", shared: false, spaceId: "u_member-demo" });
      changed = true;
    }
    if (changed) saveUsers(u);
    return u;
  }
  function saveUsers(u) { try { localStorage.setItem(LS_USERS, JSON.stringify(u)); } catch (e) {} }
  function spaceLabel() { return dataSpace === "admin" ? "Đang dùng: Dữ liệu chung với admin" : "Đang dùng: Dữ liệu riêng của bạn"; }
  function updateSpaceLabels() {
    var s = spaceLabel();
    if ($("spaceBanner")) $("spaceBanner").textContent = s;
    if ($("spaceLabelSettings")) $("spaceLabelSettings").textContent = s;
  }

  // Tài khoản Firebase thật dùng Auth email dạng <số>@giadinh.local (xem
  // firebaseEmailForLogin trong logic.js). Hồ sơ tài khoản nằm ở collection
  // "users", mỗi document mang spaceId để biết tài khoản đó dùng space nào.
  async function loadFirebaseUsers() {
    fbUsers = [];
    try {
      var snap = await db.collection("users").get();
      snap.forEach(function (d) { var o = d.data(); o.id = d.id; fbUsers.push(o); });
    } catch (e) { fbUsers = []; }
    return fbUsers;
  }
  async function loadFirebase() {
    // Chỉ đọc đúng spaceId của người đăng nhập: tài khoản riêng không thấy dữ liệu admin.
    var cols = ["transactions", "categories", "members", "budgets"];
    for (var i = 0; i < cols.length; i++) {
      var snap = await db.collection(cols[i]).where("spaceId", "==", dataSpace).get();
      if (cols[i] === "budgets") {
        store.budgets = {}; snap.forEach(function (d) { store.budgets[d.id] = d.data().limit; });
      } else {
        store[cols[i]] = []; snap.forEach(function (d) { var o = d.data(); o.id = d.id; store[cols[i]].push(o); });
      }
    }
    if (!store.categories.length) { store = dataSpace === "admin" ? defaultDB() : { transactions: [], categories: defaultCategories(), members: defaultMembers(), budgets: {}, settings: {} }; await saveFirebase(); }
  }
  async function saveFirebase() {
    // Ghi 1 lần bằng batch thay vì ghi từng document nối nhau — nhanh hơn nhiều.
    // Trước đây mỗi lần lưu/xóa đều ghi lại toàn bộ kho (mấy chục lần ghi nối nhau)
    // nên lưu và xóa đều chậm, nút Lưu lại không khóa nên bấm 2 lần là ra 2 giao dịch trùng.
    var ops = [];
    function put(col, id, data) { ops.push({ col: col, id: id, data: data }); }
    var txs = store.transactions, cats = store.categories, mems = store.members;
    for (var i = 0; i < txs.length; i++) { var t = Object.assign({}, txs[i]); var id = t.id; delete t.id; t.spaceId = dataSpace; put("transactions", id, t); }
    for (var j = 0; j < cats.length; j++) { var c = Object.assign({}, cats[j]); var cid = c.id; delete c.id; c.spaceId = dataSpace; put("categories", cid, c); }
    for (var k = 0; k < mems.length; k++) { var mm = Object.assign({}, mems[k]); var mid = mm.id; delete mm.id; mm.spaceId = dataSpace; put("members", mid, mm); }
    var keys = Object.keys(store.budgets);
    for (var n = 0; n < keys.length; n++) { put("budgets", keys[n], { limit: store.budgets[keys[n]], spaceId: dataSpace }); }
    for (var s = 0; s < ops.length; s += 400) {
      var batch = db.batch();
      ops.slice(s, s + 400).forEach(function (op) { batch.set(db.collection(op.col).doc(op.id), op.data); });
      await batch.commit();
    }
  }
  async function saveAccountDoc(a) {
    var o = { login: a.login, firebaseEmail: L.firebaseEmailForLogin(a.login), name: a.name, role: a.role, shared: !!a.shared, spaceId: a.spaceId || L.spaceForUser(a), memberId: a.memberId || null };
    await db.collection("users").doc(String(a.id)).set(o);
  }
  async function persistAccounts() {
    if (firebaseMode) { for (var i = 0; i < accounts.length; i++) { await saveAccountDoc(accounts[i]); } }
    else saveUsers(accounts);
  }
  async function persist() { if (firebaseMode) { try { await saveFirebase(); } catch (e) { toast("Lỗi lưu Firebase: " + e.message); } } else saveLocal(); }
  async function deleteFirebaseDoc(col, id) { if (firebaseMode) { try { await db.collection(col).doc(id).delete(); } catch (e) {} } }

  function isAdmin() { return user && user.role === "admin"; }
  function canEditTx(tx) { return isAdmin() || (L.normalizeLogin(tx.owner || "") === L.normalizeLogin(user.email || "")); }
  function catById(id) { return store.categories.find(function (c) { return c.id === id; }) || { name: "Khác", icon: "receipt", color: "#64748B" }; }
  function memberById(id) { return store.members.find(function (m) { return m.id === id; }) || { name: "—", color: "#64748B" }; }

  // ---------- Auth ----------
  function showLogin() { $("loginScreen").classList.remove("hidden"); $("appScreen").classList.add("hidden"); }
  function showApp() {
    $("loginScreen").classList.add("hidden"); $("appScreen").classList.remove("hidden");
    $("helloName").textContent = user.name || "Gia đình mình";
    var av = $("helloAvatar"); var mb = memberById(user.memberId);
    av.textContent = (user.name || "G").trim().charAt(0).toUpperCase(); av.style.background = mb.color || "#0068FF";
    $("setEmail").textContent = L.formatLoginDisplay(user.email) + " · " + (isAdmin() ? "Quản Trị" : "Thành Viên");
    updateSpaceLabels();
    var badge = $("modeBadge");
    if (firebaseMode) { badge.textContent = "FIREBASE"; badge.className = "badge fb"; } else { badge.textContent = "DEMO"; badge.className = "badge demo"; }
    $("loginMode").textContent = firebaseMode ? "Firebase — dữ liệu dùng chung cả nhà" : "Demo — lưu trên máy này";
    renderAll();
  }
  async function doLogin(loginInput, pass) {
    // Chuẩn hóa tên đăng nhập: "0905 040606" / "0905040606" / "+84905040606" -> "0905040606".
    var login = L.normalizeLogin(loginInput);
    if (!login) throw new Error("Nhập tên đăng nhập.");
    if (firebaseMode) {
      var fbEmail = L.firebaseEmailForLogin(login);
      var cred = await auth.signInWithEmailAndPassword(fbEmail, pass);
      await loadFirebaseUsers();
      var rec = fbUsers.find(function (x) {
        return (x.firebaseEmail && x.firebaseEmail.toLowerCase() === fbEmail) ||
          L.normalizeLogin(x.login || x.email || "") === login;
      });
      var role = rec ? rec.role : (fbEmail === L.firebaseEmailForLogin(ADMIN_LOGIN) ? "admin" : "member");
      var shared = rec ? !!rec.shared : (role === "admin");
      user = { email: login, name: (rec && rec.name) || cred.user.email.split("@")[0], role: role, memberId: (rec && rec.memberId) || null };
      accounts = fbUsers.slice();
      dataSpace = (rec && rec.spaceId) ? rec.spaceId : (role === "admin" || shared ? "admin" : "u_" + cred.user.uid);
      await loadFirebase();
      if (!user.memberId && store.members[0]) user.memberId = store.members[0].id;
    } else {
      var users = loadUsers();
      var found = users.find(function (u) { return L.normalizeLogin(u.login || u.email || "") === login && u.pass === pass; });
      if (!found) throw new Error("Tên đăng nhập hoặc mật khẩu chưa đúng.");
      user = { email: found.login, name: found.name, role: found.role, memberId: found.memberId };
      accounts = users;
      dataSpace = L.spaceForUser(found);
      loadLocal(dataSpace);
    }
    try { localStorage.setItem(LS_SESSION, JSON.stringify({ email: user.email })); } catch (e) {}
    showApp();
  }

  // ---------- Render ----------
  function monthLabel(mk) { var p = mk.split("-"); return "Tháng " + parseInt(p[1], 10) + "/" + p[0]; }
  function renderAll() {
    $("monthLabel").textContent = monthLabel(currentMonth);
    renderHome(); renderHistory(); renderCategories(); renderMembers(); renderBudgets(); renderFilterOptions(); renderAccounts(); updateSpaceLabels();
    $("appVer").textContent = "Sổ thu chi GĐ Fin Rich " + VERSION + " • " + (firebaseMode ? "Firebase" : "Demo localStorage");
    $("loginVer").textContent = "Phiên bản " + VERSION;
  }
  function txRow(t) {
    var c = catById(t.categoryId), m = memberById(t.memberId);
    var sign = t.type === "income" ? "+" : "−";
    return '<div class="tx" data-tx="' + esc(t.id) + '" style="cursor:pointer">' +
      '<div class="tx-icon" style="background:' + esc(c.color) + '1A;color:' + esc(c.color) + '">' + iconSvg(c.icon) + '</div>' +
      '<div class="tx-body"><div class="tx-name">' + esc(t.note || c.name) + '</div>' +
      '<div class="tx-meta">' + esc(c.name) + ' • ' + esc(m.name) + ' • ' + esc(t.method || "") + '</div></div>' +
      '<div class="tx-amt ' + (t.type === "income" ? "in" : "out") + '">' + sign + L.fmtVND(t.amount) + '</div></div>';
  }
  function renderHome() {
    var monthTxs = L.filterTx(store.transactions, { month: currentMonth });
    var s = L.sumByType(monthTxs);
    $("heroBalance").innerHTML = L.fmtVND(s.balance).replace(" đ", "<small> đ</small>");
    $("heroIn").textContent = "+ " + L.fmtVND(s.income);
    $("heroOut").textContent = "− " + L.fmtVND(s.expense);
    $("statIn").textContent = L.fmtVND(s.income);
    $("statOut").textContent = L.fmtVND(s.expense);
    $("statLeft").textContent = L.fmtVND(s.balance);
    // Pie: chi theo danh mục
    var byCat = {};
    monthTxs.filter(function (t) { return t.type === "expense"; }).forEach(function (t) { byCat[t.categoryId] = (byCat[t.categoryId] || 0) + t.amount; });
    var entries = Object.keys(byCat).map(function (k) { return { cat: catById(k), amount: byCat[k] }; }).sort(function (a, b) { return b.amount - a.amount; });
    $("pieSub").textContent = entries.length ? "Tổng chi " + L.fmtVND(s.expense) + " trong " + monthLabel(currentMonth).toLowerCase() + "." : "Tháng này chưa có khoản chi nào.";
    drawPie($("pieChart"), entries);
    $("pieLegend").innerHTML = entries.map(function (e) {
      return '<span><i class="dot" style="background:' + esc(e.cat.color) + '"></i>' + esc(e.cat.name) + ' · ' + L.fmtVND(e.amount) + '</span>';
    }).join("") || "";
    // Bar 6 tháng
    var months = L.last6Months(currentMonth);
    drawBar($("barChart"), L.monthTotals(store.transactions, months));
    // Recent
    var recent = store.transactions.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || (b.createdAt || 0) - (a.createdAt || 0); }).slice(0, 6);
    $("recentList").innerHTML = recent.length ? recent.map(txRow).join("") : '<p class="empty">Chưa có giao dịch nào. Bấm nút + để ghi khoản đầu tiên.</p>';
    // Budget preview
    var bKeys = Object.keys(store.budgets);
    $("budgetPreview").innerHTML = bKeys.length ? bKeys.slice(0, 3).map(function (cid) {
      var spent = L.sumByType(L.filterTx(monthTxs, { month: currentMonth, categoryId: cid, type: "expense" })).expense;
      var st = L.budgetStatus(spent, store.budgets[cid]);
      var cls = st.state === "over" ? "over" : st.state === "warn" ? "warn" : "";
      return '<div class="budget-row"><div class="row"><b>' + esc(catById(cid).name) + '</b><span class="badge ' + (st.state === "over" ? "over" : st.state === "warn" ? "warn" : "ok") + '">' + st.pct + '%</span></div>' +
        '<div class="progress ' + cls + '"><i style="width:' + Math.min(100, st.pct) + '%"></i></div>' +
        '<div style="font-size:13px;color:#64748B">' + L.fmtVND(spent) + ' / ' + L.fmtVND(store.budgets[cid]) + '</div></div>';
    }).join("") : '<p class="empty">Chưa đặt ngân sách. Vào Cài đặt để đặt hạn mức chi.</p>';
  }
  function drawPie(canvas, entries) {
    var ctx = canvas.getContext("2d"); var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!entries.length) { ctx.fillStyle = "#EDF2FB"; ctx.beginPath(); ctx.arc(W / 2, H / 2, 80, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#64748B"; ctx.font = "14px \"Be Vietnam Pro\", sans-serif"; ctx.textAlign = "center"; ctx.fillText("Chưa có chi tiêu", W / 2, H / 2 + 5); return; }
    var total = entries.reduce(function (a, e) { return a + e.amount; }, 0);
    var start = -Math.PI / 2, cx = W / 2, cy = H / 2, r = 82;
    entries.forEach(function (e) {
      var ang = (e.amount / total) * Math.PI * 2;
      ctx.fillStyle = e.cat.color; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, start + ang); ctx.closePath(); ctx.fill();
      start += ang;
    });
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0F1E3D"; ctx.font = "700 15px \"Be Vietnam Pro\", sans-serif"; ctx.textAlign = "center"; ctx.fillText(L.fmtVND(total), cx, cy + 5);
  }
  function drawBar(canvas, data) {
    var ctx = canvas.getContext("2d"); var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var max = 1; data.forEach(function (d) { max = Math.max(max, d.income, d.expense); });
    var padL = 8, padB = 28, padT = 12, chartH = H - padB - padT, chartW = W - padL * 2;
    var slot = chartW / data.length, barW = Math.min(18, (slot - 16) / 2);
    data.forEach(function (d, i) {
      var x0 = padL + i * slot + (slot - barW * 2 - 4) / 2;
      var hi = (d.income / max) * chartH, he = (d.expense / max) * chartH;
      ctx.fillStyle = "#0068FF"; if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x0, padT + chartH - hi, barW, hi, 4); ctx.fill(); } else ctx.fillRect(x0, padT + chartH - hi, barW, hi);
      ctx.fillStyle = "#DC2626"; if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x0 + barW + 4, padT + chartH - he, barW, he, 4); ctx.fill(); } else ctx.fillRect(x0 + barW + 4, padT + chartH - he, barW, he);
      ctx.fillStyle = "#64748B"; ctx.font = "12px \"Be Vietnam Pro\", sans-serif"; ctx.textAlign = "center";
      ctx.fillText("T" + parseInt(d.month.slice(5), 10), padL + i * slot + slot / 2, H - 8);
    });
    ctx.fillStyle = "#0068FF"; ctx.font = "700 12px \"Be Vietnam Pro\", sans-serif"; ctx.textAlign = "left"; ctx.fillText("■ Thu", padL, 12);
    ctx.fillStyle = "#DC2626"; ctx.fillText("■ Chi", padL + 52, 12);
  }
  function renderFilterOptions() {
    var fc = $("fCat"), fm = $("fMember");
    var cv = fc.value, mv = fm.value;
    fc.innerHTML = '<option value="">Mọi danh mục</option>' + store.categories.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join("");
    fm.innerHTML = '<option value="">Mọi thành viên</option>' + store.members.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join("");
    fc.value = cv; fm.value = mv;
    if (!$("fMonth").value) $("fMonth").value = currentMonth;
  }
  function renderHistory() {
    var list = L.filterTx(store.transactions, histFilter).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || (b.createdAt || 0) - (a.createdAt || 0); });
    var s = L.sumByType(list);
    $("fIn").textContent = L.fmtVND(s.income); $("fOut").textContent = L.fmtVND(s.expense); $("fLeft").textContent = L.fmtVND(s.balance);
    if (!list.length) { $("historyList").innerHTML = '<p class="empty">Không có giao dịch nào khớp bộ lọc.</p>'; return; }
    var html = "", lastDate = "";
    list.forEach(function (t) {
      if (t.date !== lastDate) { html += '<div class="tx-date">' + esc(formatDateVN(t.date)) + '</div>'; lastDate = t.date; }
      html += txRow(t);
    });
    $("historyList").innerHTML = html;
  }
  function formatDateVN(ds) { var p = String(ds).split("-"); if (p.length < 3) return ds; return p[2] + "/" + p[1] + "/" + p[0]; }
  function renderCategories() {
    function rows(type) {
      return store.categories.filter(function (c) { return c.type === type; }).map(function (c) {
        return '<div class="member-row"><div class="tx-icon" style="background:' + esc(c.color) + '1A;color:' + esc(c.color) + '">' + iconSvg(c.icon) + '</div>' +
          '<div class="nm">' + esc(c.name) + '<small>' + (type === "income" ? "Thu" : "Chi") + '</small></div>' +
          (isAdmin() ? '<button class="mini-btn" data-editcat="' + esc(c.id) + '">Sửa</button>' : "") + '</div>';
      }).join("") || '<p class="empty">Chưa có danh mục.</p>';
    }
    $("catIncome").innerHTML = rows("income");
    $("catExpense").innerHTML = rows("expense");
    $("addCatBtn").style.display = isAdmin() ? "" : "none";
  }
  function renderMembers() {
    $("memberList").innerHTML = store.members.map(function (m) {
      var n = store.transactions.filter(function (t) { return t.memberId === m.id; }).length;
      return '<div class="member-row"><div class="avatar-chip" style="background:' + esc(m.color) + '">' + esc(m.name.trim().charAt(0).toUpperCase()) + '</div>' +
        '<div class="nm">' + esc(m.name) + '<small>' + n + ' giao dịch</small></div>' +
        (isAdmin() ? '<button class="mini-btn" data-editmember="' + esc(m.id) + '">Sửa</button>' : "") + '</div>';
    }).join("") || '<p class="empty">Chưa có thành viên.</p>';
    $("addMemberBtn").style.display = isAdmin() ? "" : "none";
  }
  function renderBudgets() {
    var cats = store.categories.filter(function (c) { return c.type === "expense"; });
    $("budgetList").innerHTML = cats.map(function (c) {
      var limit = store.budgets[c.id] || 0;
      var spent = L.sumByType(L.filterTx(store.transactions, { month: currentMonth, categoryId: c.id, type: "expense" })).expense;
      var st = L.budgetStatus(spent, limit);
      var cls = st.state === "over" ? "over" : st.state === "warn" ? "warn" : "";
      return '<div class="budget-row"><div class="row"><b style="display:flex;align-items:center;gap:7px"><span style="display:inline-flex;color:' + esc(c.color) + '">' + iconSvg(c.icon) + '</span>' + esc(c.name) + '</b>' +
        '<span class="badge ' + (st.state === "over" ? "over" : st.state === "warn" ? "warn" : "ok") + '">' + (limit ? st.pct + "%" : "Chưa đặt") + '</span></div>' +
        '<div class="progress ' + cls + '"><i style="width:' + Math.min(100, st.pct) + '%"></i></div>' +
        '<div class="row"><span style="font-size:13px;color:#64748B">' + L.fmtVND(spent) + (limit ? " / " + L.fmtVND(limit) : "") + '</span>' +
        (isAdmin() ? '<input type="text" inputmode="numeric" data-budget="' + esc(c.id) + '" value="' + (limit ? L.fmtVND(limit).replace(" đ", "") : "") + '" placeholder="Hạn mức (đ)" style="width:130px;min-height:44px;border:1.5px solid #E6EDF7;border-radius:11px;padding:8px 10px;text-align:right;font-size:14px">' : "") + '</div></div>';
    }).join("");
  }

  // ---------- Navigation ----------
  function goto(page) {
    document.querySelectorAll(".page").forEach(function (p) { p.classList.remove("active"); });
    $("page-" + page).classList.add("active");
    document.querySelectorAll(".navbtn").forEach(function (b) { b.classList.toggle("on", b.dataset.goto === page); });
    if (page === "history") renderHistory();
    if (page === "home") renderHome();
    window.scrollTo({ top: 0 });
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-goto]");
    if (g) { goto(g.dataset.goto); return; }
    var txEl = e.target.closest("[data-tx]");
    if (txEl) { openTxEdit(txEl.dataset.tx); return; }
    var ec = e.target.closest("[data-editcat]");
    if (ec) { openCatEdit(ec.dataset.editcat); return; }
    var em = e.target.closest("[data-editmember]");
    if (em) { openMemberEdit(em.dataset.editmember); return; }
    var sh = e.target.closest("[data-share]");
    if (sh) { toggleAccountShare(sh.dataset.share); return; }
    var da = e.target.closest("[data-delaccount]");
    if (da) { deleteAccount(da.dataset.delaccount); return; }
  });

  // ---------- Giao dịch: thêm / sửa ----------
  function fillTxCats() {
    var cats = store.categories.filter(function (c) { return c.type === txForm.type; });
    $("txCats").innerHTML = cats.map(function (c) {
      return '<button type="button" class="cat-pick' + (txForm.categoryId === c.id ? " on" : "") + '" data-cat="' + esc(c.id) + '"><span class="e" style="background:' + esc(c.color) + '14;color:' + esc(c.color) + '">' + iconSvg(c.icon) + '</span>' + esc(c.name) + '</button>';
    }).join("") || '<p class="empty">Chưa có danh mục loại này.</p>';
    document.querySelectorAll("#txCats [data-cat]").forEach(function (b) {
      b.addEventListener("click", function () { txForm.categoryId = b.dataset.cat; fillTxCats(); });
    });
  }
  function fillTxMembers() {
    $("txMember").innerHTML = store.members.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join("");
  }
  function openTxNew() {
    txForm = { type: "expense", categoryId: (store.categories.find(function (c) { return c.type === "expense"; }) || {}).id, editingId: null };
    $("txTitle").textContent = "Thêm giao dịch";
    $("txAmount").value = ""; $("txNote").value = ""; $("txDate").value = todayStr();
    $("txMethod").value = "Tiền mặt";
    fillTxMembers();
    if (user.memberId) $("txMember").value = user.memberId;
    $("txDelete").classList.add("hidden");
    syncTxSeg(); fillTxCats();
    $("txSheet").classList.remove("hidden");
    setTimeout(function () { $("txAmount").focus(); }, 80);
  }
  function openTxEdit(id) {
    var t = store.transactions.find(function (x) { return x.id === id; });
    if (!t) return;
    if (!canEditTx(t)) { toast("Bạn chỉ sửa được giao dịch của mình."); return; }
    txForm = { type: t.type, categoryId: t.categoryId, editingId: t.id };
    $("txTitle").textContent = "Sửa giao dịch";
    $("txAmount").value = L.fmtVND(t.amount).replace(" đ", "");
    $("txNote").value = t.note || ""; $("txDate").value = t.date; $("txMethod").value = t.method || "Tiền mặt";
    fillTxMembers(); $("txMember").value = t.memberId;
    $("txDelete").classList.remove("hidden");
    syncTxSeg(); fillTxCats();
    $("txSheet").classList.remove("hidden");
  }
  function syncTxSeg() {
    $("segExpense").className = txForm.type === "expense" ? "on-chi" : "";
    $("segIncome").className = txForm.type === "income" ? "on-thu" : "";
  }
  $("segExpense").addEventListener("click", function () { txForm.type = "expense"; var f = store.categories.find(function (c) { return c.type === "expense"; }); if (f) txForm.categoryId = f.id; syncTxSeg(); fillTxCats(); });
  $("segIncome").addEventListener("click", function () { txForm.type = "income"; var f = store.categories.find(function (c) { return c.type === "income"; }); if (f) txForm.categoryId = f.id; syncTxSeg(); fillTxCats(); });
  $("txAmount").addEventListener("input", function () {
    var v = L.parseAmount($("txAmount").value);
    $("txAmount").value = v ? v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "";
  });
  $("txClose").addEventListener("click", function () { $("txSheet").classList.add("hidden"); });
  $("txSheet").addEventListener("click", function (e) { if (e.target === $("txSheet")) $("txSheet").classList.add("hidden"); });
  $("fabAdd").addEventListener("click", openTxNew);
  $("txSave").addEventListener("click", async function () {
    var btn = $("txSave");
    if (btn.disabled) return;
    var amount = L.parseAmount($("txAmount").value);
    if (!amount || amount <= 0) { toast("Nhập số tiền lớn hơn 0."); return; }
    if (!txForm.categoryId) { toast("Chọn danh mục."); return; }
    var cat = catById(txForm.categoryId), mem = memberById($("txMember").value);
    if (txForm.editingId) {
      var t = store.transactions.find(function (x) { return x.id === txForm.editingId; });
      if (!t) return;
      Object.assign(t, { type: txForm.type, amount: amount, categoryId: cat.id, categoryName: cat.name, date: $("txDate").value || todayStr(), memberId: mem.id, memberName: mem.name, method: $("txMethod").value, note: $("txNote").value.trim() });
    } else {
      store.transactions.push({ id: uid(), type: txForm.type, amount: amount, categoryId: cat.id, categoryName: cat.name, date: $("txDate").value || todayStr(), memberId: mem.id, memberName: mem.name, method: $("txMethod").value, note: $("txNote").value.trim(), owner: user.email, createdAt: Date.now() });
    }
    btn.disabled = true; btn.textContent = "Đang lưu…";
    try { await persist(); } finally { btn.disabled = false; btn.textContent = "Lưu giao dịch"; }
    $("txSheet").classList.add("hidden");
    renderAll(); goto("home");
    toast(txForm.editingId ? "Đã lưu thay đổi." : "Đã ghi giao dịch.");
  });
  $("txDelete").addEventListener("click", async function () {
    if (!txForm.editingId) return;
    if (!confirm("Xóa giao dịch này? Không khôi phục được.")) return;
    var btn = $("txDelete");
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = "Đang xóa…";
    store.transactions = store.transactions.filter(function (x) { return x.id !== txForm.editingId; });
    await deleteFirebaseDoc("transactions", txForm.editingId);
    await persist();
    btn.disabled = false; btn.textContent = "Xóa giao dịch này";
    $("txSheet").classList.add("hidden"); renderAll(); toast("Đã xóa giao dịch.");
  });

  // ---------- Danh mục ----------
  function fillCatPickers() {
    $("catIcons").innerHTML = ICONS.map(function (ic) { return '<button type="button" class="' + (catForm.icon === ic ? "on" : "") + '" data-ic="' + ic + '" aria-label="' + ic + '">' + iconSvg(ic) + '</button>'; }).join("");
    $("catColors").innerHTML = COLORS.map(function (c) { return '<button type="button" style="background:' + c + '" class="' + (catForm.color === c ? "on" : "") + '" data-col="' + c + '"></button>'; }).join("");
    document.querySelectorAll("#catIcons [data-ic]").forEach(function (b) { b.addEventListener("click", function () { catForm.icon = b.dataset.ic; fillCatPickers(); }); });
    document.querySelectorAll("#catColors [data-col]").forEach(function (b) { b.addEventListener("click", function () { catForm.color = b.dataset.col; fillCatPickers(); }); });
  }
  function syncCatSeg() {
    $("catSegExpense").className = catForm.type === "expense" ? "on-chi" : "";
    $("catSegIncome").className = catForm.type === "income" ? "on-thu" : "";
  }
  function openCatNew() {
    if (!isAdmin()) { toast("Chỉ Quản trị mới thêm danh mục."); return; }
    catForm = { type: "expense", icon: "food", color: "#EA580C", editingId: null };
    $("catTitle").textContent = "Thêm danh mục"; $("catName").value = "";
    $("catDelete").classList.add("hidden"); syncCatSeg(); fillCatPickers();
    $("catSheet").classList.remove("hidden");
  }
  function openCatEdit(id) {
    var c = store.categories.find(function (x) { return x.id === id; }); if (!c) return;
    catForm = { type: c.type, icon: c.icon, color: c.color, editingId: c.id };
    $("catTitle").textContent = "Sửa danh mục"; $("catName").value = c.name;
    $("catDelete").classList.remove("hidden"); syncCatSeg(); fillCatPickers();
    $("catSheet").classList.remove("hidden");
  }
  $("addCatBtn").addEventListener("click", openCatNew);
  $("catSegExpense").addEventListener("click", function () { catForm.type = "expense"; syncCatSeg(); });
  $("catSegIncome").addEventListener("click", function () { catForm.type = "income"; syncCatSeg(); });
  $("catClose").addEventListener("click", function () { $("catSheet").classList.add("hidden"); });
  $("catSheet").addEventListener("click", function (e) { if (e.target === $("catSheet")) $("catSheet").classList.add("hidden"); });
  $("catSave").addEventListener("click", async function () {
    var name = $("catName").value.trim();
    if (!name) { toast("Nhập tên danh mục."); return; }
    if (catForm.editingId) {
      var c = store.categories.find(function (x) { return x.id === catForm.editingId; });
      Object.assign(c, { type: catForm.type, name: name, icon: catForm.icon, color: catForm.color });
      store.transactions.forEach(function (t) { if (t.categoryId === c.id) t.categoryName = name; });
    } else {
      store.categories.push({ id: uid(), type: catForm.type, name: name, icon: catForm.icon, color: catForm.color });
    }
    await persist(); $("catSheet").classList.add("hidden"); renderAll(); toast("Đã lưu danh mục.");
  });
  $("catDelete").addEventListener("click", async function () {
    if (!catForm.editingId) return;
    if (store.transactions.some(function (t) { return t.categoryId === catForm.editingId; })) { toast("Danh mục này đã có giao dịch, không xóa được."); return; }
    if (!confirm("Xóa danh mục này?")) return;
    store.categories = store.categories.filter(function (x) { return x.id !== catForm.editingId; });
    await deleteFirebaseDoc("categories", catForm.editingId);
    await persist(); $("catSheet").classList.add("hidden"); renderAll(); toast("Đã xóa danh mục.");
  });

  // ---------- Thành viên ----------
  function fillMemberColors() {
    $("memberColors").innerHTML = MEMBER_COLORS.map(function (c) { return '<button type="button" style="background:' + c + '" class="' + (memberForm.color === c ? "on" : "") + '" data-col="' + c + '"></button>'; }).join("");
    document.querySelectorAll("#memberColors [data-col]").forEach(function (b) { b.addEventListener("click", function () { memberForm.color = b.dataset.col; fillMemberColors(); }); });
  }
  function openMemberNew() {
    if (!isAdmin()) { toast("Chỉ Quản trị mới thêm thành viên."); return; }
    memberForm = { color: "#0068FF", editingId: null };
    $("memberTitle").textContent = "Thêm thành viên"; $("memberName").value = "";
    $("memberDelete").classList.add("hidden"); fillMemberColors();
    $("memberSheet").classList.remove("hidden");
  }
  function openMemberEdit(id) {
    var m = store.members.find(function (x) { return x.id === id; }); if (!m) return;
    memberForm = { color: m.color, editingId: m.id };
    $("memberTitle").textContent = "Sửa thành viên"; $("memberName").value = m.name;
    $("memberDelete").classList.remove("hidden"); fillMemberColors();
    $("memberSheet").classList.remove("hidden");
  }
  $("addMemberBtn").addEventListener("click", openMemberNew);
  $("memberClose").addEventListener("click", function () { $("memberSheet").classList.add("hidden"); });
  $("memberSheet").addEventListener("click", function (e) { if (e.target === $("memberSheet")) $("memberSheet").classList.add("hidden"); });
  $("memberSave").addEventListener("click", async function () {
    var name = $("memberName").value.trim();
    if (!name) { toast("Nhập tên thành viên."); return; }
    if (memberForm.editingId) {
      var m = store.members.find(function (x) { return x.id === memberForm.editingId; });
      Object.assign(m, { name: name, color: memberForm.color });
      store.transactions.forEach(function (t) { if (t.memberId === m.id) t.memberName = name; });
    } else {
      store.members.push({ id: uid(), name: name, color: memberForm.color });
    }
    await persist(); $("memberSheet").classList.add("hidden"); renderAll(); toast("Đã lưu thành viên.");
  });
  $("memberDelete").addEventListener("click", async function () {
    if (!memberForm.editingId) return;
    if (store.transactions.some(function (t) { return t.memberId === memberForm.editingId; })) { toast("Thành viên này đã có giao dịch, không xóa được."); return; }
    if (!confirm("Xóa thành viên này?")) return;
    store.members = store.members.filter(function (x) { return x.id !== memberForm.editingId; });
    await deleteFirebaseDoc("members", memberForm.editingId);
    await persist(); $("memberSheet").classList.add("hidden"); renderAll(); toast("Đã xóa thành viên.");
  });

  // ---------- Tài khoản đăng nhập (chỉ Quản trị) ----------
  function listAccounts() {
    if (firebaseMode) return fbUsers;
    return accounts && accounts.length ? accounts : loadUsers();
  }
  function renderAccounts() {
    var card = $("accountsCard"); if (!card) return;
    card.style.display = isAdmin() ? "" : "none";
    if (!isAdmin()) return;
    var list = listAccounts();
    $("accountList").innerHTML = list.map(function (a) {
      var isA = a.role === "admin";
      var shareBadge = isA ? '<span class="badge ok">Quản trị</span>'
        : (a.shared ? '<span class="badge ok">Dùng chung với admin</span>'
          : '<span class="badge" style="background:#F1F5F9;color:#64748B">Dữ liệu riêng</span>');
      return '<div class="member-row"><div class="avatar-chip" style="background:#0068FF">' + esc((a.name || a.login || "?").trim().charAt(0).toUpperCase()) + '</div>' +
        '<div class="nm">' + esc(L.formatLoginDisplay(a.login || a.email || "")) + '<small>' + esc(a.name || "") + ' • ' + (isA ? "Quản trị" : "Thành viên") + '</small></div>' +
        shareBadge +
        (isA ? "" : '<button class="mini-btn" data-share="' + esc(a.id) + '">' + (a.shared ? "Tắt chia sẻ" : "Bật chia sẻ") + '</button>') +
        (isA ? "" : '<button class="mini-btn danger" data-delaccount="' + esc(a.id) + '">Xóa</button>') + '</div>';
    }).join("") || '<p class="empty">Chưa có tài khoản nào.</p>';
  }
  function openAccountNew() {
    if (!isAdmin()) { toast("Chỉ Quản trị mới thêm tài khoản."); return; }
    $("accountTitle").textContent = "Thêm tài khoản";
    $("acctLogin").value = ""; $("acctPass").value = ""; $("acctName").value = ""; $("acctShare").checked = false;
    $("accountSheet").classList.remove("hidden");
  }
  $("addAccountBtn").addEventListener("click", openAccountNew);
  $("accountClose").addEventListener("click", function () { $("accountSheet").classList.add("hidden"); });
  $("accountSheet").addEventListener("click", function (e) { if (e.target === $("accountSheet")) $("accountSheet").classList.add("hidden"); });
  $("accountSave").addEventListener("click", async function () {
    if (!isAdmin()) return;
    var login = L.normalizeLogin($("acctLogin").value);
    if (!login) { toast("Nhập tên đăng nhập (số điện thoại hoặc email)."); return; }
    var pass = $("acctPass").value || DEFAULT_PASS;
    if (pass.length < 6) { toast("Mật khẩu ít nhất 6 ký tự."); return; }
    var list = listAccounts();
    if (list.some(function (x) { return L.normalizeLogin(x.login || x.email || "") === login; })) { toast("Tên đăng nhập này đã có rồi."); return; }
    var name = $("acctName").value.trim() || L.formatLoginDisplay(login);
    var shared = $("acctShare").checked; // mặc định TẮT — admin phải tích chủ động mới chia sẻ
    var id = uid();
    var acc = { id: id, login: login, email: login, pass: pass, name: name, role: "member", memberId: store.members[0] ? store.members[0].id : null, shared: shared, spaceId: shared ? "admin" : "u_" + id };
    accounts = list.concat([acc]);
    if (firebaseMode) {
      await saveAccountDoc(acc);
      toast("Đã tạo tài khoản trong app. Tạo thêm user trên Firebase Auth với email " + L.firebaseEmailForLogin(login) + " / mật khẩu đã đặt thì tài khoản mới đăng nhập được.");
    } else {
      saveUsers(accounts);
      toast("Đã tạo tài khoản " + L.formatLoginDisplay(login) + (shared ? " (dùng chung dữ liệu với admin)." : " (dữ liệu riêng)."));
    }
    $("accountSheet").classList.add("hidden"); renderAccounts();
  });
  async function toggleAccountShare(id) {
    if (!isAdmin()) { toast("Chỉ Quản trị mới đổi chia sẻ dữ liệu."); return; }
    var a = listAccounts().find(function (x) { return String(x.id) === String(id); });
    if (!a || a.role === "admin") return;
    a.shared = !a.shared;
    a.spaceId = a.shared ? "admin" : "u_" + a.id;
    await persistAccounts();
    renderAccounts();
    toast(a.shared ? "Đã bật chia sẻ: tài khoản này dùng chung dữ liệu với admin." : "Đã tắt chia sẻ: tài khoản này dùng dữ liệu riêng từ lần đăng nhập sau.");
  }
  async function deleteAccount(id) {
    if (!isAdmin()) { toast("Chỉ Quản trị mới xóa tài khoản."); return; }
    var a = listAccounts().find(function (x) { return String(x.id) === String(id); });
    if (!a || a.role === "admin") { toast("Không xóa được tài khoản quản trị."); return; }
    if (!confirm("Xóa tài khoản " + L.formatLoginDisplay(a.login || "") + "? Tài khoản đó sẽ không đăng nhập được nữa.")) return;
    accounts = listAccounts().filter(function (x) { return String(x.id) !== String(id); });
    if (firebaseMode) { try { await db.collection("users").doc(String(id)).delete(); } catch (e) {} }
    else saveUsers(accounts);
    renderAccounts(); toast("Đã xóa tài khoản.");
  }

  // ---------- Ngân sách (nhập xong blur là lưu) ----------
  document.addEventListener("change", async function (e) {
    var b = e.target.closest("[data-budget]");
    if (!b) return;
    var v = L.parseAmount(b.value);
    if (v > 0) store.budgets[b.dataset.budget] = v; else delete store.budgets[b.dataset.budget];
    b.value = v ? L.fmtVND(v).replace(" đ", "") : "";
    await persist(); renderHome(); renderBudgets(); toast("Đã lưu ngân sách.");
  });

  // ---------- Lịch sử: lọc ----------
  document.querySelectorAll("[data-ftype]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-ftype]").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on"); histFilter.type = b.dataset.ftype; renderHistory();
    });
  });
  $("fMonth").addEventListener("change", function () { histFilter.month = $("fMonth").value; renderHistory(); });
  $("fCat").addEventListener("change", function () { histFilter.categoryId = $("fCat").value; renderHistory(); });
  $("fMember").addEventListener("change", function () { histFilter.memberId = $("fMember").value; renderHistory(); });
  $("fSearch").addEventListener("input", function () { histFilter.q = $("fSearch").value.trim(); renderHistory(); });
  $("prevMonth").addEventListener("click", function () { currentMonth = shiftMonth(currentMonth, -1); histFilter.month = currentMonth; $("fMonth").value = currentMonth; renderAll(); });
  $("nextMonth").addEventListener("click", function () { currentMonth = shiftMonth(currentMonth, 1); histFilter.month = currentMonth; $("fMonth").value = currentMonth; renderAll(); });
  function shiftMonth(mk, d) { var y = parseInt(mk.slice(0, 4), 10), m = parseInt(mk.slice(5, 7), 10) + d; while (m <= 0) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + "-" + String(m).padStart(2, "0"); }

  // ---------- Cài đặt ----------
  $("logoutBtn").addEventListener("click", async function () {
    if (firebaseMode && auth) { try { await auth.signOut(); } catch (e) {} }
    try { localStorage.removeItem(LS_SESSION); } catch (e) {}
    user = null; showLogin();
  });
  $("changePassBtn").addEventListener("click", function () { $("passOld").value = ""; $("passNew").value = ""; $("passSheet").classList.remove("hidden"); });
  $("passClose").addEventListener("click", function () { $("passSheet").classList.add("hidden"); });
  $("passSheet").addEventListener("click", function (e) { if (e.target === $("passSheet")) $("passSheet").classList.add("hidden"); });
  $("passSave").addEventListener("click", async function () {
    var oldP = $("passOld").value, newP = $("passNew").value;
    if (newP.length < 6) { toast("Mật khẩu mới ít nhất 6 ký tự."); return; }
    if (firebaseMode && auth && auth.currentUser) {
      try {
        var cred = firebase.auth.EmailAuthProvider.credential(L.firebaseEmailForLogin(user.email), oldP);
        await auth.currentUser.reauthenticateWithCredential(cred);
        await auth.currentUser.updatePassword(newP);
        $("passSheet").classList.add("hidden"); toast("Đã đổi mật khẩu.");
      } catch (e) { toast("Đổi mật khẩu thất bại: " + e.message); }
      return;
    }
    var users = loadUsers();
    var u = users.find(function (x) { return L.normalizeLogin(x.login || x.email || "") === L.normalizeLogin(user.email); });
    if (!u || u.pass !== oldP) { toast("Mật khẩu hiện tại chưa đúng."); return; }
    u.pass = newP; saveUsers(users); accounts = users;
    $("passSheet").classList.add("hidden"); toast("Đã đổi mật khẩu.");
  });
  $("exportBtn").addEventListener("click", function () {
    var rows = [["Ngày", "Loại", "Số tiền (đ)", "Danh mục", "Thành viên", "Phương thức", "Ghi chú"]];
    store.transactions.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).forEach(function (t) {
      rows.push([t.date, t.type === "income" ? "Thu" : "Chi", t.amount, t.categoryName || "", t.memberName || "", t.method || "", (t.note || "").replace(/"/g, '""')]);
    });
    var csv = "﻿" + rows.map(function (r) { return r.map(function (c) { return '"' + String(c) + '"'; }).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "so-thu-chi-" + currentMonth + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast("Đã xuất CSV.");
  });
  $("wipeBtn").addEventListener("click", async function () {
    if (!isAdmin()) { toast("Chỉ Quản trị mới xóa toàn bộ dữ liệu."); return; }
    if (!confirm("XÓA HẾT giao dịch, danh mục, ngân sách? Không khôi phục được.")) return;
    if (!confirm("Chắc chắn xóa hết? Bấm OK để xác nhận lần cuối.")) return;
    store = { transactions: [], categories: defaultCategories(), members: defaultMembers(), budgets: {}, settings: {} };
    await persist(); renderAll(); toast("Đã xóa toàn bộ dữ liệu.");
  });

  // ---------- Đăng nhập ----------
  // Ghi nhớ đăng nhập: tích ô này thì lần sau mở app đã điền sẵn tên + mật khẩu.
  function saveRemember(login, pass) {
    try {
      if ($("rememberLogin") && $("rememberLogin").checked) localStorage.setItem(LS_REMEMBER, JSON.stringify({ login: login, pass: pass }));
      else localStorage.removeItem(LS_REMEMBER);
    } catch (e) {}
  }
  try {
    var rem = JSON.parse(localStorage.getItem(LS_REMEMBER) || "null");
    if (rem && rem.login) { $("loginEmail").value = rem.login; if (rem.pass) $("loginPass").value = rem.pass; if ($("rememberLogin")) $("rememberLogin").checked = true; }
  } catch (e) {}
  $("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    $("loginErr").textContent = "";
    try { await doLogin($("loginEmail").value, $("loginPass").value); saveRemember($("loginEmail").value, $("loginPass").value); }
    catch (err) { $("loginErr").textContent = err && err.message ? err.message : "Đăng nhập thất bại."; }
  });

  // ---------- Khởi động ----------
  $("loginMode").textContent = firebaseMode ? "Firebase — dữ liệu dùng chung cả nhà" : "Demo — lưu trên máy này";
  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }
  // Tự đăng nhập lại nếu có session demo (Firebase thì onAuthStateChanged lo)
  if (firebaseMode && auth) {
    auth.onAuthStateChanged(async function (fbUser) {
      if (fbUser) {
        await loadFirebaseUsers();
        var fbEmail = (fbUser.email || "").toLowerCase();
        var local = fbEmail.split("@")[0];
        // Tên đăng nhập tương ứng: số điện thoại thì lấy phần số, email thì giữ nguyên email.
        var loginKey = /^\d+$/.test(local) ? local : fbEmail;
        var rec = fbUsers.find(function (x) {
          return (x.firebaseEmail && x.firebaseEmail.toLowerCase() === fbEmail) ||
            L.normalizeLogin(x.login || x.email || "") === L.normalizeLogin(loginKey);
        });
        var role = rec ? rec.role : (fbEmail === L.firebaseEmailForLogin(ADMIN_LOGIN) ? "admin" : "member");
        user = { email: rec ? rec.login : loginKey, name: (rec && rec.name) || fbUser.email.split("@")[0], role: role, memberId: (rec && rec.memberId) || null };
        accounts = fbUsers.slice();
        dataSpace = (rec && rec.spaceId) ? rec.spaceId : (role === "admin" ? "admin" : "u_" + fbUser.uid);
        await loadFirebase();
        if (!user.memberId && store.members[0]) user.memberId = store.members[0].id;
        showApp();
      } else showLogin();
    });
  } else {
    try {
      var sess = JSON.parse(localStorage.getItem(LS_SESSION) || "null");
      if (sess && sess.email) {
        var users = loadUsers();
        var loginKey = L.normalizeLogin(sess.email);
        if (loginKey === "admin@giadinh.local") loginKey = ADMIN_LOGIN; // migrate phiên admin cũ
        var found = users.find(function (u) { return L.normalizeLogin(u.login || u.email || "") === loginKey; });
        if (found) { user = { email: found.login, name: found.name, role: found.role, memberId: found.memberId }; accounts = users; dataSpace = L.spaceForUser(found); loadLocal(dataSpace); showApp(); return; }
      }
    } catch (e) {}
    showLogin();
  }
})();
