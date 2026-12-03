# Pathwise

Pathwise is a responsive React and TypeScript career guidance platform for students exploring study options and careers after intermediate / Class 12 in India.

Opportunity links open third-party live listings. Pathwise does not fetch, verify, or guarantee individual vacancies or event availability.
Pathwise requires a local account before showing career guidance. Account credentials and profile details are saved in this browser's local storage; original resume files are saved in IndexedDB.

## Features

- Local sign-in and sign-up pages (Gmail addresses required; passwords need at least 8 characters, an uppercase letter, a number, and a symbol)
- Profile page with editable contact details, saved education details, resume access, and logout
- Browser-local educational document storage (PDF/JPG/PNG, up to 10 MB per file)
- Student profile form for Class 10, intermediate, and higher studies
- Personalized career recommendations based on study details and optional resume keywords
- Local resume text extraction for PDF, DOCX, and TXT files (up to 5 MB)
- Detailed career profiles
- Post-Class-12 course options by stream
- Official entrance and professional examination links
- Government exam eligibility context and job roadmaps
- GATE and competitive exam guide
- External live-search links for internships, hackathons, and doctor jobs
- Step-by-step career roadmaps
- Side-by-side comparison of any two careers
- Mobile navigation and accessible controls

## Local data and privacy

No backend setup is required. Accounts and profile details remain in this browser. Resume and educational files are stored in IndexedDB without encryption. Data is not synced between devices and may be deleted when browser storage is cleared.

Local accounts are not server-side authentication. Contact and education details, resumes, and educational files are not encrypted and can be accessed by someone with access to this browser profile or its developer tools. Personal-document vault files saved in an earlier version are left untouched in browser storage, but the current profile page no longer provides access to them.

## Run locally

```bash
npm install
npm run dev
```

## Validate

```bash
npm run build
npm run lint
```

## Deploy to GitHub Pages

The `main` branch deploys automatically through GitHub Actions. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not already selected. The site is published at `https://tannirunavacharan-crypto.github.io/Pathwise/`.

The site is static: sign-in, profile details, and uploaded files remain local to each browser and are not shared with or backed up by the deployment.
