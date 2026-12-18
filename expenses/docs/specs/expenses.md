# Spec: Sổ chi tiêu cá nhân

Người duyệt: vvd · Trạng thái: đã duyệt

## User story

Là Minh (sinh viên ở ký túc xá), mình muốn ghi khoản chi hằng ngày, xem danh sách và tổng chi theo tháng so với hạn mức từng danh mục, đồng thời xem được từ hôm nay tới hết tháng mỗi ngày còn được tiêu khoảng bao nhiêu cho cả tháng hoặc riêng từng danh mục, để chủ động kiểm soát tiền và không bị vượt hạn mức cuối tháng.

## Các cách đã cân nhắc

- Phương án 1 (đã chọn): Thêm lệnh mới `budget [mã danh mục]` chạy trên tháng hiện tại của `today()`. Tính số ngày còn lại gồm cả hôm nay tới hết tháng (ví dụ 18/12 đến hết 31/12 là 14 ngày, tránh chia cho 0 vào ngày cuối tháng), chia phần hạn mức còn lại và làm tròn xuống tới hàng nghìn (`Math.floor`) để đảm bảo tiêu đúng mức gợi ý sẽ không bị vượt. Mục đã vượt hạn mức in thẳng số tiền vượt; không truyền mã danh mục thì in từng danh mục kèm dòng tổng cả tháng.
- Phương án 2 (bỏ qua): Gộp mức tiêu mỗi ngày vào cuối lệnh `total` bằng cờ tùy chọn. Bỏ vì làm rối đầu ra cố định của `total` trong `docs/contract.md` và khó lọc nhanh riêng một danh mục như tiền ăn.

## Tiêu chí chấp nhận

