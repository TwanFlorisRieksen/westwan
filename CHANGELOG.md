# Changelog (max 20 bullets)

- Alle teksten overgezet uit de oude site via `content/*.json` (Home, Diensten, Werkwijze, Projecten, Contact, Privacy, Cookies, Site).
- Nieuwe pagina toegevoegd: `werkwijze.html` + renderlogica in `assets/js/content.js`.
- Nieuwe pagina toegevoegd: `bedankt.html` + `content/bedankt.json` (JSON-driven, CMS-beheerbaar).
- Privacy en cookies renderen nu ook het oude formaat (`intro` + `sections`) zonder hardcoded tekst.
- SEO: titles en meta description worden nu consistent uit JSON gezet (met veilige fallbacks).
- SEO: canonical support (optioneel via JSON + `site.seo.site_url`).
- SEO: JSON-LD toegevoegd (Organization + WebPage, neutraal).
- Google Analytics snippet (G-E6L1GF4THQ) toegevoegd aan alle pagina’s.
- Netlify Functions map toegevoegd: `netlify/functions/send-confirmation.js` (Resend bevestigingsmail).
- `netlify.toml` uitgebreid met functions-config + clean-URL redirects (incl. /werkwijze en /bedankt).
- Contactformulier aangepast zodat het compatibel is met `assets/js/contact-form.js` (veld-namen: `naam`, `email`, `bericht`).
- `assets/js/contact-form.js` toegevoegd en gekoppeld op de contactpagina.
- Scroll-reveal animaties geoptimaliseerd (unobserve + reduced-motion).
- CMS config opnieuw opgezet: `admin/config.yml` matcht je JSON-structuren (incl. privacy/cookies).
- Kleine CSS additions voor nieuwe componenten (chips, bullets, cta-band, sr-only).
