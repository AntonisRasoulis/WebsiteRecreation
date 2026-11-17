/*
 * A community event's photo gallery: click a photo to see it large, download it,
 * or ask for it to be removed (the form checks the fields like the real one and
 * shows its "Request sent" message; nothing is sent).
 */
NH.pages = NH.pages || {};
NH.pages[document.body.getAttribute("data-page")] = function () {
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var title = ($("main h1") || {}).textContent || "";
  title = title.trim();
  var credit = $$("main p").filter(function (p) { return /^Photos by/.test(p.textContent.trim()); })[0];
  var slug = location.pathname.replace(/\/index\.html$/, "").split("/").pop();

  function fromTemplate(sel) {
    return $(sel).content.cloneNode(true).firstElementChild;
  }
  function download(img) {
    var a = document.createElement("a");
    var name = img.getAttribute("src").split("/").pop();
    a.href = img.getAttribute("src");
    a.download = "neighbrhub-" + slug + "-" + name;
    // When the site is opened straight from a folder the browser won't download,
    // so open the photo in a new tab instead of leaving the page.
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function openViewer(img) {
    var dialog = fromTemplate("[data-photo-dialog]");
    var big = $("img", dialog);
    big.src = img.getAttribute("src");
    big.alt = img.alt;
    var h2 = $("h2", dialog);
    if (h2) h2.textContent = title;
    var p = $("p", dialog);
    if (p) {
      if (credit) p.replaceWith(credit.cloneNode(true));
      else p.remove();
    }
    var close = NH.openDialog(dialog);
    $$("button", dialog).forEach(function (b) {
      var t = b.textContent.trim();
      if (t === "Download") b.addEventListener("click", function () { download(img); });
      if (t === "Request removal") b.addEventListener("click", function () { close(); openRemoval(); });
    });
  }
  function openRemoval() {
    var dialog = fromTemplate("[data-removal-dialog]");
    var desc = $("p", dialog);
    if (desc) desc.textContent = "Ask us to remove this item from the " + title + " gallery. We need your contact details so we can verify the request and follow up.";
    var close = NH.openDialog(dialog);
    $$("button", dialog).forEach(function (b) {
      var t = b.textContent.trim();
      if (t === "Cancel") b.addEventListener("click", close);
      if (t === "Send request") b.addEventListener("click", function () {
        var name = $("#td-name", dialog).value.trim();
        var email = $("#td-email", dialog).value.trim();
        var phone = $("#td-phone", dialog).value.replace(/\D/g, "");
        var reason = $("#td-reason", dialog).value.trim();
        if (!name) return NH.toast({ title: "Name required", description: "Please enter your full name.", variant: "destructive" });
        if (!NH.validEmail(email)) return NH.toast({ title: "Valid email required", description: "Please enter a valid email address.", variant: "destructive" });
        if (phone.length !== 10) return NH.toast({ title: "Valid phone required", description: "Please enter a 10-digit phone number.", variant: "destructive" });
        if (!reason) return NH.toast({ title: "Reason required", description: "Please tell us why this should be removed.", variant: "destructive" });
        NH.toast({ title: "Request sent", description: "Our team will review it and email you at the address you provided." });
        close();
      });
    });
  }
  $$("main figure").forEach(function (fig) {
    var img = $("img", fig);
    if (!img) return;
    $$("button", fig).forEach(function (b) {
      var t = b.textContent.trim();
      if (t === "Download") b.addEventListener("click", function () { download(img); });
      else if (t === "Request removal") b.addEventListener("click", openRemoval);
      else if (b.contains(img)) b.addEventListener("click", function () { openViewer(img); });
    });
  });
};
