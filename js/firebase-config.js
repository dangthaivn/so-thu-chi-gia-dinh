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
 *    email: 0905040606@giadinh.local — mật khẩu: 123456
 *    (tên đăng nhập trong app là 0905 040606; đổi mật khẩu sau khi đăng
 *    nhập lần đầu, trong Cài đặt).
 *    Muốn thêm thành viên gia đình: tạo thêm user trên Firebase Auth với
 *    email dạng <số>@giadinh.local (vd: 0905123456@giadinh.local) hoặc
 *    email thật, rồi vào app → Cài đặt → Tài khoản đăng nhập để tạo hồ sơ
 *    và tích "Chia sẻ dữ liệu" nếu muốn dùng chung dữ liệu với admin.
 *    Mỗi tài khoản có 1 spaceId: "admin" (dùng chung) hoặc "u_<id>" (riêng);
 *    mọi document transactions/categories/members/budgets/users đều mang
 *    spaceId, app chỉ đọc/ghi đúng space của người đăng nhập.
 * 7. Firestore Rules (mục Rules): dán nội dung file firestore.rules
 *    đi kèm thư mục này, rồi Publish.
 * 8. Deploy lại app (GitHub Pages). Từ lúc này dữ liệu sẽ lưu trên
 *    Firestore thay vì localStorage, cả nhà dùng chung 1 dữ liệu.
 * CHƯA CÓ CẤU HÌNH: app vẫn chạy đầy đủ ở chế độ demo
 * (dữ liệu lưu trên máy đang dùng, tài khoản quản trị 0905 040606 / 123456).
 */
var STC_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBa6efPhyGKZaT5rnIo--0YtjwMKkCyYkQ",
  authDomain: "so-thu-chi-gia-dinh-6e881.firebaseapp.com",
  projectId: "so-thu-chi-gia-dinh-6e881",
  storageBucket: "so-thu-chi-gia-dinh-6e881.firebasestorage.app",
  messagingSenderId: "191148683137",
  appId: "1:191148683137:web:d2bd073ff2ebdf962b4280"
};
