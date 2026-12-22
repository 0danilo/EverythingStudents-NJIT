# Production test log

https://everything-students-njit.vercel.app · December 21, 2026 · c7b9fca · Chrome on Windows · browser-only storage. Manual checks and [API checks](https://github.com/0danilo/EverythingStudents-NJIT/actions/runs/50963110351) were followed by [browser checks and screenshots](https://github.com/0danilo/EverythingStudents-NJIT/actions/runs/50963565019) on the same app code before enabling shared storage. Automated tests are distinct from manual verification.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| 1 | Profile | Choose commuter, car, NJIT, major, current year, Fall. Save and reload. | Profile restored, gas shortcut present. | Pass. SDET, Year 1, Commuter and Gas shortcut after reload. |
| 2 | Profile edit | Switch to dorm, no car, Spring and prior year. | Dorm shortcut and updated year. | Pass. Dorm, no car, prior Spring restored Year 2 and Dorm shortcut. |
| 3 | Profile validation | Try blank major, < tag, future year and blank year separately. | Invalid input blocked. | Pass. Blank major, angle bracket, future and blank years blocked. |
| 4 | Food | Post lunch, rating 4, $7.50 and a short note. | Returned tip shows correct price and stars. | Pass in browser-only mode. Test lunch returned $7.50 and 4/5. |
| 5 | Gas | Enter a station, price 3.25, rating and note. Try zero and 21. | Valid price accepted. Others rejected. | Pass with $3.19 and $3.29. Zero and 21 rejected. |
| 6 | Dorm | Enter lamp and store, $10, rating, note. Try negative and blank price. | Only valid deal accepted. | Pass. $10 accepted, negative and blank prices blocked. |
| 7 | Study and Classes | Post a room and a course separately, each with rating and note. | No price field. Correct category. | Pass. Both categories returned the entered note without price inputs. |
| 8 | Text validation | Try whitespace in title and note separately, angle brackets and >240 characters. | Inline error or length cap. | Spaces-only note rejected on all six forms. Title, angle brackets and length covered separately in Node tests. |
| 9 | GET /api/posts | Open /api/posts then ?category=Study then ?category=Bad. | JSON 200 for first two, 400 for last. | Pass. Production returned 200 for all seven lists and 400 for Bad. |
| 10 | POST /api/posts | Inspect Network during valid post, then submit whitespace note. | 200 or 201 with id, then 400 with error. | Pass via API client and browser. 200 with ID for valid local entry, 400 for whitespace. |
| 11 | Malformed input | Send invalid JSON and a 5 KB JSON note to POST /api/posts via an API client. | 400 then 413. | Pass. 400 and 413. |
| 12 | Ratings | Send rating 0, 6 and 2.5 via API client. | 400 each time. | Pass. Each returned 400. |
| 13 | Search | Search Quiet, a nonsense string, then clear. | Matching card, empty state, full feed. | Pass. Quiet matched the library, xyzzy123 returned no matches, clearing restored the cards. |
| 14 | Sort | Add two isolated browser test entries at 3.19 (3 stars) and 3.29 (4 stars) in a test browser. Select lowest price on Gas, then top rated. | 3.19 before 3.29, then highest stars first. Examples hidden. | Pass. Gas then Station B by price. Order reversed by rating. |
| 15 | Saved | Star a study tip. Refresh Saved. Unstar it. | Persists until removed. | Pass. Quiet library floor restored on reload and removed on second star click. |
| 16 | Theme | Toggle twice with reload between toggles. | Theme restored each time. | Pass. Dark persisted across reload and light restored. |
| 17 | Grades | Use 80,85,25 then 80,85,0. | 100% needed then positive-weight warning. | Pass. 100.00% needed, then positive weight warning. |
| 18 | Formulas | Try 1 MiB, 2 A and 3 ohms, 60 miles at 30 MPG and $3, 20 m in 4 s. | 1048576 bytes, 6 V, $6 and 5 m/s. | Pass. 1,048,576 bytes, 6.000 V, $6.00 and 5.00 m/s. |
| 19 | Calculator errors | Try negative, blank and zero divisors. | No invalid or infinite result. | Zero MPG and zero time both produced warnings. Blank and negative pending. |
| 20 | Major chat | Post a message, try blank message, change major and refresh. | Only valid message saved, hidden for other major. | Pass in browser-only mode. Blank rejected, message visible for CS and hidden for Biology. |
| 21 | Storage | Post and reload. Compare with another browser. | Shared posts visible across browsers only when database enabled. | Pending |
| 22 | Mobile | At 375px check Home, Food, Study, Classes, Gas, Dorm, Calculators, Chat, Saved, both dialogs and nav. | Readable and usable with no page overflow. | Pass. Chrome checked all nine routes at 375×812 and 1366×850 with overflow assertions and form interactions. |
| 23 | Deployment | Push a genuine update and check production URL. | Production updates automatically. | Pass. Vercel listed the new main commit as Ready after push. |

## Separate local checks
Chrome file preview showed all six profile fields, dashboard and example cards. Final grade calculation with 80, 85 and 25 returned 100.00% needed. These are not deployed checks.

## Automated checks
GitHub Actions passed the Node test suite for commit 97f6497, including GET and POST, invalid fields, malformed JSON and oversized bodies. The job flagged older action runtimes. These tests do not exercise a production database.
