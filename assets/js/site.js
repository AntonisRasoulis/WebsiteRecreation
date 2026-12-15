/*
 * What the page does when you use it: menus, dark mode, carousels, accordions,
 * tabs, the help chat, the feedback dialog, the cookie banner, toasts and the
 * forms. The real site does this with React; this file copies the behaviour
 * with plain JavaScript so every page works when opened from a folder.
 *
 * Nothing here talks to a server: forms check what you typed the same way the
 * real site does, then show the message the real site shows when it works.
 *
 * Page-only behaviour (search filters, the legal tabs, sign in) is at the end,
 * keyed by <body data-page="...">.
 */
(function () {
  "use strict";

  var NH = window.NH;
  var doc = document;
  var html = doc.documentElement;

  function $(sel, el) {
    return (el || doc).querySelector(sel);
  }
  function $$(sel, el) {
    return Array.prototype.slice.call((el || doc).querySelectorAll(sel));
  }
  function nodeFrom(markup) {
    var box = doc.createElement("div");
    box.innerHTML = NH.fill(markup).trim();
    return box.firstElementChild;
  }
  function addClasses(el, list) {
    list.split(/\s+/).forEach(function (c) {
      if (c) el.classList.add(c);
    });
  }
  function removeClasses(el, list) {
    list.split(/\s+/).forEach(function (c) {
      if (c) el.classList.remove(c);
    });
  }
  function swapClasses(el, from, to) {
    removeClasses(el, from);
    addClasses(el, to);
  }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  // A route on the real site ("/auth?tab=signup") as a link to the local copy.
  NH.url = function (route) {
    var m = String(route).match(/^\/([^?#]*)(.*)$/);
    if (!m) return route;
    var path = m[1].replace(/\/$/, "");
    return NH.root + (path ? path + "/" : "") + "index.html" + m[2];
  };
  NH.params = new URLSearchParams(location.search);

  // ------------------------------------------------------------ floating bits
  // The toast area and the round help-chat / feedback buttons in the corners.
  var toastList;
  function addFloatingButtons() {
    var root = doc.getElementById("root");
    var region = nodeFrom(
      '<div role="region" aria-label="Notifications (F8)" tabindex="-1" style="pointer-events: none">' +
        '<ol tabindex="-1" class="fixed top-20 right-0 z-[10000] flex max-h-screen w-full flex-col p-4 md:max-w-[420px]"></ol></div>'
    );
    root.insertBefore(region, root.firstChild);
    toastList = $("ol", region);
    if (doc.body.getAttribute("data-floating") === "none") return;
    var chat = nodeFrom(NH.tpl.chatButton);
    if (doc.body.getAttribute("data-chat") === "desktop") {
      // On the sign-in page the chat button only shows on bigger screens.
      swapClasses(chat, "inline-flex", "hidden md:inline-flex");
    }
    var feedback = nodeFrom(NH.tpl.feedbackButton);
    region.after(chat, feedback);
    chat.addEventListener("click", openChat);
    feedback.addEventListener("click", openFeedback);
  }

  // ------------------------------------------------------------------ toasts
  // NH.toast({ title, description, variant: "destructive" }) shows a message in
  // the top right that goes away by itself after 5 seconds, like the real site.
  NH.toast = function (opts) {
    var variant = opts.variant === "destructive" ? "destructive group border-destructive bg-destructive text-destructive-foreground" : "border bg-background text-foreground";
    var markup = NH.tpl.toast
      .replace("{title}", escapeHTML(opts.title || ""))
      .replace("{description}", escapeHTML(opts.description || ""))
      .replace("{variant}", variant);
    var li = nodeFrom(markup);
    if (!opts.description) {
      var d = $(".opacity-90", li);
      if (d) d.remove();
    }
    // Only one toast at a time, like the real site's toaster.
    $$("[data-toast]", toastList).forEach(function (old) {
      old.remove();
    });
    toastList.appendChild(li);
    var timer = setTimeout(close, opts.duration || 5000);
    function close() {
      clearTimeout(timer);
      li.setAttribute("data-state", "closed");
      setTimeout(function () {
        li.remove();
      }, 200);
    }
    var x = $("[toast-close]", li);
    if (x) x.addEventListener("click", close);
    return close;
  };

  // -------------------------------------------------------------- dark mode
  var MOON = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon h-4 w-4"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';
  var SUN = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun h-4 w-4"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
  function showThemeButtons() {
    var dark = html.classList.contains("dark");
    $$("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.innerHTML = dark ? SUN : MOON;
    });
  }
  function toggleTheme() {
    var dark = !html.classList.contains("dark");
    html.classList.remove("light", "dark");
    html.classList.add(dark ? "dark" : "light");
    html.style.colorScheme = dark ? "dark" : "light";
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch (e) {}
    showThemeButtons();
  }

  // ------------------------------------------------------------------ menus
  // The header's "Know More" and "Jobs" menus (and the phone bar's Jobs menu).
  // They open next to their button the way the real site's menus do.
  var openMenu = null;
  function closeMenu(focusTrigger) {
    if (!openMenu) return;
    var m = openMenu;
    openMenu = null;
    m.trigger.setAttribute("data-state", "closed");
    m.trigger.setAttribute("aria-expanded", "false");
    m.content.setAttribute("data-state", "closed");
    m.wrap.setAttribute("data-nh-closing", "");
    setTimeout(function () {
      m.wrap.remove();
    }, 150);
    if (focusTrigger) m.trigger.focus();
  }
  function placeMenu(m) {
    var r = m.trigger.getBoundingClientRect();
    var w = m.wrap.offsetWidth;
    var h = m.wrap.offsetHeight;
    var vw = doc.documentElement.clientWidth;
    var x = m.cfg.align === "end" ? r.right - w : m.cfg.align === "start" ? r.left : r.left + r.width / 2 - w / 2;
    x = Math.max(0, Math.min(x, vw - w));
    var y = m.cfg.side === "top" ? r.top - m.cfg.offset - h : r.bottom + m.cfg.offset;
    m.wrap.style.transform = "translate(" + Math.round(x) + "px, " + Math.round(y) + "px)";
  }
  function toggleMenu(trigger) {
    var name = trigger.getAttribute("data-menu");
    if (openMenu && openMenu.trigger === trigger) return closeMenu();
    closeMenu();
    var cfg = NH.tpl.menus[name];
    if (!cfg) return;
    var wrap = doc.createElement("div");
    wrap.setAttribute("data-radix-popper-content-wrapper", "");
    wrap.style.cssText = "position: fixed; left: 0px; top: 0px; min-width: max-content; z-index: " + cfg.z + ";";
    wrap.innerHTML = NH.fill(cfg.html);
    var content = wrap.firstElementChild;
    content.setAttribute("data-state", "open");
    doc.body.appendChild(wrap);
    openMenu = { trigger: trigger, wrap: wrap, content: content, cfg: cfg };
    trigger.setAttribute("data-state", "open");
    trigger.setAttribute("aria-expanded", "true");
    placeMenu(openMenu);
    // Menu items are links; let the keyboard move between them.
    var items = $$('[role="menuitem"]', content);
    items.forEach(function (it) {
      it.addEventListener("mouseenter", function () {
        it.focus();
      });
    });
    content.addEventListener("keydown", function (e) {
      var i = items.indexOf(doc.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next].focus();
      } else if (e.key === "Enter" || e.key === " ") {
        var a = doc.activeElement && doc.activeElement.closest("a");
        if (a) {
          e.preventDefault();
          a.click();
        }
      }
    });
    content.focus();
  }

  // -------------------------------------------------------------- the chat
  // The help chat answers logged-out visitors with the same message the real
  // site gives them.
  var CHAT_REPLY = "Please sign in to chat with the assistant. Our FAQ page answers the most common questions.";
  var chatPanel = null;
  function openChat() {
    var btn = $('button[aria-label="Open help chat"]');
    chatPanel = nodeFrom(NH.tpl.chatPanel);
    if (doc.body.getAttribute("data-chat") === "desktop") swapClasses(chatPanel, "flex", "hidden md:flex");
    btn.replaceWith(chatPanel);
    chatPanel.__button = btn;
    var form = $("[data-chat-form]", chatPanel);
    var input = $("input", form);
    var send = $('button[type="submit"]', form);
    input.addEventListener("input", function () {
      send.disabled = !input.value.trim();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      addChatMessage(NH.tpl.chatUser, text);
      input.value = "";
      send.disabled = true;
      setTimeout(function () {
        addChatMessage(NH.tpl.chatAI, CHAT_REPLY);
      }, 500);
    });
    $('[aria-label="Close help chat"]', chatPanel).addEventListener("click", closeChat);
  }
  function addChatMessage(tpl, text) {
    var log = $("[data-chat-log]", chatPanel);
    log.appendChild(nodeFrom(tpl.replace("{text}", escapeHTML(text))));
    var view = log.parentElement;
    view.scrollTop = view.scrollHeight;
  }
  function closeChat() {
    if (!chatPanel) return;
    chatPanel.replaceWith(chatPanel.__button);
    chatPanel = null;
  }

  // ------------------------------------------------------------- dialogs
  // A centred dialog with a dark overlay behind it (Radix style). Returns a
  // close() function. Escape, the overlay and any [data-dialog-close] close it.
  var dialogStack = [];
  NH.openDialog = function (dialogMarkup, onClose) {
    var overlay = nodeFrom(NH.tpl.dialogOverlay);
    var dialog = typeof dialogMarkup === "string" ? nodeFrom(dialogMarkup) : dialogMarkup;
    overlay.setAttribute("data-state", "open");
    dialog.setAttribute("data-state", "open");
    doc.body.append(overlay, dialog);
    html.classList.add("nh-scroll-locked");
    var before = doc.activeElement;
    var entry = { close: close };
    dialogStack.push(entry);
    function close() {
      if (entry.closed) return;
      entry.closed = true;
      dialogStack.splice(dialogStack.indexOf(entry), 1);
      overlay.setAttribute("data-state", "closed");
      dialog.setAttribute("data-state", "closed");
      setTimeout(function () {
        overlay.remove();
        dialog.remove();
      }, 190);
      if (!dialogStack.length) html.classList.remove("nh-scroll-locked");
      if (before && before.focus) before.focus();
      if (onClose) onClose();
    }
    overlay.addEventListener("click", close);
    $$("[data-dialog-close]", dialog).forEach(function (b) {
      b.addEventListener("click", close);
    });
    // Radix puts a close (X) button last in the dialog.
    $$("button", dialog).forEach(function (b) {
      var sr = $(".sr-only", b);
      if (sr && sr.textContent.trim() === "Close") b.addEventListener("click", close);
    });
    var first = $("input, textarea, button", dialog);
    if (first) first.focus();
    return close;
  };

  // A Radix radio group or checkbox inside forms: click to pick.
  var RADIO_DOT = '<span data-state="checked" class="flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle h-3 w-3 fill-primary-foreground text-primary-foreground"><circle cx="12" cy="12" r="10"></circle></svg></span>';
  var CHECK_MARK = '<span data-state="checked" class="flex items-center justify-center text-current" style="pointer-events: none;"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check h-4 w-4"><path d="M20 6 9 17l-5-5"></path></svg></span>';
  NH.setRadio = function (group, value) {
    $$('[role="radio"]', group).forEach(function (r) {
      var on = r.getAttribute("value") === value;
      r.setAttribute("aria-checked", on ? "true" : "false");
      r.setAttribute("data-state", on ? "checked" : "unchecked");
      r.innerHTML = on ? RADIO_DOT : "";
      var label = r.closest("label");
      if (label && label.className.indexOf("border-2") >= 0) {
        if (on) swapClasses(label, "border-border hover:border-primary/50", "border-primary bg-primary/5");
        else swapClasses(label, "border-primary bg-primary/5", "border-border hover:border-primary/50");
      }
    });
    group.setAttribute("data-value", value);
  };
  NH.setCheckbox = function (box, on) {
    box.setAttribute("aria-checked", on ? "true" : "false");
    box.setAttribute("data-state", on ? "checked" : "unchecked");
    box.innerHTML = on ? CHECK_MARK : "";
  };
  doc.addEventListener("click", function (e) {
    var radio = e.target.closest('[role="radio"]');
    var label = !radio && e.target.closest("label[for]");
    if (label) {
      var target = doc.getElementById(label.getAttribute("for"));
      if (target && target.getAttribute("role") === "radio") radio = target;
      if (target && target.getAttribute("role") === "checkbox") {
        e.preventDefault();
        target.click();
        return;
      }
    }
    if (radio) {
      var group = radio.closest('[role="radiogroup"]');
      if (group) {
        e.preventDefault();
        NH.setRadio(group, radio.getAttribute("value"));
        group.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    var box = e.target.closest('[role="checkbox"]');
    if (box) {
      e.preventDefault();
      NH.setCheckbox(box, box.getAttribute("aria-checked") !== "true");
      box.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });

  // Show or clear a field's error message the way the real forms do.
  // opts.className: the message's classes (forms differ: "text-xs" or "text-sm");
  // opts.border: false to leave the field's border alone.
  NH.fieldError = function (field, message, opts) {
    opts = opts || {};
    var wrap = field.closest(".space-y-2") || field.parentElement;
    var old = $("p.text-destructive[data-error]", wrap);
    if (old) old.remove();
    if (field.matches("input, textarea") && opts.border !== false) {
      if (message) swapClasses(field, "border-input", "border-destructive");
      else swapClasses(field, "border-destructive", "border-input");
    }
    if (!message) return;
    var p = doc.createElement("p");
    p.className = opts.className || "text-xs text-destructive";
    p.setAttribute("data-error", "");
    p.textContent = message;
    var counterRow = field.nextElementSibling;
    if (counterRow && counterRow.querySelector && counterRow.querySelector(".ml-auto")) counterRow.insertBefore(p, counterRow.firstChild);
    else if (field.getAttribute("role") === "radiogroup") field.after(p);
    else field.after(p);
  };
  NH.validEmail = function (s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s).trim());
  };

  // ---------------------------------------------------------- feedback form
  function openFeedback() {
    var dialog = nodeFrom(NH.tpl.feedbackDialog);
    var form = $("[data-feedback-form]", dialog);
    var close = NH.openDialog(dialog);
    var email = $("#dialog-guest-email", form);
    var group = $('[role="radiogroup"]', form);
    var title = $("#dialog-title", form);
    var desc = $("#dialog-description", form);
    var box = $('[role="checkbox"]', form);
    var counter = $(".ml-auto", form);
    var contactNote = box && box.closest("div").parentElement.querySelector("p.text-muted-foreground");
    desc.addEventListener("input", function () {
      if (counter) counter.textContent = desc.value.length + "/2000";
    });
    if (box) {
      box.addEventListener("change", function () {
        if (contactNote) contactNote.textContent = box.getAttribute("aria-checked") === "true" ? "We can reach you at your email" : "We won't follow up about this feedback";
      });
    }
    // Typing in a field clears its error, like the real form.
    [email, title, desc].forEach(function (f) {
      f.addEventListener("input", function () {
        NH.fieldError(f, null);
      });
    });
    group.addEventListener("change", function () {
      NH.fieldError(group, null);
    });
    $$("button", form).forEach(function (b) {
      if (b.textContent.trim() === "Cancel") b.addEventListener("click", close);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = 0;
      function check(field, ok, msg) {
        NH.fieldError(field, ok ? null : msg);
        if (!ok) errors++;
      }
      check(email, NH.validEmail(email.value), "Please enter a valid email address");
      var type = group.getAttribute("data-value") || "";
      check(group, !!type, "Invalid enum value. Expected 'feedback' | 'bug' | 'recommendation', received ''");
      check(title, title.value.trim().length >= 5, "Title must be at least 5 characters");
      check(desc, desc.value.trim().length >= 20, "Description must be at least 20 characters");
      if (errors) {
        NH.toast({ title: "Validation Error", description: "Please fix the errors", variant: "destructive" });
        return;
      }
      NH.toast({ title: "Feedback Submitted", description: "Thank you! We'll review it shortly." });
      close();
    });
  }

  // ----------------------------------------------------------- cookie banner
  var CONSENT_KEY = "nh-cookie-consent";
  function showCookieBanner() {
    var saved = null;
    try {
      saved = localStorage.getItem(CONSENT_KEY);
    } catch (e) {}
    if (saved) return;
    var banner = nodeFrom(NH.tpl.cookieBanner);
    doc.body.appendChild(banner);
    // Like the real site: while the banner shows, pages leave room for it at the
    // bottom (.consent-safe in the stylesheet).
    html.classList.add("cookie-banner-visible");
    function done(choice) {
      try {
        if (choice) localStorage.setItem(CONSENT_KEY, choice);
      } catch (e) {}
      banner.remove();
      html.classList.remove("cookie-banner-visible");
    }
    $$("button", banner).forEach(function (b) {
      var t = (b.textContent || "").trim();
      if (t === "Decline") b.addEventListener("click", function () { done("declined"); });
      else if (t.indexOf("Accept") === 0) b.addEventListener("click", function () { done("accepted"); });
      else b.addEventListener("click", function () { done(null); });
    });
  }

  // ---------------------------------------------------------- accordions
  // Radix accordions: one answer open at a time; click it again to close.
  function setAccordion(item, open) {
    var trigger = $("button[aria-expanded]", item);
    var region = $('[role="region"]', item);
    if (!trigger || !region) return;
    var heading = trigger.parentElement;
    [item, heading, trigger].forEach(function (el) {
      el.setAttribute("data-state", open ? "open" : "closed");
    });
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      region.hidden = false;
      region.style.setProperty("--radix-collapsible-content-height", region.scrollHeight + "px");
      region.setAttribute("data-state", "open");
    } else {
      region.style.setProperty("--radix-collapsible-content-height", region.scrollHeight + "px");
      region.setAttribute("data-state", "closed");
      clearTimeout(region.__t);
      region.__t = setTimeout(function () {
        if (region.getAttribute("data-state") === "closed") region.hidden = true;
      }, 200);
    }
  }
  function onAccordionClick(trigger) {
    // Radix layout: item > h3 > button, with the answer (role=region) in item.
    var heading = trigger.parentElement;
    var item = heading && heading.parentElement;
    if (!item || !item.hasAttribute("data-state") || !$('[role="region"]', item)) return false;
    var rootEl = item.parentElement;
    var open = trigger.getAttribute("aria-expanded") !== "true";
    $$(":scope > [data-state]", rootEl).forEach(function (other) {
      if (other !== item && other.getAttribute("data-state") === "open") setAccordion(other, false);
    });
    setAccordion(item, open);
    return true;
  }

  // --------------------------------------------------------- select lists
  // The dropdown list a Radix "combobox" button opens (sort order, price range,
  // the legal picker on phones...). options: [{ value, label }].
  // NH.openSelect(button, options, currentValue, function (value, label) {...})
  var CHECK_SMALL = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check h-4 w-4"><path d="M20 6 9 17l-5-5"></path></svg>';
  var openList = null;
  function closeSelect(focusTrigger) {
    if (!openList) return;
    var s = openList;
    openList = null;
    s.trigger.setAttribute("data-state", "closed");
    s.trigger.setAttribute("aria-expanded", "false");
    s.list.setAttribute("data-state", "closed");
    s.wrap.setAttribute("data-nh-closing", "");
    setTimeout(function () {
      s.wrap.remove();
    }, 150);
    if (focusTrigger) s.trigger.focus();
  }
  NH.openSelect = function (trigger, options, current, onPick) {
    var again = openList && openList.trigger === trigger;
    closeSelect();
    if (again) return;
    var r = trigger.getBoundingClientRect();
    var wrap = doc.createElement("div");
    wrap.setAttribute("data-radix-popper-content-wrapper", "");
    wrap.style.cssText = "position: fixed; left: 0px; top: 0px; z-index: 80; min-width: " + Math.round(r.width) + "px;";
    var items = options
      .map(function (o) {
        var on = o.value === current;
        return (
          '<div role="option" tabindex="-1" data-value="' + escapeHTML(o.value) + '" aria-selected="' + on + '"' + (on ? ' data-state="checked"' : ' data-state="unchecked"') +
          ' class="relative flex w-full cursor-pointer select-none items-center rounded-md py-2 pl-8 pr-3 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground hover:bg-muted/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50">' +
          '<span class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">' + (on ? CHECK_SMALL : "") + "</span><span>" + escapeHTML(o.label) + "</span></div>"
        );
      })
      .join("");
    wrap.innerHTML =
      '<div role="listbox" data-state="open" class="relative z-[80] max-h-96 min-w-[8rem] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2" style="outline: none;">' +
      '<div class="p-1 w-full">' + items + "</div></div>";
    doc.body.appendChild(wrap);
    var list = wrap.firstElementChild;
    // Below the button if it fits, otherwise above (like Radix).
    var h = wrap.offsetHeight;
    var below = r.bottom + 4 + h <= doc.documentElement.clientHeight;
    list.setAttribute("data-side", below ? "bottom" : "top");
    var y = below ? r.bottom + 4 : r.top - 4 - h;
    var x = Math.max(0, Math.min(r.left, doc.documentElement.clientWidth - wrap.offsetWidth));
    wrap.style.transform = "translate(" + Math.round(x) + "px, " + Math.round(y) + "px)";
    trigger.setAttribute("data-state", "open");
    trigger.setAttribute("aria-expanded", "true");
    openList = { trigger: trigger, wrap: wrap, list: list };
    var opts = $$('[role="option"]', list);
    opts.forEach(function (o) {
      o.addEventListener("mouseenter", function () {
        o.focus();
      });
      o.addEventListener("click", function () {
        pick(o);
      });
    });
    function pick(o) {
      closeSelect(true);
      onPick(o.getAttribute("data-value"), o.textContent);
    }
    list.addEventListener("keydown", function (e) {
      var i = opts.indexOf(doc.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var n = e.key === "ArrowDown" ? Math.min(opts.length - 1, i + 1) : Math.max(0, i - 1);
        opts[n].focus();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (i >= 0) pick(opts[i]);
      }
    });
    var sel = $('[aria-selected="true"]', list) || opts[0];
    if (sel) sel.focus();
  };

  // ---------------------------------------------------------------- tabs
  NH.selectTab = function (tab) {
    var list = tab.closest('[role="tablist"]');
    $$('[role="tab"]', list).forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.setAttribute("data-state", on ? "active" : "inactive");
      t.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.setAttribute("data-state", on ? "active" : "inactive");
        panel.hidden = !on;
      }
    });
    list.dispatchEvent(new CustomEvent("nh-tab", { bubbles: true, detail: tab }));
  };

  // ------------------------------------------------------------ carousels
  // A sliding row of cards (Embla on the real site): arrows, dots, swiping,
  // looping round, and an optional timer that moves it on by itself.
  //   opts.track     the row that moves (its children are the slides)
  //   opts.prev/next arrow buttons      opts.dots    "go to slide" buttons
  //   opts.tabs      buttons that pick a slide (like the "Need Help?" pills)
  //   opts.delay     ms between automatic moves (0 = none)
  //   opts.onChange  called with the slide number after each move
  NH.carousel = function (opts) {
    var track = opts.track;
    var viewport = track.parentElement;
    var originals = Array.prototype.slice.call(track.children);
    var n = originals.length;
    if (!n) return null;
    track.setAttribute("data-carousel-track", "");
    if (!opts.ease) opts.ease = "transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)";
    // Copies before and after the real slides make the loop seamless.
    function copy(el) {
      var c = el.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.setAttribute("data-carousel-copy", "");
      $$("[id]", c).forEach(function (x) {
        x.removeAttribute("id");
      });
      $$("a, button, input", c).forEach(function (x) {
        x.tabIndex = -1;
      });
      return c;
    }
    originals.slice().reverse().forEach(function (el) {
      track.insertBefore(copy(el), track.firstChild);
    });
    originals.forEach(function (el) {
      track.appendChild(copy(el));
    });
    var slides = Array.prototype.slice.call(track.children);
    var index = n; // position in slides[] (n..2n-1 are the real ones)
    var timer = null;
    var stopped = false;

    function offsetOf(i) {
      return slides[i].offsetLeft - slides[n].offsetLeft + baseOffset();
    }
    function baseOffset() {
      return slides[n].offsetLeft - slides[0].offsetLeft;
    }
    function apply(animate) {
      track.style.transition = animate ? opts.ease : "none";
      track.style.transform = "translate3d(" + -offsetOf(index) + "px, 0px, 0px)";
    }
    function current() {
      return (((index - n) % n) + n) % n;
    }
    function render() {
      var k = current();
      if (opts.dots)
        opts.dots.forEach(function (d, i) {
          if (opts.dotOn && opts.dotOff) {
            if (i === k) swapClasses(d, opts.dotOff, opts.dotOn);
            else swapClasses(d, opts.dotOn, opts.dotOff);
          }
          if (i === k) d.setAttribute("aria-current", "true");
          else d.removeAttribute("aria-current");
        });
      if (opts.tabs)
        opts.tabs.forEach(function (t, i) {
          if (i === k) swapClasses(t, opts.tabOff, opts.tabOn);
          else swapClasses(t, opts.tabOn, opts.tabOff);
        });
      if (opts.onChange) opts.onChange(k);
    }
    function go(i, animate) {
      index = i;
      apply(animate !== false);
      render();
    }
    track.addEventListener("transitionend", function (e) {
      if (e.target !== track) return;
      // Slid onto a copy: jump to the matching real slide without moving.
      if (index < n || index >= 2 * n) {
        index = n + current();
        apply(false);
      }
    });
    function restart() {
      clearInterval(timer);
      if (opts.delay && !stopped) timer = setInterval(function () { go(index + 1); }, opts.delay);
    }
    function interacted() {
      // Like Embla's autoplay: stop once the visitor takes over.
      if (opts.stopOnInteraction !== false) stopped = true;
      restart();
    }
    if (opts.prev) opts.prev.addEventListener("click", function () { interacted(); go(index - 1); });
    if (opts.next) opts.next.addEventListener("click", function () { interacted(); go(index + 1); });
    (opts.dots || []).forEach(function (d, i) {
      d.addEventListener("click", function () { interacted(); go(n + i); });
    });
    (opts.tabs || []).forEach(function (t, i) {
      t.addEventListener("click", function () { interacted(); go(n + i); });
    });

    // Drag with a mouse or swipe with a finger.
    var startX = null, startY = 0, dx = 0, dragging = false, base = 0;
    viewport.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dragging = false;
      base = -offsetOf(index);
    });
    viewport.addEventListener("pointermove", function (e) {
      if (startX === null) return;
      dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
        dragging = true;
        track.classList.add("is-dragging");
        try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (dragging) {
        track.style.transition = "none";
        track.style.transform = "translate3d(" + (base + dx) + "px, 0px, 0px)";
      }
    });
    function endDrag() {
      if (startX === null) return;
      startX = null;
      track.classList.remove("is-dragging");
      if (!dragging) return;
      interacted();
      var w = slides[n].offsetWidth || 1;
      var moved = Math.round(-dx / w);
      if (moved === 0 && Math.abs(dx) > 40) moved = dx < 0 ? 1 : -1;
      go(index + moved);
      // Don't treat the end of a drag as a click on a card.
      viewport.addEventListener("click", function stop(ev) {
        ev.stopPropagation();
        ev.preventDefault();
        viewport.removeEventListener("click", stop, true);
      }, true);
      setTimeout(function () { dragging = false; }, 0);
    }
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("dragstart", function (e) { e.preventDefault(); });
    window.addEventListener("resize", function () { apply(false); });

    go(n + (opts.start || 0), false);
    restart();
    return { go: function (i) { go(n + i); }, current: current };
  };

  // Set up every carousel on the page that follows the shadcn/Embla layout:
  // [aria-roledescription=carousel] > viewport > track > slides.
  function setupCarousels() {
    $$('[aria-roledescription="carousel"]').forEach(function (car) {
      if (car.__nh) return;
      car.__nh = true;
      var track = $('[aria-roledescription="slide"]', car);
      if (!track) return;
      track = track.parentElement;
      NH.carousel({
        track: track,
        prev: $('button[aria-label="Previous slide"]', car),
        next: $('button[aria-label="Next slide"]', car),
        delay: Number(car.getAttribute("data-autoplay") || 0),
        stopOnInteraction: true,
      });
    });
  }

  // --------------------------------------------------------- fade-in on scroll
  function setupReveal() {
    var items = $$("[data-reveal]");
    if (!items.length) return;
    var shown = "opacity-100 translate-y-0 translate-x-0 blur-0";
    var hidden = "opacity-0 translate-y-6 blur-[2px]";
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { swapClasses(el, hidden, shown); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          swapClasses(en.target, hidden, shown);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  }

  // ------------------------------------------------- footer newsletter form
  function setupNewsletter() {
    $$("footer form").forEach(function (form) {
      var input = $('input[type="email"], input', form);
      if (!input) return;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!input.value.trim()) {
          NH.toast({ title: "Error", description: "Please enter your email address", variant: "destructive" });
          return;
        }
        NH.toast({ title: "Success!", description: "Please check your email for confirmation" });
        input.value = "";
      });
    });
  }

  // ------------------------------------------------------- one click handler
  doc.addEventListener("click", function (e) {
    var t = e.target;
    var menuTrigger = t.closest("[data-menu]");
    if (menuTrigger) {
      e.preventDefault();
      toggleMenu(menuTrigger);
      return;
    }
    if (openMenu && !t.closest("[data-radix-popper-content-wrapper]")) closeMenu();
    if (openMenu && t.closest('[role="menuitem"]')) closeMenu();
    if (openList && !t.closest("[data-radix-popper-content-wrapper]") && !openList.trigger.contains(t)) closeSelect();
    if (t.closest("[data-theme-toggle]")) {
      toggleTheme();
      return;
    }
    var tab = t.closest('[role="tab"]');
    if (tab && tab.closest('[role="tablist"]') && !tab.hasAttribute("data-no-auto")) {
      NH.selectTab(tab);
      return;
    }
    var trig = t.closest("button[aria-expanded]");
    if (trig && !trig.hasAttribute("aria-haspopup") && trig.closest("[data-orientation]") && onAccordionClick(trig)) return;
    var go = t.closest("[data-href]");
    if (go && !go.disabled) {
      e.preventDefault();
      location.href = go.getAttribute("data-href");
      return;
    }
    var back = t.closest("[data-back]");
    if (back) {
      e.preventDefault();
      if (history.length > 1) history.back();
      else location.href = back.getAttribute("data-back") || NH.url("/");
    }
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (openList) return closeSelect(true);
    if (openMenu) return closeMenu(true);
    if (dialogStack.length) return dialogStack[dialogStack.length - 1].close();
    if (chatPanel) closeChat();
  });
  window.addEventListener("resize", function () {
    if (openMenu) placeMenu(openMenu);
  });
  window.addEventListener(
    "scroll",
    function () {
      if (openMenu) placeMenu(openMenu);
    },
    { passive: true }
  );

  // Page-only behaviour registers here: NH.pages["search"] = function () {...}
  NH.pages = NH.pages || {};

  // A small label on every page so nobody mistakes the copy for the real site.
  function addMockupLabel() {
    var tag = doc.createElement("div");
    tag.className = "nh-mockup-label";
    tag.setAttribute("role", "note");
    tag.textContent = "Design mockup \u2014 not the real NeighbrHub";
    doc.body.appendChild(tag);
  }

  function start() {
    addMockupLabel();
    addFloatingButtons();
    showThemeButtons();
    setupCarousels();
    setupReveal();
    setupNewsletter();
    showCookieBanner();
    var page = doc.body.getAttribute("data-page");
    if (NH.pages[page]) NH.pages[page]();
  }
  // Wait for the page's own script (assets/js/pages/*.js, loaded after this one)
  // so it can register itself in NH.pages first.
  if (doc.readyState === "complete") start();
  else doc.addEventListener("DOMContentLoaded", start);
})();
