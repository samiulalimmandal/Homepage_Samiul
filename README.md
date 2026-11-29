# Samiul Alim Mandal — Academic & Geospatial Science Portfolio

Personal academic portfolio for **Samiul Alim Mandal** (M.Sc. in Geospatial Science, The University of Burdwan), built with React, TypeScript, Tailwind CSS, `@vis.gl/react-google-maps`, and an optional Express backend (`server.ts`).

## Key Sections & Features

- **Header Navigation & Theme Toggle:** Sticky navbar with links to `Education`, `Publications`, `Recent Work`, `Experience`, `Skills`, `References`, `Contact`, a direct **Download CV** PDF download button, and a light/dark mode toggle.
- **Profile & Summary:** Passport photo, academic affiliation, address, and research summary.
- **Education:** Master of Science (Pursuing, III-Semester), Bachelor of Science (Geography), Higher Secondary, and Secondary education with clickable institution and department links.
- **Conference Publications:** NGRSM 2026 and GSTEO 2026 abstracts with `Mandal, S.A.` highlighted in citations.
- **My Recent Work:** View-only showcase and zoom lightbox for NGRSM 2026 (`NGRSM-ABS-36`) and GSTEO 2026 (`GSTEOHW002`) research E-Posters (no download links).
- **Geospatial Footprint:** Interactive Google Map (`@vis.gl/react-google-maps` + Places API New `Place.searchByText` + `AdvancedMarker`) pinpointing Jalpaiguri–Cooch Behar Region (Lower Teesta River), Sikkim (Shako Tso Lake), Uttarakhand, and Sindhudurg (Maharashtra).
- **Work Experience:** Project Assistant at the Department of Earth Sciences, Indian Institute of Technology Roorkee (NTPC Limited project).
- **Skills:** Software Skills (`ArcMap Desktop/Pro`, `QGIS`, `ENVI`, `SNAP`, `MS OFFICE`) and Programming Languages (`Python`, `R`, `Google Earth Engine`, `Google Colab`).
- **References:** Profile cards for Dr. Sandeep Bhatt, Dr. Arnab Sengupta, and Subhadeep Das with photos, contact details, and clickable academic/social icons (Google Scholar, ResearchGate, ORCID, Web of Science, LinkedIn).
- **Contact:** Direct Email, Phone, Address, clickable LinkedIn & Facebook icon links, and an in-page contact form that sends inquiries directly to `samiulmandal2580@gmail.com` without opening an external email app.

## Easy Content Editing via GitHub

All portfolio text, links, and section data live in **`src/data/portfolio.json`**:

1. Open **`src/data/portfolio.json`** in your GitHub repository.
2. Click the **Edit (pencil)** icon (or press `.` to open `github.dev`).
3. Update fields such as `"profile"`, `"education"`, `"publications"`, `"recentWork"`, `"experience"`, `"softwareSkills"`, `"programmingLanguages"`, or `"references"`.
4. Commit changes to `main`.

### Updating Photos, Posters, or CV PDF

- **Profile photo:** Replace `public/assets/profile.jpg` (or upload a new image in `public/assets/` and update `"photoUrl"` in `src/data/portfolio.json`).
- **Downloadable CV PDF:** Upload the updated PDF to `public/assets/` and update `"resumePdfUrl"` and `"resumeDownloadFilename"` in `src/data/portfolio.json`.
- **Recent Work E-Posters:** Upload poster images to `public/assets/` and update `"recentWork"` in `src/data/portfolio.json` using relative paths like `./assets/...`.

## Contact Form Email Delivery

Messages submitted through the contact form stay in-page (showing a **Message sent!** confirmation) and deliver directly to `samiulmandal2580@gmail.com`:

- **Static / Default Delivery (`FormSubmit`):** When no Resend API key is configured—or when hosted statically on GitHub Pages—submissions are sent via HTTPS AJAX to `formsubmit.co/ajax/samiulmandal2580@gmail.com`. After your very first test submission from the live domain, open the one-time **Activate Form** email sent to `samiulmandal2580@gmail.com` and click confirm.
- **Full-Stack Server Delivery (Optional):** When running `server.ts`, you can optionally configure these environment variables (never commit secrets to Git):
  - `RESEND_API_KEY`: Valid Resend API key starting with `re_`.
  - `RESEND_FROM_EMAIL`: Optional verified sender address (defaults to `Portfolio Contact <onboarding@resend.dev>`).
  - `CONTACT_TO_EMAIL`: Recipient address (defaults to `samiulmandal2580@gmail.com`).
  - `CONTACT_WEBHOOK_URL`: Optional public HTTPS webhook URL for JSON notifications.

## Google Maps Setup (Geospatial Footprint)

The Geospatial Footprint map requires a Google Maps Platform API key with **Maps JavaScript API** and **Places API (New)** enabled, exposed as `VITE_GOOGLE_MAPS_API_KEY` (restrict the key to your HTTP referrers and those two APIs):

- **AI Studio / Local:** Set `VITE_GOOGLE_MAPS_API_KEY` in Secrets or `.env`.
- **GitHub Pages:** Add `VITE_GOOGLE_MAPS_API_KEY` under **Settings → Secrets and variables → Actions → Repository secrets** so `.github/workflows/deploy.yml` injects it at build time.

## Publishing with GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds with Bun/Node (`vite.config.ts` uses `base: './'` for repository subpath compatibility) and deploys `dist/`:

1. Push to the `main` (or `master`) branch.
2. In GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` automatically rebuilds and publishes the site.

## Local Development

```bash
npm install
npm run dev
```

Build and run the Express + Vite production server locally:

```bash
npm run build
npm start
```
