# Living Archive

Communication Design thesis archive for Yinan Xue.

## Content

- The home page is a chronological index. Each update is labeled by week, date, title, and contents.
- `WEEK 01` contains the original `12 IMAGES`, thesis brainstorm, and 15 questions from others. The image collection retains its separate `10 ORDERINGS` branch.
- `WEEK 02` contains the everyday-object study: a student ID photograph, 10 unseen actions, and a 200-word reflection connecting the object to the 256 book and thesis.
- `WEEK 03` follows three encounters with the institutional traces produced by a student ID.
- `WEEK 04` presents two complete intergenerational archives through three possible research lenses, each set as an individual letter-size editorial sheet.
- `WEEK 05` opens as a three-collection index for the 220-page 256 book, the New York Art Book Fair, and two research activities about institutional and self-kept records. The 256 detail page contains its project statement, finished-object photographs, seven equally weighted spreads, and two source sequences extracted from the project PDF. The Book Fair collection separates four book groups and fourteen zine groups; each numbered square opens its complete image set, followed by a 211-word communication-design reflection on the collection landing page. The research-activities page contains two complete activity statements, two interactive visualizations, and ten bilingual questions that emerged through the process.
- `WEEK 06` presents the first interactive prototype, which aligns recurring calendar traces around a shared zero point in time.
- `WEEK 07` records the decision to complete four inherited diary books and defines two measurable next steps: resolving a material system for the books and testing a comparison with four years of personal records.
- `WEEK 09` keeps the nine “What if” prompts and Prototype 1 presentation as its first two sections, then adds two readings on data governance and visibility as a third section.
- `WEEK 12` presents Policy, Otherwise: a nonlinear interface for reading 17 U.S. international-student policy records through chronology and policy relations.
- `WEEK 12` also includes Price, Otherwise: a source-backed relation and chronology interface for examining U.S. egg prices from February through April 2025 without treating sequence as proof of causation.
- `WEEK 13` turns a three-week thesis research schedule into a 21-day working page with phases, tasks, and deliverables.
- `WEEK 14` presents Egg, Otherwise: a participatory data-embroidery prototype in which exploring 14 sourced records unlocks seven documented relationships that can be stitched into a personal evidence map.

- The December 4 entry opens Eggpedia at `/living-archive/eggpedia/`. Its static exhibition and earlier searchable archive live in `public/eggpedia/`.

### Price, Otherwise framing

- **Research question:** How can interactive data visualization reveal the relationships, delays, and uncertainties hidden behind an everyday price?
- **Perspective:** Treat the retail price as a visible surface, then look backward through the market stages, delays, and evidence that give it form.
- **Proposition:** An everyday price is not a single fact. It is a visible surface shaped by systems behind it.
- **Visual system:** A minimal warm-white field with prismatic color layers and an autoplay sequence. One record comes forward at a time while the relation network, evidence context, and category distinctions remain visible.
- Source metadata for Week 1 lives in `data/archive.ts`; the weekly index and writing for Weeks 2, 4, and 5 live in `data/weeks.ts` and `components/WeekPages.tsx`. Book Fair group metadata, image manifests, and the reflection draft live in `data/book-fair.ts`.

## Owner mode

Use `EDIT` in the header to enable `+ ADD`, file replacement, metadata editing, deletion, and drag reordering. The `?edit=true` URL also remains supported. Uploaded files and metadata are stored in the current browser using IndexedDB and localStorage; public visitors do not share that device-local content.

For changes that everyone should see, replace the matching descriptive file in `public/archive/images`, update its metadata in `data/archive.ts`, and push the change to GitHub. Images are presented in landscape 6 × 4 or portrait 4 × 6 frames according to their documented orientation, with the complete source image contained without stretching or cropping.

Each page under `10 ORDERINGS` is an independent freeform canvas. `SAVE DRAFT` keeps that layout on the current device. `EXPORT ALL FOR PUBLISHING` downloads `published-orderings.json`, including all ten saved layouts and the current unsaved canvas. Replace `data/published-orderings.json` with that export and push it to make the arrangements permanent for every visitor. The ordering files store only layout coordinates, sizes, and layer order; they do not change the `12 IMAGES` grid, index, image files, or metadata.

Use `THEME: BLACK` / `THEME: WHITE` in the header to switch between the two display modes. Image cards preserve each source file's natural aspect ratio. The Brainstorm image can be dragged with a mouse or pen and resized through its explicitly labeled image controls; browser wheel, touch, and keyboard zoom remain untouched.

## Development

```sh
pnpm dev
pnpm build
pnpm build:pages
```

Pushes to `main` automatically publish the public site through GitHub Pages.
