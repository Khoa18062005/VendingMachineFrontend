# 🥤 Hệ Thống Vending Machine – Frontend (React/Vite)

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

Đây là phần Giao diện Người dùng (Frontend) của dự án **Hệ Thống Máy Bán Hàng Tự Động (Vending Machine)**. Dự án mô phỏng trực quan trải nghiệm tương tác với một chiếc máy bán nước thực tế, đồng thời theo dõi và hiển thị luồng chuyển đổi trạng thái (State Pattern) dưới nền.

---

## ✨ Tính Năng Nổi Bật

- **Mô phỏng Giao dịch Thực tế**: Có đầy đủ các hành động như chọn mệnh giá tiền thật (1k, 2k, 50k, 100k, 500k...), nạp tiền, chọn mua hàng, nhận tiền thừa, hoặc hủy giao dịch.
- **Theo dõi Trạng thái (State Tracking)**: Hiển thị trực tiếp và rõ ràng trạng thái hiện tại của bộ máy (Backend) như `NoMoneyState`, `HasMoneyState`, `SoldState`, và `SoldOutState`. Hỗ trợ giả lập độ trễ (delay) nhẹ khi xuất hàng để người dùng dễ quan sát sơ đồ.
- **Đồng bộ Dữ liệu Tức thời**: Khay đồ uống cập nhật thông tin trực tiếp từ Database, phản ánh tình trạng còn hàng / hết hàng theo thời gian thực.
- **Xử lý Lỗi Chặt chẽ**: Ngăn chặn spam click bằng cờ `isLoading`, xử lý và hiển thị thông báo lỗi chuẩn xác từ HTTP Status của Backend (ví dụ: Nạp thiếu tiền, hết hàng).

---

## 🛠️ Công Nghệ Sử Dụng

- **Thư viện Giao diện**: `React.js` (khởi tạo với `Vite` cho tốc độ build siêu tốc).
- **Styling**: `Tailwind CSS` (hỗ trợ dark mode, grid, responsive, và hiệu ứng animation trực quan).
- **Kết nối API**: `Axios` giúp xử lý gọn gàng các HTTP Requests tới Backend Go.

---

## 📂 Cấu Trúc Thư Mục

```text
VendingMachineFrontend/
├── public/                   # Các tài nguyên tĩnh (logo, favicon...)
├── src/
│   ├── services/
│   │   └── api.js            # Nơi cấu hình Axios và khai báo các hàm gọi API
│   ├── App.jsx               # Thành phần giao diện cốt lõi (Main Component)
│   ├── main.jsx              # Entry point của React
│   ├── App.css               # Các custom CSS phụ trợ
│   └── index.css             # Khai báo Tailwind directives
├── index.html                # File HTML gốc
├── tailwind.config.js        # Cấu hình TailwindCSS
├── vite.config.js            # Cấu hình Vite bundler
└── package.json              # Quản lý dependencies và scripts
```

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Yêu cầu hệ thống
- Máy tính đã cài đặt [Node.js](https://nodejs.org/) (Khuyến nghị bản LTS).
- Phải đảm bảo **Backend (Go) đang được chạy** (lắng nghe ở cổng `:8080`) thì Frontend mới có thể giao tiếp được.

### 2. Cài đặt các gói phụ thuộc (Dependencies)
Mở terminal tại thư mục `VendingMachineFrontend`, chạy lệnh:

```bash
npm install
```

### 3. Khởi chạy Môi trường Phát triển (Development)
Sau khi cài đặt xong, khởi động server dev bằng:

```bash
npm run dev
```

Truy cập vào đường dẫn mà Vite cung cấp (thường là `http://localhost:5173/`) để trải nghiệm ứng dụng.

### 4. Đóng gói cho Production (Build)
Để build bản tối ưu hóa cho môi trường thực tế, chạy:

```bash
npm run build
```

---

## 🧑‍💻 Thông Tin Nhóm
- **Môn học**: Mẫu Thiết Kế Phần Mềm
- **GVHD**: ThS. Nguyễn Trần Thi Văn
- **Nhóm thực hiện**: 
+ Nguyễn Quốc Khoa - 23110116 (Khoa Công nghệ Thông tin)
+ Nguyễn Ngọc Thiện - 23110154 (Khoa Công nghệ Thông tin)
+ Nghiêm Phú Đăng Quân - 23110144 (Khoa Công nghệ Thông tin)
