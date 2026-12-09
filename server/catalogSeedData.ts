import type { CampusBin, WasteCategoryMeta, WasteItem } from '../src/types/waste.ts';

export const SEED_WASTE_CATEGORIES: WasteCategoryMeta[] = [
  {
    id: 'wet-waste',
    name: 'Wet / Organic Waste',
    shortLabel: 'Wet / Organic Waste',
    binLabel: 'Green Compost / Wet Bin',
    description:
      'Biodegradable food scraps, peels, and organic matter for campus composting streams.',
    handlingSummary:
      'Keep plastic bags, foil, and cutlery out of the wet/organic stream to avoid contaminating compost batches.',
    acceptedExamples: [
      'Banana peels, orange rinds, and apple cores',
      'Leftover cooked canteen meals and coffee grounds',
      'Paper tea bags (without synthetic plastic mesh)',
    ],
    avoidExamples: [
      'Plastic carry bags, cling wrap, or snack wrappers',
      'Plastic produce stickers and foil lids',
      'Disposable plastic cutlery, straws, or foam cups',
    ],
  },
  {
    id: 'dry-recyclable',
    name: 'Dry Recyclable',
    shortLabel: 'Dry Recyclable',
    binLabel: 'Charcoal / Blue Dry Bin',
    description:
      'Clean, dry paper, flattened cardboard, rigid plastic bottles, glass bottles, and metal cans.',
    handlingSummary:
      'Empty liquids and give food containers a quick rinse before dropping them in dry recycling.',
    acceptedExamples: [
      'Rinsed plastic bottles and aluminum or tin cans',
      'Clean notebook paper and flattened cardboard boxes',
      'Intact rinsed glass bottles and flattened cartons',
    ],
    avoidExamples: [
      'Greasy pizza boxes or food-soaked paper',
      'Multi-layer foil-plastic snack wrappers',
      'Wet food scraps or loose broken glass shards',
    ],
  },
  {
    id: 'general-landfill',
    name: 'General / Landfill',
    shortLabel: 'General / Landfill',
    binLabel: 'Charcoal Landfill Bin',
    description:
      'Multi-layer wrappers, soiled paper, and mixed items that cannot be composted or recycled cleanly.',
    handlingSummary:
      'Use only when an item is soiled with grease or made of bonded plastic-foil layers.',
    acceptedExamples: [
      'Foil-lined snack and chip wrappers',
      'Plastic-lined disposable coffee cups and plastic cutlery',
      'Styrofoam containers, thermal receipts, and greasy box bottoms',
    ],
    avoidExamples: [
      'Clean recyclable bottles, cans, or dry office paper',
      'Fresh food scraps, peels, or wet canteen leftovers',
      'Batteries, bulbs, cables, or electronic accessories',
    ],
  },
  {
    id: 'e-waste-hazardous',
    name: 'E-Waste & Special',
    shortLabel: 'E-Waste & Special',
    binLabel: 'Designated Collection Box',
    description:
      'Spent batteries, cables, bulbs, and electronic accessories requiring isolated handling.',
    handlingSummary:
      'Never place batteries or electronics in standard campus bins due to fire and chemical leaching hazards.',
    acceptedExamples: [
      'Spent AA, AAA, or 9V batteries (terminals taped)',
      'Damaged USB charging cables and wired earbuds',
      'Dead power banks and burned-out LED/CFL bulbs',
    ],
    avoidExamples: [
      'Standard wet, dry, or general landfill bins',
      'Crushed or punctured lithium batteries',
      'Food containers, liquids, or regular plastics',
    ],
  },
];

