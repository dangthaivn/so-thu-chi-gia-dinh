/* SỔ THU CHI GIA ĐÌNH — cấu hình Firebase.
 * HƯỚNG DẪN NỐI FIREBASE (làm 1 lần, khoảng 10 phút):
 * 1. Vào https://console.firebase.google.com → Add project → đặt tên
 *    ví dụ "so-thu-chi-gia-dinh" → Create (không cần bật Analytics).
 * 2. Build → Authentication → Sign-in method → bật Email/Password.
 * 3. Build → Firestore Database → Create database → Start in production
 *    mode → chọn vị trí asia-southeast1 (Singapore).
 * 4. Project settings (bánh răng) → Your apps → Web app (</>) →
 *    đặt tên "thu-chi-web" → Register.
 * 5. Copy đoạn firebaseConfig hiện ra và dán vào đây, thay các giá trị
 *    PASTE_* bên dưới (giữ nguyên tên biến STC_FIREBASE_CONFIG).
 * 6. Tạo tài khoản quản trị: Authentication → Users → Add user
 *    email: admin@giadinh.local — mật khẩu: 123456
 *    (đổi mật khẩu sau khi đăng nhập lần đầu, trong Cài đặt).
 *    Muốn thêm thành viên gia đình: tạo thêm user trên Firebase Auth
 *    (vd: vo@giadinh.local), rồi vào app → Cài đặt → Thành viên để
 *    gắn user đó với 1 thành viên trong nhà.
 * 7. Firestore Rules (mục Rules): dán nội dung file firestore.rules
 *    đi kèm thư mục này, rồi Publish.
 * 8. Deploy lại app (GitHub Pages). Từ lúc này dữ liệu sẽ lưu trên
 *    Firestore thay vì localStorage, cả nhà dùng chung 1 dữ liệu.
 * CHƯA CÓ CẤU HÌNH: app vẫn chạy đầy đủ ở chế độ demo
 * (dữ liệu lưu trên máy đang dùng, tài khoản admin@giadinh.local / 123456).
 */
var STC_FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
