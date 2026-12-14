/* ==========================================================================
   ZIPI.GE: ბრაუზერის სკრიპტი. ბიბლიოთეკების გარეშე.

   ყველა ტექსტი, ფასი და ბმული გვერდებზე უკვე მზადაა (tools/build/site.js
   აწყობს). აქ მხოლოდ ინტერაქციაა: თემა, მობილური მენიუ, სლაიდშოუ,
   სორტირება, მოდელების შედარება, ფოტოების გალერეა და სრული ეკრანი.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var STORE_THEME = "zipi-theme";
  var STORE_CMP = "zipi-cmp";
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var fill = function (s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); };

  /* --- მეხსიერება: გამორთულ localStorage-ზეც უნდა იმუშაოს ------------- */
  function remember(key, value) {
    try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }
  function recall(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* --- თემა: ნაგულისხმევად სისტემას მიჰყვება ---------------------------- */
  var sysDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function markTheme() {
    var cur = document.documentElement.dataset.theme || (sysDark && !sysDark.matches ? "light" : "dark");
    $$("[data-theme-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.themeSet === cur)); });
  }
  function setTheme(mode) {
    if (mode === "light" || mode === "dark") { document.documentElement.dataset.theme = mode; remember(STORE_THEME, mode); }
    else delete document.documentElement.dataset.theme;
    markTheme();
  }
  if (sysDark) {
    if (sysDark.addEventListener) sysDark.addEventListener("change", markTheme);
    else if (sysDark.addListener) sysDark.addListener(markTheme);
  }

  /* --- შედარება ----------------------------------------------------------
     მონიშნული მოდელები ბრაუზერში ინახება, ამიტომ გვერდიდან გვერდზე გადასვლისას
     არ იკარგება. მონაცემები გვერდზეა: <script id="zipiCmp" type="application/json"> */
  var CMP = null, picks = [], trayNote = null;
  var wheelOf = function (id) { return CMP && CMP.w.filter(function (w) { return w.id === id; })[0]; };
  var picked = function (id) { return picks.indexOf(id) !== -1; };

  function loadPicks() {
    var raw = recall(STORE_CMP), list = [];
    try { list = JSON.parse(raw) || []; } catch (e) { list = []; }
    picks = list.filter(function (id) { return wheelOf(id); }).slice(0, CMP.max);
  }
  function togglePick(id) {
    if (picked(id)) picks = picks.filter(function (x) { return x !== id; });
    else if (picks.length < CMP.max) picks = picks.concat(id);
    else {
      flashTray(fill(CMP.s["cmp.max"], { n: CMP.max }));
      if ($("#cmpPage")) toast($("#cmpPage").dataset.max);
      return;
    }
    remember(STORE_CMP, JSON.stringify(picks));
    syncPicks();
  }
  function syncPicks() {
    $$("[data-pick]").forEach(function (b) {
      if (b.classList.contains("tray__pick") || b.classList.contains("cmp__drop")) return;
      var on = picked(b.dataset.pick);
      b.setAttribute("aria-pressed", String(on));
      if (b.classList.contains("cmpp__pick")) return; /* შედარების გვერდის ფოტო-ღილაკი: ტექსტი არ იცვლება */
      b.textContent = on ? CMP.s["cmp.added"] : CMP.s["cmp.add"];
    });
    renderTray();
    var dlg = $("#cmp");
    if (dlg && dlg.open) { if (picks.length < 2) dlg.close(); else renderCompare(); }
    renderCmpPage();
  }
  function renderTray() {
    var tray = $("#tray");
    if (!tray) return;
    tray.hidden = picks.length === 0;
    document.body.classList.toggle("has-tray", picks.length > 0);
    $("#trayPicks").innerHTML =
      '<span class="tray__label">' + esc(fill(CMP.s["cmp.tray"], { n: picks.length, m: CMP.max })) + "</span>" +
      picks.map(function (id) {
        var w = wheelOf(id);
        return '<button class="tray__pick" data-pick="' + id + '" aria-label="' + esc(fill(CMP.s["cmp.remove"], { x: w.b + " " + w.m })) + '">' +
          esc(w.m) + ' <span aria-hidden="true">✕</span></button>';
      }).join("");
    var go = $("#trayGo");
    go.disabled = picks.length < 2;
    go.textContent = picks.length < 2 ? CMP.s["cmp.needTwo"] : fill(CMP.s["cmp.go"], { n: picks.length });
  }
  function flashTray(msg) {
    var label = $(".tray__label");
    if (!label) return;
    label.textContent = msg;
    label.classList.add("tray__label--warn");
    clearTimeout(trayNote);
    trayNote = setTimeout(renderTray, 2200);
  }
  /* ცხრილი: .is-diff სტრიქონი, სადაც მოდელები განსხვავდება; .is-best საუკეთესო მნიშვნელობა */
  function renderCompare(target, onlyBox) {
    var list = picks.map(wheelOf);
    var onlyDiff = (onlyBox || $("#cmpOnly")).checked;
    var head = "<thead><tr><th></th>" + list.map(function (w) {
      return '<th scope="col"><a class="cmp__plate" href="' + w.u + '"><img src="' + w.i + '" alt=""></a>' +
        '<span class="card__brand">' + esc(w.b) + '</span><a class="cmp__name" href="' + w.u + '">' + esc(w.m) + "</a>" +
        '<button class="cmp__drop" data-pick="' + w.id + '">' + esc(CMP.s["cmp.removeShort"]) + "</button></th>";
    }).join("") + "</tr></thead>";
    var body = CMP.rows.map(function (r, ri) {
      var shown = list.map(function (w) { return w.v[ri]; });
      var diff = shown.some(function (s) { return s !== shown[0]; });
      if (onlyDiff && !diff) return "";
      var nums = r.b && diff ? list.map(function (w) { return w.n[ri]; }) : [];
      var known = nums.filter(function (n) { return n != null && n !== 0; });
      var top = known.length > 1 ? (r.b === "high" ? Math.max : Math.min).apply(null, known) : null;
      return '<tr class="' + (diff ? "is-diff" : "") + '"><th scope="row">' + esc(r.l) + "</th>" +
        list.map(function (w, i) {
          return '<td class="' + (top != null && nums[i] === top ? "is-best" : "") + '">' + esc(shown[i]) + "</td>";
        }).join("") + "</tr>";
    }).join("");
    var acts = "<tr><th></th>" + list.map(function (w) {
      return '<td><a class="btn btn--sm" href="' + esc(w.wa) + '" target="_blank" rel="noopener">' + esc(CMP.s["cta.waShort"]) + "</a></td>";
    }).join("") + "</tr>";
    (target || $("#cmpBody")).innerHTML = '<table class="cmp__table" style="--cols:' + list.length + '">' + head + "<tbody>" + body + acts + "</tbody></table>";
  }
  /* შედარების გვერდი (/shedareba/): ცხრილი გვერდზევე, 2-ზე ნაკლები მოდელისას მინიშნება */
  function renderCmpPage() {
    var page = $("#cmpPage");
    if (!page || !CMP) return;
    var box = $("#cmpPageBody");
    if (picks.length < 2) { box.innerHTML = '<p class="cmpp__empty">' + esc(page.dataset.empty) + "</p>"; return; }
    renderCompare(box, $("#cmpPageOnly"));
  }
  function initCmpPage() {
    if (!$("#cmpPage") || !CMP) return;
    document.body.classList.add("is-cmp-page");
    $("#cmpPageOnly").addEventListener("change", renderCmpPage);
    renderCmpPage();
  }
  function openCompare() {
    if (picks.length < 2) return;
    renderCompare();
    $("#cmp").showModal();
  }

  /* --- სლაიდშოუ (მთავარი გვერდი) ------------------------------------------ */
  var flagIdx = 0, flagTimer = null, slides = [], dots = [];
  function showFlag(i) {
    if (!slides.length) return;
    flagIdx = (i + slides.length) % slides.length;
    slides.forEach(function (el, n) {
      var on = n === flagIdx;
      el.setAttribute("data-on", on ? "1" : "0");
      el.setAttribute("aria-hidden", String(!on));
      el.tabIndex = on ? 0 : -1;
    });
    dots.forEach(function (el, n) { el.setAttribute("aria-selected", String(n === flagIdx)); });
  }
  function autoFlag(on) {
    clearInterval(flagTimer);
    if (on && slides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flagTimer = setInterval(function () { showFlag(flagIdx + 1); }, 4500);
    }
  }
  function initFlag() {
    var stage = $("#flagStage");
    if (!stage) return;
    slides = $$(".flag__slide", stage);
    dots = $$("#flagDots .flag__dot");
    var flag = $(".flag");
    flag.addEventListener("mouseenter", function () { autoFlag(false); });
    flag.addEventListener("mouseleave", function () { autoFlag(true); });
    flag.addEventListener("focusin", function () { autoFlag(false); });

    /* ტელეფონზე: მარცხნივ გადასმა = შემდეგი, მარჯვნივ = წინა */
    var sx = null, sy = null, swiped = false;
    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { sx = null; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false;
      autoFlag(false);
    }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; showFlag(flagIdx + (dx < 0 ? 1 : -1)); }
      autoFlag(true);
    }, { passive: true });
    stage.addEventListener("touchcancel", function () { sx = null; autoFlag(true); }, { passive: true });

    /* კომპიუტერზე: მაუსით გადათრევა = swipe; გადათრევის შემდეგ ბმული არ იხსნება */
    var dx0 = null, dy0 = null, dragged = false;
    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(".flag__arrow")) return;
      dx0 = e.clientX; dy0 = e.clientY; dragged = false;
    });
    window.addEventListener("pointermove", function (e) {
      if (dx0 === null) return;
      if (Math.abs(e.clientX - dx0) > 8) { dragged = true; stage.classList.add("is-drag"); }
    });
    window.addEventListener("pointerup", function (e) {
      if (dx0 === null) return;
      var dx = e.clientX - dx0, dy = e.clientY - dy0;
      dx0 = null;
      stage.classList.remove("is-drag");
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) showFlag(flagIdx + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener("click", function (e) {
      if (!dragged && !swiped) return;
      dragged = false; swiped = false;
      e.stopPropagation(); e.preventDefault();
    }, true);
    stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
    autoFlag(true);
  }

  /* --- სორტირება (კატალოგი) ---------------------------------------------- */
  function initSort() {
    var sel = $("#sort"), grid = $("#grid");
    if (!sel || !grid) return;
    var by = {
      "price-asc": function (a, b) { return a.dataset.price - b.dataset.price; },
      "price-desc": function (a, b) { return b.dataset.price - a.dataset.price; },
      "power-desc": function (a, b) { return b.dataset.power - a.dataset.power; },
      "range-desc": function (a, b) { return b.dataset.range - a.dataset.range; }
    };
    sel.addEventListener("change", function () {
      $$(".card", grid).sort(by[sel.value]).forEach(function (c) { grid.appendChild(c); });
    });
  }

  /* --- ქვეკატეგორიები (ნაწილები, აქსესუარები...): #ქვე/ქვე ფილტრავს -------- */
  function initSubcats() {
    var box = $(".subcats[data-root]");
    if (!box) return;
    var root = box.dataset.root;
    function apply() {
      var key = decodeURIComponent(location.hash.slice(1)) || root;
      /* ძველი მოკლე ბმული (#pads) = #accessories/pads; უცნობი = ყველა */
      if (key.split("/")[0] !== root) key = root + "/" + key;
      if (key !== root && !$("[data-sub=\"" + CSS.escape(key) + "\"]", box)) key = root;
      /* ანთებულია არჩეული ღილაკი და მისი ყველა მშობელი (მაგ. LEAPERKIM, როცა
         Patton-S არჩეულია). რიგის პირველი ღილაკი ("ყველა") მხოლოდ მაშინ ანთია,
         როცა ზუსტად ის არის არჩეული. */
      $$(".chips", box).forEach(function (row) {
        $$("[data-sub]", row).forEach(function (a, i) {
          var s = a.dataset.sub;
          a.setAttribute("aria-current", String(s === key || (i > 0 && key.indexOf(s + "/") === 0)));
        });
      });
      /* ღრმა დონის რიგი მხოლოდ მაშინ ჩანს, როცა მისი მშობელია არჩეული */
      $$(".chips", box).forEach(function (row) {
        var first = $("[data-sub]", row);
        var parent = first ? first.dataset.sub : root;
        row.hidden = !(key === parent || key.indexOf(parent + "/") === 0);
      });
      $$(".card[data-cat]").forEach(function (c) {
        var k = c.dataset.cat;
        c.hidden = !(k === key || k.indexOf(key + "/") === 0);
      });
    }
    window.addEventListener("hashchange", apply);
    apply();
  }

  /* --- ფოტოები და სრული ეკრანი ------------------------------------------
     გალერეა = ფოტოების სია + მიმდინარე ნომერი. მოდელის გვერდზე ერთია
     (.sheet__media, მინიატურებით), ნაწილების/აქსესუარების ბარათებზე კი
     თითო ბარათს თავისი აქვს (.xgal[data-gal]). სრული ეკრანი აჩვენებს იმ
     გალერეას, რომელზეც ბოლოს დააჭირეს. */
  var G = null;
  function galOf(el) {
    var root = el && el.closest(".xgal, .sheet__media");
    if (!root) return null;
    if (root._gal) return root._gal;
    var g = { root: root, idx: 0, img: $("img", root), thumbs: [], photos: [], count: $(".xgal__count", root) };
    if (root.dataset.gal) {
      try { g.photos = JSON.parse(root.dataset.gal).map(function (p) { return { src: p[0], full: p[1] }; }); } catch (e) {}
    } else {
      g.img = $("#pBig") || g.img;
      g.thumbs = $$(".sheet__thumbs [data-thumb]", root);
      g.photos = g.thumbs.map(function (b) { return { src: b.dataset.src, full: b.dataset.full }; });
    }
    root._gal = g;
    return g;
  }
  /* ფოტოს შეცვლა გასრიალებით: ძველი ფოტო გადის, ახალი შემოდის მიმართულებით
     (dir: 1 = შემდეგი, მარჯვნიდან; -1 = წინა, მარცხნიდან). ასლი (ghost) მხოლოდ ანიმაციისთვისაა. */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function slideImg(img, src, dir) {
    if (!img) return;
    if (!dir || reduceMotion || !img.parentNode || img.getAttribute("src") === src) {
      img.removeAttribute("srcset"); img.src = src; img.style.transform = ""; return;
    }
    var ghost = img.cloneNode(false);
    ghost.removeAttribute("id");
    ghost.className = img.className + " slide-ghost " + (dir > 0 ? "slide-out-l" : "slide-out-r");
    ghost.style.cssText = "position:absolute;margin:0;left:" + img.offsetLeft + "px;top:" + img.offsetTop + "px;width:" + img.offsetWidth +
      "px;height:" + img.offsetHeight + "px;--from:" + (img.style.transform || "translateX(0)");
    img.parentNode.insertBefore(ghost, img.nextSibling);
    var done = function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); };
    ghost.addEventListener("animationend", done);
    setTimeout(done, 700);
    img.removeAttribute("srcset"); img.src = src; img.style.transform = "";
    img.classList.remove("slide-in-l", "slide-in-r");
    void img.offsetWidth; /* ანიმაციის თავიდან დაწყება */
    img.classList.add(dir > 0 ? "slide-in-r" : "slide-in-l");
  }
  /* მეზობელი ფოტოების წინასწარი ჩატვირთვა, რომ გასრიალებისას ცარიელი არ ჩანდეს */
  function preloadAround(g) {
    var n = g.photos.length;
    [1, -1].forEach(function (d) { var p = g.photos[(g.idx + d + n) % n]; if (p) { (new Image()).src = p.src; } });
  }
  function showPhoto(g, i, dir) {
    if (!g || !g.photos.length) return;
    var n = g.photos.length;
    g.idx = (i + n) % n;
    if (g.img) slideImg(g.img, g.photos[g.idx].src, dir);
    g.thumbs.forEach(function (b, k) { b.setAttribute("aria-current", String(k === g.idx)); });
    if (g.count) g.count.textContent = (g.idx + 1) + " / " + n;
    var v = $("#viewer");
    if (v && v.open && G === g) {
      slideImg($("#viewerImg"), g.photos[g.idx].full, dir);
      $("#viewerCount").textContent = (g.idx + 1) + " / " + n;
    }
    preloadAround(g);
  }
  function openView(g) {
    var v = $("#viewer");
    if (!v || !g || !g.photos.length) return;
    G = g;
    $("#viewerImg").alt = (g.img || {}).alt || "";
    v.classList.toggle("viewer--one", g.photos.length < 2);
    v.showModal();
    showPhoto(g, g.idx);
  }
  /* თითით გადასმა ფოტოზე = შემდეგი / წინა; გადასმის შემდეგ სრული ეკრანი არ იხსნება */
  function swipeable(area) {
    var g = galOf(area);
    if (!g || g.photos.length < 2) return;
    var bx = null, by = null, bSwiped = false;
    area.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { bx = null; return; }
      bx = e.touches[0].clientX; by = e.touches[0].clientY; bSwiped = false;
    }, { passive: true });
    /* თითს მიჰყვება: ფოტო გადაადგილდება თითთან ერთად, ხელის აშვებისას გადადის ან ბრუნდება */
    area.addEventListener("touchmove", function (e) {
      if (bx === null || !g.img || reduceMotion) return;
      var dx = e.touches[0].clientX - bx, dy = e.touches[0].clientY - by;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) g.img.style.transform = "translateX(" + Math.round(dx * 0.85) + "px)";
    }, { passive: true });
    area.addEventListener("touchend", function (e) {
      if (bx === null) return;
      var dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by;
      bx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { bSwiped = true; var d = dx < 0 ? 1 : -1; showPhoto(g, g.idx + d, d); }
      else if (g.img) { g.img.style.transition = "transform 0.2s ease"; g.img.style.transform = ""; setTimeout(function () { g.img.style.transition = ""; }, 220); }
    }, { passive: true });
    area.addEventListener("click", function (e) {
      if (!bSwiped) return;
      bSwiped = false; e.stopPropagation(); e.preventDefault();
    }, true);
  }
  function initGallery() {
    $$(".sheet__big, .xgal").forEach(swipeable);
    var v = $("#viewer");
    if (!v) return;
    v.addEventListener("keydown", function (e) {
      if (!G) return;
      if (e.key === "ArrowRight") { showPhoto(G, G.idx + 1, 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { showPhoto(G, G.idx - 1, -1); e.preventDefault(); }
    });
    var stage = $("#viewerStage"), x0 = null, y0 = null, swiped = false;
    stage.addEventListener("click", function (e) { if (e.target === stage && !swiped) v.close(); });
    stage.addEventListener("pointerdown", function (e) { if (e.button === 0) { x0 = e.clientX; y0 = e.clientY; swiped = false; } });
    stage.addEventListener("pointerup", function (e) {
      if (x0 === null || !G) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; showPhoto(G, G.idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    stage.addEventListener("pointercancel", function () { x0 = null; });
  }

  /* --- გაზიარება: ტელეფონზე სისტემის "Share" ფანჯარა (WhatsApp, Messenger...),
     კომპიუტერზე ბმული კოპირდება და ჩნდება შეტყობინება "ბმული დაკოპირდა" --------- */
  function toast(msg) {
    var t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("toast--on");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.classList.remove("toast--on"); }, 2200);
  }
  function share(btn) {
    var url = location.origin + btn.dataset.share, title = btn.dataset.title || document.title;
    var copied = function () { toast(btn.dataset.copied || "OK"); };
    var copy = function () {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(copied, fallback);
      else fallback();
    };
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = url; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove();
      if (ok) copied(); else window.prompt(title, url);
    };
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      navigator.share({ title: title, url: url }).catch(function (err) { if (err && err.name !== "AbortError") copy(); });
    } else copy();
  }

  /* --- ძებნა ---------------------------------------------------------------
     ინდექსი: /assets/search-<ენა>.json (აწყობისას იქმნება). ქართული და ლათინური
     ერთნაირად იძებნება (ქართული ლათინურად გადაიწერება), არასრული სიტყვა და
     1-2 ასოს შეცდომაც იპოვება: "კინგსონგ", "kingsong", "kingson", "shermn", "სარკის". */
  var GEO = { "ა": "a", "ბ": "b", "გ": "g", "დ": "d", "ე": "e", "ვ": "v", "ზ": "z", "თ": "t", "ი": "i", "კ": "k", "ლ": "l",
    "მ": "m", "ნ": "n", "ო": "o", "პ": "p", "ჟ": "zh", "რ": "r", "ს": "s", "ტ": "t", "უ": "u", "ფ": "f", "ქ": "k", "ღ": "gh",
    "ყ": "q", "შ": "sh", "ჩ": "ch", "ც": "ts", "ძ": "dz", "წ": "ts", "ჭ": "ch", "ხ": "kh", "ჯ": "j", "ჰ": "h" };
  function sNorm(s) {
    return String(s || "").toLowerCase().replace(/[ა-ჰ]/g, function (c) { return GEO[c] || ""; })
      .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9Ѐ-ӿ]+/g, " ")
      /* ქართულად და ლათინურად ერთნაირად ჟღერადი: ქსენო = xeno, ლინქსი = lynx, პატონი = patton */
      .replace(/([a-z])\1/g, "$1").replace(/ks/g, "x").replace(/y/g, "i").replace(/w/g, "v").replace(/ph/g, "f")
      .trim();
  }
  /* რამდენი ასოა განსხვავებული (გადასმული ასოც ერთ შეცდომად ითვლება) */
  function sDist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev2 = null, prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v; if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      prev2 = prev; prev = cur;
    }
    return prev[b.length];
  }
  function sPrep(items) {
    return items.map(function (it) {
      var title = sNorm(it.t);
      return {
        it: it, compact: title.replace(/ /g, ""),
        f: [[title.split(" "), 3], [sNorm(it.k).split(" "), 2], [sNorm(it.s).split(" "), 1], [sNorm(it.d).split(" "), 0.6]]
      };
    });
  }
  /* ერთი საძიებო სიტყვის ქულა ერთ პროდუქტზე (0 = არ ემთხვევა) */
  function sWord(q, rec) {
    var best = 0, max = q.length <= 3 ? 0 : q.length <= 5 ? 1 : 2;
    if (q.length >= 2 && rec.compact.indexOf(q) >= 0) best = 7 * 3;
    rec.f.forEach(function (fw) {
      var words = fw[0], w = fw[1], fuzzy = w >= 1;
      for (var i = 0; i < words.length; i++) {
        var t = words[i], s = 0;
        if (!t) continue;
        if (t === q) s = 10;
        else if (t.indexOf(q) === 0) s = 8 - Math.min(3, (t.length - q.length) / 3);
        else if (q.length >= 2 && fw[1] >= 2 && t.indexOf(q) > 0) s = 5;
        else if (fuzzy && max && t.length >= 3) {
          var d = Math.min(sDist(q, t, max), q.length < t.length ? sDist(q, t.slice(0, q.length), max) : max + 1);
          if (d <= max) s = 6 - 2 * d;
        }
        if (s * w > best) best = s * w;
      }
    });
    return best;
  }
  function sFind(recs, query) {
    var qs = sNorm(query).split(" ").filter(Boolean);
    if (!qs.length) return [];
    var res = [];
    recs.forEach(function (rec) {
      var total = 0, hit = 0;
      qs.forEach(function (q) { var s = sWord(q, rec); if (s) { hit++; total += s; } });
      /* ყველა სიტყვა უნდა დაემთხვეს; გრძელ ძებნაში ერთი სიტყვის გამოტოვება ნებადართულია */
      if (!hit || (hit < qs.length && (qs.length < 3 || hit < qs.length - 1))) return;
      total = total * (hit / qs.length) + (rec.it.g === 1 ? 2 : rec.it.g === 2 ? 1 : 0);
      /* სიის თავში: რომლის სახელის რომელიმე სიტყვაც ჩაწერილი ასოებით იწყება
         (რამდენიმე სიტყვის ძებნისას თითოეული სიტყვა) */
      var titleWords = rec.f[0][0];
      var starts = qs.every(function (q) { return titleWords.some(function (t) { return t.indexOf(q) === 0; }); });
      res.push({ it: rec.it, s: total, top: starts ? 1 : 0 });
    });
    res.sort(function (a, b) { return b.top - a.top || b.s - a.s || a.it.g - b.it.g || a.it.t.localeCompare(b.it.t); });
    return res.slice(0, 10).map(function (r) { return r.it; });
  }

  /* ინდექსი ერთხელ იტვირთება (ძებნისთვის და რჩეულებისთვის) */
  var IDX = {};
  function loadIndex(url) {
    if (!IDX[url]) IDX[url] = fetch(url).then(function (r) { return r.json(); });
    return IDX[url];
  }

  /* --- რჩეულები --------------------------------------------------------------
     ♡ ღილაკი ყველა პროდუქტზე (data-fav="w:<id>" ან "x:<id>"). სია ინახება ბრაუზერში
     (localStorage "zipi-fav"), ჰედერში ჩანს რაოდენობა; დაჭერით იხსნება სია ფოტოებით,
     ფასებით და "სიის გაგზავნა WhatsApp-ზე" ღილაკით. */
  var STORE_FAV = "zipi-fav";
  function favs() { try { var v = JSON.parse(recall(STORE_FAV) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function favSync() {
    var list = favs();
    $$("[data-fav]").forEach(function (b) {
      var on = list.indexOf(b.dataset.fav) >= 0, label = on ? b.dataset.remove : b.dataset.add;
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", label); b.title = label;
    });
    $$(".top__favn").forEach(function (n) { n.textContent = String(list.length); n.hidden = !list.length; });
    if (FV && FV.dlg.open) favRender();
  }
  function favToggle(btn) {
    var list = favs(), key = btn.dataset.fav, i = list.indexOf(key);
    if (i >= 0) list.splice(i, 1); else { list.unshift(key); toast(btn.dataset.added || "♥"); }
    remember(STORE_FAV, list.length ? JSON.stringify(list) : null);
    favSync();
  }
  var FV = null; /* { dlg, list, foot, btn } */
  function favOpen(btn) {
    if (!FV) {
      var d = btn.dataset, dlg = document.createElement("dialog");
      dlg.className = "search favs";
      dlg.innerHTML = '<div class="search__box"><div class="search__bar favs__bar"><b class="favs__h"></b>' +
        '<button type="button" class="search__x" data-fav-close>✕</button></div>' +
        '<div class="search__list favs__list"></div><div class="favs__foot"></div></div>';
      document.body.appendChild(dlg);
      $(".favs__h", dlg).textContent = d.title || "";
      $(".search__x", dlg).setAttribute("aria-label", d.close || "✕");
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      FV = { dlg: dlg, list: $(".favs__list", dlg), foot: $(".favs__foot", dlg), btn: btn, items: null };
      var sb = $("[data-search-open]");
      if (sb) loadIndex(sb.dataset.index).then(function (items) { FV.items = items; favRender(); }).catch(function () { FV.items = []; favRender(); });
      else FV.items = [];
    }
    FV.dlg.showModal();
    favRender();
  }
  function favRender() {
    var d = FV.btn.dataset, list = FV.list, foot = FV.foot, keys = favs();
    list.innerHTML = ""; foot.innerHTML = "";
    if (!FV.items) return;
    var byKey = {};
    FV.items.forEach(function (it) { if (it.f) byKey[it.f] = it; });
    var shown = keys.map(function (k) { return byKey[k]; }).filter(Boolean);
    /* საიტიდან წაშლილი პროდუქტები სიიდანაც და მრიცხველიდანაც ქრება (მხოლოდ მაშინ, თუ ინდექსი ჩაიტვირთა) */
    if (FV.items.length && shown.length !== keys.length) {
      remember(STORE_FAV, shown.length ? JSON.stringify(shown.map(function (it) { return it.f; })) : null);
      $$(".top__favn").forEach(function (n) { n.textContent = String(shown.length); n.hidden = !shown.length; });
    }
    if (!shown.length) { list.appendChild(sEl("p", "search__hint", d.empty)); return; }
    shown.forEach(function (it) {
      var row = sEl("div", "favs__row");
      var a = document.createElement("a");
      a.className = "search__item"; a.href = it.u;
      var th = sEl("span", "search__img");
      if (it.i) { var im = document.createElement("img"); im.src = it.i; im.alt = ""; im.loading = "lazy"; th.appendChild(im); }
      else th.classList.add("search__img--none");
      var tx = sEl("span", "search__txt");
      tx.appendChild(sEl("b", "", it.t)); tx.appendChild(sEl("small", "", it.s));
      a.appendChild(th); a.appendChild(tx);
      if (it.p) a.appendChild(sEl("span", "search__price", it.p));
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "favs__rm"; rm.textContent = "✕";
      rm.setAttribute("aria-label", d.remove || "✕"); rm.title = d.remove || "";
      rm.dataset.favRemove = it.f;
      row.appendChild(a); row.appendChild(rm);
      list.appendChild(row);
    });
    /* მთელი სია ერთი შეტყობინებით WhatsApp-ზე */
    var text = (d.waIntro || "") + "\n" + shown.map(function (it) { return "• " + it.t + (it.p ? " (" + it.p + ")" : "") + "\n" + location.origin + it.u; }).join("\n");
    var wa = document.createElement("a");
    wa.className = "btn"; wa.target = "_blank"; wa.rel = "noopener";
    wa.href = "https://wa.me/" + (d.waNum || "") + "?text=" + encodeURIComponent(text);
    wa.textContent = d.waLabel || "WhatsApp";
    foot.appendChild(wa);
  }
  window.addEventListener("storage", function (e) { if (e.key === STORE_FAV) favSync(); });

  var SR = null; /* { dlg, input, list, recs, btn, sel } */
  function searchOpen(btn) {
    if (!SR) {
      var d = btn.dataset;
      var dlg = document.createElement("dialog");
      dlg.className = "search";
      dlg.innerHTML =
        '<div class="search__box"><div class="search__bar">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
        '<input type="search" class="search__in" autocomplete="off" spellcheck="false" enterkeyhint="go">' +
        '<button type="button" class="search__x" data-search-close>✕</button></div>' +
        '<div class="search__list" role="listbox"></div></div>';
      document.body.appendChild(dlg);
      SR = { dlg: dlg, input: $(".search__in", dlg), list: $(".search__list", dlg), recs: null, btn: btn, sel: -1 };
      SR.input.placeholder = d.ph || "";
      SR.input.setAttribute("aria-label", btn.getAttribute("aria-label") || "");
      $(".search__x", dlg).setAttribute("aria-label", d.close || "✕");
      SR.input.addEventListener("input", searchRun);
      SR.input.addEventListener("keydown", function (e) {
        var items = $$(".search__item", SR.list);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!items.length) return;
          SR.sel = (SR.sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
          items.forEach(function (a, i) { a.setAttribute("aria-selected", String(i === SR.sel)); });
          items[SR.sel].scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter") {
          var go = items[SR.sel >= 0 ? SR.sel : 0];
          if (go) { e.preventDefault(); location.href = go.href; }
        }
      });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      loadIndex(d.index).then(function (items) { SR.recs = sPrep(items); searchRun(); })
        .catch(function () { SR.recs = []; });
    }
    SR.dlg.showModal();
    SR.input.focus();
    SR.input.select();
    searchRun();
  }
  function searchRun() {
    var q = SR.input.value, d = SR.btn.dataset, list = SR.list;
    SR.sel = -1;
    list.innerHTML = "";
    if (!q.trim()) { list.appendChild(sEl("p", "search__hint", d.hint)); return; }
    if (!SR.recs) return;
    var found = sFind(SR.recs, q);
    if (!found.length) {
      var p = sEl("div", "search__none", d.empty);
      var a = document.createElement("a"); a.className = "btn btn--sm"; a.href = d.wa; a.target = "_blank"; a.rel = "noopener"; a.textContent = d.waLabel;
      p.appendChild(a); list.appendChild(p); return;
    }
    found.forEach(function (it) {
      var a = document.createElement("a");
      a.className = "search__item"; a.href = it.u; a.setAttribute("role", "option");
      var th = sEl("span", "search__img");
      if (it.i) { var im = document.createElement("img"); im.src = it.i; im.alt = ""; im.loading = "lazy"; th.appendChild(im); }
      else th.classList.add("search__img--none");
      var tx = sEl("span", "search__txt");
      tx.appendChild(sEl("b", "", it.t)); tx.appendChild(sEl("small", "", it.s));
      a.appendChild(th); a.appendChild(tx);
      if (it.p) a.appendChild(sEl("span", "search__price", it.p));
      list.appendChild(a);
    });
  }
  function sEl(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  document.addEventListener("keydown", function (e) {
    var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    var btn = $("[data-search-open]");
    if (!btn) return;
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); searchOpen(btn); }
    else if (e.key === "/" && !typing) { e.preventDefault(); searchOpen(btn); }
  });

  /* --- გარბენის კალკულატორი (/kalkulatori/) ------------------------------------
     ენერგია კილომეტრზე = (გორვის + ჰაერის წინააღმდეგობა) / ძრავის ქ.მ.კ. + ძრავის და
     ელექტრონიკის მუდმივი დანაკარგი კილომეტრზე, გამრავლებული მართვის სტილზე, რაიდერის
     და მონობორბლის წონაზე და საბურავის წნევაზე. გამოსაყენებელი ენერგია = ბატარეა × 90%
     × ტემპერატურის კოეფიციენტი. "საშუალო სიჩქარე" = მგზავრობის საშუალო გაჩერებების ჩათვლით.

     კოეფიციენტები მორგებულია (უმცირესი კვადრატებით) 11 რეალურ მგზავრობაზე, საშუალო ცდომილება
     ~10%: InMotion V11 (ცივა, 14 და 23 კმ/სთ), Sherman L (ქალაქი, თბილისი-ბოლნისი), NOSFET Aeon
     (65 და 95 კგ), LEAPERKIM Patton-S (65 და 97 კგ, ზამთარი), KingSong 16S (97 კგ, აგრესიული).
     ჩვენი კატალოგის მოდელები ნახევრად მიბმულია მწარმოებლის მაქსიმუმზე (იხ. modelScale). */
  /* 0 = ქალაქის საბურავი, 1 = ჰიბრიდული (გარბენი ზუსტად 3%-ით ნაკლები ქალაქისაზე), 2 = უგზოობის (ჯერ არ გამოიყენება) */
  var CRR = [0.013, 0.013, 0.02];
  var TIRE_RANGE = [1, 0.97, 1];
  /* მშვიდი, საშუალო, აგრესიული. მშვიდი სტილი საშუალოზე მხოლოდ ~10%-ით ეკონომიურია
     (რეალურ ქალაქურ სიარულში მეტი სხვაობა არ ჩანს); საშუალო = რეალურ მონაცემებზე მორგებული */
  var STYLE = [1.14, 1.257, 1.307];
  var IDEAL = { rider: 75, temp: 25, psi: 35, tire: 0, style: 0, kmh: 25 };
  function rawWhKm(o, kmh) {
    var v = kmh / 3.6, m = o.rider + o.wheel;
    var rho = 1.225 * 288.15 / (o.temp + 273.15);                     /* ცივი ჰაერი უფრო მკვრივია */
    var crr = CRR[o.tire] * Math.pow(35 / Math.max(10, o.psi), 0.6);  /* 35 psi = საბაზისო */
    var roll = crr * m * 9.81;                                         /* ნიუტონი */
    var air = 0.5 * rho * 0.2 * Math.pow(o.rider / 75, 0.67) * v * v;  /* რაიდერის ზომა წონასთან ერთად იზრდება */
    var whKm = ((roll + air) / 3.6 / 0.8 + 9.76) * STYLE[o.style];     /* 9.76 Wh/კმ: ძრავის და ელექტრონიკის დანაკარგი */
    whKm *= Math.pow(o.rider / 75, 0.15);                              /* რაიდერის წონა (75 კგ = საბაზისო) */
    whKm *= Math.pow(Math.max(5, o.wheel) / 40, 0.25);                 /* მონობორბლის წონა: მძიმე = დიდი ძრავი, მეტი დანაკარგი */
    whKm *= Math.pow(35 / Math.max(10, o.psi), 0.25);                  /* დაბალი წნევა: საბურავი იჭყლიტება, ბალანსი რთულია */
    return whKm / (TIRE_RANGE[o.tire] || 1);
  }
  /* სიცივე: რეალურ მგზავრობებზე ეფექტი ზომიერია (0°C ≈ -8%, -10°C ≈ -12%), რადგან ბატარეა სიარულისას თბება */
  function coldFactor(t) { return t >= 20 ? 1 : Math.max(0.5, 1 - 0.004 * (20 - t)); }
  /* მოდელის კოეფიციენტი: რეალურ მონაცემებზე მორგებული ფორმულა და მწარმოებლის მონაცემი "შუაზე":
     მწარმოებლის იდეალურ პირობებში შედეგი მწარმოებლის მაქსიმუმისკენ ნახევარ გზას გადის */
  function modelScale(m) {
    if (!m || !m.range || !m.wh || !m.kg) return 1;
    var ideal = { wheel: m.kg, rider: IDEAL.rider, temp: IDEAL.temp, psi: IDEAL.psi, tire: IDEAL.tire, style: IDEAL.style };
    /* საბაზისო შედარება "სუფთა" ხარჯით (სტილის კოეფიციენტის გარეშე), რომ მშვიდი სტილის
       შესწორებამ საშუალო და აგრესიული სტილის შედეგები არ შეცვალოს */
    var s = (m.wh * 0.9 * coldFactor(IDEAL.temp) / m.range) / (rawWhKm(ideal, IDEAL.kmh) / STYLE[IDEAL.style]);
    return Math.min(1.3, Math.max(0.7, Math.sqrt(s)));
  }
  function calcRange(o, kmh, scale) {
    var whKm = rawWhKm(o, kmh) * (scale || 1);
    var energy = o.wh * 0.9 * coldFactor(o.temp);
    return { km: energy / whKm, whKm: whKm, energy: energy };
  }

  function initCalc() {
    var box = $("#calc"), data = $("#zipiCalc");
    if (!box || !data) return;
    var models = []; try { models = JSON.parse(data.textContent); } catch (e) {}
    var f = function (id) { return document.getElementById(id); };
    var ids = ["cWh", "cWheel", "cRider", "cSpeed", "cTemp", "cPsi", "cTire", "cStyle"];
    var val = function (id) { return parseFloat(f(id).value); };
    var fmt = function (n) { return String(Math.round(n)); };
    var exactWh = null;
    /* სლაიდერის მნიშვნელობა მარჯვნივ: რიცხვი ერთეულით ან დასახელება; შევსებული ნაწილი ფერადია */
    function show(id) {
      var r = f(id), o = f(id + "O"), labels = r.dataset.labels;
      var txt = labels ? labels.split("|")[+r.value] : (id === "cWh" && exactWh ? exactWh : r.value) + " " + (r.dataset.unit || "");
      if (id === "cPsi") txt += " · " + (r.value * 0.0689).toFixed(1) + " bar";
      o.textContent = txt.trim();
      r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
      /* დისკრეტული სლაიდერი: არჩეული წარწერა ფერადია */
      if (labels) $$(".cs__ends span", r.parentNode).forEach(function (s, i) { s.classList.toggle("on", i === +r.value); });
    }
    function run() {
      ids.forEach(show);
      var o = { wh: exactWh || val("cWh"), wheel: val("cWheel"), rider: val("cRider"), temp: val("cTemp"),
        psi: val("cPsi"), tire: +f("cTire").value, style: +f("cStyle").value };
      /* არჩეული მოდელი: გარბენი მის მწარმოებლის მონაცემზეა მიბმული */
      var m = models.filter(function (x) { return x.id === f("cModel").value; })[0], sc = modelScale(m);
      var speed = val("cSpeed"), r = calcRange(o, speed, sc);
      f("cOut").textContent = fmt(r.km);
      f("cUse").textContent = fill(box.dataset.use, { wh: r.whKm.toFixed(1), e: fmt(r.energy) });
      f("cMaker").textContent = m && m.range ? fill(box.dataset.maker, { maxkm: m.range }) : "";
      f("cMaker").hidden = !m;
      var link = f("cLink"); link.innerHTML = "";
      if (m && m.url) { var a = document.createElement("a"); a.href = m.url; a.textContent = box.dataset.modelLink + " →"; link.appendChild(a); }
      /* იგივე პირობები სხვადასხვა საშუალო სიჩქარით */
      var tb = f("cTbl"); tb.innerHTML = "";
      [20, 30, 40, 50, 60, 70, 80].forEach(function (s) {
        var tr = document.createElement("tr");
        if (Math.abs(s - speed) < 5) tr.className = "calc__cur";
        var th = document.createElement("th"); th.textContent = s + " " + box.dataset.kmh;
        var td = document.createElement("td"); td.textContent = "~" + fmt(calcRange(o, s, sc).km) + " " + box.dataset.km;
        tr.appendChild(th); tr.appendChild(td); tb.appendChild(tr);
      });
    }
    function pick(id) {
      var m = models.filter(function (x) { return x.id === id; })[0];
      if (!m) return;
      if (m.wh) { f("cWh").value = m.wh; exactWh = m.wh; }
      if (m.kg) f("cWheel").value = m.kg;
    }
    ids.forEach(function (id) { f(id).addEventListener("input", run); });
    /* წარწერაზე დაჭერა სლაიდერს იმ მნიშვნელობაზე აყენებს (ტელეფონზე მოსახერხებელია) */
    $$(".cs__ends", box).forEach(function (ends) {
      var r = ends.parentNode.querySelector("input[type=range]");
      $$("span", ends).forEach(function (s, i) { s.addEventListener("click", function () { r.value = i; run(); }); });
    });
    /* სლაიდერი 10 Wh-ით მოძრაობს; არჩეული მოდელის ზუსტი ტევადობა (მაგ. 2664) რჩება, სანამ სლაიდერს არ შეეხები */
    f("cWh").addEventListener("input", function () { exactWh = null; run(); });
    f("cModel").addEventListener("change", function () { exactWh = null; pick(this.value); run(); });
    /* ?m=<მოდელი>: მოდელის გვერდიდან მოსვლისას ის უკვე არჩეულია */
    var q = /[?&]m=([a-z0-9-]+)/.exec(location.search);
    if (q && models.some(function (x) { return x.id === q[1]; })) { f("cModel").value = q[1]; pick(q[1]); }
    run();
  }

  /* --- მოვლენები: ერთი listener მთელ დოკუმენტზე -------------------------- */
  document.addEventListener("click", function (e) {
    var hit = function (sel) { return e.target.closest(sel); };
    var el;
    if (CMP && (el = hit("[data-pick]"))) { togglePick(el.dataset.pick); return; }
    if (hit("[data-cmp-open]")) { openCompare(); return; }
    if (CMP && hit("[data-cmp-clear]")) { picks = []; remember(STORE_CMP, null); syncPicks(); return; }
    if ((el = hit("[data-flag-step]"))) { showFlag(flagIdx + Number(el.dataset.flagStep)); autoFlag(false); return; }
    if ((el = hit("[data-flag]"))) { showFlag(Number(el.dataset.flag)); autoFlag(true); return; }
    if ((el = hit("[data-theme-set]"))) { setTheme(el.dataset.themeSet); return; }
    if ((el = hit("[data-thumb]"))) { var tg = galOf(el), tk = Number(el.dataset.thumb); if (tg) showPhoto(tg, tk, tk === tg.idx ? 0 : tk > tg.idx ? 1 : -1); return; }
    if ((el = hit("[data-view-open]"))) { openView(galOf(el)); return; }
    if ((el = hit("[data-view-step]"))) { if (G) showPhoto(G, G.idx + Number(el.dataset.viewStep), Number(el.dataset.viewStep)); return; }
    if ((el = hit("[data-photo-step]"))) { var pg = galOf(el); if (pg) showPhoto(pg, pg.idx + Number(el.dataset.photoStep), Number(el.dataset.photoStep)); return; }
    if ((el = hit("[data-share]"))) { e.preventDefault(); share(el); return; }
    if ((el = hit("[data-fav]"))) { e.preventDefault(); favToggle(el); return; }
    if ((el = hit("[data-fav-open]"))) { favOpen(el); return; }
    if (hit("[data-fav-close]")) { FV.dlg.close(); return; }
    if ((el = hit("[data-fav-remove]"))) { var fl = favs(), fi = fl.indexOf(el.dataset.favRemove); if (fi >= 0) fl.splice(fi, 1); remember(STORE_FAV, fl.length ? JSON.stringify(fl) : null); favSync(); return; }
    if ((el = hit("[data-search-open]"))) { searchOpen(el); return; }
    if (hit("[data-search-close]")) { SR.dlg.close(); return; }
    if ((el = hit("[data-close]"))) { el.closest("dialog").close(); return; }
    if ((el = hit("[data-nav-toggle]"))) {
      el.setAttribute("aria-expanded", String(el.closest(".nav__drop").classList.toggle("nav__drop--open")));
      return;
    }
    if ((el = hit("[data-sub-toggle]"))) {
      el.setAttribute("aria-expanded", String(el.closest(".nav__sub").classList.toggle("nav__sub--open")));
      return;
    }
    if (e.target.id === "burger") {
      var open = $("#nav").classList.toggle("nav--open");
      e.target.setAttribute("aria-expanded", String(open));
      navOpenY = window.pageYOffset;
      return;
    }
    /* მობილური მენიუ: ბმულზე დაჭერისას იკეცება (იმავე გვერდის ქვეკატეგორიაზე გვერდი არ იტვირთება) */
    if (hit("#nav a") && $("#nav").classList.contains("nav--open")) {
      $("#nav").classList.remove("nav--open");
      $("#burger").setAttribute("aria-expanded", "false");
    }
  });

  /* მობილური მენიუ: გვერდის ჩამოსქროლვისას თავისით იკეცება (30px-მდე რყევაზე არა) */
  var navOpenY = 0;
  window.addEventListener("scroll", function () {
    var nav = $("#nav");
    if (!nav || !nav.classList.contains("nav--open")) return;
    if (Math.abs(window.pageYOffset - navOpenY) < 30) return;
    nav.classList.remove("nav--open");
    $("#burger").setAttribute("aria-expanded", "false");
  }, { passive: true });

  function init() {
    setTheme(recall(STORE_THEME));
    $$("dialog").forEach(function (d) {
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    });
    var data = $("#zipiCmp");
    if (data) {
      try { CMP = JSON.parse(data.textContent); } catch (e) { CMP = null; }
      if (CMP) { loadPicks(); syncPicks(); $("#cmpOnly").addEventListener("change", function () { renderCompare(); }); initCmpPage(); }
    }
    initFlag();
    initSort();
    initSubcats();
    initGallery();
    initCalc();
    favSync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
