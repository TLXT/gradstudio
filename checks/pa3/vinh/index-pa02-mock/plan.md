# INDEX-PA02-M2 — mock/seed, không frontend

Vinh /24120157/M01,02/12/2026. Contract và Changes đã có thật tại
61b508617b5d5102b662293050bfb77acaad2657; clean HEAD/branch Vinh_issue.
Theo kế hoạch C1 trong docs/design/services-pa03.md, chỉ thực hiện bước mock.

- [x] RED HTTP: full GET catalogue phải khớp normal example ở commit này.
- [x] Seed normalized một nguồn:27photos/presentation/fields Package; không
  lấy HTML hoặc docs lúc server chạy. Giữ giá/quota/IDs và một users/state chung.
- [x] Handler catalogue project presentation; giữ auth/core/modes nếu đã đúng.
- [x] GREEN HTTP normal/slow/error/empty, nested projection/nonmutation,
  RAMshared/reset,5accounts/4roles và token qua restartprocess thật.
- [x] Checker nguyên bản --only auth/catalogue, strictvalues, cùng mocknormal
  vừa khởi động, không restart giữa resourcefiles; lưu scope riêng, không fullAPI.
- [x] Đối chiếu assetlocal/dimensions/hash với C1; không copyasset vào client.
- [x] Review source, kiểm phạmvi/Changes-only trongcontract, append logs/handoff,
  FRONTEND/mockREADME, kết quả thật; dừng cho người dùng commit mock.

Không sửa contract schema/endpoint/example hoặc frontend/dist; không tạo peer
resource/handler/seed/asset. Không thay core để ép kiểm nếu cơ chế sẵn đã đúng.
Không chạy writer tests cũ ghi đè evidence P04/P07/P08/C1, dùng artifactfolder mới.
