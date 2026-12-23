# Self-assessment — PA#4

Submitted by (group work):

- 24120136 — Trần Lê Xuân Tân
- 24120157 — Lê Thái Vinh
- 24120394 — Nguyễn Đặng Khôi Nguyên

**Total I claim: 95 / 100**

| Criterion | Max | I claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The contract, served | 15 | 15 | `docs/api/01`–`11`: 81/81 ví dụ đạt bằng `tools/contract-check.mjs`, mỗi file trên seed mới; test `errors`, `nul-input` |
| 2. The rules R1–R9 | 15 | 15 | `BACKEND.md` mục Rules and checks; `server/test/r1-*` đến `r9-*` |
| 3. The whole flow on the real API | 10 | 10 | G1–G11 trên `client/dist` (commit 568c089) ở 360 và 1280 px; thanh toán giả lập bằng khóa giữ chỗ |
| 4. Structure, database and seed | 5 | 5 | `server/src/modules/`, `config/env.js`, `seed.js`; `test/seed.test.js`, `test/seed-reset.test.js` |
| 5. Sign-in, JWT and roles | 10 | 10 | `middleware/auth.js`, `test/auth.test.js`; `client/src/auth/session.js`; `BACKEND.md` mục Sign-in |
| 6. The five security flaws S1–S5 | 15 | 15 | `test/s1-*` đến `s5-*`; `BACKEND.md` mục S1–S5 |
| 7. Tests | 10 | 9 | `npm test` 164/164; commit test đỏ 71e4f25, ec2b267, 564aabf, 61b1177 |
| 8. The brief and the rules file | 5 | 3 | `brief.md` mục PA#4; `AGENTS.md` mục PA#4 |
| 9. AI-LOG.md | 10 | 10 | `AI-LOG.md` mục PA#4 |
| 10. Commit history | 5 | 3 | `git log`: contract và test trước code ở phần lớn các rule |

## What we did not manage

- R8 cần `marking.env` nộp kèm. Ngày 23/12 đã trả thành công cọc GS-1024 và khoản 70% GS-1031 trên sandbox VNPay, seed mới, code của commit 287dd8c. Chưa thử hủy giao dịch và thẻ lỗi trên sandbox.
- Test S1 viết sau code nên không đỏ lúc commit.
- Một số bản đầu của file test không đạt trên code cuối: sáu file chốt tên database `gradstudio_nguyen_test`; R4, R7 có fixture sai; S2 được nới ở a624278. Đã giải trình trong `## Changes` của `docs/api/README.md`.
- Một số commit gộp nhiều rule (71e4f25, 233c618, 7b5e572). Một phần sửa ngày 23/12 của Nguyên và Tân do Vinh commit cùng trợ lý.
- Prompt trong `brief.md` không tự nêu đủ R1–R9, thư viện và biến môi trường mà dẫn tới issue GitHub; nguyên văn các issue được bổ sung vào `brief.md` ngày 23/12.

## What we would do differently

Viết test trước cho cả S1, mỗi rule một commit, và chạy contract-check cùng build `dist` sau mỗi lần merge thay vì để đến ngày nộp.