# Sandalwood & Steel — Luxury Barbershop Website

**Live demo:** https://sandalwood-steel-demo.pages.dev

A premium, fully responsive one-page website for a fictional luxury men's grooming house in Bandra West, Mumbai. Built with plain HTML, CSS and JavaScript — no frameworks, no build step.

> **Demo content:** the business, prices, reviews, barber profiles, address and phone numbers are fictional sample content.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup: semantic sections, SEO / Open Graph tags, JSON-LD business data |
| `style.css` | Design tokens, layout, components, animations, responsive rules, reduced-motion support |
| `script.js` | Business config, navigation, scroll animations, counters, gallery filters + lightbox, testimonial carousel, booking form validation |
| `README.md` | This file |

## Sections

Navigation · Hero · Services marquee · About + animated stats · Services menu (INR, durations) · Our Work gallery (filters + lightbox) · Why Choose Us · Meet Our Barbers · Testimonials carousel · Booking form + WhatsApp CTA · Location & Contact (map, hours) · Footer + back-to-top

## Run locally

Open `index.html` in a browser, or serve the folder:

```powershell
python -m http.server 8080
```

Then visit http://localhost:8080.

## Deploy

**Cloudflare Pages / GitHub Pages:** push the folder to a repository and point Pages at the root. There is no build command and the output directory is `/`.

## Customise

### Business details
Edit the `CONFIG` object at the top of `script.js`:

- `phone`, `phoneLink`, `whatsapp` (placeholder number — digits only, with country code)
- `email`, `instagramHandle`, `instagramUrl`
- `address`, `addressShort`, `hoursShort`, `mapsUrl`, `mapEmbed`
- `hours` — opening hours per weekday, used to generate booking time slots and the "Today" marker
- `slotMinutes`, `lastSlotBeforeClose`, `bookingWindowDays`

Elements with `data-config`, `data-config-href` and `data-whatsapp` update automatically. Also update the opening-hours table, the footer hours and the JSON-LD block in `index.html` so search engines see the same details.

### Map
Replace the `mapEmbed` URL in `CONFIG` (and the iframe `src` in `index.html`) with your own Google Maps "Share → Embed a map" URL.

### Services and prices
Edit the `.service` list items in `index.html` and the matching `<option>`s in the booking form's service select. `data-img` on each service sets the hover preview image.

### Gallery
Each `.gallery__item` has a `data-cat` (`haircut`, `fade`, `beard`, `grooming`) used by the filters, and `data-full` on its button for the lightbox image. Add `g-tall` or `g-wide` to change its tile size.

### Colours and fonts
Design tokens live in `:root` at the top of `style.css`:

| Token | Value |
| --- | --- |
| `--black` | `#080808` |
| `--charcoal` | `#121212` |
| `--ivory` | `#F5F0E8` |
| `--bronze` | `#B58A55` |
| `--beige` | `#D7C5AA` |
| `--olive` | `#454B38` |

Fonts: DM Serif Display (headings) and Manrope (body), from Google Fonts.

## Booking form

The site is static, so **no booking is saved**. The form validates name, Indian mobile number, service, date (no past dates, no Mondays, 60-day window) and time (slots built from opening hours, past times hidden for today), then shows a clearly labelled demo confirmation with an option to send the details on WhatsApp.

To take real bookings, see the **BOOKING BACKEND** comment in `script.js`. Options include Formspree / Getform, a Google Apps Script web app writing to Sheets, an embedded Cal.com / Calendly / Fresha widget, or your own serverless API (for example a Cloudflare Pages Function).

## Accessibility and performance

- Semantic landmarks, one `h1`, ordered headings, skip link, descriptive `alt` text
- Keyboard support: mobile menu and lightbox trap focus and close on <kbd>Esc</kbd>; lightbox and carousel accept arrow keys; carousel pauses on hover and focus
- `prefers-reduced-motion` turns off parallax, marquee, autoplay and entrance animations
- Below-the-fold images use `loading="lazy"`; the hero image is preloaded with `srcset`
- One small JavaScript file with no dependencies; scroll work runs in `requestAnimationFrame` and `IntersectionObserver`

## Credits

Photography from [Unsplash](https://unsplash.com), loaded from the Unsplash CDN. For production, download the images you keep, compress them (WebP/AVIF) and serve them locally.
