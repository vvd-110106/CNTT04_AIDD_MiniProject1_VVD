# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): expenses
Bản Antigravity: Antigravity 1.107.0
Mô hình agent đã dùng: Gemini 4 Neon
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề `expenses`. | Đọc repo rồi hỏi: Phần xem còn tiêu được bao nhiêu nên cho xem mặc định cả tháng, chỉ xem một danh mục, hay mặc định cả tháng và cho truyền thêm mã danh mục để lọc? (khuyên chọn cách 3). | Mặc định xem cả tháng (từng danh mục và tổng), truyền mã danh mục thì xem riêng danh mục đó. |
| 2 | Brainstorm | Chọn cách 3: không truyền mã thì xem cả tháng, có mã thì xem riêng danh mục đó. | Hỏi tiếp: Số ngày còn lại tính gồm cả hôm nay tới hết tháng hay từ ngày mai, và mức tiêu mỗi ngày làm tròn gần nhất hay làm tròn xuống tới nghìn? (khuyên tính cả hôm nay và làm tròn xuống tới nghìn để không vượt). | Tính cả hôm nay tới hết tháng (18/12 đến 31/12 là 14 ngày); làm tròn xuống tới hàng nghìn. |
| 3 | Brainstorm | Đồng ý tính cả hôm nay và làm tròn xuống tới hàng nghìn cho dễ nhớ và chắc không vượt. | Hỏi tiếp: Danh mục đã vượt hạn mức thì hiển thị ra sao, và có cần xem cho tháng khác hay xuất Excel/biểu đồ không? (khuyên báo thẳng số tiền vượt, chỉ áp dụng tháng hiện tại, không xuất file). | Mục vượt in thẳng số tiền đã vượt; chỉ tính cho tháng hiện tại của `today()`; không làm biểu đồ hay xuất Excel. |
| 4 | Brainstorm | Chốt mục vượt ghi thẳng vượt bao nhiêu, chỉ xem tháng hiện tại, chưa cần biểu đồ hay Excel. | Đề xuất 2 cách: (1) thêm lệnh riêng `budget [mã danh mục]` (khuyên dùng) hoặc (2) thêm cờ vào lệnh `total`. Trình bày lại thiết kế đầy đủ cả 4 lệnh hợp đồng và `budget`, hỏi: Điều gì sai hoặc còn thiếu? | Chọn phương án 1 với lệnh `budget [mã danh mục]`, chấp nhận mã danh mục không phân biệt hoa thường và báo `Không có danh mục` khi sai mã. |
| 5 | Brainstorm | Xác nhận thiết kế theo phương án 1, không thiếu gì, yêu cầu ghi spec. | Tạo mới `docs/specs/expenses.md` (trạng thái chờ duyệt) gồm đủ 3 mục User story, Tiêu chí chấp nhận và Ngoài phạm vi, rồi dừng; không sửa tệp nào khác (`git status --short` chỉ hiện `docs/specs/`). | Chốt xong bản nháp spec, dừng hội thoại brainstorm để tự đọc và duyệt. |
| 6 | Plan | Mở hội thoại mới, gửi nguyên văn lời giao lập plan cho `docs/specs/expenses.md`. | Đọc spec, hợp đồng và `AGENTS.md`, tạo `docs/plans/expenses.md` chia thành 6 task nhỏ có Files, Interfaces, Run và Expected rồi dừng. | Có bản nháp plan 6 task, bắt đầu tự đối chiếu với spec. |
| 7 | Plan | Gửi `Còn lỗi:` báo Task 4 thiếu lệnh kiểm thứ tự lỗi, nháp Task 4 chạy trực tiếp `src/app.js` và Task 6 chưa cập nhật `AGENTS.md`. | Sửa `docs/plans/expenses.md`: bổ sung các lệnh `Run` kiểm đủ thứ tự lỗi 1 đến 5 cho `add` bằng `node scripts/try.js` và thêm bước cập nhật mục Lệnh của `AGENTS.md` ở Task 6, rồi dừng. | Bản plan phủ đủ 26 tiêu chí spec, tuân thủ quy ước repo, sẵn sàng commit. |
| 8 | Task 1 | Mở hội thoại mới, giao làm Task 1 theo câu cố định. | Tạo `src/format.js`, cập nhật khung `switch` trong `src/app.js`, chạy lệnh kiểm định dạng tiền/tháng, `node scripts/try.js unknown` và `npm test` (2/18 ca qua) rồi dừng. | Chờ tự chạy lệnh kiểm và đọc diff trước khi commit Task 1. |
| 9 | Task 2 | Mở hội thoại mới, giao làm Task 2 theo câu cố định. | Tạo `src/commands.js` (`findCategory`, `listExpenses`), nối nhánh `list` vào `src/app.js`, chạy 4 lệnh thử `list` và `npm test` (báo 6/18 ca qua) rồi dừng. | Chờ tự chạy lại các lệnh `list` và đọc diff trước khi commit Task 2. |
| 10 | Task 3 | Mở hội thoại mới, giao làm Task 3 theo câu cố định. | Thêm `calcPercent` và `totalExpenses` vào `src/commands.js`, nối nhánh `total` vào `src/app.js`, chạy `total`, `total 2026-11`, `total 12-2026` và `npm test` (7/18 ca qua) rồi dừng. | Chờ tự kiểm tra làm tròn 108% và đọc diff trước khi commit Task 3. |
| 11 | Task 4 | Mở hội thoại mới, giao làm Task 4 theo câu cố định. | Thêm `nextTransactionCode` và `addExpense` vào `src/commands.js`, nối nhánh `add` vào `src/app.js`, chạy các lệnh thử `add` và `npm test` (14/18 ca qua) rồi dừng. | Phát hiện lúc tự kiểm câu báo lỗi danh mục in chữ thường thay vì đúng chữ người dùng gõ. |
| 12 | Task 4 | Gửi `Còn lỗi:` báo `add 2026-12-18 35000 AN-VAT` in `an-vat` thay vì `AN-VAT` như hợp đồng. | Sửa `addExpense` trong `src/commands.js` để in lại `catRaw.trim()` khi không tìm thấy danh mục, chạy lại lệnh kiểm thấy đúng `Không có danh mục AN-VAT` và `npm test` (14/18) rồi dừng. | Đã khớp mục 1 hợp đồng, sẵn sàng commit Task 4. |
| 13 | Task 5 | Mở hội thoại mới, giao làm Task 5 theo câu cố định. | Thêm `deleteExpense` vào `src/commands.js`, nối nhánh `delete` vào `src/app.js`, chạy các lệnh kiểm `delete` và `npm test` (18/18 ca qua) rồi dừng. | Chờ tự chạy lại 18 ca test và kiểm tra `git diff` trước khi commit Task 5. |
| 14 | Task 6 | Mở hội thoại mới, giao làm Task 6 theo câu cố định. | Tạo `src/budget.js`, nối nhánh `budget` và thêm dòng `USAGE` trong `src/app.js`, bổ sung lệnh `node scripts/try.js budget` vào `AGENTS.md`, chạy các lệnh kiểm `budget` và `npm test` (18/18 ca qua) rồi dừng. | Chờ tự chạy thêm ca biên ngày cuối tháng `TODAY=2026-12-31` và kiểm diff trước khi commit Task 6. |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 1 (`list`) | Sửa | Bổ sung kiểm tra `GD015` (ngày 11/12 nằm cuối `data/transactions.json`) được sắp đúng thứ tự ngày và `GD014` ghi chú rỗng in `-` đúng mục 3.2 `docs/contract.md`. |
| 2 | Spec | Tiêu chí 11–13 (`add`) | Sửa | Đổi dữ liệu thử sang tình huống có nhiều lỗi cùng lúc (`2026-02-30 35k an-vat`, `2026-12-19 0 an-vat`, `2026-12-18 35k an-vat`) để chốt rõ thứ tự kiểm lỗi 1 đến 5 của mục 3.1 hợp đồng. |
| 3 | Spec | Tiêu chí 16 và 17 (`add`) | Sửa | Bổ sung ca `AN-VAT` viết hoa để đối chiếu quy định in lại đúng chữ gõ ở mục 1 hợp đồng và thêm tiêu chí nối lệnh `+ list 2026-12` để xác nhận dữ liệu giữ nguyên khi báo lỗi. |
| 4 | Spec | Tiêu chí 23–26 (`budget`) | Giữ | Tự tính tay trên dữ liệu tháng 12/2026 (14 ngày): Ăn uống còn `1.170.000 đ` chia 14 làm tròn xuống được `83.000 đ/ngày`, Đi lại vượt `10.000 đ`, Giải trí vượt `30.000 đ`, Tổng còn `1.390.000 đ` (`99.000 đ/ngày`), khớp tin nhắn của Minh. |
| 5 | Spec | Mục Ngoài phạm vi | Sửa | Ghi rõ thêm việc không hỗ trợ `budget` cho tháng khác tháng hiện tại và không nhận số tiền có chữ `k` hay dấu chấm, tránh agent tự code thêm ngoài phạm vi. |
| 6 | Plan | Thứ tự Task 1–6 và Interfaces | Giữ | Task 1 tạo `src/format.js` dùng chung, các Task 2–6 lần lượt thêm lệnh và nối vào `src/app.js`; mọi mục `Consumes` chỉ gọi hàm sẵn có hoặc từ task đứng trước. |
| 7 | Plan | Task 4 và Task 6 | Sửa | Bản plan đầu thiếu lệnh `Run` kiểm thứ tự lỗi cho `add` và quên cập nhật lệnh mới vào `AGENTS.md`; gửi 1 lượt `Còn lỗi:` để bổ sung đủ 26 tiêu chí spec. |
| 8 | Plan | Lệnh chạy trực tiếp `node src/app.js add` ở bản nháp Task 4 | Loại bỏ | Bỏ cách chạy trực tiếp vào `src/app.js` để không ghi đè dữ liệu thật trong `data/transactions.json`, thống nhất mọi lệnh kiểm dùng `node scripts/try.js`. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | dbc7d3d | Agent | `node -e "const f = require('./src/format'); console.log(f.formatVnd(1510000), f.isValidMonth('2026-12'), f.isValidMonth('2026-13'), f.formatMonth('2026-11'), f.formatDayMonth('2026-12-18'))"`, `node scripts/try.js unknown`, `npm test` | In đúng `1.510.000 đ true false 11/2026 18/12`, `unknown` trả `Cách dùng:` mã thoát 1, `npm test` 2/18 ca qua. | Giữ | Đọc diff `src/format.js` và `src/app.js`: các hàm thuần ngắn gọn, dùng regex định dạng nghìn ổn định không lệ thuộc locale, `data/` không đổi. |
| Task 2 | 0226d0c | Agent | `node scripts/try.js list`, `node scripts/try.js list 2026-11`, `node scripts/try.js list 2027-01`, `node scripts/try.js list 2026-13`, `npm test` | `list` xếp đúng `GD015` ngày 11/12 và `GD014` in `-`, tổng `1.510.000 đ (13 khoản)`; tháng rỗng và tháng sai khớp hợp đồng; `npm test` 6/18 ca qua. | Giữ | Đọc diff `src/commands.js` và `src/app.js`: lấy tháng mặc định qua `today()`, đọc dữ liệu qua `readData`, không làm thừa lệnh khác. |
| Task 3 | bbc24fc | Agent | `node scripts/try.js total`, `node scripts/try.js total 2026-11`, `node scripts/try.js total 12-2026`, `npm test` | Giải trí làm tròn lên đúng `108% vượt hạn mức`, tháng 11 hiện đủ danh mục `0%`, tổng `1.510.000 đ`; `npm test` 7/18 ca qua. | Giữ | Kiểm tra hàm `calcPercent` dùng phép chia nguyên làm tròn 0,5 lên không bị sai số dấu phẩy động; diff chỉ đụng `src/commands.js` và `src/app.js`. |
| Task 4 | a08adae | Agent | `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + list 2026-12`, `node scripts/try.js add 2026-11-29 20000 AN-UONG + list 2026-11`, `node scripts/try.js add 2026-02-30 35k an-vat`, `node scripts/try.js add 2026-12-18 35000 AN-VAT`, `npm test` | Sau khi sửa, đủ 10 lệnh kiểm đều đúng thứ tự lỗi và in `Không có danh mục AN-VAT`; `npm test` 14/18 ca qua. | Sửa | Lần chạy đầu `AN-VAT` bị chuyển chữ thường thành `an-vat` do dùng biến đã chuẩn hóa; gửi 1 lượt `Còn lỗi:` sửa lại dùng `catRaw.trim()`, chạy lại đạt hết. |
| Task 5 | bf7f137 | Agent | `node scripts/try.js delete gd016 + list 2026-12`, `node scripts/try.js delete`, `node scripts/try.js delete gd999`, `node scripts/try.js delete GD002`, `npm test` | Xóa `gd016` còn 12 khoản `1.485.000 đ`, chặn xóa `GD002` tháng 11/2026, báo đúng `gd999`; `npm test` đạt 18/18 ca qua. | Giữ | Thử thêm `TODAY=2027-01-05` và mã có khoảng trắng `  gd016  ` đều đúng quy định hợp đồng; diff sạch, không chạm `data/`. |
| Task 6 | 76f9e1a | Agent | `node scripts/try.js budget`, `node scripts/try.js budget AN-UONG`, `node scripts/try.js budget di-lai`, `node scripts/try.js budget an-vat`, `node scripts/try.js add 2026-12-18 100000 an-uong Ăn tối + budget an-uong`, `npm test` | Cả 4 tiêu chí `budget` khớp đúng số tiền và làm tròn xuống; thử `TODAY=2026-12-31` in `còn 1 ngày` không chia cho 0; `npm test` 18/18 ca qua. | Giữ | Đọc diff `src/budget.js`, `src/app.js` và `AGENTS.md` (27 dòng có chữ, dưới mức 60), `git status --short` không đụng `data/` hay test hợp đồng. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của Minh: "Mình ghi chi tiêu vào ghi chú điện thoại, cuối tháng cộng tay mới biết tháng này lại vượt. Bạn làm giúp mình cái sổ chi tiêu chạy trên máy: ghi khoản chi, xem theo tháng, so với hạn mức từng mục. Với lại giữa tháng mình hay không biết còn được tiêu bao nhiêu nữa."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/expenses.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

