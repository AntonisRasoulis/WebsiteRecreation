/*
 * Contact Us: the "Send us a message" form checks the fields like the real one
 * and then shows the real "Message sent!" message (nothing is sent).
 */
NH.pages = NH.pages || {};
NH.pages.contact = function () {
  var form = document.querySelector("main form");
  if (!form) return;
  var fields = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    subject: document.getElementById("subject"),
    message: document.getElementById("message"),
  };
  var look = { className: "text-sm text-destructive", border: false };
  Object.keys(fields).forEach(function (k) {
    fields[k].addEventListener("input", function () {
      NH.fieldError(fields[k], null, look);
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errors = {
      name: fields.name.value.trim() ? null : "Name is required",
      email: NH.validEmail(fields.email.value) ? null : "Invalid email address",
      subject: fields.subject.value.trim() ? null : "Subject is required",
      message: fields.message.value.trim().length >= 10 ? (fields.message.value.length > 2000 ? "Message must be less than 2000 characters" : null) : "Message must be at least 10 characters",
    };
    var bad = 0;
    Object.keys(fields).forEach(function (k) {
      NH.fieldError(fields[k], errors[k], look);
      if (errors[k]) bad++;
    });
    if (bad) {
      NH.toast({ title: "Validation Error", description: "Please fix the errors in the form", variant: "destructive" });
      return;
    }
    NH.toast({ title: "Message sent!", description: "We'll get back to you as soon as possible." });
    form.reset();
  });
};
