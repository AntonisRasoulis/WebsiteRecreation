/*
 * Homepage: the "How NeighbrHub Works" slides. The pills ("Need Help?",
 * "Want to Earn?", ...), the arrows and the dots all pick a slide, and it moves
 * on by itself every 6 seconds until the visitor uses it (like the real site).
 */
NH.pages = NH.pages || {};
NH.pages.home = function () {
  var box = document.querySelector("[data-hiw]");
  if (!box) return;
  var all = function (sel) {
    return Array.prototype.slice.call(box.querySelectorAll(sel));
  };
  NH.carousel({
    track: box.querySelector("[data-hiw-track]"),
    prev: box.querySelector("[data-hiw-prev]"),
    next: box.querySelector("[data-hiw-next]"),
    dots: all("[data-hiw-dot]"),
    dotOn: "w-8 bg-primary",
    dotOff: "w-2 bg-muted-foreground/30",
    tabs: all("[data-hiw-tab]"),
    tabOn: "bg-primary text-primary-foreground shadow-lg scale-105",
    tabOff: "bg-muted text-muted-foreground hover:bg-muted/80",
    delay: 6000,
  });
};
