# Production test log

https://everything-students-njit.vercel.app · December 21, 2026 · c7b9fca · Chrome on Windows · browser-only storage. Record actual results after testing on Vercel. Include failure, fix and retest details.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| 1 | Profile | Choose commuter, car, NJIT, major, current year, Fall. Save and reload. | Profile restored, gas shortcut present. | Pass. SDET, Year 1, Commuter and Gas shortcut after reload. |
| 2 | Profile edit | Switch to dorm, no car, Spring and prior year. | Dorm shortcut and updated year. | Pending |
| 3 | Profile validation | Try blank major, < tag, future year and blank year separately. | Invalid input blocked. | Partial. Blank major blocked. Other cases pending. |
| 4 | Food | Post lunch, rating 4, $7.50 and a short note. | Returned tip shows correct price and stars. | Pass in browser-only mode. Test lunch returned $7.50 and 4/5. |
| 5 | Gas | Enter a station, price 3.25, rating and note. Try zero and 21. | Valid price accepted. Others rejected. | Pending |
| 6 | Dorm | Enter lamp and store, $10, rating, note. Try negative and blank price. | Only valid deal accepted. | Pending |
| 7 | Study and Classes | Post a room and a course separately, each with rating and note. | No price field. Correct category. | Pending |
| 8 | Text validation | Try whitespace in title and note separately, angle brackets and >240 characters. | Inline error or length cap. | Pending |
| 9 | GET /api/posts | Open /api/posts then ?category=Study then ?category=Bad. | JSON 200 for first two, 400 for last. | Pending |
| 10 | POST /api/posts | Inspect Network during valid post, then submit whitespace note. | 200 or 201 with id, then 400 with error. | Browser showed the server error for spaces and accepted a corrected note. Network inspection pending. |
| 11 | Malformed input | Send invalid JSON and a 5 KB JSON note to POST /api/posts via an API client. | 400 then 413. | Pending |
| 12 | Ratings | Send rating 0, 6 and 2.5 via API client. | 400 each time. | Pending |
| 13 | Search | Search Quiet, a nonsense string, then clear. | Matching card, empty state, full feed. | Pass. Quiet matched the library, xyzzy123 returned no matches, clearing restored the cards. |
| 14 | Sort | Add two real test entries at 3.19 (3 stars) and 3.29 (4 stars) in a test browser. Select lowest price on Gas, then top rated. | 3.19 before 3.29, then highest stars first. Examples hidden. | Pending |
| 15 | Saved | Star a study tip. Refresh Saved. Unstar it. | Persists until removed. | Pass. Quiet library floor restored on reload and removed on second star click. |
| 16 | Theme | Toggle twice with reload between toggles. | Theme restored each time. | Pending |
| 17 | Grades | Use 80,85,25 then 80,85,0. | 100% needed then positive-weight warning. | Pass. 100.00% needed, then positive weight warning. |
| 18 | Formulas | Try 1 MiB, 2 A and 3 ohms, 60 miles at 30 MPG and $3, 20 m in 4 s. | 1048576 bytes, 6 V, $6 and 5 m/s. | Pass. 1,048,576 bytes, 6.000 V, $6.00 and 5.00 m/s. |
| 19 | Calculator errors | Try negative, blank and zero divisors. | No invalid or infinite result. | Zero MPG and zero time both produced warnings. Blank and negative pending. |
| 20 | Major chat | Post a message, try blank message, change major and refresh. | Only valid message saved, hidden for other major. | Pending |
| 21 | Storage | Post and reload. Compare with another browser. | Shared posts visible across browsers only when database enabled. | Pending |
| 22 | Mobile | At 375px check Home, Food, Study, Classes, Gas, Dorm, Calculators, Chat, Saved, both dialogs and nav. | Readable and usable with no page overflow. | Pending |
| 23 | Deployment | Push a genuine update and check production URL. | Production updates automatically. | Pending |

## Separate local checks
Chrome file preview showed all six profile fields, dashboard and example cards. Final grade calculation with 80, 85 and 25 returned 100.00% needed. These are not deployed checks.

## Automated checks
GitHub Actions passed the Node test suite for commit 97f6497, including GET and POST, invalid fields, malformed JSON and oversized bodies. The job flagged older action runtimes. These tests do not exercise a production database.
