# Self-assessment — PA#4

Submitted by (group work):

- 24120136 — Trần Lê Xuân Tân
- 24120157 — Lê Thái Vinh
- 24120394 — Nguyễn Đặng Khôi Nguyên

**Total I claim: 85 / 100**

| Criterion | Max | I claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The contract, served | 15 | 13 | `tools/contract-check.mjs`: mọi ví dụ của `docs/api/01`–`11` đạt khi chạy từng file trên seed mới; test `errors`, `nul-input` |
| 2. The rules R1–R9 | 15 | 13 | `BACKEND.md` mục Rules and checks; `server/test/r1-*` đến `r9-*` |
| 3. The whole flow on the real API | 10 | 8 | G1–G11 trên `client/dist` (commit 568c089) ở 360 và 1280 px; thanh toán giả lập bằng khóa giữ chỗ |
| 4. Structure, database and seed | 5 | 5 | `server/src/modules/`, `config/env.js`, `seed.js`; `test/seed.test.js`, `test/seed-reset.test.js` |
| 5. Sign-in, JWT and roles | 10 | 9 | `middleware/auth.js`, `test/auth.test.js`; `BACKEND.md` mục Sign-in |
| 6. The five security flaws S1–S5 | 15 | 14 | `test/s1-*`, `s2-*`, `s3-*`, `s4-*`, `s5-*`; `BACKEND.md` mục S1–S5 |
| 7. Tests | 10 | 8 | `npm test` 158/158; commit test đỏ e996968..71e4f25, ec2b267, 564aabf, 61b1177 |
| 8. The brief and the rules file | 5 | 3 | `brief.md` mục PA#4; `AGENTS.md` mục PA#4 |
| 9. AI-LOG.md | 10 | 9 | `AI-LOG.md` mục PA#4 |
| 10. Commit history | 5 | 3 | `git log`: contract và test trước code ở phần lớn các rule |

## What we did not manage

- Thanh toán trên sandbox VNPay chưa được thử lại trên bản tích hợp cuối; lần cọc thật duy nhất là ngày 21/12 trên nhánh của Tân. Khoản 70% chưa trả thật. R8 cần `marking.env` nộp kèm.
- Test của S1 được viết sau code nên không đỏ lúc commit. Nhiều test R1–R6, S4, S5 đỏ vì endpoint chưa có.
- Test S2 history đã được nới ở commit a624278 (chuỗi kết nối loopback không mật khẩu), ghi trong `## Changes`.
- Một số commit gộp nhiều rule (7b5e572, 233c618). Một phần sửa ngày 23/12 của Nguyên và Tân do Vinh commit cùng trợ lý.
- Chưa chạy trên `node:22-slim` và `postgres:17`. Chưa chạy lại W3C validator.
- Booking tạo từ chat có mã `GS-<uuid>`, không phải `GS-1024`.

## What we would do differently

Chạy contract-check và build `dist` sau mỗi lần merge, không để đến ngày nộp.
