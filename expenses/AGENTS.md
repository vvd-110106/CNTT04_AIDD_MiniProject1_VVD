# Quy ước repo expenses

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử lệnh xem danh sách tháng 12 trên bản sao dữ liệu: `node scripts/try.js list 2026-12`
- Chạy thử lệnh tổng theo danh mục: `node scripts/try.js total 2026-12`
- Chạy thử lệnh xem hạn mức còn lại theo ngày: `node scripts/try.js budget`
- Chạy thử nhiều lệnh nối tiếp (không đụng dữ liệu thật): `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + list 2026-12`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` nhận tham số và trả `{ code, lines, errors }`.
- `src/store.js`: cung cấp `readData` và `writeData`, tự đọc `APP_DATA` khi chạy thử hoặc chạy test.
- `src/dates.js`: cung cấp `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` theo UTC.
- `data/`: dữ liệu thật của Minh gồm `data/categories.json` và `data/transactions.json`.
- `docs/contract.md`: hợp đồng cố định cho 4 lệnh `add`, `list`, `total`, `delete`.
- `scripts/try.js`: chạy lệnh trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: 18 ca test hợp đồng dùng để kiểm tra.

## Quy ước code
- Viết bằng Node.js thuần theo chuẩn CommonJS (`require`, `module.exports`), không dùng gói ngoài.
- Mọi thao tác đọc ghi JSON đều gọi `readData`, `writeData` trong `src/store.js`.
- Ngày hôm nay luôn lấy qua `today()` trong `src/dates.js`, không tạo `new Date()` trực tiếp cho hôm nay.
- Đầu ra và câu lỗi bám sát từng chữ trong `docs/contract.md`: thành công in qua `console.log` (mã thoát 0), lỗi in đúng 1 câu qua `console.error` (mã thoát 1, dữ liệu không đổi).
- So khớp mã khoản chi và mã danh mục theo kiểu bỏ khoảng trắng hai đầu, không phân biệt hoa thường; câu lỗi không tìm thấy in lại đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu.
- Tiền tệ in số nguyên có dấu chấm ngăn hàng nghìn và hậu tố ` đ` (ví dụ `1.510.000 đ`).

## Không được làm
- Không sửa tay các tệp trong `data/` và không chạy trực tiếp lệnh ghi lên dữ liệu thật; luôn thử bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js` và `docs/contract.md`.
- Không cài thêm gói npm (`npm install`) và không sửa `package.json`.
- Không tự chạy `git add`, `git commit` hay thay đổi lịch sử git.
