/*
 * Smaller page behaviours:
 *   partners      "Visit Website" opens the partner's site in a new tab.
 *   testimonials  the filter buttons (category and role) light up when picked.
 *   interno       the explainer film plays, "Read this instead" shows what it
 *                 says, and "Notify me" shows the real "You're on the list."
 */
NH.pages = NH.pages || {};

NH.pages.partners = function () {
  Array.prototype.slice.call(document.querySelectorAll("[data-partner-site]")).forEach(function (b) {
    b.addEventListener("click", function () {
      window.open(b.getAttribute("data-partner-site"), "_blank", "noopener");
    });
  });
};

NH.pages.testimonials = function () {
  // Two rows of filters; each row has one picked button.
  var rows = [
    { labels: ["All", "Neighborhood Jobs", "Community Jobs", "Volunteering", "Skill Sharing", "Tool Rentals", "Platform"], on: "bg-primary text-primary-foreground hover:bg-primary/90", off: "border border-input bg-background hover:bg-accent hover:text-accent-foreground" },
    { labels: ["All roles", "Resident", "Provider", "Organization", "Volunteer", "Student", "Teacher"], on: "bg-secondary text-secondary-foreground hover:bg-secondary/80", off: "hover:bg-accent hover:text-accent-foreground" },
  ];
  var buttons = Array.prototype.slice.call(document.querySelectorAll("#root button"));
  rows.forEach(function (row) {
    var mine = buttons.filter(function (b) { return row.labels.indexOf(b.textContent.trim()) >= 0; });
    mine.forEach(function (b) {
      b.addEventListener("click", function () {
        mine.forEach(function (o) {
          var from = o === b ? row.off : row.on;
          var to = o === b ? row.on : row.off;
          from.split(" ").forEach(function (c) { o.classList.remove(c); });
          to.split(" ").forEach(function (c) { o.classList.add(c); });
        });
      });
    });
  });
};

NH.pages["interno-coming-soon"] = function () {
  // The film: the poster button gives way to the playing video.
  var play = document.querySelector('button[aria-label^="Play the Interno"]');
  if (play) {
    var video = play.parentElement.querySelector("video");
    play.addEventListener("click", function () {
      video.controls = true;
      play.remove();
      video.play();
    });
  }
  // "Read this instead": what the film says, in words.
  var LINES = [
    "Introducing Interno, by NeighbrHub. Internships that count.",
    "For students who want real work near their school. For schools that need one place to run the whole program. And for local employers who want to meet the next generation on their own street.",
    "Find an opening in your pathway. Apply — your school approves, your guardian says yes. Then log your hours and your supervisor signs off.",
    "At the end, you have something you can prove: verified hours and a record your school can count.",
    "Interno. Coming soon. Join the waitlist at neighbrhub.com/interno.",
  ];
  var read = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return b.textContent.trim() === "Read this instead"; })[0];
  if (read) {
    var list = null;
    read.addEventListener("click", function () {
      if (list) {
        list.remove();
        list = null;
        read.textContent = "Read this instead";
        read.setAttribute("aria-expanded", "false");
        return;
      }
      read.setAttribute("aria-expanded", "true");
      list = document.createElement("div");
      list.className = "mt-2 space-y-2 text-sm text-[color:var(--in-ink-2)]";
      list.innerHTML = LINES.map(function (l) { return "<p>" + l.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>"; }).join("");
      read.after(list);
      read.textContent = "Hide what the film says";
    });
  }
  // The waitlist form. The real one runs a robot check here; this copy skips it.
  var form = document.querySelector("form");
  if (!form) return;
  Array.prototype.slice.call(form.querySelectorAll("p")).forEach(function (p) {
    if (/robot check/i.test(p.textContent)) p.hidden = true;
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var box = form.querySelector("#interno-waitlist-consent");
    if (box && !box.checked) {
      box.setCustomValidity("Please tick this box if you want to proceed.");
      box.reportValidity();
      box.setCustomValidity("");
      return;
    }
    var heading = form.querySelector("h2, h3");
    var done = document.createElement("div");
    done.className = "space-y-2 py-6 text-center";
    done.innerHTML = '<p class="in-display text-xl font-semibold text-[color:var(--in-ink)]">You’re on the list.</p><p class="text-sm text-[color:var(--in-ink-2)]">We’ll email you as soon as Interno opens in your area.</p>';
    Array.prototype.slice.call(form.children).forEach(function (c) {
      if (c !== heading && !c.contains(heading)) c.hidden = true;
    });
    form.appendChild(done);
  });
};
