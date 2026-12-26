/* ==========================================================================
   ZIPI.GE ადმინ პანელი.

   როგორ მუშაობს: GitHub-იდან კითხულობს data/catalog.js-ს და ფოტოების სიას
   (assets/wheels/<id>/), ცვლილებებს ბრაუზერში აგროვებს და "გამოაქვეყნე"-ზე
   ერთ commit-ად აგზავნის. GitHub Actions საიტს ხელახლა აწყობს (~1 წუთი).
   შესვლა: GitHub-ის fine-grained token (მხოლოდ ამ რეპოზე, Contents: Read and
   write). token მხოლოდ ამ ბრაუზერში ინახება და მხოლოდ api.github.com-ზე იგზავნება.
   ========================================================================== */
(function () {
  "use strict";

  var OWNER = "Dipi-Pro", REPO = "euc-ge", BRANCH = "main";
  var CAT_PATH = "data/catalog.js", PHOTO_DIR = "assets/wheels/";
  var TIPS_DIR = "content/tips/", TIPS_TSV = TIPS_DIR + "articles.tsv";
  /* განყოფილებების ბმულები საიტზე (tools/build/site.js-ის ROUTES.ka.cats) */
  var CAT_ROUTES = { parts: "/natsilebi/", accessories: "/aksesuarebi/", protection: "/damtsavebi/", print3d: "/3d-bechdva/" };
  var API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  var TOKEN_KEY = "zipi-admin-token";
  var MOCK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mock\b/.test(location.search);
  var IMG_RE = /\.(jpe?g|png|webp)$/i;
  var MAX_SIDE = 2000;

  /* --- DOM-ის დამხმარეები ---------------------------------------------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, props) {
    var n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k === "value") n.value = v;
      else if (k === "checked" || k === "selected" || k === "disabled" || k === "hidden" || k === "multiple") n[k] = !!v;
      else n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(n, x); }); return; }
    n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function loc(o) { return o == null ? "" : typeof o === "string" ? o : (o.ka || o.en || ""); }
  /* id ბმულისთვის: ქართული ასოები ლათინურად, დანარჩენი "-" */
  var GEO = { "ა": "a", "ბ": "b", "გ": "g", "დ": "d", "ე": "e", "ვ": "v", "ზ": "z", "თ": "t", "ი": "i", "კ": "k", "ლ": "l",
    "მ": "m", "ნ": "n", "ო": "o", "პ": "p", "ჟ": "zh", "რ": "r", "ს": "s", "ტ": "t", "უ": "u", "ფ": "p", "ქ": "k", "ღ": "gh",
    "ყ": "q", "შ": "sh", "ჩ": "ch", "ც": "ts", "ძ": "dz", "წ": "ts", "ჭ": "ch", "ხ": "kh", "ჯ": "j", "ჰ": "h" };
  function slug(s) {
    return String(s || "").toLowerCase().replace(/[ა-ჰ]/g, function (c) { return GEO[c] || ""; })
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmtPrice(n) { return n == null ? "WhatsApp" : n + " ₾"; }

  var banner = $("#banner");
  function say(msg, kind) {
    banner.textContent = msg || "";
    banner.className = "banner" + (kind ? " banner--" + kind : "");
    banner.hidden = !msg;
  }

  /* --- GitHub API -------------------------------------------------------------
     რეალური რეჟიმი: api.github.com. ტესტის რეჟიმი (localhost/?mock): ლოკალური
     ფაილები /__mock/-დან, გამოქვეყნება კი მხოლოდ window.__mockPublish-ში იწერება. */
  var token = null;
  async function api(method, path, body) {
    if (MOCK) return mockApi(method, path, body);
    var r = await fetch(API + path, {
      method: method,
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store"
    });
    if (!r.ok) {
      var t = ""; try { t = (await r.json()).message || ""; } catch (e) {}
      var err = new Error(r.status + (t ? ": " + t : ""));
      err.status = r.status;
      throw err;
    }
    return r.status === 204 ? null : r.json();
  }
  var mockState = null;
  async function mockApi(method, path, body) {
    if (!mockState) {
      var tree = await (await fetch("/__mock/tree.json", { cache: "no-store" })).json();
      mockState = { tree: tree, n: 0, blobs: {} };
    }
    if (method === "GET" && path.indexOf("/git/ref/") === 0) return { object: { sha: "mockhead" } };
    if (method === "GET" && path.indexOf("/git/commits/") === 0) return { tree: { sha: "mocktree" } };
    if (method === "GET" && path.indexOf("/git/trees/") === 0) return { tree: mockState.tree, truncated: false };
    if (method === "GET" && path.indexOf("/git/blobs/") === 0) {
      /* ტესტის sha = "m:<ფაილის გზა>" */
      var file = decodeURIComponent(path.slice("/git/blobs/".length)).replace(/^m:/, "");
      var txt = await (await fetch("/__mock/" + file, { cache: "no-store" })).text();
      return { encoding: "base64", content: b64encodeText(txt) };
    }
    if (method === "GET" && path === "") return { full_name: OWNER + "/" + REPO };
    if (method === "POST" && path === "/git/blobs") { var s = "blob" + (++mockState.n); mockState.blobs[s] = body; return { sha: s }; }
    if (method === "POST" && path === "/git/trees") { window.__mockPublish = { tree: body.tree, blobs: mockState.blobs }; return { sha: "newtree" }; }
    if (method === "POST" && path === "/git/commits") { window.__mockPublish.message = body.message; return { sha: "newcommit" }; }
    if (method === "PATCH") return { object: { sha: body.sha } };
    throw new Error("mock: " + method + " " + path);
  }
  function b64encodeText(s) {
    var bytes = new TextEncoder().encode(s), bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64decodeText(b) {
    var bin = atob(b.replace(/\s/g, "")), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  /* --- მდგომარეობა ------------------------------------------------------------ */
  var S = {
    head: null, treeSha: null, catSha: null, header: "", cat: null,
    photos: {},        /* id -> [{ name, sha }] (GitHub-ზე არსებული) */
    edits: {},         /* id -> [{ name, sha } | { data, ext, preview }] (შეცვლილი სია) */
    removed: {},       /* id -> true: წაშლილი პროდუქტის ფოტოები წაიშლება */
    changes: [],       /* რა შეიცვალა (commit-ის აღწერისთვის) */
    touched: {},       /* id -> true: სიაში მონიშვნისთვის */
    tips: [],          /* [{ slug, ka: { title, desc }, en: { title, desc } }] (articles.tsv-ის რიგით) */
    tipsSha: null, tipFiles: {}, /* content/tips/-ის ფაილები: გზა -> sha */
    tipBodies: {},     /* slug -> { ka, en } (ჩატვირთული ტექსტი) */
    tipDirty: {}, tipRemoved: {}, tipsChanged: false,
    tab: "wheels", view: null
  };
  function dirty() { return S.changes.length > 0; }
  function note(label, id) {
    if (S.changes.indexOf(label) < 0) S.changes.push(label);
    if (!(id && String(id).indexOf("tip:") === 0)) S.catChanged = true;
    if (id) S.touched[id] = true;
    updateTop();
  }
  function updateTop() {
    $("#topActs").hidden = !S.cat;
    $("#publishBtn").disabled = !dirty();
    $("#pending").innerHTML = "";
    add($("#pending"), dirty() ? ["გამოუქვეყნებელი ცვლილება: ", el("b", { text: String(S.changes.length) })] : "ყველაფერი გამოქვეყნებულია");
  }
  window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* --- ჩატვირთვა ---------------------------------------------------------------- */
  function parseCatalog(text) {
    var key = "window.CATALOG = ", i = text.indexOf(key);
    var header = i >= 0 ? text.slice(0, i) : "";
    var cat = null;
    if (i >= 0) {
      try { cat = JSON.parse(text.slice(i + key.length).trim().replace(/;\s*$/, "")); } catch (e) { cat = null; }
    }
    if (!cat) {
      /* ხელით ჩაწერილი კომენტარები/მძიმეები: ფაილს უბრალოდ ვუშვებთ */
      var w = {};
      new Function("window", text)(w);
      cat = w.CATALOG;
      header = i >= 0 ? header : "";
    }
    if (!cat || !Array.isArray(cat.wheels)) throw new Error("data/catalog.js ვერ წავიკითხე");
    ["categories", "extras", "brands"].forEach(function (k) { if (!Array.isArray(cat[k])) cat[k] = []; });
    cat.meta = cat.meta || {};
    return { header: header, cat: cat };
  }
  function serialize() {
    var c = clone(S.cat);
    c.wheels.forEach(function (w) { delete w.images; });
    c.extras.forEach(function (x) { delete x.images; });
    return S.header + "window.CATALOG = " + JSON.stringify(c, null, 2) + ";\n";
  }
  async function load() {
    say("იტვირთება…", "info");
    var ref = await api("GET", "/git/ref/heads/" + BRANCH);
    var commit = await api("GET", "/git/commits/" + ref.object.sha);
    var tree = await api("GET", "/git/trees/" + commit.tree.sha + "?recursive=1");
    var catSha = null, photos = {}, tipFiles = {};
    tree.tree.forEach(function (t) {
      if (t.type !== "blob") return;
      if (t.path === CAT_PATH) catSha = t.sha;
      if (t.path.indexOf(TIPS_DIR) === 0) tipFiles[t.path] = t.sha;
      if (t.path.indexOf(PHOTO_DIR) === 0) {
        var rest = t.path.slice(PHOTO_DIR.length).split("/");
        if (rest.length === 2 && IMG_RE.test(rest[1])) (photos[rest[0]] = photos[rest[0]] || []).push({ name: rest[1], sha: t.sha });
      }
    });
    if (!catSha) throw new Error(CAT_PATH + " ვერ ვიპოვე");
    var blob = await api("GET", "/git/blobs/" + catSha);
    var parsed = parseCatalog(b64decodeText(blob.content));
    Object.keys(photos).forEach(function (id) { photos[id].sort(function (a, b) { return byNumber(a.name, b.name); }); });
    S.head = ref.object.sha; S.treeSha = commit.tree.sha; S.catSha = catSha;
    S.header = parsed.header; S.cat = parsed.cat; S.photos = photos;
    S.edits = {}; S.removed = {}; S.changes = []; S.touched = {};
    S.tipFiles = tipFiles; S.tipsSha = tipFiles[TIPS_TSV] || null;
    S.tips = S.tipsSha ? parseTips(b64decodeText((await api("GET", "/git/blobs/" + S.tipsSha)).content)) : [];
    S.tipBodies = {}; S.tipDirty = {}; S.tipRemoved = {}; S.tipsChanged = false; S.catChanged = false;
    say("");
    updateTop();
  }
  /* --- რჩევების ფაილები ----------------------------------------------------------
     articles.tsv: თითო ხაზზე slug, სათაური ka, სათაური en, აღწერა ka, აღწერა en (ტაბით) */
  function parseTips(text) {
    return text.split(/\r?\n/).filter(function (l) { return l.trim(); }).map(function (l) {
      var c = l.split("\t");
      var t = { slug: c[0], ka: { title: c[1] || "", desc: c[3] || "" }, en: { title: c[2] || "", desc: c[4] || "" } };
      if (c[5] === "off") t.off = true; /* მე-6 სვეტი: გათიშული რჩევა */
      return t;
    });
  }
  function tipsTsv() {
    var f = function (s) { return String(s || "").replace(/[\t\r\n]+/g, " ").trim(); };
    return S.tips.map(function (t) { return [t.slug, f(t.ka.title), f(t.en.title), f(t.ka.desc), f(t.en.desc)].concat(t.off ? ["off"] : []).join("\t"); }).join("\n") + "\n";
  }
  async function tipBody(slug) {
    if (S.tipBodies[slug]) return S.tipBodies[slug];
    var get = async function (lang) {
      var sha = S.tipFiles[TIPS_DIR + slug + "." + lang + ".html"];
      return sha ? b64decodeText((await api("GET", "/git/blobs/" + encodeURIComponent(sha))).content) : "";
    };
    S.tipBodies[slug] = { ka: await get("ka"), en: await get("en") };
    return S.tipBodies[slug];
  }

  /* იგივე რიგი, რაც საიტის აწყობაში: ჯერ რიცხვები (1, 2, 10), მერე დანარჩენი */
  function byNumber(a, b) {
    var na = parseFloat(a), nb = parseFloat(b);
    if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
    if (!isNaN(na) !== !isNaN(nb)) return isNaN(na) ? 1 : -1;
    return a.localeCompare(b);
  }

  /* --- ფოტოები -------------------------------------------------------------------- */
  function photosOf(id) {
    if (S.edits[id]) return S.edits[id];
    if (S.removed[id]) return [];
    return (S.photos[id] || []).map(function (p) { return { name: p.name, sha: p.sha }; });
  }
  function photoSrc(id, p, small) {
    if (p.preview) return p.preview;
    if (MOCK) return "/assets/wheels/" + id + "/" + encodeURIComponent(p.name);
    /* სიაში: საიტის პატარა ასლი (სწრაფი). რედაქტორში და შეცვლილზე: ორიგინალი GitHub-იდან */
    if (small && !S.touched[id]) return "/assets/img/" + id + "/" + encodeURIComponent(p.name.replace(/\.[^.]+$/, "")) + "-480.webp";
    return "https://raw.githubusercontent.com/" + OWNER + "/" + REPO + "/" + S.head + "/" + PHOTO_DIR + id + "/" + encodeURIComponent(p.name);
  }
  function rawSrc(id, p) {
    return p.preview || (MOCK ? "/assets/wheels/" + id + "/" + encodeURIComponent(p.name)
      : "https://raw.githubusercontent.com/" + OWNER + "/" + REPO + "/" + S.head + "/" + PHOTO_DIR + id + "/" + encodeURIComponent(p.name));
  }
  function thumb(id) {
    var list = photosOf(id);
    if (!list.length) return el("div", { class: "noimg", title: "ფოტო არ არის" });
    var p = list[0];
    return el("img", {
      src: photoSrc(id, p, true), alt: "", loading: "lazy",
      onerror: function () { if (this.src !== rawSrc(id, p)) this.src = rawSrc(id, p); }
    });
  }
  /* ატვირთული ფაილი -> JPG თეთრ ფონზე, მაქსიმუმ 2000 პიქსელი (AVIF და სხვა ფორმატებიც) */
  function readImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var sc = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
        var w = Math.round(im.naturalWidth * sc), h = Math.round(im.naturalHeight * sc);
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        var dataUrl = c.toDataURL("image/jpeg", 0.9);
        resolve({ data: dataUrl.split(",")[1], ext: "jpg", preview: dataUrl });
      };
      im.onerror = function () { URL.revokeObjectURL(url); reject(new Error(file.name + ": ფოტო ვერ წავიკითხე")); };
      im.src = url;
    });
  }
  function photoEditor(id, list, onChange) {
    var box = el("div", { class: "photos" });
    function render() {
      box.innerHTML = "";
      list.forEach(function (p, i) {
        box.appendChild(el("div", { class: "photo" + (i === 0 ? " photo--main" : "") },
          el("img", { src: p.preview || rawSrc(id, p), alt: "", loading: "lazy" }),
          el("div", { class: "photo__bar" },
            el("span", { class: "photo__no", text: i === 0 ? "1 · მთავარი" : String(i + 1) }),
            el("span", null,
              i > 0 ? el("button", { type: "button", class: "icon-btn", title: "მარცხნივ", text: "‹", onclick: function () { move(i, i - 1); } }) : null, " ",
              i < list.length - 1 ? el("button", { type: "button", class: "icon-btn", title: "მარჯვნივ", text: "›", onclick: function () { move(i, i + 1); } }) : null, " ",
              i > 0 ? el("button", { type: "button", class: "icon-btn", title: "მთავარ ფოტოდ", text: "★", onclick: function () { move(i, 0); } }) : null, " ",
              el("button", { type: "button", class: "icon-btn", title: "წაშლა", text: "✕", onclick: function () { list.splice(i, 1); changed(); } })
            )
          )
        ));
      });
      var input = el("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange: function () { addFiles(input.files); input.value = ""; } });
      var drop = el("label", { class: "drop" }, input, el("span", null, "+ ფოტოების დამატება", el("br"), el("small", { class: "muted", text: "ან გადმოათრიე აქ" })));
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("over"); });
      drop.addEventListener("dragleave", function () { drop.classList.remove("over"); });
      drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("over"); addFiles(e.dataTransfer.files); });
      box.appendChild(drop);
    }
    function move(a, b) { var p = list.splice(a, 1)[0]; list.splice(b, 0, p); changed(); }
    function changed() { onChange(); render(); }
    async function addFiles(files) {
      for (var i = 0; i < files.length; i++) {
        try { list.push(await readImage(files[i])); } catch (e) { alert(e.message); }
      }
      changed();
    }
    render();
    return box;
  }

  /* --- ფორმის ველები -------------------------------------------------------------- */
  function field(label, input, hint) {
    return el("label", { class: "f" }, el("span", { text: label }), input, hint ? el("small", { text: hint }) : null);
  }
  function textIn(obj, key, ph) {
    return el("input", { type: "text", value: obj[key] == null ? "" : obj[key], placeholder: ph || "", oninput: function () { obj[key] = this.value; } });
  }
  function numIn(obj, key, ph) {
    return el("input", {
      type: "number", step: "any", inputmode: "decimal", value: obj[key] == null ? "" : obj[key], placeholder: ph || "",
      oninput: function () { obj[key] = this.value === "" ? null : Number(this.value); }
    });
  }
  function areaIn(obj, key, rows) {
    return el("textarea", { rows: rows || 4, value: obj[key] == null ? "" : obj[key], oninput: function () { obj[key] = this.value; } });
  }
  function selIn(obj, key, options) {
    var s = el("select", { onchange: function () { obj[key] = this.value === "" ? null : this.value; } });
    options.forEach(function (o) { s.appendChild(el("option", { value: o[0], text: o[1], selected: String(obj[key] == null ? "" : obj[key]) === String(o[0]) })); });
    return s;
  }
  /* ორენოვანი ტექსტი: { ka, en } */
  function biText(label, obj, key, area, hint) {
    obj[key] = obj[key] && typeof obj[key] === "object" ? obj[key] : { ka: obj[key] || "", en: "" };
    var o = obj[key];
    return el("div", { class: "grid2" },
      field(label + " (ქართ.)", area ? areaIn(o, "ka", area) : textIn(o, "ka"), hint),
      field(label + " (ინგლ.)", area ? areaIn(o, "en", area) : textIn(o, "en"), "ცარიელი = ინგლისურ გვერდზე ქართული ჩანს"));
  }
  function tidyBi(o) {
    if (!o || typeof o !== "object") return o;
    o.ka = (o.ka || "").trim(); o.en = (o.en || "").trim();
    if (!o.en) delete o.en;
    return o;
  }

  /* --- კატეგორიების ხე -------------------------------------------------------------- */
  function catPaths() {
    var out = [];
    (function walk(nodes, pre, names) {
      nodes.forEach(function (n) {
        var p = pre.concat(n.id), nm = names.concat(loc(n.name));
        out.push([p.join("/"), nm.join(" › ")]);
        if (n.children) walk(n.children, p, nm);
      });
    })(S.cat.categories, [], []);
    return out;
  }
  function brandName(id) { var b = S.cat.brands.filter(function (x) { return x.id === id; })[0]; return b ? b.name : id; }
  function allIds() { return S.cat.wheels.map(function (w) { return w.id; }).concat(S.cat.extras.map(function (x) { return x.id; })); }

  /* --- ეკრანები -------------------------------------------------------------------- */
  var app = $("#app");
  function render() {
    app.innerHTML = "";
    if (!S.cat) return;
    if (S.view) { app.appendChild(S.view()); window.scrollTo(0, 0); return; }
    var tabs = [["wheels", "მონობორბლები"], ["extras", "სხვა პროდუქტები"], ["tips", "რჩევები"], ["cats", "კატეგორიები"], ["brands", "ბრენდები"], ["meta", "პარამეტრები"]];
    app.appendChild(el("nav", { class: "tabs", role: "tablist" }, tabs.map(function (t) {
      return el("button", { class: "tab", role: "tab", "aria-selected": String(S.tab === t[0]), text: t[1], onclick: function () { S.tab = t[0]; render(); } });
    })));
    app.appendChild(({ wheels: wheelsList, extras: extrasList, tips: tipsList, cats: catsView, brands: brandsView, meta: metaView })[S.tab]());
  }
  function open(viewFn) { S.view = viewFn; render(); }
  function back() { S.view = null; render(); }

  /* სწრაფი ფასი სიაშივე */
  function priceCell(item, label, allowNull) {
    var inp = el("input", {
      type: "number", step: "1", min: "0", value: item.priceGel == null ? "" : item.priceGel, placeholder: allowNull ? "WhatsApp" : "",
      title: "ფასი ლარში",
      onchange: function () {
        var v = this.value === "" ? null : Math.round(Number(this.value));
        if (v == null && !allowNull) { this.value = item.priceGel; return; }
        if (v === item.priceGel) return;
        item.priceGel = v; note(label() + ": ფასი " + fmtPrice(v), item.id); render();
      }
    });
    return el("td", { class: "price" }, inp);
  }

  /* ჩართვა/გათიშვა ერთი დაჭერით: გათიშული საიტზე აღარ ჩანს (თითქოს წაიშალა), მონაცემები კი რჩება.
     უკან ჩართვა წინა ჩანაწერს აუქმებს, რომ "გამოუქვეყნებელ ცვლილებებში" ორივე არ დარჩეს. */
  function onOff(isOn, set, label, id) {
    return el("label", { class: "sw", title: isOn ? "ჩანს საიტზე. დააჭირე გასათიშად" : "გათიშულია, საიტზე არ ჩანს. დააჭირე ჩასართავად" },
      el("input", { type: "checkbox", checked: isOn, "aria-label": "საიტზე ჩვენება", onchange: function () {
        var on = label() + ": ჩაირთო", off = label() + ": გაითიშა", undo = S.changes.indexOf(this.checked ? off : on);
        set(this.checked);
        if (undo >= 0) { S.changes.splice(undo, 1); updateTop(); } else note(this.checked ? on : off, id);
        render();
      } }), el("span", { "aria-hidden": "true" }));
  }
  function setHidden(o) { return function (on) { if (on) delete o.hidden; else o.hidden = true; }; }
  /* კატეგორია ან რომელიმე მშობელი გათიშულია */
  function catOff(path) {
    var nodes = S.cat.categories, off = false;
    String(path || "").split("/").forEach(function (id) {
      var n = (nodes || []).filter(function (x) { return x.id === id; })[0];
      if (n && n.hidden) off = true;
      nodes = n && n.children;
    });
    return off;
  }

  function wheelsList() {
    var q = { s: "" };
    var body = el("tbody");
    function fill() {
      body.innerHTML = "";
      S.cat.wheels.filter(function (w) {
        return !q.s || (brandName(w.brand) + " " + w.model).toLowerCase().indexOf(q.s.toLowerCase()) >= 0;
      }).forEach(function (w) {
        var label = function () { return brandName(w.brand) + " " + w.model; };
        var bOff = S.cat.brands.some(function (b) { return b.id === w.brand && b.hidden; });
        body.appendChild(el("tr", { class: (S.touched[w.id] ? "changed" : "") + (w.hidden || bOff ? " off" : "") },
          el("td", { class: "thumb" }, thumb(w.id)),
          el("td", { class: "name" }, el("b", { text: w.model }), el("small", { text: brandName(w.brand) + " · " + photosOf(w.id).length + " ფოტო" + (w.hidden ? " · გათიშულია" : bOff ? " · ბრენდი გათიშულია" : "") })),
          priceCell(w, label, false),
          el("td", { class: "acts" }, onOff(!w.hidden, setHidden(w), label, w.id), " ", el("button", { class: "btn btn--sm", text: "რედაქტირება", onclick: function () { open(function () { return wheelForm(w, false); }); } }))
        ));
      });
    }
    fill();
    return el("section", { class: "panel" },
      el("div", { class: "bar" },
        el("input", { type: "search", class: "grow", placeholder: "ძებნა…", oninput: function () { q.s = this.value; fill(); } }),
        el("button", { class: "btn btn--main", text: "+ ახალი მონობორბალი", onclick: function () { open(function () { return wheelForm(newWheel(), true); }); } })),
      el("table", { class: "list" }, el("thead", null, el("tr", null, el("th"), el("th", { text: "მოდელი" }), el("th", { text: "ფასი, ₾" }), el("th"))), body),
      el("p", { class: "muted small", text: "ფასის შესაცვლელად ჩაწერე ახალი ფასი და დააჭირე Enter-ს ან გადადი სხვა ველზე. გადამრთველი: მწვანე = ჩანს საიტზე, ნაცრისფერი = გათიშულია (არ იშლება, ჩართვისთანავე ისევ გამოჩნდება). ბოლოს დააჭირე \"გამოაქვეყნე\"." }));
  }

  function extrasList() {
    var q = { s: "", cat: "" };
    var body = el("tbody");
    var paths = catPaths(), pname = {};
    paths.forEach(function (p) { pname[p[0]] = p[1]; });
    function fill() {
      body.innerHTML = "";
      S.cat.extras.forEach(function (x, idx) {
        if (q.cat && !(x.cat === q.cat || String(x.cat).indexOf(q.cat + "/") === 0)) return;
        if (q.s && loc(x.name).toLowerCase().indexOf(q.s.toLowerCase()) < 0) return;
        var label = function () { return loc(x.name); };
        var cOff = catOff(x.cat);
        body.appendChild(el("tr", { class: (S.touched[x.id] ? "changed" : "") + (x.hidden || cOff ? " off" : "") },
          el("td", { class: "thumb" }, thumb(x.id)),
          el("td", { class: "name" }, el("b", { text: loc(x.name) }), el("small", { text: (pname[x.cat] || x.cat) + " · " + photosOf(x.id).length + " ფოტო" +
            (x.hidden ? " · გათიშულია" : cOff ? " · კატეგორია გათიშულია" : "") })),
          priceCell(x, label, true),
          el("td", { class: "acts" }, onOff(!x.hidden, setHidden(x), label, x.id), " ",
            el("button", { class: "icon-btn", title: "ზემოთ", text: "▲", disabled: idx === 0, onclick: function () { swap(idx, idx - 1); } }), " ",
            el("button", { class: "icon-btn", title: "ქვემოთ", text: "▼", disabled: idx === S.cat.extras.length - 1, onclick: function () { swap(idx, idx + 1); } }), " ",
            el("button", { class: "btn btn--sm", text: "რედაქტირება", onclick: function () { open(function () { return extraForm(x, false); }); } }))
        ));
      });
      if (!body.children.length) body.appendChild(el("tr", null, el("td", { colspan: "4", class: "muted", text: "აქ პროდუქტი ჯერ არ არის." })));
    }
    function swap(a, b) {
      var arr = S.cat.extras, t = arr[a]; arr[a] = arr[b]; arr[b] = t;
      note("პროდუქტების რიგი", arr[a].id); fill();
    }
    var sel = el("select", { onchange: function () { q.cat = this.value; fill(); } }, el("option", { value: "", text: "ყველა განყოფილება" }),
      paths.map(function (p) { return el("option", { value: p[0], text: p[1] }); }));
    fill();
    return el("section", { class: "panel" },
      el("div", { class: "bar" },
        el("input", { type: "search", class: "grow", placeholder: "ძებნა…", oninput: function () { q.s = this.value; fill(); } }),
        el("div", { class: "grow" }, sel),
        el("button", { class: "btn btn--main", text: "+ ახალი პროდუქტი", onclick: function () { open(function () { return extraForm(newExtra(q.cat), true); }); } })),
      el("table", { class: "list" }, el("thead", null, el("tr", null, el("th"), el("th", { text: "პროდუქტი" }), el("th", { text: "ფასი, ₾" }), el("th"))), body),
      el("p", { class: "muted small", text: "ფასის ველი ცარიელი = ფასის ნაცვლად WhatsApp-ის ღილაკი. ▲▼ ცვლის რიგს, რომლითაც პროდუქტები საიტზე ჩანს." }));
  }

  /* --- მონობორბლის ფორმა ------------------------------------------------------------ */
  var SPECS = [
    ["motorW", "ძრავი, ნომინალური", "W", "num"], ["peakW", "ძრავი, პიკური", "W", "num"],
    ["batteryWh", "ბატარეა", "Wh", "num"], ["voltage", "ძაბვა", "V", "num"],
    ["cells", "ელემენტები", "მაგ. Samsung 50S 21700", "text"], ["topSpeedKmh", "მაქს. სიჩქარე", "კმ/სთ", "num"],
    ["rangeKm", "მაქს. გარბენი", "კმ", "num"], ["tire", "საბურავი", "მაგ. 3.0-12", "text"],
    ["suspensionMm", "ამორტიზაციის სვლა", "მმ (0 = არ აქვს)", "num"], ["suspType", "ამორტიზაციის ტიპი", "", "susp"],
    ["weightKg", "წონა", "კგ", "num"], ["maxLoadKg", "რაიდერის მაქს. წონა", "კგ", "num"],
    ["chargerA", "კომპლექტის დამტენი", "ამპერი", "num"], ["chargeH", "დატენვის დრო ამ დამტენით", "საათი, მაგ. 4 ან 2.5-3", "text"],
    ["fastA", "მაქს. რეკომენდებული დენი", "ამპერი", "num"], ["fastH", "დატენვის დრო ამ დენით", "საათი", "text"],
    ["climbDeg", "მაქს. აღმართი", "გრადუსი", "num"], ["ip", "წყალგამძლეობა", "მაგ. IPX6", "text"]
  ];
  var SUSP = [["none", "არ აქვს"], ["air", "ჰაერის"], ["coil", "ზამბარიანი"], ["hydraulic", "ჰიდრავლიკური, ზამბარით"], ["hydraulicAir", "ჰიდრავლიკური, ზამბარა და ჰაერი"]];
  function newWheel() {
    var specs = {}; SPECS.forEach(function (s) { specs[s[0]] = s[3] === "susp" ? "none" : null; });
    return { id: "", brand: (S.cat.brands[0] || {}).id || "", model: "", priceGel: null, oldPriceGel: null,
      blurb: { ka: "", en: "" }, features: { ka: [], en: [] }, specs: specs };
  }
  function wheelForm(orig, isNew) {
    var w = clone(orig);
    w.specs = w.specs || {};
    var photos = photosOf(orig.id || "").slice(), photosChanged = false;
    var feats = { ka: ((w.features || {}).ka || []).join("\n"), en: ((w.features || {}).en || []).join("\n") };
    var err = el("p", { class: "err" });
    var idIn = el("input", { type: "text", value: w.id, placeholder: "მაგ. kingsong-s22", oninput: function () { w.id = this.value.trim(); idTouched = true; } });
    var idTouched = !isNew;
    function autoId() { if (!idTouched && isNew) { w.id = slug(w.brand + "-" + w.model); idIn.value = w.id; } }
    var modelIn = textIn(w, "model", "მაგ. F18");
    modelIn.addEventListener("input", autoId);
    var brandSel = selIn(w, "brand", S.cat.brands.map(function (b) { return [b.id, b.name]; }));
    brandSel.addEventListener("change", autoId);

    function save() {
      w.model = (w.model || "").trim();
      w.id = slug(w.id);
      var e = [];
      if (!w.model) e.push("ჩაწერე მოდელის სახელი.");
      if (!w.id) e.push("ჩაწერე ბმულის id (ლათინური ასოები, ციფრები, \"-\").");
      if (isNew && allIds().indexOf(w.id) >= 0) e.push("ასეთი id უკვე არსებობს: " + w.id);
      if (!(w.priceGel > 0)) e.push("ჩაწერე ფასი.");
      if (!photos.length) e.push("დაამატე ერთი ფოტო მაინც (მის გარეშე საიტი ვერ აეწყობა).");
      SPECS.forEach(function (s) { if (s[3] === "num" && w.specs[s[0]] != null && isNaN(w.specs[s[0]])) e.push(s[1] + ": მხოლოდ რიცხვი."); });
      if (e.length) { err.textContent = e.join(" "); return; }
      w.features = { ka: lines(feats.ka), en: lines(feats.en) };
      /* ცარიელი ინგლისური სია = ინგლისურ გვერდზე ქართული ჩანს */
      if (!w.features.en.length) delete w.features.en;
      tidyBi(w.blurb);
      if (w.oldPriceGel != null && !(w.oldPriceGel > 0)) w.oldPriceGel = null;
      if (!w.availability) delete w.availability;
      if (isNew) { S.cat.wheels.push(w); delete S.removed[w.id]; }
      else S.cat.wheels[S.cat.wheels.indexOf(orig)] = w;
      if (photosChanged || isNew) S.edits[w.id] = photos;
      note((isNew ? "დაემატა " : "შეიცვალა ") + brandName(w.brand) + " " + w.model, w.id);
      back();
    }
    function del() {
      if (!confirm("წავშალო " + brandName(orig.brand) + " " + orig.model + " და მისი ფოტოები?")) return;
      S.cat.wheels.splice(S.cat.wheels.indexOf(orig), 1);
      S.removed[orig.id] = true; delete S.edits[orig.id];
      note("წაიშალა " + brandName(orig.brand) + " " + orig.model);
      back();
    }
    return el("div", null,
      el("section", { class: "panel" },
        el("h2", { text: isNew ? "ახალი მონობორბალი" : brandName(orig.brand) + " " + orig.model }),
        isNew ? null : el("p", { class: "small" }, el("a", { href: "/monoborblebi/" + orig.id + "/", target: "_blank", rel: "noopener", text: "საიტზე ნახვა ↗" })),
        el("div", { class: "grid3" },
          field("ბრენდი", brandSel),
          field("მოდელი", modelIn),
          field("ბმულის id", isNew ? idIn : el("input", { type: "text", value: w.id, disabled: true }),
            isNew ? "საიტზე: /monoborblebi/" + "<id>/. შემდეგ აღარ იცვლება." : "id აღარ იცვლება (ბმული და ფოტოების საქაღალდე)."),
          field("ფასი, ₾", numIn(w, "priceGel")),
          field("ძველი ფასი, ₾", numIn(w, "oldPriceGel"), "ფასდაკლებისას: გადახაზული ჩანს. ცარიელი = არ არის."),
          field("მარაგი (Google)", selIn(w, "availability", [["", "საერთო პარამეტრით"], ["InStock", "მარაგშია"], ["PreOrder", "წინასწარი შეკვეთა"], ["BackOrder", "შეკვეთით"]])))),
      el("section", { class: "panel" },
        el("h2", { text: "ფოტოები" }),
        el("p", { class: "muted small", text: "პირველი ფოტო მთავარია (ბარათზე და სლაიდშოუში). ★ ფოტოს მთავრად აქცევს, ‹ › რიგს ცვლის. ატვირთული ფოტო ავტომატურად JPG-ად გადაკეთდება თეთრ ფონზე." }),
        photoEditor(orig.id || "new", photos, function () { photosChanged = true; })),
      el("section", { class: "panel" },
        el("h2", { text: "აღწერა" }),
        biText("მოკლე აღწერა", w, "blurb", 4),
        el("div", { class: "grid2" },
          field("მთავარი თავისებურებები (ქართ.)", areaIn(feats, "ka", 7), "თითო ხაზზე ერთი პუნქტი"),
          field("მთავარი თავისებურებები (ინგლ.)", areaIn(feats, "en", 7), "თითო ხაზზე ერთი პუნქტი"))),
      el("section", { class: "panel" },
        el("h2", { text: "მახასიათებლები" }),
        el("p", { class: "muted small", text: "უცნობი მნიშვნელობა: დატოვე ცარიელი (საიტზე \"—\" ჩანს)." }),
        el("div", { class: "grid3" }, SPECS.map(function (s) {
          var inp = s[3] === "num" ? numIn(w.specs, s[0]) : s[3] === "susp" ? selIn(w.specs, s[0], SUSP) : textIn(w.specs, s[0]);
          if (s[3] === "text") inp.addEventListener("input", function () { if (this.value === "") w.specs[s[0]] = null; });
          return field(s[1] + (s[3] === "num" && s[2] ? ", " + s[2] : ""), inp, s[3] !== "num" ? s[2] : null);
        }))),
      err,
      el("div", { class: "foot-acts" },
        el("div", null,
          el("button", { class: "btn btn--main", text: "შენახვა", onclick: save }), " ",
          el("button", { class: "btn btn--ghost", text: "გაუქმება", onclick: back })),
        isNew ? null : el("button", { class: "btn btn--bad", text: "წაშლა", onclick: del })),
      el("p", { class: "muted small", text: "\"შენახვა\" ცვლილებას აქ ინახავს. საიტზე გამოჩნდება, როცა ზემოთ \"გამოაქვეყნე\"-ს დააჭერ." }));
  }
  function lines(s) { return String(s || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean); }

  /* --- სხვა პროდუქტის ფორმა ---------------------------------------------------------- */
  function newExtra(cat) {
    var first = catPaths().filter(function (p) { return p[0].indexOf("/") > 0; })[0];
    return { id: "", cat: cat || (first ? first[0] : ""), name: { ka: "", en: "" }, blurb: { ka: "", en: "" }, desc: { ka: "", en: "" }, specs: [], priceGel: null };
  }
  function extraForm(orig, isNew) {
    var x = clone(orig);
    x.specs = (x.specs || []).map(function (r) {
      var v = r.v;
      return { k: { ka: loc(r.k), en: (r.k && r.k.en) || "" }, v: typeof v === "string" ? { ka: v, en: "" } : { ka: (v && v.ka) || "", en: (v && v.en) || "" } };
    });
    var photos = photosOf(orig.id || "").slice(), photosChanged = false;
    var err = el("p", { class: "err" });
    var idTouched = !isNew;
    var idIn = el("input", { type: "text", value: x.id, placeholder: "მაგ. pads-sherman-p", oninput: function () { x.id = this.value.trim(); idTouched = true; } });
    var specsBox = el("div");
    function renderSpecs() {
      specsBox.innerHTML = "";
      x.specs.forEach(function (r, i) {
        specsBox.appendChild(el("div", { class: "specrow" },
          el("input", { type: "text", value: r.k.ka, placeholder: "დასახელება (ქართ.)", oninput: function () { r.k.ka = this.value; } }),
          el("input", { type: "text", value: r.k.en, placeholder: "Name (English)", oninput: function () { r.k.en = this.value; } }),
          el("input", { type: "text", value: r.v.ka, placeholder: "მნიშვნელობა (ქართ.)", oninput: function () { r.v.ka = this.value; } }),
          el("input", { type: "text", value: r.v.en, placeholder: "Value (English)", oninput: function () { r.v.en = this.value; } }),
          el("button", { type: "button", class: "icon-btn", title: "წაშლა", text: "✕", onclick: function () { x.specs.splice(i, 1); renderSpecs(); } })));
      });
      specsBox.appendChild(el("button", { type: "button", class: "btn btn--sm", text: "+ მახასიათებელი", onclick: function () { x.specs.push({ k: { ka: "", en: "" }, v: { ka: "", en: "" } }); renderSpecs(); } }));
    }
    renderSpecs();
    var nameBox = biText("სახელი", x, "name");
    /* ახალ პროდუქტზე id თავად ივსება სახელიდან (მაგ. "mirrors-pidzoom-helmet-mirror") */
    nameBox.addEventListener("input", function () {
      if (!idTouched && isNew) { x.id = slug(String(x.cat).split("/").pop() + "-" + (x.name.en || x.name.ka || "")); idIn.value = x.id; }
    });

    function save() {
      x.id = slug(x.id);
      var e = [];
      if (!(x.name.ka || "").trim()) e.push("ჩაწერე სახელი.");
      if (!x.id) e.push("ჩაწერე id (ლათინური ასოები, ციფრები, \"-\"), მაგ. mirror-wrist.");
      if (isNew && allIds().indexOf(x.id) >= 0) e.push("ასეთი id უკვე არსებობს: " + x.id);
      if (!x.cat) e.push("აირჩიე განყოფილება.");
      if (x.priceGel != null && !(x.priceGel >= 0)) e.push("ფასი: მხოლოდ რიცხვი.");
      if (e.length) { err.textContent = e.join(" "); return; }
      tidyBi(x.name); tidyBi(x.blurb); tidyBi(x.desc);
      ["blurb", "desc"].forEach(function (k) { if (!x[k] || !x[k].ka) delete x[k]; });
      x.specs = x.specs.filter(function (r) { return r.k.ka.trim() && r.v.ka.trim(); }).map(function (r) {
        var k = tidyBi({ ka: r.k.ka, en: r.k.en });
        var v = r.v.en.trim() && r.v.en.trim() !== r.v.ka.trim() ? { ka: r.v.ka.trim(), en: r.v.en.trim() } : r.v.ka.trim();
        return { k: k, v: v };
      });
      if (!x.specs.length) delete x.specs;
      if (x.priceGel != null) x.priceGel = Math.round(x.priceGel);
      var arr = S.cat.extras;
      if (isNew) {
        /* იმავე განყოფილების ბოლოს, რომ საიტზე ერთად ჩანდეს */
        var last = -1; arr.forEach(function (o, i) { if (o.cat === x.cat) last = i; });
        arr.splice(last >= 0 ? last + 1 : arr.length, 0, x);
        delete S.removed[x.id];
      } else arr[arr.indexOf(orig)] = x;
      if (photosChanged || isNew) S.edits[x.id] = photos;
      note((isNew ? "დაემატა " : "შეიცვალა ") + x.name.ka, x.id);
      back();
    }
    function del() {
      if (!confirm("წავშალო \"" + loc(orig.name) + "\" და მისი ფოტოები?")) return;
      S.cat.extras.splice(S.cat.extras.indexOf(orig), 1);
      S.removed[orig.id] = true; delete S.edits[orig.id];
      note("წაიშალა " + loc(orig.name));
      back();
    }
    return el("div", null,
      el("section", { class: "panel" },
        el("h2", { text: isNew ? "ახალი პროდუქტი" : loc(orig.name) }),
        isNew ? null : el("p", { class: "small" }, el("a", { href: (CAT_ROUTES[String(orig.cat).split("/")[0]] || "/") + orig.id + "/", target: "_blank", rel: "noopener", text: "საიტზე ნახვა ↗" })),
        el("div", { class: "grid3" },
          field("განყოფილება", selIn(x, "cat", catPaths())),
          field("ფასი, ₾", numIn(x, "priceGel", "WhatsApp"), "ცარიელი = ფასის ნაცვლად WhatsApp"),
          field("id", isNew ? idIn : el("input", { type: "text", value: x.id, disabled: true }),
            isNew ? "ლათინური ასოები, ციფრები, \"-\". პროდუქტის ბმულის ნაწილი და ფოტოების საქაღალდის სახელი. შემდეგ აღარ იცვლება." : "id აღარ იცვლება (საიტის ბმული).")),
        nameBox),
      el("section", { class: "panel" },
        el("h2", { text: "ფოტოები" }),
        el("p", { class: "muted small", text: "პირველი ფოტო მთავარია. ★ ფოტოს მთავრად აქცევს, ‹ › რიგს ცვლის." }),
        photoEditor(orig.id || "new", photos, function () { photosChanged = true; })),
      el("section", { class: "panel" },
        el("h2", { text: "აღწერა" }),
        biText("მოკლე აღწერა (ბარათზე)", x, "blurb", 2),
        biText("ვრცელი აღწერა (\"აღწერა და მახასიათებლები\")", x, "desc", 6),
        el("h3", { text: "მახასიათებლები" }),
        specsBox),
      err,
      el("div", { class: "foot-acts" },
        el("div", null,
          el("button", { class: "btn btn--main", text: "შენახვა", onclick: save }), " ",
          el("button", { class: "btn btn--ghost", text: "გაუქმება", onclick: back })),
        isNew ? null : el("button", { class: "btn btn--bad", text: "წაშლა", onclick: del })),
      el("p", { class: "muted small", text: "\"შენახვა\" ცვლილებას აქ ინახავს. საიტზე გამოჩნდება, როცა ზემოთ \"გამოაქვეყნე\"-ს დააჭერ." }));
  }

  /* --- რჩევები -------------------------------------------------------------------------- */
  var SITE_TIPS = { ka: "/rchevebi/", en: "/en/tips/" };
  function tipNote(label, slug) { S.tipsChanged = true; note(label, "tip:" + slug); }
  function tipsList() {
    var body = el("tbody");
    S.tips.forEach(function (t, i) {
      body.appendChild(el("tr", { class: (S.touched["tip:" + t.slug] ? "changed" : "") + (t.off ? " off" : "") },
        el("td", { class: "thumb" }, el("div", { class: "noimg tipno", text: (i < 9 ? "0" : "") + (i + 1) })),
        el("td", { class: "name" }, el("b", { text: t.ka.title }), el("small", { text: (t.off ? "გათიშულია · " : "") + t.ka.desc })),
        el("td", { class: "acts" },
          onOff(!t.off, function (on) { if (on) delete t.off; else t.off = true; S.tipsChanged = true; }, function () { return t.ka.title; }, "tip:" + t.slug), " ",
          el("button", { class: "icon-btn", title: "ზემოთ", text: "▲", disabled: i === 0, onclick: function () { move(i, i - 1); } }), " ",
          el("button", { class: "icon-btn", title: "ქვემოთ", text: "▼", disabled: i === S.tips.length - 1, onclick: function () { move(i, i + 1); } }), " ",
          el("button", { class: "btn btn--sm", text: "რედაქტირება", onclick: function () { openTip(t); } }))));
    });
    function move(a, b) { var x = S.tips[a]; S.tips[a] = S.tips[b]; S.tips[b] = x; tipNote("რჩევების რიგი", x.slug); render(); }
    if (!S.tips.length) body.appendChild(el("tr", null, el("td", { colspan: "3", class: "muted", text: "რჩევები ჯერ არ არის." })));
    return el("section", { class: "panel" },
      el("div", { class: "bar" },
        el("p", { class: "muted small grow", text: "პირველი სამი რჩევა მთავარ გვერდზეც ჩანს. ▲▼ ცვლის რიგს." }),
        el("button", { class: "btn btn--main", text: "+ ახალი რჩევა", onclick: function () {
          var t = { slug: "", ka: { title: "", desc: "" }, en: { title: "", desc: "" } };
          open(function () { return tipForm(t, { ka: "", en: "" }, true); });
        } })),
      el("table", { class: "list" }, body));
  }
  async function openTip(t) {
    say("იტვირთება…", "info");
    try { var b = await tipBody(t.slug); say(""); open(function () { return tipForm(t, b, false); }); }
    catch (e) { say("რჩევა ვერ ჩაიტვირთა: " + e.message, "bad"); }
  }
  function tipForm(orig, bodies, isNew) {
    var t = clone(orig), err = el("p", { class: "err" });
    var idTouched = !isNew;
    var slugIn = el("input", { type: "text", value: t.slug, placeholder: "მაგ. winter-riding", oninput: function () { t.slug = this.value.trim(); idTouched = true; } });
    var titleBox = el("div", { class: "grid2" },
      field("სათაური (ქართ.)", textIn(t.ka, "title")),
      field("სათაური (ინგლ.)", textIn(t.en, "title"), "ცარიელი = ინგლისურ გვერდზე ქართული ჩანს"));
    titleBox.addEventListener("input", function () {
      if (!idTouched && isNew) { t.slug = slug(t.en.title || t.ka.title); slugIn.value = t.slug; }
    });
    var edKa = richEditor(bodies.ka || ""), edEn = richEditor(bodies.en || "");
    function save() {
      t.slug = slug(t.slug);
      ["ka", "en"].forEach(function (l) { t[l].title = (t[l].title || "").trim(); t[l].desc = (t[l].desc || "").trim(); });
      var bka = edKa.html(), ben = edEn.html(), e = [];
      if (!t.ka.title) e.push("ჩაწერე სათაური.");
      if (!t.ka.desc) e.push("ჩაწერე მოკლე აღწერა (ჩანს ბარათზე და Google-ში).");
      if (!bka.replace(/<[^>]*>/g, "").trim()) e.push("ჩაწერე რჩევის ტექსტი.");
      if (!t.slug) e.push("ჩაწერე ბმულის id (ლათინური ასოები, ციფრები, \"-\").");
      if (isNew && S.tips.some(function (x) { return x.slug === t.slug; })) e.push("ასეთი id უკვე არსებობს: " + t.slug);
      if (e.length) { err.textContent = e.join(" "); return; }
      if (isNew) { S.tips.push(t); delete S.tipRemoved[t.slug]; }
      else S.tips[S.tips.indexOf(orig)] = t;
      S.tipBodies[t.slug] = { ka: bka, en: ben };
      S.tipDirty[t.slug] = true;
      tipNote((isNew ? "დაემატა რჩევა " : "შეიცვალა რჩევა ") + t.ka.title, t.slug);
      back();
    }
    function del() {
      if (!confirm("წავშალო რჩევა \"" + orig.ka.title + "\"?")) return;
      S.tips.splice(S.tips.indexOf(orig), 1);
      S.tipRemoved[orig.slug] = true; delete S.tipDirty[orig.slug];
      tipNote("წაიშალა რჩევა " + orig.ka.title, orig.slug);
      back();
    }
    return el("div", null,
      el("section", { class: "panel" },
        el("h2", { text: isNew ? "ახალი რჩევა" : orig.ka.title }),
        isNew ? null : el("p", { class: "small" }, el("a", { href: SITE_TIPS.ka + orig.slug + "/", target: "_blank", rel: "noopener", text: "საიტზე ნახვა ↗" })),
        titleBox,
        el("div", { class: "grid2" },
          field("მოკლე აღწერა (ქართ.)", areaIn(t.ka, "desc", 2), "ჩანს რჩევის ბარათზე, სათაურის ქვეშ და Google-ის შედეგში"),
          field("მოკლე აღწერა (ინგლ.)", areaIn(t.en, "desc", 2), "ცარიელი = ინგლისურ გვერდზე ქართული ჩანს")),
        field("ბმულის id", isNew ? slugIn : el("input", { type: "text", value: t.slug, disabled: true }),
          isNew ? "საიტზე: /rchevebi/<id>/. შემდეგ აღარ იცვლება." : "id აღარ იცვლება (საიტის ბმული).")),
      el("section", { class: "panel" }, el("h2", { text: "ტექსტი (ქართული)" }), edKa.node),
      el("section", { class: "panel" }, el("h2", { text: "ტექსტი (ინგლისური)" }),
        el("p", { class: "muted small", text: "ცარიელი = ინგლისურ გვერდზე ქართული ტექსტი ჩანს." }), edEn.node),
      err,
      el("div", { class: "foot-acts" },
        el("div", null,
          el("button", { class: "btn btn--main", text: "შენახვა", onclick: save }), " ",
          el("button", { class: "btn btn--ghost", text: "გაუქმება", onclick: back })),
        isNew ? null : el("button", { class: "btn btn--bad", text: "წაშლა", onclick: del })),
      el("p", { class: "muted small", text: "\"შენახვა\" ცვლილებას აქ ინახავს. საიტზე გამოჩნდება, როცა ზემოთ \"გამოაქვეყნე\"-ს დააჭერ." }));
  }

  /* ტექსტის რედაქტორი: სათაური, ქვესათაური, მუქი, სიები, ბმული, შენიშვნის ბლოკი.
     "HTML" ღილაკით პირდაპირ კოდის რედაქტირებაც შეიძლება. */
  function richEditor(html) {
    var htmlMode = false;
    var ed = el("div", { class: "rte", contenteditable: "true", spellcheck: "true" });
    ed.innerHTML = html;
    var src = el("textarea", { class: "rte-src", hidden: true, rows: 18 });
    function cmd(c, v) { ed.focus(); try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {} document.execCommand(c, false, v == null ? null : v); }
    function block() {
      var s = window.getSelection(); if (!s.rangeCount) return null;
      var n = s.getRangeAt(0).startContainer;
      while (n && n !== ed && !(n.nodeType === 1 && /^(P|H2|H3|UL|OL|DIV)$/.test(n.tagName))) n = n.parentNode;
      return n && n !== ed ? n : null;
    }
    function noteBox() {
      var b = block(); if (!b) return;
      var box = b.closest && b.closest(".note-box");
      if (box && ed.contains(box)) { while (box.firstChild) box.parentNode.insertBefore(box.firstChild, box); box.remove(); return; }
      if (b.tagName === "LI") b = b.parentNode;
      var w = el("div", { class: "note-box" }); b.parentNode.insertBefore(w, b); w.appendChild(b);
    }
    function link() {
      var u = prompt("ბმული: სრული მისამართი (https://...) ან საიტის გვერდი (მაგ. /monoborblebi/ ან /rchevebi/first-steps/)", "https://");
      if (u && u !== "https://") cmd("createLink", u.trim());
    }
    var B = function (label, title, fn) {
      return el("button", { type: "button", class: "btn btn--sm", title: title, text: label,
        onmousedown: function (e) { e.preventDefault(); }, onclick: function () { if (!htmlMode) fn(); } });
    };
    var modeBtn = el("button", { type: "button", class: "btn btn--sm btn--ghost", text: "HTML", title: "კოდის ჩვენება / დამალვა", onclick: function () {
      htmlMode = !htmlMode;
      if (htmlMode) { src.value = cleanHtml(ed); } else { ed.innerHTML = src.value; }
      src.hidden = !htmlMode; ed.hidden = htmlMode; modeBtn.textContent = htmlMode ? "ვიზუალური" : "HTML";
    } });
    var bar = el("div", { class: "rte-bar" },
      B("სათაური", "დიდი სათაური", function () { cmd("formatBlock", "<h2>"); }),
      B("ქვესათაური", "პატარა სათაური", function () { cmd("formatBlock", "<h3>"); }),
      B("ტექსტი", "ჩვეულებრივი აბზაცი", function () { cmd("formatBlock", "<p>"); }),
      B("B", "მუქი", function () { cmd("bold"); }),
      B("• სია", "პუნქტებიანი სია", function () { cmd("insertUnorderedList"); }),
      B("1. სია", "დანომრილი სია", function () { cmd("insertOrderedList"); }),
      B("ბმული", "მონიშნული ტექსტი ბმულად", link),
      B("ბმულის მოხსნა", "", function () { cmd("unlink"); }),
      B("შენიშვნა", "აბზაცი ფერად ჩარჩოში (ან ჩარჩოს მოხსნა)", noteBox),
      B("↶", "უკან დაბრუნება", function () { cmd("undo"); }),
      modeBtn);
    return {
      node: el("div", { class: "rte-wrap" }, bar, ed, src),
      html: function () {
        if (htmlMode) { var t = el("div"); t.innerHTML = src.value; return cleanHtml(t); }
        return cleanHtml(ed);
      }
    };
  }
  /* რედაქტორის HTML-ის გასუფთავება: მხოლოდ საიტის სტილის ტეგები, ზედმეტი ატრიბუტების გარეშე
     (Word-იდან ან ვებგვერდიდან ჩასმული ტექსტიც სუფთად ინახება) */
  var KEEP = { H2: 1, H3: 1, P: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, EM: 1, A: 1, BR: 1, DIV: 1, SPAN: 1 };
  var RENAME = { B: "STRONG", I: "EM", H1: "H2", H4: "H3", H5: "H3", H6: "H3" };
  var BLOCK = /^(H2|H3|P|UL|OL|LI|DIV)$/;
  function cleanHtml(root) {
    function walk(src, dst) {
      Array.prototype.forEach.call(src.childNodes, function (n) {
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        var tag = RENAME[n.tagName] || n.tagName;
        if (/^(SCRIPT|STYLE|META|LINK|TITLE|IFRAME|OBJECT)$/.test(tag)) return;
        /* მხოლოდ საიტის კლასები (შენიშვნის ბლოკი, "fit" ცხრილი...); Word-ის და სხვ. კლასები იშლება */
        var cls = (n.getAttribute("class") || "").split(/\s+/).filter(function (c) { return /^(note-box|hl-|fit|tbl$|lead$)/.test(c); }).join(" ");
        /* უბრალო span მხოლოდ საიტის სტრუქტურულ ბლოკში რჩება (მაგ. .fit__goal span), სხვაგან ზედმეტია */
        var spanOk = tag === "SPAN" && !cls && !n.getAttribute("style") && n.parentElement && n.parentElement.closest("div[class]") && root.contains(n.parentElement.closest("div[class]"));
        if (!KEEP[tag] || (tag === "SPAN" && !cls && !spanOk) || (tag === "DIV" && !cls && n.querySelector("p,h2,h3,ul,ol,div"))) { walk(n, dst); return; }
        if (tag === "DIV" && !cls) tag = "P"; /* რედაქტორის ხაზი -> აბზაცი */
        var out = document.createElement(tag);
        if (cls && /^(DIV|SPAN|STRONG|P|A)$/.test(tag)) out.setAttribute("class", cls);
        if (tag === "A") {
          /* ყველა ბმული, გარდა სახიფათოსი (javascript:, data: და მისთ.) */
          var h = (n.getAttribute("href") || "").trim();
          if (h && !/^[a-z][a-z0-9+.-]*:/i.test(h) || /^(https?:|mailto:|tel:)/i.test(h)) out.setAttribute("href", h);
          if (/^https?:/i.test(h) && h.indexOf("zipi.ge") < 0) { out.setAttribute("target", "_blank"); out.setAttribute("rel", "noopener"); }
        }
        walk(n, out);
        if (tag === "P" && !out.textContent.trim() && !out.querySelector("a")) return; /* ცარიელი ხაზი */
        dst.appendChild(out);
      });
    }
    var tmp = document.createElement("div");
    walk(root, tmp);
    /* ბლოკებს შორის ხაზის გადატანა, რომ ფაილი იკითხებოდეს */
    return tmp.innerHTML.replace(/\s*(<\/(?:h2|h3|p|ul|ol|div)>)\s*/g, "$1\n").replace(/\s*(<(?:ul|ol)[^>]*>)\s*/g, "$1\n")
      .replace(/\s*(<li>)/g, "\n  $1").replace(/(<\/li>)\s*/g, "$1").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  /* --- კატეგორიები -------------------------------------------------------------------- */
  function usedBy(path) {
    return S.cat.extras.filter(function (x) { return x.cat === path || String(x.cat).indexOf(path + "/") === 0; }).length;
  }
  function catsView() {
    function nodeList(nodes, pre, top) {
      return el("ul", { class: "tree" }, nodes.map(function (n, i) {
        var path = pre.concat(n.id).join("/");
        n.name = n.name && typeof n.name === "object" ? n.name : { ka: n.name || "", en: "" };
        var row = el("div", { class: "node" + (n.hidden ? " off" : "") },
          el("code", { text: path }),
          el("input", { type: "text", value: n.name.ka || "", placeholder: "სახელი (ქართ.)", onchange: function () { n.name.ka = this.value.trim(); note("კატეგორია: " + path); } }),
          el("input", { type: "text", value: n.name.en || "", placeholder: "Name (English)", onchange: function () { n.name.en = this.value.trim(); note("კატეგორია: " + path); } }),
          el("span", null,
            onOff(!n.hidden, setHidden(n), function () { return "კატეგორია " + path; }, null), " ",
            el("button", { class: "btn btn--sm", text: "+ ქვე", title: "ქვეკატეგორიის დამატება", onclick: function () { addChild(n, path); } }), " ",
            top ? null : el("button", { class: "icon-btn", title: "წაშლა", text: "✕", onclick: function () {
              var u = usedBy(path);
              if (u) { alert("ამ კატეგორიაში " + u + " პროდუქტია. ჯერ ისინი გადაიტანე ან წაშალე."); return; }
              if (!confirm("წავშალო კატეგორია \"" + loc(n.name) + "\"?")) return;
              nodes.splice(i, 1); note("წაიშალა კატეგორია " + path); render();
            } })));
        return el("li", null, row, n.children && n.children.length ? nodeList(n.children, pre.concat(n.id), false) : null);
      }));
    }
    function addChild(n, path) {
      var ka = prompt("ახალი ქვეკატეგორიის სახელი (ქართულად):");
      if (!ka || !ka.trim()) return;
      var en = prompt("სახელი ინგლისურად (ინგლისური გვერდისთვის):", "") || "";
      var id = slug(prompt("id (ლათინური ასოები, ციფრები, \"-\"), მაგ. mirrors:", slug(en)) || "");
      if (!id) { alert("id აუცილებელია."); return; }
      n.children = n.children || [];
      if (n.children.some(function (c) { return c.id === id; })) { alert("ასეთი id აქ უკვე არის."); return; }
      var node = { id: id, name: { ka: ka.trim() } };
      if (en.trim()) node.name.en = en.trim();
      n.children.push(node);
      note("დაემატა კატეგორია " + path + "/" + id);
      render();
    }
    return el("section", { class: "panel" },
      el("h2", { text: "კატეგორიები" }),
      el("p", { class: "muted small", text: "მთავარი განყოფილებები (ნაწილები, აქსესუარები, დამცავები, 3D ბეჭდვა) მუდმივია. მათში შეგიძლია ქვეკატეგორიების დამატება, გადარქმევა და წაშლა (წაშლა მხოლოდ ცარიელის). გადამრთველი გათიშავს კატეგორიას საიტზე მის ქვეკატეგორიებთან და პროდუქტებთან ერთად; მონაცემები რჩება და ჩართვისთანავე ისევ გამოჩნდება." }),
      nodeList(S.cat.categories, [], true));
  }

  /* --- ბრენდები ------------------------------------------------------------------------ */
  function brandsView() {
    return el("div", null, S.cat.brands.map(function (b) {
      var d = clone(b);
      return el("section", { class: "panel" },
        el("h2", { class: "brand-h" + (b.hidden ? " off" : "") }, el("span", { text: b.name + (b.hidden ? " · გათიშულია" : "") }),
          onOff(!b.hidden, setHidden(b), function () { return "ბრენდი " + b.name; }, null)),
        el("div", { class: "grid3" }, field("სახელი", textIn(d, "name")), field("id", el("input", { type: "text", value: b.id, disabled: true }))),
        biText("მოკლე სლოგანი", d, "tagline"),
        biText("აღწერა", d, "blurb", 3),
        el("div", { class: "foot-acts" },
          el("button", { class: "btn btn--sm btn--main", text: "შენახვა", onclick: function () {
            if (!(d.name || "").trim()) { alert("სახელი აუცილებელია."); return; }
            tidyBi(d.tagline); tidyBi(d.blurb); d.name = d.name.trim();
            S.cat.brands[S.cat.brands.indexOf(b)] = d; note("ბრენდი " + d.name); render();
          } }),
          el("button", { class: "btn btn--sm btn--bad", text: "წაშლა", onclick: function () {
            var n = S.cat.wheels.filter(function (w) { return w.brand === b.id; }).length;
            if (n) { alert("ამ ბრენდს " + n + " მოდელი აქვს. ჯერ ისინი წაშალე."); return; }
            if (!confirm("წავშალო ბრენდი " + b.name + "?")) return;
            S.cat.brands.splice(S.cat.brands.indexOf(b), 1); note("წაიშალა ბრენდი " + b.name); render();
          } })));
    }), el("section", { class: "panel" },
      el("button", { class: "btn btn--main", text: "+ ახალი ბრენდი", onclick: function () {
        var name = prompt("ბრენდის სახელი (მაგ. BEGODE):");
        if (!name || !name.trim()) return;
        var id = slug(prompt("id ბმულისთვის (ლათინური ასოები), მაგ. begode:", slug(name)) || "");
        if (!id) return;
        if (S.cat.brands.some(function (b) { return b.id === id; })) { alert("ასეთი ბრენდი უკვე არის."); return; }
        S.cat.brands.push({ id: id, name: name.trim(), tagline: { ka: "" }, blurb: { ka: "" } });
        note("დაემატა ბრენდი " + name.trim()); render();
      } }),
      el("p", { class: "muted small", text: "ბრენდის გვერდი საიტზე მაშინ გამოჩნდება, როცა მას ერთი მოდელი მაინც ექნება. გადამრთველი გათიშავს ბრენდს მის ყველა მოდელთან ერთად; ჩართვისთანავე ყველა ისევ გამოჩნდება. მთავარი გვერდის ზოგ ტექსტში ბრენდები ხელითაა ჩამოწერილი; ახალი ბრენდის დამატებისას იქ შესაცვლელად მომწერე." })));
  }

  /* --- პარამეტრები ---------------------------------------------------------------------- */
  function metaView() {
    var m = clone(S.cat.meta);
    return el("section", { class: "panel" },
      el("h2", { text: "მაღაზიის პარამეტრები" }),
      el("div", { class: "grid3" },
        field("WhatsApp-ის ნომერი", textIn(m, "whatsapp"), "საერთაშორისო ფორმატში, მხოლოდ ციფრები: 995598666111"),
        field("გარანტია, თვე", numIn(m, "warrantyMonths")),
        field("სამუშაო საათები: დან", textIn(m, "hoursOpen", "12:00")),
        field("სამუშაო საათები: მდე", textIn(m, "hoursClose", "22:00")),
        field("მარაგის სტატუსი (Google)", selIn(m, "availability", [["", "არ ვუთითებთ"], ["InStock", "მარაგშია"], ["PreOrder", "წინასწარი შეკვეთა"], ["BackOrder", "შეკვეთით"]]))),
      el("button", { class: "btn btn--main", text: "შენახვა", onclick: function () {
        m.whatsapp = String(m.whatsapp || "").replace(/\D/g, "");
        if (!/^\d{9,15}$/.test(m.whatsapp)) { alert("WhatsApp-ის ნომერი: 9-15 ციფრი."); return; }
        if (!(m.warrantyMonths > 0)) { alert("გარანტია: რიცხვი."); return; }
        if (!/^\d{1,2}:\d{2}$/.test(m.hoursOpen || "") || !/^\d{1,2}:\d{2}$/.test(m.hoursClose || "")) { alert("საათები ასე: 12:00"); return; }
        S.cat.meta = m; note("პარამეტრები"); render();
      } }));
  }

  /* --- გამოქვეყნება ----------------------------------------------------------------------- */
  function problems() {
    var e = [];
    S.cat.wheels.forEach(function (w) { if (!photosOf(w.id).length) e.push(brandName(w.brand) + " " + w.model + ": ფოტო არ აქვს."); });
    var seen = {};
    allIds().forEach(function (id) { if (seen[id]) e.push("ერთნაირი id: " + id); seen[id] = true; });
    var paths = {}; catPaths().forEach(function (p) { paths[p[0]] = true; });
    S.cat.extras.forEach(function (x) { if (!paths[x.cat]) e.push(loc(x.name) + ": განყოფილება აღარ არსებობს."); });
    S.cat.wheels.forEach(function (w) { if (!S.cat.brands.some(function (b) { return b.id === w.brand; })) e.push(w.model + ": ბრენდი აღარ არსებობს."); });
    return e;
  }
  async function publish() {
    var e = problems();
    if (e.length) { alert("ჯერ გაასწორე:\n\n" + e.join("\n")); return; }
    var btn = $("#publishBtn");
    btn.disabled = true;
    say("იგზავნება…", "info");
    try {
      var ref = await api("GET", "/git/ref/heads/" + BRANCH);
      var head = ref.object.sha;
      var commit = await api("GET", "/git/commits/" + head);
      if (head !== S.head) {
        /* GitHub-ზე სხვა ცვლილება მოხდა (მაგ. Claude-მა შეცვალა). თუ ჩვენს ფაილებს არ ეხება, ვაგრძელებთ. */
        var t = await api("GET", "/git/trees/" + commit.tree.sha + "?recursive=1");
        var shaOf = function (p) { return (t.tree.filter(function (x) { return x.path === p; })[0] || {}).sha || null; };
        if ((S.catChanged && shaOf(CAT_PATH) !== S.catSha) || (S.tipsChanged && shaOf(TIPS_TSV) !== S.tipsSha))
          throw new Error("საიტის ფაილები ამასობაში სხვაგან შეიცვალა. დაიმახსოვრე შენი ცვლილებები, გადატვირთე გვერდი და ხელახლა შეიტანე.");
      }
      var entries = {};
      var put = function (p, sha) { entries[p] = { path: p, mode: "100644", type: "blob", sha: sha }; };
      if (S.catChanged) {
        S.cat.meta.updated = today();
        put(CAT_PATH, (await api("POST", "/git/blobs", { content: serialize(), encoding: "utf-8" })).sha);
      }
      if (S.tipsChanged) {
        put(TIPS_TSV, (await api("POST", "/git/blobs", { content: tipsTsv(), encoding: "utf-8" })).sha);
        Object.keys(S.tipRemoved).forEach(function (sl) {
          ["ka", "en"].forEach(function (l) { var p = TIPS_DIR + sl + "." + l + ".html"; if (S.tipFiles[p]) put(p, null); });
        });
        var dirtySlugs = Object.keys(S.tipDirty);
        for (var d = 0; d < dirtySlugs.length; d++) {
          var sl = dirtySlugs[d], b = S.tipBodies[sl];
          put(TIPS_DIR + sl + ".ka.html", (await api("POST", "/git/blobs", { content: b.ka, encoding: "utf-8" })).sha);
          put(TIPS_DIR + sl + ".en.html", (await api("POST", "/git/blobs", { content: b.en, encoding: "utf-8" })).sha);
        }
      }
      var drop = function (id) {
        (S.photos[id] || []).forEach(function (p) { var path = PHOTO_DIR + id + "/" + p.name; entries[path] = { path: path, mode: "100644", type: "blob", sha: null }; });
      };
      Object.keys(S.removed).forEach(function (id) { if (!S.edits[id]) drop(id); });
      var ids = Object.keys(S.edits), up = 0, total = 0;
      ids.forEach(function (id) { total += S.edits[id].filter(function (p) { return p.data; }).length; });
      for (var k = 0; k < ids.length; k++) {
        var id = ids[k];
        drop(id);
        var list = S.edits[id];
        for (var i = 0; i < list.length; i++) {
          var p = list[i], ext = p.ext || (p.name.match(/\.([^.]+)$/) || [, "jpg"])[1].toLowerCase();
          var path = PHOTO_DIR + id + "/" + (i + 1) + "." + ext, sha = p.sha;
          if (!sha) {
            say("ფოტოები იტვირთება… " + (++up) + " / " + total, "info");
            sha = (await api("POST", "/git/blobs", { content: p.data, encoding: "base64" })).sha;
          }
          entries[path] = { path: path, mode: "100644", type: "blob", sha: sha };
        }
      }
      var tree = await api("POST", "/git/trees", { base_tree: commit.tree.sha, tree: Object.keys(entries).map(function (k) { return entries[k]; }) });
      var msg = "ადმინ პანელი: " + S.changes.slice(0, 8).join("; ") + (S.changes.length > 8 ? "; და სხვა (" + S.changes.length + ")" : "");
      var nc = await api("POST", "/git/commits", { message: msg, tree: tree.sha, parents: [head] });
      await api("PATCH", "/git/refs/heads/" + BRANCH, { sha: nc.sha });
      var touched = S.touched;
      if (MOCK) { S.changes = []; S.catChanged = S.tipsChanged = false; updateTop(); say("ტესტი: გამოქვეყნება ჩაიწერა (window.__mockPublish). საიტი არ შეცვლილა.", "ok"); return; }
      await load();
      S.touched = touched;
      S.view = null;
      render();
      watch(nc.sha);
    } catch (err) {
      say("ვერ გამოქვეყნდა: " + err.message + (err.status === 401 || err.status === 403 ? " (შეამოწმე token-ის უფლებები: Contents: Read and write)" : ""), "bad");
      updateTop();
    }
  }
  /* საიტის აწყობის მდგომარეობა GitHub Actions-ში (საჯარო მონაცემი, token არ სჭირდება) */
  async function watch(sha) {
    say("✓ გაიგზავნა. საიტი ახლდება (ჩვეულებრივ 1-2 წუთი)…", "info");
    for (var i = 0; i < 40; i++) {
      await new Promise(function (r) { setTimeout(r, 10000); });
      try {
        var r = await fetch(API + "/actions/runs?per_page=5&head_sha=" + sha, { cache: "no-store" });
        var j = await r.json(), run = (j.workflow_runs || [])[0];
        if (run && run.status === "completed") {
          if (run.conclusion === "success") say("✓ საიტზე გამოჩნდა. თუ ძველი ჩანს, საიტზე დააჭირე Ctrl+F5.", "ok");
          else say("✗ საიტი ვერ აეწყო, ამიტომ ძველი ვერსია დარჩა. მომწერე და გავასწორებ.", "bad");
          return;
        }
      } catch (e) {}
    }
    say("საიტის განახლებას ჩვეულებრივზე მეტი დრო სჭირდება. რამდენიმე წუთში შეამოწმე zipi.ge.", "info");
  }

  /* --- შესვლა ------------------------------------------------------------------------------- */
  function loginView(msg) {
    $("#topActs").hidden = true;
    app.innerHTML = "";
    var remember = { v: true };
    var inp = el("input", { type: "password", placeholder: "github_pat_…", autocomplete: "off" });
    app.appendChild(el("section", { class: "panel login" },
      el("h2", { text: "შესვლა" }),
      msg ? el("p", { class: "err", text: msg }) : null,
      el("p", { text: "ადმინ პანელი ცვლილებებს პირდაპირ GitHub-ზე ინახავს, საიდანაც საიტი თავად ახლდება. შესასვლელად ერთხელ შექმენი GitHub-ის გასაღები (token):" }),
      el("ol", null,
        el("li", null, "გახსენი ", el("a", { href: "https://github.com/settings/personal-access-tokens/new", target: "_blank", rel: "noopener", text: "github.com → Fine-grained token" }), " (GitHub-ში შესული უნდა იყო)."),
        el("li", null, "Token name: ", el("b", { text: "zipi-admin" }), "; Expiration: სასურველი ვადა (მაგ. 1 წელი)."),
        el("li", null, "Repository access: ", el("b", { text: "Only select repositories" }), " → ", el("b", { text: OWNER + "/" + REPO }), "."),
        el("li", null, "Permissions → Repository permissions → ", el("b", { text: "Contents: Read and write" }), "."),
        el("li", null, el("b", { text: "Generate token" }), ", დააკოპირე და ჩასვი აქ:")),
      field("GitHub token", inp),
      el("label", { class: "check" }, el("input", { type: "checkbox", checked: true, onchange: function () { remember.v = this.checked; } }), "დაიმახსოვრე ამ მოწყობილობაზე"),
      el("p", null, el("button", { class: "btn btn--main", text: "შესვლა", onclick: function () { go(inp.value.trim(), remember.v); } })),
      el("p", { class: "muted small", text: "token ინახება მხოლოდ ამ ბრაუზერში და იგზავნება მხოლოდ GitHub-ზე. ვინც მას არ ფლობს, ამ გვერდიდან ვერაფერს შეცვლის. ტელეფონის ან კომპიუტერის დაკარგვისას token GitHub-ზე წაშალე." })));
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(inp.value.trim(), remember.v); });
    inp.focus();
  }
  async function go(t, remember) {
    if (!t && !MOCK) return;
    token = t;
    try {
      await load();
      if (!MOCK) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
      render();
    } catch (e) {
      token = null;
      /* ცუდი token ვივიწყებთ; ინტერნეტის შეცდომისას ვინახავთ, რომ მერე ისევ ვცადოთ */
      if (e.status === 401 || e.status === 403 || e.status === 404) { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); }
      say("");
      loginView(e.status === 401 ? "token არასწორია ან ვადა გაუვიდა." : e.status === 404 || e.status === 403 ? "ამ token-ს რეპოზე წვდომა არ აქვს (Repository access: " + OWNER + "/" + REPO + ")." : "შეცდომა: " + e.message);
    }
  }

  $("#publishBtn").addEventListener("click", publish);
  $("#logoutBtn").addEventListener("click", function () {
    if (dirty() && !confirm("გამოუქვეყნებელი ცვლილებები დაიკარგება. გავიდე?")) return;
    localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY);
    S.changes = []; S.cat = null; token = null; S.view = null;
    loginView();
  });

  var saved = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  if (MOCK) go("", false);
  else if (saved) go(saved, !!localStorage.getItem(TOKEN_KEY));
  else loginView();
})();
