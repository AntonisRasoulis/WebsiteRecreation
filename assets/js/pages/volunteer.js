/*
 * Volunteer Opportunities: the Filters button opens the filter panel
 * (category, near me, when, sort by), like the real page. There are no
 * opportunities listed in the copy (nor on the real site when it was copied),
 * so the "No opportunities found" message stays whatever is picked.
 */
NH.pages = NH.pages || {};
NH.pages.volunteer = function () {
  var button = document.querySelector("[data-volunteer-filters]");
  var template = document.querySelector("[data-volunteer-filter-panel]");
  if (!button || !template) return;
  var ON = "bg-primary text-primary-foreground hover:bg-primary/90";
  var OFF = "border border-input bg-background hover:bg-accent hover:text-accent-foreground";
  function swap(el, from, to) {
    from.split(" ").forEach(function (c) { el.classList.remove(c); });
    to.split(" ").forEach(function (c) { el.classList.add(c); });
  }
  // The real site's lists (the categories are the job categories, A to Z).
  var LISTS = {
    "All categories": ["All categories", "Auto Services", "Babysitting", "Beauty & Grooming", "Cooking & Catering", "Delivery", "Education", "Elderly Care", "Electrical", "Errands & Pickup", "Event Help", "Financial Services", "Fitness & Wellness", "Furniture Assembly", "Handyman Services", "House Cleaning", "Junk Removal & Hauling", "Landscaping", "Lawn & Yard Care", "Legal Services", "Moving", "Painting", "Pet Care", "Photography & Video", "Plumbing", "Repairs", "Shopping & Grocery", "Snow Removal", "Tech Support", "Woodworking & Carpentry", "Other"],
    "Any time": ["Any time", "Today", "This week", "This month"],
    "Date (soonest)": ["Date (soonest)", "Duration (shortest)", "Most spots available"],
  };
  var panel = null;
  // Keep the picks while the panel is closed and opened again.
  var picks = {};
  button.addEventListener("click", function () {
    if (panel) {
      panel.remove();
      panel = null;
      swap(button, ON, OFF);
      return;
    }
    panel = template.content.cloneNode(true).firstElementChild;
    button.parentElement.after(panel);
    swap(button, OFF, ON);
    Array.prototype.slice.call(panel.querySelectorAll('[role="combobox"]')).forEach(function (combo) {
      var span = combo.querySelector("span");
      var key = span.textContent.trim();
      if (picks[key]) span.textContent = picks[key];
      combo.addEventListener("click", function () {
        var options = (LISTS[key] || [key]).map(function (o) { return { value: o, label: o }; });
        NH.openSelect(combo, options, span.textContent.trim(), function (value) {
          span.textContent = value;
          picks[key] = value;
        });
      });
    });
  });
};
