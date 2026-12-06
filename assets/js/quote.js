/* Multi-step, service-specific quote form. */
(function () {
  var CFG = window.SITE_CONFIG || {};
  var WA = CFG.whatsapp || "201006993222";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function isPhone(v) { var n = digits(v); return n.length >= 10 && n.length <= 15; }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()); }

  function init() {
    var root = document.getElementById("quote-app");
    if (!root || root.__bound) return;
    root.__bound = true;

    var d = window.COPY[window.__lang()];
    var q = d.quote;
    var params = new URLSearchParams(location.search);
    var startSlug = params.get("service") || "";
    var state = { step: 0, service: q.specs[startSlug] ? startSlug : "", vals: {} };

    function specs() { return q.specs[state.service] || []; }
    function serviceLabel(slug) {
      var s = d.home.services.filter(function (x) { return x.slug === slug; })[0];
      return s ? s.t : q.otherService;
    }
    function totalSteps() { return 3; }

    function fieldValue(name) { return state.vals[name] || ""; }

    function optionsMarkup(f) {
      var v = state.vals[f.name];
      if (f.t === "check") {
        var arr = Array.isArray(v) ? v : [];
        return '<div class="chips-check">' + f.opts.map(function (o) {
          var on = arr.indexOf(o) >= 0;
          return '<label class="opt' + (on ? " on" : "") + '"><input type="checkbox" name="spec_' + esc(f.name) + '" value="' + esc(o) + '"' + (on ? " checked" : "") + ">" + esc(o) + "</label>";
        }).join("") + "</div>";
      }
      if (f.t === "radio") {
        return '<div class="chips-check">' + f.opts.map(function (o) {
          return '<label class="opt' + (v === o ? " on" : "") + '"><input type="radio" name="spec_' + esc(f.name) + '" value="' + esc(o) + '"' + (v === o ? " checked" : "") + ">" + esc(o) + "</label>";
        }).join("") + "</div>";
      }
      if (f.t === "select") {
        return '<select name="spec_' + esc(f.name) + '"><option value="">' + esc(q.ui.choose) + "</option>" + f.opts.map(function (o) {
          return '<option value="' + esc(o) + '"' + (v === o ? " selected" : "") + ">" + esc(o) + "</option>";
        }).join("") + "</select>";
      }
      if (f.t === "area") {
        return '<textarea name="spec_' + esc(f.name) + '" rows="3" placeholder="' + esc(f.ph || "") + '">' + esc(v) + "</textarea>";
      }
      return '<input type="text" name="spec_' + esc(f.name) + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || "") + '">';
    }

    function stepService() {
      var svcOpts = d.home.services.map(function (s) {
        return '<option value="' + esc(s.slug) + '"' + (state.service === s.slug ? " selected" : "") + ">" + esc(s.t) + "</option>";
      }).join("") + '<option value="other"' + (state.vals.serviceRaw === "other" ? " selected" : "") + ">" + esc(q.otherService) + "</option>";
      var body = '<div class="field"><label for="q-svc">' + esc(q.f.service) + "</label>" +
        '<select id="q-svc" name="service"><option value="">' + esc(q.ui.choose) + "</option>" + svcOpts + "</select><span class=\"err\"></span></div>";
      if (state.service) {
        body += specs().map(function (f) {
          return '<div class="field"><label>' + esc(f.label) + "</label>" + optionsMarkup(f) + '<span class="err"></span></div>';
        }).join("");
      }
      return body;
    }

    function stepBudget() {
      var b = '<div class="field"><label for="q-budget">' + esc(q.f.budget) + '</label><select id="q-budget" name="budget"><option value="">' + esc(q.ui.choose) + "</option>" +
        q.budgets.map(function (x) { return '<option value="' + esc(x) + '"' + (fieldValue("budget") === x ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + '</select><span class="err"></span></div>';
      b += '<div class="field"><label for="q-timeline">' + esc(q.f.timeline) + '</label><select id="q-timeline" name="timeline"><option value="">' + esc(q.ui.choose) + "</option>" +
        q.timelines.map(function (x) { return '<option value="' + esc(x) + '"' + (fieldValue("timeline") === x ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + '</select><span class="err"></span></div>';
      b += '<div class="field"><label for="q-notes">' + esc(q.f.message) + '</label><textarea id="q-notes" name="notes" rows="4">' + esc(fieldValue("notes")) + '</textarea><span class="err"></span></div>';
      b += '<p class="note">' + esc(q.ui.promise) + "</p>";
      return b;
    }

    function stepDetails() {
      var v = state.vals;
      return '<div class="row"><div class="field"><label for="q-name">' + esc(q.f.name) + '</label><input id="q-name" name="name" type="text" autocomplete="name" value="' + esc(v.name || "") + '"><span class="err"></span></div>' +
        '<div class="field"><label for="q-company">' + esc(q.f.company) + '</label><input id="q-company" name="company" type="text" autocomplete="organization" value="' + esc(v.company || "") + '"><span class="err"></span></div></div>' +
        '<div class="row"><div class="field"><label for="q-phone">' + esc(q.f.phone) + '</label><input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" value="' + esc(v.phone || "") + '"><span class="err"></span></div>' +
        '<div class="field"><label for="q-email">' + esc(q.f.email) + '</label><input id="q-email" name="email" type="email" autocomplete="email" dir="ltr" value="' + esc(v.email || "") + '"><span class="err"></span></div></div>' +
        '<p class="note">' + esc(q.privacy) + ' · <a href="/privacy.html" style="color:var(--maroon)">' + esc(d.legal.privacyH) + "</a></p>";
    }

    function render() {
      var stepNames = q.steps;
      var pct = Math.round(((state.step + 1) / totalSteps()) * 100);
      var body = state.step === 0 ? stepService() : state.step === 1 ? stepBudget() : stepDetails();
      var back = state.step > 0 ? '<button class="btn outline" type="button" data-back>' + esc(q.ui.back) + "</button>" : "";
      var next = state.step < totalSteps() - 1
        ? '<button class="btn" type="button" data-next>' + esc(q.ui.next) + "</button>"
        : '<button class="btn" type="submit">' + esc(q.ui.submit) + "</button>";
      root.innerHTML =
        '<div class="qhead"><p class="qstep-label">' + esc(q.ui.step) + " " + (state.step + 1) + " " + esc(q.ui.of) + " " + totalSteps() + " · " + esc(stepNames[state.step]) + "</p>" +
        '<div class="qbar"><span style="width:' + pct + '%"></span></div></div>' +
        '<form class="form" data-quote-form novalidate>' + body +
        '<div class="qnav">' + back + next + "</div>" +
        '<p class="form-status" role="status"></p></form>';
      bind();
    }

    function collect() {
      var form = root.querySelector("form");
      Array.prototype.slice.call(form.querySelectorAll("[name]")).forEach(function (el) {
        var n = el.name;
        if (n.indexOf("spec_") === 0) {
          var key = n.slice(5);
          if (el.type === "checkbox") {
            var arr = state.vals["spec_" + key] || [];
            if (el.checked && arr.indexOf(el.value) < 0) arr.push(el.value);
            if (!el.checked && arr.indexOf(el.value) >= 0) arr.splice(arr.indexOf(el.value), 1);
            state.vals["spec_" + key] = arr;
          } else if (el.type === "radio") {
            if (el.checked) state.vals["spec_" + key] = el.value;
          } else {
            state.vals["spec_" + key] = el.value;
          }
        } else if (n === "service") {
          state.vals.serviceRaw = el.value;
        } else {
          state.vals[n] = el.value;
        }
      });
    }

    function setErr(el, msg) {
      var wrap = el.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("invalid", !!msg);
      var e = wrap.querySelector(".err");
      if (e) e.textContent = msg || "";
    }

    function validateStep() {
      var form = root.querySelector("form");
      var ok = true;
      if (state.step === 0) {
        var svc = form.querySelector('[name="service"]');
        if (!svc.value) { ok = false; setErr(svc, q.ui.required); }
        else setErr(svc, "");
        if (svc.value === "other") { state.service = ""; }
        specs().forEach(function (f) {
          var el = form.querySelector('[name="spec_' + f.name + '"]');
          if (!el) return;
          if (f.t === "select" || f.t === "radio" || f.t === "text" || f.t === "area") {
            if (f.required && !el.value) { ok = false; setErr(el, q.ui.required); } else setErr(el, "");
          }
        });
      } else if (state.step === 1) {
        ["budget", "timeline"].forEach(function (n) {
          var el = form.querySelector('[name="' + n + '"]');
          if (!el.value) { ok = false; setErr(el, q.ui.required); } else setErr(el, "");
        });
      } else {
        var name = form.querySelector('[name="name"]');
        var phone = form.querySelector('[name="phone"]');
        var email = form.querySelector('[name="email"]');
        if (!name.value.trim()) { ok = false; setErr(name, q.ui.required); } else setErr(name, "");
        if (!isPhone(phone.value)) { ok = false; setErr(phone, q.errPhone); } else setErr(phone, "");
        if (email.value.trim() && !isEmail(email.value)) { ok = false; setErr(email, q.errEmail); } else setErr(email, "");
      }
      return ok;
    }

    function payload() {
      var specsOut = {};
      Object.keys(state.vals).forEach(function (k) {
        if (k.indexOf("spec_") === 0) specsOut[k.slice(5)] = state.vals[k];
      });
      return {
        name: (state.vals.name || "").trim(),
        phone: (state.vals.phone || "").trim(),
        email: (state.vals.email || "").trim(),
        company: (state.vals.company || "").trim(),
        service: state.service ? serviceLabel(state.service) : q.otherService,
        service_slug: state.service || "other",
        budget: state.vals.budget || "",
        timeline: state.vals.timeline || "",
        notes: (state.vals.notes || "").trim(),
        specs: specsOut,
        lang: window.__lang(),
        page: location.pathname + location.search,
        created_at: new Date().toISOString()
      };
    }

    function waLines(p) {
      var lines = ["Website request: " + p.service, "Name: " + p.name, "Phone: " + p.phone];
      if (p.email) lines.push("Email: " + p.email);
      if (p.company) lines.push("Company: " + p.company);
      if (p.budget) lines.push("Budget: " + p.budget);
      if (p.timeline) lines.push("Timeline: " + p.timeline);
      specs().forEach(function (f) {
        var v = p.specs[f.name];
        if (v && (!Array.isArray(v) || v.length)) lines.push(f.label + ": " + (Array.isArray(v) ? v.join(", ") : v));
      });
      if (p.notes) lines.push("Notes: " + p.notes);
      return lines;
    }
    function waText(p) { return encodeURIComponent(waLines(p).join("\n")); }

    /* No backend configured, or it refused: never claim the request was sent.
       Show what is happening and hand the visitor one-tap routes to send it. */
    function showFallback(form, p) {
      var st = form.querySelector(".form-status");
      var qq = q;
      st.className = "form-status bad";
      st.textContent = qq.fallback;
      var box = form.querySelector(".form-fallback");
      if (!box) { box = document.createElement("div"); box.className = "form-fallback"; form.appendChild(box); }
      var wa = "https://wa.me/" + WA + "?text=" + waText(p);
      var mail = "mailto:" + (CFG.email || "info@madinatmisr.com") +
        "?subject=" + encodeURIComponent("Website request: " + p.service) +
        "&body=" + encodeURIComponent(waLines(p).join("\n"));
      box.innerHTML = '<a class="btn" target="_blank" rel="noopener" href="' + wa + '">' + esc(qq.waBtn) +
        '</a><a class="btn outline" href="' + mail + '">' + esc(qq.mailBtn) + "</a>";
      if (st.scrollIntoView) st.scrollIntoView({ block: "center" });
    }

    function supaPost(p) {
      if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.fetch) return Promise.resolve(false);
      return fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + (CFG.leadsTable || "leads"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CFG.supabaseAnonKey,
          Authorization: "Bearer " + CFG.supabaseAnonKey,
          Prefer: "return=minimal"
        },
        body: JSON.stringify(p)
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    }

    /* Apps Script answers a POST with a 302 to script.googleusercontent.com,
       which fetch follows on its own (the app sends CORS headers on both hops).
       Count it as sent only when the response really says so. */
    function sheetPost(p) {
      if (!CFG.sheetWebhook || !window.fetch) return Promise.resolve(false);
      return fetch(CFG.sheetWebhook, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(p)
      }).then(function (r) {
        if (!r.ok) return false;
        return r.text().then(function (t) {
          try { return JSON.parse(t).ok !== false; } catch (e) { return true; }
        });
      }).catch(function () { return false; });
    }

    function send(p) {
      return Promise.all([supaPost(p), sheetPost(p)]).then(function (r) {
        if (!r[0] && !r[1]) throw new Error("no-backend");
        return true;
      });
    }

    function bind() {
      var form = root.querySelector("form");
      var next = form.querySelector("[data-next]");
      var back = form.querySelector("[data-back]");
      var svc = form.querySelector('[name="service"]');

      if (svc) {
        svc.addEventListener("change", function () {
          collect();
          state.service = q.specs[svc.value] ? svc.value : "";
          state.vals.serviceRaw = svc.value;
          render();
        });
      }
      form.addEventListener("change", function (e) {
        var t = e.target;
        if (t.type === "checkbox" || t.type === "radio") {
          var wrap = t.closest(".opt");
          if (wrap) wrap.classList.toggle("on", t.checked || (t.type === "radio" && t.checked));
          if (t.type === "radio") {
            Array.prototype.slice.call(form.querySelectorAll('.opt input[name="' + t.name + '"]')).forEach(function (r) {
              var w = r.closest(".opt");
              if (w) w.classList.toggle("on", r.checked);
            });
          }
          collect();
        }
      });
      form.addEventListener("input", function (e) {
        var wrap = e.target.closest(".field");
        if (wrap && wrap.classList.contains("invalid")) { wrap.classList.remove("invalid"); var er = wrap.querySelector(".err"); if (er) er.textContent = ""; }
        collect();
      });
      if (next) next.addEventListener("click", function () {
        collect();
        if (!validateStep()) return;
        state.step = Math.min(state.step + 1, totalSteps() - 1);
        render();
      });
      if (back) back.addEventListener("click", function () {
        collect();
        state.step = Math.max(state.step - 1, 0);
        render();
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        collect();
        if (!validateStep()) return;
        var p = payload();
        var st = form.querySelector(".form-status");
        st.textContent = q.sending; st.className = "form-status";
        send(p).then(function () {
          location.href = "/thank-you.html?type=quote&service=" + encodeURIComponent(p.service_slug);
        }).catch(function () {
          showFallback(form, p);
        });
      });
    }

    render();
  }

  window.initQuoteForm = init;
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
