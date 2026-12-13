# Via Manifesto, 24

[Walk Via Manifesto on GitHub Pages](https://tezzutezzu.github.io/via-manifesto/). Pushes to `main` build and deploy the site automatically.

A $10 / 15 minutes experiment with GPT-6.2 Astra model which turned into an enquiry in understanding what the model knows about Matera through the generation of random procedural posters.

Architecture, lettering, minor surface materials, sky and lighting are all generated locally. 

A Blender-modeled terracotta *orcio* sits on the left pavement beneath the lamp near number 24. Its hollow mouth, rolled lip, throwing rings and lug handles are modeled in geometry; vertex colors carry the firing variation, mineral deposits and darkened foot. A young olive grows from soil just below the rim. Its ridged trunk forks into fine shoots, and each folded leaf has a green upper face and a silvery underside. Both the [jar](./assets/orcio.glb) and the [olive tree](./assets/olive.glb) are bundled locally.

Wind carries two scales of cloud cover across the moon and stars. From the entrance, look up at the first-floor window on the right, just beyond the nearest streetlamp. A resident occasionally draws the curtain aside, glances out, and lets the fabric settle; the street animation continues even while standing still.


## Scanned materials

Four scanned materials from Poly Haven are bundled locally, with no remote requests or API keys at runtime. This is an artistic reconstruction, not a survey.

All four sets are [CC0](https://polyhaven.com/license). Each includes base color, OpenGL normal and roughness maps converted to WebP. Texture coordinates use the physical width of each scan.

| Use | Source | Artist | Maps / tile width |
| --- | --- | --- | --- |
| Fine painted facade render | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | 2K / 1 m |
| Road with additional wet patches | [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) | Amal Kumar | 1K / 2 m |
| Church masonry | [White Sandstone Blocks 02](https://polyhaven.com/a/white_sandstone_blocks_02) | Rob Tuytel | 1K / 2 m |
| Sidewalk slabs | [Floor Pavement](https://polyhaven.com/a/floor_pavement) | Charlotte Baglioni and Dario Barresi | 2K / 2 m |

Append `?stones` to the local URL to start facing the two-metre paving trial on the left sidewalk, or `?stones=before` for the original paving from the same viewpoint. Only this stretch uses individually cut slabs and chipped curbs.

Run `npm ci` and `npm run dev`. Open the localhost URL printed by Vite. Use `npm run build` for a static deployment of `dist/`.

Select **Enter the street**. Move with WASD or the arrows, look with the mouse (drag if pointer lock is unavailable), and pause with Escape. Touch devices have a movement pad, swipe-to-look and a pause button. The car-free walkable area is clipped to a 10 m radius, with solid facades and curbside work markers.

Open **Render settings** at the upper right (pause with Escape while walking on desktop). Exposure, saturation, highlight bloom, vignette and poster count update live. Twelve posters are visible by default, mixing cultural events with original advertisements for fictional neighborhood shops. **Restore defaults** resets the look and count; settings also reset on reload.

Three.js RenderPipeline renders one HDR scene pass with a reduced-resolution highlight bloom. Saturation and a gentle vignette share the final composite before ACES tone mapping; output is display-referred sRGB, not native HDR10. Tune the `PHOTO` constants in [main.js](./main.js) for initial exposure, saturation, vignette, bloom threshold, radius, strength and resolution. The WebGPU renderer can fall back to its WebGL 2 backend on compatible hardware.

Physical materials combine scanned or generated surface maps with material-specific IOR, metalness and finish. Painted rails use a dielectric coating; exposed brass, copper and iron use tinted metallic reflections. A static HDR reflection probe, a baked one-bounce irradiance volume and cached filtered shadows light the street without rendering new reflections or shadow maps every frame.

## Original prompt
I want you to implement a view of a road in Matera (see photos attached), most photorealistic, most impressive scene possible of global illumination with HDR supports.

It's dark at night, the lights are dim but the moon is bright and hiding behind the church tower.

The scene must be played like a very real first person walking experier I must feel like I'm walking around with a body cam. only develop 10 meter radius area, It must feel very gritty and photorealsitic.

## Original prompt
(loosely based on https://x.com/Dimillian/status/2131676819099361417)

I want you to implement a view of a road in Matera (see photos attached), most photorealistic, most impressive scene possible. Global illumination with HDR support.

It's dark at night, the lights are dim but the moon is bright and hiding behind the church tower.

The scene must be played like a very real first person walking. It must feel like I'm walking around with a body cam. Only develop 10 meter radius area, it must feel very gritty and photorealistic.

