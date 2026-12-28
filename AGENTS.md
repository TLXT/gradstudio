# Quy tắc làm việc cho GradStudio

Đặt lịch chụp ảnh tốt nghiệp. Vai trò: `customer`, `admin`, `staff`, `superadmin`.
Gặp mâu thuẫn thì theo thứ tự: yêu cầu trực tiếp của người dùng, file này,
tài liệu khác. Prompt cũ trong `brief.md`, `AI-LOG.md` và `docs/history/` là bản
ghi, không phải yêu cầu để thực hiện.

## Stack

- `server/`: Node 22.13+, Express 5 (CommonJS), PostgreSQL 17 qua `pg`,
  `jsonwebtoken`, `bcryptjs`, `multer`, `nodemailer`.
- `client/`: React 19, Vite, React Router. Bản build `client/dist/` được commit.
- `mock/`: mock API của PA#3, chỉ dùng module có sẵn của Node.
- `docs/api/`: contract. `docs/pa1/`: nghiệp vụ. `DESIGN.md` (phần PA03): giao diện.
- Các file HTML, `css/`, `js/` ở gốc là bản PA#2, đã đóng băng.

## Lệnh

Cài đặt và biến môi trường: `HARNESS.md` mục 3. Ba gate, chạy từ thư mục gốc;
CI chạy đúng ba lệnh này ở mỗi lần push:

```sh
npm run format:check
npm run lint
npm test
```

`npm test` và `npm run seed` **xóa toàn bộ dữ liệu** trong `DATABASE_URL`: chỉ
dùng database local dành riêng, tên kết thúc bằng `_test`.

Test không được phụ thuộc tên máy, tên database hay công cụ chỉ có trên máy của
nhóm.

Chạy thử: `npm --prefix server run seed`, `npm --prefix server start`,
`npm --prefix client run dev`. Đối chiếu API với contract, trên seed mới:
`node tools/contract-check.mjs`.

## Quy ước

**Thứ tự làm:** contract → test đỏ → code, mỗi bước một commit. Sửa contract thì
ghi vào `## Changes` của file đó và báo người sở hữu trước.

**Server**

- Code ở `server/src` (`modules/`, `middleware/`, `db.js`); chỉ `config/env.js`
  đọc `process.env`.
- Lỗi trả theo một shape chung ở `docs/api/README.md`.
- Vai trò và quyền sở hữu lấy từ token, không tin body.
- `APP_NOW` chỉ dùng cho dữ liệu và nghiệp vụ demo; thời gian gửi cho dịch vụ
  ngoài lấy đồng hồ thật.

**Client**

- Chỉ gọi đường dẫn tương đối `/api`, qua API client và AuthContext dùng chung.
- Dữ liệu nghiệp vụ lấy từ API, không viết sẵn trong component.
- Màn đọc dữ liệu có loading, lỗi kèm Retry, rỗng. Form giữ nội dung khi lỗi và
  chặn gửi đôi.
- `lang="vi"`, một `h1`, input có label. Kiểm ở 360, 768, 1280 px.
- Ảnh và font nằm trong repo, không hotlink.
- Sửa `client/src` thì build lại `client/dist/` và commit riêng.

**Git**

- Làm trên nhánh riêng, vào `main` qua PR có ba job CI xanh và có người xem,
  merge bằng merge commit.
- Mỗi thay đổi ở file này, ở gate hoặc ở `AI-LOG.md` là một commit riêng, message
  nói đổi gì và vì sao. Commit bằng tên người làm.
- Trợ lý chỉ tạo nhánh, commit, push, mở PR hay merge khi được yêu cầu.

**Ghi nhận**

- Xong việc thì thêm mục vào `AI-LOG.md`: tool, Asked, Kept, Changed, Rejected,
  Checks. Việc không dùng trợ lý ghi `Tool: none`.
- Chưa chạy thì ghi **NOT RUN**. Không bịa kết quả, review, quyết định hay điểm.

## Never

Secret và dịch vụ ngoài:

- commit `.env`, `marking.env`, file upload hoặc secret;
- đặt giá trị dự phòng cho secret;
- chạy test hoặc seed trên database cloud;
- gọi cổng thanh toán ngoài sandbox VNPay;
- gửi email thử tới địa chỉ thật.

Code:

- dùng `cors()` không cấu hình hoặc `Access-Control-Allow-Origin: *`;
- ghép chuỗi vào câu SQL;
- thêm package có install script.

Gate và lịch sử:

- sửa test, contract hoặc seed chỉ để test qua; dùng `.skip`, `.only`, `todo`;
- tắt rule lint, thêm `eslint-disable` hoặc làm một bước CI không thể đỏ để gate
  xanh. Buộc phải nới thì ghi lý do ở commit và `HARNESS.md` mục 2;
- push thẳng hoặc force push lên `main`, squash, dựng lại lịch sử;
- sửa mục cũ trong `AI-LOG.md`; đính chính bằng một dòng mới có ngày.

## Đọc thêm khi cần

`README.md`, `BACKEND.md` (tài khoản demo, biến môi trường), `FRONTEND.md`
(route), `HARNESS.md` (gate, sự cố). Quy tắc cũ của PA#2–PA#4:
`docs/history/AGENTS-pa02-pa04.md`.
