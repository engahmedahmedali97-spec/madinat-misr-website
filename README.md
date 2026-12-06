# Madinat Misr Digital Solutions - website

Static, bilingual (Arabic default, English) multi-page site. No build step, no framework.
Deploys on Vercel as-is.

## Structure
- `/index.html` home
- `/services/index.html` + one page per service (business-development, digital-marketing, team-outsourcing, sales, b2b)
- `/work/index.html` clients index with sector filter; `/work/client.html?c=slug` reusable client page
- `/about.html`, `/quote.html`, `/contact.html`, `/careers.html`, `/privacy.html`, `/terms.html`, `/thank-you.html`

## Editing
- All copy, both languages: `assets/js/content.js`
- Phone / email / Supabase keys: `config.js`
- Clients: `data/clients.json` (copy one block, change the slug; the page appears automatically)
- Styles: `assets/css/site.css`

## Leads
Forms post to Supabase when `supabaseUrl` and `supabaseAnonKey` are set in `config.js`.
Without keys every form opens WhatsApp with the request pre-filled, so no lead is lost.
