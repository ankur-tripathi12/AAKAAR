# AAKAAR website

Plain HTML, CSS and JavaScript. No build step, no installs.

```
index.html  about.html  services.html  work.html  pricing.html  faq.html  contact.html
css/styles.css     colours, fonts and layout (edit the :root block at the top)
js/config.js       WhatsApp, email, form key, USD rate
js/main.js         menu, animations, currency switch, estimate, budget box, contact form
favicon.svg
```

## Preview on your computer
Open `index.html` in a browser. All pages link to each other.

## Deploy on Vercel
1. Put this folder in a GitHub repo (or use the Vercel CLI: `vercel` inside this folder).
2. In Vercel choose **Add New > Project**, import the repo, leave Framework Preset as **Other**, leave the build command empty, and deploy.
3. Add your domain under **Project > Settings > Domains**.

## Make the "Send enquiry" button work
The button needs a form service. Pick one:

**Web3Forms (default)**
1. Get a free access key at web3forms.com using tripathiankur.work@gmail.com.
2. In `js/config.js` paste it into `formKey`. Keep `formService: 'web3forms'`.

**Formspree**
1. Create a form at formspree.io and copy the form ID (the part after `/f/`).
2. In `js/config.js` set `formService: 'formspree'` and `formKey` to that ID.

Until a key is set, the button tells visitors to use WhatsApp or "Copy as message" instead. These two always work.
The form submission itself has not been tested against a live account, so send yourself a test enquiry after you deploy.

## Things you will want to edit
- **Contact details:** `js/config.js`. The pages show the same values by default, and the script updates them from the config.
- **Prices:** in `pricing.html`, each package has `data-inr="10,000" data-usd="120"`. Change both numbers, and the "Negotiable" and timeline text next to them.
- **Estimate ranges:** the `PAGES` and `ADD` tables near the top of the estimate section in `js/main.js`. USD for the estimate comes from `usdRate` in `js/config.js`.
- **Work page:** `work.html`. The featured block and each row hold only a name and a "Details coming soon" chip. Replace the chip with a short description, tech tags and a link.
- **Timelines in the FAQ and pricing:** 3 to 5 days, 1 to 2 weeks, 3 to 4 weeks are placeholders. Change them to what you can keep.
- **SEO:** each page has its own title and meta description in the `<head>`. Add a sitemap and Open Graph image once you have your domain.
