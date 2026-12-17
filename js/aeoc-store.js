/* AE-OC truck sub box store (shop.html). Settings: js/aeoc-products.js
   Level 1 / 2: buy online, only for listed crew-cab trucks 2008–2027.
     - older truck  -> contact request (no payment)
     - other truck / other cab -> special order request (no payment)
   Level 2+ / 3: always a special order request.
   Every submission goes to the Google Sheet first; online buys then go to Stripe. */
(function () {
  "use strict";
  var S = window.AE_STORE;
  var root = document.getElementById("ae-store");
  if (!S || !root) return;

  var SHEET_URL = "https://script.google.com/macros/s/AKfycbxDXpZmNTgnvFlNxPuWNRU7hrXfkjDxdX14GZQWpXBEx1OPiUiq9jNwVn6Oyp-hadI8/exec";
  var B = S.buyOnline;
  var OTHER = "Other model (special order)";
  var OLDER = (B.minYear - 1) + " or older";
  var money = function (n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; };
  var options = function (list, ph) {
    return '<option value="">' + ph + "</option>" + list.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("");
  };
  var qs = new URLSearchParams(location.search);
  var startId = S.products.some(function (p) { return p.id === qs.get("level"); }) ? qs.get("level") : "level-1";
  var years = [];
  for (var y = B.maxYear; y >= B.minYear; y--) years.push(String(y));
  years.push(OLDER);
  var states = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

  root.innerHTML =
    '<div class="ae-pdp">' +
      '<div class="ae-pdp-media"><div class="ae-pdp-main"><img id="pdp-main" src="" alt="Truck sub box" /></div>' +
        '<div class="ae-pdp-thumbs" id="pdp-thumbs"></div>' +
        '<div class="ae-style-compare" id="style-compare" hidden></div></div>' +
      '<form class="ae-pdp-info" id="ae-order" novalidate>' +
        '<h1 id="pdp-title"></h1>' +
        '<p class="ae-pdp-fit" id="pdp-fit"></p>' +
        '<p class="ae-pdp-price" id="pdp-price"></p>' +
        '<div id="style-wrap" hidden><p class="ae-pdp-label">Box Style</p><div class="ae-style-pills" id="pdp-styles"></div></div>' +

        '<p class="ae-pdp-label">1. Choose Your Level</p>' +
        '<div class="ae-levels">' + S.products.map(function (p) {
          return '<label class="ae-level"><input type="radio" name="level" value="' + p.id + '"' + (p.id === startId ? " checked" : "") + " />" +
            '<span class="ae-level-box"><span class="ae-level-top"><b>' + esc(p.name) + "</b><em>" + (p.special ? "Special Order" : money(p.price)) + "</em></span>" +
            '<span class="ae-level-feats">' + p.features.map(function (f) { return '<span><i class="fa fa-check"></i> ' + esc(f) + "</span>"; }).join("") + "</span></span></label>";
        }).join("") + "</div>" +

        '<p class="ae-pdp-label">2. Your Truck</p>' +
        '<div class="ae-pdp-row ae-row-3">' +
          '<label>Year *<select name="year" required>' + options(years, "Select Year") + "</select></label>" +
          '<label>Make *<select name="make" required>' + options(Object.keys(B.trucks), "Select Make") + "</select></label>" +
          '<label>Model *<select name="model" required disabled><option value="">Select Model</option></select></label>' +
        "</div>" +
        '<div class="ae-pdp-row ae-row-1" id="other-row" hidden>' +
          '<label>Model *<input name="model_other" placeholder="Type your model" /></label>' +
        "</div>" +
        '<div class="ae-pdp-row" id="exact-year-row" hidden>' +
          '<label>Exact Year *<input name="year_exact" inputmode="numeric" maxlength="4" placeholder="e.g. 2005" /></label>' +
        "</div>" +
        '<div class="ae-pdp-row ae-row-3">' +
          '<label>Cab Style *<select name="cab" required>' + options(S.cabs, "Select Cab") + "</select></label>" +
          '<label>Woofer Size *<select name="size" required>' + options(S.wooferSizes, "Select Size") + "</select></label>" +
          '<label>How Many Woofers *<select name="woofers" required>' + options(S.wooferCounts, "Select") + "</select></label>" +
        "</div>" +
        '<div class="ae-notice" id="pdp-notice" hidden></div>' +

        '<p class="ae-pdp-label">3. Contact &amp; Shipping</p>' +
        '<div class="ae-pdp-row">' +
          '<label>Full Name *<input name="name" autocomplete="name" required /></label>' +
          '<label>Phone *<input name="phone" type="tel" autocomplete="tel" required /></label>' +
        "</div>" +
        '<div class="ae-pdp-row ae-row-1"><label>Email *<input name="email" type="email" autocomplete="email" required /></label></div>' +
        '<div class="ae-pdp-row ae-row-1"><label>Street Address *<input name="address1" autocomplete="address-line1" required /></label></div>' +
        '<div class="ae-pdp-row ae-row-1"><label>Apt, Suite, Unit<input name="address2" autocomplete="address-line2" /></label></div>' +
        '<div class="ae-pdp-row ae-row-3">' +
          '<label>City *<input name="city" autocomplete="address-level2" required /></label>' +
          '<label>State *<select name="state" autocomplete="address-level1" required>' + options(states, "State") + "</select></label>" +
          '<label>ZIP *<input name="zip" autocomplete="postal-code" inputmode="numeric" required /></label>' +
        "</div>" +
        '<div class="ae-pdp-row ae-row-1"><label>Questions or Notes<textarea name="notes" placeholder="Anything we should know — sub brand, colors, logo, questions…"></textarea></label></div>' +
        '<div class="ae-hp" aria-hidden="true"><input type="text" name="honeypot" tabindex="-1" autocomplete="off" /></div>' +

        '<div class="ae-summary" id="pdp-summary"></div>' +
        '<button class="ae-btn ae-btn-block" type="submit" id="pdp-checkout"></button>' +
        '<p class="ae-pdp-secure" id="pdp-secure"></p>' +
        '<div class="ae-form-status" id="pdp-status" aria-live="polite"></div>' +
        '<ul class="ae-pdp-trust"><li><i class="fa fa-truck"></i> Flat ' + money(S.shipping) + " shipping on Level 1 &amp; 2</li>" +
          '<li><i class="fa fa-wrench"></i> Built to order in Huntington Beach, CA</li>' +
          '<li><i class="fa fa-phone"></i> Questions? Call <a href="tel:+17148488489">(714) 848-8489</a></li></ul>' +
      "</form>" +
    "</div>";

  var form = document.getElementById("ae-order");
  var main = document.getElementById("pdp-main");
  var thumbs = document.getElementById("pdp-thumbs");
  var makeSel = form.make, modelSel = form.model;
  var status = document.getElementById("pdp-status");
  var val = function (n) { return (form[n] && form[n].value || "").trim(); };

  var product = function () {
    var id = form.querySelector('input[name="level"]:checked').value;
    return S.products.filter(function (p) { return p.id === id; })[0];
  };

  var blocked = function () {
    var m = (modelSel.value === OTHER ? val("model_other") : modelSel.value).toLowerCase();
    return (S.noBuild || []).some(function (x) { return m.indexOf(x.toLowerCase()) !== -1; });
  };

  /* What happens on submit: "buy" | "special" | "contact" | "blocked" */
  var mode = function () {
    var p = product();
    if (blocked()) return "blocked";
    if (p.special) return "special";
    if (val("year") === OLDER) return "contact";
    if (modelSel.value === OTHER) return "special";
    return "buy";
  };
  var linkFor = function (p) { return p.id === "level-2" ? S.stripe.level2 : S.stripe.level1; };

  var style = function () {
    var p = product();
    if (!p.styles) return null;
    var el = form.querySelector('input[name="style"]:checked');
    return p.styles.filter(function (x) { return el && x.id === el.value; })[0] || p.styles[0];
  };
  var fillSelect = function (sel, list, ph) {
    var keep = sel.value;
    sel.innerHTML = options(list, ph);
    if (list.indexOf(keep) !== -1) sel.value = keep;
  };
  var drawWoofers = function () {
    var st = style();
    var sizes = st ? Object.keys(st.woofers) : S.wooferSizes;
    fillSelect(form.size, sizes, "Select Size");
    if (sizes.length === 1) form.size.value = sizes[0];
    var counts = st ? (st.woofers[form.size.value] || []) : S.wooferCounts;
    fillSelect(form.woofers, counts, st && !form.size.value ? "Pick size first" : "Select");
    form.woofers.disabled = !!st && !form.size.value;
  };
  var styleImages = function (st) {
    return (st.byMake && st.byMake[form.make.value]) || st.images;
  };
  var styleSpec = function (st) {
    return Object.keys(st.woofers).map(function (sz) {
      var c = st.woofers[sz]; return sz + " (" + (c.length > 1 ? c[0] + "–" + c[c.length - 1] : c[0]) + ")";
    }).join(" or ");
  };
  var pickStyle = function (id) {
    var r = form.querySelector('input[name="style"][value="' + id + '"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event("change")); }
  };
  var drawStyles = function () {
    var p = product(), wrap = document.getElementById("style-wrap"), cmp = document.getElementById("style-compare");
    wrap.hidden = cmp.hidden = !p.styles;
    if (!p.styles) return;
    var cur = (style() || p.styles[0]).id;
    document.getElementById("pdp-styles").innerHTML = p.styles.map(function (st) {
      return '<label class="ae-pill"><input type="radio" name="style" value="' + st.id + '"' + (st.id === cur ? " checked" : "") + " />" +
        "<span><b>" + esc(st.name) + "</b><small>" + esc(styleSpec(st)) + " woofers</small></span></label>";
    }).join("");
    form.querySelectorAll('input[name="style"]').forEach(function (r) {
      r.addEventListener("change", function () { drawImages(); drawWoofers(); drawCompare(); });
    });
    drawCompare();
  };
  var drawCompare = function () {
    var p = product(), cmp = document.getElementById("style-compare");
    if (!p.styles) return;
    var cur = style().id;
    var mk = form.make.value, hasMk = p.styles.some(function (st) { return st.byMake && st.byMake[mk]; });
    cmp.innerHTML = '<p class="ae-pdp-label">' + esc(p.name) + ' Box Styles' + (hasMk ? " — " + esc(mk) : "") + '</p>' + p.styles.map(function (st) {
      return '<div class="ae-cmp' + (st.id === cur ? " is-active" : "") + '">' +
        '<div class="ae-cmp-head"><b>' + esc(st.name) + "</b><span>" + esc(st.desc) + " · " + esc(styleSpec(st)) + " woofers</span>" +
        (st.id === cur ? '<em>Selected</em>' : '<button type="button" data-style="' + st.id + '">Choose</button>') + "</div>" +
        '<div class="ae-cmp-imgs">' + styleImages(st).slice(0, 4).map(function (src) {
          return '<button type="button" data-img="' + esc(src) + '" data-for="' + st.id + '"><img src="' + esc(src) + '" alt="' + esc(st.name) + ' sub box" loading="lazy" /></button>';
        }).join("") + "</div></div>";
    }).join("");
    cmp.querySelectorAll("button[data-style]").forEach(function (b) { b.addEventListener("click", function () { pickStyle(b.dataset.style); }); });
    cmp.querySelectorAll("button[data-img]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.for !== style().id) pickStyle(b.dataset.for);
        setMain(b.dataset.img);
        window.scrollTo({ top: main.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
      });
    });
  };

  var setMain = function (src) {
    main.src = src;
    thumbs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-active", b.dataset.src === src); });
  };

  var drawImages = function () {
    var p = product();
    document.getElementById("pdp-title").textContent = p.title;
    var st = style();
    var imgs = st && styleImages(st).length ? styleImages(st) : p.images;
    thumbs.innerHTML = imgs.map(function (s) {
      return '<button type="button" data-src="' + esc(s) + '"><img src="' + esc(s) + '" alt="" loading="lazy" /></button>';
    }).join("");
    thumbs.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { setMain(b.dataset.src); }); });
    setMain(imgs[0]);
  };

  var update = function () {
    var p = product(), m = mode();
    var makes = Object.keys(B.trucks).join(", ").replace(/, ([^,]*)$/, " & $1");
    document.getElementById("pdp-fit").innerHTML = p.special
      ? "Any truck · Built to order in Huntington Beach"
      : esc(B.minYear + "–" + B.maxYear + " · Crew, Regular or Single Cab · " + makes.replace("Chevrolet", "Chevrolet Silverado").replace("Dodge", "Dodge Ram").replace("Toyota", "Toyota Tacoma"));
    document.getElementById("pdp-price").innerHTML = p.special
      ? 'Special Order <small>— custom built, we\'ll confirm details &amp; pricing with you</small>'
      : money(p.price) + " <small>+ " + money(S.shipping) + " shipping</small>";

    // other make/model fields, exact year
    document.getElementById("other-row").hidden = modelSel.value !== OTHER;
    document.getElementById("exact-year-row").hidden = val("year") !== OLDER;

    // notice
    var note = document.getElementById("pdp-notice");
    var msg = "";
    note.classList.toggle("is-stop", m === "blocked");
    if (m === "blocked") {
      msg = '<i class="fa fa-ban"></i> <strong>Sorry — we don\'t build sub boxes for the ' + esc(makeSel.value) + " Avalanche.</strong> " +
        'Questions? Call <a href="tel:+17148488489">(714) 848-8489</a>.';
    } else if (!p.special && m === "contact") {
      msg = '<i class="fa fa-info-circle"></i> <strong>' + esc(p.name) + " online orders are for " + B.minYear + "–" + B.maxYear + " trucks.</strong> " +
        "For " + esc(OLDER) + " trucks, please contact us — send your info below or call " +
        '<a href="tel:+17148488489">(714) 848-8489</a>.';
    } else if (!p.special && m === "special") {
      msg = '<i class="fa fa-star"></i> <strong>This truck is a special order.</strong> ' + esc(p.name) +
        " online orders are for " + B.minYear + "–" + B.maxYear + " " + esc(makes.replace("Chevrolet", "Chevrolet Silverado").replace("Dodge", "Dodge Ram").replace("Toyota", "Toyota Tacoma")) + " trucks" +
        ". Send your info below and we'll contact you to confirm your build and price.";
    }
    note.innerHTML = msg;
    note.hidden = !msg;

    // summary + button
    var sum = document.getElementById("pdp-summary");
    sum.hidden = m !== "buy";
    if (m === "buy") sum.innerHTML =
      "<div><span>" + esc(p.title) + "</span><span>" + money(p.price) + "</span></div>" +
      "<div><span>Shipping</span><span>" + money(S.shipping) + "</span></div>" +
      '<div class="ae-summary-total"><span>Total</span><span>' + money(p.price + S.shipping) + "</span></div>";
    var hasLink = m === "buy" && !!linkFor(p);
    var btnEl = document.getElementById("pdp-checkout");
    btnEl.disabled = m === "blocked";
    btnEl.innerHTML =
      m === "blocked" ? "Not Available for This Truck" :
      m === "contact" ? "Send My Info — Contact Me" :
      m === "special" ? "Submit Special Order Request" :
      hasLink ? '<i class="fa fa-lock"></i> Continue to Secure Checkout' : "Place Order";
    document.getElementById("pdp-secure").textContent =
      m === "blocked" ? "" :
      m === "contact" ? "We'll reach out to talk about your truck." :
      m === "special" ? "Special orders are custom built. We'll contact you to confirm every detail and your price before we build." :
      hasLink ? "Payment is handled securely by Stripe on the next page." :
      "We'll call you to confirm your order and take payment.";
  };

  form.querySelectorAll('input[name="level"]').forEach(function (r) {
    r.addEventListener("change", function () { drawStyles(); drawImages(); drawWoofers(); update(); });
  });
  makeSel.addEventListener("change", function () {
    var m = makeSel.value;
    modelSel.innerHTML = '<option value="">Select Model</option>';
    modelSel.disabled = !m;
    if (B.trucks[m]) B.trucks[m].concat([OTHER]).forEach(function (x) {
      var o = document.createElement("option"); o.textContent = x; modelSel.appendChild(o);
    });
    update();
    if (product().styles) { drawImages(); drawCompare(); }
  });
  modelSel.addEventListener("change", function () { update(); if (modelSel.value === OTHER) form.model_other.focus(); });
  form.year.addEventListener("change", update);
  form.cab.addEventListener("change", update);
  form.size.addEventListener("change", drawWoofers);
  form.model_other.addEventListener("input", update);

  // Prefill from the homepage finder, e.g. shop.html?year=2024&make=Ford&model=F-150
  if (years.indexOf(qs.get("year")) !== -1) form.year.value = qs.get("year");
  else if (qs.get("year") && +qs.get("year") < B.minYear) { form.year.value = OLDER; form.year_exact.value = qs.get("year"); }
  if (qs.get("make")) {
    if (B.trucks[qs.get("make")]) {
      makeSel.value = qs.get("make");
      makeSel.dispatchEvent(new Event("change"));
      if (B.trucks[qs.get("make")].indexOf(qs.get("model")) !== -1) modelSel.value = qs.get("model");
      else if (qs.get("model")) { modelSel.value = OTHER; form.model_other.value = qs.get("model"); }
    }
  }
  drawStyles();
  drawImages();
  drawWoofers();
  update();

  var orderId = function () {
    var d = new Date();
    return "AE" + String(d.getFullYear()).slice(2) + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) +
      "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (val("honeypot")) return;
    form.querySelectorAll(".is-invalid").forEach(function (el) { el.classList.remove("is-invalid"); });

    if (mode() === "blocked") return;
    var make = makeSel.value;
    var model = modelSel.value === OTHER ? val("model_other") : modelSel.value;
    var year = val("year") === OLDER ? val("year_exact") : val("year");
    var missing = [];
    var need = function (el, ok) { if (!ok) { el.classList.add("is-invalid"); missing.push(el); } };
    need(form.year, val("year"));
    if (val("year") === OLDER) need(form.year_exact, /^(19|20)\d\d$/.test(year));
    need(makeSel, makeSel.value);
    if (makeSel.value) need(modelSel, modelSel.value);
    if (modelSel.value === OTHER) need(form.model_other, model);
    ["cab", "woofers", "size", "name", "phone", "address1", "city", "state", "zip"].forEach(function (n) { need(form[n], val(n)); });
    need(form.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email")));
    if (missing.length) {
      status.textContent = "Please fill in the highlighted fields.";
      missing[0].focus();
      return;
    }
    status.textContent = "";

    var p = product(), m = mode();
    var id = orderId();
    var truck = year + " " + make + " " + model + " (" + val("cab") + ")";
    var ship = val("name") + "\n" + val("address1") + (val("address2") ? ", " + val("address2") : "") + "\n" +
      val("city") + ", " + val("state") + " " + val("zip");
    var link = m === "buy" ? linkFor(p) : "";
    var label = m === "buy" ? "SUB BOX ORDER" : m === "special" ? "SPECIAL ORDER" : "CONTACT REQUEST (older truck)";

    var fd = new FormData();
    fd.append("username", val("name"));
    fd.append("email", val("email"));
    fd.append("phone", val("phone"));
    fd.append("subject", label + " " + id + ": " + p.name + (style() ? " " + style().name : "") + " – " + truck);
    fd.append("message",
      "Request: " + label + " " + id +
      "\nLevel: " + p.title + " (" + p.features.join(", ") + ")" +
      "\nTruck: " + truck +
      (style() ? "\nBox style: " + style().name : "") +
      "\nWoofers: " + val("woofers") + " x " + val("size") +
      "\nPrice: " + (m === "buy" ? money(p.price) + " + " + money(S.shipping) + " shipping = " + money(p.price + S.shipping) : "TO BE CONFIRMED WITH CUSTOMER") +
      "\nShip to:\n" + ship +
      "\nQuestions/Notes: " + (val("notes") || "—") +
      "\nNext step: " + (m !== "buy" ? "CALL CUSTOMER" : link ? "customer sent to Stripe checkout" : "CALL CUSTOMER TO TAKE PAYMENT"));

    var btn = document.getElementById("pdp-checkout");
    btn.disabled = true;
    status.textContent = "Sending…";

    var timeout = new Promise(function (resolve) { setTimeout(resolve, 8000); });
    Promise.race([fetch(SHEET_URL, { method: "POST", body: fd }), timeout])
      .catch(function () { /* continue; the order number ties it together */ })
      .then(function () {
        if (link) {
          window.location.href = link + (link.indexOf("?") === -1 ? "?" : "&") +
            "client_reference_id=" + encodeURIComponent(id) +
            "&prefilled_email=" + encodeURIComponent(val("email"));
          return;
        }
        var first = esc(val("name").split(" ")[0]);
        var heads = { buy: "Order Received!", special: "Special Order Request Received!", contact: "Thanks — We'll Be in Touch!" };
        var next = {
          buy: "We'll call you at " + esc(val("phone")) + " shortly to confirm the details and take payment.",
          special: "We'll call you at " + esc(val("phone")) + " to go over the details and confirm your price before we build.",
          contact: "We'll call you at " + esc(val("phone")) + " to talk about the best option for your " + esc(year) + " truck."
        };
        root.innerHTML = '<div class="ae-thanks"><i class="fa fa-check-circle"></i><h2>' + heads[m] + "</h2>" +
          "<p>Thanks, " + first + ". Your reference number is <strong>" + esc(id) + "</strong>.</p>" +
          "<p>" + esc(p.title) + (style() ? " (" + esc(style().name) + ")" : "") + " for your " + esc(truck) + " — " + esc(val("woofers")) + " × " + esc(val("size")) + " woofers" +
          (m === "buy" ? ". Total " + money(p.price + S.shipping) + "." : ".") + "</p>" +
          "<p>" + next[m] + "</p>" +
          '<a class="ae-btn" href="index.html">Back to Home</a></div>';
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
  });
})();