1. Xem danh sách tháng mặc định (hôm nay 18/12/2026, khoản ghi muộn GD015 xếp đúng ngày 11/12 và ghi chú rỗng của GD014 in gạch ngang): `node scripts/try.js list` → in `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, `GD014 | 16/12 | Ăn uống | 30.000 đ | -`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0.
2. Xem danh sách tháng trước: `node scripts/try.js list 2026-11` → in `GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa`, `GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh`, `GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt`, `Tổng: 195.000 đ (3 khoản)` → mã thoát 0.
3. Xem danh sách tháng chưa có khoản chi nào: `node scripts/try.js list 2027-01` → in `Tháng 01/2027 chưa có khoản chi nào` → mã thoát 0.
4. Xem danh sách với tháng không có thật: `node scripts/try.js list 2026-13` → in lỗi `Tháng không hợp lệ: 2026-13` → mã thoát 1.
5. Xem tổng theo danh mục của tháng mặc định (làm tròn 0,5 lên 108% và gắn nhãn vượt hạn mức): `node scripts/try.js total` → in `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Học tập: 350.000 / 500.000 đ (70%)`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Khác: 90.000 / 200.000 đ (45%)`, `Tổng: 1.510.000 đ` → mã thoát 0.
6. Xem tổng tháng 11 có các danh mục chưa chi vẫn hiển thị 0%: `node scripts/try.js total 2026-11` → in `Ăn uống: 45.000 / 1.500.000 đ (3%)`, `Giải trí: 0 / 400.000 đ (0%)`, `Khác: 0 / 200.000 đ (0%)`, `Tổng: 195.000 đ` → mã thoát 0.
7. Xem tổng với tháng sai định dạng: `node scripts/try.js total 12-2026` → in lỗi `Tháng không hợp lệ: 12-2026` → mã thoát 1.
8. Thêm khoản chi hợp lệ kèm ghi chú nhiều từ, tự tăng mã GD017 và kiểm tra đã lưu: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + list 2026-12` → in `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ`, `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa`, `Tổng: 1.545.000 đ (14 khoản)` → mã thoát 0.
9. Thêm khoản chi ngày tháng trước, mã danh mục viết hoa và không ghi chú: `node scripts/try.js add 2026-11-29 20000 AN-UONG + list 2026-11` → in `Đã thêm GD017: 29/11/2026, Ăn uống, 20.000 đ`, `GD017 | 29/11 | Ăn uống | 20.000 đ | -`, `Tổng: 215.000 đ (4 khoản)` → mã thoát 0.
10. Thêm khoản chi thiếu mã danh mục: `node scripts/try.js add 2026-12-18 35000` → in lỗi `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]` → mã thoát 1.
11. Thêm khoản chi sai ngày (ưu tiên báo lỗi ngày trước lỗi tiền và danh mục): `node scripts/try.js add 2026-02-30 35k an-vat` → in lỗi `Ngày không hợp lệ: 2026-02-30` → mã thoát 1.
12. Thêm khoản chi cho ngày sau hôm nay (ưu tiên báo trước lỗi số tiền và danh mục): `node scripts/try.js add 2026-12-19 0 an-vat` → in lỗi `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` → mã thoát 1.
13. Thêm khoản chi số tiền có chữ cái (ưu tiên báo trước lỗi danh mục): `node scripts/try.js add 2026-12-18 35k an-vat` → in lỗi `Số tiền không hợp lệ: 35k` → mã thoát 1.
14. Thêm khoản chi số tiền bằng 0: `node scripts/try.js add 2026-12-18 0 an-uong` → in lỗi `Số tiền không hợp lệ: 0` → mã thoát 1.
15. Thêm khoản chi số tiền có dấu chấm ngăn cách: `node scripts/try.js add 2026-12-18 35.000 an-uong` → in lỗi `Số tiền không hợp lệ: 35.000` → mã thoát 1.
16. Thêm khoản chi với danh mục không tồn tại (in lại đúng chữ đã gõ): `node scripts/try.js add 2026-12-18 35000 AN-VAT` → in lỗi `Không có danh mục AN-VAT` → mã thoát 1.
17. Báo lỗi khi thêm thì dữ liệu không đổi: `node scripts/try.js add 2026-12-18 35k an-uong + list 2026-12` → in `Số tiền không hợp lệ: 35k`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0.
18. Xóa khoản chi tháng hiện tại bằng mã viết thường và kiểm tra lại danh sách: `node scripts/try.js delete gd016 + list 2026-12` → in `Đã xóa GD016`, `Tổng: 1.485.000 đ (12 khoản)` → mã thoát 0.
19. Xóa khoản chi nhưng thiếu mã: `node scripts/try.js delete` → in lỗi `Cách dùng: node src/app.js delete <mã khoản chi>` → mã thoát 1.
20. Xóa khoản chi không tồn tại (in lại đúng chữ người dùng gõ): `node scripts/try.js delete gd999` → in lỗi `Không có khoản chi gd999` → mã thoát 1.
21. Xóa khoản chi tháng trước đã chốt: `node scripts/try.js delete GD002` → in lỗi `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` → mã thoát 1.
22. Lệnh lạ sẽ in khối hướng dẫn cách dùng: `node scripts/try.js unknown` → in lỗi `Cách dùng:` → mã thoát 1.
23. Lệnh mới xem hạn mức còn lại theo ngày cho cả tháng hiện tại (18/12 đến hết 31/12 là 14 ngày, làm tròn xuống hàng nghìn, mục vượt báo thẳng): `node scripts/try.js budget` → in `Tháng 12/2026 (còn 14 ngày):`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`, `Đi lại: đã vượt 10.000 đ`, `Học tập: còn 150.000 đ (10.000 đ/ngày)`, `Giải trí: đã vượt 30.000 đ`, `Khác: còn 110.000 đ (7.000 đ/ngày)`, `Tổng cả tháng: còn 1.390.000 đ (99.000 đ/ngày)` → mã thoát 0.
24. Lệnh mới xem hạn mức còn lại theo ngày riêng một danh mục (chấp nhận chữ hoa): `node scripts/try.js budget AN-UONG` → in `Tháng 12/2026 (còn 14 ngày):`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)` → mã thoát 0.
25. Lệnh mới xem riêng một danh mục đã vượt hạn mức: `node scripts/try.js budget di-lai` → in `Tháng 12/2026 (còn 14 ngày):`, `Đi lại: đã vượt 10.000 đ` → mã thoát 0.
26. Lệnh mới với mã danh mục không tồn tại: `node scripts/try.js budget an-vat` → in lỗi `Không có danh mục an-vat` → mã thoát 1.

## Ngoài phạm vi

- Không làm biểu đồ thống kê, giao diện web hay xuất tệp Excel/CSV (Minh đã báo chưa cần).
- Không hỗ trợ sửa khoản chi đã ghi hoặc thêm, sửa, xóa danh mục và hạn mức từ dòng lệnh.
- Lệnh `budget` chỉ tính cho tháng hiện tại của `today()`, không nhận tham số tháng quá khứ hay tương lai.
- Không chấp nhận số tiền viết tắt hay có ký tự ngoài chữ số (`35k`, `35.000`, số âm, số thập phân).
- Không lưu lịch sử xóa hoặc khôi phục khoản chi đã xóa.
