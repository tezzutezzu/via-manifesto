# Via Manifesto, 24

[Walk Via Manifesto on GitHub Pages](https://tezzutezzu.github.io/via-manifesto/). Pushes to `main` build and deploy the site automatically.

A small, original browser night walk inspired by the supplied Matera street views. Architecture, lettering, minor surface materials, sky and lighting are generated locally. Four scanned materials and two props from Poly Haven are bundled locally, with no remote requests or API keys at runtime. This is an artistic reconstruction, not a survey.

## Scanned materials

All four sets are [CC0](https://polyhaven.com/license). Each includes base color, OpenGL normal and roughness maps converted to WebP. Texture coordinates use the physical width of each scan.

| Use | Source | Artist | Maps / tile width |
| --- | --- | --- | --- |
| Fine painted facade render | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | 2K / 1 m |
| Road with additional wet patches | [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) | Amal Kumar | 1K / 2 m |
| Church masonry | [White Sandstone Blocks 02](https://polyhaven.com/a/white_sandstone_blocks_02) | Rob Tuytel | 1K / 2 m |
| Sidewalk slabs | [Floor Pavement](https://polyhaven.com/a/floor_pavement) | Charlotte Baglioni and Dario Barresi | 2K / 2 m |

The [Potted Plant 02](https://polyhaven.com/a/potted_plant_02) and [Plastic Crate 01](https://polyhaven.com/a/plastic_crate_01) models are also CC0. They use the original glTF geometry and 1K materials at their native meter scale, and their footprints participate in walking collisions.

Append `?stones` to the local URL to start facing the two-metre paving trial beside the planter, or `?stones=before` for the original paving from the same viewpoint. Only this stretch uses individually cut slabs and chipped curbs.

Run `npm ci` and `npm run dev`. Open the localhost URL printed by Vite. Use `npm run build` for a static deployment of `dist/`.

Select **Enter the street**. Move with WASD or the arrows, look with the mouse (drag if pointer lock is unavailable), and pause with Escape. Touch devices have a movement pad, swipe-to-look and a pause button. The car-free walkable area is clipped to a 10 m radius, with solid facades and curbside work markers.

Open **Render settings** at the upper right (pause with Escape while walking on desktop). Exposure, saturation, highlight bloom, vignette and poster count update live. Twelve posters are visible by default, mixing cultural events with original advertisements for fictional neighborhood shops. **Restore defaults** resets the look and count; settings also reset on reload.

Three.js RenderPipeline renders one HDR scene pass with a reduced-resolution highlight bloom. Saturation and a gentle vignette share the final composite before ACES tone mapping; output is display-referred sRGB, not native HDR10. Tune the `PHOTO` constants in [main.js](./main.js) for initial exposure, saturation, vignette, bloom threshold, radius, strength and resolution. The WebGPU renderer can fall back to its WebGL 2 backend on compatible hardware.

Physical materials combine scanned or generated surface maps with material-specific IOR, metalness and finish. Painted rails use a dielectric coating; exposed brass, copper and iron use tinted metallic reflections. A static HDR reflection probe, a baked one-bounce irradiance volume and cached filtered shadows light the street without rendering new reflections or shadow maps every frame.
