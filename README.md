# Harsh Sharma — Portfolio

My personal portfolio site: projects, experience, skills and contact details.

**Live:** https://harshagnih0tri.github.io/-harshportfolio/

## Pages

| Page | What's on it |
| --- | --- |
| `index.html` | Intro, quick facts, flagship project (GrowthX), links to the other pages |
| `projects.html` | GrowthX, Traffic Sign Recognition, Plant Disease Detection, E-Commerce Platform, AI Resume Analyzer |
| `experience.html` | Internships, education and hackathon |
| `skills.html` | Toolkit and certifications |
| `contact.html` | Email, phone, GitHub and availability |

## Features

- Light and dark themes: follows the system setting, with a toggle that remembers your choice
- Animated neural-network background on the home page (turns off when "reduce motion" is on)
- Responsive layout with a mobile menu
- Plain HTML, CSS and JavaScript: no build step, no dependencies

## Structure

```
.
├── index.html
├── projects.html
├── experience.html
├── skills.html
├── contact.html
├── 404.html
└── assets/
    ├── css/style.css
    ├── js/main.js
    └── favicon.svg
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy

Hosted on GitHub Pages from the `main` branch (root folder).
