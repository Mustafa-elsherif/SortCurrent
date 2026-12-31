import { seattle } from './seattle.mjs'
// Editorial summaries. Scope is household sorting, never industrial acceptance.
const ny = 'https://www.nyc.gov/site/dsny/collection/get-rid-of/'
const mixed = ny + 'metal-glass-plastic-cartons.page'
const fiber = ny + 'mixed-paper-cardboard.page'
const blue = 'Metal, glass, rigid plastics and cartons'
const green = 'Mixed paper and cardboard'
const nyc = [
  ['glass', 'glass bottle|glass jar|jam jar|wine bottle', blue, 'Empty the container and rinse it.', mixed],
  ['glass', 'drinking glass|glass tumbler|mirror|window glass', 'Outside curbside recycling', 'These glass items are excluded. Check DSNY handling instructions.', mixed],
  ['metal', 'aluminum can|steel can|soda can|tin can|metal can', blue, 'Empty the can and rinse out residue.', mixed],
  ['metal', 'aluminum tray|aluminum foil|metal lid', blue, 'These metal items belong with containers.', mixed],
  ['plastic', 'plastic bottle|rigid plastic tub|rigid plastic container|plastic drink bottle', blue, 'Confirm the container holds its shape when bent.', mixed],
  ['paper', 'newspaper|magazine|office paper|envelope|paperback book', green, 'Separate paper from the container stream.', fiber],
  ['paper', 'paper cup|coffee paper cup', green, 'Only an empty, dry paper cup fits this guidance.', fiber],
  ['cardboard', 'cardboard box|corrugated box|shipping box|shoe box', green, 'Flatten corrugated boxes and tie bundles with twine.', fiber],
  ['cardboard', 'pizza box|lightly soiled pizza box', green, 'Only light soiling is covered by this rule.', fiber],
  [null, 'milk carton|juice carton|juice box|soup carton', blue, 'Lined liquid cartons go with containers. Keep them out of mixed paper.', mixed],
]

export function cards(city, records) {
  return records.map(([material, item, stream, condition, source], i) =>
    Object.freeze({ id: city + '-' + (i+1), city, material, names: Object.freeze(item.split('|')),
      stream, condition, source, checked: '2026-12-31' }))
}

export const corpus = Object.freeze([...cards('NYC', nyc), ...cards('SEA', seattle)])
