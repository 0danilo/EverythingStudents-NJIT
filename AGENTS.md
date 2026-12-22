# EverythingStudents
Danilo Fuentes · Solo NJIT student project

NJIT students can share study areas, course tips, meals, fuel prices and dorm bargains. They can save tips, compare prices, use calculators and post to a major-specific discussion board. No Canvas integration.

- The server entry point is server.js in the repository root. Static files are in public.
- Use plain HTML, CSS and JavaScript without front-end frameworks.
- Read keys and passwords from environment variables. Never commit .env.
- Read the database connection string from process.env.DATABASE_URL. Parameterize SQL queries.
- If authentication is added, hash passwords with bcrypt and store sessions in the database, never in server memory.
- Use free plans only, no card, sensitive details or file uploads.
- Test on the deployment and record observed results. End each task with a commit and push.
- Prioritize deployment, server routes, core features and then advanced features. See PROPOSAL.md.
