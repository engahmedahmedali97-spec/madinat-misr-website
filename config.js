/* Site settings. Change phone / email / Supabase keys here only. */
window.SITE_CONFIG = {
  /* Where a FORM submission is sent (the WhatsApp button a visitor gets when the
     backend is not configured). The business number, digits only.
     Printed contact links and the floating WhatsApp button are in the pages and
     site.js, not here. */
  whatsapp: "201006993222",
  phone: "01006993222",
  email: "info@madinatmisr.com",
  /* Supabase (free): Project Settings > API. Leave empty to send every form to WhatsApp only. */
  supabaseUrl: "",
  supabaseAnonKey: "",
  leadsTable: "leads",
  /* Google Apps Script web app URL: appends each lead to the Google Sheet and emails info@madinatmisr.com.
     Setup steps: docs/google-sheet-email-ar.md. Leave empty to skip. */
  sheetWebhook: "https://script.google.com/macros/s/AKfycbz7wMBI6-G3rp2NoXV9V61isgyh-b9filg9IzlzpxWdDXZgJKQdimjiEHT2xwJ3oaiy/exec",
  careersTable: "applications"
};
