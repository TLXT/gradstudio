# Supabase — bước tiếp theo của Nguyên

Ngày 19/12/2026: người dùng xác nhận mới có workspace/organization, chưa có project. Chưa kết nối hoặc ghi dữ liệu Supabase.

1. Tạo project trong organization, lưu database password riêng.
2. Mở project → Connect. Backend Express chạy lâu dài có thể dùng direct connection; nếu mạng chỉ IPv4, chọn Session pooler. Copy đúng host/user/port từ Dashboard. [Hướng dẫn kết nối](https://supabase.com/docs/guides/database/connecting-to-postgres).
3. Lưu chuỗi PostgreSQL vào `DATABASE_URL` trong `server/.env`, không gửi password vào chat hoặc frontend. Giữ JWT của backend hiện có.
4. Cấu hình SSL xác thực chứng chỉ theo hướng dẫn chính thức (`sslmode=verify-full`, `sslrootcert`); chưa kiểm kết nối thật.

Tests tiếp tục dùng [cluster tạm](../../checks/pa4/nguyen/run-isolated-baseline.py). Không trỏ resetDb tới Supabase vì helper xóa schema public.

Các bảng mới của Nguyên bật RLS. Bảng users/auth và quyền Data API toàn project còn cần Vinh đối chiếu trước seed cloud. [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Cập nhật 20/12/2026 — đã tạo project

Người dùng xác nhận đã tạo project. Đã chuẩn bị `server/.env` local từ example, sinh JWT_SECRET riêng, để trống DATABASE_URL; file được Git ignore, không hiển thị secret. Chưa có chuỗi kết nối nên chưa xác minh Supabase.

Mở Connect → Session pooler nếu dùng mạng IPv4; copy PostgreSQL connection string vào DATABASE_URL. Thay placeholder password bằng password database đã lưu, percent-encode ký tự đặc biệt trong password theo tài liệu trên. Không dùng Project URL https hoặc anon/service_role API key làm DATABASE_URL. Không cần gửi password vào chat.

Đã có checker chỉ đọc metadata, không tạo bảng, seed hoặc reset:

```powershell
node --env-file=server/.env checks/pa4/nguyen/check-db-connection.cjs
```

Chạy từ root sau khi điền URL/SSL. Checker không in connection string; trường ssl chỉ phản ánh TLS của kết nối, không thay cho cấu hình xác thực chứng chỉ. Đã kiểm cú pháp và nhánh thiếu URL (exit 2, không kết nối); kết nối thật **NOT RUN**. Lưu ý mốc code N2 vẫn chưa commit tại thời điểm kiểm tra project, HEAD ec2b267.
