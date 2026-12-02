# INDEX-PA02-M2 — mock/seed catalogue presentation

Lê Thái Vinh —24120157—M01/#25,02/12/2026. HEAD/contract thật:
`61b508617b5d5102b662293050bfb77acaad2657`, Vinh_issue. Status/diff/staging
sạch trước sửa. Contract và ChangesC1 đã nằm trong commit trước implementation.
Không commit/push/merge/đổi nhánh/Gitconfig hoặc cài dependency.

## Kết quả và files

- `mock/data/catalogue.json`: metadata đúng toàn bộ normal example của
  committedcontract,27photos tổng(24thêm),3slides/cặpPolaroid/notes/3albums/
  9spreads18pages/video/poster và fields3Package. Packages vẫn một normalized
  array, services không chứa bản packages thứhai; internalprice do loader tính.
- `mock/handlers/catalogue.mjs`: project thêm presentation từ cùng state.
  Server không đọc contract/HTML runtime; một dữ liệuRAM/usersstore như cũ.
  Auth/core/modes/state/users và tất cả resourcepeer giữ nguyên.
- `mock/README.md`, `FRONTEND.md`, handoff và hai rootlogs; chỉ appendChanges
  vào02-catalogue/APIindex. Không đổi endpoint/schema/example để épcode chạy.
- Evidence/testtools trong thư mục này; không thay artifactsP04/P07/P08/C1.
  Snapshot459trackedfiles trước sửa và verify kiểm mọi file ngoài phạmvi.

Responsegiá/quota/IDs cũ không đổi. Metadata ảnh/alt/caption/credit kíchthước
27WebP và thứtự từngtrang/slideshow đốichiếu C1assetinventory/PA02structure.
Video/poster nguyênfile1280×720/10s;7sourcePhotoIds. Giữ creator=null theocontract,
không tự tạoasset/bịa người tạo. Nguồn/quyền đã ghi trong C1 không thay đổi.

## Kiểm HTTP và auth

Lệnh đã chạy: Node24.14.1 cósẵn,
`node --test --test-reporter=tap checks/pa3/vinh/index-pa02-mock/http.test.mjs`.

RED trước source:8ca,6fail đúng thiếu metadata,2caauth/error cũđạt; red.tap và
http-red-results.json/http-red.log giữ nguyên. GREEN: **8/8**,7ca HTTP +1unit
nestedprojection,0fail/skip;30HTTPcalls/loglines. Không fixtures response cho
HTTP. Fullnormal/emptyresponse đã lưu catalogue-normal.json/catalogue-empty.json.

| Phép kiểm | Kết quả |
| --- | --- |
| normal, public/invalidBearer |200bằng toàn committedexample;≈150ms/no-store/JSON;query400/fieldErrors vàmethod405/Allow giữ nguyên |
| sharedcatalogue/RAM | đảo thứtựalbum trong RAMthửnghiệm thấy ngay quaHTTP; statefreshreset; packageprice nội bộ1800000/null không ròJSON; không store thứ2 |
| empty HTTP | top/nested sourcePhotoIds[],slides[],albums[]; videoobject/scalars/creatornull còn; login/me không đổi; cùng state normal đọc lại đủdata |
| nestedprojection unit | applyMode trên album/spread/page đã load từseed thật: spreads/pages/photoIds[] khôngmutate; video=null giữnull; đây không phải HTTPendpoint khác |
| slow HTTP | catalogue/me thànhcông sau≈2s, token vẫn nhận; schema catalogue giữ nguyên |
| error HTTP | catalogue/me500MOCK_ERROR đúngshape; login vẫn200 hoặc400fieldErrors/401 theoinput, không giả thànhcông |
| CLIrestart thật | login5accounts/4roles; dừng process thuộc test, mởprocessmới,5token cũ GETme200 và đúnguser/role |
| authsharedusers/validation | missing/forgedtoken401,clientrole400; đổi role của usercũ trongRAM→međọc đúng, khôi phục saukiểm |

