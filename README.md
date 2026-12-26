# THE BLEED — Webtoon Reader Site (GitHub Pages Ready)

A static, zero-dependency manga/manhwa webtoon reader site for **THE BLEED — Chapter 01: Dead on Arrival** (all 20 pages with panel-anchored *Jujutsu Kaisen* / *Solo Leveling*–style speech bubbles, thought bubbles, and narration boxes placed in negative space so faces, action, and System windows stay clear).

## Included Files
- `index.html` — Series landing page with cover art, synopsis, lore primer, **Start Reading / Continue Reading** buttons, and the **All Chapters** list.
- `chapter-01.html` — Full 20-page vertical scroll reader with **All Chapters**, **Chapter Selector**, **Next Chapter**, live reading progress bar, and 3 text modes (**Manga Bubbles**, **Text Below Page**, **Art Only**).
- `styles.css` — Dark-fantasy responsive styling and manga speech/shout/thought/narration bubble layout.
- `reader.js` — Scroll progress, saved reading bookmark (`localStorage`), keyboard shortcuts (`J`/`K` or `←`/`→` for pages, `T` to cycle text mode), and navigation controls.
- `images/ch01/page-01.jpg` ... `page-20.jpg` — All 20 finalized Chapter 1 comic pages.

## Publish to GitHub Pages in 4 Steps
1. Create a new public repository on GitHub (for example, `the-bleed-webtoon`).
2. Unzip this archive and upload all files/folders (`index.html`, `chapter-01.html`, `styles.css`, `reader.js`, `README.md`, and the `images/` folder) directly to the root of your repository.
3. In your GitHub repo, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**. Your live reader site will be up in ~1 minute at `https://<your-username>.github.io/<repo-name>/`.
