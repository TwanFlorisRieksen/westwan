# Standard Basis — Static + GitHub + Netlify + Decap CMS + OAuth (zonder Netlify Identity)

Dit is jouw herbruikbare basis voor klantwebsites:
- HTML/CSS/JS/JSON (geen build nodig)
- Decap CMS (overzichtelijk menu)
- GitHub OAuth via Netlify OAuth provider (zonder Netlify Identity)

## Per klant instellen
1) Pas `admin/config.yml` aan:
- `repo: REPLACE_OWNER/REPLACE_REPO` → bijv. `KlantNaam/website`
- `branch: main` (of `master`)

2) Deploy op Netlify:
- Publish directory: `.`
- Build command: leeg

3) OAuth (GitHub) voor CMS-login:
- GitHub OAuth App callback: `https://api.netlify.com/auth/done`
- Netlify: Project configuration → Access & security → OAuth → Install provider → GitHub

4) Open CMS:
- `/admin/`

Laatste update: 2025-12-27


Tip: Decap CMS is gepind op 3.9.0 (Nov 2025) zodat updates niet onverwacht iets breken.
