# At the Table: An OCIA Companion

An adult OCIA companion with separate Learn and Pray areas. Learn contains the Catholic Mass, the Books of the Bible, and the OCIA journey; Pray contains the integrated Rosary, Divine Mercy Chaplet, mysteries, and prayer library. It shares this repository and deployment with Mass Adventure and Rosary.

## Run

From this folder:

```sh
npm ci
npm run dev
```

The adult app uses http://127.0.0.1:5174, so it can run alongside the children's app. During development in the parent workspace, Node can also resolve the existing parent dependencies; an independent checkout should run `npm ci` here.

```sh
npm run build
npm run preview
```

Production files are generated in this folder's `dist/`. The relative Vite base supports static hosting in a subdirectory. The root `npm run build:sites` command builds all three apps for the shared GitHub Pages deployment.

## Adult experience

- 28 original adult lessons across the Introductory Rites, Liturgy of the Word, Liturgy of the Eucharist, and Concluding Rites.
- Each lesson includes an explanation, practical participation guidance, a Scripture reading, and a Catechism reference.
- Every lesson has a “What we say” section identifying who speaks, short spoken responses, the named prayers, and occasions with no fixed response. Prayers and responses are open by default and can be collapsed inside each lesson. User-supplied Confiteor, Gloria, Nicene Creed, Sanctus, memorial acclamations, Lamb of God, and Communion dialogue appear in full alongside the traditional Our Father and other responses. There are no outgoing prayer links. Texts not supplied, including full Eucharistic Prayers and the Apostles’ Creed, remain identified summaries. Readings and seasonal or daily variations are identified.
- A four-part illustrated Mass map, one lesson card at a time, large Previous/Next controls, locally hosted British female AI narration, and eight knowledge-check questions with explanatory feedback.
- Simple “What happens?”, “Why does it matter?”, and “What do I do?” explanations on one reading surface, with a serif lesson hero, abstract SVG motif, and a call-and-response prayer script. Source reading and searching are optional expandable sections.
- OCIA journey guide, distinctions for baptized adults, six FAQs, glossary, and primary-source reading list.
- Lesson progress saved on this browser. Blocked browser storage leaves the app usable and displays a warning.
- Responsive layouts, keyboard controls, focus indicators, reduced-motion support, and original Mass Adventure SVG illustrations on the map. Lessons use Georgia and system sans serif fonts without additional font downloads.

This is a growing OCIA study companion, not a complete parish OCIA curriculum. Study progress does not establish readiness for the sacraments. A priest or catechist should review the adult content before parish use, particularly sacramental preparation, local posture, Communion guidance, and the handling of baptized candidates.

## Content and sources

Editable lessons and source links: `src/content.ts`. App and persistence: `src/App.tsx`. Lesson design: `src/LessonExperience.tsx` and `src/lesson.css`. Other pages: `src/style.css`. Shared prayer and narration formatting: `src/reading.ts`. Recorded audio player: `src/useRecordedNarration.ts`.

The adaptation draws on the original project's verified thematic reference mapping and new consultation of official USCCB and Vatican sources. Each lesson uses original paraphrases, with fixed prayer text supplied by the user. Prayer names and short responses are mapped in `src/spoken.ts`, checked against the Order of Mass reference hosted by the Archdiocese of Baltimore and USCCB prayer pages. User-provided fixed texts are stored in `src/suppliedPrayers.json`; the pasted copy’s stray “Continued…” layout marker was removed from the Creed. These sources were used for verification; prayer text does not link out. The reference PDF contains the 2011 Order of Mass; for changing prayers and any subsequent updates, follow the current parish Missal. Scripture selections are suggested further study, not claims about the readings assigned on a particular Sunday.

Primary references checked October 9, 2026:

