# Sổ thu chi GĐ Fin Rich — v5

App ghi chép thu chi cá nhân & gia đình, mobile-first, bản web riêng kiểu KOMATI.

## Chạy thử ngay (chế độ demo, không cần Firebase)

```bash
cd ~/workspace/so-thu-chi-gia-dinh
python3 -m http.server 8000
# mở http://localhost:8000/ trên điện thoại/máy tính
# hoặc mở trực tiếp file index.html bằng trình duyệt (file:// vẫn chạy demo)
```

Đăng nhập demo:

| Tên đăng nhập | Mật khẩu | Quyền |
|---|---|---|
| `0905 040606` | `123456` | Quản trị — sửa/xóa mọi giao dịch, thêm thành viên/danh mục, cài đặt, cấp tài khoản |
| `thanhvien@giadinh.local` | `123456` | Thành viên — chỉ sửa/xóa giao dịch của mình |

Tên đăng nhập được chuẩn hóa khi đăng nhập: `0905 040606`, `0905040606`,
`+84905040606` đều nhận ra cùng 1 tài khoản quản trị. Tài khoản quản trị cũ
`admin@giadinh.local` không còn dùng để đăng nhập nữa (máy đã lưu tài khoản cũ
sẽ tự chuyển sang số mới, giữ nguyên mật khẩu). **Đổi mật khẩu 123456 sau lần
đăng nhập đầu trong Cài đặt → Đổi mật khẩu.**

Dữ liệu demo lưu trên máy đang dùng (localStorage), có sẵn vài giao dịch mẫu
để xem biểu đồ. Đổi mật khẩu trong Cài đặt.

## Tính năng

- **Tổng quan:** số dư / thu / chi tháng này, biểu đồ tròn chi theo danh mục,
  biểu đồ cột thu–chi 6 tháng (canvas thuần), giao dịch gần đây, xem trước ngân sách.
- **Thêm giao dịch nhanh:** nút **+** to ở giữa thanh dưới; chọn Thu/Chi, số tiền
  tự định dạng nghìn khi gõ, danh mục icon+màu, ngày, thành viên, phương thức
  (Tiền mặt / Chuyển khoản / Ví), ghi chú.
- **Lịch sử:** lọc tháng, Thu/Chi/Tất cả, danh mục, thành viên, tìm ghi chú;
  tổng thu/chi của bộ lọc; bấm vào giao dịch để sửa/xóa (thành viên chỉ sửa của mình).
- **Danh mục:** Thu mặc định Lương, Kinh doanh, Lãi/Thưởng, Khác; Chi mặc định
  Ăn uống, Nhà cửa, Đi lại, Học hành, Y tế, Mua sắm, Giải trí, Khác.
  Thêm/sửa/xóa (Quản trị), mỗi danh mục có icon + màu.
- **Thành viên:** thêm tên + màu/avatar chữ cái, chọn người ghi giao dịch.
- **Ngân sách tháng:** nhập hạn mức chi từng danh mục trong Cài đặt;
  thanh tiến độ, cảnh báo 80% (vàng) / 100% (đỏ).
- **Cài đặt:** xuất CSV, xóa toàn bộ dữ liệu (xác nhận 2 lần), đổi mật khẩu, xem phiên bản.
- **Tài khoản đăng nhập (v5, chỉ Quản trị):** Cài đặt → Tài khoản đăng nhập —
  tạo tài khoản mới bằng số điện thoại hoặc email (mật khẩu để trống = 123456),
  kèm nút **Chia sẻ dữ liệu** (mặc định TẮT). Bật: tài khoản đó dùng chung dữ
  liệu thu chi với admin, ghi bên này bên kia thấy ngay. Tắt: tài khoản đó dùng
  dữ liệu riêng, không thấy dữ liệu của admin. Admin xem/sửa được trạng thái
  chia sẻ sau khi tạo và xóa tài khoản (không xóa được tài khoản quản trị).
  Tổng quan và Cài đặt đều hiện rõ "Đang dùng: Dữ liệu chung với admin" hoặc
  "Đang dùng: Dữ liệu riêng của bạn".
- **PWA:** `manifest.webmanifest` + `sw.js` (cache versioned `thu-chi-gia-dinh-v5`,
  ưu tiên mạng) — thêm ra màn hình chính để dùng như app.

## Cấu trúc

```
index.html            Trang chính (login + 4 tab + các sheet)
styles.css            Giao diện mobile-first, tông ZaloPay #F2F6FF / #0068FF
js/logic.js           Hàm tính toán thuần (tổng, lọc, ngân sách) — có test Node
js/app.js             Toàn bộ logic app (demo localStorage + Firebase)
js/firebase-config.js Placeholder — dán config Firebase thật vào đây
firestore.rules       Rules: chỉ người đăng nhập mới đọc/ghi
manifest.webmanifest  PWA
sw.js                 Service worker (bump CACHE mỗi lần deploy)
version.json          {"version":"v5"}
test-logic.js         Test Node: node test-logic.js
```

Dữ liệu Firestore (khi nối Firebase): collections `transactions`, `categories`,
`members`, `budgets`, `settings`.

## Đưa lên link riêng (Sếp làm, ~30 phút)

1. **Tạo repo GitHub** (vd `so-thu-chi-gia-dinh`), đẩy toàn bộ thư mục này lên nhánh `main`.
2. **Bật GitHub Pages:** repo → Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`.
3. **Tạo Firebase:** console.firebase.google.com → Add project → bật
   Authentication Email/Password → tạo Firestore (asia-southeast1).
4. **Nối app:** Project settings → Web app → copy `firebaseConfig` → dán vào
   `js/firebase-config.js` (thay các `PASTE_*`).
5. **Rules:** Firestore → Rules → dán nội dung `firestore.rules` → Publish.
6. **Tạo tài khoản:** Authentication → Users → Add user
   `0905040606@giadinh.local` / mật khẩu 123456 (đổi sau lần đăng nhập đầu).
   Thêm user cho từng thành viên gia đình với email dạng `<số>@giadinh.local`
   (vd `0905123456@giadinh.local`), rồi vào app → Cài đặt → Tài khoản đăng nhập
   để tạo hồ sơ và tích "Chia sẻ dữ liệu" nếu muốn dùng chung dữ liệu với admin.
   Mọi document Firestore đều mang `spaceId` (`"admin"` = dùng chung,
   `"u_<id>"` = riêng); app chỉ đọc/ghi đúng space của người đăng nhập.
7. **Deploy lại** (push code) → mở link GitHub Pages, đăng nhập bằng tài khoản
   Firebase. Từ lúc này cả nhà dùng chung 1 dữ liệu.

Lưu ý: khi chưa có config Firebase thật, app tự chạy chế độ demo — không lỗi,
không kẹt ở màn hình đăng nhập.
