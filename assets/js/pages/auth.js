/*
 * Sign in / Sign up. The two tabs switch between the two versions of the page
 * (?tab=signup opens Sign Up). The forms check what's typed like the real ones,
 * but nothing is sent anywhere: they end with the message the real site shows.
 *   - Sign in: the real site's "wrong email or password" message (no accounts
 *     exist in this copy).
 *   - Email me a sign-in link / Account recovery: the "check your inbox" messages.
 *   - Sign up starts with "How will you use NeighbrHub?": each card opens its own
 *     form (person, volunteer only, organization), and Back returns to the cards.
 *     Each form ends with the "Account created successfully!" message.
 */
NH.pages = NH.pages || {};
NH.pages.auth = function () {
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var views = { signin: $('[data-auth-view="signin"]'), signup: $('[data-auth-view="signup"]') };

  function show(name, updateAddress) {
    views.signin.hidden = name !== "signin";
    views.signup.hidden = name !== "signup";
    if (updateAddress) {
      try {
        history.replaceState(null, "", name === "signup" ? "?tab=signup" : location.pathname.split("/").pop());
      } catch (e) {}
    }
  }
  show(NH.params.get("tab") === "signup" ? "signup" : "signin", false);
  $$("[data-auth-tab]").forEach(function (t) {
    t.addEventListener("click", function () {
      show(t.getAttribute("data-auth-tab"), true);
    });
  });

  // ------------------------------------------------------- show password
  // (one handler for the whole page, so it also works in forms added later)
  var EYE = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye h-4 w-4"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  var EYE_OFF = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-off h-4 w-4"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"></path><path d="m2 2 20 20"></path></svg>';
  document.addEventListener("click", function (e) {
    var b = e.target.closest('button[aria-label="Show password"], button[aria-label="Hide password"]');
    if (!b) return;
    var input = b.parentElement.querySelector("input");
    var showing = input.type === "password";
    input.type = showing ? "text" : "password";
    b.setAttribute("aria-label", showing ? "Hide password" : "Show password");
    b.innerHTML = showing ? EYE_OFF : EYE;
  });

  function buttonByText(root, text) {
    return $$("button", root).filter(function (b) { return b.textContent.trim() === text; })[0];
  }

  // ---------------------------------------------------------------- sign in
  var signinForm = $("form", views.signin);
  if (signinForm) {
    signinForm.addEventListener("submit", function (e) {
      e.preventDefault();
      NH.toast({ title: "Error", description: "Invalid email or password. Please check your credentials and try again.", variant: "destructive", duration: 4000 });
    });
    var magic = buttonByText(views.signin, "Email me a sign-in link");
    if (magic) {
      magic.addEventListener("click", function () {
        var email = $("#signin-email").value.trim();
        if (!email) {
          NH.toast({ title: "Enter your email first", description: "We'll send a one-tap sign-in link to that address.", variant: "destructive" });
        } else if (!NH.validEmail(email)) {
          NH.toast({ title: "Enter a valid email", description: "Please enter the email address you signed up with.", variant: "destructive" });
        } else {
          NH.toast({ title: "Check your inbox", description: "We sent a sign-in link to " + email + ". It's good for 1 hour." });
        }
      });
    }
  }

  // Forgot password? / Resend it here: the Account recovery dialog.
  function openRecovery() {
    var t = $("[data-recovery-dialog]");
    var dialog = t.content.cloneNode(true).firstElementChild;
    var close = NH.openDialog(dialog);
    var email = $("#recovery-email", dialog);
    function check() {
      if (!NH.validEmail(email.value)) {
        NH.toast({ title: "Enter a valid email", description: "Please enter the email address you signed up with.", variant: "destructive" });
        return false;
      }
      return true;
    }
    var reset = buttonByText(dialog, "Send password reset link");
    var resend = buttonByText(dialog, "Resend confirmation email");
    if (reset) reset.addEventListener("click", function () {
      if (!check()) return;
      NH.toast({ title: "Password reset link sent", description: "Check your inbox (and spam folder) for the reset link." });
      close();
    });
    if (resend) resend.addEventListener("click", function () {
      if (!check()) return;
      NH.toast({ title: "Confirmation email sent", description: "Check your inbox (and spam folder) for the confirmation link." });
      close();
    });
  }
  ["Forgot password?", "Resend it here"].forEach(function (text) {
    $$("button").forEach(function (b) {
      if (b.textContent.trim() === text) b.addEventListener("click", openRecovery);
    });
  });

  // ---------------------------------------------------------------- sign up
  // The panel first shows the three cards; picking one swaps in its form.
  var panel = $('[role="tabpanel"][data-state="active"]', views.signup);
  if (!panel) return;
  var cards = panel.innerHTML;
  // You must be 14 to join; the organization form asks for an adult (18+).
  var MIN_AGE = { person: 14, volunteer: 14, organization: 18 };
  var CREATED = {
    person: "Please check your email to confirm your account before logging in.",
    volunteer: "Please check your email to confirm your account before logging in.",
    organization: "Please check your email to confirm your account. After confirming, register your organization.",
  };

  function showCards() {
    closeCalendar();
    panel.innerHTML = cards;
    $$("[data-signup-choice]", panel).forEach(function (card) {
      card.addEventListener("click", function () {
        showForm(card.getAttribute("data-signup-choice"));
      });
    });
  }
  function showForm(kind) {
    var t = $('[data-signup-step="' + kind + '"]', views.signup);
    panel.innerHTML = "";
    panel.appendChild(t.content.cloneNode(true));
    var back = buttonByText(panel, "Back");
    if (back) back.addEventListener("click", showCards);
    setupForm($("form", panel), kind);
  }

  function setupForm(form, kind) {
    if (!form) return;
    var submit = $('button[type="submit"]', form);
    var phone = $('input[type="tel"]', form);
    var email = $('input[type="email"]', form);
    var password = $('input[type="password"]', form);
    var dobButton = $('button[id$="-dob"]', form);
    var dob = null;
    var today = new Date();
    var maxDate = new Date(today.getFullYear() - MIN_AGE[kind], today.getMonth(), today.getDate());
    // Radio groups start with the real site's preselected choice.
    $$('[role="radiogroup"]', form).forEach(function (g) {
      var on = $('[role="radio"][aria-checked="true"]', g);
      if (on) g.setAttribute("data-value", on.getAttribute("value"));
    });

    // Phone numbers are written as (630) 555-1234 while typing.
    if (phone) {
      phone.addEventListener("input", function () {
        var d = phone.value.replace(/\D/g, "").slice(0, 10);
        var out = d;
        if (d.length > 6) out = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
        else if (d.length > 3) out = "(" + d.slice(0, 3) + ") " + d.slice(3);
        else if (d.length > 0) out = "(" + d;
        phone.value = out;
      });
    }

    // Create ... Account turns on once everything required is filled in and
    // every agreement box is ticked.
    function filled() {
      var ok = true;
      $$("input[required]", form).forEach(function (i) {
        if (!i.value.trim()) ok = false;
      });
      $$('[role="checkbox"]', form).forEach(function (c) {
        if (/terms/.test(c.id) && c.getAttribute("aria-checked") !== "true") ok = false;
      });
      $$('[role="radiogroup"]', form).forEach(function (g) {
        if (!g.getAttribute("data-value")) ok = false;
      });
      return ok && (!dobButton || dob);
    }
    function refresh() {
      submit.disabled = !filled();
    }
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    refresh();

    if (dobButton) {
      dobButton.addEventListener("click", function (e) {
        e.stopPropagation();
        openCalendar(dobButton, dob, maxDate, function (picked) {
          dob = picked;
          refresh();
        });
      });
    }

    function error(field, message) {
      NH.fieldError(field, message, { className: "text-sm text-destructive" });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var problems = 0;
      [email, phone, password && password.parentElement].forEach(function (f) {
        if (f) NH.fieldError(f, null);
      });
      if (email && !NH.validEmail(email.value)) { error(email, "Invalid email address"); problems++; }
      if (phone && phone.value.replace(/\D/g, "").length !== 10) { error(phone, "Phone number must be exactly 10 digits"); problems++; }
      if (password) {
        var v = password.value;
        var pwProblem = v.length < 8 ? "Password must be at least 8 characters"
          : !/[a-z]/.test(v) ? "Password must contain at least one lowercase letter"
          : !/[A-Z]/.test(v) ? "Password must contain at least one uppercase letter"
          : !/[0-9]/.test(v) ? "Password must contain at least one number"
          : !/[^A-Za-z0-9]/.test(v) ? "Password must contain at least one special character" : null;
        if (pwProblem) { error(password.parentElement, pwProblem); problems++; }
      }
      if (problems) {
        NH.toast({ title: "Validation Error", description: "Please fix the errors in the form", variant: "destructive" });
        return;
      }
      NH.toast({ title: "Account created successfully!", description: CREATED[kind], duration: 10000 });
    });
  }

  // ------------------------------------------------------ date of birth
  // A calendar like the real one: month and year lists on top, days below.
  // Days after the youngest allowed birthday can't be picked.
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var calTemplate = $("[data-dob-calendar]");
  var proto = calTemplate.content.querySelector('button[name="day"]:not(.day-outside)');
  var protoOutside = calTemplate.content.querySelector('button[name="day"].day-outside');
  var protoCell = calTemplate.content.querySelector("tbody td");
  var SELECTED = "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground";
  var DISABLED = "text-muted-foreground opacity-50";
  var pop = null;

  function sameDay(a, b) {
    return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function drawDays() {
    var box = pop.box;
    var shown = pop.shown;
    var first = new Date(shown.y, shown.m, 1);
    var day = new Date(shown.y, shown.m, 1 - first.getDay());
    var tbody = $("tbody", box);
    tbody.innerHTML = "";
    do {
      var tr = document.createElement("tr");
      tr.className = "flex w-full mt-2";
      for (var k = 0; k < 7; k++) {
        var td = protoCell.cloneNode(false);
        var outside = day.getMonth() !== shown.m;
        var b = (outside ? protoOutside || proto : proto).cloneNode(false);
        b.textContent = day.getDate();
        b.setAttribute("tabindex", "-1");
        b.removeAttribute("aria-selected");
        if (sameDay(day, pop.value)) {
          b.setAttribute("aria-selected", "true");
          SELECTED.split(" ").forEach(function (c) { b.classList.add(c); });
        }
        if (day > pop.maxDate) {
          b.disabled = true;
          DISABLED.split(" ").forEach(function (c) { b.classList.add(c); });
        }
        b.__date = new Date(day);
        td.appendChild(b);
        tr.appendChild(td);
        day.setDate(day.getDate() + 1);
      }
      tbody.appendChild(tr);
    } while (day.getMonth() === shown.m);
    var caption = $('[aria-live="polite"]', box);
    if (caption) caption.textContent = MONTHS[shown.m] + " " + shown.y;
    var selects = $$('[role="combobox"]', box);
    selects[0].querySelector("span").textContent = MONTHS[shown.m];
    selects[1].querySelector("span").textContent = String(shown.y);
  }
  function closeCalendar() {
    if (!pop) return;
    pop.wrap.remove();
    pop.button.setAttribute("data-state", "closed");
    pop.button.setAttribute("aria-expanded", "false");
    pop = null;
  }
  function openCalendar(button, value, maxDate, onPick) {
    if (pop) {
      var same = pop.button === button;
      closeCalendar();
      if (same) return;
    }
    var box = calTemplate.content.cloneNode(true).firstElementChild;
    box.setAttribute("data-state", "open");
    var wrap = document.createElement("div");
    wrap.setAttribute("data-radix-popper-content-wrapper", "");
    wrap.style.cssText = "position: fixed; left: 0px; top: 0px; z-index: 80; min-width: max-content;";
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    pop = { wrap: wrap, box: box, button: button, value: value, maxDate: maxDate, shown: value ? { y: value.getFullYear(), m: value.getMonth() } : { y: 2000, m: 0 } };
    drawDays();
    var r = button.getBoundingClientRect();
    var h = wrap.offsetHeight;
    var below = r.bottom + 4 + h <= document.documentElement.clientHeight;
    box.setAttribute("data-side", below ? "bottom" : "top");
    wrap.style.transform = "translate(" + Math.round(r.left) + "px, " + Math.round(below ? r.bottom + 4 : r.top - 4 - h) + "px)";
    button.setAttribute("data-state", "open");
    button.setAttribute("aria-expanded", "true");
    var selects = $$('[role="combobox"]', box);
    selects[0].addEventListener("click", function (e) {
      e.stopPropagation();
      NH.openSelect(selects[0], MONTHS.map(function (m, i) { return { value: String(i), label: m }; }), String(pop.shown.m), function (v) {
        pop.shown.m = Number(v);
        drawDays();
      });
    });
    selects[1].addEventListener("click", function (e) {
      e.stopPropagation();
      var years = [];
      for (var y = maxDate.getFullYear(); y >= 1900; y--) years.push({ value: String(y), label: String(y) });
      NH.openSelect(selects[1], years, String(pop.shown.y), function (v) {
        pop.shown.y = Number(v);
        drawDays();
      });
    });
    box.addEventListener("click", function (e) {
      e.stopPropagation();
      var prev = e.target.closest('[name="previous-month"]');
      var next = e.target.closest('[name="next-month"]');
      if (prev || next) {
        var d = new Date(pop.shown.y, pop.shown.m + (next ? 1 : -1), 1);
        pop.shown = { y: d.getFullYear(), m: d.getMonth() };
        drawDays();
        return;
      }
      var dayBtn = e.target.closest('button[name="day"]');
      if (dayBtn && !dayBtn.disabled) {
        var picked = dayBtn.__date;
        button.classList.remove("text-muted-foreground");
        var icon = button.querySelector("svg").outerHTML;
        button.innerHTML = icon + picked.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        closeCalendar();
        onPick(picked);
      }
    });
  }
  document.addEventListener("click", function (e) {
    if (pop && !e.target.closest("[data-radix-popper-content-wrapper]")) closeCalendar();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && pop && !document.querySelector('[role="listbox"]')) closeCalendar();
  });

  showCards();
};
