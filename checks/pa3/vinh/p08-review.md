# P08 review — source/unit, chưa phải đồng đội duyệt

02/12/2026, Codex read-only reviewer `/root/p08_code_review`, so với snapshot
P07 chưa commit. Đã đọc P08 source + contract03@ad1405a4…; chạy unit P08 6/6.
Không tìm thấy finding actionable. Endpoint/body/ID, activepending/oldhistory,
empty messages, synchronous lock qua POST/refetch,409/404refresh, không local
business flags/AdminAPI/booking mutation và unmount abort phù hợp nguồn đã đọc.

Reviewer chưa chạy build/browser/W3C; yêu cầu kiểm browser doubleclick/slowPOST→GET,
Retry khi GET lỗi, đổi route/logout, focus và refresh đồng thời với POST. Main
đã kiểm các mục đó trừ refresh đồng thời với POST (NOT RUN), xem p08-browser-results.json.
Không coi nhận xét agent này là approval của Nguyên/Tân hoặc G6 tích hợp.

Hai lần browser test đầu lỗi harness: selector `.customer-chat-meta` không tồn
tại trong ChatPage; sau đó kiểm loading trước React mount. Sửa selector về
conversation section thật và waitFor loading. Source sản phẩm không thay để
ép kiểm đạt. Giữ p08-browser-first-attempt.*,p08-browser-second-attempt.*.

HTTP M02 thật/Customer metadata vẫn blocker owner, không giải quyết bằng gọi
Admin hoặc copy handler. W3C trả429, không có review HTML0errors được xác nhận.
