# Mustafa Taha — Portfolio

Static site: no build step and no server code.

## Pages
- `index.html`: scroll-scrubbed home (Blender MT intro, then the storyboard keyframes)
- `about.html`, `work.html`, `starssmile.html`, `contact.html`

## Publish on GitHub Pages
1. Create a repository and upload everything in this folder (keep the folder structure).
2. In the repository, open Settings, then Pages, then Build and deployment. Set the source to "Deploy from a branch", choose branch `main` and folder `/ (root)`, and save.
3. The site goes live at `https://<your-username>.github.io/<repo-name>/` after a minute or two.

## Editing
- Projects and media lists: `data.js` (`window.PROJECTS`, `window.STARSSMILE`)
- Home keyframes: `frames/key01–04.webp`. When the Unreal/AI video frames are ready, export them as `frames/MH_0046.webp` onward and set `RENDER_MODE = 'frames'` in `index.html`.
- Shared styles: `site.css`, plus `motion.css` for hover and selection motion.
