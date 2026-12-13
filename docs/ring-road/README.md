# Ring Road model library

The game builds these models in existing district meshes. The [GLB exports](models/) are for independent use in other scenes, and are not requested by the game.

Run `npm run models` from the repo root after installing dependencies. Open `dist/Waterloo-Model-Library.html` in a WebGL 2 browser. This file includes all ten models, so you can explore the library offline. Drag to orbit, scroll to zoom or switch models using the arrow keys. Each model has a download link.

## Models and positions

- `models/` contains ten independent binary glTFs. Each has vertex colours and its own material. Keep the original material or enable vertex colours. Units are metres, Y is up, and the front of the sign faces +Z. Each asset stands on a flat local floor at Y=0.
- [models.json](models.json) lists dimensions (X, Y, Z), triangles and bytes. For Blender, import the GLB as glTF 2.0. For Three.js see [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html).
- [sites.geojson](sites.geojson) is a snapshot of 84 positions: 2 landmarks, 46 benches, 18 bike-parking sites, 13 picnic tables and 5 bins. Point coordinates are longitude, latitude. In the project's local frame use `position.set(east_m, terrain.heightAt(east_m, north_m), -north_m)` and `rotation.y = yaw_rad`. The [game renderer](../../client/src/landmarks/ringRoadFurniture.ts) adjusts for slopes and available room. The GLBs are representative variants. The 44 hoops and 23 parked bicycles illustrate the sites, not an inventory.
- Display credit for the site data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The projected data and site layer are distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The landmark coordinates come from [the sign](https://www.openstreetmap.org/node/11272277599) and [the basin](https://www.openstreetmap.org/way/182450369). Locations reflect a map snapshot, not a field survey. Heights, directions and finishes are approximations where unknown.
- The sign follows the [UW rendering](https://uwaterloo.ca/daily-bulletin/2020-08-20) and [relocation notes](https://uwaterloo.ca/wayfinding/questions-and-answers). The MC Egg is a stylized model of Bruce Watson’s *Break* (1971) based on [Imprint’s photo](https://uwimprint.ca/the-sculptures-and-statues-across-campus/). No reference photographs are bundled. Three.js and Helvetiker Bold notices are in [Notices.txt](Notices.txt).

## Other online sources worth using

| Need | Source and suggested use |
| --- | --- |
| More campus details | [UW bike rack map and photos](https://uwaterloo.ca/sustainable-transportation/getting-to-campus/cycling) to check rack style and shelter coverage. Use [OpenStreetMap](https://overpass-turbo.eu/) for reusable placement data and include ODbL attribution. |
| Roof and canopy heights | [NRCan CanElevation HRDEM](https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995). Check project dates and coverage, then subtract a matching ground model (DTM) from the surface model (DSM). Sample inside roof outlines, mask trees, and review outliers. The repo already uses the DTM. |
| Close-up materials | [Red Brick 03](https://polyhaven.com/a/red_brick_03) and [Concrete Pavers](https://polyhaven.com/a/concrete_pavers) from [Poly Haven, CC0](https://polyhaven.com/license). Start with small tiled colour and normal maps on a single facade or plaza to evaluate visual fit. |
| Planting and rock variations | [Kenney Nature Kit, CC0](https://kenney.nl/assets/nature-kit) includes 330 files. Instance a few matching silhouettes at existing surveyed tree positions. |
| Detailed campus survey | [UW Geospatial Centre](https://uwaterloo.ca/lib-geospatial/collections/canadian-geospatial-data-resources/university-waterloo-campus) has 2025 DWG and shapefile layers, including steps, trees, curbs and the E5 footbridge. Access requires a UW affiliation and agreement; confirm public redistribution rights before committing data. |
| Textured campus walkthrough | [Esri Canada's University of Waterloo model](https://storymaps.arcgis.com/stories/5a6d9bac95624115bf2ed12ef8749313) is a useful reference. No public source model download with a reuse license was verified. |
