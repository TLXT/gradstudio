# API cài đặt hệ thống — PA3 M02

**Trạng thái: soạn xong để review.** G11 cho Superadmin đọc và lưu giờ mở cửa cùng thời gian nhắc lịch. G7 sử dụng settings qua state chung để lập nhắc lịch, rồi API khách trả thời điểm gửi, kênh và trạng thái email. Final brief đặt mốc mặc định **24 giờ trước mốc sớm nhất của buổi chụp**. [Rubric PA3 · G7 và G11](../pa3/requirements/PA3-rubric-react-front-end.pdf) · [Final brief · Main flow](../pa3/requirements/GradStudio-final-project-brief.pdf)

## Endpoint và quyền

Dùng đường dẫn tương đối `/api`. Cả hai endpoint yêu cầu `Authorization: Bearer <token>` của Superadmin. Admin dùng chính sách giờ mở cửa qua luồng kiểm tra lịch. Khách đọc nhắc lịch từ API G7.

| Method và path | Quyền | Path/query | Body | Success |
| --- | --- | --- | --- | --- |
| `GET /api/settings` | Superadmin | Không có. | Không có. | `200` và object cấu hình hiện tại. |
| `PUT /api/settings` | Superadmin | Không có. | Object có `openingHours` và `reminderOffsetHours`. | `200` và object cấu hình đã lưu. PUT thay cả hai nhóm giá trị trong một lần ghi. |

## Dữ liệu và quy tắc

| Trường | Kiểu | Bắt buộc khi PUT | Giới hạn đề xuất |
| --- | --- | --- | --- |
| `openingHours` | Object | Có | Một khung giờ áp dụng hằng ngày. Mặc định **08:00–19:00**. |
| `openingHours.opensAt` | String | Có | `HH:mm` (24 giờ), `00:00`–`23:59`, phải sớm hơn `closesAt`. |
| `openingHours.closesAt` | String | Có | `HH:mm` (24 giờ), `00:00`–`23:59`, phải muộn hơn `opensAt` cùng ngày. |
| `reminderOffsetHours` | Integer | Có | Số giờ trước mốc sớm nhất của booking. Bản nháp hỗ trợ 1–168 giờ và mặc định 24 giờ. |
| `timeZone` | String | Chỉ trả về | Đề xuất cố định `Asia/Ho_Chi_Minh` cho một studio. |

Seed `openingHours` mặc định **08:00–19:00 hằng ngày**. Thời gian nhắc mặc định là **24 giờ**.

- **Giờ mở cửa.** Đề xuất dùng giá trị hiện hành khi kiểm tra giờ chụp/makeup mới ở G5 và khi đổi lịch ở G10. Nếu một khoảng nằm ngoài giờ mở cửa, checker lịch cần trả lý do bằng chữ. Thay đổi giờ mở cửa giữ nguyên booking đã đặt. Cách biểu diễn lý do ngoài giờ phải chốt với [contract lịch](04-schedule.md).
- **Nhắc lịch.** Tính giờ nhắc từ mốc bắt đầu sớm nhất trừ `reminderOffsetHours`. Ví dụ booking GS-1024 có makeup lúc 13:00 ngày 24/10/2026, offset 24 giờ cho ra 13:00 ngày 23/10/2026. Nếu không có makeup, sử dụng mốc chụp. Khi cọc và recheck thành công, hệ thống lập nhắc lịch theo cấu hình hiện tại. Khi Superadmin lưu offset mới, các nhắc lịch đã lập giữ nguyên thời điểm. Khi [đổi lịch booking](05-bookings.md) thành công, tính lại thời điểm nhắc từ lịch mới và offset mới nhất, rồi thay lời nhắc đang chờ của lịch cũ.
- **State chung.** Giờ mở cửa và offset ghi cùng một lần sau khi tất cả trường hợp lệ. Nếu có lỗi, cả hai giữ giá trị hiện tại. Mock dùng `mock/data/settings.json` làm seed và cập nhật state RAM dùng chung. G7 đọc thời điểm, kênh email/trong tài khoản và trạng thái email do API báo. PA3 dùng mock cho kết quả gửi email. [Rubric PA3 · Reminders và The mock](../pa3/requirements/PA3-rubric-react-front-end.pdf)

## Lỗi

| HTTP | Endpoint | Điều kiện và dữ liệu lỗi |
| --- | --- | --- |
| `400` | PUT | Body JSON không hợp lệ, thiếu/sai kiểu trường, giờ ngoài định dạng hoặc `closesAt` bằng/sớm hơn `opensAt`. Gắn lỗi vào `openingHours.opensAt`, `openingHours.closesAt` hoặc `reminderOffsetHours` theo trường tương ứng. Offset ngoài 1–168 hoặc có phần thập phân trả lỗi trường. `timeZone` được quản lý phía server và bị từ chối nếu đưa vào PUT. |
| `401` | GET, PUT | Thiếu token hoặc token không hợp lệ. |
| `403` | GET, PUT | Đã đăng nhập bằng role khác Superadmin. |
| `500` | GET, PUT | Mock ở mode `error` trả lỗi theo envelope chung. |

Dùng một error envelope theo `docs/api/README.md` của Vinh. Form giữ giá trị nhập khi lỗi, chỉ rõ từng trường sai và khóa submit trong lúc lưu.

## Ví dụ chạy theo thứ tự