Tất cả server dùng PORT0 trênloopback, đóng đúngprocess tựmở; không lấyport3001
hoặc dừngserver của người dùng. Không npm install. http-results.json lưu timings/
status/scope; http-live.log mỗirequest method/path/status.

## Checker nguyên bản và regression

Chạy runner `checks/pa3/vinh/index-pa02-mock/checker.mjs` bằng Node24.22.1 đã có:
`C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe`.
Runner gọi nguyên tools/contract-check.mjs, checksum bằng file củađề, không sửa.
Node24.22.1 dùng lại runtime ổn định đã kiểm P04; không đổi PATH/install.

- Auth01 **9/9**, catalogue02 **2/2**, strictvalues,0FAIL,exit0.
- Cùng freshnormal mockPORT0 qua auth→catalogue, không restart giữa files;
  README được checker đọc trước và không có HTTPexample.
- --only từngM01file bỏ globalcoverage; endpointindex có21dòng, resourceM02/M03
  chưa local. Đây không phải toànAPI hoặc fullchecker ba gói đạt.
- Lệnh thực tế/stdout/JSON trongchecker-results.json vàchecker-01-auth.*,
  checker-02-catalogue.*, logserver checker-live.log.

Regression: `node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs
checks/pa3/vinh/p06-core.test.mjs checks/pa3/vinh/p07-core.test.mjs
checks/pa3/vinh/p08-core.test.mjs` → **28/28**,0fail/skip, regression.tap. Đây là
unit API/auth/model/paths, không nhận đã kiểmUI mới bằng browser.

## Phạm vi, review và phần chưa làm

`python checks/pa3/vinh/index-pa02-mock/verify.py` với Python/Pillow sẵn có:
**6nhóm đạt**. HEAD/branch/staging/sourcefrontend/dist/assets/auth/core/modes/
peer/evidencecũ giữ nguyên; contract chỉ appendChanges, normalexamplekhôngđổi;
seedprojected/HTTPexact; assets/dimensions/thứtự; checkeroriginal; prompt2035ký
tự đúngbảnthật/timestampViệtNam và prefixentries/log/handoff giữ đủ. gitdiffcheck
exit0. verification.json/static.txt ghi scope/26publicassetcopies cònthiếu.

Reviewagent readonly tựassert projectedJSON/assetshash/ref nhưsourceC1 không
finding; đọc suiteoutput, không rerunwriter. [Review](review.md) không phải
Nguyên/Tân approval hoặc baseline ba gói. Không tựchấmđiểm/ghiPO/Done.

**NOT RUN/còn thiếu:**

- 24ảnh +MP4+poster cầncopy vào /shared/ ởphasefrontend. Filegốc đãcó/hashđúng,
  không tạoassetthiếu; không claim metadataURL đã đượcfrontend hiệnphục vụ.
- Frontend chuyểnUI/focusfix/video/slideshow/album/dialog/360–768–1280/browser/
  buildpreview/renderedHTML/W3C mới chưa thựchiện vì ngoài scope. Sourceclient
  vàdist khôngđổi; ảnh C1 chỉ làbaseline, không proof chuyểnUI hoàn tất.
- ChatM02/G6Customer–Admin/G11/booking/payment/jobs/gallery/sharedpeer/fullAPI
  cònthiếuhandler/contract ởcheckout. Giữ blockerP08 tênnhânsự/phòng, không tự
  thêm metadata vào catalogue để thay schema proposal hoặc nhận codepeer chạy.

Vinh kiểm diffseed/handler/Changes và bảngmappingAPI, tựcommit bằngDesktop:
`feat(mock): serve PA02 catalogue presentation metadata`.
Sau Vinh xác nhận SHA mock và yêu cầu frontend mới chuyểnUI. Không đổi Git
hoặc viếtconsumer trướccheckpoint. [Handoff](../../../../docs/handoffs/vinh.md#pa3-m01-index-pa02-m2).
