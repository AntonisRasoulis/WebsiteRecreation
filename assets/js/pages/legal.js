/*
 * Legal Center: 18 documents in one page. The list on the left (a dropdown on
 * phones) picks one; ?tab=privacy in the address opens that one directly, like
 * the real site's links (Privacy Policy, Terms, Cookie Policy...).
 */
NH.pages = NH.pages || {};
NH.pages.legal = function () {
  var ON = "bg-primary text-primary-foreground font-medium";
  var OFF = "text-muted-foreground hover:bg-muted hover:text-foreground";
  var docs = Array.prototype.slice.call(document.querySelectorAll("[data-legal-tab]"));
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-legal-tab-button]"));
  var picker = document.querySelector("[data-legal-picker]");
  var ids = docs.map(function (d) {
    return d.getAttribute("data-legal-tab");
  });

  function swap(el, from, to) {
    from.split(" ").forEach(function (c) { el.classList.remove(c); });
    to.split(" ").forEach(function (c) { el.classList.add(c); });
  }

  function show(id, updateAddress) {
    if (ids.indexOf(id) < 0) id = "terms";
    var label = "";
    docs.forEach(function (d) {
      var on = d.getAttribute("data-legal-tab") === id;
      d.hidden = !on;
      if (on) document.title = d.getAttribute("data-title");
    });
    buttons.forEach(function (b) {
      var on = b.getAttribute("data-legal-tab-button") === id;
      if (on) {
        swap(b, OFF, ON);
        label = b.textContent.trim();
      } else swap(b, ON, OFF);
    });
    if (picker) picker.querySelector("span").textContent = label;
    if (updateAddress) {
      try {
        history.replaceState(null, "", "?tab=" + id);
      } catch (e) {}
    }
    // A link like ?tab=privacy#do-not-sell jumps to that part of the document.
    if (location.hash && !updateAddress) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      show(b.getAttribute("data-legal-tab-button"), true);
      window.scrollTo(0, 0);
    });
  });
  if (picker) {
    picker.addEventListener("click", function () {
      var current = (docs.filter(function (d) { return !d.hidden; })[0] || docs[0]).getAttribute("data-legal-tab");
      var options = buttons.map(function (b) {
        return { value: b.getAttribute("data-legal-tab-button"), label: b.textContent.trim() };
      });
      NH.openSelect(picker, options, current, function (value) {
        show(value, true);
        window.scrollTo(0, 0);
      });
    });
  }
  show(NH.params.get("tab") || "terms", false);
};
