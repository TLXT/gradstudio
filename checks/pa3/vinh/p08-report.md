# P08 — Customer proposal decisions, phần frontend độc lập

Lê Thái Vinh — 24120157 — M01/#25, ngày02/12/2026. HEAD giữ nguyên
`f884221677093c8ac28cdb1e60185ef680956a91`, branchVinh_issue, staging sạch.
P07 còn88dirty paths trước P08; p08-initial-state.json ghi status/HEAD/hash,
không nhận P07 đã commit. Không thao tác Git, không đổi docs/api/mock/deps.

## Kết quả thực hiện

Thêm active proposal panel, lịch từ timestamps API theo giờ Việt Nam, gói/giá
từ catalogue API. History chỉ đọc; currentpending mới cho phản hồi. POST200
mới báo ghi nhận rồi GET lấy trạng thái cả proposal/conversation; lock chặn
hai buttons xuyên POST+GET, lỗi không giả accepted.400fieldErrors.decision,
401auth chung,403/404/409/500/network/malformed và Retry;409/404refetch. Không
poll/autoPOST, tự tạo booking/giữ lịch hoặc flag mở khóa Admin.

Source mới: proposals.js,ProposalDecision.jsx,ProposalSummary.jsx; sửa api.js,
ChatPage.jsx,Transcript.jsx,customer-chat.css, generateddist, README/FRONTEND,
append handoff/brief/AI-LOG và checksP08. Sharedrouter/API/auth/catalogue từ
P07 giữ nguyên. Không có tài nguyên hay dependency mới.

## Contract thực sự đọc / giới hạn

[03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md)
và [04-schedule.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/04-schedule.md)
@ad1405a4a3bd8a994aa6198415a6468e9e88a2da, PR28 open/unmerged khi đọc. Mốc dùng
tạm, không nhóm approval. p08-contract-source.json ghi readtime/sourcehashes.
03 chỉ có staffId/roomId; names trong04resources lại Admin-only. Customer hiện
ID thật và thông báo thiếu tên, không suy Mai/Tuấn/Phòng B từ IDs hoặc gọi API
Admin. Giá danh mục ghi rõ tham khảo, không fake quote. Cần Nguyên commit contract
metadata cho Customer trước bổ sung consumer. Yêu cầu tên đầy đủ chưa hoàn tất.

Checkout không có03/04/M02handlerseedregistration, chỉ M01. FullG6/Admin/shared
booking/state/ownership không chạy được. Không copy cachedPR source vào mock.

## Checks và lệnh đã chạy

| Check | Kết quả / bằng chứng |
| --- | --- |
| node --test checks/pa3/vinh/p08-core.test.mjs | RED missing proposals module trước source; GREEN6/6, p08-red.tap/p08-core.tap |
| node --test checks/pa3/vinh/p05-core.test.mjs checks/pa3/vinh/p06-core.test.mjs checks/pa3/vinh/p07-core.test.mjs checks/pa3/vinh/p08-core.test.mjs | 28/28,0fail/skip; p08-unit-final.tap |
| npm --prefix client run build | exit0,59modules; p08-build.txt, dist rebuild P07+P08 |
| node checks/pa3/vinh/p08-browser.mjs | 9nhóm đạt,12mode/width measurements,0pageerrors/0external; p08-browser-results.json |
| python checks/pa3/vinh/p08-validate.py | NOT RUN: HTTP429 W3C Nu cho10DOM; p08-validator.json/txt. Không nhận0errors/warnings. |
| python checks/pa3/vinh/p08-verify.py | 6nhóm đạt; p08-static.txt/p08-manifest.json so dirtysnapshot, không coi P07 như source đã commit |

Runtime dùng Node24.14.1/Vite8.4.1, Python3 bundledstdlib, Chrome headless và
Playwright đã có ngoài repo, không cài npm package. Browser runner mặc định
Playwright/Chrome paths theo máy; có PA3_PLAYWRIGHT_MODULE/PA3_BROWSER override.
Mock core và preview riêng dùng PORT0, test-only proxy override tới mockloopback,
không đổi vite.config.js và không kill process3001 của người dùng.

Live thật:68M01auth/catalogue/missinghandler calls, p08-http-live.log. GET
conversation và POSTdecision404 xác nhận thiếu source, không phải G6PASS.
45conversations responsefixtures chỉ kiểm UI; p08-ui-fixtures.json không
import production, không handler/backend thay M02. Auth/catalogue còn dùng
M01 thật; các modeUI chặn response riêng, không nhận backendG6 đã hỗ trợ4mode.

Hai nhánh accept/decline dùng pending fixture mới riêng. ExactURL/body/Bearer,
doubleclick1POST, không accepted sớm, statusGET, no bookings/Admincalls;400field,
401clear/redirect,403giữphiên,404/409refresh,500/network/malformed không fake
success; old/answered/noactive/messages[]; refetch500hide staleactions/Retry;
normal/slow/error/empty×360/768/1280. Keyboard Tab/focus feedback/direct/F5/Back,
route/logoutpending abort, labels/landmark/h1/44pxtargets/nooverflow/localassets.
12PNG mới và10renderedHTML lưu trong p08-*; đã nhìn ảnh360normal, bố cục đọc được.

2harness failures giữ nguyên p08-browser-first-attempt.* và second-attempt.*:
selector sai, kiểm loading trước mount; sửa test và chạy lại9/9, không sửa UI
để ép đạt. Agent reviewsource/unit6/6 không findingactionable; p08-review.md.

## Việc cần tiếp tục trước nghiệm thu

1. Nguyên giao contract/handlers/seed/exports/registration đúngcommit để dùng
   chung users/state; bổ sung names/metadata Customer có quyền đọc, Changes và
   commit contract trước consumer. Người dùng tự GitDesktop, không agent merge.
2. Trên mock tích hợp mới, đăng nhập Thảo gửiproposalP1 hợp lệ, Linh decline,
   AdminGET xác nhận declined/advising và booking vẫn khóa. TạoP2 mới, Linh
   accept, AdminGET accepted/confirmed; không cóbooking/slot giữ chỉ doaccept.
   Nếurestart: chạy lại đúng thứ tự tạoproposal, không dùng IDfixture hoặcP1cũ.
3. Kiểm quyền đúngkhách/Admin403/kháchkhác404, lỗi409proposalbịthay và state
   chung. Hai phía HTTP, toànchecker và deposit/recheck/booking: NOT RUN.
4. Gửi lại10renderedHTML lên W3C Nu khi hết429; đọc errors/warnings và sửa/retest
   nếu có. Nativebrowserzoom200/screenreader/otherbrowsers/refresh đồng thời
   vớiPOST: NOT RUN. Chưa có review Nguyên/Tân hoặc baseline cảba gói.

[Handoff](../../../docs/handoffs/vinh.md#pa3-m01-p08) chứa findings/owner và
quyết định tạm. Không chấm điểm/ghiDone/nhận approval. Người dùng tự xem diff
P07+P08 trước commit; gợi ý `feat(customer-chat): add customer proposal decisions`.
Dừng P08, không thực hiện bước sau.
