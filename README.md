# Your Crystal Tree website

Everything you will normally change is in one file: **`content.js`**. The rest of the folder is the machinery.

## Changing things

Open `content.js`, change the words between the quote marks, save. Three rules keep it safe:

1. Keep the quote marks and the commas at the ends of lines.
2. If you don't have a link, leave it as `""`. That link simply won't show.
3. Before a big change, make a copy of the file. If the site goes blank, a quote mark or comma is missing: put the copy back.

| To change | Edit in `content.js` |
| --- | --- |
| Booking email shown on the page | `bookingEmail` |
| Social and streaming profiles | `profiles` |
| The record shown first | `featured` (type the title exactly) |
| A release's links, date or note | that release's block in `releases` |
| Remixes and mixes list | `extras` |
| Coming soon wording | `merch` → `soonTitle`, `soonText` |
| Inquiry types | `inquiries` (`event: true` shows the date, place and budget fields) |

### Add a release

1. Save the cover as a square image, 1200 × 1200 or larger, in `images/covers`. Use simple file names, like `new-song.jpg`.
2. In `content.js`, copy one whole release, from `{` to `},`, and paste it at the top of `releases`.
3. Change the title, date, length, cover and links. The SoundCloud link is what the player uses.
4. To put it on display, set `featured` to its title.

The page takes its colored light, the record's label and the small picture in the list from the cover by itself.

### Replace the current covers

The covers in `images/covers` are 600 px copies taken from your streaming pages. Swap in your original files under the same names for full sharpness. If a new file ends in `.jpg`, change the ending in `content.js` too.

### Press kit

Replace `press/crystal-tree-epk.pdf` with your new PDF, keeping the name. To hide the link, set the `epk` file to `""`.

### Artwork and logo

- The homepage engraving is drawn live by `js/plate.js` from your logo's own outlines, which are stored in `js/logo.js`. There is no background image to replace.
- `images/still-*.webp` are still versions for devices that can't draw it, one for each screen shape.
- `images/share.jpg` (1200 × 630) appears when someone shares your link.

## Opening the store

Your Merch page is the shop window. Printful prints each order, ships it, takes the payment and pays you.

### Start with a Printful Quick Store (free)

1. In Printful, open **Stores** and create a store under **Quick Stores**. Name it Crystal Tree and upload your logo.
2. Add your products to it, set your prices, and order one sample of each before you sell it.
3. Open **Billing**, then **Quick Stores**, then **Set up payouts**, and fill in the tax and bank details. Printful pays once a month, when you have earned at least $25.
4. Open each product in your Quick Store as a customer would, and copy the address from the browser. That is the product's `link`.
5. Save the product photos in `images/merch`. Square photos look best, and photos with a transparent background sit directly on the paper.
6. In `content.js`, set `open: true`, put your Quick Store address in `shop`, and fill in `products`:

```js
products: [
  {
    name: "Root Crown shirt",
    kind: "T-shirt",
    price: 35,
    note: "Heavy cotton, printed to order.",
    images: [
      { file: "images/merch/shirt-cream.webp", label: "Cream" },
      { file: "images/merch/shirt-black.webp", label: "Black" },
    ],
    link: "PASTE THE PRODUCT'S ADDRESS",
    soldOut: false,
  },
],
```

The label is the color or side the photo shows. If some sizes cost more, put the lowest price and add `from: true`, and your site shows "From $35".

The price on your site is only what you type there, so change it in both places. Set `soldOut: true` to stop selling something without deleting it.

Quick Stores only ship to US addresses, and checkout happens on a Printful address, not your own domain.

### Move to Shopify later, if you outgrow it

Do this when you want to ship outside the US, check out under your own domain, or sell numbered editions. In Printful, choose **Choose platform** and connect Shopify. Then either paste each Shopify product page as the `link`, or give every size its own checkout link:

```js
sizes: [
  { label: "M", stock: 12, buy: "THE CHECKOUT LINK FOR M" },
  { label: "L", stock: 0,  buy: "THE CHECKOUT LINK FOR L" },
],
```

Use `sizes` in place of `link`. A size with `stock: 0` is crossed out.

## Putting it online

You need a free GitHub account, which stores the files, and a host, which serves them.

1. On github.com, create a new public repository. Netlify's free plan needs it to be public for updates to go through, and nothing in here is secret. Choose **uploading an existing file** and drag in everything inside this folder.
2. On netlify.com or vercel.com, sign in with GitHub, add a new project and pick that repository. Leave the build settings empty and deploy.
3. From then on, edit `content.js` on github.com with the pencil button and press **Commit**. The site updates in about a minute, and you can do it from your phone.

### Where booking inquiries go

On Netlify, inquiries from the Contact page are handled by Netlify Forms. It is free, filters spam, keeps a copy of every inquiry and emails each one to you. Press Reply in that email to answer the person directly.

- To read past inquiries, open your project on netlify.com and choose **Forms**. Look in the spam list there now and then, in case a real one was caught.
- To change which address gets the emails, go to **Forms**, then **Submission notifications**.
- The settings are in your Netlify account, so nothing private is stored in these files.

If you ever move to another host, set `inquiryDelivery: "resend"` in `content.js`, make a free account at resend.com with your booking address, and add two **Environment variables** at the new host: `RESEND_API_KEY` and `BOOKING_EMAIL`. Never put the key in `content.js` or any other file here. Everyone can read those.

### Buy and connect your domain

1. On porkbun.com, buy `crystaltreemusic.com`. Buy only the domain. Privacy is included free, and you don't need their hosting or email plans.
2. Turn on auto-renew and two-step sign-in. Losing a domain is much harder to fix than any problem with the site.
3. In your host's settings, open **Domains**, add your domain and copy the DNS records it shows into Porkbun, under **DNS**. The security certificate is automatic. It can take a few hours.
4. The files already use `https://crystaltreemusic.com`. If you ever pick a different name, change it in `index.html` (3 lines), `robots.txt` (1) and `sitemap.xml` (4). Link previews need this to show your artwork.

## What it costs

| | Cost | Notes |
| --- | --- | --- |
| Netlify Free | $0 | Commercial sites are allowed. 300 credits a month; each published change uses 15, so about 20 updates at most. |
| Vercel | $20 a month | The free plan is for non-commercial projects, so a site that takes bookings and sells merch needs Pro. |
| Netlify Personal, optional | $9 a month | Removes the "Powered by Netlify" badge that the free plan shows in the corner. |
| Domain at Porkbun | about $12 a year for a .com | The renewal price is the same as the first year. |
| Printful Quick Store | $0 | Printful takes the product and shipping cost out of each sale. |
| Shopify, later and optional | $29 to $39 a month | Only if you outgrow the Quick Store. |

Recommended: **Netlify Free, a Printful Quick Store and a domain**, so about $12 a year. The project is set up for both hosts. Prices checked December 2026.

## How it is built

Plain HTML, CSS and JavaScript with one small server function, and no packages to install or update. That is deliberate: there is no build step to break, and one text file to edit.

- `index.html`, `css/site.css`: page and styles
- `js/plate.js`: the engraving (WebGL 2). `js/site.js`: pages, music, merch, form
- `__forms.html`: tells Netlify which inquiry fields to accept
- `server/contact.mjs`: the alternative for other hosts, which checks inquiries and emails them through Resend. `api/` and `netlify/` connect it to each host
- Music players load only when someone presses play. There is never more than one, and nothing plays by itself.
