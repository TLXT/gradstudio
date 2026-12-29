# Self-assessment — PA#5

Submitted by (group work):

- 24120136 — Trần Lê Xuân Tân
- 24120157 — Lê Thái Vinh
- 24120394 — Nguyễn Đặng Khôi Nguyên

**Total I claim: chưa chốt / 100**

Bản nháp ngày 29/12/2026. Các điểm dưới đây là mức đề xuất, cộng lại 84. Cả nhóm chốt trước khi gắn tag `final`.

| Criterion | Max | I claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The rules file | 15 | 13 (đề xuất) | `AGENTS.md`, 104 dòng; `HARNESS.md` mục 4: chín lần đổi từ 04/11 đến 27/12. Hai dòng có từ sự cố: đồng hồ thật cho dịch vụ ngoài (`4709c38`) và test không phụ thuộc máy (`c4253ce`), đều có trong mục 5 |
| 2. Gates that run and can fail | 25 | 20 (đề xuất) | `HARNESS.md` mục 2, 3; `.github/workflows/ci.yml`; `checks/gates-final.txt`: clone mới, PostgreSQL 17, server 171/171, client 12/12. Đỏ rồi xanh: run 2–3, 4–5, 16–17, 18–19 trong `checks/ci-runs.png`; run 23–24, 38–39 trong `checks/ci-runs-2.png`. `main` bắt buộc ba job xanh |
| 3. Self-review | 25 | 22 (đề xuất) | `HARNESS.md` mục 5: năm sự cố, ba ở PA#4 và hai ở PA#5, mỗi sự cố có commit sửa. Test bắt S1, S2 (`a624278`), lint trong CI bắt dòng `eslint-disable` thừa (run 4) |
| 4. AI-LOG.md | 20 | 17 (đề xuất) | `AI-LOG.md`: có mục của cả ba người ở PA#2–PA#5, file lớn dần từ 05/11. Đối chiếu với ba zip đã nộp: mục "Rà AI-LOG.md, đối chiếu bản đã nộp" ngày 27/12. Mục PA#3 bị thiếu và các dòng `Rejected` còn bằng chứng của Tân: mục ghi bổ sung ngày 29/12 |
| 5. Human gates | 10 | 9 (đề xuất) | `HARNESS.md` mục 6: bốn thao tác không hoàn tác được, người quyết định và bằng chứng; việc Vinh giữ lại (sửa seed) có mục `Rejected` ngày 23/12; rà secret ngày 27/12 không thấy khóa thật |
| 6. Commit history | 5 | 3 (đề xuất) | `git log 344b758..`: ở PA#5, mỗi thay đổi của gate, file quy tắc và nhật ký là một commit riêng |

## What we did not manage

- Formatter, linter và CI chỉ có từ ngày 24/12/2026, sau PA#4. Trang Actions không có run nào của PA#2–PA#4, nên tiêu chí 2 và 6 không ở mức cao nhất. Run của PA#5 và của bản build cuối đều từ ngày 24/12 trở đi.
- Một mục nhật ký có trong zip PA#3 nhưng chưa từng được commit, và một số mục cũ không có dòng `Rejected`. Nhóm ghi đính chính ngày 27/12 và bổ sung ngày 29/12, không sửa mục cũ. Phần bổ sung viết sau, nên không thay được ghi chép lúc làm.
- `checks/gates-final.txt` chạy trên `main` ở `216628c`. Khi gắn tag `final`, Nguyên chạy lại trên tag và đối chiếu (issue #51).
- Hủy booking đổi cả công việc đã hoàn thành sang `cancelled` (`server/src/modules/bookings/work-sync.js`), trong khi `docs/api/08-jobs.md` ghi công việc đã xong giữ lịch sử. Chưa sửa và chưa có test cho ca này.

## What we would do differently

Dựng CI chạy formatter và linter ngay từ commit có code đầu tiên. Lý do ở `HARNESS.md` mục 7.
