/* Site engine: header, footer, page rendering, language switch. */
(function () {
  var LANG_KEY = "mm_lang";
  var lang = localStorage.getItem(LANG_KEY) || "ar";

  function C() { return window.COPY[lang]; }

  function setMeta(title, description) {
    if (title) document.title = title;
    function put(sel, attr, val) {
      if (!val) return;
      var el = document.head.querySelector(sel);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr.indexOf("property=") === 0 ? "property" : "name", attr.split("=")[1]);
        document.head.appendChild(el);
      }
      el.setAttribute("content", val);
    }
    if (description) {
      put('meta[name="description"]', "name=description", description);
      put('meta[property="og:description"]', "property=og:description", description);
    }
    if (title) {
      put('meta[property="og:title"]', "property=og:title", title);
      put('meta[name="twitter:title"]', "name=twitter:title", title);
    }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function attrs(o) { return Object.keys(o).map(function (k) { return k + '="' + esc(o[k]) + '"'; }).join(" "); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* One number for calls and WhatsApp. */
  var CONTACT = { phone: "01006993222", intl: "+201006993222", wa: "201006993222", email: "info@madinatmisr.com" };
  var SOCIALS = [
    { label: "Facebook", url: "https://www.facebook.com/madinatmisrsolutions" },
    { label: "Instagram", url: "https://www.instagram.com/madinatmisr" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/madinat-misr-solutions" }
  ];
  var AI_URL = "https://www.madinatmisr.com/ai.html";
  var PROFILE = "/assets/Madinat_Misr_Company_Profile.pdf";
  /* Logo strip. Names and descriptions are the client's own words; the artwork
     for logo10 (Kortech) was removed at his request. */
  var LOGOS = [
    { file: "logo1.jpg", name_ar: "SSS — Smart Station Solutions", name_en: "SSS — Smart Station Solutions",
      desc_ar: "شركة تيارات خفيفة وتكامل أنظمة", desc_en: "Light current and system integrator company",
      loc_ar: "السادس من أكتوبر", loc_en: "6th of October" },
    { file: "logo2.jpg", name_ar: "بيت القانون", name_en: "Bayt Law",
      desc_ar: "مكتب محاماة واستشارات قانونية", desc_en: "Law office and legal consulting",
      loc_ar: "مدينة الشروق", loc_en: "Shorouk City" },
    { file: "logo3.jpg", name_ar: "Smart City IT", name_en: "Smart City IT",
      desc_ar: "موزع وشريك Huawei في مصر، وحلول إنترنت الأشياء بأجهزة Huawei", desc_en: "Huawei distributor and partner in Egypt, IoT with Huawei devices",
      loc_ar: "القاهرة الجديدة", loc_en: "New Cairo" },
    { file: "sharqawy.jpg", name_ar: "El Sharqawy Motors", name_en: "El Sharqawy Motors",
      desc_ar: "سيارات جديدة ومستعملة", desc_en: "New and used cars",
      loc_ar: "شبرا", loc_en: "Shoubra" },
    { file: "timetech.jpg", name_ar: "Time Technology", name_en: "Time Technology",
      desc_ar: "حلول الطاقة الشمسية", desc_en: "Solar solutions",
      loc_ar: "مصر", loc_en: "Egypt" },
    { file: "logo4.jpg", name_ar: "WTOI — معهد منظمة التجارة العالمية", name_en: "WTOI",
      desc_ar: "دورات التصدير والشحن والتخليص الجمركي", desc_en: "Export, shipping and customs clearance courses",
      loc_ar: "القاهرة", loc_en: "Cairo" },
    { file: "logo5.jpg", name_ar: "الأبواب الفريدة", name_en: "Unique Doors",
      desc_ar: "أبواب مصفحة", desc_en: "Armored doors",
      loc_ar: "السعودية", loc_en: "Saudi Arabia" },
    { file: "logo6.jpg", name_ar: "Samar Amr Beauty Zone", name_en: "Samar Amr Beauty Zone",
      desc_ar: "صالون تجميل ومستحضرات تجميل", desc_en: "Beauty salon and cosmetics",
      loc_ar: "مدينة الرحاب", loc_en: "El Rehab City" },
    { file: "logo7.jpg", name_ar: "اليابانية للتسويق العقاري", name_en: "Al Yabania Real Estate",
      desc_ar: "تسويق عقاري", desc_en: "Real estate",
      loc_ar: "مدينتي", loc_en: "Madinaty" },
    { file: "logo8.jpg", name_ar: "B2B Matchmaking", name_en: "B2B Matchmaking",
      desc_ar: "ربط الشركات وتسهيل الشراكات", desc_en: "Business matchmaking",
      loc_ar: "القاهرة", loc_en: "Cairo" },
    { file: "logo9.jpg", name_ar: "Glowy Skin", name_en: "Glowy Skin",
      desc_ar: "عيادة جلدية", desc_en: "Dermatologist clinic",
      loc_ar: "مدينة نصر", loc_en: "Nasr City" },
    { file: "logo11.jpg", name_ar: "Talk-Ease", name_en: "Talk-Ease",
      desc_ar: "شركة مراكز اتصال", desc_en: "Call center company",
      loc_ar: "الولايات المتحدة", loc_en: "USA" },
    { file: "medicalex.jpg", name_ar: "ميديكال إكس إنترناشونال", name_en: "Medicalex International",
      desc_ar: "لقاءات B2B", desc_en: "B2B matchmaking",
      loc_ar: "كوت ديفوار", loc_en: "Côte d'Ivoire", href: "/work/client.html?c=medicalex" },
    { file: "dafan.jpg", name_ar: "دفان للأثاث", name_en: "Dafan Furniture",
      desc_ar: "تجزئة وتجارة إلكترونية", desc_en: "Retail & e-commerce",
      loc_ar: "الرياض", loc_en: "Riyadh", href: "/work/client.html?c=dafan" },
    { file: "nebu.jpg", name_ar: "معرض نيبو للذهب والمجوهرات", name_en: "NEBU Gold & Jewelry Exhibition",
      desc_ar: "معارض وفعاليات", desc_en: "Events & exhibitions",
      loc_ar: "مصر", loc_en: "Egypt", href: "/work/client.html?c=nebu" },
    { file: "big5.jpg", name_ar: "بيج 5 السعودية", name_en: "Big 5 Saudi",
      desc_ar: "معارض وفعاليات", desc_en: "Events & exhibitions",
      loc_ar: "الرياض", loc_en: "Riyadh", href: "/work/client.html?c=big5-costrol" },
    { file: "daralarab.jpg", name_ar: "دار العرب", name_en: "Dar Al Arab",
      desc_ar: "للاستشارات الهندسية و المقاولات", desc_en: "Engineering consultancy and contracting",
      loc_ar: "التجمع الخامس", loc_en: "Fifth Settlement" },
    { file: "valuvera.jpg", name_ar: "Valuvera", name_en: "Valuvera",
      desc_ar: "علامة ملابس رياضية", desc_en: "Sportswear brand",
      loc_ar: "السعودية ومصر", loc_en: "Saudi Arabia and Egypt" },
    { file: "fadl.jpg", name_ar: "عيادات فضل", name_en: "Fadl Clinics",
      desc_ar: "عيادات عامة", desc_en: "General clinics",
      loc_ar: "القاهرة الجديدة", loc_en: "New Cairo" },
    { file: "egybeauty.jpg", name_ar: "Egy Beauty Africa", name_en: "Egy Beauty Africa",
      desc_ar: "مستحضرات تجميل وعطور", desc_en: "Cosmetics and perfumes",
      loc_ar: "مصر", loc_en: "Egypt" },
    { file: "hydepark.jpg", name_ar: "Hyde Park Developments", name_en: "Hyde Park Developments",
      desc_ar: "شركة تطوير عقاري", desc_en: "Real estate development company",
      loc_ar: "القاهرة الجديدة", loc_en: "New Cairo" },
    { file: "bowfin.jpg", name_ar: "Bowfin", name_en: "Bowfin",
      desc_ar: "مصنع قوارب", desc_en: "Boat manufacturer",
      loc_ar: "السادس من أكتوبر", loc_en: "6th of October" },
    { file: "adala.jpg", name_ar: "مركز العدالة لأعمال المحاماة", name_en: "Adala Law Firm",
      desc_ar: "مكتب محاماة", desc_en: "Law firm",
      loc_ar: "مدينة الشروق", loc_en: "Al Shorouk City" }
  ];
  function logoItem(l) {
    var name = lang === "ar" ? l.name_ar : l.name_en;
    var desc = lang === "ar" ? l.desc_ar : l.desc_en;
    var loc = lang === "ar" ? l.loc_ar : l.loc_en;
    var alt = name + (desc ? " — " + desc : "") + (loc ? " — " + loc : "");
    var inner = '<img src="/assets/clients/' + l.file + '" alt="' + esc(alt) + '" loading="lazy">' +
      '<span class="logo-cap"><b>' + esc(name) + "</b><span>" + esc(desc) + (loc ? " · " + esc(loc) : "") + "</span></span>";
    return l.href
      ? '<a class="logo-item" href="' + l.href + '">' + inner + "</a>"
      : '<figure class="logo-item">' + inner + "</figure>";
  }
  var OFFICES = [
    { key: "nasr", ar: "المقر الرئيسي · مدينة نصر", en: "Main office · Nasr City",
      arAddr: "1 شارع مصطفى النحاس، محور عباس العقاد، مبنى 1، القاهرة",
      enAddr: "1 Moustafa El Nahas Street, Abbas El Akkad Axis, Building 1, Cairo" },
    { key: "roxy", ar: "مصر الجديدة · روكسي", en: "Heliopolis · Roxy",
      arAddr: "1 ميدان روكسي، مصر الجديدة، برج B، الدور التاسع، مكتب 902، القاهرة",
      enAddr: "1 Roxy Square, Heliopolis, Tower B, 9th floor, office 902, Cairo" },
    { key: "mohandessin", ar: "المهندسين · الجيزة", en: "Mohandessin · Giza",
      arAddr: "10 شارع جزيرة العرب، المهندسين، الجيزة، الدور الأول، مكتب 8",
      enAddr: "10 Geziret El Arab Street, Mohandessin, Giza, 1st floor, office 8" }
  ];
  function officeName(o) { return lang === "ar" ? o.ar : o.en; }
  function officeAddr(o) { return lang === "ar" ? o.arAddr : o.enAddr; }
  function mapLink(o) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(officeAddr(o) + ", Egypt"); }

  /* ---------- header ---------- */
  function renderHeader() {
    var d = C(), page = document.body.getAttribute("data-page") || "";
    var svcMenu = d.home.services.map(function (s) {
      return '<a href="/services/' + s.slug + '.html">' + esc(s.t) + "<span>" + esc(window.COPY[lang].svc[s.slug].tagline) + "</span></a>";
    }).join("");
    var nav = [
      ["home", "/index.html", d.nav.home],
      ["services", "/services/index.html", d.nav.services, svcMenu],
      ["work", "/work/index.html", d.nav.work],
      ["about", "/about.html", d.nav.about],
      ["careers", "/careers.html", d.nav.careers],
      ["contact", "/contact.html", d.nav.contact]
    ];
    var items = nav.map(function (n) {
      var cls = n[0] === page || (n[0] === "services" && page === "service") || (n[0] === "work" && page === "client") ? " active" : "";
      if (n[3]) {
        return '<div class="has-menu"><a href="' + n[1] + '" class="menu-toggle' + cls + '" data-toggle="menu">' + esc(n[2]) + '</a><div class="menu">' + n[3] + "</div></div>";
      }
      return '<a href="' + n[1] + '" class="' + cls.trim() + '">' + esc(n[2]) + "</a>";
    }).join("");
    var head = '<header class="site-head"><div class="wrap">' +
      '<a class="brand" href="/index.html"><img src="/assets/logo.png" alt="' + esc(d.common.company) + '"></a>' +
      '<nav class="main-nav" id="mainNav">' + items + "</nav>" +
      '<div class="head-actions">' +
      '<button class="lang-btn" id="langBtn" type="button">' + (lang === "ar" ? "EN" : "عربي") + "</button>" +
      '<a class="btn small" href="/quote.html">' + esc(d.cta.quote) + "</a>" +
      '<button class="burger" id="burger" type="button" aria-label="Menu">&#9776;</button>' +
      "</div></div></header>";
    var slot = $('[data-inc="header"]');
    if (slot) { slot.innerHTML = head; bindHeader(); }
  }
  function bindHeader() {
    var burger = $("#burger"), nav = $("#mainNav");
    if (burger) burger.addEventListener("click", function () { nav.classList.toggle("open"); });
    $$("[data-toggle=menu]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (window.innerWidth <= 960) { e.preventDefault(); a.parentNode.classList.toggle("open"); }
      });
    });
    var lb = $("#langBtn");
    if (lb) lb.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });
  }

  /* ---------- footer ---------- */
  function renderFooter() {
    var d = C();
    var svc = d.home.services.map(function (s) { return '<li><a href="/services/' + s.slug + '.html">' + esc(s.t) + "</a></li>"; }).join("");
    var o = OFFICES[0];
    var social = SOCIALS.map(function (x) {
      return '<a href="' + x.url + '" target="_blank" rel="noopener">' + x.label + "</a>";
    }).join("");
    var f = '<footer class="site-foot"><div class="wrap">' +
      '<div class="cols">' +
      '<div><img src="/assets/logo.png" alt=""><p>' + esc(d.common.tagline) + '</p><p style="color:#a89f9c">' + esc(d.common.hours) + "</p>" +
      '<div class="social-row"><span style="color:#8f8683">' + esc(d.common.follow) + ":</span> " + social + "</div></div>" +
      "<div><h4>" + esc(d.nav.services) + "</h4><ul>" + svc + "</ul></div>" +
      "<div><h4>" + esc(d.nav.about) + "</h4><ul>" +
      '<li><a href="/about.html">' + esc(d.nav.about) + "</a></li>" +
      '<li><a href="/work/index.html">' + esc(d.nav.work) + "</a></li>" +
      '<li><a href="/careers.html">' + esc(d.nav.careers) + "</a></li>" +
      '<li><a href="/quote.html">' + esc(d.nav.quote) + "</a></li>" +
      '<li><a href="/contact.html">' + esc(d.nav.contact) + "</a></li>" +
      '<li><a href="' + AI_URL + '" target="_blank" rel="noopener">' + esc(d.common.ai) + ' <span class="pill">' + esc(d.common.live) + "</span></a></li>" +
      '<li><a href="' + PROFILE + '" download>' + esc(d.common.profile) + "</a></li></ul></div>" +
      "<div><h4>" + esc(d.nav.contact) + "</h4><ul>" +
      "<li>" + esc(officeName(o)) + "<br>" + esc(officeAddr(o)) + "</li>" +
      '<li><a href="tel:' + CONTACT.intl + '" dir="ltr" style="display:inline-block">' + CONTACT.phone + "</a></li>" +
      '<li><a href="https://wa.me/' + CONTACT.wa + '">' + esc(d.common.whatsapp) + "</a></li>" +
      '<li><a href="mailto:' + CONTACT.email + '">' + CONTACT.email + "</a></li></ul></div>" +
      "</div>" +
      '<div class="bottom"><span>&copy; 2026 ' + esc(d.common.company) + ". " + esc(d.common.rights) + "</span>" +
      '<span><a href="/privacy.html">' + esc(d.legal.privacyH) + '</a> &nbsp;·&nbsp; <a href="/terms.html">' + esc(d.legal.termsH) + '</a> &nbsp;·&nbsp; <a href="/credits.html">' + (lang === "ar" ? "مصادر الصور" : "Photo credits") + "</a></span></div>" +
      "</div></footer>";
    var slot = $('[data-inc="footer"]');
    if (slot) slot.innerHTML = f;
  }

  /* ---------- shared blocks ---------- */
  function ctaBand(title, text) {
    var qurl = "/quote.html" + (arguments[2] ? "?service=" + encodeURIComponent(arguments[2]) : "");
    return '<section class="cta-band"><div class="wrap"><h2>' + esc(title) + "</h2><p>" + esc(text) + '</p><div class="btn-row"><a class="btn" href="' + qurl + '">' + esc(C().cta.quote) + '</a><a class="btn outline" href="/contact.html">' + esc(C().cta.contact) + "</a></div></div></section>";
  }
  function crumbs(trail) {
    var parts = ['<a href="/index.html">' + esc(C().nav.home) + "</a>"];
    trail.forEach(function (t, i) {
      parts.push("<span>/</span>");
      parts.push(i === trail.length - 1 || !t[1] ? esc(t[0]) : '<a href="' + t[1] + '">' + esc(t[0]) + "</a>");
    });
    return '<div class="wrap"><div class="crumbs">' + parts.join("") + "</div></div>";
  }
  function officesGrid() {
    return '<div class="grid g3">' + OFFICES.map(function (o) {
      return '<div class="office"><h4>' + esc(officeName(o)) + "</h4><p>" + esc(officeAddr(o)) + '</p><a href="' + mapLink(o) + '" target="_blank" rel="noopener">' + esc(C().common.viewMap) + "</a></div>";
    }).join("") + "</div>";
  }
  function contactList() {
    var d = C();
    return '<div class="contact-list">' +
      '<a class="btn" style="width:100%;justify-content:center;margin-bottom:10px" href="https://wa.me/' + CONTACT.wa + '" target="_blank" rel="noopener">' + esc(d.common.whatsapp) + "</a>" +
      '<a class="btn outline" style="width:100%;justify-content:center;margin-bottom:10px" href="tel:' + CONTACT.phone + '">' + esc(d.common.phone) + " · " + CONTACT.phone + "</a>" +
      '<a class="btn outline" style="width:100%;justify-content:center" href="mailto:' + CONTACT.email + '">' + esc(d.common.email) + " · " + CONTACT.email + "</a>" +
      '<p class="sub" style="font-size:14px;margin-top:14px">' + esc(d.common.hours) + "</p></div>";
  }

  /* ---------- pages ---------- */
  /* line-art icons for the home page, one stroke style, currentColor */
  var ICONS = {
    "business-development": '<path d="M4 38h40M8 38V28h8v10M20 38V19h8v19M32 38V9h8v29"/><path d="M8 20 20 11l9 4 11-9" /><path d="M35 6h5v5"/>',
    "digital-marketing": '<rect x="5" y="8" width="38" height="25" rx="3"/><path d="M17 41h14M24 33v8"/><path d="M13 26l7-7 5 4 9-9"/>',
    "team-outsourcing": '<circle cx="24" cy="15" r="6"/><circle cx="9" cy="19" r="4.2"/><circle cx="39" cy="19" r="4.2"/><path d="M12 40c0-8 5-13 12-13s12 5 12 13M2 36c0-5 3-8 7-8M46 36c0-5-3-8-7-8"/>',
    "sales": '<path d="M5 8h38L29 26v13l-10 4V26z"/>',
    "b2b": '<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c-7 5-7 31 0 36M24 6c7 5 7 31 0 36"/>',
    since: '<circle cx="24" cy="26" r="9"/><path d="M24 6v6M6 26h6M36 26h6M11 13l4 4M37 13l-4 4M4 40h40"/>',
    doing: '<path d="M9 26l10 10L40 12"/><path d="M6 44h36"/>',
    numbers: '<path d="M6 42V6M6 42h38"/><path d="M13 34v-8M23 34V16M33 34V22M43 34V10" stroke-width="3"/>',
    network: '<circle cx="24" cy="24" r="5"/><circle cx="8" cy="10" r="4"/><circle cx="40" cy="10" r="4"/><circle cx="8" cy="38" r="4"/><circle cx="40" cy="38" r="4"/><path d="M11 13l9 7M37 13l-9 7M11 35l9-7M37 35l-9-7"/>',
    meet: '<path d="M6 9h26v17H17l-8 7v-7H6z"/><path d="M36 20h6v17h-3v6l-7-6H20v-5"/>',
    plan: '<path d="M11 4h20l8 8v32H11z"/><path d="M31 4v8h8M17 22h16M17 29h16M17 36h10"/>',
    run: '<circle cx="24" cy="24" r="7"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>',
    measure: '<path d="M6 40 18 26l8 7L42 9"/><path d="M32 9h10v10"/>'
  };
  function ico(key) {
    return '<span class="ico" aria-hidden="true"><svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[key] || "") + "</svg></span>";
  }
  var WHY_ICONS = ["since", "doing", "numbers", "network"];
  var PROC_ICONS = ["meet", "plan", "run", "measure"];

  function renderHome() {
    var d = C(), m = $("main");
    document.title = lang === "ar" ? "مدينة مصر للحلول الرقمية | تطوير أعمال وتسويق رقمي وخدمات B2B" : "Madinat Misr Digital Solutions | Business development, digital marketing and B2B";
    m.innerHTML =
      '<section class="hero hero-seq">' +
        '<div class="hero-sticky">' +
          '<div class="hero-media" aria-hidden="true">' +
            '<img src="/assets/hero/ins1-900.webp" srcset="/assets/hero/ins1-900.webp 900w, /assets/hero/ins1-1600.webp 1600w" sizes="100vw" alt="" width="1600" height="1067" fetchpriority="high" decoding="async">' +
            '<img data-srcset="/assets/hero/ins2-900.webp 900w, /assets/hero/ins2-1600.webp 1600w" sizes="100vw" alt="" width="1600" height="1067" decoding="async">' +
            '<img data-srcset="/assets/hero/ins3-900.webp 900w, /assets/hero/ins3-1600.webp 1600w" sizes="100vw" alt="" width="1600" height="1200" decoding="async">' +
          '</div>' +
          '<div class="hero-scrim" aria-hidden="true"></div>' +
          '<div class="wrap"><span class="kicker">' + esc(d.home.kicker) + "</span><h1>" + esc(d.home.title) + '</h1><p class="sub">' + esc(d.home.sub) + '</p><div class="btn-row"><a class="btn" href="/quote.html">' + esc(d.home.btn1) + '</a><a class="btn outline" href="/services/index.html">' + esc(d.home.btn2) + "</a></div></div>" +
        '</div>' +
      '</section>' +
      '<div class="wrap"><div class="stats">' + d.home.stats.map(function (s) {
        return '<div class="stat"><b>' + esc(s.v) + "</b><span>" + esc(s.l) + "</span></div>";
      }).join("") + "</div></div>" +
      '<section class="section tight"><div class="wrap"><p class="eyebrow" style="margin-bottom:16px">' + esc(d.common.trusted) + '</p><div class="logo-strip">' + LOGOS.map(logoItem).join("") + "</div></div></section>" +
      '<section class="section"><div class="wrap"><span class="eyebrow">' + esc(d.nav.services) + "</span><h2 class=\"h\">" + esc(d.home.servicesH) + '</h2><div class="grid g3" style="margin-top:34px">' +
      d.home.services.map(function (s) {
        return '<a class="card link svc-card" href="/services/' + s.slug + '.html">' + ico(s.slug) + '<span class="num">' + esc(s.n) + "</span><h3>" + esc(s.t) + "</h3><ul>" + s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + '</ul><span class="more">' + esc(d.cta.explore) + " &larr;</span></a>";
      }).join("") + "</div></div></section>" +
      '<section class="section cream" id="work-strip"><div class="wrap"><span class="eyebrow">' + esc(d.nav.work) + "</span><h2 class=\"h\">" + esc(d.home.workH) + '</h2><div class="grid g3" id="homeWork" style="margin-top:34px"></div><div class="btn-row"><a class="btn outline" href="/work/index.html">' + esc(d.cta.allWork) + "</a></div></div></section>" +
      '<section class="section"><div class="wrap"><div class="two-col"><div><span class="eyebrow">' + esc(d.nav.about) + "</span><h2 class=\"h\">" + esc(d.home.whyH) + "</h2><p class=\"sub\">" + esc(d.common.tagline) + '</p><div class="btn-row"><a class="btn outline" href="/about.html">' + esc(d.cta.readMore) + "</a></div></div><div class=\"steps\">" +
      d.home.why.map(function (w, i) { return '<div class="step">' + ico(WHY_ICONS[i]) + "<div><h4>" + esc(w.t) + "</h4></div></div>"; }).join("") +
      "</div></div></div></section>" +
      '<section class="section soft"><div class="wrap"><h2 class="h">' + esc(d.home.processH) + '</h2><div class="grid g2" style="margin-top:30px">' +
      d.home.process.map(function (p, i) { return '<div class="card proc-card">' + ico(PROC_ICONS[i]) + "<h3>" + esc(p.t) + "</h3></div>"; }).join("") +
      "</div></div></section>" +
      '<section class="section"><div class="wrap"><h2 class="h">' + esc(d.home.officesH) + "</h2><div style=\"margin-top:28px\">" + officesGrid() + "</div></div></section>" +
      '<section class="section soft"><div class="wrap"><div class="grid g2">' +
      '<a class="card link" href="' + AI_URL + '" target="_blank" rel="noopener"><span class="num">' + esc(d.common.live) + "</span><h3>" + esc(d.common.ai) + "</h3><p>" + esc(d.common.aiNote) + '</p><span class="more">' + esc(d.cta.readMore) + " &larr;</span></a>" +
      '<a class="card link" href="' + PROFILE + '" download><span class="num">PDF</span><h3>' + esc(d.common.profile) + "</h3><p>" + esc(d.about.sub) + '</p><span class="more">PDF &larr;</span></a>' +
      "</div></div></section>" +
      ctaBand(d.home.ctaH, d.home.ctaP);

    loadClients().then(function (list) {
      var box = $("#homeWork");
      if (!box) return;
      box.innerHTML = list.slice(0, 3).map(clientCard).join("");
    });
  }

  function clientCard(c) {
    var d = C(), name = lang === "ar" ? c.name_ar : c.name_en, sector = lang === "ar" ? c.sector_ar : c.sector_en;
    var sum = lang === "ar" ? c.summary_ar : c.summary_en;
    var media = c.image
      ? '<div class="thumb img"><img src="/assets/' + esc(c.image) + '" alt="' + esc(name) + '" loading="lazy"></div>'
      : '<div class="thumb">' + esc(name) + "</div>";
    return '<a class="card client-card link" href="/work/client.html?c=' + encodeURIComponent(c.slug) + '">' + media + '<div class="body"><span class="num">' + esc(sector) + "</span><h3>" + esc(name) + "</h3><p>" + esc(sum) + '</p><span class="more">' + esc(d.work.view) + " &larr;</span></div></a>";
  }

  function projectCard(c) {
    var d = C(), isAr = lang === "ar", name = isAr ? c.name_ar : c.name_en, sector = isAr ? c.sector_ar : c.sector_en;
    var sum = isAr ? c.summary_ar : c.summary_en;
    var work = (isAr ? c.work_ar : c.work_en) || [], res = (isAr ? c.results_ar : c.results_en) || [];
    var href = "/work/client.html?c=" + encodeURIComponent(c.slug);
    var L = isAr ? { ach: "الإنجازات", scale: "الحجم", contrib: "مساهمة مدينة مصر" } : { ach: "Achievements", scale: "The scale", contrib: "Madinat Misr's contribution" };
    var photo = c.image ? '<img src="/assets/' + esc(c.image) + '" alt="' + esc(name) + '" loading="lazy">' : '<span class="pc-ph">' + esc(name) + "</span>";
    var panel = '<div class="pc-panel"><span class="pc-tag">' + L.ach + "</span><p>" + esc(sum) + "</p>" +
      (res.length ? '<h4>' + L.scale + '</h4><div class="pc-scale">' + res.map(function (r) { return "<div><b>" + esc(r.value) + "</b><span>" + esc(r.label) + "</span></div>"; }).join("") + "</div>" : "") +
      (work.length ? '<h4>' + L.contrib + '</h4><ul>' + work.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
    return '<article class="pcard"><a class="pc-top" href="' + href + '" tabindex="-1" aria-hidden="true"><div class="pc-photo">' + photo + "</div>" + panel + "</a>" +
      '<div class="pc-foot"><span class="num">' + esc(sector) + "</span><h3>" + esc(name) + '</h3><a class="more" href="' + href + '">' + esc(d.work.view) + " &larr;</a></div></article>";
  }

  function renderServicesIndex() {
    var d = C(), m = $("main");
    document.title = (lang === "ar" ? "خدماتنا" : "Services") + " | " + d.common.company;
    m.innerHTML = crumbs([[d.nav.services]]) +
      '<section class="hero" style="padding:70px 0 62px"><div class="wrap"><h1>' + esc(d.servicesIndex.h) + '</h1><p class="sub">' + esc(d.servicesIndex.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><p class="sub" style="margin-bottom:8px">' + esc(d.servicesIndex.intro) + '</p><div class="grid g2" style="margin-top:26px">' +
      d.home.services.map(function (s) {
        return '<a class="card link" href="/services/' + s.slug + '.html"><span class="num">' + esc(s.n) + "</span><h3>" + esc(s.t) + "</h3><p>" + esc(s.d) + "</p><ul>" + s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + '</ul><span class="more">' + esc(d.cta.explore) + " &larr;</span></a>";
      }).join("") + "</div></div></section>" +
      '<section class="section cream"><div class="wrap"><div class="two-col"><div><h2 class="h">' + esc(d.servicesIndex.helpH) + '</h2><p class="sub">' + esc(d.servicesIndex.helpP) + '</p><div class="btn-row"><a class="btn" href="/quote.html">' + esc(d.cta.quote) + '</a><a class="btn outline" href="https://wa.me/' + CONTACT.wa + '">' + esc(d.common.whatsapp) + "</a></div></div><div>" + contactList() + "</div></div></div></section>";
  }

  function renderService(slug) {
    var d = C(), s = d.svc[slug], m = $("main");
    if (!s) { m.innerHTML = '<section class="section"><div class="wrap"><p>404</p></div></section>'; return; }
    document.title = s.title + " | " + d.common.company;
    var tabs = [
      ["overview", lang === "ar" ? "نظرة عامة" : "Overview"],
      ["included", lang === "ar" ? "ماذا تشمل" : "What is included"],
      ["process", lang === "ar" ? "منهجية العمل" : "How we work"],
      ["faq", lang === "ar" ? "أسئلة شائعة" : "FAQ"]
    ];
    var panels = {
      overview: '<p class="sub">' + esc(s.tabs.overview.lead) + '</p><ul class="checklist" style="margin-top:22px">' + s.tabs.overview.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>",
      included: '<p class="sub">' + esc(s.tabs.included.lead) + '</p><ul class="checklist" style="margin-top:22px">' + s.tabs.included.items.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>",
      process: '<p class="sub">' + esc(s.tabs.process.lead) + '</p><div class="steps" style="margin-top:24px">' + s.tabs.process.steps.map(function (p, i) { return '<div class="step"><span class="n">' + (i + 1) + "</span><div><h4>" + esc(p.t) + "</h4><p>" + esc(p.d) + "</p></div></div>"; }).join("") + "</div>",
      faq: '<p class="sub">' + esc(s.tabs.faq.lead) + '</p><div class="faq" style="margin-top:20px">' + s.tabs.faq.qs.map(function (q) { return "<details><summary>" + esc(q.q) + '</summary><div class="a">' + esc(q.a) + "</div></details>"; }).join("") + "</div>"
    };
    var others = d.home.services.filter(function (x) { return x.slug !== slug; }).map(function (x) {
      return '<a class="card link" href="/services/' + x.slug + '.html"><span class="num">' + esc(x.n) + "</span><h3>" + esc(x.t) + '</h3><p>' + esc(d.svc[x.slug].tagline) + "</p></a>";
    }).join("");
    m.innerHTML = crumbs([[d.nav.services, "/services/index.html"], [s.title]]) +
      '<section class="hero" style="padding:64px 0 58px"><div class="wrap"><span class="kicker">' + esc(s.n) + " · " + esc(d.nav.services) + "</span><h1>" + esc(s.title) + '</h1><p class="sub" style="font-size:20px;opacity:.95">' + esc(s.tagline) + '</p><div class="btn-row"><a class="btn" href="/quote.html?service=' + esc(slug) + '">' + esc(d.cta.quote) + '</a><a class="btn outline" href="/contact.html">' + esc(d.cta.contact) + "</a></div></div></section>" +
      '<section class="section tight"><div class="wrap"><p class="sub" style="font-size:18px;max-width:75ch">' + esc(s.intro) + "</p></div></section>" +
      '<section class="section" style="padding-top:0"><div class="wrap"><div class="tabs" role="tablist">' +
      tabs.map(function (t, i) { return '<button class="tab" role="tab" data-tab="' + t[0] + '" aria-selected="' + (i === 0) + '">' + esc(t[1]) + "</button>"; }).join("") +
      "</div>" + tabs.map(function (t, i) {
        return '<div class="panel" id="panel-' + t[0] + '" role="tabpanel"' + (i === 0 ? "" : " hidden") + ">" + panels[t[0]] + "</div>";
      }).join("") + "</div></section>" +
      '<section class="section cream"><div class="wrap"><h2 class="h">' + esc(lang === "ar" ? "خدمات أخرى" : "Other services") + '</h2><div class="grid g2" style="margin-top:26px">' + others + "</div></div></section>" +
      ctaBand(lang === "ar" ? "نبدأ بمكالمة قصيرة" : "Start with a short call", lang === "ar" ? "احكِ لنا عن مشروعك، ونراجعه ونعود إليك خلال 24 ساعة بعرض مكتوب بالخطة والسعر." : "Tell us about your project and we will review it and come back within 24 hours with a written plan and price.", slug);
    bindTabs();
  }

  function bindTabs() {
    var tabs = $$(".tab"), panels = $$(".panel");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        panels.forEach(function (p) { p.hidden = true; });
        t.setAttribute("aria-selected", "true");
        var p = $("#panel-" + t.getAttribute("data-tab"));
        if (p) p.hidden = false;
      });
    });
  }

  function loadClients() {
    if (window.__clients) return Promise.resolve(window.__clients);
    return fetch("/data/clients.json").then(function (r) { return r.json(); }).then(function (d) {
      window.__clients = d.clients || [];
      return window.__clients;
    }).catch(function () { return []; });
  }

  function renderWork() {
    var d = C(), m = $("main");
    document.title = d.work.h + " | " + d.common.company;
    m.innerHTML = crumbs([[d.nav.work]]) +
      '<section class="hero" style="padding:70px 0 60px"><div class="wrap"><h1>' + esc(d.work.h) + '</h1><p class="sub">' + esc(d.work.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><p class="eyebrow" style="margin-bottom:6px">' + esc(d.work.filterLabel) + '</p><div class="chips" id="filters"></div><p class="sub" id="count" style="font-size:14px;margin:12px 0 0"></p><div class="pc-list" id="workGrid" style="margin-top:26px"></div></div></section>' +
      ctaBand(d.work.ctaH, d.work.ctaP);
    loadClients().then(function (list) {
      var grid = $("#workGrid"), chips = $("#filters"), count = $("#count");
      var sectors = [];
      list.forEach(function (c) { var s = lang === "ar" ? c.sector_ar : c.sector_en; if (sectors.indexOf(s) < 0) sectors.push(s); });
      chips.innerHTML = ['<button class="chip on" data-sector="*">' + esc(d.work.all) + "</button>"].concat(sectors.map(function (s) { return '<button class="chip" data-sector="' + esc(s) + '">' + esc(s) + "</button>"; })).join("");
      function paint(filter) {
        var shown = list.filter(function (c) { return filter === "*" || (lang === "ar" ? c.sector_ar : c.sector_en) === filter; });
        grid.innerHTML = shown.length ? shown.map(projectCard).join("") : '<div class="empty" style="grid-column:1/-1">' + esc(d.work.empty) + "</div>";
        count.textContent = shown.length + " " + d.work.count;
      }
      $$(".chip", chips).forEach(function (b) {
        b.addEventListener("click", function () {
          $$(".chip", chips).forEach(function (x) { x.classList.remove("on"); });
          b.classList.add("on");
          paint(b.getAttribute("data-sector"));
        });
      });
      paint("*");
    });
  }

  function renderClient(slug) {
    var d = C(), m = $("main");
    m.innerHTML = crumbs([[d.nav.work, "/work/index.html"], ["…"]]);
    loadClients().then(function (list) {
      var c = list.filter(function (x) { return x.slug === slug; })[0];
      if (!c) {
        m.innerHTML = crumbs([[d.nav.work, "/work/index.html"], ["404"]]) + '<section class="section"><div class="wrap"><h1>' + esc(d.client.notFound) + '</h1><div class="btn-row"><a class="btn" href="/work/index.html">' + esc(d.client.backAll) + "</a></div></div></section>";
        return;
      }
      var isAr = lang === "ar";
      var name = isAr ? c.name_ar : c.name_en, sector = isAr ? c.sector_ar : c.sector_en;
      var summary = isAr ? c.summary_ar : c.summary_en;
      document.title = name + " · " + sector + " | " + d.common.company;
      setMeta(name + " · " + sector + " | " + d.common.company, summary);
      var work = (isAr ? c.work_ar : c.work_en) || [];
      var res = (isAr ? c.results_ar : c.results_en) || [];
      var quote = isAr ? c.testimonial_ar : c.testimonial_en;
      m.innerHTML = crumbs([[d.nav.work, "/work/index.html"], [name]]) +
        '<section class="hero" style="padding:64px 0 56px"><div class="wrap">' +
        (c.logo ? '<img class="case-logo" src="/assets/' + esc(c.logo) + '" alt="' + esc(name) + '">' : "") +
        '<span class="kicker">' + esc(sector) + " · " + esc(c.year) + "</span><h1>" + esc(name) + '</h1><p class="sub">' + esc(isAr ? c.summary_ar : c.summary_en) + '</p><div class="badges">' + (c.services || []).map(function (x) { return '<span class="badge">' + esc(x) + "</span>"; }).join("") + "</div></div></section>" +
        (c.image ? '<div class="wrap"><img class="case-img" src="/assets/' + esc(c.image) + '" alt="' + esc(name) + '"></div>' : "") +
        '<section class="section"><div class="wrap"><div class="two-col"><div><h2 class="h">' + esc(d.client.challenge) + '</h2><p class="sub">' + esc((isAr ? c.challenge_ar : c.challenge_en) || "—") + '</p></div><div><h2 class="h">' + esc(d.client.workDone) + '</h2><ul class="checklist" style="margin-top:14px">' + (work.length ? work.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") : '<li class="muted">—</li>') + "</ul></div></div>" +
        '<h2 class="h" style="margin-top:44px">' + esc(d.client.results) + '</h2><div class="kpi-row">' + (res.length ? res.map(function (r) { return '<div class="kpi"><b>' + esc(r.value) + "</b><span>" + esc(r.label) + "</span></div>"; }).join("") : '<p class="sub">—</p>') + "</div>" +
        (quote ? '<blockquote style="border-inline-start:4px solid var(--maroon);background:var(--maroon-soft);padding:18px 22px;border-radius:8px;margin:30px 0 0"><p style="margin:0 0 8px">' + esc(quote) + '</p><span class="sub" style="font-size:14px">' + esc(c.testimonial_by || "") + "</span></blockquote>" : "") +
        '<div class="btn-row"><a class="btn outline" href="/work/index.html">' + esc(d.client.backAll) + "</a></div></div></section>" +
        ctaBand(d.client.nextStep, d.work.ctaP);
    });
  }

  function renderAbout() {
    var d = C(), m = $("main");
    document.title = d.about.h + " | " + d.common.company;
    m.innerHTML = crumbs([[d.nav.about]]) +
      '<section class="hero" style="padding:70px 0 60px"><div class="wrap"><h1>' + esc(d.about.h) + '</h1><p class="sub">' + esc(d.about.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><h2 class="h">' + esc(d.about.storyH) + '</h2><div class="steps" style="margin-top:28px">' + d.about.story.map(function (s) { return '<div class="step"><span class="n">' + esc(s.y) + "</span><div><h4>" + esc(s.t) + "</h4><p>" + esc(s.d) + "</p></div></div>"; }).join("") + "</div></div></section>" +
      '<section class="section cream"><div class="wrap"><div class="two-col"><div><h2 class="h">' + esc(d.about.missionH) + '</h2><p class="sub">' + esc(d.about.mission) + "</p></div><div><h2 class=\"h\">" + esc(d.about.visionH) + '</h2><p class="sub">' + esc(d.about.vision) + "</p></div></div></div></section>" +
      '<section class="section"><div class="wrap"><h2 class="h">' + esc(d.about.numbersH) + '</h2><div class="grid g3" style="margin-top:26px">' + d.about.numbers.map(function (n) { return '<div class="stat" style="margin:0"><b>' + esc(n.v) + "</b><span>" + esc(n.l) + "</span></div>"; }).join("") + "</div></div></section>" +
      '<section class="section soft"><div class="wrap"><h2 class="h">' + esc(d.about.divisionsH) + '</h2><div class="badges" style="margin-top:20px">' + d.about.divisions.map(function (x) { return '<span class="badge" style="font-size:14px;padding:8px 16px">' + esc(x) + "</span>"; }).join("") + "</div></div></section>" +
      '<section class="section"><div class="wrap"><h2 class="h">' + esc(d.about.officesH) + '</h2><p class="sub">' + esc(d.about.officesSub) + '</p><div style="margin-top:26px">' + officesGrid() + "</div></div></section>" +
      '<section class="section cream"><div class="wrap"><div class="grid g2">' +
      '<a class="card link" href="' + AI_URL + '" target="_blank" rel="noopener"><span class="num">' + esc(d.common.live) + "</span><h3>" + esc(d.common.ai) + "</h3><p>" + esc(d.common.aiNote) + '</p><span class="more">' + esc(d.cta.readMore) + " &larr;</span></a>" +
      '<a class="card link" href="' + PROFILE + '" download><span class="num">PDF</span><h3>' + esc(d.common.profile) + "</h3><p>" + esc(d.about.sub) + '</p><span class="more">PDF &larr;</span></a>' +
      "</div></div></section>" +
      ctaBand(d.home.ctaH, d.home.ctaP);
  }

  function renderQuote() {
    var d = C(), m = $("main");
    document.title = d.quote.h + " | " + d.common.company;
    var slug = new URLSearchParams(location.search).get("service") || "";
    m.innerHTML = crumbs([[d.nav.quote]]) +
      '<section class="hero" style="padding:66px 0 56px"><div class="wrap"><h1>' + esc(d.quote.h) + '</h1><p class="sub">' + esc(d.quote.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><div class="two-col">' +
      '<div id="quote-app" data-service="' + esc(slug) + '"></div>' +
      "<div><h2 class=\"h\" style=\"font-size:22px\">" + esc(d.quote.whatH) + "</h2><div class=\"steps\" style=\"margin-top:18px\">" +
      d.quote.what.map(function (w, i) { return '<div class="step"><span class="n">' + (i + 1) + "</span><div><p>" + esc(w) + "</p></div></div>"; }).join("") +
      "</div>" +
      '<h2 class="h" style="font-size:22px;margin-top:34px">' + esc(d.quote.directH) + '</h2><p class="sub" style="margin-bottom:14px">' + esc(d.quote.directP) + "</p>" + contactList() + "</div>" +
      "</div></div></section>";
    if (window.initQuoteForm) window.initQuoteForm();
  }

  function renderContact() {
    var d = C(), m = $("main"), f = d.contact.f;
    document.title = d.contact.h + " | " + d.common.company;
    m.innerHTML = crumbs([[d.nav.contact]]) +
      '<section class="hero" style="padding:66px 0 56px"><div class="wrap"><h1>' + esc(d.contact.h) + '</h1><p class="sub">' + esc(d.contact.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><div class="two-col"><div>' +
      '<form class="form" data-form="contact" novalidate><h2 class="h" style="font-size:22px;margin-bottom:18px">' + esc(d.contact.formH) + "</h2>" +
      '<div class="row"><div class="field"><label for="c-name">' + esc(f.name) + '</label><input id="c-name" name="name" type="text" autocomplete="name"><span class="err"></span></div>' +
      '<div class="field"><label for="c-phone">' + esc(f.phone) + '</label><input id="c-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr"><span class="err"></span></div></div>' +
      '<div class="field"><label for="c-email">' + esc(f.email) + '</label><input id="c-email" name="email" type="email" autocomplete="email" dir="ltr"><span class="err"></span></div>' +
      '<div class="field"><label for="c-msg">' + esc(f.message) + '</label><textarea id="c-msg" name="message" rows="5"></textarea><span class="err"></span></div>' +
      '<button class="btn" type="submit">' + esc(f.submit) + "</button><p class=\"form-status\" role=\"status\"></p></form></div>" +
      "<div><h2 class=\"h\" style=\"font-size:22px\">" + esc(d.quote.directH) + "</h2><p class=\"sub\" style=\"margin-bottom:14px\">" + esc(d.quote.directP) + "</p>" + contactList() +
      '<h2 class="h" style="font-size:22px;margin-top:30px">' + esc(d.contact.hoursH) + '</h2><p class="sub">' + esc(d.common.hours) + "</p></div>" +
      "</div></div></section>" +
      '<section class="section cream"><div class="wrap"><h2 class="h">' + esc(d.contact.officesH) + "</h2><div style=\"margin-top:24px\">" + officesGrid() + "</div></div></section>";
    if (window.initForms) window.initForms();
  }

  function renderCareers() {
    var d = C(), m = $("main"), f = d.careers.f;
    document.title = d.careers.h + " | " + d.common.company;
    var roleOpts = d.careers.roles.map(function (r) { return '<option value="' + esc(r.t) + '">' + esc(r.t) + "</option>"; }).join("");
    m.innerHTML = crumbs([[d.nav.careers]]) +
      '<section class="hero" style="padding:66px 0 56px"><div class="wrap"><h1>' + esc(d.careers.h) + '</h1><p class="sub">' + esc(d.careers.sub) + "</p></div></section>" +
      '<section class="section"><div class="wrap"><h2 class="h">' + esc(d.careers.whyH) + '</h2><div class="grid g3" style="margin-top:26px">' + d.careers.why.map(function (w) { return '<div class="card"><h3>' + esc(w.t) + "</h3><p>" + esc(w.d) + "</p></div>"; }).join("") + "</div></div></section>" +
      '<section class="section cream"><div class="wrap"><h2 class="h">' + esc(d.careers.rolesH) + '</h2><div class="grid g2" style="margin-top:26px">' + d.careers.roles.map(function (r) {
        return '<div class="card"><h3>' + esc(r.t) + '</h3><p style="font-size:13.5px;color:var(--maroon);font-weight:700;margin-bottom:6px">' + esc(r.d) + "</p><p>" + esc(r.n) + '</p><a class="more" href="#apply" style="margin-top:auto;color:var(--maroon);font-weight:700;font-size:14px">' + esc(d.cta.apply) + " &larr;</a></div>";
      }).join("") + "</div></div></section>" +
      '<section class="section" id="apply"><div class="wrap"><div class="two-col"><div><h2 class="h">' + esc(d.careers.applyH) + '</h2><p class="sub">' + esc(d.careers.applyP) + "</p><p class=\"sub\" style=\"font-size:14px\">" + esc(d.common.email) + ": " + CONTACT.email + "</p></div>" +
      '<form class="form" data-form="career" novalidate><h2 class="h" style="font-size:22px;margin-bottom:18px">' + esc(d.careers.formH) + "</h2>" +
      '<div class="row"><div class="field"><label for="j-name">' + esc(f.name) + '</label><input id="j-name" name="name" type="text"><span class="err"></span></div>' +
      '<div class="field"><label for="j-phone">' + esc(f.phone) + '</label><input id="j-phone" name="phone" type="tel" dir="ltr"><span class="err"></span></div></div>' +
      '<div class="field"><label for="j-email">' + esc(f.email) + '</label><input id="j-email" name="email" type="email" dir="ltr"><span class="err"></span></div>' +
      '<div class="row"><div class="field"><label for="j-role">' + esc(f.role) + '</label><select id="j-role" name="role"><option value="">' + esc(d.common.select) + "</option>" + roleOpts + "</select><span class=\"err\"></span></div>" +
      '<div class="field"><label for="j-exp">' + esc(f.exp) + '</label><input id="j-exp" name="experience" type="text"><span class="err"></span></div></div>' +
      '<div class="field"><label for="j-msg">' + esc(f.message) + '</label><textarea id="j-msg" name="message" rows="4"></textarea><span class="err"></span></div>' +
      '<button class="btn" type="submit">' + esc(f.submit) + "</button><p class=\"form-status\" role=\"status\"></p></form>" +
      "</div></div></section>";
    if (window.initForms) window.initForms();
  }

  function renderLegal(kind) {
    var d = C(), m = $("main"), isPrivacy = kind === "privacy";
    var title = isPrivacy ? d.legal.privacyH : d.legal.termsH;
    var sections = isPrivacy ? d.legal.privacy : d.legal.terms;
    document.title = title + " | " + d.common.company;
    m.innerHTML = crumbs([[title]]) +
      '<section class="section"><div class="wrap"><div class="legal"><h1 style="font-size:clamp(26px,3.4vw,38px);color:var(--maroon)">' + esc(title) + '</h1><p class="sub" style="font-size:14px">' + esc(d.legal.updated) + "</p>" +
      sections.map(function (s) { return "<h2>" + esc(s.h) + "</h2>" + s.p.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }).join("") +
      '<p style="margin-top:30px"><a href="/contact.html" style="color:var(--maroon);font-weight:700">' + esc(d.cta.contact) + "</a></p></div></div></section>";
  }

  function renderThanks() {
    var d = C(), m = $("main");
    document.title = d.thanks.h + " | " + d.common.company;
    m.innerHTML = '<section class="thanks"><div><div class="tick">&#10003;</div><h1 style="color:var(--maroon);font-size:clamp(24px,3vw,34px)">' + esc(d.thanks.h) + '</h1><p class="sub">' + esc(d.thanks.p) + '</p><div class="btn-row" style="justify-content:center"><a class="btn" href="/index.html">' + esc(d.thanks.back) + '</a><a class="btn outline" href="/services/index.html">' + esc(d.thanks.more) + "</a></div></div></section>";
  }

  function renderPage() {
    var page = document.body.getAttribute("data-page");
    if (page === "home") renderHome();
    else if (page === "services") renderServicesIndex();
    else if (page === "service") renderService(document.body.getAttribute("data-service"));
    else if (page === "work") renderWork();
    else if (page === "client") {
      var slug = new URLSearchParams(location.search).get("c") || "";
      renderClient(slug);
    }
    else if (page === "about") renderAbout();
    else if (page === "quote") renderQuote();
    else if (page === "contact") renderContact();
    else if (page === "careers") renderCareers();
    else if (page === "legal") renderLegal(document.body.getAttribute("data-legal"));
    else if (page === "thanks") renderThanks();
  }

  function setLang(next) {
    lang = next;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    renderHeader(); renderFooter(); renderPage();
    if (window.__motionRefresh) window.__motionRefresh();
    window.scrollTo(0, 0);
  }

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  renderHeader(); renderFooter(); renderPage();

  window.__setLang = setLang;
  window.__lang = function () { return lang; };
})();
