const source = 'https://www.seattle.gov/utilities/your-services/collection-and-disposal/recycling/recycle-right'
const condition = 'Remove any contents. The item must be clean and dry.'
export const seattle = [
  ['glass', 'glass bottle|glass jar|jam jar|wine bottle'],
  ['plastic', 'plastic bottle|plastic tub|plastic drink bottle|plastic container'],
  ['metal', 'aluminum can|soda can|tin can|steel can'],
  ['paper', 'office paper|newspaper|magazine'],
  ['cardboard', 'corrugated box|cardboard box|paperboard box']
].map(([material, items]) => [material, items, 'Recycling cart', condition, source])
