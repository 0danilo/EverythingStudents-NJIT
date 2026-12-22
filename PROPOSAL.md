# EverythingStudents
**Danilo Fuentes · Solo**

EverythingStudents helps NJIT students compare campus recommendations, share affordable finds and use calculators for their major.

**Audience.** Commuters and residents who currently switch between group chats, maps and separate calculator sites.

**Main flow**

1. Enter housing, car access, school, major, starting year and semester.
2. Open a category and search by keyword or sort by rating or price.
3. Save a useful tip or add a recommendation with a short note.
4. Check the returned entry in the feed.

**Server.** GET /api/posts accepts an optional category and returns posts and sharing status. POST /api/posts validates category, title, note, price, rating and year, then returns the dated entry or an error.

**Minimum version.** A mobile-friendly NJIT directory on Vercel with a validated recommendation form, Express response and browser persistence. GitHub pushes trigger deployment.

**Priority order.** Search and price sorting, saved tips, personalized calculators, shared PostgreSQL recommendations, then major discussions. I am responsible for all features. Browser storage is my primary advanced feature.

**Main screen sketch**

| EverythingStudents | Theme | My profile |
| --- | --- | --- |
| Campus feed | Calculators | Major chat |
| Welcome to NJIT | Add recommendation | Saved |
| Search tips | Sort by | Rating |
| Study spot | Lunch deal | Class tip |

**Risk.** Hosting may prevent a shared database connection. Without a database URL the server validates tips and the browser saves them locally. The interface labels that mode. Student price reports are dated and examples are marked.
