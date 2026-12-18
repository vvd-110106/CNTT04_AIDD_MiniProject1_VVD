# Plan: Sổ chi tiêu cá nhân

**Spec:** `docs/specs/expenses.md`

Triển khai tuần tự 6 task nhỏ theo chuẩn CommonJS, đọc ghi qua `readData`/`writeData` (`src/store.js`), lấy hôm nay qua `today()` (`src/dates.js`), kiểm tra bằng `node scripts/try.js` và `npm test`. Làm xong mỗi task thì dừng để người dùng tự chạy lệnh kiểm và đọc diff.

### Task 1: Tiện ích định dạng tiền, chuẩn hóa mã và khung điều phối

**Files:**
- Create: `src/format.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `USAGE` (`src/app.js`)
- Produces: `formatAmount`, `formatVnd`, `normalizeCode`, `isValidMonth`, `formatMonth`, `formatDayMonth` (`src/format.js`)

**Các bước:**
1. Tạo `src/format.js` xuất 6 hàm thuần:
   - `formatAmount(n)`: định dạng số nguyên thành chuỗi có dấu chấm ngăn hàng nghìn (ví dụ `1510000` -> `1.510.000`, `0` -> `0`).
   - `formatVnd(n)`: trả `${formatAmount(n)} đ`.
   - `normalizeCode(s)`: cắt khoảng trắng hai đầu và chuyển chữ thường (`String(s || '').trim().toLowerCase()`).
   - `isValidMonth(s)`: kiểm tra đúng dạng `YYYY-MM` với tháng từ `01` đến `12` (`/^\d{4}-(0[1-9]|1[0-2])$/`).
   - `formatMonth(ym)`: chuyển `2026-11` thành `11/2026`.
   - `formatDayMonth(dateStr)`: chuyển `2026-12-18` thành `18/12`.
2. Cập nhật `run(params)` trong `src/app.js` để tách tên lệnh `const [command, ...args] = params || []` và chuẩn bị khung `switch (command)` (lệnh trống hoặc chưa có trả `{ code: 1, errors: USAGE }`).
3. Kiểm tra bằng các lệnh sau rồi dừng để đọc diff:
   - Run: `node -e "const f = require('./src/format'); console.log(f.formatVnd(1510000), f.isValidMonth('2026-12'), f.isValidMonth('2026-13'), f.formatMonth('2026-11'), f.formatDayMonth('2026-12-18'))"`
     Expected: `1.510.000 đ true false 11/2026 18/12`
   - Run: `node scripts/try.js unknown`
     Expected: `Cách dùng:` và `mã thoát 1`
   - Run: `npm test`
     Expected: `pass 2`, `fail 16`

### Task 2: Lệnh list xem danh sách khoản chi theo tháng

**Files:**
- Create: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatVnd`, `normalizeCode`, `isValidMonth`, `formatMonth`, `formatDayMonth` (Task 1)
- Produces: `findCategory`, `listExpenses` (`src/commands.js`)

**Các bước:**
1. Tạo `src/commands.js` với hai hàm:
   - `findCategory(categories, rawCode)`: tìm danh mục khớp `normalizeCode(cat.code) === normalizeCode(rawCode)`.
   - `listExpenses(args)`: lấy `month = args[0] !== undefined ? args[0] : today().slice(0, 7)`. Nếu `!isValidMonth(month)` trả `{ code: 1, errors: [`Tháng không hợp lệ: ${month}`] }`. Đọc `categories` và `transactions` qua `readData`, lọc các khoản có `tx.date.slice(0, 7) === month`. Nếu rỗng trả `Tháng ${formatMonth(month)} chưa có khoản chi nào` (mã thoát 0). Ngược lại sắp tăng dần theo `date`, cùng ngày theo `code`; in mỗi dòng `<mã> | <dd/mm> | <tên danh mục> | <số tiền> | <ghi chú hoặc ->`, dòng cuối `Tổng: <số tiền> (<n> khoản)`.
