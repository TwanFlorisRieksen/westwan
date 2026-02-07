# Setup checklist (GitHub + Netlify + OAuth + CMS)

## 1) GitHub
- Maak een nieuwe repository aan (leeg).
- Upload alle bestanden uit deze ZIP naar de root van de repo (geen extra map eromheen).
- Check dat `admin/config.yml` de juiste repo invulling heeft:
  - `repo: <OWNER>/<REPO>`
  - `branch: main`

## 2) Netlify
- New site from Git → koppel aan je GitHub repo.
- Build settings:
  - Build command: leeg
  - Publish directory: `.`

## 3) Netlify Functions (Resend)
- In Netlify → Site configuration → Environment variables:
  - Zet exact dezelfde env vars als je oude site gebruikte voor Resend (bijv. API key + from/to instellingen).
- Check dat `netlify.toml` bevat:
  - `[functions] directory = "netlify/functions"`

## 4) Decap CMS (GitHub OAuth, geen Netlify Identity)
- Zorg dat je GitHub OAuth app / provider setup hetzelfde is als je standaard basis-template vereist.
- Test `/admin`:
  - login
  - wijzig een tekstveld
  - publiceer
  - check of de JSON in `content/` daadwerkelijk wijzigt

## 5) Post-deploy checks
- Formulier:
  - verstuur testbericht
  - check Netlify Forms submission
  - check bevestigingsmail (Resend function)
  - check redirect naar `/bedankt`
- SEO:
  - check title + meta description op meerdere pagina’s
  - (optioneel) vul `content/site.json → seo.site_url` in voor canonical/JSON-LD URLs
