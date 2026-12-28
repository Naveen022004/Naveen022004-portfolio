# Naveen Sindhu — Developer Portfolio

A responsive, single-page portfolio built with semantic HTML, custom CSS, and vanilla JavaScript. The site uses no frontend framework, build step, or runtime package dependencies.

## Highlights

- Responsive layout for desktop, tablet, and mobile screens.
- Animated hero, floating visual elements, project-card interactions, and a scrolling skills ticker.
- Scroll-triggered section reveals and a reading-progress indicator.
- Active-section navigation, accessible mobile menu, and working project-category filters.
- Keyboard focus styling and support for `prefers-reduced-motion`.
- Lightweight integrity checks for JavaScript syntax, duplicate IDs, in-page links, and local assets.

## Run locally

1. Clone this repository.
2. Open `index.html` in a browser, or run it with VS Code Live Server.
3. No package installation or build command is required.

## Deploy with GitHub Pages

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.
4. Wait for GitHub Pages to publish the site.

## Customize

- Review project descriptions, repository links, and technology tags before publishing.
- Add a verified LinkedIn profile or resume link when ready.
- Add genuine screenshots and working live-demo links to projects as they become available.
- Keep claims and project metrics limited to results you can demonstrate.

## Validation

GitHub Actions runs:
- `node --check script.js` to catch JavaScript syntax errors.
- `python tests/validate_portfolio.py` to check document metadata, unique IDs, in-page anchors, and local asset references.

The animation system automatically respects the visitor's reduced-motion preference. No external animation library is required.
