# Self-assessment — PA#3 GradStudio

| MSSV | Thành viên |
| --- | --- |
| 24120136 | Trần Lê Xuân Tân |
| 24120157 | Lê Thái Vinh |
| 24120394 | Nguyễn Đặng Khôi Nguyên |

**Điểm đề xuất sau sửa: 99/100.** Mốc audit trước sửa đề xuất 84/100. Báo cáo hiện chấm bản test/pa3-full tại 1b6f907 với diff tích hợp và diff sửa này. [Minh chứng và kết quả trước/sau](checks/pa3/integration/fixes-1b6f907.md)

| Tiêu chí | Tối đa | Điểm đề xuất | Mức rubric | Bằng chứng |
| --- | ---: | ---: | --- | --- |
| 1. Toàn bộ luồng React | 25 | 25 | 22–25 | G1–G11 qua UI. GS-1024 đúng người, phòng, giờ và giá. Khách thấy tên tài nguyên và nhận ảnh, booking Hoàn thành. [Luồng UI](checks/pa3/integration/fixes-1b6f907-browser.txt) · [Ảnh GS-1024](checks/pa3/integration/screens/fixes-1b6f907-g9-gs-1024-nhan-anh-1280.png) |
| 2. Routing, đăng nhập và state chung | 10 | 10 | 9–10 | Direct/F5 tại ba chiều rộng, giữ URL sau đăng nhập, Back và chặn sai quyền. Bốn vai trò dùng chung AuthContext và Bearer. [Routing](checks/pa3/integration/fixes-1b6f907-browser.json) · [Forms/direct payment](checks/pa3/integration/fixes-1b6f907-forms.txt) |
| 3. Dữ liệu API, loading/error/Retry/empty | 10 | 10 | 9–10 | Bốn mode, loading, Retry cùng tab và empty với ảnh lấy từ API. Staff empty không hiện form thiếu MIME. [Kết quả mode](checks/pa3/integration/fixes-1b6f907-browser.txt) · [Empty](checks/pa3/integration/screens/fixes-1b6f907-empty-catalogue.png) |
| 4. Forms | 10 | 10 | 9–10 | Kiểm 400 theo field, giữ input, ngăn gửi lặp, chặn ảnh sai loại hoặc quá 5 MiB. [Form log](checks/pa3/integration/fixes-1b6f907-forms.txt) · [Luồng và upload](checks/pa3/integration/fixes-1b6f907-browser.txt) |
| 5. Contract và mock | 15 | 15 | 14–15 | Một envelope lỗi, API index đầy đủ, Changes cập nhật. Checker strict đạt 81/81 ví dụ và 32/32 endpoint trên seed mới. [Checker](checks/pa3/integration/fixes-1b6f907-checker.txt) |
| 6. Responsive, semantic và HTML | 5 | 5 | 5 | 105 ca đỗ ở 360/768/1280, kiểm 44 px và không cuộn ngang. 22 DOM có 0 lỗi, 0 warnings Nu. [Ma trận](checks/pa3/integration/fixes-1b6f907-browser.json) · [Nu](checks/pa3/integration/fixes-1b6f907-w3c.txt) |
| 7. Brief và rules file | 10 | 10 | 9–10 | Prompt thực tế theo lượt, quy tắc PA3 và yêu cầu nghiệm thu trên artifact. [Quy tắc PA3 ở base](https://github.com/TLXT/gradstudio/blob/1b6f907/AGENTS.md) · [Biên bản](checks/pa3/integration/fixes-1b6f907.md) |
| 8. AI-LOG.md | 10 | 10 | 9–10 | Ghi lỗi AI có bằng chứng, phép kiểm và cách sửa, gồm ví dụ 403 lệch và img thiếu nguồn trong Góc studio. [Checker trước](checks/pa3/integration/fixes-1b6f907-checker-first.txt) · [Nu trước](checks/pa3/integration/audit-1b6f907-w3c.txt) · [Nu sau](checks/pa3/integration/fixes-1b6f907-w3c.txt) |
| 9. Lịch sử commit | 5 | 4 | 2–4 | Có chuỗi đúng ở M01 và M03. M02 ad1405a chứa mock cùng frontend và các lượt cuối thiếu checkpoint trước prompt. [Git](checks/pa3/integration/fixes-1b6f907-published.txt) |

## What we did not manage

Điểm còn thiếu ở lịch sử commit phản ánh cách công việc đã diễn ra. Nhóm cần review và chốt commit thật cho phần sửa hiện tại. Native zoom 200%, điện thoại thật và gói ZIP sau khi chốt commit chưa được kiểm. [Việc nhóm cần làm](checks/pa3/integration/fixes-1b6f907.md#việc-nhóm-cần-làm)

## What we would do differently

Chốt contract, mock và frontend ở từng mốc riêng từ đầu, rồi kiểm bản build của từng mốc trước khi chuyển sang bước tiếp theo.
