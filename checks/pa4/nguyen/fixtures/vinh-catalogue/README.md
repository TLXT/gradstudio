# Catalogue owner reference — tests only

Copied byte-for-byte from TLXT/gradstudio, branch `Vinh_issues`, commit `50e3be9adac6d369666af0856401dc825e797d11`, path `server/src/modules/catalogue/`.

| File | SHA-256 of downloaded bytes |
| --- | --- |
| schema.sql | fc5fe2aea475e84f2fc2171271d9ede71a3de85e0c2abdb9be3c00ddf8b6f305 |
| seed.js | e7dd6ec1e1623e23dbcbb51f246bc29aea2d2dca3bdd06976636ae87285988f8 |
| data.json | c5e16769caebcf2f7074cf684441d49cfc85661881345676d34306a4a2564014 |

Used by isolated R2/R3 consumer tests to exercise the actual owner's PostgreSQL schema/seed. These files are not loaded by the production seed runner, not an alternative catalogue module, and not evidence of a reviewed/merged dependency. Do not edit this snapshot to make consumer tests pass. The data contains public demo catalogue content and resource metadata; the tests do not download its images/fonts/video.

Nguyên's fixtures create these tables after resetting the disposable test DB and run this exact seed with its transaction client. Production integration must use Vinh's actual module. A new owner revision needs a new provenance decision, not a silent snapshot rewrite.
