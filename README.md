# EverythingStudents

Danilo Fuentes · NJIT · Solo project

Campus recommendations, a major discussion board, saved tips and academic calculators. No Canvas connection. [Live site](https://everything-students-njit.vercel.app/) · [Repository](https://github.com/0danilo/EverythingStudents-NJIT)

## Run in VS Code
Open this folder. With Node.js 22 or newer, run these commands in the integrated terminal.

~~~sh
npm install
npm test
npm start
~~~

Visit http://localhost:3000. Opening public/index.html directly provides a browser-only preview without Express. Browser storage is separate for each origin.

## Deploy
The Vercel Hobby project uses the main branch, repository root and Express preset. Leave build and output overrides empty. Use only a free personal plan. Verify /api/posts returns JSON and the home page loads. Check automatic deployments after each push.

Production uses Neon PostgreSQL in Washington, D.C. (iad1). The database is connected to production only. For another deployment, attach a free PostgreSQL database to this project with DATABASE_URL in Vercel environment settings, then redeploy. Never paste the URL into source code. Locally, set DATABASE_URL in the process environment before starting Node. The database role needs permission to create campus_posts on first access. Use the provider's TLS-enabled connection string.

Without DATABASE_URL the server validates submissions and returns them for local browser storage. Local tips do not migrate when enabling shared mode. If a configured database fails, the API reports an error. Chat is public, filtered by major and manually refreshed. No login or identity checks. Only the latest 300 entries are loaded per query. Saved stars reference loaded entries. Before a broader rollout add moderation, deletion and rate limits.

## Walkthrough
public/app.js builds a recommendation, sends JSON to POST /api/posts and checks the response. server.js validates values, rejects malformed or oversized input and optionally inserts a parameterized row. The page then reloads the selected category using GET /api/posts and renders text safely. Example entries are illustrative, never live price quotes.

See TESTING.md for deployed checks and COURSEWORK.md for report and demo preparation. Run npm test for the isolated local server suite. Pushes to main also check the live URL using checks/production.js and checks/screens.js. The live URL can still serve the preceding commit until Vercel finishes building. Browser tests skip public submissions when shared storage is active.
