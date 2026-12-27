# Self-assessment — PA#5

Submitted by (group work):

- 24120136 — Trần Lê Xuân Tân
- 24120157 — Lê Thái Vinh
- 24120394 — Nguyễn Đặng Khôi Nguyên

**Total I claim: chưa chốt / 100**

Bản nháp ngày 27/12/2026. Tiêu chí 2 và 6 là điểm đề xuất trên phần Tân đã làm. Các dòng còn lại chờ issue tương ứng; cả nhóm chốt điểm trước khi gắn tag `final`.

| Criterion | Max | I claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The rules file | 15 | chưa chấm | `AGENTS.md`; `HARNESS.md` mục 4 (chưa viết, issue #47) |
| 2. Gates that run and can fail | 25 | 20 (đề xuất) | `HARNESS.md` mục 2, 3; `.github/workflows/ci.yml`; `checks/ci-runs.png`: run 2, 4, 16, 18 đỏ, run 3, 5, 17, 19 xanh. Run 16–19 sửa lỗi cho bản build cuối, run 23–24 sửa lỗi đổi lịch (#55, chưa có trong ảnh); `main` bắt buộc ba job xanh |
| 3. Self-review | 25 | chưa chấm | `HARNESS.md` mục 5 (chưa viết, issue #49) |
| 4. AI-LOG.md | 20 | chưa chấm | `AI-LOG.md`, đang rà ở issue #48 |
| 5. Human gates | 10 | chưa chấm | `HARNESS.md` mục 6 (chưa viết, issue #50) |
| 6. Commit history | 5 | 3 (đề xuất) | `git log 344b758..`: mỗi gate một commit |

## What we did not manage

- Formatter, linter và CI chỉ có từ ngày 24/12/2026, sau PA#4. Trang Actions không có run nào của PA#2–PA#4, nên tiêu chí 2 và 6 không ở mức cao nhất. Run của PA#5 và của bản build cuối đều từ ngày 24/12 trở đi.
- `checks/gates-final.txt` chưa có: chạy trên commit cuối, ở bản clone mới (issue #51).

## What we would do differently

Dựng CI chạy formatter và linter ngay từ commit có code đầu tiên. Lý do ở `HARNESS.md` mục 7.
