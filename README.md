# tevindevas.com

Static personal site. It has no build step and no framework. It's plain HTML, CSS and JS, published with GitHub Pages.

```
index.html            home: intro, quick facts, links to the three sections → tevindevas.com/
work/index.html       experience, publications & patents, skills, education → /work/      (LinkedIn)
hobbies/index.html    photo and drawing gallery (GALLERY in js/projects.js) → /hobbies/   (Instagram)
projects/index.html   earlier projects (rendered from js/projects.js)       → /projects/  (LinkedIn)
404.html              "page not found"
front-page/…          redirects from the old WordPress URLs
css/style.css         dark, minimal theme (one typeface: Inter)
js/projects.js        PROJECTS (project list) and GALLERY (hobbies photos)
js/main.js            rendering, filters, project dialog, lightbox, email links
assets/img/           images (WebP)
```

Pages use root-relative paths (`/css/...`), so open them through a web server, not by double-clicking the file.

## Editing text

Every saved change on GitHub publishes to the live site in a minute or two.

1. Open the file on github.com/tevind/tevindevas.com and click the pencil icon.
2. Change only the text between tags (for example, `<li>Text here</li>`). Write `&` as `&amp;`.
3. In `js/projects.js`, text sits inside double quotes. Keep the quotes and the commas between entries,
   and write a double quote inside text as `\"`.
4. Click **Commit changes**.

To undo a bad edit, open **Commits** on the repo page, find the last good version and restore it.

## Preview locally

```powershell
python -m http.server 8080
```
Then open http://localhost:8080.

## Projects

Add an entry to `PROJECTS` in `js/projects.js`. `featured: true` shows it as one of the large cards at the top.
`type` is `A` (academic), `E` (team & research) or `P` (personal), and `year` shows under the title.
Optional `stats` (a list of `["Label", "Value"]` pairs) appear in the project dialog.

Any project can be linked directly. For example, /projects/#p-haptic opens the haptic device.
The `id` of each project is what goes after the `#`.

## Hobbies gallery

`GALLERY` in `js/projects.js` lists the photos in display order, left to right. Newer work goes near the top.
Each entry has `src`, `r` (width ÷ height) and a `caption`, which shows only in the full-size view.

Photos live in `assets/img/photos/` as WebP, up to 2400 px wide. Fine-detail photos (star fields, star trails)
also have pre-shrunk copies named `name-400.webp`, `-800`, `-1200` and `-1600`, listed as
`sizes: [400, 800, 1200, 1600]`. The gallery then loads the size closest to the screen, which avoids
jagged, shimmering stars. Make them with a linear-light (gamma-correct) downscale.

## Private files

Full-size originals, the résumé and the old WordPress export (`_wordpress-backup`) are kept outside the repo,
in `C:\Users\tevin\Website-originals`.
As a safety net, any `.png`, `.jpg`, `.tif`, `.docx` or `.pdf` dropped in the site root is still git-ignored,
so it never gets published.

## Email address

The email address isn't written in the page source, so scraper bots can't collect it. Links carry
`data-m="domain|user"`, both reversed, and `js/main.js` assembles the `mailto:` link in the browser.

## Analytics

- **Google Analytics:** property "tevindevas.com", measurement ID `G-B0HC5NFSS0`, tag in each page's `<head>`.
- **Cloudflare Web Analytics** (cookie-free): beacon just before `</body>` on each page.

Both are on the home, Work, Projects, Hobbies and 404 pages, but not the redirect pages, which would double-count visits.

## Hosting

- GitHub Pages, deploying from `main` (root folder). `CNAME` holds `www.tevindevas.com`, with HTTPS enforced.
- DNS stays at DreamHost (DNS only): apex A records `185.199.108–111.153`, and `www` is a CNAME to `tevind.github.io`.
