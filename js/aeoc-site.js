/* AE-OC shared site behaviour: dropdown nav, mobile menu, search,
   back-to-top, vehicle finder, and form prefill from the finder. */
(function () {
  "use strict";

  var header = document.getElementById("ae-header");
  var mobileQuery = window.matchMedia("(max-width: 1040px)");

  /* ---------- Dropdown menus ---------- */
  if (header) {
    var items = header.querySelectorAll(".ae-has-drop");
    var closeAll = function (except) {
      items.forEach(function (li) {
        if (li !== except) {
          li.classList.remove("is-open");
          li.querySelector("button").setAttribute("aria-expanded", "false");
        }
      });
    };
    items.forEach(function (li) {
      var btn = li.querySelector("button");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !li.classList.contains("is-open");
        closeAll(li);
        li.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) closeAll();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });

    // On desktop, hover handles showing; clear click-state when mouse leaves
    items.forEach(function (li) {
      li.addEventListener("mouseleave", function () {
        if (!mobileQuery.matches) {
          li.classList.remove("is-open");
          li.querySelector("button").setAttribute("aria-expanded", "false");
        }
      });
    });

    /* ---------- Mobile burger ---------- */
    var burger = document.getElementById("ae-burger");
    if (burger) {
      burger.addEventListener("click", function () {
        var open = !header.classList.contains("menu-open");
        header.classList.toggle("menu-open", open);
        burger.setAttribute("aria-expanded", String(open));
        burger.innerHTML = open ? '<i class="fa fa-times"></i>' : '<i class="fa fa-bars"></i>';
        if (!open) closeAll();
      });
    }

    // Close mobile menu when following an in-page link
    header.querySelectorAll(".ae-menu a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("menu-open");
        if (burger) burger.innerHTML = '<i class="fa fa-bars"></i>';
      });
    });
  }

  /* ---------- Site search ---------- */
  var pages = [
    ["All Upgrade Packages", "services.html", "kits packages services"],
    ["Kit Level 1", "package-1.html", "bass subwoofer amp kit"],
    ["Kit Level 2", "package-2.html", "led lighting kit"],
    ["Kit Level 2+ (Mesh)", "package-3.html", "grill mesh kit"],
    ["Kit Level 3", "package-4.html", "clear enclosure acrylic kit"],
    ["Custom Luxury Service", "package-5.html", "custom luxury trunk build"],
    ["Add-Ons & More Services", "package-6.html", "dsp tuning speakers add ons"],
    ["Book an Appointment / Free Quote", "appointment.html", "quote book appointment schedule"],
    ["Our Technology", "tech.html", "cnc laser 3d printing scanning"],
    ["Our Process", "process.html", "how it works process"],
    ["Projects Gallery", "project.html", "gallery work builds photos"],
    ["Digital Fabrication Class", "fabClass.html#class", "training class course scanning reverse engineering"],
    ["About Us", "about.html", "history mission company"],
    ["Contact Us", "contact.html", "phone email address hours"],
    ["FAQ", "faq.html", "questions help"],
    ["Terms & Conditions", "terms.html", "legal terms"],
    ["Privacy Policy", "privacy.html", "privacy"]
  ];
  var overlay = document.getElementById("ae-search");
  var input = document.getElementById("ae-search-input");
  var results = document.getElementById("ae-search-results");
  var render = function (q) {
    q = (q || "").toLowerCase().trim();
    var list = pages.filter(function (p) {
      return !q || (p[0] + " " + p[2]).toLowerCase().indexOf(q) !== -1;
    });
    results.innerHTML = "";
    list.forEach(function (p) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = p[1];
      a.textContent = p[0];
      li.appendChild(a);
      results.appendChild(li);
    });
    if (!list.length) results.innerHTML = '<li><a href="contact.html">No matches — contact us<small>we can help</small></a></li>';
  };
  if (overlay && input) {
    var openSearch = function () {
      overlay.classList.add("is-open");
      render("");
      setTimeout(function () { input.focus(); }, 30);
    };
    var closeSearch = function () { overlay.classList.remove("is-open"); input.value = ""; };
    document.getElementById("ae-search-open").addEventListener("click", openSearch);
    document.getElementById("ae-search-close").addEventListener("click", closeSearch);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSearch(); });
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = results.querySelector("a");
        if (first) window.location.href = first.href;
      }
    });
  }

  /* ---------- Back to top + year ---------- */
  var topBtn = document.getElementById("ae-top");
  if (topBtn) {
    window.addEventListener("scroll", function () {
      topBtn.classList.toggle("is-visible", window.scrollY > 500);
    }, { passive: true });
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
  document.querySelectorAll(".ae-year").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Vehicle finder (homepage) ----------
     Search sends people to the appointment / quote form with their vehicle
     filled in. Vehicles listed in js/aeoc-products.js go to their sub box page. */
  var finder = document.getElementById("ae-finder");
  if (finder) {
    var CAT = window.AE_CATALOG || { vehicles: [] };
    var VEHICLES = {   // trucks only (no Avalanche)
      "Chevrolet": ["Silverado 1500", "Silverado 2500HD", "Silverado 3500HD", "Colorado"],
      "Dodge": ["Ram 1500", "Ram 2500", "Ram 3500"],
      "Ford": ["F-150", "F-150 Raptor", "F-250 Super Duty", "F-350 Super Duty"],
      "GMC": ["Sierra 1500", "Sierra 2500HD", "Sierra 3500HD", "Canyon", "Hummer EV Pickup"],
      "Jeep": ["Gladiator"],
      "Tesla": ["Cybertruck"],
      "Toyota": ["Tacoma", "Tundra"]
    };
    // add any catalog vehicles not already in the list
    CAT.vehicles.forEach(function (v) {
      VEHICLES[v.make] = VEHICLES[v.make] || [];
      if (VEHICLES[v.make].indexOf(v.model) === -1) VEHICLES[v.make].push(v.model);
    });
    var OTHER = "Other / Not Listed";
    var LEVEL_IDS = { "Kit Level 1": "level-1", "Kit Level 2": "level-2", "Kit Level 2+": "level-2plus", "Kit Level 3": "level-3" };
    var yearSel = finder.querySelector('[name="year"]');
    var makeSel = finder.querySelector('[name="make"]');
    var modelSel = finder.querySelector('[name="model"]');
    var upSel = finder.querySelector('[name="upgrade"]');
    var msg = document.getElementById("ae-finder-msg");
    var opt = function (sel, v, label) {
      var o = document.createElement("option");
      o.value = v; o.textContent = label || v; sel.appendChild(o);
    };
    var reset = function (sel, label) { sel.innerHTML = ""; opt(sel, "", label); };

    var init = function () {
      reset(yearSel, "Select Year");
      for (var y = new Date().getFullYear() + 1; y >= 1990; y--) opt(yearSel, String(y));
      reset(makeSel, "Select Make"); reset(modelSel, "Select Model");
      makeSel.disabled = true; modelSel.disabled = true;
    };
    init();

    yearSel.addEventListener("change", function () {
      reset(makeSel, "Select Make"); reset(modelSel, "Select Model");
      modelSel.disabled = true; makeSel.disabled = !yearSel.value;
      if (!yearSel.value) return;
      Object.keys(VEHICLES).sort().forEach(function (m) { opt(makeSel, m); });
      opt(makeSel, OTHER);
    });
    makeSel.addEventListener("change", function () {
      reset(modelSel, "Select Model");
      modelSel.disabled = !makeSel.value;
      if (!makeSel.value) return;
      if (makeSel.value === OTHER) { opt(modelSel, OTHER); modelSel.value = OTHER; return; }
      VEHICLES[makeSel.value].forEach(function (m) { opt(modelSel, m); });
    });

    finder.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!yearSel.value || !makeSel.value || !modelSel.value) {
        msg.textContent = "Please pick your year, make and model.";
        return;
      }
      msg.textContent = "";
      var y = +yearSel.value;
      var match = CAT.vehicles.filter(function (v) {
        return v.make === makeSel.value && v.model === modelSel.value && y >= v.years[0] && y <= v.years[1];
      })[0];
      if (match) {
        var url = "subbox.html?id=" + encodeURIComponent(match.id) + "&year=" + y;
        if (LEVEL_IDS[upSel.value]) url += "&level=" + LEVEL_IDS[upSel.value];
        window.location.href = url;
        return;
      }
      // Trucks + Level 1 / Level 2 -> buy online
      var STORE = window.AE_STORE;
      var lvl = { "Kit Level 1": "level-1", "Kit Level 2": "level-2" }[upSel.value];
      if (STORE && lvl && STORE.buyOnline && STORE.buyOnline.trucks[makeSel.value]) {
        window.location.href = "shop.html?" + new URLSearchParams({
          level: lvl, year: yearSel.value, make: makeSel.value, model: modelSel.value
        }).toString();
        return;
      }
      var params = new URLSearchParams({ vehicle_year: yearSel.value });
      if (makeSel.value !== OTHER) {
        params.set("vehicle_make", makeSel.value);
        params.set("vehicle_model", modelSel.value);
      }
      if (upSel.value) params.set("service", upSel.value);
      window.location.href = "appointment.html?" + params.toString();
    });
    finder.addEventListener("reset", function () { setTimeout(function () { init(); msg.textContent = ""; }, 0); });
  }

  /* ---------- Prefill forms from finder (appointment page) ---------- */
  var qs = new URLSearchParams(window.location.search);
  ["vehicle_year", "vehicle_make", "vehicle_model"].forEach(function (k) {
    var v = qs.get(k);
    if (!v) return;
    document.querySelectorAll('input[name="' + k + '"]').forEach(function (el) { if (!el.value) el.value = v; });
  });
  var svc = qs.get("service");
  if (svc) {
    document.querySelectorAll('input[name="services"]').forEach(function (el) {
      if (el.value === svc) el.checked = true;
    });
  }
})();
