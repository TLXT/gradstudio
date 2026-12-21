# N7 G4/G5/G10 browser — 22/12/2026

Source head 9fd8784. Chrome native via cua_repl, Vite dist preview 127.0.0.1:4173, real Express loopback 3001, disposable PostgreSQL 18 database gradstudio_nguyen_test at port 55846. No mock router, cloud writes, peer production module changes or real customer messages. Only seeded demo accounts/data. A private test tab was opened, password-save prompt declined, demo session logged out and tab closed.

| Screen/action | Observed result |
| --- | --- |
| G4 direct /admin/conversations/conv-linh-create-pa4 | Redirects to sign-in, thao demo login returns to the requested conversation |
| G4 reply | Sent `Studio đã nhận yêu cầu. Mình kiểm tra lịch cho bạn nhé.`; transcript shows the text, status says Đã gửi tin nhắn and conversation becomes Đang tư vấn |
| G5 /admin/conversations/conv-seed-GS-1030/schedule | Form reads 24/10/2026, Mai 08–09, Tuấn/Phòng B 09–11 from API |
| G5 check resources | API conflict appears as `Mai bận makeup từ 08:00 đến 12:00.` with alternative times |
| G5 choose suggested makeup 13–14 / shoot 14–16, check again | Inputs update to 13:00/14:00; result text `Khung giờ còn trống` |
| G10 /admin/bookings/GS-1030, save its conflicting 09:00 schedule | Server error appears in alert with the same Mai 08–12 reason; no success claim |
| G10 cancel | Confirmation offers Xác nhận hủy / Giữ booking; confirming changes status to Đã hủy |
| G10 F5 | Same booking URL and persisted Đã hủy; edit/cancel actions are absent |
| Logout | /sign-in shown; test tab closed |

Native AX click could not target offscreen elements; scrolling and fresh observations resolved this. Initial new-tab navigation did not take effect; reselected the address bar and verified its value before navigating. No application code changes were needed.

Evidence is the tool's accessibility/screenshot observations summarized here, not saved PNGs or automated UI assertions. Fixture TAP/JSON n7-admin-browser-fixture-2026-12-22 prove serving/proxy/cleanup only: 1/1, 226597.3165 ms, process exit 0, PostgreSQL stop 0, temporary_server_stopped true. No user environment database touched.

Limits: desktop smoke, not an exhaustive responsive/HTML-validator test. Booked work-sync, pricing, permissions and SMTP lifecycle have independent HTTP/SQL/SMTP evidence in the adjacent R2/R3/R7/R9 reports. Peer catalogue/payment/gallery/reminders production integration and final group acceptance are not demonstrated by this local session. They remain handoff items under the user's latest condition that peer acceptance need not hold the personal goal open.
