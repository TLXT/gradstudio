# HARNESS — GradStudio

Hồ sơ harness của nhóm cho PA#5. Mỗi mục có một người chịu trách nhiệm; mục chưa viết ghi rõ là chưa viết.

## 1. Team

| Họ và tên | MSSV | Phần đã làm trong GradStudio | Tên trong `git log` |
| --- | --- | --- | --- |
| Trần Lê Xuân Tân | 24120136 | PA#2 màn Lịch chụp; PA#3 G7–G9; PA#4 thanh toán VNPay, việc nhân viên, ảnh (#35); PA#5 gate và CI | NeuS, tlxTan |
| Lê Thái Vinh | 24120157 | PA#2 màn Dịch vụ; PA#3 nền chung, G1–G3, chat khách; PA#4 nền server, đăng nhập, catalogue, S1–S3 (#33, #36); file quy tắc | LE THAI VINH |
| Nguyễn Đặng Khôi Nguyên | 24120394 | PA#2 màn Admin; PA#3 G4, G5, G10, G11; PA#4 chat, lịch, booking, Superadmin, email nhắc (#34) | ImSoul0511 |

Bốn commit merge ngày 02/12/2026 (`ecfe215`, `fa2fee8`, `be64f48`, `1b6f907`) mang tên Codex: trợ lý ghép nhánh PA#3.

## 2. The gates

CI ở [.github/workflows/ci.yml](.github/workflows/ci.yml) chạy cả ba gate ở mỗi lần push lên mọi nhánh, mỗi gate một job, đúng lệnh trong bảng. Từ 25/12, nhánh `main` chỉ nhận PR có đủ ba job xanh và không nhận force push; tài khoản quản trị repo (Tân) vẫn có thể bỏ qua.

