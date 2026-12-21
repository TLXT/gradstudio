# PA4 · #35 · Các quyết định trợ lý AI tự đưa ra

Ghi ngày 21/12/2026 theo yêu cầu của Tân. Trợ lý là Claude Code; Tân giao việc và cho phép tự quyết
những chỗ chưa ai chốt. Mỗi dòng ghi rõ quyết định nào trợ lý tự đưa ra và quyết định nào làm theo
yêu cầu của Tân. Chưa có thành viên nào khác duyệt các quyết định này.
Muốn đổi mục nào thì sửa code ở chỗ được nêu, rồi cập nhật lại file này.

Các quyết định về phần giao với #34 (hàm dùng chung, bảng `bookings`, seed) nằm riêng ở
[`pa4-t-decisions.md`](pa4-t-decisions.md). Trợ lý soạn file đó theo lời Tân: "mấy cái mà nguyên chưa
quyết thì bạn quyết luôn". Nguyên chưa xác nhận.

## 1. Cổng thanh toán (R8)

| Quyết định | Lý do | Ở đâu |
| --- | --- | --- |
| Dùng VNPay sandbox, API 2.1.0. | Cổng sandbox của Việt Nam, có thẻ test công khai. | `docs/plans/pa4-t-gateway.md` |
| Không dùng IPN/webhook. Kết quả chỉ được chấp nhận khi chữ ký HMAC-SHA512 khớp và mã phiên, số tiền, mã merchant đều đúng với database. | Máy chạy local không nhận được webhook từ internet. | `server/src/modules/payments/vnpay.js` |
| VNPay trả trình duyệt về `VNP_RETURN_URL/{paymentId}`. Trang kết quả gửi nguyên các tham số `vnp_*` lên `POST /api/payments/{id}/gateway-result`, chỉ gửi một lần. | Mỗi phiên có trang kết quả riêng, server tự kiểm lại. | `client/src/features/payments/routes.jsx` |
| Client chỉ chuyển hướng tới host `https`: `sandbox.vnpaytest.vn` và `sandbox.vnpayment.vn`. | Tránh bị chuyển hướng tới host lạ. | `client/src/features/payments/api.js` |
| `VNP_URL` mặc định là `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`. | Đây là host trong email cấp tài khoản sandbox. Contract có dòng `## Changes` ngày 21/12. | `server/src/config/env.js`, `docs/api/06-payments.md` |
| `vnp_CreateDate` lấy giờ thật, không lấy `APP_NOW`. | VNPay báo "quá thời gian chờ" (mã 15) với ngày giả lập 23/10/2026. | `vnpay.js` |
| Thiếu `VNP_HASH_SECRET` thì giá trị là `undefined`, không có giá trị mặc định. `sign()` từ chối ký và API trả 503. | Rule S2 của nhóm. | `server/src/config/env.js` |
| Route cũ `/payments/test/:id` chuyển sang trang kết quả. | Giữ link cũ còn dùng được. | `payments/routes.jsx` |

## 2. Server

| Quyết định | Lý do | Ở đâu |
| --- | --- | --- |
| Thêm lớp `bookings` tạm (đánh dấu TẠM), gồm fixture GS-1024 và GS-1030 đến GS-1033, `checkClash`, các bước chuyển trạng thái, `GET /api/bookings` và `GET /api/bookings/{id}`. | #34 chưa có nhánh. Không có lớp này thì test và màn của #35 không chạy được. | `server/src/modules/bookings/` |
| Câu SQL viết thành chuỗi cố định. Chỗ nào cần `for update` hoặc `where` tùy trường hợp thì viết thành hai câu riêng. | Rule S1 của nhóm. Lỗi này lộ ra khi ghép thử với nhánh Vinh. | `bookings/service.js`, `bookings/routes.js`, `payments/routes.js` |
| Khi gỡ xung đột `server/src/routes.js` với nhánh `Vinh_issues`, giữ cả router `catalogue` và 5 router của M03. | Hai bên chỉ thêm dòng, không bên nào sửa dòng của bên kia. | Chỉ thử trên bản sao tạm, chưa áp vào nhánh |

