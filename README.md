# WhatsApp shop template

No build step, no npm, no frameworks.

| File | What it is | Edit it? |
|---|---|---|
| `config.js` | Shop name, colour, WhatsApp number, links, products | Yes, for every shop |
| `index.html` | Layout and styles | Only the "LINK PREVIEW" lines near the top |
| `app.js` | How the shop works | No |

## Google Sheet columns

Type these headers in **row 1**, spelled exactly like this:

| name | price | category | description | image_url | stock |
|---|---|---|---|---|---|
| Virgin Coconut Oil 500ml | 1450 | Pantry | Cold-pressed coconut oil. | images/coconut-oil.jpg | yes |
| Cinnamon Sticks 100g | 850 | Spices | True Ceylon cinnamon. | images/cinnamon.jpg | 12 |
| Palmyrah Basket | 2200 | Crafts | Woven by hand. | | no |

- **name** is required. Rows without a name are skipped.
- **price** is a number only. The currency comes from `config.js`. Empty shows "Ask for price".
- **category** creates the filter buttons.
- **description** is a short line. Two lines are shown on the card.
- **image_url** is a direct image link, or the path of an image uploaded with the shop. A Google Drive "share" link is a web page, not an image, so it will not show.
- **stock**: `no`, `out`, `sold out`, `false` or `0` means Out of Stock. Anything else, including empty, means In Stock.

## Connect the sheet

1. In Google Sheets: **File > Share > Publish to web**.
2. Choose the product tab (not "Entire document") and **Comma-separated values (.csv)**.
3. Click **Publish** and copy the link.
4. Paste it into `googleSheetCsvUrl` in `config.js`.

Sheet changes can take a few minutes to appear. Anyone with the link can read a published sheet, so keep costs, suppliers and customer details out of that tab.

## Put it online

**Important:** GitHub's rules say GitHub Pages is not allowed to be used to run an online business or e-commerce site.
See https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits
Use GitHub Pages for your demo, and Netlify's free plan (which allows commercial use) for a real shop. The files are the same.

### Upload to GitHub (no VS Code)

1. On github.com, create a **New repository** and make it **Public**.
2. Choose **Add file > Upload files** (or the "uploading an existing file" link).
3. Drag in `index.html`, `config.js`, `app.js` and `README.md`. Keep them at the top level, not inside a folder.
4. Click **Commit changes**.

To edit later, open `config.js` on GitHub, click the pencil icon, change it and commit.

### Real shop: Netlify

1. Sign in at netlify.com with your GitHub account.
2. Choose **Add new project > Import an existing project > GitHub**, then pick the repository.
3. Leave the build command empty and deploy.

Every commit on GitHub then updates the shop.

### Demo: GitHub Pages

In the repository: **Settings > Pages > Deploy from a branch > main / (root) > Save**.
The address is `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Before you share a new shop

- [ ] Change `whatsappNumber` and tap an order button to test it.
- [ ] Replace the sample `fallbackProducts`. Customers see them if the sheet cannot load.
- [ ] Edit the "LINK PREVIEW" lines in `index.html`.
- [ ] Upload a 1200 x 630 `preview.jpg` and put its full address in `og:image`.