2. Nối nhánh `'list'` trong `src/app.js` gọi `listExpenses(args)`.
3. Kiểm tra tiêu chí 1–4 của spec rồi dừng để đọc diff:
   - Run: `node scripts/try.js list`
     Expected: `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, `GD014 | 16/12 | Ăn uống | 30.000 đ | -`, `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
   - Run: `node scripts/try.js list 2026-11`
     Expected: `GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa`, `Tổng: 195.000 đ (3 khoản)`, `mã thoát 0`
   - Run: `node scripts/try.js list 2027-01`
     Expected: `Tháng 01/2027 chưa có khoản chi nào`, `mã thoát 0`
   - Run: `node scripts/try.js list 2026-13`
     Expected: `Tháng không hợp lệ: 2026-13`, `mã thoát 1`
   - Run: `npm test`
     Expected: `pass 6`, `fail 12`

### Task 3: Lệnh total tính tổng chi theo danh mục so với hạn mức

**Files:**
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatAmount`, `formatVnd`, `isValidMonth` (Task 1)
- Produces: `calcPercent`, `totalExpenses` (`src/commands.js`)

**Các bước:**
1. Thêm `calcPercent(spent, limit)` vào `src/commands.js` dùng phép làm tròn 0,5 lên (`Math.floor((spent * 200 + limit) / (2 * limit))`).
2. Thêm `totalExpenses(args)` vào `src/commands.js`:
   - Xác định tháng mặc định `today().slice(0, 7)` và kiểm tra bằng `isValidMonth` (lỗi trả `Tháng không hợp lệ: ${month}`, mã thoát 1).
   - Cộng tổng theo từng danh mục theo đúng thứ tự `categories.json` (danh mục chưa chi là `0`), tạo dòng `<tên>: <đã chi không chữ đ> / <hạn mức có chữ đ> (<phần trăm>%)`, chỉ thêm ` vượt hạn mức` khi `spent > cat.limit`.
   - Thêm dòng cuối `Tổng: <số tiền>`, mã thoát 0.
3. Nối nhánh `'total'` trong `src/app.js` gọi `totalExpenses(args)`.
4. Kiểm tra tiêu chí 5–7 của spec rồi dừng để đọc diff:
   - Run: `node scripts/try.js total`
     Expected: `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Tổng: 1.510.000 đ`, `mã thoát 0`
   - Run: `node scripts/try.js total 2026-11`
     Expected: `Giải trí: 0 / 400.000 đ (0%)`, `Khác: 0 / 200.000 đ (0%)`, `Tổng: 195.000 đ`, `mã thoát 0`
   - Run: `node scripts/try.js total 12-2026`
     Expected: `Tháng không hợp lệ: 12-2026`, `mã thoát 1`
   - Run: `npm test`
     Expected: `pass 7`, `fail 11`

### Task 4: Lệnh add ghi khoản chi và kiểm tra đầu vào theo thứ tự

**Files:**
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `isDate`, `formatDate` (`src/dates.js`), `formatVnd` (Task 1), `findCategory` (Task 2)
- Produces: `nextTransactionCode`, `addExpense` (`src/commands.js`)

**Các bước:**
1. Thêm `nextTransactionCode(transactions)` vào `src/commands.js`: lấy số lớn nhất từ phần số của `code` đang có cộng 1, định dạng `GD` kèm ít nhất 3 chữ số (`padStart(3, '0')`).
2. Thêm `addExpense(args)` vào `src/commands.js`, kiểm tra lỗi theo đúng thứ tự 1 đến 5 (gặp lỗi trả mã thoát 1, không gọi `writeData`):
   1. Thiếu ngày, số tiền hoặc mã danh mục -> `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`.
   2. `!isDate(dateRaw)` -> `Ngày không hợp lệ: ${dateRaw}`.
   3. `dateRaw > today()` -> `Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(dateRaw)}`.
   4. `!/^\d+$/.test(amountRaw) || Number(amountRaw) <= 0` -> `Số tiền không hợp lệ: ${amountRaw}`.
   5. Không tìm thấy danh mục qua `findCategory` -> `Không có danh mục ${catRaw.trim()}`.
3. Hợp lệ: nối các từ ghi chú `args.slice(3).join(' ')`, thêm bản ghi mới vào mảng `transactions` (lưu `category.code` chuẩn), ghi bằng `writeData('transactions', transactions)`, in `Đã thêm ${code}: ${formatDate(dateRaw)}, ${category.name}, ${formatVnd(amount)}`, mã thoát 0.
4. Nối nhánh `'add'` trong `src/app.js` gọi `addExpense(args)`.
5. Kiểm tra tiêu chí 8–17 của spec rồi dừng để đọc diff:
   - Run: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + list 2026-12`
     Expected: `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ`, `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa`, `Tổng: 1.545.000 đ (14 khoản)`, `mã thoát 0`
   - Run: `node scripts/try.js add 2026-11-29 20000 AN-UONG + list 2026-11`
     Expected: `Đã thêm GD017: 29/11/2026, Ăn uống, 20.000 đ`, `GD017 | 29/11 | Ăn uống | 20.000 đ | -`, `Tổng: 215.000 đ (4 khoản)`, `mã thoát 0`
   - Run: `node scripts/try.js add 2026-12-18 35000`
     Expected: `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-02-30 35k an-vat`
     Expected: `Ngày không hợp lệ: 2026-02-30`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-19 0 an-vat`
     Expected: `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-18 35k an-vat`
     Expected: `Số tiền không hợp lệ: 35k`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-18 0 an-uong`
     Expected: `Số tiền không hợp lệ: 0`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-18 35.000 an-uong`
     Expected: `Số tiền không hợp lệ: 35.000`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-18 35000 AN-VAT`
     Expected: `Không có danh mục AN-VAT`, `mã thoát 1`
   - Run: `node scripts/try.js add 2026-12-18 35k an-uong + list 2026-12`
     Expected: `Số tiền không hợp lệ: 35k`, `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
   - Run: `npm test`
     Expected: `pass 14`, `fail 4`

### Task 5: Lệnh delete xóa khoản chi thuộc tháng hiện tại

**Files:**
- Modify: `src/commands.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today` (`src/dates.js`), `normalizeCode`, `formatMonth` (Task 1)
- Produces: `deleteExpense` (`src/commands.js`)

**Các bước:**
1. Thêm `deleteExpense(args)` vào `src/commands.js`, kiểm tra theo thứ tự 1 đến 3:
   1. Thiếu mã khoản chi (hoặc chuỗi rỗng) -> `Cách dùng: node src/app.js delete <mã khoản chi>`, mã thoát 1.
   2. Tìm khoản chi khớp `normalizeCode(tx.code) === normalizeCode(rawCode)`; không có -> `Không có khoản chi ${rawCode.trim()}`, mã thoát 1.
   3. Nếu `tx.date.slice(0, 7) !== today().slice(0, 7)` -> `Không xóa được ${tx.code}: khoản chi tháng ${formatMonth(tx.date.slice(0, 7))} đã chốt`, mã thoát 1.
2. Hợp lệ: lọc bỏ khoản chi khỏi `transactions`, ghi lại bằng `writeData('transactions', updated)`, trả `Đã xóa ${tx.code}`, mã thoát 0.
3. Nối nhánh `'delete'` trong `src/app.js` gọi `deleteExpense(args)`.
4. Kiểm tra tiêu chí 18–21 của spec và toàn bộ test hợp đồng rồi dừng để đọc diff:
   - Run: `node scripts/try.js delete gd016 + list 2026-12`
     Expected: `Đã xóa GD016`, `Tổng: 1.485.000 đ (12 khoản)`, `mã thoát 0`
   - Run: `node scripts/try.js delete`
     Expected: `Cách dùng: node src/app.js delete <mã khoản chi>`, `mã thoát 1`
   - Run: `node scripts/try.js delete gd999`
     Expected: `Không có khoản chi gd999`, `mã thoát 1`
   - Run: `node scripts/try.js delete GD002`
     Expected: `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt`, `mã thoát 1`
   - Run: `npm test`
     Expected: `pass 18`, `fail 0`

### Task 6: Lệnh budget tính hạn mức còn lại theo ngày

**Files:**
- Create: `src/budget.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today` (`src/dates.js`), `formatVnd`, `formatMonth` (Task 1), `findCategory` (Task 2)
- Produces: `daysLeftInMonth`, `floorThousand`, `formatBudgetLine`, `budgetCommand` (`src/budget.js`)

**Các bước:**
1. Tạo `src/budget.js` gồm:
   - `daysLeftInMonth(todayStr)`: tính số ngày trong tháng của `todayStr` bằng `new Date(Date.UTC(year, month, 0)).getUTCDate()`, trả `daysInMonth - day + 1` (tính cả hôm nay).
   - `floorThousand(amount)`: trả `Math.floor(amount / 1000) * 1000`.
   - `formatBudgetLine(label, spent, limit, daysLeft)`: nếu `spent > limit` trả `${label}: đã vượt ${formatVnd(spent - limit)}`; ngược lại tính `remain = limit - spent`, `perDay = floorThousand(remain / daysLeft)`, trả `${label}: còn ${formatVnd(remain)} (${formatVnd(perDay)}/ngày)`.
   - `budgetCommand(args)`: nếu thừa tham số (`args.length > 1`) trả `Cách dùng: node src/app.js budget [mã danh mục]`, mã thoát 1. Lấy tháng hiện tại và `daysLeft` từ `today()`, đọc `categories` và `transactions` qua `readData`, cộng chi tiêu trong tháng hiện tại theo từng danh mục.
     - Có `args[0]`: tìm danh mục qua `findCategory`; không thấy trả `Không có danh mục ${args[0].trim()}`, mã thoát 1; thấy thì in dòng tiêu đề `Tháng ${formatMonth(month)} (còn ${daysLeft} ngày):` và 1 dòng `formatBudgetLine`.
     - Không có `args[0]`: in dòng tiêu đề, 1 dòng cho mỗi danh mục theo thứ tự `categories.json`, và dòng cuối `formatBudgetLine('Tổng cả tháng', totalSpent, totalLimit, daysLeft)`.
2. Cập nhật `src/app.js`: thêm dòng `node src/app.js budget [mã danh mục]` vào `USAGE` và nối nhánh `'budget'` gọi `budgetCommand(args)`.
3. Cập nhật mục `## Lệnh` trong `AGENTS.md`: thêm 1 dòng hướng dẫn chạy thử `node scripts/try.js budget` (giữ tổng số dòng dưới 60).
4. Kiểm tra tiêu chí 23–26 của spec và `npm test` rồi dừng để đọc diff:
   - Run: `node scripts/try.js budget`
     Expected: `Tháng 12/2026 (còn 14 ngày):`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`, `Đi lại: đã vượt 10.000 đ`, `Học tập: còn 150.000 đ (10.000 đ/ngày)`, `Giải trí: đã vượt 30.000 đ`, `Khác: còn 110.000 đ (7.000 đ/ngày)`, `Tổng cả tháng: còn 1.390.000 đ (99.000 đ/ngày)`, `mã thoát 0`
   - Run: `node scripts/try.js budget AN-UONG`
     Expected: `Tháng 12/2026 (còn 14 ngày):`, `Ăn uống: còn 1.170.000 đ (83.000 đ/ngày)`, `mã thoát 0`
   - Run: `node scripts/try.js budget di-lai`
     Expected: `Tháng 12/2026 (còn 14 ngày):`, `Đi lại: đã vượt 10.000 đ`, `mã thoát 0`
   - Run: `node scripts/try.js budget an-vat`
     Expected: `Không có danh mục an-vat`, `mã thoát 1`
   - Run: `npm test`
     Expected: `pass 18`, `fail 0`