export const SEED_WASTE_ITEMS: WasteItem[] = [
  {
    id: 'banana-peel',
    name: 'Banana Peel',
    aliases: ['fruit peel', 'banana skin', 'organic scrap'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Place directly in the green Wet / Organic Waste bin. Do not seal inside a plastic bag.',
    specialHandlingNotes:
      'Peel off any small plastic produce sticker before composting and place the sticker in General / Landfill.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample organic waste rule · Requires campus verification',
    uncertaintyReason:
      'Sample guidance places banana peels in Wet / Organic Waste; please confirm local compost bin rules and campus signage.',
  },
  {
    id: 'apple-core',
    name: 'Apple Core & Fruit Scraps',
    aliases: ['apple', 'orange peel', 'fruit waste', 'core', 'mango seed'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Place directly into the green Wet / Organic Waste bin without plastic wrapping.',
    specialHandlingNotes:
      'Remove any wax-coated fruit stickers or rubber bands before tossing.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample organic waste rule · Requires campus verification',
    uncertaintyReason:
      'Standard organic waste in sample guidelines; confirm if citrus rinds have quantity limits in vermicompost pits.',
  },
  {
    id: 'leftover-meal',
    name: 'Leftover Cooked Food',
    aliases: ['rice', 'curry', 'mess food', 'canteen leftovers', 'bread'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Drain excess broth or gravy if possible and scrape food scraps directly into the green Wet / Organic Waste bin.',
    specialHandlingNotes:
      'Keep disposable spoons, aluminum foil wraps, and condiment sachets out of the Wet / Organic Waste bin.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample organic waste rule · Requires campus verification',
    uncertaintyReason:
      'Sample canteen wet/organic rule; verify whether meat or heavy bones are accepted in local campus composters.',
  },
  {
    id: 'coffee-grounds',
    name: 'Coffee Grounds & Paper Filter',
    aliases: ['espresso puck', 'coffee filter', 'used coffee'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Tap spent coffee grounds and unbleached paper filters into the green Wet / Organic Waste bin.',
    specialHandlingNotes:
      'Do not include single-serve plastic coffee pods or foil-sealed capsules in Wet / Organic Waste.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample organic waste rule · Requires campus verification',
    uncertaintyReason:
      'Organic grounds and paper filters are sample compostables; not officially audited on campus.',
  },
  {
    id: 'eggshells',
    name: 'Eggshells & Vegetable Trimmings',
    aliases: ['egg shell', 'veggie peels', 'onion skin', 'potato peel'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Place crushed eggshells and raw vegetable scraps directly into the green Wet / Organic Waste bin.',
    specialHandlingNotes:
      'Keep out plastic mesh produce bags, twist ties, and waxed cartons.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample organic waste rule · Requires campus verification',
    uncertaintyReason:
      'Sample wet/organic food preparation scraps; check local hostel or mess bin signage for confirmation.',
  },
  {
    id: 'used-napkin',
    name: 'Used Paper Napkin / Tissue',
    aliases: ['tissue paper', 'paper towel', 'serviette'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'If only used for food or water, route to Wet / Organic Waste in compost-enabled zones; if soiled with chemicals or sanitizers, use General / Landfill.',
    specialHandlingNotes:
      'Short paper fibers in tissues cannot be recycled into new paper; never put them in Dry Recyclable.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample entry · Not officially campus-approved',
    uncertaintyReason:
      'Some housekeeping teams route clean food napkins to Wet / Organic Waste while others treat all tissues as General / Landfill.',
  },
  {
    id: 'tea-bag',
    name: 'Used Tea Bag',
    aliases: ['teabag', 'tea leaves', 'chai bag'],
    category: 'wet-waste',
    binType: 'Green Compost / Wet Bin',
    disposalInstructions:
      'Squeeze out excess liquid and place paper tea bags in Wet / Organic Waste. Remove metal staples if present.',
    specialHandlingNotes:
      'Silky pyramid-shaped tea bags are often woven from nylon or PET plastic and belong in General / Landfill.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Material varies by brand: paper filter bags compost, whereas synthetic mesh bags leave microplastics.',
  },
  {
    id: 'plastic-bottle',
    name: 'Plastic Bottle',
    aliases: ['water bottle', 'pet bottle', 'soda bottle', 'drink bottle'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Empty remaining liquid, lightly rinse if sugary, crush if possible, and place in the Dry Recyclable bin.',
    specialHandlingNotes:
      'Keep the plastic cap screwed onto the empty bottle so small caps are not lost during sorting.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – requires campus verification',
    uncertaintyReason:
      'Clear PET bottles are typically dry recyclables in sample rules; cap-on vs. cap-off preferences depend on local waste vendors.',
  },
  {
    id: 'paper',
    name: 'Paper',
    aliases: ['notebook paper', 'printed sheet', 'office paper', 'handout'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Keep sheets flat and dry, then place in the Dry Recyclable paper stream.',
    specialHandlingNotes:
      'Remove plastic spiral bindings or heavy metal clips. If paper is wet or food-stained, move it to General / Landfill.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – requires campus verification',
    uncertaintyReason:
      'Clean white and printed paper is sample dry recyclable; glossy coatings or thermal receipts differ.',
  },
  {
    id: 'cardboard',
    name: 'Cardboard',
    aliases: ['delivery box', 'corrugated box', 'parcel carton'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Remove packing tape if easy, flatten the box completely, and place beside or inside the Dry Recyclable bin.',
    specialHandlingNotes:
      'Do not place soaked or grease-stained cardboard in dry recycling; wet fibers ruin paper bales.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – requires campus verification',
    uncertaintyReason:
      'Clean corrugated cardboard is sample dry recyclable; confirm bulk stacking locations with housekeeping.',
  },
  {
    id: 'metal-can',
    name: 'Metal Can',
    aliases: ['aluminum can', 'soda can', 'tin can', 'beverage tin'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Drain all liquid, give a quick rinse to avoid odors, and place in the Dry Recyclable bin.',
    specialHandlingNotes:
      'Watch for sharp edges on opened food tins; tuck lids slightly inward if loose.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – requires campus verification',
    uncertaintyReason:
      'Aluminum and steel cans generally belong in dry recycling; un-rinsed cans with food residue risk contaminating paper.',
  },
  {
    id: 'glass-bottle',
    name: 'Glass Bottle',
    aliases: ['juice bottle', 'glass jar', 'beverage glass'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Empty and rinse briefly, then place carefully in the Dry Recyclable bin (avoid dropping so glass stays intact).',
    specialHandlingNotes:
      'Broken glass should be wrapped safely in thick newspaper and handed to housekeeping rather than placed loose in bags.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample entry · Not officially campus-approved',
    uncertaintyReason:
      'Some campus stations combine glass with dry recyclables while others require a separate glass crate for worker safety.',
  },
  {
    id: 'tetra-pak',
    name: 'Tetra Pak Carton',
    aliases: ['milk carton', 'juice box', 'aseptic carton'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Drain completely, rinse with a splash of water, flatten flat, and place in Dry Recyclable.',
    specialHandlingNotes:
      'Do not leave milk or juice pooled inside; odor attracts pests to indoor bins.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample entry · Not officially campus-approved',
    uncertaintyReason:
      'Tetra Pak contains paper, plastic, and foil layers; confirm whether your campus recycling partner processes cartons.',
  },
  {
    id: 'aluminum-foil',
    name: 'Clean Aluminum Foil',
    aliases: ['foil wrap', 'tin foil', 'foil tray'],
    category: 'dry-recyclable',
    binType: 'Charcoal / Blue Dry Bin',
    disposalInstructions:
      'Wipe off food completely, scrunch clean foil into a golf-ball-sized sphere, and place in Dry Recyclable.',
    specialHandlingNotes:
      'Foil heavily coated with oil or melted cheese cannot be cleaned easily and should go to General / Landfill.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Small foil scraps fall through sorting screens unless balled together, and some vendors reject foil entirely.',
  },
  {
    id: 'food-wrapper',
    name: 'Food Wrapper',
    aliases: ['chip packet', 'candy wrapper', 'snack pouch', 'foil packet'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Shake out crumbs and dispose in the General / Landfill bin. Do not mix into Dry Recyclable.',
    specialHandlingNotes:
      'Most snack wrappers bond thin plastic and aluminum foil together, making standard recycling infeasible.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Some campuses run special multi-layer plastic (MLP) collection drives; verify if a separate MLP drop-off exists.',
  },
  {
    id: 'coffee-cup',
    name: 'Disposable Coffee Cup',
    aliases: ['paper cup', 'tea cup', 'hot drink cup', 'cup lid'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Empty liquid into a sink or drain, separate the plastic lid, and place the lined cup in General / Landfill.',
    specialHandlingNotes:
      'Most disposable paper cups contain a thin polyethylene plastic lining that prevents standard paper recycling.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Certain campus cafes use certified compostable PLA cups; check the cup base label before routing to Wet / Organic Waste.',
  },
  {
    id: 'pizza-box',
    name: 'Greasy Pizza Box',
    aliases: ['soiled cardboard', 'takeout box', 'food carton'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Tear off clean top lid halves for Dry Recyclable, and put the oil-soaked bottom half in General / Landfill.',
    specialHandlingNotes:
      'Food oil and melted cheese bond to paper fibers and cannot be separated during paper pulping.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Industrial composters sometimes accept grease-stained cardboard in Wet / Organic Waste, whereas standard bins treat it as Landfill.',
  },
  {
    id: 'plastic-cutlery',
    name: 'Disposable Plastic Cutlery',
    aliases: ['plastic spoon', 'plastic fork', 'plastic knife', 'stirrer'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Tap off food residue and dispose in the General / Landfill bin.',
    specialHandlingNotes:
      'Small utensils fall through recycling sorting machinery; only place in Wet / Organic Waste if explicitly labeled certified compostable.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Some campus canteens switch to wooden or cornstarch cutlery; check material stamp before choosing Wet / Organic Waste.',
  },
  {
    id: 'thermal-receipt',
    name: 'Thermal Paper Receipt',
    aliases: ['store receipt', 'atm slip', 'canteen bill'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Place shiny thermal paper receipts in General / Landfill rather than the clean paper recycling bin.',
    specialHandlingNotes:
      'Thermal receipts are coated with color-developing chemicals (such as BPA/BPS) that contaminate recycled paper pulp.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Plain non-thermal paper receipts are recyclable, so verify whether a glossy receipt reacts when scratched.',
  },
  {
    id: 'styrofoam-box',
    name: 'Styrofoam Takeout Box',
    aliases: ['thermocol', 'foam container', 'polystyrene'],
    category: 'general-landfill',
    binType: 'Charcoal Landfill Bin',
    disposalInstructions:
      'Empty food scraps into Wet / Organic Waste, then place the foam container into General / Landfill.',
    specialHandlingNotes:
      'Expanded polystyrene (EPS) is not accepted in standard campus dry-recycling bins.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Routed to landfill by default in sample data; check if campus facilities operates an EPS drop-off.',
  },
  {
    id: 'aa-battery',
    name: 'Spent AA / AAA Battery',
    aliases: ['dead battery', 'cell', 'alkaline battery', 'lithium cell'],
    category: 'e-waste-hazardous',
    binType: 'Designated Collection Box',
    disposalInstructions:
      'Do NOT place in regular Wet / Organic, Dry, or Landfill bins. Drop off at a designated E-Waste collection box.',
    specialHandlingNotes:
      'Tape the metal terminals of lithium or 9V batteries before dropping them in a collection box to prevent short circuits.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification (Sample safety rule)',
    sourceNote: 'Sample safety guidance · Not officially campus-approved',
    uncertaintyReason:
      'Exclusion from standard bins is critical for fire safety; exact campus drop-off desk locations are sample data only.',
  },
  {
    id: 'charging-cable',
    name: 'Broken USB Charging Cable',
    aliases: ['usb cord', 'charger wire', 'frayed cable', 'hdmi'],
    category: 'e-waste-hazardous',
    binType: 'Designated Collection Box',
    disposalInstructions:
      'Coil the cable and place it in a designated E-Waste collection box; never put wires in Dry Recyclable.',
    specialHandlingNotes:
      'Cables tangle around municipal sorting rollers and contain copper and PVC coatings that need e-waste processing.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample e-waste rule · Requires campus verification',
    uncertaintyReason:
      'E-waste categorization is sample guidance; confirm which campus desks host active e-waste collection boxes.',
  },
  {
    id: 'power-bank',
    name: 'Dead or Swollen Power Bank',
    aliases: ['portable charger', 'lithium pack', 'laptop battery'],
    category: 'e-waste-hazardous',
    binType: 'Designated Collection Box',
    disposalInstructions:
      'Keep out of all standard bins and hand directly to an E-Waste collection point or campus safety desk.',
    specialHandlingNotes:
      'If a battery pack is swollen, warm, or punctured, store it in a cool open area away from flammable items and alert staff.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification (Sample safety rule)',
    sourceNote: 'Sample safety guidance · Not officially campus-approved',
    uncertaintyReason:
      'Lithium-ion packs cause bin fires when crushed in compactor trucks; official campus handover points need confirmation.',
  },
  {
    id: 'led-bulb',
    name: 'Burned-Out LED / CFL Bulb',
    aliases: ['light bulb', 'tube light', 'cfl', 'lamp'],
    category: 'e-waste-hazardous',
    binType: 'Designated Collection Box',
    disposalInstructions:
      'Keep bulbs intact inside their cardboard sleeve if available and deposit at an E-Waste / Special drop-off box.',
    specialHandlingNotes:
      'CFL bulbs contain trace mercury vapor; never crush or place in regular glass recycling.',
    confidenceLevel: 'needs-verification',
    confidenceLabel: 'Needs verification',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Disposal procedures differ between incandescent, LED, and mercury-containing CFL lamps; confirm with campus maintenance.',
  },
  {
    id: 'earbuds',
    name: 'Broken Wired Earphones / Earbuds',
    aliases: ['headphones', 'earphones', 'audio jack'],
    category: 'e-waste-hazardous',
    binType: 'Designated Collection Box',
    disposalInstructions:
      'Place broken earphones and charging cases inside a designated E-Waste collection box.',
    specialHandlingNotes:
      'Wireless earbud cases contain tiny lithium-ion cells that should never enter general landfill or compactor bags.',
    confidenceLevel: 'sample-unverified',
    confidenceLabel: 'Sample data – not yet verified',
    sourceNote: 'Sample data – not officially campus-approved',
    uncertaintyReason:
      'Collection box acceptance for small consumer audio accessories varies by campus e-waste partner.',
  },
];

// Do not invent or seed fake campus bin locations; real campus locations are added by admins.
export const SEED_CAMPUS_BINS: CampusBin[] = [];
