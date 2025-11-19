Place your static images (logos, placeholders, estate photos) in this folder.

Recommended structure:
- `logo/` — project logos (SVG/PNG)
- `images/` — example images or placeholders

To reference in templates use `/assets/...` or `assets/...` (Angular CLI serves this folder automatically).

Example:
```html
<img src="assets/logo/logo.svg" alt="Logo">
```