## 3. Giao diện

| Quyết định | Lý do | Ở đâu |
| --- | --- | --- |
| ~~Màn lịch chụp dựng theo màn 3 của Figma~~ **Đã bỏ ngày 22/12.** Trả `AppointmentNotebookPage.jsx` và `customer-bookings/routes.jsx` về bản PA3 trên `main`, xóa `booking-board.css`. | Trợ lý hiểu "dựa vào figma để hoàn chỉnh UI" thành thay cả bố cục, nên màn không còn giống bản PA3 của Tân mà cũng không giống hẳn Figma. Ngày 22/12 Tân chọn giữ bản FE PA3 của mình. | `client/src/features/customer-bookings/` |
| Các màn G7–G9 giữ giao diện PA3; chỉ thay phần chức năng (VNPay, API server thật, ảnh có Bearer). | Theo lựa chọn của Tân ngày 22/12 và quy định giữ giao diện PA02/PA3 trong `AGENTS.md`. | `payments/`, `customer-gallery/`, `staff-jobs/` |
| Ảnh preview của seed dùng ảnh minh họa `client/public/demo/gs-1027-final.webp` (đúng ảnh mock PA3 dùng, nguồn ở `PROTOTYPE.md`) thay cho ô PNG một màu. | Để thư viện ảnh trông giống bản PA3. Thiếu file thì vẫn trả PNG. | `server/src/modules/gallery/routes.js` |
| Tiêu đề việc là "Trang điểm", "Chụp ảnh", "Chỉnh ảnh", không kèm mã booking. | Giống mock PA3; mã booking đã có ở dòng Booking của thẻ. | `jobs/work.js`, `jobs/seed.js`, `gallery/routes.js` |
| Cuộn phim ngày dựng lại: khung chọn đứng giữa, dải 21 ngày trượt; đà khi thả tối đa 3 ngày; ngày không có lịch hiện lịch gần nhất. | Tân nhờ làm thanh trượt ngày mượt, thật hơn (22/12). Mức 3 ngày do trợ lý chọn sau khi thử. | `customer-bookings/DateFilm.jsx`, `css/my-appointments.css` |
| Góc ảnh: bước thời gian cố định 1/120 s, lực ném trung bình 80 ms, khung chứa cao cố định. | Sửa ảnh lơ lửng và cú ném thất thường thấy khi thử (22/12). | `studio-photos/mountStudio.js` |
| Ảnh treo đung đưa (con lắc tắt dần), ảnh đang cầm nghiêng theo hướng kéo, ảnh rơi lả lướt; các hằng số vật lý do trợ lý chọn khi thử. Khung chờ hình thẻ thêm qua prop `skeleton` tùy chọn của `ReadState` (màn khác không đổi). | Tân yêu cầu làm nhóm 4 (22/12). | `studio-photos/`, `customer-bookings/g7-ui.jsx`, `customer-bookings/skeleton.css` |
| Dây phơi võng 14 đơn vị mỗi ảnh treo; va chạm dùng định lý trục tách; máy ảnh in tối đa 3 ảnh preview thật của booking đã cọc. | Theo đề xuất B6, B8, B9 (22/12). Con số do trợ lý chọn khi thử. | `studio-photos/mountStudio.js`, `studio-photos/useOwnFrames.js` |
| Chuyển trang dùng `viewTransition` của React Router; bắt riêng lỗi "Transition was skipped" mà React Router để lọt. Nhãn "Mới" trong thư viện nhớ bằng localStorage, chỉ là gợi ý hiển thị. | C4, C6 (22/12). Không đổi API hay trạng thái nghiệp vụ. | `customer-bookings/g7-ui.jsx`, `customer-gallery/selection-form.jsx` |
| Tên chuyển cảnh của vé truyền qua biến CSS `--vt`, khai báo `view-transition-name` trong `skeleton.css`. | Nu checker báo error với `view-transition-name` inline (22/12). | `customer-bookings/AppointmentNotebookPage.jsx`, `g7-ui.jsx`, `skeleton.css` |
| Chạy W3C bằng `vnu.jar` của W3C khi máy chủ W3C lỗi. | `validator.w3.org` 503, `validator.nu` 502 (22/12). | `checks/pa4/tan/pa4-t-checks-2026-12-21.md` |
| Mở lại phiên VNPay đang chờ thì ký link mới (cùng id phiên), thêm `vnp_ExpireDate` 15 phút. | VNPay báo quá hạn khi bấm lại vì link cũ được trả nguyên (22/12). | `server/src/modules/payments/routes.js`, `vnpay.js`, `server/test/r8-payments.test.js`, `vnpay.test.js` |
| Bốn trang sổ chung một ô lưới, trang không mở ẩn bằng `visibility` + `inert` thay cho `hidden`. | Chiều cao sổ đổi 100 px khi lật làm phần dưới giật (22/12). | `customer-bookings/Notebook.jsx`, `customer-bookings/journal.css` |
| Sổ chuẩn bị lật quanh gáy trái bằng Web Animations, bỏ `data-ap-turning` để hiệu ứng CSS cũ (của trang và của `motion.css` chung) không chạy. | Tân báo sổ "lật siêu kì" (22/12); lật về đang xoay quanh mép phải. | `customer-bookings/AppointmentNotebookPage.jsx`, `css/my-appointments.css` |
| Hộp xác nhận trước khi sang VNPay; trang kết quả có con dấu. Chữ trong hộp do trợ lý viết. | Khách biết số tiền và biết sắp rời trang trước khi đi. | `payments/payment-start.jsx`, `payments/routes.jsx` |
| Ảnh xem trước tải bằng `fetch` có Bearer token rồi hiện bằng blob URL. | Ảnh preview là tài nguyên riêng tư; thẻ `<img>` không gửi được header. | `client/src/features/studio-photos/useProtectedImage.js` |

