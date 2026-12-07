# Brandon Fonville Creative Studio

Portfolio and client site for Brandon Fonville Creative Studio.

## Overview

[brandonfonville.com](https://brandonfonville.com) is the live studio site. It covers selected work (identity, product, packaging, merch), service packages, a discovery questionnaire, and project intake. This BFCS repo is the static HTML, CSS, and JavaScript source, deployed on Netlify.

## Problem

A freelance designer’s site has to feel like a real studio and still make it simple for clients to see the work, understand packages, and start a project.

## Solution

Built a static site with a clear homepage, a works section with case studies, package based services, a discovery form, and a protected ownership area for portfolio and contracts. Netlify handles hosting and pretty URLs.

## My Role

Product Designer  
UX/UI Designer  
Frontend Developer  
Project Manager

## Process

1. Discovery
2. Research
3. Wireframes
4. Design
5. Development
6. Testing
7. Launch

## Tech Stack

HTML  
CSS  
JavaScript  
Netlify (static hosting, Functions, Edge Functions)  
Google Fonts (Bebas Neue, DM Sans)

## Ownership auth (required for deploy)

Studio login and `/agreements/*` are protected by Netlify Functions + an Edge Function.

Set these **Netlify environment variables** (Site settings → Environment variables), then redeploy:

- `STUDIO_EMAIL` — your sign-in email (example: `hello@brandonfonville.com`)
- `STUDIO_PASSWORD` — a strong password (never commit this)
- `AUTH_SECRET` — long random string used to sign the session cookie

Local reference: see `.env.example` (do not commit a real `.env`).

## Apparel storefront (`/apparel`)

Brandon Fonville Creative Studios apparel: catalog, product pages, bag, Stripe Checkout, custom quote requests, and a private admin at `/apparel/admin`.

- **Stack:** static pages in `apparel/` + `apparel.js` / `apparel.css`; Netlify Functions in `netlify/functions/apparel-*.mjs`; shared server code in `netlify/lib/apparel/`; data and uploads in Netlify Blobs (no external database).
- **Admin:** sign in at `/ownership` with the studio account, then open `/apparel/admin`. Both the page (Edge Function) and every admin API call (server check) require the studio session.
- **Private data:** supplier IDs, SKUs and costs are stored under separate `supplier/*` keys and are only returned by admin endpoints. Public responses go through an allow-list (`toPublic`).
- **Pricing:** every bag preview and checkout is re-priced on the server from stored catalog data; client prices are ignored.
- **Fulfillment:** manual. Each paid order shows a supplier packet to enter in the supplier dashboard; "Mark submitted" is guarded so an order can only be submitted once. `netlify/lib/apparel/fulfillment.mjs` has a reserved `supplier-api` slot, intentionally unimplemented until official API documentation is confirmed.
- **Catalog:** the built-in collection uses real supplier blanks under studio names. Supplier style codes and costs stay in admin-only records. Product photography is still drawn placeholders until you upload photos in `/apparel/admin`.

### Going live

1. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Netlify environment variables (see `.env.example`).
2. In Stripe, add a webhook endpoint `https://brandonfonville.com/api/apparel/stripe-webhook` with events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `invoice.paid`, `invoice.voided`.
3. In Stripe settings, set the public business name, statement descriptor, branding and customer email receipts to Brandon Fonville Creative Studios. Stripe receipts and invoices are the customer emails.
4. Optional: enable Stripe Tax and set `STRIPE_AUTOMATIC_TAX=true`.
5. Upload product photography and confirm size charts in `/apparel/admin`. Use **Import catalog** if you already saved the old sample products and need to replace them.

### Local development

```bash
npm install
npx netlify-cli dev   # serves pages, functions, edge functions and a local Blobs sandbox
npm test
```

## Features

Homepage with work flipper and Start a Project CTA.  
Works portfolio with case studies including TradeVerified, ScopeSignal, Maxeimus, Blue Collar Millionaire, Knights Play, Ashford Vale, Harbor Global, Saltmarsh, Halden, Ashgrove, Fieldmark, the Nate McMillan Foundation, and Temperature Pros.  
Saltmarsh Co. product launch concept: packaging, labels, landing page, and social sequence.  
Halden Build design-build concept: job ledger, six gates, material index, and planning range.  
Ashgrove Custom Homes builder website concept, live at `/concepts/custom-home-builder/`: homes gallery, five-step process, and site walk form.  
Fieldmark Journeys small-group tour operator website concept, live at `/concepts/tour-operator/`: draggable stage route, departures rail, and planner form.  
Nate McMillan Foundation website, live at [natemcmillanfoundation.org](https://www.natemcmillanfoundation.org/): homepage, programs, Mentoring Camp, and sponsors.  
Temperature Pros LLC heating and cooling website, live at [temperaturepros20.com](https://temperaturepros20.com/home): homepage triage, published pricing, services, and booking.
Services packages for brand, product, digital, retainers, and web.  
Discovery questionnaire before proposals.  
Project inquiry on Write.  
About page.  
Ownership login for portfolio data and contracts.  
Theme toggle and site menu with work rail.  
Open Graph preview images.

## Screenshots

![Studio Open Graph preview](og-image.jpg)

![Saltmarsh concept landing](assets/work/sm-home.png)

## Live Demo

Production: [https://brandonfonville.com](https://brandonfonville.com)  

Repo and Netlify source: `ogxmaxeimus/BFCS` (publish directory is `.`)

### Local preview

```bash
cd /Users/brandonfonville/Projects/BFCS
python3 -m http.server 5200
```

Open [http://127.0.0.1:5200/](http://127.0.0.1:5200/). Use a local server, not `file://`, so routes like `/works` and `/about` resolve.

## Case Study

[https://brandonfonville.com/works](https://brandonfonville.com/works)

## Status

Production. Live at [brandonfonville.com](https://brandonfonville.com).
