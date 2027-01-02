# Runbook

A static site: HTML, CSS and plain JavaScript, with no build step, database or login.
GitHub Pages serves the `main` branch, so every push to `main` is live a minute or so later.

## Before a push
1. Get the latest version first: `git pull --ff-only origin main`. The site is edited from more than one computer.
2. Run the tests: `node --test tests/*.test.mjs`
3. After changing a script or the style file, raise its `?v=` number on every page, or visitors keep the old copy.

## When something breaks
| What you see | What to do |
|---|---|
| The last update broke the site | `git revert <commit>` and push. The version before it is back within minutes. |
| A push is refused | Somebody else pushed first. Pull, run the tests, push again. Never force it. |
| The site still shows the old version | Wait 10 minutes: browsers keep files that long. Then look at the Pages build on GitHub. |
| GitHub Pages is down | See githubstatus.com. Clients can still call or write on WhatsApp. |
| The form opens the wrong chat | The number stands in `assets/js/places.js`, in the footers and in a few texts. A test checks that the WhatsApp links agree. |

## Where things are
- Number, airlines, direct flights and places: `assets/js/places.js`
- Photos: `assets/js/pictures.js` explains the sizes each photo needs
- Prices and refunds: the questions on `index.html`, `how-it-works.html` and `enquire.html`. Keep them in agreement.

## Moving to another web address
Change `https://calvinblacq20.github.io/michaelobtravel/` in every page, in `404.html` and in `sitemap.xml`, and add a `robots.txt` that names the sitemap.
