/* ==========================================================================
   ZIPI.GE: საიტის ამწყობი (generator).

   data/catalog.js-იდან, data/i18n.js-იდან და content/-იდან აწყობს ყველა გვერდს
   მზა HTML-ად, ორ ენაზე: ქართული საიტის ძირშია, ინგლისური /en/-ში. გვერდზე
   ტექსტი, ფასები და მახასიათებლები JavaScript-ის გარეშეც ჩანს, ამიტომ მათ
   Google-იც და ხელოვნური ინტელექტის საძიებოებიც კითხულობენ.

   ეს ფაილი არაფერს წერს დისკზე: ZB.build(input) აბრუნებს { "/გზა": "შიგთავსი" }.
   დისკზე წერს tools/build.mjs (Node, GitHub Actions-ში ყოველ push-ზე).
   ========================================================================== */
(function (G) {
  "use strict";

  var SITE = "https://zipi.ge";

  /* გვერდების მისამართები. ქართულს ლათინური ტრანსლიტერაცია აქვს, რომ ბმული
     ყველგან სწორად იკითხებოდეს და საკვანძო სიტყვაც ჰქონდეს. */
  var ROUTES = {
    ka: {
      home: "/", wheels: "/monoborblebi/", service: "/servisi/", about: "/chven-shesakheb/",
      contact: "/kontakti/", tips: "/rchevebi/", guide: "/ra-aris-monoborbali/", calc: "/kalkulatori/", tools: "/instrumentebi/", compare: "/shedareba/",
      cats: { parts: "/natsilebi/", accessories: "/aksesuarebi/", protection: "/damtsavebi/", print3d: "/3d-bechdva/" }
    },
    en: {
      home: "/en/", wheels: "/en/electric-unicycles/", service: "/en/service/", about: "/en/about/",
      contact: "/en/contact/", tips: "/en/tips/", guide: "/en/what-is-an-electric-unicycle/", calc: "/en/range-calculator/", tools: "/en/tools/", compare: "/en/compare/",
      cats: { parts: "/en/parts/", accessories: "/en/accessories/", protection: "/en/protective-gear/", print3d: "/en/3d-printing/" }
    }
  };
  var LANGS = ["ka", "en"];

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var fill = function (s, v) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; });
  };
  /* JSON <script>-ის შიგნით: "</" ვერ დახურავს ტეგს */
  var json = function (o) { return JSON.stringify(o).replace(/</g, "\\u003c"); };

  /* --- ხატულები ---------------------------------------------------------- */
  var SHIELD = '<svg class="shield" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" ' +
    'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M8.6 12.2l2.4 2.4 4.4-4.8"/></svg>';
  var SHARE = '<svg class="share__i" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>' +
    '<path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  var SEARCH = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
  var HEART = '<svg class="fav__i" viewBox="0 0 24 24" width="1em" height="1em" stroke="currentColor" stroke-width="2" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>';
  /* ლოგო (ZIPI): ფერს ტექსტისგან იღებს, რომ მუქ და ღია თემაზე ორივეზე ჩანდეს */
  /* ლოგო: zipi-logo-outline.svg-ის ფორმა. ფაილის კონტური პატარა ზომაზე ~0.3px-ია და ქრება,
     ამიტომ იგივე ფორმას ფიქსირებული 1.6px ნარინჯისფერი ხაზით ვხატავთ; შიგნით გამჭვირვალეა (ორივე თემაზე ჩანს) */
  var LOGO = '<svg class="logo__svg" viewBox="0 0 267.9 85" overflow="visible" aria-hidden="true" focusable="false"><path fill="none" stroke="#FF5B2E" stroke-width="1.6" vector-effect="non-scaling-stroke" d="M0 0H84.9L69.2 44.5H84.9V85H0L15.6 41H0ZM91.9 0H135.9V85H91.9ZM143.1 0H184.1A34.3 34.3 0 0 1 184.1 68.6V85H143.1ZM223.9 0H267.9V85H223.9Z"/></svg>';
  var ICON_PATHS = {
    wheel: '<circle cx="12" cy="14" r="6.5"/><circle cx="12" cy="14" r="2"/><path d="M8.5 7.5V4h7v3.5"/>',
    wrench: '<path d="M14.5 4.5a4.5 4.5 0 0 0-5.4 5.9L3.5 16l4.5 4.5 5.6-5.6a4.5 4.5 0 0 0 5.9-5.4l-2.8 2.8-3.2-.8-.8-3.2z"/>',
    bag: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    /* კალკულატორი: გარბენის კალკულატორი */
    /* შედარება: ორი სვეტი */
    compare: '<rect x="3.5" y="4" width="7" height="16" rx="1.8"/><rect x="13.5" y="4" width="7" height="16" rx="1.8"/><path d="M5.5 8.5h3M5.5 12h3M5.5 15.5h3M15.5 8.5h3M15.5 12h3M15.5 15.5h3"/>',
    /* თამაში: ჯოისტიკი */
    game: '<path d="M7 8h10a4.5 4.5 0 0 1 4.3 5.8l-1 3.4a2.2 2.2 0 0 1-3.7.9L14.5 16h-5l-2.1 2.1a2.2 2.2 0 0 1-3.7-.9l-1-3.4A4.5 4.5 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8" y="6" width="8" height="3.5" rx="0.8"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>'
  };
  var ICON_OF = { wheels: "wheel", parts: "wrench", accessories: "bag", protection: "shield", print3d: "cube", calc: "calc", compare: "compare", game: "game" };
  function icon(id) {
    var p = ICON_PATHS[ICON_OF[id]];
    return p ? '<svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>" : "";
  }

  /* ======================================================================== */
  function build(input) {
    var C = input.catalog, I18N = input.i18n;
    var META = C.meta, BRANDS = C.brands, WHEELS = C.wheels;
    var TREE = C.categories || [], EXTRAS = C.extras || [];
    var TIPS = input.tips || [];          /* [{slug, ka:{title,desc,body}, en:{...}}] */
    var GUIDE = input.guide || {};        /* { ka: html, en: html } */
    var VER = input.versions || {};       /* { css, js }: ქეშის გასაახლებლად */
    var TODAY = input.today || "";        /* YYYY-MM-DD */
    var IMGSET = {};
    (input.images || []).forEach(function (n) { IMGSET[n] = true; });

    var files = {};
    var sitemap = [];                     /* [{ka, en, images:[...], lastmod}] */

    var brandOf = function (id) { return BRANDS.filter(function (b) { return b.id === id; })[0]; };
    var fullName = function (w) { return brandOf(w.brand).name + " " + w.model; };
    var byPrice = WHEELS.slice().sort(function (a, b) { return a.priceGel - b.priceGel; });
    var range = function (f) {
      var v = WHEELS.map(f).filter(function (x) { return x != null; });
      return [Math.min.apply(null, v), Math.max.apply(null, v)];
    };
    var PR = range(function (w) { return w.priceGel; });
    var SP = range(function (w) { return w.specs.topSpeedKmh; });
    var RG = range(function (w) { return w.specs.rangeKm; });
    var PHONE = "+" + META.whatsapp;
    var phoneShow = PHONE.replace(/^\+995(\d{3})(\d{2})(\d{2})(\d{2})$/, "+995 $1 $2 $3 $4");
    var HOURS = (META.hoursOpen || "12:00") + "-" + (META.hoursClose || "22:00");

    /* --- ფოტოები: შემცირებული ვერსიები (assets/img/), თუ აწყობისას შეიქმნა ---
       480 ბარათისთვის, 1000 მოდელის გვერდისთვის, 1600 სრული ეკრანისთვის,
       og.jpg ბმულის გაზიარებისთვის (WhatsApp, Facebook). თუ ვერსია არ არსებობს,
       ორიგინალს ვიყენებთ. */
    var stem = function (f) { return f.replace(/\.[^.]+$/, ""); };
    function img(file, size) {
      var v = stem(file) + "-" + size + (size === "og" ? ".jpg" : ".webp");
      return IMGSET[v] ? "/assets/img/" + v : "/assets/wheels/" + file;
    }
    function srcset(file) {
      var a = stem(file) + "-480.webp", b = stem(file) + "-1000.webp";
      return IMGSET[a] && IMGSET[b] ? "/assets/img/" + a + " 480w, /assets/img/" + b + " 1000w" : "";
    }
    function picture(file, alt, sizes, extra) {
      var ss = srcset(file);
      return '<img src="' + img(file, 1000) + '"' + (ss ? ' srcset="' + ss + '" sizes="' + sizes + '"' : "") +
        ' alt="' + esc(alt) + '"' + (extra || "") + ">";
    }

    /* --- ენის დამხმარე ---------------------------------------------------- */
    function mk(lang) {
      var D = I18N[lang] || {}, K = I18N.ka;
      var nf = new Intl.NumberFormat(lang === "ka" ? "ka-GE" : "en-US");
      var L = { lang: lang, other: lang === "ka" ? "en" : "ka", r: ROUTES[lang] };
      L.num = function (n) { return nf.format(n); };
      L.price = function (n) { return nf.format(n) + " ₾"; };
      L.stats = {
        from: L.price(PR[0]), to: L.price(PR[1]), n: WHEELS.length,
        smin: SP[0], smax: SP[1], rmin: RG[0], rmax: RG[1]
      };
      L.t = function (k, v) {
        var s = D[k] != null ? D[k] : K[k] != null ? K[k] : k;
        return fill(s, Object.assign({}, L.stats, v || {}));
      };
      L.loc = function (o) { return o && (o[lang] || o.ka); };
      L.wa = function (topic) {
        var text = topic ? L.t("wa.model", { x: topic }) : L.t("wa.hello");
        return "https://wa.me/" + META.whatsapp + "?text=" + encodeURIComponent(text);
      };
      return L;
    }

    /* --- მისამართები ----------------------------------------------------- */
    var U = {
      wheels: function (lang) { return ROUTES[lang].wheels; },
      brand: function (lang, b) { return ROUTES[lang].wheels + b.id + "/"; },
      product: function (lang, w) { return ROUTES[lang].wheels + w.id + "/"; },
      cat: function (lang, id) { return ROUTES[lang].cats[id] || (lang === "en" ? "/en/" : "/") + id + "/"; },
      tip: function (lang, slug) { return ROUTES[lang].tips + slug + "/"; },
      /* ნაწილის / აქსესუარის გვერდი: მისი განყოფილების ქვეშ, მაგ. /aksesuarebi/mirror-wrist/ */
      extra: function (lang, x) { return U.cat(lang, String(x.cat || "").split("/")[0]) + x.id + "/"; }
    };
    /* რჩეულები: ♡ ღილაკი (key: "w:<მონობორბლის id>" ან "x:<პროდუქტის id>"); სია ინახება ბრაუზერში (app.js) */
    function favBtn(L, key, cls, withLabel) {
      return '<button type="button" class="' + cls + '" data-fav="' + esc(key) + '" aria-pressed="false" data-add="' + esc(L.t("fav.add")) +
        '" data-remove="' + esc(L.t("fav.remove")) + '" data-added="' + esc(L.t("fav.added")) + '" aria-label="' + esc(L.t("fav.add")) +
        '" title="' + esc(L.t("fav.add")) + '">' + HEART + (withLabel ? "<span>" + esc(L.t("fav.btn")) + "</span>" : "") + "</button>";
    }
    /* გაზიარების ღილაკი: ტელეფონზე სისტემის "Share" ფანჯარა, კომპიუტერზე ბმულის კოპირება (app.js) */
    function shareBtn(L, path, title, cls, label) {
      return '<button type="button" class="' + (cls || "share") + '" data-share="' + esc(path) + '" data-title="' + esc(title) +
        '" data-copied="' + esc(L.t("share.copied")) + '" aria-label="' + esc(L.t("share.btn")) + '" title="' + esc(L.t("share.btn")) + '">' +
        SHARE + (label ? "<span>" + esc(label) + "</span>" : "") + "</button>";
    }
    var abs = function (p) { return SITE + p; };

    /* ===================================================================== */
    /* ნაწილები                                                               */
    /* ===================================================================== */
    /* ტექსტში ნახსენები ტელეფონის ნომერი (ნებისმიერი დაშორებით, მაგ. +995 598 66 61 11
       ან +995 598 666 111) ზარის ბმულად იქცევა, "მოგვწერე WhatsApp-ზე" კი WhatsApp-ის
       ბმულად. უკვე არსებულ ბმულებს და ტეგების ატრიბუტებს არ ეხება. */
    var PHONE_RE = new RegExp("\\+?" + String(META.whatsapp).split("").join("[\\s\\u00a0-]*"), "g");
    var WA_RE = { ka: /მოგვწერე WhatsApp-ზე/g, en: /message us on WhatsApp/gi };
    function linkify(L, html) {
      return html.split(/(<a\b[\s\S]*?<\/a>|<[^>]+>)/).map(function (part, i) {
        if (i % 2) return part;
        return part
          .replace(PHONE_RE, function (m) { return '<a class="tel-inline num" href="tel:' + PHONE + '">' + m + "</a>"; })
          .replace(WA_RE[L.lang] || WA_RE.ka, function (m) {
            return '<a class="wa-inline" href="' + esc(L.wa()) + '" target="_blank" rel="noopener">' + m + "</a>";
          });
      }).join("");
    }

    function waLink(L, topic, cls, label) {
      return '<a class="' + cls + '" href="' + esc(L.wa(topic)) + '" target="_blank" rel="noopener">' + label + "</a>";
    }

    function crumbs(L, list) {
      /* list: [[სახელი, მისამართი], ..., [ბოლო სახელი]] */
      var html = list.map(function (c, i) {
        return i < list.length - 1 ? '<a href="' + c[1] + '">' + esc(c[0]) + "</a>" : '<span aria-current="page">' + esc(c[0]) + "</span>";
      }).join(" / ");
      return '<nav class="crumbs" aria-label="' + esc(L.t("crumbs.label")) + '">' + html + "</nav>";
    }
    function crumbsLd(list) {
      return {
        "@type": "BreadcrumbList",
        itemListElement: list.map(function (c, i) {
          var item = { "@type": "ListItem", position: i + 1, name: c[0] };
          if (c[1]) item.item = abs(c[1]);
          return item;
        })
      };
    }

    /* ჰედერის კატალოგის სია: ყველა ბმული ნამდვილი გვერდია */
    function navLink(href, label, popup, ico) {
      var lat = /^[\x20-\x7E]+$/.test(label);
      return '<a href="' + href + '"' + (lat ? ' class="nav__lat"' : "") + (popup ? ' aria-haspopup="true"' : "") + ">" +
        (ico || "") + '<span class="nav__label">' + esc(label) + "</span></a>";
    }
    function navNode(href, label, inner, ico) {
      return '<div class="nav__sub"><div class="nav__row">' + navLink(href, label, true, ico) +
        '<button class="nav__toggle" data-sub-toggle aria-expanded="false" aria-label="' + esc(label) + '">▾</button>' +
        '</div><div class="nav__submenu">' + inner + "</div></div>";
    }
    function navTree(L, n, p) {
      var href = U.cat(L.lang, p[0]) + (p.length > 1 ? "#" + p.join("/") : "");
      var ico = p.length === 1 ? icon(n.id) : "";
      if (!n.children || !n.children.length) return navLink(href, L.loc(n.name), false, ico);
      return navNode(href, L.loc(n.name), n.children.map(function (ch) { return navTree(L, ch, p.concat(ch.id)); }).join(""), ico);
    }

    function header(L, cur, alt) {
      var r = L.r;
      var item = function (key, href) {
        return '<a href="' + href + '"' + (cur === key ? ' aria-current="page"' : "") + ">" + esc(L.t("nav." + key)) + "</a>";
      };
      var wheels = navNode(r.wheels, L.t("cat.wheels"),
        /* ბრენდზე მაუსის მიტანისას იშლება მისი მოდელები (ფასის მიხედვით) */
        BRANDS.map(function (b) {
          var models = byPrice.filter(function (w) { return w.brand === b.id; });
          return models.length
            ? navNode(U.brand(L.lang, b), b.name, models.map(function (w) { return navLink(U.product(L.lang, w), w.model); }).join(""))
            : navLink(U.brand(L.lang, b), b.name);
        }).join(""), icon("wheels"));
      var menu = wheels + TREE.map(function (n) { return navTree(L, n, [n.id]); }).join("");
      var langLink = function (lg, href) {
        return '<a href="' + href + '" hreflang="' + lg + '" lang="' + lg + '"' + (lg === L.lang ? ' aria-current="true"' : "") + ">" +
          esc(L.t("lang." + lg)) + "</a>";
      };
      var hrefs = {}; hrefs[L.lang] = alt.self; hrefs[L.other] = alt.other;
      return (
        '<a class="skip" href="#main">' + esc(L.t("skip")) + "</a>\n" +
        '<header class="top">\n  <div class="wrap top__in">\n' +
        '    <a class="logo" href="' + r.home + '" aria-label="ZIPI.GE">' +
        '<span class="logo__mark">' + LOGO + '</span><span class="logo__sub">' + esc(L.t("logo.sub")) + "</span></a>\n" +
        '    <button class="top__burger" id="burger" aria-expanded="false" aria-controls="nav" aria-label="' + esc(L.t("nav.menu")) + '">☰</button>\n' +
        '    <nav class="nav" id="nav">\n' +
        "      " + item("home", r.home) + "\n" +
        '      <div class="nav__drop">' +
        '<a href="' + r.wheels + '" aria-haspopup="true"' + (cur === "catalog" ? ' aria-current="page"' : "") + ">" + esc(L.t("nav.catalog")) + "</a>" +
        '<button class="nav__toggle" data-nav-toggle aria-expanded="false" aria-controls="navCats" aria-label="' + esc(L.t("nav.catalogMenu")) + '">▾</button>' +
        '<div class="nav__menu" id="navCats">' + menu + "</div></div>\n" +
        "      " + item("service", r.service) + "\n" +
        "      " + item("tips", r.tips) + "\n" +
        /* ინსტრუმენტები: მაუსის მიტანისას იშლება ქვემენიუ (როგორც "კატალოგი") */
        '      <div class="nav__drop">' +
        '<a href="' + r.tools + '" aria-haspopup="true"' + (cur === "tools" ? ' aria-current="page"' : "") + ">" + esc(L.t("nav.tools")) + "</a>" +
        '<button class="nav__toggle" data-nav-toggle aria-expanded="false" aria-controls="navTools" aria-label="' + esc(L.t("nav.tools")) + '">▾</button>' +
        '<div class="nav__menu" id="navTools">' + navLink(r.calc, L.t("calc.h1"), false, icon("calc")) +
          navLink(r.compare, L.t("cmpPage.h1"), false, icon("compare")) +
          navLink("/game.html", L.t("game.h2"), false, icon("game")) + "</div></div>\n" +
        "      " + item("about", r.about) + "\n" +
        "    </nav>\n" +
        /* ძებნა: ფანჯარას და ძებნას app.js აკეთებს, ტექსტები აქედან იღებს */
        '    <button class="top__search" type="button" data-search-open data-index="/assets/search-' + L.lang + ".json?v=" + (VER.js || "1") +
        '" data-ph="' + esc(L.t("search.ph")) + '" data-hint="' + esc(L.t("search.hint")) + '" data-empty="' + esc(L.t("search.empty")) +
        '" data-wa="' + esc(L.wa(null)) + '" data-wa-label="' + esc(L.t("search.wa")) + '" data-close="' + esc(L.t("cta.close")) +
        '" aria-label="' + esc(L.t("search.btn")) + '" title="' + esc(L.t("search.btn")) + ' (Ctrl+K)">' + SEARCH + "</button>\n" +
        /* რჩეულები: ♡ და რაოდენობა; დაჭერით იხსნება სია (app.js) */
        '    <button class="top__fav" type="button" data-fav-open data-title="' + esc(L.t("fav.title")) + '" data-empty="' + esc(L.t("fav.empty")) +
        '" data-wa-num="' + esc(META.whatsapp) + '" data-wa-intro="' + esc(L.t("fav.waIntro")) + '" data-wa-label="' + esc(L.t("fav.wa")) +
        '" data-remove="' + esc(L.t("fav.remove")) + '" data-close="' + esc(L.t("cta.close")) +
        '" aria-label="' + esc(L.t("fav.title")) + '" title="' + esc(L.t("fav.title")) + '">' + HEART +
        '<span class="top__favn" hidden>0</span></button>\n' +
        '    <div class="seg seg--lang" aria-label="' + esc(L.t("lang.label")) + '">' + langLink("ka", hrefs.ka) + langLink("en", hrefs.en) + "</div>\n" +
        '    <div class="seg seg--theme" aria-label="' + esc(L.t("theme.label")) + '">' +
        '<button data-theme-set="light" aria-pressed="false" title="' + esc(L.t("theme.light")) + '">☀</button>' +
        '<button data-theme-set="dark" aria-pressed="false" title="' + esc(L.t("theme.dark")) + '">☾</button></div>\n' +
        "  </div>\n</header>\n"
      );
    }

    function footer(L) {
      var r = L.r;
      var li = function (href, label, lat) { return '<li><a href="' + href + '"' + (lat ? ' class="lat"' : "") + ">" + esc(label) + "</a></li>"; };
      return (
        '<footer class="foot">\n  <div class="wrap">\n    <div class="foot__in">\n' +
        '      <div><a class="logo" href="' + r.home + '" aria-label="ZIPI.GE"><span class="logo__mark">' + LOGO + "</span>" +
        '<span class="logo__sub">' + esc(L.t("logo.sub")) + "</span></a>" +
        '<p class="foot__blurb">' + esc(L.t("foot.blurb")) + "</p></div>\n" +
        '      <div><h2 class="foot__h">' + esc(L.t("foot.catalog")) + "</h2><ul>" +
          li(r.wheels, L.t("cat.wheels")) +
          BRANDS.map(function (b) { return li(U.brand(L.lang, b), b.name, true); }).join("") +
          TREE.map(function (n) { return li(U.cat(L.lang, n.id), L.loc(n.name)); }).join("") +
        "</ul></div>\n" +
        '      <div><h2 class="foot__h">' + esc(L.t("foot.models")) + "</h2><ul>" +
          byPrice.map(function (w) { return li(U.product(L.lang, w), fullName(w), true); }).join("") +
        "</ul></div>\n" +
        '      <div><h2 class="foot__h">' + esc(L.t("foot.shop")) + "</h2><ul>" +
          li(r.service, L.t("svc.eyebrow")) + li(r.guide, L.t("nav.guide")) + li(r.tips, L.t("nav.tips")) + li(r.calc, L.t("calc.h1")) +
          li(r.about, L.t("nav.about")) + li(r.about + "#contact", L.t("nav.contact")) +
        "</ul></div>\n" +
        '      <div><h2 class="foot__h">' + esc(L.t("foot.contact")) + "</h2><ul>" +
          '<li><a class="num" href="tel:' + PHONE + '">' + phoneShow + "</a></li>" +
          "<li>" + waLink(L, null, "", "WhatsApp") + "</li>" +
          "<li>" + esc(L.t("contact.addressValue")) + "</li>" +
          '<li class="num">' + HOURS + "</li>" +
        "</ul></div>\n" +
        '    </div>\n    <div class="foot__bar"><span>© <span class="num">' + TODAY.slice(0, 4) + "</span> ZIPI.GE</span></div>\n" +
        "  </div>\n</footer>\n"
      );
    }

    /* --- მოდელის ბარათი --------------------------------------------------- */
    function card(L, w, h) {
      var b = brandOf(w.brand), full = fullName(w), url = U.product(L.lang, w), s = w.specs;
      h = h || "h3";
      return (
        '<article class="card" data-id="' + w.id + '" data-brand="' + w.brand + '" data-price="' + w.priceGel +
          '" data-power="' + s.motorW + '" data-range="' + s.rangeKm + '">' +
          /* ფოტოები ისრებით და swipe-ით; ფოტოზე დაჭერა დეტალებს ხსნის */
          '<div class="card__plate xgal xgal--link" data-gal="' + esc(JSON.stringify(w.images.map(function (f) { return [img(f, 1000), img(f, 1600)]; }))) + '">' +
            '<a class="xgal__link" href="' + url + '" tabindex="-1" aria-hidden="true">' +
              picture(w.images[0], full, "(max-width: 600px) 90vw, 300px", ' loading="lazy" decoding="async"') + "</a>" +
            (w.images.length > 1
              ? '<button class="sheet__arrow sheet__arrow--prev" data-photo-step="-1" aria-label="' + esc(L.t("viewer.prev")) + '">‹</button>' +
                '<button class="sheet__arrow sheet__arrow--next" data-photo-step="1" aria-label="' + esc(L.t("viewer.next")) + '">›</button>' +
                '<span class="xgal__count">1 / ' + w.images.length + "</span>"
              : "") +
          "</div>" +
          '<button class="pick" data-pick="' + w.id + '" aria-pressed="false">' + esc(L.t("cmp.add")) + "</button>" +
          shareBtn(L, url, full, "share share--card") + favBtn(L, "w:" + w.id, "fav fav--card") +
          '<div class="card__body">' +
            '<span class="card__brand">' + esc(b.name) + "</span>" +
            /* ბრენდი უკვე წერია ზემოთ; სათაურში სრული სახელი რჩება ძიებისთვის, ეკრანზე მხოლოდ მოდელი ჩანს */
            "<" + h + ' class="card__name"><a href="' + url + '"><span class="sr-only">' + esc(b.name) + " </span>" + esc(w.model) + "</a></" + h + ">" +
            '<div class="specs">' +
              '<span class="spec">' + L.num(s.motorW) + " W</span>" +
              '<span class="spec">' + L.num(s.batteryWh) + " Wh</span>" +
              '<span class="spec">' + s.topSpeedKmh + " " + esc(L.t("unit.kmh")) + "</span>" +
            "</div>" +
            '<div class="card__tags">' +
              '<span class="stock stock--ask">' + esc(L.t("stock.ask")) + "</span>" +
              '<span class="warr">' + SHIELD + esc(L.t("warranty.short", { n: META.warrantyMonths })) + "</span>" +
            "</div>" +
            '<div class="card__price">' +
              '<div class="price">' + L.price(w.priceGel) + (w.oldPriceGel ? "<s>" + L.price(w.oldPriceGel) + "</s>" : "") + "</div>" +
              '<div class="card__acts">' +
                '<a class="btn btn--sm" href="' + url + '">' + esc(L.t("cta.details")) + "</a>" +
                waLink(L, full, "btn btn--sm btn--soft", esc(L.t("cta.waShort"))) +
              "</div>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }

    /* პროდუქტის (მონობორბლის გარდა) ბარათი: ფოტოები ისრებით და swipe-ით,
       ფოტოზე ან სახელზე დაჭერა პროდუქტის გვერდს ხსნის.
       data-gal: [[ფოტო ბარათისთვის, ფოტო სრული ეკრანისთვის], ...] */
    function extraPlate(L, x, name, url) {
      var list = x.images || [];
      if (!list.length) return '<a class="card__plate" href="' + url + '" tabindex="-1" aria-hidden="true"></a>';
      var gal = JSON.stringify(list.map(function (f) { return [img(f, 1000), img(f, 1600)]; }));
      return '<div class="card__plate xgal xgal--link" data-gal="' + esc(gal) + '">' +
        '<a class="xgal__link" href="' + url + '" tabindex="-1" aria-hidden="true">' +
          picture(list[0], name, "(max-width: 600px) 90vw, 300px", ' loading="lazy" decoding="async"') + "</a>" +
        (list.length > 1
          ? '<button class="sheet__arrow sheet__arrow--prev" data-photo-step="-1" aria-label="' + esc(L.t("viewer.prev")) + '">‹</button>' +
            '<button class="sheet__arrow sheet__arrow--next" data-photo-step="1" aria-label="' + esc(L.t("viewer.next")) + '">›</button>' +
            '<span class="xgal__count">1 / ' + list.length + "</span>"
          : "") +
        "</div>";
    }

    function extraCard(L, x, h) {
      var name = L.loc(x.name), url = U.extra(L.lang, x);
      h = h || "h2";
      return (
        '<article class="card" data-cat="' + esc(x.cat || "") + '">' +
          extraPlate(L, x, name, url) +
          shareBtn(L, url, name, "share share--card") + favBtn(L, "x:" + x.id, "fav fav--card") +
          '<div class="card__body">' +
            "<" + h + ' class="card__name"><a href="' + url + '">' + esc(name) + "</a></" + h + ">" +
            (x.blurb ? '<p class="sheet__blurb">' + esc(L.loc(x.blurb)) + "</p>" : "") +
            '<div class="card__price">' +
              (x.priceGel != null ? '<div class="price">' + L.price(x.priceGel) + "</div>" : "") +
              '<div class="card__acts">' +
                '<a class="btn btn--sm" href="' + url + '">' + esc(L.t("cta.details")) + "</a>" +
                waLink(L, name, "btn btn--sm btn--soft", esc(L.t("cta.waShort"))) +
              "</div>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }

    /* კატალოგის მთავარი განყოფილებები (ღილაკები) */
    function catChips(L, cur) {
      var chip = function (id, href, label) {
        return '<a class="chip" href="' + href + '"' + (id === cur ? ' aria-current="page"' : "") + ">" + icon(id) + esc(label) + "</a>";
      };
      return '<nav class="cats" aria-label="' + esc(L.t("nav.catalogMenu")) + '">' +
        chip("wheels", L.r.wheels, L.t("cat.wheels")) +
        TREE.map(function (n) { return chip(n.id, U.cat(L.lang, n.id), L.loc(n.name)); }).join("") + "</nav>";
    }

    /* --- მახასიათებლების სტრიქონები (გვერდიც და შედარებაც) ---------------- */
    function rows(L) {
      var dash = "—";
      var unit = function (v, u) { return v == null ? dash : L.num(v) + " " + u; };
      /* "2.5-3" -> "2,5–3 სთ" (ენის მიხედვით) */
      var hours = function (s) {
        return "~" + String(s).split("-").map(function (x) { return L.num(Number(x)); }).join("–") + " " + L.t("unit.h");
      };
      return [
        { k: "spec.price", onlyCmp: true, best: "low", num: function (w) { return w.priceGel; }, show: function (w) { return L.price(w.priceGel); } },
        { k: "spec.motor", best: "high", num: function (w) { return w.specs.motorW; }, show: function (w) { return unit(w.specs.motorW, "W"); }, code: "WTT", v: function (w) { return w.specs.motorW; } },
        { k: "spec.peak", best: "high", num: function (w) { return w.specs.peakW; }, show: function (w) { return unit(w.specs.peakW, "W"); }, code: "WTT", v: function (w) { return w.specs.peakW; } },
        { k: "spec.battery", best: "high", num: function (w) { return w.specs.batteryWh; }, show: function (w) { return unit(w.specs.batteryWh, "Wh"); }, code: "WHR", v: function (w) { return w.specs.batteryWh; } },
        { k: "spec.voltage", best: "high", num: function (w) { return w.specs.voltage; }, show: function (w) { return unit(w.specs.voltage, "V"); }, code: "VLT", v: function (w) { return w.specs.voltage; } },
        { k: "spec.cells", best: null, show: function (w) { return w.specs.cells || dash; }, v: function (w) { return w.specs.cells; } },
        { k: "spec.speed", best: "high", num: function (w) { return w.specs.topSpeedKmh; }, show: function (w) { return unit(w.specs.topSpeedKmh, L.t("unit.kmh")); }, code: "KMH", v: function (w) { return w.specs.topSpeedKmh; } },
        { k: "spec.range", best: "high", num: function (w) { return w.specs.rangeKm; }, show: function (w) { return unit(w.specs.rangeKm, L.t("unit.km")); }, code: "KMT", v: function (w) { return w.specs.rangeKm; } },
        { k: "spec.tire", best: null, show: function (w) { return w.specs.tire || dash; }, v: function (w) { return w.specs.tire; } },
        { k: "spec.susp", best: "high", num: function (w) { return w.specs.suspensionMm; },
          show: function (w) { return w.specs.suspensionMm ? unit(w.specs.suspensionMm, L.t("unit.mm")) : L.t("spec.none"); }, code: "MMT", v: function (w) { return w.specs.suspensionMm || null; } },
        { k: "spec.suspType", best: null, show: function (w) { return w.specs.suspType ? L.t("susp." + w.specs.suspType) : dash; }, v: function (w) { return w.specs.suspType ? L.t("susp." + w.specs.suspType) : null; } },
        { k: "spec.weight", best: "low", num: function (w) { return w.specs.weightKg; }, show: function (w) { return unit(w.specs.weightKg, L.t("unit.kg")); }, code: "KGM", v: function (w) { return w.specs.weightKg; } },
        { k: "spec.charger", best: "high", num: function (w) { return w.specs.chargerA; }, show: function (w) { return unit(w.specs.chargerA, "A"); }, code: "AMP", v: function (w) { return w.specs.chargerA; } },
        /* დატენვის დრო ქარხნული დამტენით, და მაქსიმალური რეკომენდებული დენით */
        { k: "spec.chargeTime", best: null, show: function (w) { return w.specs.chargeH ? hours(w.specs.chargeH) : dash; },
          v: function (w) { return w.specs.chargeH ? hours(w.specs.chargeH) : null; } },
        { k: "spec.fastCharge", best: null,
          show: function (w) { return w.specs.fastA ? w.specs.fastA + " A · " + hours(w.specs.fastH) : dash; },
          v: function (w) { return w.specs.fastA ? w.specs.fastA + " A, " + hours(w.specs.fastH) : null; } },
        { k: "spec.load", best: "high", num: function (w) { return w.specs.maxLoadKg; }, show: function (w) { return unit(w.specs.maxLoadKg, L.t("unit.kg")); }, code: "KGM", v: function (w) { return w.specs.maxLoadKg; } },
        { k: "spec.climb", best: "high", num: function (w) { return w.specs.climbDeg; }, show: function (w) { return w.specs.climbDeg == null ? dash : w.specs.climbDeg + "°"; }, code: "DD", v: function (w) { return w.specs.climbDeg; } },
        { k: "spec.ip", best: null, show: function (w) { return w.specs.ip || dash; }, v: function (w) { return w.specs.ip; } },
        { k: "spec.warranty", best: null, show: function () { return L.t("warranty.long", { n: META.warrantyMonths }); } }
      ];
    }

    /* შედარებისთვის საჭირო მონაცემები: app.js ამას კითხულობს */
    function cmpData(L) {
      var R = rows(L);
      var s = {};
      ["cmp.add", "cmp.added", "cmp.tray", "cmp.max", "cmp.remove", "cmp.removeShort", "cmp.needTwo", "cmp.go", "cta.waShort"]
        .forEach(function (k) { s[k] = L.t(k, { n: "{n}", m: "{m}", x: "{x}" }); });
      return {
        max: 4, s: s,
        rows: R.map(function (r) { return { l: L.t(r.k), b: r.best || "" }; }),
        w: WHEELS.map(function (w) {
          return {
            id: w.id, b: brandOf(w.brand).name, m: w.model, u: U.product(L.lang, w), i: img(w.images[0], 480),
            wa: L.wa(fullName(w)),
            v: R.map(function (r) { return r.show(w); }),
            n: R.map(function (r) { return r.best && r.num ? r.num(w) : null; })
          };
        })
      };
    }

    function trayAndCmp(L) {
      return (
        '<div class="tray" id="tray" hidden><div class="tray__in"><div class="tray__picks" id="trayPicks"></div>' +
        '<div class="tray__acts"><button class="btn btn--sm btn--ghost" data-cmp-clear>' + esc(L.t("cmp.clear")) + "</button>" +
        '<button class="btn btn--sm" id="trayGo" data-cmp-open>' + esc(L.t("cmp.eyebrow")) + "</button></div></div></div>\n" +
        '<dialog id="cmp" class="cmp" aria-labelledby="cmpTitle">' +
        '<button class="sheet__x" data-close aria-label="' + esc(L.t("cta.close")) + '">✕</button>' +
        '<div class="cmp__head"><p class="eyebrow">' + esc(L.t("cmp.eyebrow")) + "</p>" +
        '<h2 id="cmpTitle">' + esc(L.t("cmp.title")) + "</h2>" +
        '<label class="cmp__only"><input type="checkbox" id="cmpOnly"><span>' + esc(L.t("cmp.only")) + "</span></label>" +
        '<p class="note">' + esc(L.t("cmp.legend")) + "</p></div>" +
        '<div class="cmp__scroll" id="cmpBody"></div></dialog>\n' +
        '<script type="application/json" id="zipiCmp">' + json(cmpData(L)) + "</script>\n"
      );
    }

    /* --- სტრუქტურირებული მონაცემები (schema.org, JSON-LD) ---------------- */
    function storeLd(L) {
      var days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      var hours = { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: META.hoursOpen || "12:00", closes: META.hoursClose || "22:00" };
      return {
        "@type": "Store",
        "@id": SITE + "/#store",
        name: "ZIPI.GE",
        alternateName: ["ZIPI", "ზიპი"],
        description: L.t("seo.home.desc"),
        url: SITE + "/",
        logo: SITE + "/assets/icons/logo-512.png",
        image: SITE + "/assets/icons/logo-512.png",
        telephone: PHONE,
        priceRange: L.price(PR[0]) + " - " + L.price(PR[1]),
        currenciesAccepted: "GEL",
        address: { "@type": "PostalAddress", addressLocality: "Tbilisi", addressCountry: "GE" },
        areaServed: { "@type": "Country", name: "Georgia" },
        contactPoint: {
          "@type": "ContactPoint", telephone: PHONE, contactType: "sales",
          availableLanguage: ["ka", "en"], hoursAvailable: hours
        },
        knowsAbout: ["electric unicycle", "EUC", "monowheel", "e-unicycle", "ელექტრო მონობორბალი", "მონობორბალი",
          "მონოციკლი", "მონოვილი", "ცალბორბალა", "ელექტრო ბორბალი", "უნიციკლი", "ელექტრო უნიციკლი", "моноколесо",
          "electric unicycle Tbilisi"].concat(BRANDS.map(function (b) { return b.name; })),
        brand: BRANDS.map(function (b) { return { "@type": "Brand", name: b.name }; })
      };
    }
    function websiteLd(L) {
      return { "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "ZIPI.GE", inLanguage: L.lang, publisher: { "@id": SITE + "/#store" } };
    }
    function nextYearDate() {
      var y = Number(TODAY.slice(0, 4)) || 2026;
      return (y + 1) + TODAY.slice(4);
    }
    function productLd(L, w) {
      var url = abs(U.product(L.lang, w));
      var avail = w.availability || META.availability;
      var offer = {
        "@type": "Offer",
        url: url,
        price: String(w.priceGel),
        priceCurrency: "GEL",
        priceValidUntil: nextYearDate(),
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": SITE + "/#store" },
        areaServed: { "@type": "Country", name: "Georgia" },
        warranty: {
          "@type": "WarrantyPromise",
          durationOfWarranty: { "@type": "QuantitativeValue", value: META.warrantyMonths, unitCode: "MON" }
        }
      };
      if (avail) offer.availability = "https://schema.org/" + avail;
      return {
        "@type": "Product",
        "@id": url + "#product",
        name: fullName(w),
        alternateName: fullName(w) + " " + L.t("product.kind").toLowerCase(),
        description: L.loc(w.blurb),
        image: w.images.slice(0, 6).map(function (f, i) { return abs(i ? img(f, 1000) : img(f, "og")); }),
        brand: { "@type": "Brand", name: brandOf(w.brand).name },
        model: w.model,
        sku: w.id,
        category: L.t("product.kind"),
        weight: w.specs.weightKg != null ? { "@type": "QuantitativeValue", value: w.specs.weightKg, unitCode: "KGM" } : undefined,
        additionalProperty: rows(L).filter(function (r) { return r.v && r.v(w) != null; }).map(function (r) {
          var p = { "@type": "PropertyValue", name: L.t(r.k), value: r.v(w) };
          if (r.code) p.unitCode = r.code;
          return p;
        }),
        offers: offer
      };
    }
    function itemListLd(L, list) {
      return {
        "@type": "ItemList",
        itemListElement: list.map(function (w, i) {
          return { "@type": "ListItem", position: i + 1, url: abs(U.product(L.lang, w)), name: fullName(w) };
        })
      };
    }
    function ldScript(L, nodes) {
      var graph = [storeLd(L), websiteLd(L)].concat(nodes || []);
      return '<script type="application/ld+json">' + json({ "@context": "https://schema.org", "@graph": graph }) + "</script>\n";
    }

    /* --- გვერდის ჩარჩო ---------------------------------------------------- */
    function page(L, o) {
      /* o: path, alt (მეორე ენის მისამართი), title, desc, cur, body, ld[], og (ფოტო),
            ogType, noindex, cmp, viewer, preload, headExtra, sitemapImages */
      var other = o.alt;
      var paths = {}; paths[L.lang] = o.path; paths[L.other] = other;
      var ogImg = abs(o.og || "/assets/icons/og.png");
      var robots = o.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1";
      var html =
        "<!doctype html>\n" +
        '<html lang="' + L.lang + '">\n<head>\n' +
        '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
        "<title>" + esc(o.title) + "</title>\n" +
        '<meta name="description" content="' + esc(o.desc) + '">\n' +
        '<meta name="robots" content="' + robots + '">\n' +
        '<link rel="canonical" href="' + abs(o.path) + '">\n' +
        (other ? '<link rel="alternate" hreflang="ka" href="' + abs(paths.ka) + '">\n' +
          '<link rel="alternate" hreflang="en" href="' + abs(paths.en) + '">\n' +
          '<link rel="alternate" hreflang="x-default" href="' + abs(paths.ka) + '">\n' : "") +
        '<meta property="og:site_name" content="ZIPI.GE">\n' +
        '<meta property="og:title" content="' + esc(o.title) + '">\n' +
        '<meta property="og:description" content="' + esc(o.desc) + '">\n' +
        '<meta property="og:type" content="' + (o.ogType || "website") + '">\n' +
        '<meta property="og:url" content="' + abs(o.path) + '">\n' +
        '<meta property="og:image" content="' + ogImg + '">\n' +
        '<meta property="og:locale" content="' + (L.lang === "ka" ? "ka_GE" : "en_US") + '">\n' +
        '<meta property="og:locale:alternate" content="' + (L.lang === "ka" ? "en_US" : "ka_GE") + '">\n' +
        '<meta name="twitter:card" content="summary_large_image">\n' +
        '<meta name="color-scheme" content="dark light">\n' +
        '<meta name="theme-color" content="#0c0d10">\n' +
        '<link rel="icon" href="/favicon.ico?v=2" sizes="32x32">\n' +
        '<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">\n' +
        '<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png?v=2">\n' +
        '<link rel="manifest" href="/site.webmanifest">\n' +
        /* შრიფტები გვერდის ჩვენებას არ აჩერებს: ჯერ სისტემური შრიფტით ჩანს, მერე იცვლება */
        '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&amp;family=Noto+Sans+Georgian:wght@400;600;700&amp;display=swap" media="print" onload="this.media=\'all\'">\n' +
        '<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&amp;family=Noto+Sans+Georgian:wght@400;600;700&amp;display=swap"></noscript>\n' +
        '<link rel="stylesheet" href="/assets/styles.css?v=' + (VER.css || "1") + '">\n' +
        (o.preload ? '<link rel="preload" as="image" href="' + o.preload.href + '"' +
          (o.preload.srcset ? ' imagesrcset="' + o.preload.srcset + '" imagesizes="' + o.preload.sizes + '"' : "") + ' fetchpriority="high">\n' : "") +
        /* თემა: ვსვამთ ჩვენებამდე, რომ გვერდი არასწორი ფერით არ აციმციმდეს */
        '<script>try{var t=localStorage.getItem("zipi-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script>\n' +
        (o.headExtra || "") +
        ldScript(L, o.ld) +
        '<script src="/assets/app.js?v=' + (VER.js || "1") + '" defer></script>\n' +
        "</head>\n<body>\n" +
        header(L, o.cur, { self: o.path, other: other || L.r.home.replace(/^\/(en\/)?/, L.other === "en" ? "/en/" : "/") }) +
        '<main id="main">\n' + linkify(L, o.body) + "\n</main>\n" +
        footer(L) +
        (o.cmp ? trayAndCmp(L) : "") +
        (o.viewer ? viewerDialog(L) : "") +
        "</body>\n</html>\n";
      files[o.path + (/\/$/.test(o.path) ? "index.html" : "")] = html;
      return html;
    }

    function addSitemap(key, pathsByLang, extra) {
      sitemap.push(Object.assign({ key: key, ka: pathsByLang.ka, en: pathsByLang.en }, extra || {}));
    }

    /* ===================================================================== */
    /* გვერდები                                                              */
    /* ===================================================================== */

    /* --- მთავარი ---------------------------------------------------------- */
    /* მთავარ გვერდზე "სხვა პროდუქცია": ოთხი განყოფილება ფილებად (არა ყველა პროდუქტი).
       აქსესუარები და დამცავები დიდი ფილებია (პრიორიტეტი), ნაწილები და 3D ბეჭდვა პატარა.
       ფილაში 4-მდე ფოტოა, პადები ბოლოს (ნაკლები პრიორიტეტი); ცარიელ განყოფილებაში "მალე". */
    var SHOWCASE = { big: ["accessories", "protection"], small: ["parts", "print3d"], last: ["pads"] };
    function moreShowcase(L) {
      var nodeOf = function (id) { return TREE.filter(function (n) { return n.id === id; })[0]; };
      var tile = function (id, big) {
        var n = nodeOf(id);
        if (!n) return "";
        var items = EXTRAS.filter(function (x) { return String(x.cat || "").split("/")[0] === id && catTrail(x).length; });
        /* თითო ქვეკატეგორიიდან თითო ფოტო (მრავალფეროვნება), პადები ბოლოს; მერე დანარჩენით ივსება */
        var rank = function (x) { return SHOWCASE.last.indexOf(String(x.cat).split("/")[1]) >= 0 ? 1 : 0; };
        var withImg = items.filter(function (x) { return x.images && x.images.length; }).sort(function (a, b) { return rank(a) - rank(b); });
        var seen = {}, firsts = withImg.filter(function (x) { var s = String(x.cat).split("/")[1]; if (seen[s]) return false; seen[s] = 1; return true; });
        var shots = firsts.concat(withImg.filter(function (x) { return firsts.indexOf(x) < 0; })).slice(0, big ? 4 : 0);
        var prices = items.map(function (x) { return x.priceGel; }).filter(function (p) { return p != null; });
        var subs = (n.children || []).slice().sort(function (a, b) { return (SHOWCASE.last.indexOf(a.id) >= 0) - (SHOWCASE.last.indexOf(b.id) >= 0); });
        var url = U.cat(L.lang, id);
        return '<a class="more__tile' + (big ? " more__tile--big" : "") + '" href="' + url + '">' +
          '<span class="more__top"><span class="more__ico">' + icon(id) + "</span>" +
            '<span class="more__name">' + esc(L.loc(n.name)) + "</span>" +
            '<span class="more__count">' + esc(items.length ? L.t("more.count", { n: items.length }) : L.t("more.soon")) + "</span></span>" +
          (shots.length ? '<span class="more__shots">' + shots.map(function (x) {
            return '<span class="more__shot"><img src="' + img(x.images[0], 480) + '" alt="' + esc(L.loc(x.name)) + '" loading="lazy" decoding="async"></span>';
          }).join("") + "</span>" : "") +
          '<span class="more__subs">' + subs.slice(0, big ? 6 : 3).map(function (c) { return "<span>" + esc(L.loc(c.name)) + "</span>"; }).join("") + "</span>" +
          '<span class="more__foot">' + (prices.length ? "<b>" + esc(L.t("more.from", { p: L.price(Math.min.apply(null, prices)) })) + "</b>" : "<span></span>") +
            '<span class="more__go">' + esc(L.t("more.go")) + " →</span></span>" +
          "</a>";
      };
      return '<section class="sec more" id="more">\n<div class="wrap">\n' +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("more.eyebrow")) + "</p><h2>" + esc(L.t("more.h2")) + "</h2></div></div>\n" +
        '<div class="more__grid">' + SHOWCASE.big.map(function (id) { return tile(id, true); }).join("") +
          '<div class="more__small">' + SHOWCASE.small.map(function (id) { return tile(id, false); }).join("") + "</div></div>\n" +
        "</div>\n</section>\n";
    }

    function homePage(L) {
      var first = byPrice[0];
      var slides = byPrice.map(function (w, i) {
        var b = brandOf(w.brand), s = w.specs;
        return (
          '<a class="flag__slide" href="' + U.product(L.lang, w) + '" data-on="' + (i ? 0 : 1) + '" draggable="false"' +
            ' role="tabpanel" aria-label="' + esc(fullName(w)) + '"' + (i ? ' aria-hidden="true" tabindex="-1"' : "") + ">" +
            '<span class="flag__plate">' +
              picture(w.images[0], fullName(w), "(max-width: 900px) 92vw, 600px",
                ' draggable="false"' + (i ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"')) +
              '<span class="flag__hint" aria-hidden="true">' + esc(L.t("flag.hint")) + " →</span></span>" +
            '<span class="flag__meta"><span>' +
              '<span class="flag__brand">' + esc(b.name) + "</span>" +
              '<span class="flag__name">' + esc(w.model) + "</span>" +
              '<span class="specs flag__specs">' +
                '<span class="spec">' + L.num(s.motorW) + " W</span>" +
                '<span class="spec">' + L.num(s.batteryWh) + " Wh</span>" +
                '<span class="spec">' + s.topSpeedKmh + " " + esc(L.t("unit.kmh")) + "</span>" +
                '<span class="spec">' + s.rangeKm + " " + esc(L.t("unit.km")) + "</span>" +
              "</span></span>" +
              '<span class="flag__price">' + L.price(w.priceGel) + "</span>" +
            "</span></a>"
        );
      }).join("");
      var dots = byPrice.map(function (w, i) {
        return '<button class="flag__dot" role="tab" aria-selected="' + (i === 0) + '" data-flag="' + i + '" aria-label="' + esc(fullName(w)) + '" title="' + esc(fullName(w)) + '"></button>';
      }).join("");

      var tips = TIPS.slice(0, 3).map(function (tp, i) { return tipCard(L, tp, i); }).join("");

      var body =
        '<section class="hero" id="hero">\n<div class="wrap hero__in">\n<div class="hero__copy">\n' +
        '<h1><span class="hero__kicker">' + esc(L.t("home.kicker")) + "</span><em>" + esc(L.t("hero.h1b")) + "</em> <span>" + esc(L.t("hero.h1c")) + "</span></h1>\n" +
        /* ბრენდების სახელები მუქად (ტექსტში რაც წერია, ის გამოჩნდება) */
        '<p class="lead hero__lead">' + esc(L.t("hero.lead")).replace(new RegExp("(" + BRANDS.map(function (b) { return b.name; }).join("|") + ")", "gi"), "<b>$1</b>") + "</p>\n" +
        '<p class="lead hero__lead">' + esc(L.t("hero.lead2")) + "</p>\n" +
        '<p class="hero__perks"><span>✓ ' + esc(L.t("hero.perk1")) + '</span><span class="hero__sep" aria-hidden="true">|</span><span>✓ ' +
          esc(L.t("hero.perk2")) + "</span></p>\n</div>\n" +
        '<div class="flag">\n<div class="flag__stage" id="flagStage">' + slides +
        '<button class="flag__arrow flag__arrow--prev" data-flag-step="-1" aria-label="' + esc(L.t("flag.prev")) + '">‹</button>' +
        '<button class="flag__arrow flag__arrow--next" data-flag-step="1" aria-label="' + esc(L.t("flag.next")) + '">›</button>' +
        '</div>\n<div class="flag__dots" id="flagDots" role="tablist">' + dots + "</div>\n</div>\n</div>\n</section>\n" +

        '<section class="sec" id="catalog">\n<div class="wrap">\n' +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("cat.eyebrow")) + "</p><h2>" + esc(L.t("cat.h2")) + "</h2></div></div>\n" +
        catChips(L, "wheels") + "\n" +
        '<div class="grid">' + byPrice.map(function (w) { return card(L, w, "h3"); }).join("") + "</div>\n" +
        "</div>\n</section>\n" +

        moreShowcase(L) +

        '<section class="sec" id="game">\n<div class="wrap">\n<div class="panel game">\n' +
        /* სქრინი თამაშის საწყისი ეკრანიდან + ▶, რომ ერთი შეხედვით ჩანდეს: ეს თამაშია და აქვე ირთვება */
        '<a class="game__thumb" href="/game.html" aria-label="' + esc(L.t("game.play")) + '">' +
          '<img src="/assets/game/thumb.jpg" alt="' + esc(L.t("game.h2")) + '" width="800" height="450" loading="lazy" decoding="async">' +
          '<span class="game__play" aria-hidden="true">▶</span></a>\n' +
        '<div class="game__copy"><p class="eyebrow">' + esc(L.t("game.eyebrow")) + "</p><h2>" + esc(L.t("game.h2")) + "</h2>\n" +
        '<p class="lead">' + esc(L.t("game.text")) + "</p>\n" +
        '<a class="btn" href="/game.html">▶ ' + esc(L.t("game.play")) + "</a></div>\n" +
        "</div>\n</div>\n</section>\n" +

        '<section class="sec" id="guide">\n<div class="wrap">\n<div class="intro panel">\n' +
        '<p class="eyebrow">' + esc(L.t("home.introEyebrow")) + "</p>\n" +
        "<h2>" + esc(L.t("home.introTitle")) + "</h2>\n" +
        /* გზამკვლევის პირველი აბზაცი პირდაპირ სტატიიდან (content/guide.*.html), სრული ტექსტი ღილაკით */
        '<p class="lead">' + guideLead(L) + "</p>\n" +
        '<a class="btn btn--ghost" href="' + L.r.guide + '">' + esc(L.t("home.introMore")) + "</a>\n" +
        "</div>\n</div>\n</section>\n" +

        '<section class="sec" id="service">\n<div class="wrap">\n<div class="sec__head"><div>' +
        '<p class="eyebrow">' + esc(L.t("svc.eyebrow")) + "</p><h2>" + esc(L.t("svc.h2")) + "</h2></div>" +
        '<p class="lead">' + esc(L.t("svc.lead")) + "</p></div>\n" +
        '<a class="btn btn--ghost" href="' + L.r.service + '">' + esc(L.t("svc.eyebrow")) + " →</a>\n" +
        "</div>\n</section>\n" +

        (tips ? '<section class="sec" id="tips">\n<div class="wrap">\n<div class="sec__head"><div>' +
          '<p class="eyebrow">' + esc(L.t("home.tipsEyebrow")) + "</p><h2>" + esc(L.t("home.tipsH2")) + "</h2></div>" +
          '<a class="btn btn--ghost" href="' + L.r.tips + '">' + esc(L.t("home.tipsMore")) + " →</a></div>\n" +
          '<div class="tips-grid">' + tips + "</div>\n</div>\n</section>\n" : "");

      /* ძველი ბმულები (index.html?model=..., ?brand=..., ?cat=...) ახალ გვერდზე გადადის */
      var legacy = {};
      WHEELS.forEach(function (w) { legacy["model:" + w.id] = U.product(L.lang, w); });
      BRANDS.forEach(function (b) { legacy["brand:" + b.id] = U.brand(L.lang, b); });
      legacy["cat:wheels"] = L.r.wheels;
      TREE.forEach(function (n) { legacy["cat:" + n.id] = U.cat(L.lang, n.id); });
      var redirect = '<script>(function(){var m=/[?&](model|brand|cat)=([^&#]+)/.exec(location.search);if(!m)return;' +
        "var u=" + json(legacy) + "[m[1]+\":\"+decodeURIComponent(m[2]).split(\"/\")[0]];if(u)location.replace(u)})()</script>\n";

      page(L, {
        path: L.r.home, alt: ROUTES[L.other].home, cur: "home",
        title: L.t("seo.home.title"), desc: L.t("seo.home.desc"),
        body: body, cmp: true, og: img(first.images[0], "og"),
        preload: { href: img(first.images[0], 1000), srcset: srcset(first.images[0]), sizes: "(max-width: 900px) 92vw, 600px" },
        headExtra: L.lang === "ka" ? redirect : "",
        ld: [itemListLd(L, byPrice)]
      });
    }

    /* --- კატალოგი და ბრენდის გვერდი ------------------------------------- */
    function catalogPage(L, brand) {
      var list = byPrice.filter(function (w) { return !brand || w.brand === brand.id; });
      var path = brand ? U.brand(L.lang, brand) : L.r.wheels;
      var alt = brand ? U.brand(L.other, brand) : ROUTES[L.other].wheels;
      var cr = [[L.t("nav.home"), L.r.home], [L.t("cat.wheels"), L.r.wheels]];
      if (brand) cr.push([brand.name]); else cr[1] = [L.t("cat.wheels")];
      var h1 = brand ? L.t("brand.h1", { x: brand.name }) : L.t("catalog.h1");
      var lead = brand ? L.loc(brand.blurb) : L.t("catalog.lead");
      var chips = [{ id: "", name: L.t("cat.all"), href: L.r.wheels }].concat(BRANDS.map(function (b) {
        return { id: b.id, name: b.name, href: U.brand(L.lang, b), lat: true };
      })).map(function (c) {
        var on = brand ? c.id === brand.id : c.id === "";
        return '<a class="chip" href="' + c.href + '"' + (on ? ' aria-current="page"' : "") + ">" +
          (c.lat ? '<span class="lat">' + esc(c.name) + "</span>" : esc(c.name)) + "</a>";
      }).join("");
      var sel = [["price-asc", "sort.priceAsc"], ["price-desc", "sort.priceDesc"], ["power-desc", "sort.powerDesc"], ["range-desc", "sort.rangeDesc"]]
        .map(function (o) { return '<option value="' + o[0] + '">' + esc(L.t(o[1])) + "</option>"; }).join("");

      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("cat.eyebrow")) + "</p><h1>" + esc(h1) + "</h1>" +
        '<p class="lead">' + esc(lead) + "</p></div></div>\n" +
        catChips(L, "wheels") + "\n" +
        '<div class="tools"><nav class="chips" aria-label="' + esc(L.t("cat.all")) + '">' + chips + "</nav>" +
        '<label class="sort"><span>' + esc(L.t("cat.sort")) + '</span><select id="sort">' + sel + "</select></label></div>\n" +
        '<div class="grid" id="grid">' + list.map(function (w) { return card(L, w, "h2"); }).join("") + "</div>\n" +
        '<div class="help panel"><h2>' + esc(L.t("catalog.help")) + "</h2>" +
        '<div class="hero__cta"><a class="btn btn--ghost" href="' + (tipTitle(L, "choosing-a-model") ? U.tip(L.lang, "choosing-a-model") : L.r.tips) + '">' +
        esc(tipTitle(L, "choosing-a-model") || L.t("nav.tips")) + " →</a>" +
        '<a class="btn btn--ghost" href="' + L.r.guide + '">' + esc(L.t("nav.guide")) + " →</a>" +
        waLink(L, null, "btn", esc(L.t("cta.wa"))) + "</div></div>\n" +
        "</div>\n</section>\n";

      page(L, {
        path: path, alt: alt, cur: "catalog",
        title: brand ? L.t("seo.brand.title", { x: brand.name }) : L.t("seo.catalog.title"),
        desc: brand
          ? L.t("seo.brand.desc", { x: brand.name, models: list.map(function (w) { return w.model; }).join(", "), from: L.price(list[0].priceGel) })
          : L.t("seo.catalog.desc"),
        body: body, cmp: true, og: img(list[0].images[0], "og"),
        ld: [{ "@type": "CollectionPage", "@id": abs(path), name: h1, url: abs(path), inLanguage: L.lang, isPartOf: { "@id": SITE + "/#website" } },
          crumbsLd(cr), itemListLd(L, list)]
      });
      var p = {}; p[L.lang] = path; p[L.other] = alt;
      if (L.lang === "ka") addSitemap(brand ? "brand:" + brand.id : "wheels", p, { lastmod: META.updated });
    }

    /* პროდუქტის გვერდის მინიატურები (მონობორბალი და ნაწილი/აქსესუარი ერთნაირად) */
    function photoThumbs(L, list) {
      return list.map(function (f, i) {
        return '<button data-thumb="' + i + '" data-src="' + img(f, 1000) + '" data-full="' + img(f, 1600) + '" aria-current="' + (i === 0) +
          '" aria-label="' + esc(L.t("sheet.photo", { n: i + 1 })) + '"><img src="' + img(f, 480) + '" alt="" loading="lazy" decoding="async"></button>';
      }).join("");
    }

    /* --- მოდელის გვერდი --------------------------------------------------- */
    function productPage(L, w) {
      var b = brandOf(w.brand), full = fullName(w), s = w.specs;
      var path = U.product(L.lang, w), alt = U.product(L.other, w);
      var feats = L.loc(w.features) || [];
      var cr = [[L.t("nav.home"), L.r.home], [L.t("cat.wheels"), L.r.wheels], [b.name, U.brand(L.lang, b)], [w.model]];
      var thumbs = photoThumbs(L, w.images);
      var others = byPrice.filter(function (x) { return x.id !== w.id; })
        .sort(function (a, c) { return Math.abs(a.priceGel - w.priceGel) - Math.abs(c.priceGel - w.priceGel); }).slice(0, 3)
        .sort(function (a, c) { return a.priceGel - c.priceGel; });
      var table = rows(L).filter(function (r) { return !r.onlyCmp; })
        .map(function (r) { return '<tr><th scope="row">' + esc(L.t(r.k)) + "</th><td>" + esc(r.show(w)) + "</td></tr>"; }).join("");

      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<article class="product">\n<div class="sheet">\n' +
        '<div class="sheet__media">' +
          '<div class="sheet__big"><button class="sheet__zoom" data-view-open aria-label="' + esc(L.t("viewer.open")) + '">' +
            picture(w.images[0], full, "(max-width: 820px) 92vw, 620px", ' id="pBig" fetchpriority="high"') + "</button>" +
            '<button class="sheet__full" data-view-open aria-hidden="true" tabindex="-1">⤢</button>' +
            /* ისრები: ფოტოებს შორის გადასვლა სრული ეკრანის გარეშეც */
            (w.images.length > 1
              ? '<button class="sheet__arrow sheet__arrow--prev" data-photo-step="-1" aria-label="' + esc(L.t("viewer.prev")) + '">‹</button>' +
                '<button class="sheet__arrow sheet__arrow--next" data-photo-step="1" aria-label="' + esc(L.t("viewer.next")) + '">›</button>'
              : "") +
          "</div>" +
          '<div class="sheet__thumbs">' + thumbs + "</div>" +
        "</div>\n" +
        '<div class="sheet__info">' +
          '<a class="card__brand" href="' + U.brand(L.lang, b) + '">' + esc(b.name) + "</a>" +
          '<h1 class="sheet__name">' + esc(full) + "</h1>" +
          '<p class="product__kind">' + esc(L.t("product.kind")) + "</p>" +
          '<div class="card__tags"><span class="stock stock--ask">' + esc(L.t("stock.ask")) + "</span>" +
            '<span class="warr">' + SHIELD + esc(L.t("warranty.short", { n: META.warrantyMonths })) + "</span></div>" +
          '<div class="price product__price">' + L.price(w.priceGel) + (w.oldPriceGel ? "<s>" + L.price(w.oldPriceGel) + "</s>" : "") + "</div>" +
          '<div class="specs">' +
            '<span class="spec">' + L.num(s.motorW) + " W</span>" +
            '<span class="spec">' + L.num(s.batteryWh) + " Wh</span>" +
            '<span class="spec">' + s.topSpeedKmh + " " + esc(L.t("unit.kmh")) + "</span>" +
            '<span class="spec">' + s.rangeKm + " " + esc(L.t("unit.km")) + "</span>" +
            (s.weightKg != null ? '<span class="spec">' + L.num(s.weightKg) + " " + esc(L.t("unit.kg")) + "</span>" : "") +
          "</div>" +
          '<div class="sheet__acts">' + waLink(L, full, "btn", esc(L.t("cta.wa"))) +
            '<button class="btn btn--ghost" data-pick="' + w.id + '" aria-pressed="false">' + esc(L.t("cmp.add")) + "</button>" +
            shareBtn(L, path, full, "btn btn--ghost share share--btn", L.t("share.btn")) +
            favBtn(L, "w:" + w.id, "btn btn--ghost fav fav--btn", true) + "</div>" +
          '<div class="guar"><span class="guar__icon">' + SHIELD + "</span><div>" +
            '<strong class="guar__t">' + esc(L.t("warranty.title", { n: META.warrantyMonths })) + "</strong>" +
            '<p class="guar__p">' + esc(L.t("warranty.body")) + "</p></div></div>" +
          '<h2 class="sheet__h">' + esc(L.t("sheet.about")) + "</h2>" +
          '<p class="sheet__blurb">' + esc(L.loc(w.blurb)) + "</p>" +
          (feats.length ? '<h2 class="sheet__h">' + esc(L.t("sheet.feats")) + "</h2>" +
            '<ul class="feats">' + feats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
          '<h2 class="sheet__h">' + esc(L.t("sheet.specs")) + "</h2>" +
          '<table class="table"><tbody>' + table + "</tbody></table>" +
          '<p class="note">' + esc(L.t("sheet.note")) + "</p>" +
          '<a class="btn btn--ghost calc-link" href="' + L.r.calc + '?m=' + w.id + '">' + esc(L.t("calc.cta")) + " →</a>" +
        "</div>\n</div>\n</article>\n" +
        '<section class="others"><h2>' + esc(L.t("product.others")) + "</h2>" +
        '<div class="grid">' + others.map(function (x) { return card(L, x, "h3"); }).join("") + "</div></section>\n" +
        "</div>\n</section>\n";

      page(L, {
        path: path, alt: alt, cur: "catalog",
        title: L.t("seo.product.title", { x: full, p: L.price(w.priceGel) }),
        desc: L.t("seo.product.desc", {
          x: full, motor: L.num(s.motorW), wh: L.num(s.batteryWh), speed: s.topSpeedKmh, range: s.rangeKm,
          kg: s.weightKg != null ? L.num(s.weightKg) : "—", p: L.price(w.priceGel)
        }),
        body: body, cmp: true, viewer: true, ogType: "product", og: img(w.images[0], "og"),
        preload: { href: img(w.images[0], 1000), srcset: srcset(w.images[0]), sizes: "(max-width: 820px) 92vw, 620px" },
        headExtra:
          '<meta property="product:price:amount" content="' + w.priceGel + '">\n' +
          '<meta property="product:price:currency" content="GEL">\n',
        ld: [productLd(L, w), crumbsLd(cr)]
      });
      var p = {}; p[L.lang] = path; p[L.other] = alt;
      if (L.lang === "ka") addSitemap("product:" + w.id, p, {
        lastmod: META.updated,
        images: w.images.map(function (f) { return abs(img(f, 1000)); })
      });
    }

    function viewerDialog(L) {
      return (
        '<dialog id="viewer" class="viewer">' +
        '<button class="sheet__x" data-close aria-label="' + esc(L.t("cta.close")) + '">✕</button>' +
        '<div class="viewer__stage" id="viewerStage"><img id="viewerImg" src="data:," alt=""></div>' +
        '<button class="viewer__arrow viewer__arrow--prev" data-view-step="-1" aria-label="' + esc(L.t("viewer.prev")) + '">‹</button>' +
        '<button class="viewer__arrow viewer__arrow--next" data-view-step="1" aria-label="' + esc(L.t("viewer.next")) + '">›</button>' +
        '<div class="viewer__count" id="viewerCount"></div></dialog>\n'
      );
    }

    /* --- ნაწილის / აქსესუარის გვერდი ----------------------------------------- */
    /* განყოფილებების ჯაჭვი x.cat-ის მიხედვით: [მთავარი, ქვე, ქვე-ქვე...] */
    function catTrail(x) {
      var out = [], nodes = TREE;
      String(x.cat || "").split("/").forEach(function (id) {
        var n = (nodes || []).filter(function (c) { return c.id === id; })[0];
        if (n) { out.push(n); nodes = n.children; } else nodes = null;
      });
      return out;
    }
    function extraLd(L, x, path) {
      var url = abs(path), name = L.loc(x.name), trail = catTrail(x);
      var o = {
        "@type": "Product", "@id": url + "#product", name: name, sku: x.id,
        description: L.loc(x.desc) || L.loc(x.blurb) || name,
        category: trail.map(function (n) { return L.loc(n.name); }).join(" > "),
        image: (x.images || []).slice(0, 6).map(function (f, i) { return abs(i ? img(f, 1000) : img(f, "og")); })
      };
      if (x.specs && x.specs.length) o.additionalProperty = x.specs.map(function (r) {
        return { "@type": "PropertyValue", name: L.loc(r.k), value: typeof r.v === "string" ? r.v : L.loc(r.v) };
      });
      if (x.priceGel != null) o.offers = {
        "@type": "Offer", url: url, price: String(x.priceGel), priceCurrency: "GEL", priceValidUntil: nextYearDate(),
        itemCondition: "https://schema.org/NewCondition", seller: { "@id": SITE + "/#store" },
        areaServed: { "@type": "Country", name: "Georgia" }
      };
      if (o.offers && META.availability) o.offers.availability = "https://schema.org/" + META.availability;
      return o;
    }
    function extraPage(L, x) {
      var name = L.loc(x.name), path = U.extra(L.lang, x), alt = U.extra(L.other, x);
      var trail = catTrail(x), top = trail[0];
      var list = x.images || [];
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.catalog"), L.r.wheels]];
      trail.forEach(function (n, i) {
        var href = U.cat(L.lang, top.id) + (i ? "#" + trail.slice(0, i + 1).map(function (t) { return t.id; }).join("/") : "");
        cr.push([L.loc(n.name), href]);
      });
      cr.push([name]);
      var sub = trail[trail.length - 1];
      var thumbs = photoThumbs(L, list);
      var specs = (x.specs || []).map(function (r) {
        return '<tr><th scope="row">' + esc(L.loc(r.k)) + "</th><td>" + esc(typeof r.v === "string" ? r.v : L.loc(r.v)) + "</td></tr>";
      }).join("");
      /* იმავე ქვეკატეგორიის სხვა პროდუქტები, მერე იმავე განყოფილებისა */
      var others = EXTRAS.filter(function (o) { return o.id !== x.id && o.cat === x.cat; })
        .concat(EXTRAS.filter(function (o) { return o.id !== x.id && o.cat !== x.cat && String(o.cat).split("/")[0] === top.id; }))
        .slice(0, 4);
      var price = x.priceGel != null ? L.price(x.priceGel) : "";
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<article class="product">\n<div class="sheet">\n' +
        '<div class="sheet__media">' +
          (list.length
            ? '<div class="sheet__big"><button class="sheet__zoom" data-view-open aria-label="' + esc(L.t("viewer.open")) + '">' +
                picture(list[0], name, "(max-width: 820px) 92vw, 620px", ' id="pBig" fetchpriority="high"') + "</button>" +
                '<button class="sheet__full" data-view-open aria-hidden="true" tabindex="-1">⤢</button>' +
                (list.length > 1
                  ? '<button class="sheet__arrow sheet__arrow--prev" data-photo-step="-1" aria-label="' + esc(L.t("viewer.prev")) + '">‹</button>' +
                    '<button class="sheet__arrow sheet__arrow--next" data-photo-step="1" aria-label="' + esc(L.t("viewer.next")) + '">›</button>'
                  : "") +
              "</div>" +
              (list.length > 1 ? '<div class="sheet__thumbs">' + thumbs + "</div>" : "")
            : '<div class="sheet__big"></div>') +
        "</div>\n" +
        '<div class="sheet__info">' +
          '<a class="card__brand" href="' + cr[cr.length - 2][1] + '">' + esc(L.loc(sub.name)) + "</a>" +
          '<h1 class="sheet__name">' + esc(name) + "</h1>" +
          '<div class="card__tags"><span class="stock stock--ask">' + esc(L.t("stock.ask")) + "</span></div>" +
          (price ? '<div class="price product__price">' + price + "</div>" : '<p class="product__kind">' + esc(L.t("extra.askPrice")) + "</p>") +
          (x.blurb ? '<p class="sheet__blurb">' + esc(L.loc(x.blurb)) + "</p>" : "") +
          '<div class="sheet__acts">' + waLink(L, name, "btn", esc(L.t("cta.wa"))) +
            shareBtn(L, path, name, "btn btn--ghost share share--btn", L.t("share.btn")) +
            favBtn(L, "x:" + x.id, "btn btn--ghost fav fav--btn", true) + "</div>" +
          (x.desc ? '<h2 class="sheet__h">' + esc(L.t("sheet.about")) + "</h2>" + '<p class="sheet__blurb">' + esc(L.loc(x.desc)) + "</p>" : "") +
          (specs ? '<h2 class="sheet__h">' + esc(L.t("sheet.specs")) + "</h2>" + '<table class="table"><tbody>' + specs + "</tbody></table>" : "") +
        "</div>\n</div>\n</article>\n" +
        (others.length ? '<section class="others"><h2>' + esc(L.t("extra.others")) + "</h2>" +
          '<div class="grid">' + others.map(function (o) { return extraCard(L, o, "h3"); }).join("") + "</div></section>\n" : "") +
        "</div>\n</section>\n";
      page(L, {
        path: path, alt: alt, cur: "catalog",
        title: name + (price ? " — " + price : "") + " | " + L.loc(top.name) + " | ZIPI.GE",
        desc: L.t("seo.extra.desc", { x: name, c: L.loc(sub.name), p: price || L.t("extra.askPrice") }) +
          (x.blurb ? " " + L.loc(x.blurb) : ""),
        body: body, viewer: !!list.length, ogType: "product", og: list.length ? img(list[0], "og") : null,
        preload: list.length ? { href: img(list[0], 1000), srcset: srcset(list[0]), sizes: "(max-width: 820px) 92vw, 620px" } : null,
        headExtra: x.priceGel != null
          ? '<meta property="product:price:amount" content="' + x.priceGel + '">\n<meta property="product:price:currency" content="GEL">\n' : "",
        ld: [extraLd(L, x, path), crumbsLd(cr)]
      });
      var p = {}; p[L.lang] = path; p[L.other] = alt;
      if (L.lang === "ka") addSitemap("extra:" + x.id, p, {
        lastmod: META.updated,
        images: list.map(function (f) { return abs(img(f, 1000)); })
      });
    }

    /* --- ნაწილები, აქსესუარები, დამცავები, 3D ბეჭდვა ---------------------- */
    function categoryPage(L, n) {
      var path = U.cat(L.lang, n.id), alt = U.cat(L.other, n.id);
      var name = L.loc(n.name);
      var items = EXTRAS.filter(function (x) { var c = String(x.cat || ""); return c === n.id || c.indexOf(n.id + "/") === 0; });
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.catalog"), L.r.wheels], [name]];
      /* ქვეკატეგორიები: ბმული #ქვე/ქვე. app.js ფილტრავს, JavaScript-ის გარეშე ყველაფერი ჩანს */
      function sub(node, p, depth) {
        if (!node.children || !node.children.length) return "";
        return '<div class="chips" role="group">' +
          '<a class="chip" href="#' + p.join("/") + '" data-sub="' + p.join("/") + '">' + esc(L.t("cat.all")) + "</a>" +
          node.children.map(function (ch) {
            var q = p.concat(ch.id), label = L.loc(ch.name);
            return '<a class="chip" href="#' + q.join("/") + '" data-sub="' + q.join("/") + '">' +
              (/^[\x20-\x7E]+$/.test(label) ? '<span class="lat">' + esc(label) + "</span>" : esc(label)) + "</a>";
          }).join("") + "</div>" +
          node.children.map(function (ch) { return sub(ch, p.concat(ch.id), depth + 1); }).join("");
      }
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("cat.eyebrow")) + "</p><h1>" + esc(name) + "</h1>" +
        '<p class="lead">' + esc(L.t("cat.lead", { x: name })) + "</p></div></div>\n" +
        catChips(L, n.id) + "\n" +
        '<div class="subcats" data-root="' + n.id + '">' + sub(n, [n.id], 0) + "</div>\n" +
        (items.length
          ? '<div class="grid" id="grid">' + items.map(function (x) { return extraCard(L, x); }).join("") + "</div>\n"
          : '<div class="empty soon"><p>' + esc(L.t("cat.soon")) + "</p>" + waLink(L, name, "btn btn--sm", esc(L.t("cta.wa"))) + "</div>\n") +
        "</div>\n</section>\n";
      page(L, {
        path: path, alt: alt, cur: "catalog", noindex: !items.length,
        title: L.t("seo.cat.title", { x: name }), desc: L.t("seo.cat.desc", { x: name }),
        body: body, ld: [crumbsLd(cr)].concat(items.length ? [{ "@type": "ItemList", itemListElement: items.map(function (x, i) { return { "@type": "ListItem", position: i + 1, url: abs(U.extra(L.lang, x)), name: L.loc(x.name) }; }) }] : [])
      });
      var p = {}; p[L.lang] = path; p[L.other] = alt;
      if (L.lang === "ka" && items.length) addSitemap("cat:" + n.id, p, { lastmod: META.updated });
    }

    /* --- სერვისი ----------------------------------------------------------- */
    function contactButtons(L) {
      return '<div class="hero__cta">' + waLink(L, null, "btn", esc(L.t("cta.wa"))) +
        '<a class="btn btn--ghost" href="tel:' + PHONE + '">' + esc(L.t("contact.call")) + ' <span class="num">' + phoneShow + "</span></a></div>";
    }
    function servicePage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("svc.eyebrow")]];
      var body =
        '<section class="sec page">\n<div class="wrap narrow">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("svc.eyebrow")) + "</p><h1>" + esc(L.t("svc.h2")) + "</h1>" +
        '<p class="lead">' + esc(L.t("svc.lead")) + "</p></div></div>\n" +
        '<div class="guar guar--lg"><span class="guar__icon">' + SHIELD + "</span><div>" +
        '<h2 class="guar__t">' + esc(L.t("warranty.title", { n: META.warrantyMonths })) + "</h2>" +
        '<p class="guar__p">' + esc(L.t("warranty.body")) + "</p></div></div>\n" +
        '<div class="panel cta-panel"><p>' + esc(L.t("service.cta")) + "</p>" + contactButtons(L) + "</div>\n" +
        "</div>\n</section>\n";
      simple(L, "service", cr, body, L.t("seo.service.title"), L.t("seo.service.desc"), [{
        "@type": "Service", name: L.t("svc.eyebrow"), serviceType: L.t("seo.service.title").split("|")[0].trim(),
        provider: { "@id": SITE + "/#store" }, areaServed: { "@type": "City", name: "Tbilisi" }, description: L.t("seo.service.desc")
      }]);
    }

    /* --- ჩვენ შესახებ ------------------------------------------------------- */
    function aboutPage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.about")]];
      var tiles = BRANDS.map(function (b) {
        var list = byPrice.filter(function (w) { return w.brand === b.id; });
        if (!list.length) return "";
        return '<a class="tile" href="' + U.brand(L.lang, b) + '">' +
          '<span class="tile__name">' + esc(b.name) + "</span>" +
          '<span class="tile__tag">' + esc(L.loc(b.tagline)) + "</span>" +
          '<span class="tile__count">' + esc(L.t("about.brandModels", { n: list.length, from: L.price(list[0].priceGel) })) + "</span>" +
          '<span class="tile__from">' + list.map(function (w) { return esc(w.model); }).join(" · ") + "</span>" +
          '<span class="tile__shot"><img src="' + img(list[list.length - 1].images[0], 480) + '" alt="" loading="lazy" decoding="async"></span></a>';
      }).join("");
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("about.eyebrow")) + "</p><h1>" + esc(L.t("about.h2")) + "</h1>" +
        '<p class="lead">' + esc(L.t("about.p1")) + "</p></div></div>\n" +
        /* კონტაქტი ამავე გვერდზეა (#contact); ძველი /kontakti/ აქ გადამისამართდება */
        '<h2 class="sub-h" id="contact">' + esc(L.t("contact.h1")) + "</h2>\n" +
        '<p class="lead">' + esc(L.t("contact.lead")) + "</p>\n" +
        '<div class="panel about-contact"><dl class="facts">' +
        '<div class="fact"><dt>' + esc(L.t("contact.phone")) + '</dt><dd class="num"><a href="tel:' + PHONE + '">' + phoneShow + "</a></dd></div>" +
        '<div class="fact"><dt>' + esc(L.t("contact.address")) + "</dt><dd>" + esc(L.t("contact.addressValue")) + "</dd></div>" +
        '<div class="fact"><dt>' + esc(L.t("contact.hours")) + '</dt><dd class="num">' + HOURS + "</dd></div>" +
        "</dl>" + contactButtons(L) + "</div>\n" +
        "<h2 class=\"sub-h\">" + esc(L.t("about.brandsH2")) + "</h2>\n" +
        '<div class="bento">' + tiles + "</div>\n" +
        "</div>\n</section>\n";
      simple(L, "about", cr, body, L.t("seo.about.title"), L.t("seo.about.desc") + " " + L.t("seo.contact.desc", { hours: HOURS }),
        [{ "@type": ["AboutPage", "ContactPage"], name: L.t("about.h2"), url: abs(L.r.about), about: { "@id": SITE + "/#store" } }]);
    }

    /* --- მონობორბლების შედარება (ინსტრუმენტი) ---------------------------------
       იგივე შედარება, რაც ბარათების "+ შედარება"-ზე (არჩეული მოდელები საერთოა),
       მაგრამ მოდელები ფოტოებით აირჩევა და ცხრილი გვერდზევე ჩანს (app.js: initCmpPage) */
    function comparePage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.tools"), L.r.tools], [L.t("cmpPage.h1")]];
      var groups = BRANDS.filter(function (b) { return WHEELS.some(function (w) { return w.brand === b.id; }); });
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("calc.eyebrow")) + "</p><h1>" + esc(L.t("cmpPage.h1")) + "</h1>" +
        '<p class="lead">' + esc(L.t("cmpPage.lead")) + "</p></div></div>\n" +
        '<div class="cmpp" id="cmpPage" data-empty="' + esc(L.t("cmpPage.empty")) + '" data-max="' + esc(L.t("cmp.max", { n: 4 })) + '">\n' +
        '<h2 class="cmpp__h">' + esc(L.t("cmpPage.pick")) + "</h2>\n" +
        groups.map(function (b) {
          return '<div class="cmpp__brand"><p class="cmpp__bn">' + esc(b.name) + '</p><div class="cmpp__grid">' +
            byPrice.filter(function (w) { return w.brand === b.id; }).map(function (w) {
              return '<button type="button" class="cmpp__pick" data-pick="' + w.id + '" aria-pressed="false">' +
                '<span class="cmpp__img"><img src="' + img(w.images[0], 480) + '" alt="" loading="lazy" decoding="async"></span>' +
                '<span class="cmpp__txt"><b>' + esc(w.model) + '</b><small>' + L.num(w.specs.batteryWh) + " Wh · " + L.price(w.priceGel) + "</small></span>" +
                '<span class="cmpp__chk" aria-hidden="true">✓</span></button>';
            }).join("") + "</div></div>";
        }).join("") +
        '<div class="cmpp__bar"><label class="cmp__only"><input type="checkbox" id="cmpPageOnly"><span>' + esc(L.t("cmp.only")) + "</span></label>" +
          '<button type="button" class="btn btn--sm btn--ghost" data-cmp-clear>' + esc(L.t("cmp.clear")) + "</button></div>\n" +
        '<p class="note">' + esc(L.t("cmp.legend")) + "</p>\n" +
        '<div class="cmp__scroll cmpp__table" id="cmpPageBody"></div>\n' +
        "</div>\n</div>\n</section>\n";
      page(L, {
        path: L.r.compare, alt: ROUTES[L.other].compare, cur: "tools", cmp: true,
        title: L.t("seo.cmpPage.title"), desc: L.t("seo.cmpPage.desc"), body: body,
        ld: [{ "@type": "WebApplication", name: L.t("cmpPage.h1"), url: abs(L.r.compare), applicationCategory: "UtilityApplication",
          operatingSystem: "Any", inLanguage: L.lang, offers: { "@type": "Offer", price: "0", priceCurrency: "GEL" } }, crumbsLd(cr)]
      });
      var p = {}; p[L.lang] = L.r.compare; p[L.other] = ROUTES[L.other].compare;
      if (L.lang === "ka") addSitemap("compare", p);
    }

    /* --- ინსტრუმენტები: გარბენის კალკულატორი (და მომავალში სხვა ხელსაწყოები) --- */
    function toolsPage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.tools")]];
      /* ინსტრუმენტის ბარათი: აპლიკაციის ფილას ჰგავს (დიდი ხატულა, "ინსტრუმენტი" ნიშანი,
         ინტერფეისის მინი-გამოსახულება და "გამოთვალე" ღილაკი), რომ სტატიად არ აღიქმებოდეს */
      var demoRow = function (label, val, pct) {
        return '<span class="tool__row"><span class="tool__rl"><span>' + esc(label) + "</span><b>" + esc(val) + "</b></span>" +
          '<span class="tool__track"><span style="width:' + pct + '%"></span></span></span>';
      };
      var tools = [{
        url: L.r.calc, icon: "calc", title: L.t("calc.h1"), desc: L.t("tools.calcDesc"), cta: L.t("tools.calcCta"),
        feats: [L.t("tools.calcF1"), L.t("tools.calcF2"), L.t("tools.calcF3")],
        demo: '<span class="tool__demo" aria-hidden="true">' +
          demoRow(L.t("calc.speed"), "30 " + L.t("unit.kmh"), 18) +
          demoRow(L.t("calc.rider"), "80 " + L.t("unit.kg"), 45) +
          demoRow(L.t("calc.temp"), "20 °C", 67) +
          '<span class="tool__res"><small>' + esc(L.t("calc.result")) + "</small><b>~105 <em>" + esc(L.t("unit.km")) + "</em></b></span></span>"
      }, (function () {
        /* შედარების მინი-ცხრილი: ორი მოდელი ჩვენი კატალოგიდან (ყველაზე იაფი და ყველაზე ძვირი) */
        var a = byPrice[0], b = byPrice[byPrice.length - 1];
        var row = function (label, x, y, best) {
          return '<span class="tool__crow"><span>' + esc(label) + "</span><b" + (best === 0 ? ' class="on"' : "") + ">" + esc(x) + "</b><b" +
            (best === 1 ? ' class="on"' : "") + ">" + esc(y) + "</b></span>";
        };
        return {
          url: L.r.compare, icon: "compare", title: L.t("cmpPage.h1"), desc: L.t("tools.cmpDesc"), cta: L.t("tools.cmpCta"),
          feats: [L.t("tools.cmpF1"), L.t("tools.cmpF2"), L.t("tools.cmpF3")],
          demo: '<span class="tool__demo" aria-hidden="true">' +
            '<span class="tool__crow tool__chead"><span></span><b>' + esc(a.model) + "</b><b>" + esc(b.model) + "</b></span>" +
            row(L.t("spec.battery") || "Wh", L.num(a.specs.batteryWh) + " Wh", L.num(b.specs.batteryWh) + " Wh", 1) +
            row(L.t("spec.speed"), a.specs.topSpeedKmh + " " + L.t("unit.kmh"), b.specs.topSpeedKmh + " " + L.t("unit.kmh"), 1) +
            row(L.t("spec.range"), a.specs.rangeKm + " " + L.t("unit.km"), b.specs.rangeKm + " " + L.t("unit.km"), 1) +
            row(L.t("spec.price"), L.price(a.priceGel), L.price(b.priceGel), 0) + "</span>"
        };
      })(), {
        /* თამაში: იგივე ბარათი, მაგრამ "თამაში" ნიშნით და სქრინით */
        url: "/game.html", icon: "game", tag: L.t("game.tag"), title: L.t("game.h2"), desc: L.t("game.text"), cta: "▶ " + L.t("game.play"),
        feats: [L.t("game.f1"), L.t("game.f2"), L.t("game.f3")],
        demo: '<span class="tool__demo game__thumb" aria-hidden="true"><img src="/assets/game/thumb.jpg" alt="" width="800" height="450" loading="lazy" decoding="async">' +
          '<span class="game__play">▶</span></span>'
      }];
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("calc.eyebrow")) + "</p><h1>" + esc(L.t("nav.tools")) + "</h1>" +
        '<p class="lead">' + esc(L.t("tools.lead")) + "</p></div></div>\n" +
        '<div class="tools">' + tools.map(function (t) {
          return '<a class="tool" href="' + t.url + '">' +
            '<span class="tool__ico">' + icon(t.icon) + "</span>" +
            '<span class="tool__body"><span class="tool__tag">' + esc(t.tag || L.t("tools.tag")) + "</span>" +
              '<span class="tool__h">' + esc(t.title) + "</span>" +
              '<span class="tool__p">' + esc(t.desc) + "</span>" +
              '<span class="tool__feats">' + t.feats.map(function (f) { return "<span>✓ " + esc(f) + "</span>"; }).join("") + "</span>" +
              '<span class="btn tool__cta">' + esc(t.cta) + (t.tag ? "" : " →") + "</span></span>" +
            t.demo + "</a>";
        }).join("") + "</div>\n" +
        "</div>\n</section>\n";
      simple(L, "tools", cr, body, L.t("seo.tools.title"), L.t("seo.tools.desc"),
        [{ "@type": "CollectionPage", name: L.t("nav.tools"), url: abs(L.r.tools), inLanguage: L.lang }]);
    }

    function simple(L, key, cr, body, title, desc, ld, cur) {
      page(L, { path: L.r[key], alt: ROUTES[L.other][key], cur: cur || key, title: title, desc: desc, body: body, ld: (ld || []).concat([crumbsLd(cr)]) });
      var p = {}; p[L.lang] = L.r[key]; p[L.other] = ROUTES[L.other][key];
      if (L.lang === "ka") addSitemap(key, p);
    }

    /* --- გარბენის კალკულატორი ------------------------------------------------
       ფორმა აქ იქმნება, გამოთვლა app.js-შია (initCalc). მოდელების მონაცემები
       (ბატარეა, წონა, საბურავი) #zipiCalc-შია, რომ მოდელის არჩევისას ველები შეივსოს. */
    function calcPage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.tools"), L.r.tools], [L.t("calc.h1")]];
      /* მოდელები: მაღაზიის მონობორბლები (გვერდის ბმულით) + catalog.js-ის calcModels
         (მხოლოდ კალკულატორისთვის, მაღაზიაში არ იყიდება). სიაში ბრენდებად დაჯგუფებული. */
      var data = byPrice.map(function (w) {
        return { id: w.id, brand: brandOf(w.brand).name, model: w.model, wh: w.specs.batteryWh, kg: w.specs.weightKg,
          range: w.specs.rangeKm, url: U.product(L.lang, w) };
      }).concat((C.calcModels || []).filter(function (x) { return x.id && x.wh && x.kg; }).map(function (x) {
        return { id: x.id, brand: String(x.brand || "").toUpperCase(), model: x.model, wh: x.wh, kg: x.kg, range: x.range || null };
      }));
      var groups = [];
      data.forEach(function (d) { if (groups.indexOf(d.brand) < 0) groups.push(d.brand); });
      var options = groups.map(function (b) {
        return '<optgroup label="' + esc(b) + '">' + data.filter(function (d) { return d.brand === b; })
          .sort(function (a, c) { return a.wh - c.wh; })
          .map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.brand + " " + d.model) + "</option>"; }).join("") + "</optgroup>";
      }).join("");
      /* ყველა პარამეტრი სლაიდერია: სათაური, მნიშვნელობა მარჯვნივ, ქვემოთ სლაიდერი.
         labels: დისკრეტული მნიშვნელობების სახელები (მაგ. მართვის სტილი) */
      var slider = function (id, label, val, min, max, step, unit, labels) {
        return '<div class="cs"><div class="cs__top"><label for="' + id + '">' + esc(label) + "</label>" +
          '<output id="' + id + 'O" for="' + id + '"></output></div>' +
          '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"' +
          (unit ? ' data-unit="' + esc(unit) + '"' : "") + (labels ? ' data-labels="' + esc(labels.join("|")) + '"' : "") + ">" +
          /* ყველა მნიშვნელობის წარწერა სლაიდერის ქვეშ: მარცხნივ, შუაში, მარჯვნივ */
          (labels ? '<div class="cs__ends cs__ends--' + labels.length + '">' + labels.map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") + "</div>" : "") +
          "</div>";
      };
      var body =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="sec__head"><div><p class="eyebrow">' + esc(L.t("calc.eyebrow")) + "</p><h1>" + esc(L.t("calc.h1")) + "</h1>" +
        '<p class="lead">' + esc(L.t("calc.lead")) + "</p></div></div>\n" +
        '<div class="calc" id="calc" data-model-link="' + esc(L.t("calc.modelLink")) + '" data-maker="' + esc(L.t("calc.maker")) + '" data-use="' + esc(L.t("calc.use")) +
          '" data-km="' + esc(L.t("unit.km")) + '" data-kmh="' + esc(L.t("unit.kmh")) + '">\n' +
        '<form class="calc__form" onsubmit="return false">' +
          '<div class="cs"><div class="cs__top"><label for="cModel">' + esc(L.t("calc.model")) + "</label></div>" +
            '<select id="cModel"><option value="">' + esc(L.t("calc.modelOther")) + "</option>" +
            options + "</select></div>" +
          slider("cWh", L.t("calc.battery"), 1500, 200, 5000, 20, "Wh") +
          slider("cWheel", L.t("calc.wheel"), 30, 10, 60, 0.5, L.t("unit.kg")) +
          slider("cRider", L.t("calc.rider"), 80, 30, 140, 1, L.t("unit.kg")) +
          slider("cSpeed", L.t("calc.speed"), 30, 20, 90, 1, L.t("unit.kmh")) +
          slider("cTemp", L.t("calc.temp"), 20, -20, 40, 1, "°C") +
          slider("cPsi", L.t("calc.pressure"), 35, 15, 50, 1, "psi") +
          slider("cTire", L.t("calc.tire"), 0, 0, 1, 1, "", [L.t("calc.tireCity"), L.t("calc.tireHybrid")]) +
          slider("cStyle", L.t("calc.style"), 1, 0, 2, 1, "", [L.t("calc.styleSteady"), L.t("calc.styleAvg"), L.t("calc.styleAggr")]) +
        "</form>\n" +
        '<div class="calc__out" aria-live="polite">' +
          '<p class="calc__lbl">' + esc(L.t("calc.result")) + "</p>" +
          '<div class="calc__km"><span>~</span><b id="cOut">0</b> <em>' + esc(L.t("unit.km")) + "</em></div>" +
          '<p class="calc__note">' + esc(L.t("calc.note")) + "</p>" +
          /* გაფრთხილება მწარმოებლების გაზვიადებულ ციფრებზე (ტელეფონზე ფორმის ქვეშ ჩანს, იხ. calc__warn--out) */
          '<p class="calc__warn calc__warn--in">' + esc(L.t("calc.noteMfr")) + "</p>" +
          '<p class="calc__sub" id="cUse"></p>' +
          '<p class="calc__sub" id="cMaker"></p>' +
          '<table class="calc__tbl"><tbody id="cTbl"></tbody></table>' +
          '<p class="calc__link" id="cLink"></p>' +
        "</div>\n</div>\n" +
        '<p class="calc__warn calc__warn--out">' + esc(L.t("calc.noteMfr")) + "</p>\n" +
        '<details class="calc__how"><summary>' + esc(L.t("calc.howH")) + "</summary><p>" + esc(L.t("calc.howSpeed")) + "</p><p>" + esc(L.t("calc.how1")) +
          "</p><p>" + esc(L.t("calc.how3")) + "</p></details>\n" +
        '<script type="application/json" id="zipiCalc">' + json(data).replace(/</g, "\\u003c") + "</script>\n" +
        "</div>\n</section>\n";
      simple(L, "calc", cr, body, L.t("seo.calc.title"), L.t("seo.calc.desc"),
        [{ "@type": "WebApplication", name: L.t("calc.h1"), url: abs(L.r.calc), applicationCategory: "UtilityApplication", operatingSystem: "Any",
          inLanguage: L.lang, offers: { "@type": "Offer", price: "0", priceCurrency: "GEL" } }], "tools");
    }

    /* --- გზამკვლევი: რა არის მონობორბალი + ხშირი კითხვები --------------- */
    function contentLinks(L, html) {
      /* {{url:...}} და {{...}} ჩანაცვლება content/ ფაილებში */
      var table =
        '<div class="tbl"><table><thead><tr><th>' + esc(L.t("foot.models")) + "</th><th>" + esc(L.t("spec.price")) + "</th><th>" +
        esc(L.t("spec.speed")) + "</th><th>" + esc(L.t("spec.range")) + "</th></tr></thead><tbody>" +
        byPrice.map(function (w) {
          return '<tr><th><a href="' + U.product(L.lang, w) + '">' + esc(fullName(w)) + "</a></th><td>" + L.price(w.priceGel) + "</td><td>" +
            w.specs.topSpeedKmh + " " + esc(L.t("unit.kmh")) + "</td><td>" + w.specs.rangeKm + " " + esc(L.t("unit.km")) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
      return html
        .replace(/<!--[\s\S]*?-->\s*/g, "")
        .replace(/\{\{models\}\}/g, table)
        .replace(/\{\{url:([a-z0-9:-]+)\}\}/g, function (m, k) {
          var p = k.split(":");
          /* წაშლილ რჩევაზე ბმული რჩევების სიაზე მიდის */
          if (p[0] === "tip") return TIPS.some(function (x) { return x.slug === p[1]; }) ? U.tip(L.lang, p[1]) : L.r.tips;
          if (p[0] === "model") { var w = WHEELS.filter(function (x) { return x.id === p[1]; })[0]; return w ? U.product(L.lang, w) : L.r.wheels; }
          if (p[0] === "contact") return L.r.about + "#contact"; /* კონტაქტი "ჩვენ შესახებ" გვერდზეა */
          return L.r[p[0]] || L.r.home;
        })
        .replace(/\{\{(\w+)\}\}/g, function (m, k) { return L.stats[k] != null ? esc(L.stats[k]) : m; })
        /* ძველი ბმულები რჩევებში (../index.html?model=...) */
        .replace(/(?:\.\.\/)?index\.html\?model=([a-z0-9-]+)(?:#catalog)?/g, function (m, id) {
          var w = WHEELS.filter(function (x) { return x.id === id; })[0];
          return w ? U.product(L.lang, w) : L.r.wheels;
        })
        .replace(/(?:\.\.\/)?index\.html\?cat=wheels(?:#catalog)?/g, L.r.wheels)
        .replace(/href="https:\/\/wa\.me\/\d+"/g, 'href="' + esc(L.wa()) + '"');
    }

    function guideLead(L) {
      var html = (GUIDE[L.lang] || GUIDE.ka || "").replace(/<!--[\s\S]*?-->/g, "");
      var m = /<p>([\s\S]*?)<\/p>/.exec(html);
      return m ? m[1].trim() : "";
    }

    function faqItems(L) {
      var out = [];
      for (var i = 1; i < 30; i++) {
        var q = L.t("faq." + i + "q");
        if (q === "faq." + i + "q") break;
        out.push({ q: q, a: L.t("faq." + i + "a") });
      }
      return out;
    }

    function guidePage(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.guide")]];
      var faq = faqItems(L);
      var body =
        '<section class="sec page">\n<div class="wrap">\n<div class="prose">' + crumbs(L, cr) + "</div>\n" +
        '<article class="prose">\n<p class="eyebrow">' + esc(L.t("guide.eyebrow")) + "</p>\n" +
        "<h1>" + esc(L.t("home.introH2")) + "</h1>\n" +
        contentLinks(L, GUIDE[L.lang] || GUIDE.ka || "") + "\n" +
        "<h2>" + esc(L.t("guide.faqH2")) + "</h2>\n" +
        '<div class="faq">' + faq.map(function (f) {
          return "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>";
        }).join("") + "</div>\n</article>\n" +
        '<div class="tip-cta"><p>' + esc(L.t("tips.cta")) + "</p>" + waLink(L, null, "btn btn--sm", esc(L.t("cta.wa"))) + "</div>\n" +
        "</div>\n</section>\n";
      simple(L, "guide", cr, body, L.t("seo.guide.title"), L.t("seo.guide.desc"), [
        {
          "@type": "Article", headline: L.t("home.introH2"), description: L.t("seo.guide.desc"), inLanguage: L.lang,
          url: abs(L.r.guide), mainEntityOfPage: abs(L.r.guide),
          author: { "@id": SITE + "/#store" }, publisher: { "@id": SITE + "/#store" },
          image: abs(img(byPrice[0].images[0], "og")),
          about: ["electric unicycle", "EUC", "monowheel", "მონობორბალი", "მონოციკლი", "მონოვილი", "ცალბორბალა"]
        },
        {
          "@type": "FAQPage",
          mainEntity: faq.map(function (f) {
            return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } };
          })
        }
      ]);
    }

    /* --- რჩევები -------------------------------------------------------- */
    function tipTitle(L, slug) {
      var tp = TIPS.filter(function (x) { return x.slug === slug; })[0];
      return tp ? tp[L.lang].title : "";
    }
    function tipCard(L, tp, i) {
      var d = tp[L.lang];
      return '<a class="tip-card" href="' + U.tip(L.lang, tp.slug) + '"><span class="tip-card__n">' + (i < 9 ? "0" : "") + (i + 1) + "</span>" +
        "<h3>" + esc(d.title) + "</h3><p>" + esc(d.desc) + '</p><span class="tip-card__more">' + esc(L.t("tips.read")) + " →</span></a>";
    }
    function tipsPages(L) {
      var cr = [[L.t("nav.home"), L.r.home], [L.t("nav.tips")]];
      var list =
        '<section class="sec page">\n<div class="wrap">\n' + crumbs(L, cr) + "\n" +
        '<div class="tips-head"><p class="eyebrow">' + esc(L.t("tips.eyebrow")) + "</p><h1>" + esc(L.t("tips.h1")) + "</h1>" +
        '<p class="lead">' + esc(L.t("tips.lead")) + "</p></div>\n" +
        '<div class="tips-grid">' + TIPS.map(function (tp, i) { return tipCard(L, tp, i); }).join("") + "</div>\n" +
        "</div>\n</section>\n";
      simple(L, "tips", cr, list, L.t("seo.tips.title"), L.t("seo.tips.desc"),
        [{ "@type": "CollectionPage", name: L.t("tips.h1"), url: abs(L.r.tips), inLanguage: L.lang }]);

      TIPS.forEach(function (tp) {
        var d = tp[L.lang];
        var path = U.tip(L.lang, tp.slug), alt = U.tip(L.other, tp.slug);
        var acr = [[L.t("nav.home"), L.r.home], [L.t("nav.tips"), L.r.tips], [d.title]];
        var more = TIPS.filter(function (x) { return x.slug !== tp.slug; }).map(function (x) {
          return '<li><a href="' + U.tip(L.lang, x.slug) + '">' + esc(x[L.lang].title) + "</a></li>";
        }).join("");
        var body =
          '<section class="sec page">\n<div class="wrap">\n<div class="prose">' + crumbs(L, acr) + "</div>\n" +
          '<article class="prose">\n<h1>' + esc(d.title) + '</h1>\n<p class="lead">' + esc(d.desc) + "</p>\n" +
          contentLinks(L, d.body) + "\n</article>\n" +
          '<div class="tip-cta"><p>' + esc(L.t("tips.cta")) + "</p>" + waLink(L, null, "btn btn--sm", esc(L.t("cta.wa"))) + "</div>\n" +
          '<section class="tip-more"><h2>' + esc(L.t("tips.more")) + "</h2><ul>" + more + "</ul></section>\n" +
          "</div>\n</section>\n";
        page(L, {
          path: path, alt: alt, cur: "tips", title: d.title + " | ZIPI.GE", desc: d.desc, ogType: "article", body: body,
          ld: [{
            "@type": "Article", headline: d.title, description: d.desc, inLanguage: L.lang, url: abs(path), mainEntityOfPage: abs(path),
            author: { "@id": SITE + "/#store" }, publisher: { "@id": SITE + "/#store" }
          }, crumbsLd(acr)]
        });
        var p = {}; p[L.lang] = path; p[L.other] = alt;
        if (L.lang === "ka") addSitemap("tip:" + tp.slug, p);
      });
    }

    /* --- 404 -------------------------------------------------------------- */
    function notFound() {
      var L = mk("ka"), E = mk("en");
      var body =
        '<section class="sec page">\n<div class="wrap narrow">\n' +
        '<div class="sec__head"><div><p class="eyebrow">404</p><h1>' + esc(L.t("nf.h1")) + "</h1>" +
        '<p class="lead">' + esc(L.t("nf.lead")) + '</p><p class="lead" lang="en">' + esc(E.t("nf.h1")) + ". " + esc(E.t("nf.lead")) + "</p></div></div>\n" +
        '<div class="hero__cta"><a class="btn" href="/">' + esc(L.t("nav.home")) + '</a><a class="btn btn--ghost" href="' + L.r.wheels + '">' +
        esc(L.t("cat.wheels")) + '</a><a class="btn btn--ghost" href="/en/" lang="en">English</a></div>\n' +
        '<p class="lead" style="margin-top:28px">' + esc(L.t("nf.game")) + "</p>\n" +
        '<div class="hero__cta"><a class="btn btn--soft" href="/game.html">▶ ' + esc(L.t("game.h2")) + "</a></div>\n" +
        "</div>\n</section>\n";
      page(L, { path: "/404.html", alt: "/en/", cur: "", title: L.t("nf.h1") + " | ZIPI.GE", desc: L.t("nf.lead"), body: body, noindex: true });
    }

    /* --- ძველი მისამართები: tips/*.html -> /rchevebi/... ------------------ */
    function redirectStub(from, to) {
      files[from] =
        '<!doctype html>\n<html lang="ka"><head><meta charset="utf-8"><title>ZIPI.GE</title>' +
        '<meta name="robots" content="noindex"><link rel="canonical" href="' + abs(to.split("#")[0]) + '">' +
        '<meta http-equiv="refresh" content="0; url=' + to + '"></head>' +
        '<body><a href="' + to + '">' + abs(to) + "</a></body></html>\n";
    }

    /* ===================================================================== */
    /* აწყობა                                                               */
    /* ===================================================================== */
    LANGS.forEach(function (lang) {
      var L = mk(lang);
      homePage(L);
      catalogPage(L, null);
      BRANDS.forEach(function (b) { if (WHEELS.some(function (w) { return w.brand === b.id; })) catalogPage(L, b); });
      WHEELS.forEach(function (w) { productPage(L, w); });
      TREE.forEach(function (n) { categoryPage(L, n); });
      EXTRAS.forEach(function (x) { if (catTrail(x).length) extraPage(L, x); });
      servicePage(L);
      calcPage(L);
      comparePage(L);
      aboutPage(L);
      toolsPage(L);
      guidePage(L);
      tipsPages(L);
    });
    var homeP = {}; homeP.ka = ROUTES.ka.home; homeP.en = ROUTES.en.home;
    sitemap.unshift({ key: "home", ka: homeP.ka, en: homeP.en, lastmod: META.updated });
    notFound();
    redirectStub("/tips/index.html", ROUTES.ka.tips);
    TIPS.forEach(function (tp) { redirectStub("/tips/" + tp.slug + ".html", U.tip("ka", tp.slug)); });
    /* "კონტაქტი" შეუერთდა "ჩვენ შესახებ"-ს: ძველი ბმულები იქ გადადის */
    LANGS.forEach(function (lg) { redirectStub(ROUTES[lg].contact + "index.html", ROUTES[lg].about + "#contact"); });

    /* --- sitemap.xml: ყოველი გვერდი ორივე ენაზე, ერთმანეთის ბმულებით ------- */
    var sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'];
    sitemap.forEach(function (e) {
      LANGS.forEach(function (lang) {
        sm.push("  <url>");
        sm.push("    <loc>" + abs(e[lang]) + "</loc>");
        if (e.lastmod) sm.push("    <lastmod>" + e.lastmod + "</lastmod>");
        LANGS.forEach(function (lg) { sm.push('    <xhtml:link rel="alternate" hreflang="' + lg + '" href="' + abs(e[lg]) + '"/>'); });
        sm.push('    <xhtml:link rel="alternate" hreflang="x-default" href="' + abs(e.ka) + '"/>');
        (e.images || []).forEach(function (u) { sm.push("    <image:image><image:loc>" + esc(u) + "</image:loc></image:image>"); });
        sm.push("  </url>");
      });
    });
    sm.push("</urlset>");
    files["/sitemap.xml"] = sm.join("\n") + "\n";

    /* --- საიტის ძებნა: /assets/search-ka.json და -en.json (app.js ტვირთავს ძებნის გახსნისას) ---
       t: სათაური, s: ქვესათაური, u: ბმული, i: ფოტო, p: ფასი, k: საკვანძო სიტყვები (ორივე ენაზე),
       d: აღწერა (მხოლოდ ზუსტი დამთხვევისთვის), g: ჯგუფი (1 მონობორბალი, 2 პროდუქტი, 3 სხვა) */
    var WHEEL_WORDS = "მონობორბალი მონობორბლები მონოციკლი მონოვილი ცალბორბალა ელექტრო ბორბალი უნიციკლი " +
      "euc unicycle electric monowheel monocycle моноколесо";
    /* დამატებითი სიტყვები ქვეკატეგორიებისთვის (id -> სიტყვები), რასაც მყიდველი შეიძლება ჩაწეროს */
    var CAT_WORDS = {
      pads: "პადი პადები ბალიში pad pads", seats: "სავარძელი სკამი დასაჯდომი სადგომი seat saddle",
      alarms: "საყვირი სიგნალი სიგნალიზაცია ზარი horn alarm bell", lights: "ციმციმა შუქი ნათურა light lights led",
      locks: "საკეტი ბოქლომი lock", mirrors: "სარკე სარკეები mirror mirrors", tires: "საბურავი საბურავები ბორბალი tire tyre",
      lubricants: "საპოხი ზეთი lube grease", helmets: "ჩაფხუტი ჩაფხუტები helmet", knee: "სამუხლე მუხლი knee",
      elbow: "საიდაყვე იდაყვი elbow", wrist: "მაჯა მაჯის wrist", body: "ჯავშანი დამცავი armour armor body",
      shorts: "შორტი shorts", shoes: "ფეხსაცმელი ბოტასი shoes", print3d: "3d ბეჭდვა print printed"
    };
    function searchIndex(L) {
      var other = mk(L.other), out = [];
      var both = function (o) { return o == null ? "" : typeof o === "string" ? o : [o.ka, o.en].filter(Boolean).join(" "); };
      WHEELS.forEach(function (w) {
        var s = w.specs;
        out.push({
          g: 1, f: "w:" + w.id, t: fullName(w), s: L.t("product.kind"), u: U.product(L.lang, w), i: img(w.images[0], 480), p: L.price(w.priceGel),
          k: [w.model, w.id, brandOf(w.brand).name, WHEEL_WORDS, L.t("product.kind"), other.t("product.kind"),
            s.motorW + "w", s.batteryWh + "wh", s.voltage + "v"].join(" "),
          d: L.loc(w.blurb) || ""
        });
      });
      EXTRAS.forEach(function (x) {
        var trail = catTrail(x);
        if (!trail.length) return;
        out.push({
          g: 2, f: "x:" + x.id, t: L.loc(x.name), s: trail.map(function (n) { return L.loc(n.name); }).join(" › "), u: U.extra(L.lang, x),
          i: x.images && x.images.length ? img(x.images[0], 480) : "", p: x.priceGel != null ? L.price(x.priceGel) : "",
          k: [both(x.name), x.id.replace(/-/g, " ")].concat(trail.map(function (n) { return both(n.name) + " " + (CAT_WORDS[n.id] || ""); })).join(" "),
          d: [L.loc(x.blurb), L.loc(x.desc)].filter(Boolean).join(" ")
        });
      });
      BRANDS.forEach(function (b) {
        if (!WHEELS.some(function (w) { return w.brand === b.id; })) return;
        out.push({ g: 3, t: b.name, s: L.t("search.brand"), u: U.brand(L.lang, b), k: b.id + " " + WHEEL_WORDS, d: L.loc(b.blurb) || "" });
      });
      (function walk(nodes, pre) {
        nodes.forEach(function (n) {
          var p = pre.concat(n.id);
          out.push({ g: 3, t: L.loc(n.name), s: L.t("search.cat"),
            u: U.cat(L.lang, p[0]) + (p.length > 1 ? "#" + p.join("/") : ""), k: both(n.name) + " " + (CAT_WORDS[n.id] || "") });
          if (n.children) walk(n.children, p);
        });
      })(TREE, []);
      TIPS.forEach(function (tp) {
        out.push({ g: 3, t: tp[L.lang].title, s: L.t("search.tip"), u: U.tip(L.lang, tp.slug), k: tp[L.other].title + " " + tp.slug.replace(/-/g, " "), d: tp[L.lang].desc });
      });
      [["service", "service"], ["guide", "guide"], ["about", "about"], ["tools", "tools"], ["tips", "tips"], ["calc", "calc"], ["compare", "compare"]].forEach(function (pg) {
        var key = pg[0] === "service" ? "svc.eyebrow" : pg[0] === "calc" ? "calc.h1" : pg[0] === "compare" ? "cmpPage.h1" : "nav." + pg[0];
        out.push({ g: 3, t: L.t(key), s: L.t("search.page"), u: L.r[pg[1]], k: other.t(key) + (pg[0] === "calc" ? " კალკულატორი გარბენი გამოთვლა მანძილი range calculator" : pg[0] === "about" ? " კონტაქტი ტელეფონი ნომერი მისამართი საათები contact phone" : pg[0] === "tools" ? " ხელსაწყოები კალკულატორი tools calculator" : pg[0] === "compare" ? " შედარება შეადარე მოდელები compare comparison vs" : "") });
      });
      return out;
    }
    LANGS.forEach(function (lang) { files["/assets/search-" + lang + ".json"] = json(searchIndex(mk(lang))); });

    /* --- robots.txt: ყველა საძიებოს და AI-ს ღია ---------------------------- */
    files["/robots.txt"] = [
      "# ZIPI.GE: ყველა გვერდი ღიაა საძიებოებისთვის და ხელოვნური ინტელექტის ასისტენტებისთვის.",
      "User-agent: *", "Allow: /", "Disallow: /admin/", "",
      "# AI ასისტენტები და მათი საძიებოები (ცალკე ჩამოწერილია, რომ ცხადი იყოს)",
      ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot",
        "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "Bingbot", "YandexBot", "DuckDuckBot", "CCBot"]
        .map(function (b) { return "User-agent: " + b; }).join("\n"),
      "Allow: /", "Disallow: /admin/", "",
      "Sitemap: " + SITE + "/sitemap.xml", ""
    ].join("\n");

    /* --- llms.txt: მოკლე აღწერა ხელოვნური ინტელექტისთვის (Markdown) -------- */
    var K = mk("ka"), E = mk("en");
    var md = [];
    md.push("# ZIPI.GE");
    md.push("");
    md.push("> " + E.t("seo.home.desc"));
    md.push("> " + K.t("seo.home.desc"));
    md.push("");
    md.push("ZIPI.GE is an electric unicycle (EUC, monowheel; Georgian: ელექტრო მონობორბალი, მონოციკლი, მონოვილი, ცალბორბალა; Russian: моноколесо) shop in Tbilisi, Georgia. " +
      "It sells " + BRANDS.map(function (b) { return b.name; }).join(", ") + " wheels, with service and parts. Prices are in Georgian lari (GEL, ₾).");
    md.push("");
    md.push("- Phone / WhatsApp: " + phoneShow + " (https://wa.me/" + META.whatsapp + ")");
    md.push("- Contact hours: " + HOURS + ", every day");
    md.push("- Location: Tbilisi, Georgia");
    md.push("- Warranty: " + META.warrantyMonths + " months on the motor, the controller and the battery cells, on every model");
    md.push("- Prices last checked: " + META.updated);
    md.push("");
    md.push("## Electric unicycles and prices");
    md.push("");
    byPrice.forEach(function (w) {
      var s = w.specs;
      md.push("- [" + fullName(w) + "](" + abs(U.product("en", w)) + "): " + E.price(w.priceGel).replace(" ₾", " GEL") + ". " +
        E.num(s.motorW) + " W motor" + (s.peakW ? " (" + E.num(s.peakW) + " W peak)" : "") + ", " + E.num(s.batteryWh) + " Wh, " + s.voltage + " V, top speed " +
        s.topSpeedKmh + " km/h, range up to " + s.rangeKm + " km, " + (s.weightKg != null ? s.weightKg + " kg, " : "") +
        (s.suspensionMm ? s.suspensionMm + " mm suspension, " : "") + "tyre " + s.tire +
        (s.chargeH ? ". Charging: ~" + s.chargeH + " h with the included " + s.chargerA + " A charger" + (s.fastA && s.fastA !== s.chargerA ? ", ~" + s.fastH + " h at the max. recommended " + s.fastA + " A" : "") : "") + ". Georgian page: " + abs(U.product("ka", w)));
    });
    md.push("");
    md.push("## Pages");
    md.push("");
    [["Catalogue", "wheels"], ["What is an electric unicycle (guide + FAQ)", "guide"], ["Service and warranty", "service"],
      ["Tips for riders", "tips"], ["About us and contact", "about"], ["Tools", "tools"], ["Range calculator", "calc"]].forEach(function (p) {
      md.push("- " + p[0] + ": " + abs(ROUTES.en[p[1]]) + " (Georgian: " + abs(ROUTES.ka[p[1]]) + ")");
    });
    md.push("");
    md.push("## FAQ");
    md.push("");
    faqItems(E).forEach(function (f) { md.push("**" + f.q + "**  "); md.push(f.a); md.push(""); });
    faqItems(K).forEach(function (f) { md.push("**" + f.q + "**  "); md.push(f.a); md.push(""); });
    files["/llms.txt"] = md.join("\n");

    /* --- ვებ-აპის მანიფესტი (ტელეფონის მთავარ ეკრანზე დამატებისთვის) ------ */
    files["/site.webmanifest"] = JSON.stringify({
      name: "ZIPI.GE", short_name: "ZIPI.GE", lang: "ka", start_url: "/", display: "browser",
      background_color: "#0c0d10", theme_color: "#0c0d10",
      icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }]
    }, null, 2) + "\n";

    return files;
  }

  G.ZB = { build: build, ROUTES: ROUTES, SITE: SITE };
})(typeof globalThis !== "undefined" ? globalThis : this);