`11-settings.md` chạy sau các ví dụ G7 theo thứ tự file của checker. Seed khởi đầu ở 08:00–19:00 và offset 24 giờ. Cặp PUT hợp lệ minh họa việc đổi thành 08:00–20:00 và 48 giờ. GET sau đó kiểm tra giá trị đã lưu. Cặp PUT lỗi kiểm mã HTTP.

### Đọc cài đặt mặc định

```http
GET /api/settings
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours":{"opensAt":"08:00","closesAt":"19:00"},"reminderOffsetHours":24,"timeZone":"Asia/Ho_Chi_Minh"}
```

### Lưu giờ đóng cửa và thời gian nhắc mới

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours":{"opensAt":"08:00","closesAt":"20:00"},"reminderOffsetHours":48}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours":{"opensAt":"08:00","closesAt":"20:00"},"reminderOffsetHours":48,"timeZone":"Asia/Ho_Chi_Minh"}
```

### Từ chối giờ và offset không hợp lệ

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingHours":{"opensAt":"08:00","closesAt":"07:00"},"reminderOffsetHours":0}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu chưa hợp lệ.","fieldErrors":{"openingHours.closesAt":"…","reminderOffsetHours":"…"}}}
```

### Đọc lại sau yêu cầu lỗi

```http
GET /api/settings
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"openingHours":{"opensAt":"08:00","closesAt":"20:00"},"reminderOffsetHours":48,"timeZone":"Asia/Ho_Chi_Minh"}
```

### Ca kiểm tra nhắc lịch liên gói

| Thao tác | Kỳ vọng |
| --- | --- |
| Lập nhắc lúc offset còn 24 giờ, với mốc makeup **13:00 ngày 24/10**. Sau đó đổi offset thành 48 giờ. | Nhắc lịch cũ vẫn hẹn **13:00 ngày 23/10**. |
| Sau khi đã đổi offset, xác nhận một booking mới có cùng mốc bắt đầu trên seed riêng. | Nhắc lịch mới hẹn **13:00 ngày 22/10**. |
| Đổi booking ban đầu thành công sang mốc makeup **15:00 ngày 25/10**. | Nhắc lịch đang chờ được cập nhật thành **15:00 ngày 23/10**, theo offset 48 giờ. |

## Cần chốt trước baseline

- [ ] **Vinh:** Xác nhận method/path, role, error envelope, tên field theo chuẩn chung, vị trí đăng ký handler và hai endpoint trong index.
- [ ] **Tân:** Đồng bộ `reminderOffsetHours`, cách chọn mốc sớm nhất và shape nhắc lịch G7. Chạy các ca lưu offset, lập nhắc mới và đổi lịch ở trên.
- [ ] **Nhóm:** Chốt giới hạn offset trước khi chốt baseline.

Các ví dụ đã chạy qua checker M02. Preview đã kiểm tra form G11. Kiểm thử G7 với luồng nhắc lịch của nhóm còn chờ tích hợp. [Kết quả checker M02](../../checks/pa3/nguyen/m02-mock-check.md) · [Kiểm thử React](../../checks/pa3/nguyen/m02-ui-check.md)

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Soạn contract đọc/lưu settings, quy tắc giờ mở cửa và reminder; thêm ví dụ `http` theo trình tự checker. |
| 30/11/2026 | Áp dụng mặc định 08:00–19:00 hằng ngày. Giữ nhắc lịch khi đổi offset và tính lại theo offset mới nhất khi đổi booking. |

- 02/12/2026 · Lượt sửa sau audit PA3. Bổ sung body 400 gắn lỗi giờ đóng cửa và số giờ nhắc với đúng field.

- 19/12/2026 · PA4-N draft trước code: chuyển lưu settings sang DB, giữ mặc định/semantics hiện có, đề xuất helper đọc offset dùng transaction với Tân. Chưa commit/review hoặc kiểm API PA4.

## PA4 — Settings và R9

GET/PUT vẫn chỉ Superadmin. Giữ openingHours 08:00–19:00 hằng ngày, offset mặc định 24 giờ, integer 1–168, timeZone Asia/Ho_Chi_Minh; PUT không nhận timeZone/role hoặc field dư. Chỉ ghi cả hai nhóm khi toàn bộ request hợp lệ; lỗi không đổi một phần. Server thật lưu PostgreSQL và không reset khi restart.

Export đề xuất `getReminderOffsetHours(client)` qua bookings/service.js để Tân dùng chung transaction khi lập nhắc ở R4; implementation thuộc settings dùng cùng DB/config, không tạo bản settings riêng. Không đổi nhắc đã lập khi PUT offset; đổi lịch booking thành công mới tính lại theo setting hiện tại. Thiếu bảng settings là lỗi tích hợp, không silently fallback để che migration thiếu.

R9 dự kiến chạy lệnh `npm run reminders`, dùng config.now() và SMTP config tập trung. Bảng reminders/GET me/reminders do Tân sở hữu; Nguyên chỉ cập nhật trạng thái gửi theo schema đã chốt. Chỉ sent sau SMTP chấp nhận; lỗi có trạng thái thật, không báo đã gửi nếu mới ghi DB. Chống hai runner cùng gửi và ghi rõ giới hạn process chết giữa SMTP accept/DB commit. Các tên trạng thái claim/retry, schema và dependency SMTP cần chốt trước code, không sửa bảng Tân tự phát.

Xem [N1](../plans/pa4-nguyen-n1-design.md). Phần PA4 này là draft, không thay kết quả checker/mock PA3 và không xác nhận đã gửi email thật.
