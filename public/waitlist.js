(function () {
  var countdown = document.querySelector("[data-countdown]");
  if (countdown) {
    var target = new Date(countdown.getAttribute("data-target")).getTime();
    var units = {
      days: countdown.querySelector('[data-unit="days"]'),
      hours: countdown.querySelector('[data-unit="hours"]'),
      mins: countdown.querySelector('[data-unit="mins"]'),
      secs: countdown.querySelector('[data-unit="secs"]'),
    };
    var drop = countdown.getAttribute("data-drop");
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      if (diff === 0) {
        countdown.textContent = "Drop " + drop + " is open.";
        countdown.classList.add("is-open");
        clearInterval(timer);
        return;
      }
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff / 3600000) % 24);
      var mins = Math.floor((diff / 60000) % 60);
      var secs = Math.floor((diff / 1000) % 60);
      units.days.textContent = days;
      units.hours.textContent = pad(hours);
      units.mins.textContent = pad(mins);
      units.secs.textContent = pad(secs);
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  var gallery = document.querySelector("[data-gallery]");
  if (gallery) {
    var slides = Array.prototype.slice.call(gallery.querySelectorAll(".slide"));
    var stage = gallery.querySelector("[data-gallery-slides]");
    var controls = gallery.querySelector("[data-gallery-controls]");
    var label = gallery.querySelector("[data-gallery-label]");
    var currentEl = gallery.querySelector("[data-gallery-current]");
    var totalEl = gallery.querySelector("[data-gallery-total]");
    var status = gallery.querySelector("[data-gallery-status]");
    var dotsBox = gallery.querySelector("[data-gallery-dots]");
    var prevBtn = gallery.querySelector("[data-gallery-prev]");
    var nextBtn = gallery.querySelector("[data-gallery-next]");

    if (slides.length > 1 && stage && controls && dotsBox && prevBtn && nextBtn) {
      var index = 0;
      var pending = 0;
      var dots = [];
      var two = function (n) {
        return String(n).padStart(2, "0");
      };

      var load = function (slide) {
        if (slide.dataset.loaded === "1") return;
        slide.dataset.loaded = "1";

        var sources = slide.querySelectorAll("source[data-srcset]");
        for (var s = 0; s < sources.length; s++) {
          sources[s].srcset = sources[s].getAttribute("data-srcset");
          sources[s].removeAttribute("data-srcset");
        }

        var img = slide.querySelector("img[data-src]");
        if (img) {
          img.src = img.getAttribute("data-src");
          img.removeAttribute("data-src");
        }
      };

      var preload = function (n) {
        if (n < 0) n = slides.length - 1;
        if (n >= slides.length) n = 0;
        var idle =
          window.requestIdleCallback ||
          function (fn) {
            return setTimeout(fn, 1200);
          };
        idle(function () {
          load(slides[n]);
        });
      };

      var show = function (next) {
        if (next < 0) next = slides.length - 1;
        if (next >= slides.length) next = 0;
        if (next === index) return;

        var slide = slides[next];
        var token = ++pending;

        var activate = function () {
          if (token !== pending) return;

          slides[index].classList.remove("is-active");
          slides[index].setAttribute("aria-hidden", "true");
          slides[next].classList.add("is-active");
          slides[next].removeAttribute("aria-hidden");
          index = next;

          if (label) label.textContent = slide.dataset.label || "";
          if (currentEl) currentEl.textContent = two(index + 1);
          if (status) {
            status.textContent =
              "Image " +
              (index + 1) +
              " of " +
              slides.length +
              ": " +
              (slide.dataset.label || "");
          }

          for (var d = 0; d < dots.length; d++) {
            if (d === index) dots[d].setAttribute("aria-current", "true");
            else dots[d].removeAttribute("aria-current");
          }

          preload(index + 1);
        };

        if (slide.dataset.ready === "1") {
          activate();
          return;
        }

        load(slide);
        var img = slide.querySelector("img");
        var done = function () {
          if (slide.dataset.ready === "1") return;
          slide.dataset.ready = "1";
          activate();
        };

        if (img) {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
          if (img.complete && img.naturalWidth > 1) done();
        }
      };

      for (var i = 0; i < slides.length; i++) {
        slides[i].setAttribute("aria-label", i + 1 + " of " + slides.length);

        (function (n) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "galleryDot";
          dot.textContent = two(n + 1);
          dot.setAttribute(
            "aria-label",
            "Show image " + (n + 1) + ": " + (slides[n].dataset.label || "")
          );
          if (n === 0) dot.setAttribute("aria-current", "true");
          dot.addEventListener("click", function () {
            show(n);
          });
          dotsBox.appendChild(dot);
          dots.push(dot);
        })(i);
      }

      prevBtn.addEventListener("click", function () {
        show(index - 1);
      });
      nextBtn.addEventListener("click", function () {
        show(index + 1);
      });

      gallery.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          show(index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          show(index + 1);
        }
      });

      var startX = 0;
      var startY = 0;
      var tracking = false;

      stage.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        startX = event.clientX;
        startY = event.clientY;
        tracking = true;
      });

      stage.addEventListener("pointercancel", function () {
        tracking = false;
      });

      stage.addEventListener("pointerup", function (event) {
        if (!tracking) return;
        tracking = false;
        var dx = event.clientX - startX;
        var dy = event.clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) show(index + 1);
          else show(index - 1);
        }
      });

      slides[0].dataset.ready = "1";
      slides[0].classList.add("is-active");
      if (label) label.textContent = slides[0].dataset.label || "";
      if (currentEl) currentEl.textContent = "01";
      if (status) {
        status.textContent =
          "Image 1 of " +
          slides.length +
          ": " +
          (slides[0].dataset.label || "");
      }

      controls.hidden = false;
      gallery.tabIndex = 0;
      gallery.setAttribute("data-gallery-ready", "true");
      if (totalEl) totalEl.textContent = two(slides.length);
      preload(1);
    }
  }

  var form = document.querySelector("[data-waitlist-form]");
  if (!form) return;

  var wrap = document.querySelector("[data-form-wrap]");
  var success = document.querySelector("[data-success]");
  var lead = document.querySelector("[data-success-lead]");
  var member = document.querySelector("[data-member]");
  var banner = form.querySelector("[data-form-error]");
  var button = form.querySelector('button[type="submit"]');
  var idle = button.textContent;
  var fields = {
    whatsapp: document.getElementById("whatsapp"),
    email: document.getElementById("email"),
    consent: form.querySelector('input[name="consent"]'),
  };

  function reveal(memberNo, duplicate) {
    member.textContent = String(memberNo).padStart(4, "0");
    lead.textContent = duplicate ? "You're already on the list." : "You're in.";
    wrap.hidden = true;
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus();
  }

  // A reload after a successful fetch keeps the member number on screen.
  var query = new URLSearchParams(location.search);
  var remembered = query.get("member");
  if (query.get("joined") === "1" && remembered && /^\d{1,7}$/.test(remembered)) {
    reveal(remembered, query.get("dup") === "1");
    return;
  }

  function clearErrors() {
    banner.hidden = true;
    ["whatsapp", "email", "consent"].forEach(function (name) {
      var slot = document.getElementById(name + "-error");
      slot.hidden = true;
      slot.textContent = "";
      fields[name].removeAttribute("aria-invalid");
    });
  }

  function showErrors(errors) {
    Object.keys(errors).forEach(function (name) {
      var slot = document.getElementById(name + "-error");
      if (!slot) return;
      slot.textContent = errors[name];
      slot.hidden = false;
      if (fields[name]) fields[name].setAttribute("aria-invalid", "true");
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (button.disabled) return;

    clearErrors();
    button.disabled = true;
    button.textContent = "Joining…";

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          showErrors(result.data.errors || {});
          banner.textContent =
            result.data.message || "Check the fields above and try again.";
          banner.hidden = false;
          button.disabled = false;
          button.textContent = idle;
          return;
        }

        reveal(result.data.memberNo, result.data.duplicate);

        var url = new URL(location.href);
        url.search = "?joined=1&member=" + result.data.memberNo;
        if (result.data.duplicate) url.search += "&dup=1";
        history.replaceState(null, "", url);
      })
      .catch(function () {
        banner.textContent =
          "We could not reach the list. Check your connection and try again.";
        banner.hidden = false;
        button.disabled = false;
        button.textContent = idle;
      });
  });
})();
