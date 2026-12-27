# ACADNEX: deploy
1. Neon console: create a project, run schema.sql in the SQL Editor, copy the connection string.
2. Get an API key at console.groq.com.
3. Push this folder to GitHub, then import it in Vercel.
4. In Vercel add: DATABASE_URL, GROQ_API_KEY, AUTH_SECRET (32+ random characters), GROQ_MODEL (optional).
5. Deploy. Then register, take a test, ask the tutor.

## Admin
Set ADMIN_USERNAME, ADMIN_PASSWORD (12+ characters) and ADMIN_EMAIL (payment alerts) in Vercel, then log in with them.
Open /admin. Upload only questions you have permission to use, as a list:
[{"exam":"JAMB","subject":"Physics","year":2019,"question":"...","options":["a","b","c","d"],"answer":0,"explanation":"..."}]

## Starter content
Run seed.sql once, after schema.sql. Check it before launch.

## Brevo
Add BREVO_API_KEY (an API key, not the SMTP key) and BREVO_SENDER (a sender verified in Brevo) in Vercel.
