# ToolLanding

An interactive 26-page website prototype for engineers reviewing transferred dies.

## Preview

Run `npm ci` and `npm run dev` to preview the site locally. To create a portable copy, run `npm run build:offline` and open `../ToolLanding-Preview.html` in a current browser. It includes the images, typefaces, 3D scene and application code. No installation or login is needed. WebGL 2 enables the live model. The design also includes still artwork for browsers without WebGL.

- The opening moves from sunrise into a receiving bay and reveals the engraved die. Scroll to move between the opening plates. Choose **Press Review** to play the same 4.5-second camera move automatically. Wheel, touch or keyboard navigation interrupts it. Continue scrolling to reveal the paper drawing.
- Continue past the drawing to follow the transfer map, inspection scenes and team stories through to the factory panorama. Scroll backward to reverse the movement. Pause or enable reduced motion for a static reading layout.
- Select a point on the chart or focus it and use the arrow keys. **Check the source** leads to the dated records.
- In **Explore the demo**, switch between two example transfers, inspect the records, update a finding and download a text summary. Review history stays in this tab when session storage is available. Reset the sample from the workspace.
- Choose a team role or browse the four fictional reviews. The pause and replay controls are in the hero. The entire homepage respects the system preference for reduced motion.

## Scope

This is a research preview. It includes generated imagery, a stylized model and simulated records. The team section illustrates buyer roles. The figures in the illustration are not verified employees. The fictional reviews must be replaced with approved customer quotes before commercial launch. Commercial terms and the proposed annual price need confirmation before commercial launch.

The demo, paid pilot and contact forms prepare drafts in memory. The visitor can download a draft locally. No request is sent. Sign-in opens a sample workspace without authentication. No decision in the simulation authorizes a trial or verifies engineering suitability.

## Development

Use Node.js 22 or 24. Run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 4273` in this folder for local editing.

- `npm run build` prepares the web client and static hosting worker under `dist/`.
- `npm run test:sites` checks hosting behavior and output after a build.
- `npm run build:offline` exports a fresh self-contained HTML file into the parent directory.
- `src/Stage.jsx` controls the opening, navigation, scroll transition and chart. The camera path lives in `src/camera.js`. The geometry and shaders live in `src/tooling.js`, `src/DieView.jsx` and `src/Atmosphere.jsx`. The lower homepage and dialogs live in `src/App.jsx` and `src/Scenes.jsx`. The projected die drawing is in `src/Blueprint.jsx`. The inner pages use `src/Pages.jsx` and `src/editorial.json`. Run `node --test tests/*.test.mjs` after a build to check routing, content, camera and hosting.

The homepage uses src/Shot.jsx to frame each chapter. src/film.js samples native scroll, src/trajectory.js calculates camera progress and src/reel.css shapes the transitions.

See [design QA](design-qa.md) for the tested scenarios and limitations. See [credits](public/credits.txt) for asset and dependency notices.

## Approved identity

Die Fit is ToolLanding’s approved mark. The shared component in src/Brand.jsx uses the outlined horizontal SVGs in public/logo-dark.svg and public/logo-light.svg, with public/die-fit.svg for compact spaces. The two registered layers in public/punch.svg and public/platen.svg drive the existing intro. Guide covers use a single-color SVG mask. Browser and touch icons are linked in index.html and public/site.webmanifest. Source artwork, print versions and standalone icons are in the companion ToolLanding-Die-Fit folder.

## First Light

On a fresh homepage visit the 4.8-second opening travels from the painted sunrise through the receiving bay into the same 3D camera used by the scroll sequence. The icon assembles at its final navbar coordinates. The title, die ID and interface follow the landing. Use the replay control beside pause to watch it again. Scroll, touch, click or press a key to skip. Section links, history restores, data saving and reduced motion bypass autoplay.

The GSAP timeline is in src/opening.js. Projection and timing live in src/firstLight.js and src/FirstLight.jsx. The existing Three.js view renders both shots. Without WebGL the opening uses the still factory and hero alternatives. The sky adds about 195 KiB to the interactive homepage and is embedded in the offline file.
