# Samiul Alim Mandal — Portfolio

Academic portfolio for **Samiul Alim Mandal** (M.Sc. Geospatial Science, The University of Burdwan), presenting CV details including About Me, Work Experience (IIT Roorkee / NTPC Limited), Conference Publications (NGRSM 2026 & GSTEO 2026), Education, Software Skills, downloadable PDF CV, light/dark mode toggle, and a backend-connected contact form.

## Easy Editing via GitHub

All CV information is stored in a single structured JSON file so you can update any text, links, or entries directly in GitHub's web editor without modifying React components:

1. Open **`src/data/portfolio.json`** in your GitHub repository.
2. Click the **Edit (pencil)** icon (or press `.` on your keyboard to open `github.dev`).
3. Update any field—such as `"role"`, `"about"`, `"experience"`, `"publications"`, `"education"`, `"softwareSkills"`, `"linkedinUrl"`, or `"highlightedAuthor"`. Update `"githubRepoUrl"` to your repository URL so the footer edit link points directly to your repo.
4. Click **Commit changes** to `main`.

### Updating Your Profile Photo

1. Open **`public/assets/`** in your GitHub repository.
2. Click **Add file → Upload files**, upload your passport photo named `profile.jpg` to replace the existing file, and commit—or upload a different filename (e.g., `photo.png`) and set `"photoUrl": "/assets/photo.png"` in `src/data/portfolio.json`.

### Updating Your Downloadable PDF Resume

1. Upload your updated PDF CV into `public/assets/` (or `public/assets/aistudio/`).
2. Update `"resumePdfUrl"` and `"resumeDownloadFilename"` in `src/data/portfolio.json`.

## Publishing with GitHub Pages

This repository includes `.github/workflows/deploy.yml` for automated builds on every push to `main`:

1. Push this project to a GitHub repository (for a root user site `username.github.io`, root paths like `/assets/profile.jpg` work directly; for a project subpath like `username.github.io/repo-name`, set `base: '/repo-name/'` in `vite.config.ts` and relative paths in `portfolio.json`).
2. In GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every commit to `main` will automatically build and publish the updated site.

## Contact Form Backend Notifications

The contact form submits to `POST /api/contact` on `server.ts`. To receive live notifications when visitors submit the form (when running the Node/Express server), configure these environment variables in your hosting Secrets panel (never commit secrets to Git):

- `RESEND_API_KEY`: Valid Resend API key starting with `re_` to email inquiries to `CONTACT_TO_EMAIL`.
- `RESEND_FROM_EMAIL`: Optional verified sender address (defaults to `Portfolio Contact <onboarding@resend.dev>`).
- `CONTACT_TO_EMAIL`: Recipient email address (defaults to `samiulmandal2580@gmail.com`).
- `CONTACT_WEBHOOK_URL`: Optional HTTPS webhook URL (such as Slack, Discord, ntfy, or Formspree) to receive JSON alerts.

## Local Development

```bash
npm install
npm run dev
```

Build and run in production:

```bash
npm run build
npm start
```