## 4. Hồ sơ và bằng chứng

| Quyết định | Lý do | Ở đâu |
| --- | --- | --- |
| Lưu bằng chứng PA4 ở `checks/pa4/tan/`. | Nhóm chưa chốt thư mục cho PA4; làm theo mẫu `checks/pa3/<ten>/`. | `checks/pa4/tan/` |
| Kiểm W3C trên HTML đã render: lưu 7 màn ra file. Trong trang kết quả thanh toán, thay tham số link VNPay bằng `?redacted=1`. | `AGENTS.md` yêu cầu kiểm HTML đã render; link gốc chứa mã merchant thật và chữ ký. | `checks/pa4/tan/w3c-pages/` |
| Không vượt màn chống bot của W3C. Để Tân tự tải file lên. | Quy tắc an toàn của trợ lý. | `checks/pa4/tan/pa4-t-checks-2026-12-21.md` |
| Trong `brief.md`, thay prompt Tân dán mã bí mật VNPay bằng một ghi chú. | Không để mã bí mật trong file được commit. | `brief.md` |
| Không commit `client/dist`. Build lại từ `main` sau khi merge. | `AGENTS.md`: dist build từ source đã merge. | Chưa làm |
| Viết lại mô tả PR #40 bằng tiếng Anh. | **Tân yêu cầu sửa mô tả**; trợ lý chọn tiếng Anh cho giống mô tả cũ. | GitHub PR #40 |

## 5. Những việc trợ lý không tự làm

- Không bấm Merge PR #40. Quy định nhóm cần một người khác review trước.
- Không sửa test, contract hay seed chỉ để test qua. Mỗi lần đổi contract đều có dòng `## Changes` được commit trước code.
- Không commit `server/.env` và `marking.env`.
- Không đổi lịch sử commit sau khi đã đẩy lên.
