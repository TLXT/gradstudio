# M02 · Kết quả kiểm thử React

- **Ngày 01/12/2026**, giờ Việt Nam.
- Build thử bằng esbuild và chạy Chrome headless, locale `vi-VN`, reduced motion. Ứng dụng thử dùng các route thật của M02, handler M02 và fixture cho auth/catalogue/công việc/nhắc lịch. Dependency kiểm thử nằm trong thư mục tạm.

| Ca kiểm tra | Kết quả |
| --- | --- |
| G4–G6 phía Admin | Đạt. Lọc/mở hội thoại, lỗi tin nhắn trống, gửi trả lời, báo Mai bận, chọn khung 14:00, chặn tạo booking khi chờ hoặc bị từ chối, tạo GS-1024 sau khi Khách đồng ý qua API fixture. |
| G10 | Đạt. Đổi giờ bị clash giữ input, đổi giờ hợp lệ, xác nhận hủy và lưu link ảnh. Link WebP cục bộ trả HTTP 200. |
| G11 | Đạt. Email trùng giữ input và đưa focus về lỗi, tạo Admin, giờ đóng cửa mặc định 19:00, lỗi giờ đóng trước giờ mở, lưu thành công cài đặt mới. |
| Bốn mode của preview | Đạt. Màn chờ loading, error có Retry về normal, các danh sách rỗng ở G4/G10/G11, mảng tin và danh sách tài nguyên rỗng. |
| Bàn phím | Đạt. Tab đi qua điều hướng vào trường cài đặt. Thông báo lỗi từ API nhận focus. |
| Responsive | Đạt với 7 route ở 360/768/1280 px. Mỗi route có một H1, trường nhập có label, các nút/nav/summary được đo cao ít nhất 44 px, trang không tràn ngang. |
| JavaScript và HTML | Chrome không ghi nhận lỗi JavaScript. Nu Checker 26.11.28 trả `messages: []` cho 7 HTML đã render. |

Ảnh màn tư vấn lịch trên ứng dụng thử: [360 px](screens/m02-schedule-360.png) · [768 px](screens/m02-schedule-768.png) · [1280 px](screens/m02-schedule-1280.png)

## Preview để thử thủ công

Chạy PowerShell ở gốc repo. Cài dependency một lần trong thư mục tạm.

```powershell
$m02Deps = Join-Path $env:TEMP 'gradstudio-m02-preview'
npm.cmd install --prefix "$m02Deps" react@19.3.1 react-dom@19.3.1 react-router-dom@7.13.1 esbuild@0.25.12
node checks/pa3/nguyen/check-m02-ui.mjs "$m02Deps" --serve
```

Terminal in URL Admin và Superadmin. Thêm `slow`, `error` hoặc `empty` sau `--serve` để thử chế độ tương ứng. Dừng bằng Ctrl+C và chạy lại để trả dữ liệu về seed.

## Chạy lại kiểm thử tự động

```text
node checks/pa3/nguyen/check-m02-ui.mjs <thư-mục-dependency> <chrome-exe> <thư-mục-ảnh> <thư-mục-html>
java -jar <vnu.jar> --format json <thư-mục-html>
```

Lần chạy đã dùng React/React DOM 19.3.1, React Router DOM 7.13.1, esbuild 0.25.12 và Playwright Core 1.55.0. Nu Checker dùng bản Java cục bộ. [Tài liệu Nu Checker](https://github.com/validator/validator)

Build Vite và router/auth chung của nhóm, boot mock qua `mock/server.mjs`, checker trên core tích hợp và đi hết G7–G9 qua màn của Tân **NOT RUN**.
