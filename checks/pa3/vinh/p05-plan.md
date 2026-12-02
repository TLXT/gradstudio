# P05 — thiết kế và kế hoạch thực thi

Vinh / 24120157 / M01, ngày 02/12/2026. Mốc trước sửa:
`4f35d1eea1c21f5c4f076b72c895dca4e4175df7`, nhánh Vinh_issue, status/index sạch.
Đây là kế hoạch của assistant theo P05, không phải xác nhận Nguyên/Tân review.

Người dùng đã chọn CSS thuần + BrowserRouter; cho phép React/React DOM 19.3.1,
react-router-dom 7.18.7, Vite 8.4.1, @vitejs/plugin-react 6.3.0 và dependencies
phụ npm giải quyết. Không cần hỏi duyệt từng bước khác theo ủy quyền P05.
CSS Modules cũng đáp ứng scope nhưng CSS thuần nối tiếp tokens/font PA02 dễ hơn;
không cần framework CSS/form/icon mới. Dùng Vite declarative SPA, không framework mode.

## Phạm vi và interface

- Một `client/src/api/client.js`: factory cho unit test và singleton export `api`.
  `request(path,{method,body,signal,auth})` chỉ nhận relative /api, gắn Bearer,
  parse error/fieldErrors/conflicts, không tự retry; có AbortSignal.
- Session store trong `client/src/auth/session.js`, AuthContext + useAuth.
  Chỉ persist token localStorage, F5 gọi /auth/me; không tin role từ storage/URL.
  State checking/anonymous/authenticated/error; 401 xóa phiên, network/500 giữ
  token và Retry. Generation + abort chặn response cũ sau logout/đổi account.
- Login validate Unicode code points theo contract, giữ draft khi lỗi; in-flight
  ref chặn submit đôi và abort khi unmount. ReturnTo phải là route thật của app
  và cùng origin; sai role → Forbidden, không lặp sign-in/home.
- Router: / (catalogue công khai), /sign-in, /customer, /admin, /staff,
  /superadmin, /forbidden, wildcard NotFound. Bốn home là nền G2, không giả feature.
  Feature catalogue chỉ nền đọc service/package cho P05; G1 đầy đủ ở bước sau.
- Layout chia header/main/footer, focus heading khi điều hướng; loading/error
  Retry/empty/FieldError là components dùng chung. CSS kế thừa palette/tokens/
  bundled font từ PA02; không dangerouslySetInnerHTML hoặc bọc nguyên HTML.
- Dev và preview proxy /api tới http://localhost:3001. Không sửa mock/docs/api.

## Kế hoạch / phép kiểm có giá trị

1. Viết unit tests client/session/returnTo/validation trước; chạy để thấy RED
   do chưa có modules. Node built-ins, không thêm test dependency vào client.
2. Tạo app/package/config và cài đúng bộ đã duyệt; làm các module dùng chung.
   Kiểm unit: 400 field errors, 401 vs500/network, Bearer, abort/no retry,
   logout/late401/race, restore + Retry, Unicode, returnTo ngoài app/sai role.
3. Làm login/layout/routes/home/catalogue nền; build. Kiểm browser thật bằng
   Playwright có sẵn ngoài project, không cài thêm dependency vào repo.
4. Browser dev/preview: năm account/bốn roles, login/logout/Back/direct/F5,
   returnTo cùng app/Forbidden/NotFound, form giữ draft/chống gửi đôi/field400;
   normal/slow/error/empty và Retry sau restart. Kiểm 360/768/1280, keyboard/focus,
   local assets và HTML đã render. Không có code đồng đội thì ghi NOT RUN.
5. Review độc lập cuối, sửa/retest phần phát hiện; ghi log nguyên văn, handoff,
   FRONTEND/README, evidence thật và Git diff. User tự commit; dừng P05.

## Trọng tâm rủi ro

- 500/network lúc restore không xóa token hoặc chuyển login giả.
- Response cũ/401 cũ sau logout hoặc login khác không ghi đè phiên mới.
- returnTo với //, backslash, protocol, route login hoặc route lạ không redirect ra ngoài.
- Form không submit đôi; password giữ nguyên Unicode/khoảng trắng.
- Back sau logout không lộ protected content, mỗi route chỉ một h1 và link có thật.

Các quyết định route/storage/exports là tạm của Vinh, cần Nguyên/Tân review sau;
không thay đổi contract. Không tự commit/push/merge/đổi nhánh/config Git.

## Ghi nhận thực thi cuối P05

Đã triển khai các phần P05 trong kế hoạch; unit10/10, browser10/10, build exit0,
W3C8màn0errors/0warnings, static9nhóm đạt. P2 late401 cùng token đã tái hiện RED
và sửa/retest; reviewer agent read-only xác nhận fix. Chi tiết thực tế, các lượt
chưa đạt và phạm vi NOT RUN trong p05-report.md. Không tuyên bố fullG1/G3–G11
hoặc Nguyên/Tân đã review; dừng P05, người dùng tự commit.
