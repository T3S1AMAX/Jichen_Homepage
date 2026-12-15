# Personal homepage (static)

This repo is a **pure static** site (no build step). You can deploy it with:
- **GitHub Pages**, or
- **Cloudflare Pages** (recommended if you want Cloudflare protection by default).

## Local preview

Any static server works.

### Option A: Python
```bash
python -m http.server 8000
# then open http://localhost:8000
```

### Option B: Node
```bash
npx serve .
```

## Update content

- Edit `index.html` and the corresponding `pubs/<paper>/index.html` together. Keep the publication title, byline, links, BibTeX, and News entry in sync. The News title links to the local page and the identifier links to the journal or arXiv.
- The displayed portrait and MathCode image are `assets/profile-840.webp` and `assets/mathcode-demo-1320.webp`. Keep the PNG originals as source files.
- Store original figures and their credits in `assets/pubs/<paper>/`. The paper pages retain the original figures below the illustrative animations.
- For each new paper, add a drawing and captions to `figures.js`, a matching background in `style.css`, and the same `data-scene` key and text alternative on the index and detail pages. Each drawing uses a 480 by 300 canvas with a time parameter from 0 to 1. The first frame is also the still image.
- Update the publication count, the next-paper links, and the sitemap. Check the grid, list, topic filters, hover playback, touch playback, and keyboard navigation.

The CV is at `cv/cv.pdf` (replace with your latest).
Before publishing a replacement, check `pdfinfo cv/cv.pdf`: its embedded Title
should be `Jichen Feng - Curriculum Vitae`, not an employer-specific application
or draft name. This metadata can appear in search results and PDF viewers.
Keep the CV searchable and keep its public URL fixed at
`https://jichen-feng.com/cv/cv.pdf` (no `?v=` parameter). `_headers` makes every
query-string variant point to that same canonical URL. For this PDF only,
`Cache-Control: no-store` and `Cloudflare-CDN-Cache-Control: no-store` ask browsers
and Cloudflare to fetch the current file instead of retaining an older copy.
These cache directives do not prevent search indexing or downloading the CV.
Existing versioned links remain usable; they are not deleted
or blocked with `noindex`.

Before publishing, run `python3 scripts/check_public_cv.py` (requires Poppler's
`pdfinfo`). This checks the PDF title, stable homepage link, canonical/cache
headers, crawl permissions, and sitemap URLs without changing the PDF.
Add new publication pages to `sitemap.xml` when publishing them.

After deployment, check the `Link` and `Cache-Control` response headers on both
`/cv/cv.pdf` and old `?v=` URLs. The public response must include the canonical
`Link` and `Cache-Control: no-store`; a successful Pages build alone is not enough.
If the custom domain overrides these headers, check its Cloudflare Cache Rules
and Browser Cache TTL, respect the origin headers for `/cv/cv.pdf`, and purge
only the affected CV URLs. In Google Search Console, inspect the unversioned
CV URL, request indexing, and submit `https://jichen-feng.com/sitemap.xml`.
Search-title/sitelink updates depend on Google's recrawling and processing;
a successful deployment does not mean the old search title has disappeared.

## Deploy with GitHub Pages (custom domain supported)

1. Push this folder to a GitHub repo.
2. GitHub repo → **Settings → Pages**:
   - Source: Deploy from branch
   - Branch: `main` / `/ (root)`
3. (Optional) Set a custom domain in the Pages settings.
4. DNS:
   - For `www`: add a CNAME record to `YOUR_USERNAME.github.io`
   - For apex/root: follow GitHub’s A-record instructions (GitHub Pages docs).

## Deploy with Cloudflare Pages (easy Cloudflare protection)

1. Add your domain to Cloudflare (so Cloudflare manages your DNS).
2. Cloudflare Dashboard → **Pages → Create a project → Connect to Git**.
3. Build settings:
   - Framework preset: **None**
   - Build command: *(empty)*
   - Output directory: `/` (or leave default; this project is already static)
4. After first deploy, Pages → **Custom Domains** → add your domain.
5. Cloudflare will automatically create the right DNS records and enable HTTPS.

## Notes

- The illustrations run locally in Canvas 2D. `script.js` controls playback, topic filters, layouts, and citation dialogs. No animation loop runs while the illustrations are idle. Reduced-motion mode requires an explicit play action.
- The site serves Source Serif 4, DM Sans, and IBM Plex Mono locally. Their Open Font Licenses are included under `assets/fonts/`.