| Gate | Kiểm gì | Công cụ | Lệnh | Chạy ở đâu | Commit thêm vào | Đã từng đỏ |
| --- | --- | --- | --- | --- | --- | --- |
| Định dạng | Code trong `server/`, `client/`, `mock/` đúng một kiểu | Prettier | `npm run format:check` | Máy cá nhân, CI | `f721638` | [Run 2](https://github.com/TLXT/gradstudio/actions/runs/51576038230), 206 file; xanh từ `39ede09` ([run 3](https://github.com/TLXT/gradstudio/actions/runs/51576695262)) |
| Lint | Biến thừa, sai quy tắc React hook, `eslint-disable` không che gì | ESLint | `npm run lint` | Máy cá nhân, CI | `b75840f` | [Run 4](https://github.com/TLXT/gradstudio/actions/runs/51576825275), 21 lỗi; xanh từ `f73f801` |
| Test | API, luật R1–R9, bảo mật S1–S5 (server); API client, phiên đăng nhập và câu nhắn soạn sẵn (client) | `node:test`, PostgreSQL 17 trong CI | `npm test` | Máy cá nhân, CI | Client `590a36d` (PA#3), server `226ebba` (PA#4), lệnh chung `1b6945b` | Commit `0531f93`: 5 test VNPay đỏ; xanh từ `287dd8c`. Trong CI: [run 16](https://github.com/TLXT/gradstudio/actions/runs/51718916383) và [run 18](https://github.com/TLXT/gradstudio/actions/runs/51719074239), mỗi run một test; xanh từ `1c1dcfb` và `5e45875` |

**CI có từ ngày 24/12/2026.** Ở PA#2–PA#4 nhóm chỉ chạy kiểm tra trên máy cá nhân, nên trang Actions không có run nào của các mốc đó. Ảnh trang Actions: [checks/ci-runs.png](checks/ci-runs.png), chụp 25/12, có bốn lần đỏ rồi xanh ngay sau khi sửa: run 2–3, 4–5, 16–17 và 18–19. Run 8–13 thuộc bản lịch sử viết lại đã bỏ (`AI-LOG.md`, ngày 25/12). Repo không có pre-commit hook.

### Những gì gate không kiểm

- Prettier bỏ qua Markdown, `docs/` và `checks/`: `AI-LOG.md`, `brief.md` và bằng chứng đã nộp phải giữ nguyên từng chữ. Bản tĩnh PA#2 (`index.html`, `css/`, `js/`...) và `client/dist/` cũng được bỏ qua; danh sách ở [.prettierignore](.prettierignore).
- ESLint bỏ qua cùng các thư mục đó. Không rule nào trong bộ khuyến nghị bị tắt.
- Test không gọi VNPay thật và không mở trình duyệt.

### Những lần gate đã bị nới

| Commit | Đổi gì | Lý do |
| --- | --- | --- |
| `a624278` | Test S2 chấp nhận chuỗi kết nối tới máy local, có tên người dùng và **không có** mật khẩu | Chuỗi đó không chứa secret. Chuỗi có mật khẩu vẫn làm test đỏ |
| `f1e333f` | Máy không cài `git` thì hai test S2 bỏ phần quét file được theo dõi và lịch sử | Máy chấm PA#4 không có `git`. CI có `git` và lấy đủ lịch sử nên vẫn quét |
| `f1e333f` | Test được chạy trên database rỗng có tên bất kỳ, không chỉ tên kết thúc bằng `_test` | Database của máy chấm có tên khác. Database cloud hoặc đã có dữ liệu vẫn bị từ chối |
| `0531f93` | Ba assertion không còn đòi `vnp_TxnRef` bằng mã phiên | Contract đổi trước ở `940c18d`: mã giao dịch phải khác nhau sau mỗi lần seed |

Ba commit khác sửa dữ liệu dựng sẵn bị sai của test và giữ nguyên kỳ vọng nghiệp vụ, nên không phải nới gate:

- `b9b8b3d`: test R4 dùng `GS-1024` làm ca cọc thành công và `GS-1030` làm ca trùng lịch.
- `62a0450`: test R7 đặt giờ nhắc bằng Superadmin, đúng quyền của `/api/settings`.
- `7315745`: test R7 dùng bảng `jobs` và `reminders` của module #35, xóa dữ liệu seed liên quan trước khi dựng ca.

Giải trình đầy đủ nằm trong `AI-LOG.md`, mục 23/12/2026 "Giải trình test R4 và R7".

## 3. How to run them

Cần Node 22.13 trở lên, Git và PostgreSQL 17. Chạy từ thư mục gốc của repo.

**Cài đặt, một lần:**

```sh
npm ci
npm --prefix server ci --ignore-scripts
npm --prefix client ci
createdb -U postgres gradstudio_test
cp server/.env.example server/.env
```

Trong `server/.env`, các gate chỉ cần sửa hai biến:

- `DATABASE_URL`: tài khoản PostgreSQL của máy bạn và database `gradstudio_test` vừa tạo.
- `JWT_SECRET`: một chuỗi bất kỳ, không rỗng.

Các biến còn lại (VNPay, SMTP, `PORT`...) giữ như file mẫu; test không gọi dịch vụ ngoài.

> `npm test` xóa toàn bộ dữ liệu trong `DATABASE_URL`. Chỉ dùng database dành riêng cho test.

**Chạy gate:**

```sh
npm run format:check
npm run lint
npm test
```

Kết quả trên commit nộp nằm ở `checks/gates-final.txt`. Trang Actions: <https://github.com/TLXT/gradstudio/actions>

## 4. Rules file timeline

_Chưa viết (Vinh)._

## 5. Self-review

_Chưa viết (Nguyên tổng hợp, mỗi người góp ít nhất một sự cố)._

## 6. Human gates

| Thao tác | Ai quyết định và thực hiện | Bằng chứng |
| --- | --- | --- |
| Chạy `npm test` hoặc `npm run seed`, có thể xóa dữ liệu | Người chạy kiểm tra `DATABASE_URL` và chọn database local `_test` trước khi chạy. Vinh đã kiểm seed trên database tạm. Nguyên dùng PostgreSQL tạm cho test phần booking và SMTP. | [Cảnh báo trong BACKEND](BACKEND.md#how-to-run-it), [seed đưa database về trạng thái gốc](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2131), [kiểm worker R9](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L1948). |
| Đưa thay đổi lên `main` | Người sở hữu PR quyết định merge. Với PR của Tân, trợ lý chạy lệnh merge khi Tân yêu cầu. Riêng #58 và #59, Tân yêu cầu Vinh và Nguyên đồng ý và CI xanh trước khi merge. Phạm vi Tân giao cho trợ lý chỉ gồm PR của Tân. | [AI-LOG, lượt kiểm và merge ngày 25/12](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2301), [nhật ký merge #58 và #59](https://github.com/TLXT/gradstudio/pull/61/files), [ghi nhận bảo vệ `main`](https://github.com/TLXT/gradstudio/commit/1f40f60). |
| Gửi email nhắc qua SMTP đến người nhận thật | Người vận hành kiểm tra cấu hình SMTP và danh sách người nhận trước khi chạy `npm run reminders`. Nguyên phụ trách chức năng gửi nhắc lịch. Nhóm mới thử gửi qua SMTP cục bộ với database tạm và chưa gửi email đến người nhận thật. | [Cách chạy reminders](BACKEND.md#payments-and-reminders), [AI-LOG R9](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L1948). |
| Xác nhận giao dịch trên VNPay | Tân quyết định phạm vi thử, cung cấp cấu hình và cho phép trợ lý thao tác bằng thẻ thử. Nhóm đã thử cả khoản cọc và khoản còn lại 70% trên VNPay sandbox. | [Lượt thử cọc 21/12](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L1694), [lượt thử 70% ngày 23/12](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2212). |

**Quyết định con người giữ lại:** Ngày 23/12, Vinh tự commit bản sửa seed. Vì `npm run seed` xóa dữ liệu, Vinh muốn tự kiểm test đỏ và bản sửa trước khi chấp nhận thay đổi. [AI-LOG, mục Rejected của lượt sửa seed](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2137), [xác nhận của Vinh ở PR #66](https://github.com/TLXT/gradstudio/pull/66#issuecomment-8122076427).

### Rà secret ngày 27/12/2026 (#50)

- Dùng `git rev-list --objects --all` và `git cat-file --batch` rà **269 commit** từ các ref local, gồm **1.840 blob văn bản** và byte thô của **473 blob nhị phân**. Rà thêm thông điệp commit và thay đổi `HARNESS.md` ở `ee48648`, đầu nhánh công khai chưa có trong local tại thời điểm kiểm. Cha của commit này đã nằm trong phạm vi rà local.
- Tìm URL PostgreSQL/SMTP có mật khẩu, các phép gán biến secret và mẫu token. Đối chiếu mật khẩu DB đang cấu hình chỉ trong bộ nhớ. Không phát hiện thông tin xác thực thật của VNPay, SMTP hoặc Supabase theo phạm vi trên. Các kết quả cần đối chiếu thuộc fixture, giá trị CI hoặc placeholder. Lượt rà không phát sinh đổi khóa. Quét byte thô không nhận dạng chữ trong ảnh hoặc nội dung mã hóa.
- [`server/.env.example`](server/.env.example) có đủ 16 biến mà [`config/env.js`](server/src/config/env.js) đọc. URL PostgreSQL dùng loopback với user/password mẫu, thông tin SMTP để trống, JWT và mã/khóa VNPay dùng placeholder. Các đường dẫn `server/.env`, `marking.env` và `server/marking.env` đều được Git ignore.
- Chạy riêng `node --test server/test/s2-secrets.test.js` từ root với Node 22 và Git, đạt **6/6**. Hai ca kiểm file theo dõi và lịch sử Git đều chạy. Lệnh này kiểm source, cấu hình mẫu và lịch sử mà không nạp `server/.env` hoặc kết nối database.

## 7. What we would change

Ở dự án sau, gate đầu tiên nhóm dựng là CI chạy formatter và linter, ngay từ commit có code đầu tiên. Ở GradStudio hai gate này chỉ có từ 24/12, nên lần chạy đầu báo 206 file sai định dạng và 21 lỗi lint. Commit format vì thế chạm gần hết code, và từ đó `git blame` khó đọc hơn. Một trong 21 lỗi là dòng `eslint-disable` trợ lý viết ở `54b9b8b`, khi repo còn chưa có ESLint; nó nằm đó tám ngày mà không gate nào thấy. Test được viết từ sớm nhưng chỉ chạy trên máy từng người: đến ngày nộp PA#4 nhóm mới biết `npm test` hỏng khi database không ở `localhost` (`f1e333f`). Một CI có từ đầu sẽ chạy test trên một máy không phải của ai trong nhóm ngay từ tuần đầu.
