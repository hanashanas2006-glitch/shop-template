/* ============================================================
   SHOP SETTINGS
   This is the file you edit for each new shop.
   Keep the quotes and commas exactly as they are.
   ============================================================ */

// Draws the simple pictures used by the three sample products.
// Real products use an image link instead, so you can ignore this.
function samplePicture(emoji, background) {
  var svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>" +
    "<rect width='400' height='400' fill='" + background + "'/>" +
    "<text x='200' y='255' font-size='160' text-anchor='middle'>" + emoji + "</text>" +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

window.SHOP_CONFIG = {
  shopName: "Island Pantry",
  tagline: "Good things from Sri Lanka, ordered on WhatsApp",

  // A link, or a file you upload next to this one (for example "logo.png").
  // Leave empty ("") to show the first letter of the shop name.
  logoUrl: "",

  // Any CSS hex colour.
  themeColor: "#0f5c4c",

  currency: "LKR",

  // Digits only, starting with the country code. No "+", spaces or leading 0.
  // CHANGE THIS before you share the shop.
  whatsappNumber: "94771234567",

  address: "123 Main Street, Tissamaharama, Sri Lanka",
  googleMapsLink: "https://www.google.com/maps/search/?api=1&query=Tissamaharama",
  openingHours: "Monday to Saturday, 9.00 am to 7.00 pm",

  // Leave any of these empty ("") to hide it.
  socialLinks: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    tiktok: ""
  },

  // Added to every copied post, after the shop and category hashtags.
  hashtags: "#SriLanka #ShopLocal",

  // Google Sheet > File > Share > Publish to web > CSV. Paste the link here.
  // Leave empty ("") to show the sample products below.
  googleSheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTeE_Fie0uFGZRd7sGt-YBQbg7rdxyYfCQa3GqLjyWPCg-AaXGhe0q5CB5bZalkPGjjQCvHCzcfeKuE/pub?gid=0&single=true&output=csv",

  // Shown when the link above is empty, or when the sheet cannot be loaded.
  // Replace these with real products so customers never see samples.
  fallbackProducts: [
    {
      name: "Virgin Coconut Oil 500ml",
      price: 1450,
      category: "Pantry",
      description: "Cold-pressed, unrefined coconut oil in a glass bottle.",
      image_url: samplePicture("🥥", "#e9e4d8"),
      stock: "yes"
    },
    {
      name: "Ceylon Cinnamon Sticks 100g",
      price: 850,
      category: "Spices",
      description: "Thin, sweet quills of true Ceylon cinnamon.",
      image_url: samplePicture("🌿", "#f1e0d2"),
      stock: "yes"
    },
    {
      name: "Handwoven Palmyrah Basket",
      price: 2200,
      category: "Crafts",
      description: "A sturdy everyday basket, woven by hand.",
      image_url: samplePicture("🧺", "#e2e8da"),
      stock: "no"
    }
  ]
};
