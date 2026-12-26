/* Storefront logic. You do not need to edit this file for a new shop. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var config = window.SHOP_CONFIG;

  if (!config) {
    $("grid").textContent = "The shop settings did not load. Check config.js for a missing quote or comma.";
    return;
  }

  var shopName = String(config.shopName || "Our Shop");
  var currency = String(config.currency || "");
  var phone = String(config.whatsappNumber || "").replace(/\D/g, "");
  var cards = [];
  var activeCategory = "";
  var toastTimer;

  /* ---------- Small helpers ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function clean(value) {
    return String(value === undefined || value === null ? "" : value).trim();
  }

  function toast(message) {
    clearTimeout(toastTimer);
    $("toast").textContent = message;
    toastTimer = setTimeout(function () { $("toast").textContent = ""; }, 3500);
  }

  /* ---------- Theme ---------- */

  function applyTheme(color) {
    var hex = clean(color);
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return;
    if (hex.length === 4) hex = "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];

    var rgb = [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); });
    var linear = rgb.map(function (v) {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    var luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    // Choose white or dark text, whichever is easier to read on this colour.
    var useWhite = 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.064;
    // The second awning stripe moves away from the text colour, so text stays readable.
    var target = useWhite ? 0 : 255;
    var stripe = "rgb(" + rgb.map(function (v) {
      return Math.round(v + (target - v) * 0.14);
    }).join(",") + ")";

    var root = document.documentElement.style;
    root.setProperty("--theme", hex);
    root.setProperty("--theme-stripe", stripe);
    root.setProperty("--on-theme", useWhite ? "#ffffff" : "#18211d");
    document.querySelector('meta[name="theme-color"]').content = hex;
  }

  /* ---------- Header and footer ---------- */

  function fillShopDetails() {
    document.title = shopName + " | Order on WhatsApp";
    $("shop-name").textContent = shopName;
    $("footer-name").textContent = shopName;
    $("tagline").textContent = clean(config.tagline);

    var logo = $("logo");
    var initial = Array.from(shopName)[0] || "";
    if (clean(config.logoUrl)) {
      var img = el("img");
      img.alt = "";
      img.onerror = function () { logo.textContent = initial; };
      img.src = clean(config.logoUrl);
      logo.appendChild(img);
    } else {
      logo.textContent = initial;
    }

    $("address").textContent = clean(config.address);
    $("hours").textContent = clean(config.openingHours)
      ? "Opening hours: " + clean(config.openingHours)
      : "";

    var social = config.socialLinks || {};
    [
      ["Find us on Google Maps", config.googleMapsLink],
      ["Instagram", social.instagram],
      ["Facebook", social.facebook],
      ["TikTok", social.tiktok]
    ].forEach(function (item) {
      var url = clean(item[1]);
      if (!/^https?:\/\//i.test(url)) return;
      var a = el("a", "", item[0]);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      $("links").appendChild(a);
    });
  }

  /* ---------- CSV ---------- */

  // Handles quoted fields, commas and line breaks inside quotes, and "" escapes.
  function parseCSV(text) {
    var rows = [];
    var row = [];
    var field = "";
    var quoted = false;
    text = text.replace(/^\uFEFF/, "");

    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c !== '"') field += c;
        else if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else if (c === '"' && field === "") {
        quoted = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
    if (field !== "" || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function sheetToProducts(text) {
    var rows = parseCSV(text);
    var headers = (rows.shift() || []).map(function (h) {
      return h.trim().toLowerCase().replace(/\s+/g, "_");
    });
    // A wrong link usually returns a web page, which has no such columns.
    if (headers.indexOf("name") === -1 || headers.indexOf("price") === -1) {
      throw new Error('The sheet needs "name" and "price" column headers in row 1.');
    }
    return rows.map(function (cells) {
      var product = {};
      headers.forEach(function (header, i) { product[header] = clean(cells[i]); });
      return product;
    }).filter(function (product) { return product.name; });
  }

  function loadProducts() {
    var url = clean(config.googleSheetCsvUrl);
    var fallback = (config.fallbackProducts || []).filter(function (p) { return clean(p.name); });
    if (!url) return Promise.resolve(fallback);

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 8000);

    return fetch(url, { signal: controller.signal, cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("Sheet request failed: " + response.status);
        return response.text();
      })
      .then(sheetToProducts)
      .catch(function (error) {
        console.warn("Showing fallback products.", error);
        return fallback;
      })
      .finally(function () { clearTimeout(timer); });
  }

  /* ---------- Product values ---------- */

  function formatPrice(value) {
    var raw = clean(value);
    if (!raw) return "Ask for price";
    var digits = raw
      .replace(new RegExp("^(lkr|rs\\.?)\\s*", "i"), "")
      .replace(/,/g, "")
      .replace(/\/[-=]$/, "");
    if (currency && digits.toUpperCase().indexOf(currency.toUpperCase()) === 0) {
      digits = digits.slice(currency.length).trim();
    }
    var number = Number(digits);
    if (digits === "" || !isFinite(number)) return raw;
    var decimals = Number.isInteger(number) ? 0 : 2;
    return (currency + " " + number.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })).trim();
  }

  function isInStock(value) {
    var v = clean(value).toLowerCase();
    if (/^(no|n|false|out|out of stock|sold out|unavailable)$/.test(v)) return false;
    return v === "" || !(Number(v) <= 0);
  }

  function placeholderImage(name) {
    var letter = (Array.from(name)[0] || "?").replace(/[<>&]/g, "?");
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>" +
      "<rect width='400' height='400' fill='#e8ecea'/>" +
      "<text x='200' y='250' font-family='sans-serif' font-size='150' font-weight='700' " +
      "text-anchor='middle' fill='#8a9791'>" + letter + "</text></svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  /* ---------- Ordering and sharing ---------- */

  function orderLink(product) {
    var message = [
      "Hello " + shopName + "! I would like to order:",
      "Product: " + clean(product.name),
      "Price: " + formatPrice(product.price),
      "Quantity: 1"
    ].join("\n");
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  function hashtag(text) {
    // Keeps letters, marks and numbers in any language, including Sinhala and Tamil.
    var word = clean(text).replace(/[^\p{L}\p{M}\p{N}_\u200D]+/gu, "");
    return word ? "#" + word : "";
  }

  function caption(product) {
    var tags = [hashtag(shopName), hashtag(product.category), clean(config.hashtags)]
      .filter(Boolean)
      .join(" ");
    var lines = [clean(product.name), formatPrice(product.price)];
    if (!isInStock(product.stock)) lines.push("Currently out of stock");
    lines.push("", "Order on WhatsApp: " + orderLink(product), "", tags);
    return lines.join("\n");
  }

  // Older method for browsers that block the Clipboard API.
  function copyWithTextarea(text) {
    var box = el("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (e) { copied = false; }
    box.remove();
    return copied;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return copyWithTextarea(text); }
      );
    }
    return Promise.resolve(copyWithTextarea(text));
  }

  function sharePost(product) {
    var text = caption(product);
    // Copy first: some apps (Instagram, Facebook) ignore shared text, so it can be pasted.
    copyText(text).then(function (copied) {
      toast(copied ? "Caption copied. Paste it into your post." : "This browser blocked copying.");
    });
    // Phones and tablets also get the native share sheet.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      navigator.share({ title: clean(product.name), text: text }).catch(function () {
        // The person closed the share sheet. The caption is already copied.
      });
    }
  }

  /* ---------- Product cards ---------- */

  function buildCard(product) {
    var name = clean(product.name);
    var available = isInStock(product.stock);
    var card = el("article", "card" + (available ? "" : " sold-out"));

    var photo = el("div", "photo");
    var img = el("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.width = 400;
    img.height = 400;
    img.alt = name;
    img.onerror = function () {
      img.onerror = null;
      img.src = placeholderImage(name);
    };
    img.src = clean(product.image_url) || placeholderImage(name);
    photo.appendChild(img);
    photo.appendChild(el("span", "badge" + (available ? "" : " out"), available ? "In Stock" : "Out of Stock"));
    card.appendChild(photo);

    var info = el("div", "info");
    info.appendChild(el("h2", "name", name));
    info.appendChild(el("p", "price", formatPrice(product.price)));
    if (clean(product.description)) info.appendChild(el("p", "desc", clean(product.description)));

    var actions = el("div", "actions");
    var order;
    if (available) {
      order = el("a", "btn order", "Order on WhatsApp");
      order.href = orderLink(product);
      order.target = "_blank";
      order.rel = "noopener noreferrer";
    } else {
      order = el("button", "btn order", "Order on WhatsApp");
      order.type = "button";
      order.disabled = true;
    }
    var share = el("button", "btn share", "Share / Copy Post");
    share.type = "button";
    share.onclick = function () { sharePost(product); };

    actions.appendChild(order);
    actions.appendChild(share);
    info.appendChild(actions);
    card.appendChild(info);
    return card;
  }

  /* ---------- Search and filters ---------- */

  function filterCards() {
    var words = $("search").value.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;

    cards.forEach(function (item) {
      var match = (!activeCategory || item.category === activeCategory) &&
        words.every(function (word) { return item.text.indexOf(word) !== -1; });
      item.node.hidden = !match;
      if (match) shown++;
    });

    $("count").textContent = shown + (shown === 1 ? " product" : " products") + " shown";
    $("empty").hidden = shown > 0;
    $("empty-text").textContent = cards.length
      ? "No products match your search."
      : "No products are listed yet. Please check back soon.";
    $("reset").hidden = cards.length === 0;
  }

  function selectCategory(key) {
    activeCategory = key;
    Array.from($("pills").children).forEach(function (pill) {
      pill.setAttribute("aria-pressed", String(pill.dataset.key === key));
    });
    filterCards();
  }

  function buildPills(products) {
    var categories = new Map(); // "spices" -> "Spices"
    products.forEach(function (p) {
      var label = clean(p.category);
      if (label && !categories.has(label.toLowerCase())) categories.set(label.toLowerCase(), label);
    });
    if (!categories.size) return;

    [["", "All"]].concat(Array.from(categories)).forEach(function (entry) {
      var pill = el("button", "pill", entry[1]);
      pill.type = "button";
      pill.dataset.key = entry[0];
      pill.setAttribute("aria-pressed", String(entry[0] === ""));
      pill.onclick = function () { selectCategory(entry[0]); };
      $("pills").appendChild(pill);
    });
  }

  function render(products) {
    var fragment = document.createDocumentFragment();
    cards = products.map(function (p) {
      var node = buildCard(p);
      fragment.appendChild(node);
      return {
        node: node,
        category: clean(p.category).toLowerCase(),
        text: [p.name, p.category, p.description].map(clean).join(" ").toLowerCase()
      };
    });
    $("grid").textContent = "";
    $("grid").appendChild(fragment);
    buildPills(products);
    filterCards();
  }

  /* ---------- Start ---------- */

  applyTheme(config.themeColor);
  fillShopDetails();

  $("search").addEventListener("input", function () {
    if (cards.length) filterCards();
  });
  $("reset").addEventListener("click", function () {
    $("search").value = "";
    selectCategory("");
  });

  loadProducts().then(render);
})();
