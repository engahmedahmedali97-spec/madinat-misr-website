/* Inline validation + submit for quote, contact and careers forms. */
(function () {
  var CFG = window.SITE_CONFIG || {};
  var WA = CFG.whatsapp || "201006993222";

  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function isPhone(v) { var d = digits(v); return d.length >= 10 && d.length <= 15; }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()); }

  function setError(field, msg) {
    var wrap = field.closest(".field");
    var err = wrap ? wrap.querySelector(".err") : null;
    if (wrap) wrap.classList.toggle("invalid", !!msg);
    if (err) err.textContent = msg || "";
  }

  function validate(form, type) {
    var d = window.COPY[window.__lang()];
    var msgs = type === "career" ? d.quote : d.quote;
    var ok = true;
    var checks = [
      ["name", function (v) { return v.trim().length >= 2; }, msgs.errRequired],
      ["phone", function (v) { return isPhone(v); }, msgs.errPhone],
      ["email", function (v) { return !v.trim() || isEmail(v); }, msgs.errEmail],
      ["message", function (v) { return type === "quote" ? true : v.trim().length >= 5; }, msgs.errRequired]
    ];
    if (type === "career") checks[2] = ["email", function (v) { return isEmail(v); }, msgs.errEmail];
    checks.forEach(function (c) {
      var el = form.querySelector('[name="' + c[0] + '"]');
      if (!el) return;
      var good = c[1](el.value || "");
      if (!good) ok = false;
      setError(el, good ? "" : c[2]);
    });
    var svc = form.querySelector('[name="service"]');
    if (svc && type === "quote") { var g = !!svc.value; if (!g) ok = false; setError(svc, g ? "" : msgs.errRequired); }
    var role = form.querySelector('[name="role"]');
    if (role) { var g2 = !!role.value; if (!g2) ok = false; setError(role, g2 ? "" : msgs.errRequired); }
    return ok;
  }

  function payload(form, type) {
    var data = { form: type, lang: window.__lang(), page: location.pathname, created_at: new Date().toISOString() };
    Array.prototype.slice.call(form.elements).forEach(function (el) {
      if (el.name && el.type !== "submit") data[el.name] = (el.value || "").trim();
    });
    return data;
  }

  function waLines(data, type) {
    var lines = [];
    lines.push((type === "career" ? "Application: " : "Website request: ") + (data.service || data.role || ""));
    lines.push("Name: " + (data.name || ""));
    lines.push("Phone: " + (data.phone || ""));
    if (data.email) lines.push("Email: " + data.email);
    if (data.company) lines.push("Company: " + data.company);
    if (data.budget) lines.push("Budget: " + data.budget);
    if (data.timeline) lines.push("Timeline: " + data.timeline);
    if (data.experience) lines.push("Experience: " + data.experience);
    if (data.message) lines.push("Message: " + data.message);
    return lines;
  }
  function waText(data, type) { return encodeURIComponent(waLines(data, type).join("\n")); }

  /* No backend configured, or it refused: never claim it was sent. */
  function showFallback(form, data, type) {
    var d = window.COPY[window.__lang()];
    var st = form.querySelector(".form-status");
    if (st) { st.className = "form-status bad"; st.textContent = d.quote.fallback; }
    var box = form.querySelector(".form-fallback");
    if (!box) { box = document.createElement("div"); box.className = "form-fallback"; form.appendChild(box); }
    var subj = (type === "career" ? "Job application" : "Website message") + (data.role ? ": " + data.role : "");
    var wa = "https://wa.me/" + WA + "?text=" + waText(data, type);
    var mail = "mailto:" + (CFG.email || "info@madinatmisr.com") + "?subject=" + encodeURIComponent(subj) +
      "&body=" + encodeURIComponent(waLines(data, type).join("\n"));
    box.innerHTML = '<a class="btn" target="_blank" rel="noopener" href="' + wa + '">' + d.quote.waBtn +
      '</a><a class="btn outline" href="' + mail + '">' + d.quote.mailBtn + "</a>";
    if (st && st.scrollIntoView) st.scrollIntoView({ block: "center" });
  }

  function status(form, msg, kind) {
    var el = form.querySelector(".form-status");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "form-status" + (kind ? " " + kind : "");
  }

  function supa(data, table) {
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.fetch) return Promise.resolve(false);
    return fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + table, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CFG.supabaseAnonKey,
        Authorization: "Bearer " + CFG.supabaseAnonKey,
        Prefer: "return=minimal"
      },
      body: JSON.stringify(data)
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  /* Apps Script answers a POST with a 302 to script.googleusercontent.com,
     which fetch follows on its own. Count it as sent only when it says so. */
  function sheet(data) {
    if (!CFG.sheetWebhook || !window.fetch) return Promise.resolve(false);
    return fetch(CFG.sheetWebhook, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data)
    }).then(function (r) {
      if (!r.ok) return false;
      return r.text().then(function (t) {
        try { return JSON.parse(t).ok !== false; } catch (e) { return true; }
      });
    }).catch(function () { return false; });
  }

  function send(data, table) {
    return Promise.all([supa(data, table), sheet(data)]).then(function (r) {
      if (!r[0] && !r[1]) throw new Error("no-backend");
      return true;
    });
  }

  function initForms() {
    Array.prototype.slice.call(document.querySelectorAll("form[data-form]")).forEach(function (form) {
      if (form.__bound) return;
      form.__bound = true;
      var type = form.getAttribute("data-form");
      var d = window.COPY[window.__lang()];

      form.addEventListener("input", function (e) {
        if (e.target.closest(".field") && e.target.closest(".field").classList.contains("invalid")) {
          var wrap = e.target.closest(".field");
          wrap.classList.remove("invalid");
          var err = wrap.querySelector(".err");
          if (err) err.textContent = "";
        }
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validate(form, type)) {
          var first = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
          if (first) first.focus();
          return;
        }
        var data = payload(form, type);
        var table = type === "career" ? (CFG.careersTable || "applications") : (CFG.leadsTable || "leads");
        status(form, d.quote.sending, "");
        send(data, table).then(function () {
          location.href = "/thank-you.html?type=" + type;
        }).catch(function () {
          showFallback(form, data, type);
        });
      });
    });
  }

  window.initForms = initForms;
  /* site.js renders the page while this file is still loading, so its
     window.initForms() call finds nothing to bind. Bind here once the DOM is
     ready; the __bound flag keeps it from binding twice. */
  if (document.readyState !== "loading") initForms();
  else document.addEventListener("DOMContentLoaded", initForms);
})();