Chọn cách 3: không truyền mã thì xem cả tháng gồm từng danh mục và tổng, truyền mã danh mục thì xem riêng mục đó.

### Lượt 3

Tính cả hôm nay tới hết tháng cho khỏi lỗi ngày cuối tháng, còn mức mỗi ngày thì làm tròn xuống tới hàng nghìn để chắc không vượt hạn mức.

### Lượt 4

Mục nào vượt rồi thì ghi thẳng là đã vượt bao nhiêu tiền. Chỉ cần xem cho tháng hiện tại thôi, chưa cần biểu đồ hay xuất Excel đâu.

### Lượt 5

Đúng rồi, chọn lệnh budget theo phương án 1, không thiếu gì. Ghi spec vào docs/specs/expenses.md nhé.

### Lượt 6

```text
Lập plan cho spec đã duyệt docs/specs/expenses.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/expenses.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/expenses.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 7

Còn lỗi: Task 4 trong docs/plans/expenses.md còn thiếu lệnh kiểm thứ tự lỗi (ngày sai trước tiền sai) và có bước chạy trực tiếp node src/app.js add; Task 6 chưa cập nhật lệnh budget vào mục Lệnh của AGENTS.md. Sửa đúng chỗ đó, đổi toàn bộ lệnh kiểm sang node scripts/try.js, không làm thêm việc khác.

### Lượt 8

Làm Task 1 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9

Làm Task 2 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10

Làm Task 3 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11

Làm Task 4 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 12

Còn lỗi: chạy node scripts/try.js add 2026-12-18 35000 AN-VAT in ra "Không có danh mục an-vat" thay vì giữ đúng chữ gõ "AN-VAT" theo mục 1 của docs/contract.md. Sửa đúng chỗ đó, chạy lại lệnh kiểm, không làm thêm việc khác.

### Lượt 13

Làm Task 5 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 14

Làm Task 6 trong plan docs/plans/expenses.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
