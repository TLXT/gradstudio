# Checklist tự kiểm M01 — 02/12/2026

HEAD9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19; browser automation, không phải Vinh đã tự kiểm thủ công. Không review chéo.

| Yêu cầu | Kết quả | Loại / evidence |
| --- | --- | --- |
| Dịch vụ360/768/1024/1280, no overflow | PASS | LIVE M01; browser-results76measurements, screenshots pa03-* |
| Zoom native200% | NOT RUN | native-capabilities.json; pref2x không đổi render; manual steps report |
| Video phát/dừng và nhớ userpause | PASS | LIVE currentTime/pause; media-results6cases |
| Video ra/vào viewport | PASS | LIVE media/browser; không polling |
| Video tab khác/quay lại native | NOT RUN | native-probe không document.hidden transition; event fixture không thay |
| Video khi dialog mở | PASS | LIVE existing image-link activation không scroll, video paused; media-check |
| Reduced motion và videoerror/Retry | PASS | Browser media emulation/fault injection, Retry phát video local thật sau release; không coi là OS setting thủ công |
| Initial/F5 không focus hero, auth/API không cướp focus | PASS | LIVE browser/extended, initial screenshot trước input |
| Tab skip/menu/CTA; route/hash; formerror focus | PASS | LIVE keyboard automation + rendered labels metrics |
| Dialog/Escape/focusreturn; flipnote/album close | PASS | LIVE browser/extended |
| Chọn nhiều cover nhanh/mở/đóng/limits/direction/reduced | PASS | LIVE browser36bookstates và6motionframes X/Y |
| G2 fiveaccounts/fourroles/login/logout/F5/Back/Forbidden | PASS | LIVE M01 auth; browser nhóm8 |
| normal/slow/error/empty và Retry | PASS | LIVE restart mock4mode; request log, Retry1GET |
| CustomerG6 names từ API, quyền vàaccept/decline HTTP thật | NOT RUN | Thiếu contract tên/handler/seed M02 checkout; owner Nguyen |
| G6 pending/accepted/declined UI | PASS | UI_FIXTURE,3DOM; không thay HTTP integration |
| W3C rendered HTML19màn/trạng thái | NOT RUN | 429 request đầu,18chưa gửi, counts unknown |
| Build/current unit | PASS | build.txt exit0; unit.tap30/30 |
| Self-assessment contributions/log/handoff | RECORDED | Handoff có tiêu chí/file/route/evidence; không điểm/Done/peerapproval |

<a id="html-da-render"></a>

## HTML đã render

Mỗi DOM mới đã lưu và có hash trong dom-index.json; local assertions không thay Nu. Dấu — nghĩa checker chưa trả số liệu.

| DOM / route | Role / mode / nguồn | Nu | Errors | Warnings | Lý do |
| --- | --- | --- | --- | --- | --- |
| [services.rendered.html](services.rendered.html) · / | public / normal / LIVE_M01 | NOT RUN | — | — | HTTP429 request đầu |
| [album-open.rendered.html](album-open.rendered.html) · /#gallery-graduation | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [dialog-open.rendered.html](dialog-open.rendered.html) · /#gallery-graduation | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [sign-in.rendered.html](sign-in.rendered.html) · /sign-in | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [sign-in-validation.rendered.html](sign-in-validation.rendered.html) · /sign-in | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [forbidden.rendered.html](forbidden.rendered.html) · /forbidden | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [not-found.rendered.html](not-found.rendered.html) · /missing | public / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [home-customer-linh.rendered.html](home-customer-linh.rendered.html) · /customer | customer / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [customer-chat-unavailable.rendered.html](customer-chat-unavailable.rendered.html) · /customer/chat | customer / normal / LIVE_M01_MISSING_M02 | NOT RUN | — | — | Không gửi sau429 |
| [customer-conversation-unavailable.rendered.html](customer-conversation-unavailable.rendered.html) · /customer/chat/conv-linh-01 | customer / normal / LIVE_M01_MISSING_M02 | NOT RUN | — | — | Không gửi sau429 |
| [home-admin-thao.rendered.html](home-admin-thao.rendered.html) · /admin | admin / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [home-staff-mai.rendered.html](home-staff-mai.rendered.html) · /staff | staff / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [home-staff-tuan.rendered.html](home-staff-tuan.rendered.html) · /staff | staff / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [home-user-superadmin.rendered.html](home-user-superadmin.rendered.html) · /superadmin | superadmin / normal / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [services-error.rendered.html](services-error.rendered.html) · / | public / error / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [services-empty.rendered.html](services-empty.rendered.html) · / | public / empty / LIVE_M01 | NOT RUN | — | — | Không gửi sau429 |
| [customer-proposal-pending.rendered.html](customer-proposal-pending.rendered.html) · /customer/chat/conv-linh-01 | customer / normal / UI_FIXTURE_M02_ABSENT | NOT RUN | — | — | Không gửi sau429 |
| [customer-proposal-accepted.rendered.html](customer-proposal-accepted.rendered.html) · /customer/chat/conv-linh-01 | customer / normal / UI_FIXTURE_M02_ABSENT | NOT RUN | — | — | Không gửi sau429 |
| [customer-proposal-declined.rendered.html](customer-proposal-declined.rendered.html) · /customer/chat/conv-linh-01 | customer / normal / UI_FIXTURE_M02_ABSENT | NOT RUN | — | — | Không gửi sau429 |

16trạng thái API hiện có gồm2chat404;3proposalDOM chỉfixture. Không dùng dist/index.html làm chứng cứ từngmàn.

Hướng dẫn native/W3C/cách chạy và phần chờNguyên: [report.md](report.md).