- [USCCB introduction to OCIA](https://www.usccb.org/committees/evangelization-catechesis/ocia)
- [General Instruction of the Roman Missal, Chapter II](https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal/girm-chapter-2)
- [CCC 1345–1355: Eucharistic celebration](https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_one/article_3/iv_the_liturgical_celebration_of_the_eucharist.html)
- [CCC: Eucharistic sacrifice and presence](https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_one/article_3/v_the_sacramental_sacrifice_thanksgiving_memorial_presence.html)
- [CCC: Communion](https://www.vatican.va/content/catechism/en/part_two/section_two/chapter_one/article_3/vi_the_paschal_banquet.html)

## Privacy and browser behavior

No account, backend, analytics, ads, or submitted forms. Reflection prompts and notebook features have been removed to keep lessons focused. Lesson progress is stored in localStorage under `ocia-companion-v1`; other users of the same browser profile can access them. Progress is not synchronized. External reading links open in a new tab. Narration uses locally hosted MP3 files generated offline with Kokoro, voice bf_emma. It is an AI voice, not a human recording. No speech model or voice API runs in the browser. Audio is fetched only when playback starts. Narration stops on lesson or screen changes and never autoplays.

## Verification

With the adult dev server running and Chrome installed:

```sh
npm test
npm run test:reading
npm run test:audio
npm run test:theme
npm run test:references
npm run lint
npm run typecheck
```

Tests cover all 28 lessons, all four knowledge checks, search, navigation, persistence after reload, responsive overflow, console errors, and automated WCAG A/AA checks. Screenshots are written to `screenshots/`. Browser checks do not establish pastoral approval, real-device compatibility, or narration voice quality.

### ICEL acknowledgment

Prayer sections containing verbatim responses display one Roman Missal acknowledgment at the bottom of each lesson’s prayer section. Every lesson view displaying prayer text carries its own credit, including the first and last such views. Resources repeats the credit, links to ICEL’s noncommercial website policy (printed page 25), and states that ICEL does not endorse this companion. The © 2010 date and corporate name follow ICEL’s current acknowledgment example at https://www.icelweb.org/copyright.htm. Keep the site noncommercial and free to access, retain exact approved text and these credits, and recheck the policy before changing the publication model. This website permission does not cover other publication formats.

## Editorial reading design

Candlelit Editorial combines parchment, midnight ink, and candlelight gold with Georgia titles and prayer text and system sans serif controls. All lesson colors, typography, spacing scale, surfaces, radii, shadows, and motion defaults are scoped under reading tokens in `src/lesson.css`. The light and true dark palettes apply globally through the shared header toggle and follow system preference until a manual choice is saved as `ocia-reading-theme`. Home, the Mass map, OCIA help, Resources, quizzes, and lessons share this setting. The lesson list sheet uses a native keyboard-accessible dialog; desktop also shows a lesson rail. Participation steps are split at sentence boundaries from the existing practice text and do not change the lesson data model. Checklist selections last while the lesson is open. Module progress still uses the original saved lesson status.

The new reading screen includes an open prayer script, text sizing, local glossary chips, a sticky compact header, mobile bottom navigation, and an animated completion control. Reduced-motion settings disable transitions and haptics. Routing and theological data are unchanged.

## Recorded British female narration

`src/generated/narration.json` maps each lesson to MP3 segments with exact source text, row labels, and durations. Narration covers the three questions, an explicit What we say introduction, every prayer/response/explanation row, and the closing prayer note. Follow along starts at What we say and highlights the current prayer row. The timeline supports real seeking, pause/resume, speed changes without pitch changes, and cancellation on navigation. Stale recordings are not played when source text changes.

Narration uses the exact on-screen questions: What happens?, Why does it matter?, and What do I do?. Each question is synthesized together with the opening explanation to avoid isolated short question artifacts. Speaker cues are joined to their response with a colon. The visible headings and theological text remain unchanged.

Audio authoring is separate from production. Run `npm run generate:narration` with `NARRATION_RUNTIME` pointing to an isolated runtime containing kokoro-js 1.2.1, the cached ONNX q8 model, ffmpeg, and ffprobe. No generation dependencies ship in the browser. Rerun audio verification after regeneration.

## Reference verification

Every lesson’s collapsed notes link to the Vatican page containing each cited CCC paragraph, with separate links when the citations span sections. A GIRM Chapter II reference supplies the corresponding ritual directions. The October 9, 2026 source review and lesson-by-lesson findings are recorded in `TEST_REPORT.md`. `test:references` checks all cited paragraph numbers against the page index captured during that live review; the browser suite checks the actual lesson links. These automated checks verify reference coverage, while the recorded editorial review assesses relevance.

## GitHub Pages

Repository: https://github.com/ksantiagoBAH/at-the-table

Live website: https://ksantiagobah.github.io/at-the-table/

Pushes to `main` and manual runs of `.github/workflows/deploy.yml` install dependencies, verify reference coverage, lint, build, and deploy `dist/` to GitHub Pages. The relative Vite base preserves assets and narration under the repository path. The site is free and public, with no backend or runtime secrets.

## Link previews

The initial HTML includes Open Graph and large-image card metadata with an absolute public PNG URL, so preview fetchers can read it without running React. `public/share-card.png` is a 1200 × 630 branded graphic using the existing church illustration. Regenerate locally with `npm run generate:share-card` (Chrome required), then build and publish. Messaging applications decide whether and when to display a preview.

## Navigation and reading improvements

Each lesson has a shareable URL (`#mass/gloria`); knowledge checks use `#check/gather` (or the corresponding section ID). Refresh and browser Back/Forward restore the selected lesson. The homepage remembers the last visited lesson separately from completion and shows a single Continue reading action as a bookmark on the landscape. Existing completion data is retained.

Use the search icon or Command/Ctrl + K to search from any page. Search also appears above the Mass map and includes localized prayer text, participation guidance, notes, and familiar prayer names. Accents are optional. Section cards show their own explored counts. Home also links to **Your first Mass** and a **Prayer quick reference**, which reuse the existing guidance and localized prayer texts.

Participation guidance is a plain list. Its explicit entries live in `src/practiceSteps.json`; update the appropriate entries alongside `practice` when editing lesson content. This keeps punctuation inside quoted responses intact. Narration continues to use the original prose, so the current audio manifests remain valid.

Reading text size applies to lesson explanations and prayers and is remembered between lessons. Prayer playback and automatic scrolling are separate controls. The mobile navigation keeps completion beside continuation, while allowing readers to advance without marking a lesson. Explored status distinguishes browser persistence from visit-only storage. Concluding-Rites questions now use daily-life scenarios, followed by a practical section recap.

Run `npm run test:ux` against the local server (or set `TEST_URL`). It covers lesson URLs, history, skip-link focus, resume, text-size persistence, quoted guidance, progress, prayer search, all four languages, quick guides, narrow-screen layouts, WCAG checks, and unavailable browser storage. Existing build, lint, lesson, reading, and audio checks remain available.

The illustrated cover has a day and night edition. The theme toggle changes both the landscape and the reading palette. The bells use a brief Web Audio sequence only when pressed. Navigation stops playback. The book illustrations, typefaces and cover are all served locally. Run `npm run test:print` with `TEST_URL` pointing at the adult app to verify bells, search, theme switching and the reading bookmark in Chrome and WebKit.

## Books of the Bible lesson

Open `#lessons` for the subject hub or `#bible/library` for the Catholic Bible library. The library includes all 73 books (46 Old Testament, 27 New Testament), searchable book names, alternate names, and summary themes, Testament/family filters, and a discovery dialog for every book. Each card includes an original concise book summary, literary-family context, a reading prompt, and a USCCB source link.

Four untimed activities offer gentle retry feedback:

- Find the shelf: match ten books to literary families.
- Put books in order: arrange the five books of the Pentateuch with keyboard-accessible arrow controls.
- Scripture treasure hunt: assemble book/chapter/verse tiles for three references and discover each passage’s theme.
- Follow the clues: identify eight books from their story summaries.

Explored cards and four activity badges are stored locally under `ocia-bible-discoveries-v1` and `ocia-bible-badges-v1`. Storage failures leave the activities usable. Book dialogs have deep links such as `#bible/book/tobit`. Existing Mass progress and narration remain independent. The lesson hub is localized; the new Bible lesson is currently English and explicitly says so when another language is selected.

The user’s photographed book lists and summary handouts inspired the shelf structure and summary themes. Summaries are original adaptations, with Catholic additions and corrections rather than literal transcriptions. The handouts list 39 Old Testament books; this lesson includes the seven additional books in the Catholic canon and notes the fuller Esther and Daniel texts. Sources: [Catechism §§120–130](https://www.vatican.va/content/catechism/en/part_one/section_one/chapter_two/article_3/iv_the_canon_of_scripture.html) and [USCCB book introductions](https://www.usccb.org/offices/new-american-bible/books-bible). Book-family labels are teaching aids, not a chronological ordering or a judgment of importance.

Run `npm run test:bible` against the combined preview (`TEST_URL` may override the default port 5190). It covers all 73 summaries, the canon, navigation, deep links, four games, saved progress, storage failures, phone/tablet/desktop layouts, light/dark themes, Chromium/WebKit, and automated WCAG checks.

## Unified Learn and Pray landing page

The homepage separates learning paths from prayer devotions. `#prayer/rosary`, `#prayer/chaplet`, `#prayer/mysteries`, and `#prayer/prayers` open the prayer experience within At the Table. The shared navigation remains available; a full-screen link optionally opens the standalone prayer app. The existing Rosary app is embedded from the same origin with `?embedded=1`, hiding its duplicate sidebar/footer while preserving its videos, text, beads, male/female narration, speed controls, and saved position. Changing devotion or leaving the prayer section removes the old frame and its media. Prayer progress uses the same existing `rosary-web:*` storage as the standalone app. There is no copied prayer content or additional backend.

The shared header’s measured height determines the prayer frame’s available viewport space. On short phones, prayer text can scroll inside its reading panel while the meditation video and beads remain visible. Prayer material is currently English; the surrounding landing and navigation are available in the existing four languages. Run `npm run test:prayer` for integration tests in Chromium and WebKit, both themes, and four viewport sizes.

## Stained-glass collection

Each Mass lesson has its own illustrated window in `public/windows/`, named after the lesson ID. The images are original AI-generated depictions of the liturgy and Bible scenes. The text alternatives in `src/glassDescriptions.ts` are available in English, Spanish, Polish, and Tagalog.

The home page, learning paths, Bible shelves, prayer navigation, guides, search results, and knowledge checks use the same arched windows. Eight additional scenes depict Mary with the Rosary, Divine Mercy, an illuminated Bible, adult baptism, Moses, Ruth, Jonah, and Pentecost. These illustrations sit beside descriptive labels. The Mass gallery contains the 28 lesson scenes only.

`src/WindowArt.tsx` selects a 256-pixel preview from `public/windows/small/` or a full-size WebP to suit the display. For a new image, create the matching preview with `cwebp -resize 256 0 -sharp_yuv -q 84 -m 6 public/windows/NAME.webp -o public/windows/small/NAME.webp`. The two home panoramas are documented in `src/assets/church/README.md`.

Select a lesson window to open the gallery. Swipe the artwork or use the arrow keys to move through the collection. Closing the gallery returns to the same lesson. Following the lesson link takes you to the selected scene's lesson. Run `npm run test:glass` with `TEST_URL` set to the adult app's local URL to check all 28 scenes.

## Spatial chapel

Select **Spatial** next to the bells on the At the Table home page. The 3D scene and its artwork load on demand. On a desktop or phone, drag to look around or use the arrow keys. Select the ambo or altar to light the corresponding window and read the lesson. English also plays the existing recorded introduction. Exit or Escape returns to the home page.

For a headset test, open a trusted HTTPS deployment in Safari on Apple Vision Pro. A Mac’s loopback address only reaches the Mac. The Spatial button requests a WebXR `immersive-vr` session directly on activation. The viewer stays seated in the sanctuary and can look and pinch the ambo, altar, their labels, or Exit. The interaction uses the target ray provided during selection and requests no continuous hand tracking. If permission is declined, the browser keeps the ordinary 3D view. Browsers without WebGL 2 get a static triptych and the lesson controls.

Run `TEST_URL=http://127.0.0.1:5174/ npm run test:spatial` against the Vite development server. With no override, the test targets the combined preview at port 4197. Check comfort, text size, gaze targets, and audio on a physical headset before treating the experience as device-tested.

## The 16-lesson journey

Home features the next lesson, a resume link when available, and a seasonal reflection. Lessons contains the course gallery, list view and four expandable stages. The counts track study activity on this browser. Parish teams determine sacramental preparation and timing.

Reading preferences, favorites and the six most recently opened library prayers use local storage. Clear recent prayers in the library’s Recent view. Lesson routes and selected steps can resume after reload. Confession questions, responses and private reflections are never written to storage. The app can remember the guide route.

## Offline preview

Keep the sibling Rosary source available for the shared prayer texts. Build Rosary for the embedded player. Run the following from this folder.

```sh
npm run build
npm run preview -- --port 5194
```

The postbuild script generates a versioned service worker from local files. Use HTTPS or localhost. The first visit downloads about 27 MB of artwork, fonts and app files. Wait for the ready message under Install & offline access before disconnecting. Narration, video, the spatial tour, outside links and the embedded player require a connection. Browser storage limits and eviction can affect availability.

With the preview running, use `npm run test:companion`. The test opens the course directly, checks the 16 lessons, reading controls, prayer favorites, progress and offline reloads. Set TEST_URL to override the default address.
