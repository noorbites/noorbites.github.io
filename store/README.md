# NOOR storefront (preview)

Static, single-page-per-view storefront. No build step, no framework, no backend.

```
index.html        home
category.html     ?cat=<category id>
product.html      ?id=<product id>
cart.html         cart (localStorage: noor_cart_v1)
checkout.html     delivery form + payment choice -> WhatsApp order message
data/products.json  ALL content: brand, contact, payment handles, categories, products
assets/           css, js, images
```

## Editing content

Everything the shop shows comes from `data/products.json`:

- `meta.showPrices` — `true` shows prices, `false` hides them everywhere (a dashboard can flip this).
- `meta.placeholderMode` — keeps the "preview" notice on top of every page.
- `meta.whatsapp` — order destination, international format without `+` (2012133396112).
- `meta.instapay`, `meta.vodafoneCash` — transfer targets shown on checkout.
- `meta.areas`, `meta.slots` — delivery area suggestions and time slots.
- `categories[]` — id, title, sub, desc, image.
- `products[]` — id, cat, name, desc, weight, serves, price, image, badge (optional).

Replace `image` paths with real photos (square, ~1200x1200, JPG) and set `"placeholder": false`
so the "صورة مبدئية" tag disappears. Prices are placeholders and must be replaced before publishing.

## Deploy

Copy this folder to the `noorbites.github.io` repo under `/store` and push. GitHub Pages serves it at
`https://noorbites.github.io/store/`. Remove the `robots noindex` meta tag from the five HTML files when
the site goes public.
