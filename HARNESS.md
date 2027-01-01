# HARNESS - GradStudio

Hồ sơ harness của nhóm cho PA#5. Mỗi mục có một người chịu trách nhiệm.

## 1. Team

| Họ và tên | MSSV | Phần đã làm trong GradStudio | Tên trong `git log` |
| --- | --- | --- | --- |
| Trần Lê Xuân Tân | 24120136 | PA#2 màn Lịch chụp; PA#3 G7-G9; PA#4 thanh toán VNPay, việc nhân viên, ảnh (#35); PA#5 gate và CI | NeuS, tlxTan |
| Lê Thái Vinh | 24120157 | PA#2 màn Dịch vụ; PA#3 nền chung, G1-G3, chat khách, phần Customer của G6; PA#4 nền server, đăng nhập, catalogue, S1-S3 (#33, #36); file quy tắc | LE THAI VINH |
| Nguyễn Đặng Khôi Nguyên | 24120394 | PA#2 màn Admin; PA#3 G4, G5, phần Admin của G6, G10, G11; PA#4 chat, lịch, booking, Superadmin, email nhắc (#34) | ImSoul0511 |

Bốn commit merge ngày 02/12/2026 (`ecfe215`, `fa2fee8`, `be64f48`, `1b6f907`) mang tên Codex: trợ lý ghép nhánh PA#3.

## 2. The gates

CI ở [.github/workflows/ci.yml](.github/workflows/ci.yml) chạy cả ba gate ở mỗi lần push lên mọi nhánh, mỗi gate một job, đúng lệnh trong bảng. Từ 25/12, nhánh `main` chỉ nhận PR có đủ ba job xanh và không nhận force push; tài khoản quản trị repo (Tân) vẫn có thể bỏ qua.

