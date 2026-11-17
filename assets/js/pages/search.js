/*
 * Search Jobs: the search box, the filters (category, price, minimum age, hide
 * hazardous), sorting, the grid / list switch and each job's Details dialog,
 * all working on the jobs in the page (a snapshot of the real listings).
 * ?category=lawn-care in the address picks a category, like the links on the
 * homepage.
 */
NH.pages = NH.pages || {};
NH.pages.search = function () {
  var main = document.querySelector("main");
  var $ = function (sel, el) { return (el || main).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || main).querySelectorAll(sel)); };
  function swap(el, from, to) {
    from.split(" ").forEach(function (c) { if (c) el.classList.remove(c); });
    to.split(" ").forEach(function (c) { if (c) el.classList.add(c); });
  }
  function fromTemplate(sel) {
    var t = $(sel);
    return t ? t.content.cloneNode(true).firstElementChild : null;
  }
  var CATEGORIES = JSON.parse($("[data-categories]").textContent); // [[id, name], ...]
  function categoryName(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i][0] === id) return CATEGORIES[i][1];
    return id;
  }

  var grid = $("[data-results-grid]");
  var results = grid.parentElement;
  var table = fromTemplate("[data-results-table]");
  var empty = fromTemplate("[data-results-empty]");
  table.hidden = true;
  empty.hidden = true;
  grid.after(table, empty);

  var jobs = $$("[data-job]", grid).map(function (el, i) {
    return {
      i: i,
      el: el,
      row: $('tr[data-job="' + i + '"]', table),
      category: el.getAttribute("data-category"),
      hazard: !!el.getAttribute("data-hazard"),
      age: el.getAttribute("data-age"),
      price: el.getAttribute("data-price") ? parseFloat(el.getAttribute("data-price")) : null,
      jobDate: el.getAttribute("data-jobdate"),
      location: el.getAttribute("data-location").toLowerCase(),
      poster: el.getAttribute("data-poster").toLowerCase(),
      text: el.textContent.toLowerCase(),
    };
  });

  var state = { q: "", cats: [], price: "all", age: "all", hideHazard: false, sort: "date", dir: "desc", view: "grid" };
  var fromUrl = NH.params.get("category");
  if (fromUrl) state.cats = [fromUrl];

  // ------------------------------------------------------------ filtering
  function matches(j) {
    if (state.q && j.text.indexOf(state.q.toLowerCase()) < 0) return false;
    if (state.cats.length && state.cats.indexOf(j.category) < 0) return false;
    if (state.hideHazard && j.hazard) return false;
    if (state.age === "none" && j.age) return false;
    if (state.age !== "all" && state.age !== "none" && j.age !== state.age) return false;
    if (state.price !== "all") {
      if (j.price === null) return false;
      var p = j.price;
      if (state.price === "0-50" && !(p >= 0 && p <= 50)) return false;
      if (state.price === "50-100" && !(p >= 50 && p <= 100)) return false;
      if (state.price === "100-200" && !(p >= 100 && p <= 200)) return false;
      if (state.price === "200+" && !(p >= 200)) return false;
    }
    return true;
  }
  function compare(a, b) {
    var key = state.sort;
    var x, y;
    if (key === "date") { x = a.i; y = b.i; return state.dir === "desc" ? x - y : y - x; }
    if (key === "price") { x = a.price; y = b.price; }
    if (key === "location") { x = a.location; y = b.location; }
    if (key === "category") { x = a.category; y = b.category; }
    if (key === "poster") { x = a.poster; y = b.poster; }
    if (key === "jobdate") { x = a.jobDate || null; y = b.jobDate || null; }
    // Jobs without a value (no price, flexible date) always go last.
    if (x === null && y === null) return a.i - b.i;
    if (x === null) return 1;
    if (y === null) return -1;
    var c = x < y ? -1 : x > y ? 1 : a.i - b.i;
    return state.dir === "desc" ? -c : c;
  }
  var heading = $("[data-results-heading]");
  var count = $("[data-results-count]");
  function render() {
    var list = jobs.filter(matches).sort(compare);
    jobs.forEach(function (j) {
      j.el.hidden = true;
      if (j.row) j.row.hidden = true;
    });
    var tbody = $("tbody", table);
    list.forEach(function (j) {
      j.el.hidden = false;
      grid.appendChild(j.el);
      if (j.row) {
        j.row.hidden = false;
        tbody.appendChild(j.row);
      }
    });
    var none = list.length === 0;
    grid.hidden = none || state.view !== "grid";
    table.hidden = none || state.view !== "list";
    empty.hidden = !none;
    if (state.q) {
      heading.textContent = "Search Results";
      count.innerHTML = '<span class="font-semibold text-foreground">' + list.length + '</span> results for "' + NH_escape(state.q) + '"';
    } else {
      heading.textContent = "Available Jobs";
      count.innerHTML = '<span class="font-semibold text-foreground">' + list.length + "</span> " + (list.length === 1 ? "job" : "jobs") + " found";
    }
  }
  function NH_escape(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  // ------------------------------------------------------------ controls
  var input = $("[data-search-input]");
  input.addEventListener("input", function () {
    state.q = input.value.trim();
    render();
  });

  var hazard = document.getElementById("hide-hazardous");
  hazard.addEventListener("change", function () {
    state.hideHazard = hazard.getAttribute("aria-checked") === "true";
    render();
  });

  function setSelectLabel(btn, text) {
    btn.querySelector("span").textContent = text;
  }
  var PRICES = [["all", "All Prices"], ["0-50", "$0 - $50"], ["50-100", "$50 - $100"], ["100-200", "$100 - $200"], ["200+", "$200+"]];
  var AGES = [["all", "All Jobs"], ["none", "No age restriction"], ["14", "14+ years old"], ["16", "16+ years old"], ["18", "18+ years old (Adults only)"], ["21", "21+ years old"]];
  var SORTS = [["date-desc", "Most Recent"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"], ["location-asc", "Location"], ["category-asc", "Category"], ["poster-asc", "Job Poster"], ["jobdate-asc", "By Job Date"]];
  function opts(list) {
    return list.map(function (o) { return { value: o[0], label: o[1] }; });
  }
  var priceBtn = $("[data-filter-price]");
  priceBtn.addEventListener("click", function () {
    NH.openSelect(priceBtn, opts(PRICES), state.price, function (v, label) {
      state.price = v;
      setSelectLabel(priceBtn, label);
      render();
    });
  });
  var ageBtn = $("[data-filter-age]");
  ageBtn.addEventListener("click", function () {
    NH.openSelect(ageBtn, opts(AGES), state.age, function (v, label) {
      state.age = v;
      setSelectLabel(ageBtn, label);
      render();
    });
  });
  var sortBtn = $("[data-sort]");
  var dirBtn = $("[data-sort-dir]");
  var CHEVRON_DOWN = '<path d="m6 9 6 6 6-6"></path>';
  var CHEVRON_UP = '<path d="m18 15-6-6-6 6"></path>';
  function showDir() {
    dirBtn.title = state.dir === "desc" ? "Descending" : "Ascending";
    var svg = dirBtn.querySelector("svg");
    svg.innerHTML = state.dir === "desc" ? CHEVRON_DOWN : CHEVRON_UP;
    svg.setAttribute("class", svg.getAttribute("class").replace(/lucide-chevron-(down|up)/, state.dir === "desc" ? "lucide-chevron-down" : "lucide-chevron-up"));
  }
  sortBtn.addEventListener("click", function () {
    NH.openSelect(sortBtn, opts(SORTS), state.sort + "-" + state.dir, function (v, label) {
      var parts = v.split("-");
      state.sort = parts[0];
      state.dir = parts[1];
      setSelectLabel(sortBtn, label);
      showDir();
      render();
    });
  });
  dirBtn.addEventListener("click", function () {
    state.dir = state.dir === "desc" ? "asc" : "desc";
    showDir();
    render();
  });

  // Grid / list switch.
  var ON = "bg-primary text-primary-foreground hover:bg-primary/90";
  var OFF = "hover:bg-accent hover:text-accent-foreground";
  $$("[data-view]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.view = b.getAttribute("data-view");
      $$("[data-view]").forEach(function (o) {
        if (o === b) swap(o, OFF, ON);
        else swap(o, ON, OFF);
      });
      render();
    });
  });

  // Phones: the arrow next to "Filters" shows or hides them.
  var body = $("[data-filters-body]");
  $("[data-filters-toggle]").addEventListener("click", function () {
    var shown = !body.classList.contains("hidden");
    if (shown) body.classList.add("hidden");
    else body.classList.remove("hidden");
  });

  // ----------------------------------------------------- category picker
  var catBtn = $("[data-filter-category]");
  var catPop = null;
  function catLabel() {
    var n = state.cats.length;
    var text = n === 0 ? "All Categories" : n === 1 ? categoryName(state.cats[0]) || "1 selected" : n + " selected";
    var span = catBtn.querySelector("span");
    var node = Array.prototype.slice.call(span.childNodes).filter(function (c) { return c.nodeType === 3; }).pop();
    if (node) node.textContent = text;
  }
  function closeCats() {
    if (!catPop) return;
    catPop.wrap.remove();
    catPop = null;
    catBtn.setAttribute("data-state", "closed");
    catBtn.setAttribute("aria-expanded", "false");
  }
  function showChecks() {
    if (!catPop) return;
    $$("[data-cat]", catPop.wrap).forEach(function (row) {
      NH.setCheckbox(row.querySelector('[role="checkbox"]'), state.cats.indexOf(row.getAttribute("data-cat")) >= 0);
    });
  }
  catBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (catPop) return closeCats();
    var pop = fromTemplate("[data-category-popover]");
    pop.setAttribute("data-state", "open");
    var wrap = document.createElement("div");
    wrap.setAttribute("data-radix-popper-content-wrapper", "");
    var r = catBtn.getBoundingClientRect();
    wrap.style.cssText = "position: fixed; left: 0px; top: 0px; z-index: 50; width: " + Math.round(r.width) + "px;";
    wrap.appendChild(pop);
    document.body.appendChild(wrap);
    var h = wrap.offsetHeight;
    var below = r.bottom + 4 + h <= document.documentElement.clientHeight;
    pop.setAttribute("data-side", below ? "bottom" : "top");
    wrap.style.transform = "translate(" + Math.round(r.left) + "px, " + Math.round(below ? r.bottom + 4 : r.top - 4 - h) + "px)";
    catPop = { wrap: wrap };
    catBtn.setAttribute("data-state", "open");
    catBtn.setAttribute("aria-expanded", "true");
    showChecks();
    wrap.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var row = ev.target.closest("[data-cat]");
      if (row) {
        ev.preventDefault();
        var id = row.getAttribute("data-cat");
        var k = state.cats.indexOf(id);
        if (k >= 0) state.cats.splice(k, 1);
        else state.cats.push(id);
      } else if (ev.target.closest("[data-cat-all]")) {
        state.cats = [];
        closeCats();
      } else if (ev.target.closest("[data-cat-select-all]")) {
        state.cats = CATEGORIES.map(function (c) { return c[0]; });
      } else return;
      showChecks();
      catLabel();
      render();
    });
  });
  document.addEventListener("click", function (e) {
    if (catPop && !e.target.closest("[data-radix-popper-content-wrapper]")) closeCats();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCats();
  });
  window.addEventListener("scroll", closeCats, { passive: true });

  $("[data-filter-clear]").addEventListener("click", function () {
    state.cats = [];
    state.price = "all";
    state.age = "all";
    state.hideHazard = false;
    setSelectLabel(priceBtn, "All Prices");
    setSelectLabel(ageBtn, "All Jobs");
    NH.setCheckbox(hazard, false);
    catLabel();
    render();
  });

  // ------------------------------------------------------- job details
  function jobUrl(t) {
    var id = t.getAttribute("data-job-id");
    return id ? "https://www.neighbrhub.com/jobs/" + id : "https://www.neighbrhub.com/search";
  }
  function openDetails(i) {
    var t = $('[data-job-details="' + i + '"]');
    if (!t) return;
    var dialog = t.content.cloneNode(true).firstElementChild;
    var close = NH.openDialog(dialog);
    Array.prototype.slice.call(dialog.querySelectorAll("button")).forEach(function (b) {
      var label = b.textContent.trim();
      if (label === "Cancel") b.addEventListener("click", close);
      // Applying (and contacting the poster) needs an account: the real site
      // sends visitors to sign in.
      if (label === "Apply for Job" || label === "Contact") b.addEventListener("click", function () { location.href = NH.url("/auth?redirect=%2Fsearch"); });
      if (label === "Share") b.addEventListener("click", function (e) { e.stopPropagation(); openShare(b, jobUrl(t), dialog.querySelector("h2").textContent.trim()); });
    });
  }
  grid.addEventListener("click", function (e) {
    var card = e.target.closest("[data-job]");
    if (card) openDetails(card.getAttribute("data-job"));
  });
  table.addEventListener("click", function (e) {
    var row = e.target.closest("tr[data-job]");
    if (row) openDetails(row.getAttribute("data-job"));
  });

  // The Share menu under the Share button in a job's details.
  var shareWrap = null;
  function closeShare() {
    if (shareWrap) shareWrap.remove();
    shareWrap = null;
  }
  function openShare(btn, url, title) {
    if (shareWrap) return closeShare();
    var menu = fromTemplate("[data-share-menu]");
    if (!menu) return;
    menu.setAttribute("data-state", "open");
    shareWrap = document.createElement("div");
    shareWrap.setAttribute("data-radix-popper-content-wrapper", "");
    shareWrap.style.cssText = "position: fixed; left: 0px; top: 0px; z-index: 100; min-width: max-content;";
    shareWrap.appendChild(menu);
    document.body.appendChild(shareWrap);
    var r = btn.getBoundingClientRect();
    var x = Math.max(0, r.right - shareWrap.offsetWidth);
    shareWrap.style.transform = "translate(" + Math.round(x) + "px, " + Math.round(r.bottom + 4) + "px)";
    var text = "Check out this job on NeighbrHub: " + title;
    var links = {
      Facebook: "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url),
      Nextdoor: "https://nextdoor.com/sharekit/?source=" + encodeURIComponent(url) + "&body=" + encodeURIComponent(text),
      "X (Twitter)": "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url),
      LinkedIn: "https://www.linkedin.com/feed/?shareActive=true&text=" + encodeURIComponent(text + " " + url),
      Email: "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(text + "\n" + url),
    };
    Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]')).forEach(function (item) {
      item.addEventListener("click", function (e) {
        e.stopPropagation();
        var name = item.textContent.trim();
        closeShare();
        if (links[name]) {
          if (name === "Email") location.href = links[name];
          else window.open(links[name], "_blank", "noopener");
        } else {
          // Copy Link (and Instagram / TikTok, which have no web share page).
          try {
            navigator.clipboard.writeText(url);
          } catch (err) {}
          NH.toast({ title: "Link copied to clipboard!" });
        }
      });
    });
  }
  document.addEventListener("click", function (e) {
    if (shareWrap && !e.target.closest("[data-radix-popper-content-wrapper]")) closeShare();
  });

  // ------------------------------------------------------------ location
  // The real page asks for the visitor's location and explains how to allow it
  // if they said no.
  var alertBox = $("[data-location-alert]");
  if (alertBox && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function () {}, function () { alertBox.hidden = false; }, { timeout: 10000 });
  }
  var reload = $("[data-reload]");
  if (reload) reload.addEventListener("click", function () { location.reload(); });

  catLabel();
  showDir();
  render();
};
