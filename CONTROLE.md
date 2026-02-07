# Controlelijst (quick QA)

## Content & CMS
- [ ] Alle pagina’s laden zonder CMS-login (pure JSON).
- [ ] `/admin` werkt (GitHub OAuth) en edits schrijven naar `content/*.json`.
- [ ] Afbeeldingen zijn via CMS uploadbaar (`assets/img/uploads`).

## Navigatie
- [ ] Menu links werken (desktop + mobile).
- [ ] Footer links naar Privacy + Cookies werken.

## Contact
- [ ] Validatie werkt (naam/email/bericht).
- [ ] Netlify submission komt binnen.
- [ ] Resend confirm-mail wordt verstuurd (function).
- [ ] Redirect naar `/bedankt` werkt.

## SEO/Tracking
- [ ] GA (G-E6L1GF4THQ) aanwezig op alle pagina’s.
- [ ] Title/meta description logisch (geen lege titles).
- [ ] (optioneel) Canonical werkt zodra `site_url` + `page.slug` is ingevuld.

## Performance
- [ ] Animaties stoppen netjes bij `prefers-reduced-motion`.
- [ ] Geen console errors op live URL.