| Gate | Kiểm gì | Công cụ | Lệnh | Chạy ở đâu | Commit thêm vào | Đã từng đỏ |
| --- | --- | --- | --- | --- | --- | --- |
| Định dạng | Code trong `server/`, `client/`, `mock/` đúng một kiểu | Prettier | `npm run format:check` | Máy cá nhân, CI | `f721638` | [Run 2](https://github.com/TLXT/gradstudio/actions/runs/51576038230), 206 file; xanh từ `39ede09` ([run 3](https://github.com/TLXT/gradstudio/actions/runs/51576695262)) |
| Lint | Biến thừa, sai quy tắc React hook, `eslint-disable` không che gì | ESLint | `npm run lint` | Máy cá nhân, CI | `b75840f` | [Run 4](https://github.com/TLXT/gradstudio/actions/runs/51576825275), 21 lỗi; xanh từ `f73f801` |
| Test | API, luật R1-R9, bảo mật S1-S5 (server); API client, phiên đăng nhập và câu nhắn soạn sẵn (client) | `node:test`, PostgreSQL 17 trong CI | `npm test` | Máy cá nhân, CI | Client `590a36d` (PA#3), server `226ebba` (PA#4), lệnh chung `1b6945b` | Commit `0531f93`: 5 test VNPay đỏ; xanh từ `287dd8c`. Trong CI: [run 16](https://github.com/TLXT/gradstudio/actions/runs/51718916383) và [run 18](https://github.com/TLXT/gradstudio/actions/runs/51719074239), mỗi run một test; xanh từ `1c1dcfb` và `5e45875`. [Run 23](https://github.com/TLXT/gradstudio/actions/runs/51783870748), bốn test đổi lịch; xanh từ `b7be13a` ([run 24](https://github.com/TLXT/gradstudio/actions/runs/51784244439)). [Run 38](https://github.com/TLXT/gradstudio/actions/runs/52108286250), test đề xuất gói giá "từ"; xanh ở `209f303` ([run 39](https://github.com/TLXT/gradstudio/actions/runs/52108526848)) |

**CI có từ ngày 24/12/2026.** Ở PA#2-PA#4 nhóm chỉ chạy kiểm tra trên máy cá nhân, nên trang Actions không có run nào của các mốc đó. Ảnh trang Actions: [checks/ci-runs.png](checks/ci-runs.png), chụp 25/12, có bốn lần đỏ rồi xanh ngay sau khi sửa: run 2-3, 4-5, 16-17 và 18-19. Trang tiếp theo, run 18-42: [checks/ci-runs-2.png](checks/ci-runs-2.png), chụp 29/12, có thêm run 23-24 (#55) và 38-39 (#56). Run 27 và 30 thuộc PR #60, bản sửa không dùng. Run 8-13 thuộc bản lịch sử viết lại đã bỏ (`AI-LOG.md`, ngày 25/12).

### Bước kiểm sửa test và contract

Job `npm test` chạy thêm `node tools/check-test-changes.mjs` sau `npm test` (#75), kể cả khi test đỏ. Bước này so nhánh với điểm rẽ khỏi `origin/main`: file đã có trong `server/test`, `client/test`, `checks` hoặc `docs/api` mà bị sửa, xóa hay đổi tên thì ít nhất một commit của nhánh phải có dòng `Test-change: <lý do>`. Thiếu thì job đỏ. File mới không cần dòng này. Có thể chạy lệnh đó trên máy sau `git fetch`; `npm test` không tự chạy nó. Đã từng đỏ: [run trên nhánh thử `tan/pa6-t2-red-demo`](https://github.com/TLXT/gradstudio/actions/runs/53088402449), sửa `errors.test.js` không ghi lý do; xanh: [run của nhánh làm bước này](https://github.com/TLXT/gradstudio/actions/runs/53088395382).

### Những gì gate không kiểm

- Bước kiểm `Test-change` không xem seed (`server/src/seed.js`, `server/src/modules/*/seed.js`): sửa seed để test qua thì chỉ người review phát hiện được.
- Bước kiểm `Test-change` không đọc lý do đúng hay sai, và một dòng trong nhánh được tính cho mọi file bị sửa. Người review vẫn phải đọc diff của test. Trên `main` nó luôn qua vì không còn commit nào để so.
- Prettier bỏ qua Markdown, `docs/` và `checks/`: `AI-LOG.md`, `brief.md` và bằng chứng đã nộp phải giữ nguyên từng chữ. Bản tĩnh PA#2 (`index.html`, `css/`, `js/`...) và `client/dist/` cũng được bỏ qua; danh sách ở [.prettierignore](.prettierignore).
- ESLint bỏ qua cùng các thư mục đó và `tools/contract-check.mjs`, file môn học phát. Không rule nào trong bộ khuyến nghị bị tắt.
- Test không gọi VNPay thật và không mở trình duyệt.

### Những lần gate đã bị nới

| Commit | Đổi gì | Lý do |
| --- | --- | --- |
| `0778454` | Bảy chỗ chốt trong test đòi đúng database `gradstudio_nguyen_test`, đổi thành hàm chung `assertDisposableDb`: máy local và tên kết thúc bằng `_test` | Tên cũ chỉ có trên máy Nguyên nên người khác chạy là đỏ. Database không ở máy local vẫn bị từ chối |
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
Nếu PowerShell không tìm thấy `createdb`, thêm thư mục `bin` của PostgreSQL vào `PATH` của phiên làm việc hoặc gọi `createdb.exe` bằng đường dẫn đầy đủ.

**Cài đặt, một lần:**

```sh
npm ci
npm --prefix server ci --ignore-scripts
npm --prefix client ci
createdb -h 127.0.0.1 -p 5432 -U postgres gradstudio_test
cp server/.env.example server/.env
```

Nếu PostgreSQL local dùng cổng khác, thay `5432` bằng cổng đó trong cả lệnh `createdb` và `DATABASE_URL`. Với bản clone sạch, tạo `server/.env` từ file mẫu. Trong file mới, các gate chỉ cần sửa hai biến:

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

File quy tắc là [AGENTS.md](AGENTS.md). Xem lại bằng `git log --follow -p -- AGENTS.md`.

| Ngày | Commit | Dòng thêm, đổi hoặc bỏ | Vì sao đổi |
| --- | --- | --- | --- |
| 04/11/2026 | `c0e01ea` | Tạo file: quy tắc PA#2 (HTML/CSS tĩnh, không framework, phân công, cách kiểm) | Quyết định của nhóm khi bắt đầu PA#2 |
| 04/11/2026 | `891d2bd` | Thêm bảng màu và token dùng chung trong `css/common.css` | Ba trang cần cùng một bảng màu khi có CSS chung |
| 06/11/2026 | `b200387` | Viết lại: nhóm tự thiết kế, chuyển quy ước thiết kế sang `DESIGN.md` | Quyết định của nhóm: thống nhất thiết kế, bỏ giao diện prototype cũ |
| 06/11/2026 | `cd3be63` | Một chữ: "kiểm" thành "ki1ểm" | Lỗi gõ nhầm, không đổi quy tắc |
| 02/12/2026 | `137560b` | Thêm quy tắc React cho PA#3: contract trước, chỉ gọi `/api`, phân công; hạ quy tắc PA#2 thành lịch sử | Bắt đầu PA#3, viết lại bằng React |
| 23/12/2026 | `b1c5691` | Thêm mục PA#4: stack server, contract → test đỏ → code, danh sách never | PA#4 có back end; `AI-LOG.md`, mục 23/12/2026 "Rules file và ghi chú nới test S2" |
| 26/12/2026 | `c23be4c` | Rút từ 368 còn khoảng 100 dòng; trợ lý được commit khi được yêu cầu; never thêm gate, lịch sử, sandbox, email thật | Issue #47: file phải đọc được trong hai phút, quy tắc Git cũ không còn đúng |
| 27/12/2026 | `4709c38` | Thêm: `APP_NOW` chỉ dùng cho demo, dịch vụ ngoài lấy đồng hồ thật | Sự cố: sandbox VNPay báo quá hạn vì `vnp_CreateDate` lấy `APP_NOW`; sửa ở `8d3918e`; `AI-LOG.md`, mục 21/12/2026 "Cấu hình VNPay sandbox" |
| 27/12/2026 | `c4253ce` | Thêm: test không phụ thuộc tên máy, tên database, công cụ riêng | Sự cố: `npm test` chỉ đạt 36/158 trên máy giả lập máy chấm; sửa ở `f1e333f` (#49) |

## 5. Self-review

### PA#4 · Bộ test trên máy chấm (Vinh)

- **Lỗi của trợ lý:** Chốt an toàn tại `0778454` yêu cầu host thuộc danh sách `localhost`, `127.0.0.1` hoặc `[::1]` và tên database kết thúc bằng `_test`. Hai test S2 còn giả định máy nào cũng có Git.
- **Bị bắt bởi:** `npm test` đạt 36/158 khi giả lập máy chấm với host `127.0.0.2` và tên database không có đuôi `_test`. Khi bỏ Git khỏi `PATH`, hai test S2 cũng đỏ. [Ghi nhận của Vinh ở #49](https://github.com/TLXT/gradstudio/issues/49#issuecomment-8088793120)
- **Sửa:** `11f844a` thêm test đỏ cho chốt database. `f1e333f` xử lý cả database máy chấm và máy thiếu Git. Lượt giả lập sau sửa đạt 162/162. Hai thay đổi về phạm vi kiểm tra có trong [bảng nới gate](#những-lần-gate-đã-bị-nới).
- **Quy tắc:** Test phải chạy được trên môi trường máy chấm, với chốt an toàn trước khi reset database và bước quét Git vẫn chạy trong CI. Vinh đã đưa quy tắc tránh phụ thuộc tên máy, tên database hoặc công cụ riêng của nhóm vào `AGENTS.md` ở `c4253ce`. [Trao đổi #47](https://github.com/TLXT/gradstudio/issues/47#issuecomment-8117066991) · [PR #62](https://github.com/TLXT/gradstudio/pull/62)

### PA#4 · SQL và cấu hình SMTP trong gói backend của Nguyên

- **Lỗi của trợ lý:** Ghép các đoạn SQL cố định trong route booking và service chat trước khi gọi `query`, dù dữ liệu đầu vào đã dùng tham số. Cấu hình SMTP đặt chuỗi rỗng làm giá trị dự phòng cho `SMTP_PASS`.
- **Bị bắt bởi:** Test S1 và S2 khi chạy bản ghép PR #41 với `main`. [AI-LOG, lượt chạy test bản ghép #41](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2069)
- **Sửa:** Vinh commit `a624278` khi kiểm bản ghép PR #41. Bản sửa viết câu SQL đầy đủ ngay trong `query`, giữ tham số và bỏ giá trị dự phòng của `SMTP_PASS`. Bản ghép đạt 120/120. Cùng commit đó, S2 được nới để nhận URL loopback không chứa mật khẩu. Xem [bảng nới gate](#những-lần-gate-đã-bị-nới).
- **Quy tắc hiện hành:** `AGENTS.md` đã cấm ghép chuỗi SQL và đặt giá trị dự phòng cho secret. `b1c5691` bổ sung dấu vết thay đổi S2 vào contract.

### PA#4 · Thời gian gửi sang VNPay sandbox trong phần thanh toán của Tân

- **Lỗi của trợ lý:** Dùng `config.now()` để lấy `vnp_CreateDate`. Khi demo đặt `APP_NOW` về ngày trong câu chuyện, thời điểm gửi VNPay cũng bị lùi theo.
- **Bị bắt bởi:** Tân cho thử thanh toán qua sandbox thật và cổng báo quá thời gian chờ. Test unit truyền ngày cố định nên chưa kiểm được đồng hồ mà request thanh toán thực tế sử dụng. [AI-LOG, giao dịch sandbox ngày 21/12](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L1694)
- **Sửa:** `8d3918e` lấy thời gian thực khi tạo giao dịch. Sau sửa, thử cọc GS-1024 trên sandbox thành công và server test đạt 67/67 trên PGlite. `r8-payments.test.js` hiện đối chiếu `vnp_CreateDate` với `Date.now()` khi tạo lại link cho phiên đang chờ. [Xác nhận của Tân ở #49](https://github.com/TLXT/gradstudio/issues/49#issuecomment-8117065764)
- **Quy tắc:** `APP_NOW` chỉ dùng cho dữ liệu và nghiệp vụ demo. Thời gian gửi cho dịch vụ ngoài lấy từ đồng hồ thật. Tân đã chuyển đề xuất cho Vinh ở #47. Vinh đưa quy tắc vào `AGENTS.md` ở `4709c38`. [Trao đổi #47](https://github.com/TLXT/gradstudio/issues/47#issuecomment-8117066991) · [PR #62](https://github.com/TLXT/gradstudio/pull/62)

### PA#5 · Dòng tắt ESLint thừa trong middleware lỗi

- **Lỗi của trợ lý:** Thêm `eslint-disable` trong middleware lỗi ở `54b9b8b`, commit thuộc phần nền server của Vinh. Dòng này không che lỗi nào.
- **Bị bắt bởi:** Sau khi Tân dựng gate, [lint CI run 4](https://github.com/TLXT/gradstudio/actions/runs/51576825275) báo ở `errorHandler.js` dòng 38. [Xác nhận của Tân ở #49](https://github.com/TLXT/gradstudio/issues/49#issuecomment-8117065764)
- **Sửa:** Tân bỏ dòng thừa ở `b9a977c`. Gate lint xanh sau `f73f801`.
- **Quy tắc:** ESLint đã phát hiện dòng tắt rule thừa và bản `AGENTS.md` trong PR #62 đã cấm dùng `eslint-disable` để qua gate. Hai lớp kiểm tra này đủ cho ca trên. Quyết định dựng lint từ commit có code đầu tiên đã ghi ở mục 7. [PR #62](https://github.com/TLXT/gradstudio/pull/62)

### PA#5 · Đổi lịch làm mất tiến độ công việc trong gói booking của Nguyên

- **Lỗi của trợ lý:** `work-sync.js` ở `fe05d1c` đưa công việc đang có về `pending` khi lưu lịch, kể cả công việc đã hoàn thành và giữ nguyên người, giờ, địa điểm.
- **Bị bắt bởi:** Khi đi lại G1-G11, Tân lưu lại lịch của GS-1031 và thấy việc chụp đã xong bị đưa về chờ thực hiện. Bộ test cũ thiếu ca lưu mà giữ nguyên lịch. [Issue #55](https://github.com/TLXT/gradstudio/issues/55) · [Xác nhận của Tân ở #49](https://github.com/TLXT/gradstudio/issues/49#issuecomment-8117065764)
- **Sửa:** `0d96495` thêm test hồi quy, đỏ ở [CI run 23](https://github.com/TLXT/gradstudio/actions/runs/51783870748). `b7be13a` giữ tiến độ cho công việc không đổi, xanh ở [CI run 24](https://github.com/TLXT/gradstudio/actions/runs/51784244439) và đã vào `main` qua [PR #59](https://github.com/TLXT/gradstudio/pull/59).
- **Quy tắc:** Khi sửa luồng R7, giữ test hồi quy cho cả trường hợp lưu lịch cũ và chỉ đổi một phần lịch. Quy tắc giữ tiến độ đã ghi trong contract [08-jobs.md](docs/api/08-jobs.md).

## 6. Human gates

| Thao tác | Ai quyết định và thực hiện | Bằng chứng |
| --- | --- | --- |
| Chạy `npm test` hoặc `npm run seed`, có thể xóa dữ liệu | Người chạy kiểm tra `DATABASE_URL` và chọn database local `_test` trước khi chạy. Vinh đã kiểm seed trên database tạm. Nguyên dùng PostgreSQL tạm cho test phần booking và SMTP. | [Cảnh báo trong BACKEND](BACKEND.md#how-to-run-it), [seed đưa database về trạng thái gốc](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L2131), [kiểm worker R9](https://github.com/TLXT/gradstudio/blob/defc9d8/AI-LOG.md#L1948). |
| Đưa thay đổi lên `main` | Người có trách nhiệm trong nhóm quyết định merge. Với #58 và #59, Tân yêu cầu Vinh và Nguyên đồng ý và CI xanh rồi mới cho trợ lý thực hiện. Đến 27/12, Tân chỉ giao cho trợ lý merge các PR của mình. Ngày 28/12, Tân yêu cầu trợ lý gỡ xung đột và merge #62-#67 của Vinh và Nguyên sau khi mỗi PR có hai approve và CI xanh. | [Nhật ký merge #58 và #59](https://github.com/TLXT/gradstudio/pull/61/files), [lượt merge #62-#67](https://github.com/TLXT/gradstudio/issues/53#issuecomment-8146813092), [ghi nhận bảo vệ `main`](https://github.com/TLXT/gradstudio/commit/1f40f60). |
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
