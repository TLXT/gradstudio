# N7 — Kiểm Superadmin trên browser preview

Ngày kiểm: 22/12/2026 (Việt Nam). Source: worker `455fc3e`, verification client `6f11dd7`; browser fixture và tùy chọn timeout runner được bổ sung trong lượt kiểm này, chưa commit tại thời điểm ghi.

## Môi trường và phương pháp

- Client dist build từ source hiện tại bằng Vite 8.4.1, proxy `/api` ở preview đi tới Express thật.
- Preview chỉ bind `127.0.0.1:4173`, Express fixture chỉ bind `127.0.0.1:3001`.
- PostgreSQL 18 cluster mới, role `pa4_nguyen_test`, DB `gradstudio_nguyen_test`, port tạm 57972. Không dùng DATABASE_URL trong `.env`, không ghi Supabase.
- Seed thật qua seedAll, giờ ứng dụng `2026-10-23T14:00:00+07:00`.
- Chrome native window qua `cua_repl`; mở một tab riêng và đóng sau khi logout. Browser access host không hoạt động, nên không có DOM automation/devtools viewport. Screenshot lần đầu lỗi `no monitor found for window`; chọn lại cửa sổ rồi chụp được.
- Chỉ dùng tài khoản demo trong DB tạm; từ chối gợi ý lưu mật khẩu Chrome. Không tạo account hoặc đổi quyền trên dịch vụ bên ngoài.

## Các thao tác đã quan sát

| Thao tác | Kết quả từ accessibility tree/screenshot của Chrome |
| --- | --- |
| Mở trực tiếp `/superadmin/settings` khi chưa đăng nhập | URL chuyển `/sign-in`, có form Email/Mật khẩu |
| Đăng nhập account demo Superadmin | Quay lại `/superadmin/settings`, hiện form settings từ API: 08:00–19:00, offset 24, Asia/Ho_Chi_Minh |
| Chọn offset và nhập 36, bấm Lưu cài đặt | Hiện status `Đã lưu cài đặt.`, input có giá trị 36 |
| F5 tại settings | Vẫn đúng route và role; khi tải xong input offset là 36 |
| Click Tài khoản Admin | Có trạng thái Đang tải, sau đó hiện `Thảo` / `thao@gradstudio.test`, form tạo Admin có labels |
| Alt+Left | Quay lại settings, offset vẫn 36 |
| Mở menu Superadmin rồi Đăng xuất | Quay về `/sign-in`, header hiện Tài khoản và form đăng nhập |

Đây là quan sát thật qua tool trong phiên. Không lưu PNG/HTML render vào repo và không coi bảng này là bằng chứng validator hoặc responsive. Không đọc lại DB trực tiếp trong lượt browser; tính bền của giá trị được quan sát bằng F5 và tải API lại qua UI. Verification API/DB riêng có ở `verify-superadmin-client.cjs`.

## Tái hiện và dọn môi trường

Từ root, sau khi cài đúng lockfile client/server và có client dist:

```sh
python checks/pa4/nguyen/run-isolated-baseline.py --check-file serve-isolated-preview.cjs --test-timeout-seconds 900 --no-evidence
```

Fixture giữ preview cho kiểm thủ công; kết thúc bằng cách tạo/cập nhật file `tmp/pa4-nguyen-stop-preview` sau thời điểm fixture bắt đầu. File stop cũ không tự kết thúc lượt mới. Fixture có giới hạn thời gian và đóng API/Vite trong finally; Python runner dừng cluster PostgreSQL. Không gọi fixture bằng npm test hoặc trỏ nó tới DB dùng chung.

Lượt đã chạy: fixture 1/1 pass, 159312.2133 ms, exit 0; stop PostgreSQL exit 0, `temporary_server_stopped=true`. Số 1/1 chỉ chứng minh fixture phục vụ/đóng thành công, không phải số ca UI tự động. Sau lượt kiểm bổ sung giới hạn 800 giây cho vòng chờ để bảo đảm vào finally trước timeout của test/runner; chưa chờ hết 800 giây để kiểm nhánh hết hạn.

## Chưa kiểm trong lượt này

- Tạo Admin qua UI, duplicate/field errors và validation settings sai trên UI.
- Sai role/ownership qua browser, Back sau logout, session sau server restart.
- 360/768/1280 px, zoom 200%, keyboard toàn bộ, reduced motion, contrast, rendered HTML validator.
- Slow/error/empty, Retry và draft preservation trong browser.
- G4/G5/G10, catalogue/R3, booked work-sync, reminders API/UI hoặc SMTP bên ngoài.

Không đánh dấu toàn bộ N7 hoặc issue #34 hoàn thành từ kết quả này.
