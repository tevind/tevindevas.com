# tevindevas.com

Static personal site. It has no build step and no framework. It's plain HTML, CSS and JS.

```
index.html            home: intro + links to the three sections      → tevindevas.com/
work/index.html       experience, toolbox, education                  → /work/      (LinkedIn)
projects/index.html   project portfolio (rendered from js/projects.js) → /projects/  (LinkedIn)
hobbies/index.html    photo gallery (rendered from js/projects.js)    → /hobbies/   (Instagram)
front-page/…          redirects from the old WordPress URLs
css/style.css         blueprint theme (light + dark follow the visitor's OS setting)
js/projects.js        project list and gallery: edit this to add or change projects
js/main.js            rendering, filters, project dialog, lightbox
assets/img/           images (WebP, max 1600 px)
```

Any project can be linked directly. For example, /projects/#p-haptic opens the haptic device.
The `id` of each project in `js/projects.js` is what goes after the `#`.

Pages use root-relative paths (`/css/...`), so open them through a web server, not by double-clicking the file.

## Preview locally

```powershell
python -m http.server 8080
```
Then open http://localhost:8080.

## Adding a project

Add an entry to `PROJECTS` in `js/projects.js`. Set `featured: true` to show it as one of the large cards at the top.
`type` is `A` (academic), `E` (team / competition) or `P` (personal).

## Images

All images live in `assets/img/`, converted to WebP and resized to a maximum of 1600 px (about 6 MB in total, down from 159 MB).
To add one, put it in that folder and reference its path relative to `assets/img/` in `js/projects.js`.

## Deploying (example: GitHub Pages)

1. Push this folder to a GitHub repo and enable **Settings → Pages** (deploy from the `main` branch, root folder).
2. Add a file named `CNAME` containing `www.tevindevas.com`.
3. At your domain registrar, point `www` to `<username>.github.io` with a CNAME record and set the apex domain's A records to GitHub's Pages IPs.

Netlify and Cloudflare Pages also work. Drag the folder in and attach the domain.
