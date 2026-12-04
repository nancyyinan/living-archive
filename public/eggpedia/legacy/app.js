const CATEGORIES = {
  origin: { label: 'Origin', color: '#9583ad', glyph: '○' },
  production: { label: 'Production', color: '#748a70', glyph: '×' },
  journey: { label: 'Journey', color: '#6f889a', glyph: '—' },
  economy: { label: 'Economy', color: '#b56b4f', glyph: '◇' },
  nutrition: { label: 'Nutrition', color: '#b88f28', glyph: '+' },
  culture: { label: 'Culture', color: '#ae727d', glyph: '✣' },
  technology: { label: 'Technology', color: '#7f7567', glyph: '□' }
};

const SOURCES = {
  'psu-reproduction': { label: 'Penn State Extension · Hen Reproduction', url: 'https://extension.psu.edu/hen-reproduction' },
  'psu-embryo': { label: 'Penn State Extension · Embryo Development', url: 'https://extension.psu.edu/programs/4-h/opportunities/projects/animal-science/poultry/raising-rearing/viii-other-online-resources/embryo-development' },
  'usda-nass-2024': { label: 'USDA NASS · Chickens and Eggs 2024 Summary', url: 'https://www.nass.usda.gov/Publications/Todays_Reports/reports/ckegan25.pdf' },
  'usda-ers-mar-2025': { label: 'USDA ERS · Livestock, Dairy, and Poultry Outlook, March 2025', url: 'https://www.ers.usda.gov/media/10705/ldp-m-369.pdf' },
  'usda-ams-grades': { label: 'USDA AMS · Egg Grading Shields', url: 'https://www.ams.usda.gov/grades-standards/egg/grade-shields' },
  'fda-cold-chain': { label: 'FDA · Food Code 2022', url: 'https://www.fda.gov/media/184685/download' },
  'usda-ers-may-2025': { label: 'USDA ERS · Livestock, Dairy, and Poultry Outlook, May 2025', url: 'https://ers.usda.gov/sites/default/files/_laserfiche/outlooks/112616/LDP-M-371.pdf' },
  'bls-fred-eggs': { label: 'U.S. Bureau of Labor Statistics via FRED · APU0000708111', url: 'https://fred.stlouisfed.org/data/APU0000708111' },
  'usda-ars-sr28': { label: 'USDA ARS · National Nutrient Database SR28', url: 'https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg01.pdf' },
  'usda-protein': { label: 'USDA National Agricultural Library · Protein content table', url: 'https://www.nal.usda.gov/sites/default/files/page-files/Protein.pdf' },
  'smithsonian-eggs': { label: 'Smithsonian · Designing Easter Eggs', url: 'https://www.si.edu/stories/designing-easter-eggs' },
  'maff-tamagoyaki': { label: 'Japan MAFF · Our Regional Cuisines: Tamagoyaki', url: 'https://www.maff.go.jp/e/policies/market/k_ryouri/search_menu/3533/index.html' },
  'go-to-work': { label: 'Julia Haugeneder & Magdalena Kreinecker · Go to Work on an Egg', url: 'https://juliahaugeneder.com/work/go-to-work-on-an-egg/' },
  'usda-shell-color': { label: 'USDA AMS · Egg Grading Manual: Shell Color', url: 'https://www.ams.usda.gov/sites/default/files/media/Egg%20Grading%20Manual.pdf#page=21' },
  'ostertag-pigments': { label: 'Ostertag et al. · Pigmentation of White, Brown, and Green Chicken Eggshells', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6682939/' },
  'wei-brownness': { label: 'Wei et al. · Genes and metabolites regulating eggshell brownness', url: 'https://pubmed.ncbi.nlm.nih.gov/36411402/' },
  'wang-blue-shell': { label: 'Wang et al. · SLCO1B3 and the blue eggshell', url: 'https://journals.plos.org/plosgenetics/article?id=10.1371/journal.pgen.1003183' },
  'yang-shell-pigments': { label: 'Yang et al. · Pigments in differently colored chicken eggshells', url: 'https://pubmed.ncbi.nlm.nih.gov/37043933/' },
  'ning-speckles': { label: 'Ning et al. · Structural characteristics of speckled chicken eggshells', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9801207/' }
};

const SHELL_SPECIMENS = {
  white: {
    number: '0001', label: 'White shell', subtitle: 'Low-visible-pigment system', archiveTag: 'white shell', accent: '#a89c84',
    thesis: 'White is not an empty or neutral shell. It is the calcite structure read with very little visible pigment—and a color category that markets still sort, price, and mythologize.',
    metrics: [
      ['Visible pigment', 'Very low'], ['Structural base', 'Calcite-rich'], ['Formation site', 'Shell gland'], ['USDA quality', 'Not a factor']
    ],
    lenses: [
      ['Material', 'Chicken shell is a calcite-rich mineral structure with an organic matrix. Spectroscopy can still detect protoporphyrin IX in white shells, even when the surface reads as unpigmented.'],
      ['Production', 'White Leghorn hens are used as a white-shell comparison line in pigment studies. “White” is a phenotype produced by the bird and shell gland, not a bleaching step.'],
      ['Market myth', 'USDA states that shell color does not affect egg quality and is not part of U.S. grades. White and brown eggs are nevertheless sorted and packed separately.'],
      ['Pedia question', 'When a market calls one surface “standard,” which biological and cultural differences disappear from view?']
    ],
    recordIds: ['shell-white-material', 'shell-white-control', 'shell-color-not-grade', 'shell-brown-market'],
    sourceIds: ['ostertag-pigments', 'wei-brownness', 'usda-shell-color']
  },
  brown: {
    number: '0002', label: 'Brown shell', subtitle: 'Protoporphyrin IX system', archiveTag: 'brown shell', accent: '#a45f3f',
    thesis: 'Brown is an active deposition process. A heme-pathway pigment is synthesized and stored in the shell gland, then becomes a visible surface that consumers often mistake for nutrition or quality.',
    metrics: [
      ['Dominant pigment', 'Protoporphyrin IX'], ['Key gene signal', 'ALAS1'], ['Formation site', 'Shell gland'], ['Market reading', 'Premium / “natural”']
    ],
    lenses: [
      ['Chemistry', 'Protoporphyrin IX is the primary pigment associated with brownness. Darker measured shells contain more of it; pigment can aggregate differently in brown and green shells.'],
      ['Formation', 'A 2022 comparison of white, light-brown, and dark-brown lines found protoporphyrin IX synthesized de novo and stored in the shell gland, with ALAS1 implicated in regulation.'],
      ['Variation', 'Brownness is not one stable swatch. Pigment load, aggregation, genetics, laying stage, and the cuticle can all change what the eye reads.'],
      ['Market myth', 'Color can influence preference and packaging, but it does not create a USDA grade or prove greater food value.']
    ],
    recordIds: ['shell-brown-pigment', 'shell-brown-gland', 'shell-brown-market', 'shell-color-not-grade'],
    sourceIds: ['wei-brownness', 'ostertag-pigments', 'usda-shell-color']
  },
  blue: {
    number: '0003', label: 'Blue–green shell', subtitle: 'Biliverdin + gene-expression system', archiveTag: 'blue-green shell', accent: '#638f88',
    thesis: 'Blue–green is both chemistry and evolutionary history: biliverdin changes the shell body, while a retroviral insertion can switch on a transporter gene in the hen’s shell gland.',
    metrics: [
      ['Signature pigment', 'Biliverdin'], ['Causal locus', 'SLCO1B3'], ['Genetic event', 'EAV-HP insertion'], ['Green tones', 'Pigment mixture']
    ],
    lenses: [
      ['Chemistry', 'Biliverdin produces the blue–green family. Green and olive appearances can include both biliverdin and protoporphyrin IX rather than a single pure pigment.'],
      ['Genetics', 'An approximately 4.2 kb EAV-HP insertion upstream of SLCO1B3 promotes expression of the transporter in the uterus or shell gland and is associated with blue eggshells.'],
      ['Parallel history', 'The research found different insertion sites in Araucana and Chinese blue-shelled chickens, evidence of independent integration events on two continents.'],
      ['Pedia question', 'Can one shell surface hold a record of domestication, molecular mutation, regional breeding, and contemporary novelty marketing at once?']
    ],
    recordIds: ['shell-blue-biliverdin', 'shell-blue-slco1b3', 'shell-green-mixture', 'shell-color-not-grade'],
    sourceIds: ['wang-blue-shell', 'yang-shell-pigments', 'ostertag-pigments', 'usda-shell-color']
  },
  speckled: {
    number: '0004', label: 'Speckled & patterned', subtitle: 'Uneven-deposition system', archiveTag: 'speckled shell', accent: '#87664f',
    thesis: 'A speckle is not a fourth pigment. It is a distribution event: protoporphyrin IX gathers unevenly, turning the shell into a map of timing, material deposition, and consumer judgment.',
    metrics: [
      ['Pattern pigment', 'Protoporphyrin IX'], ['Mechanism', 'Uneven deposition'], ['Local structure', 'Thicker speckled area'], ['Separate species?', 'No']
    ],
    lenses: [
      ['Pattern', 'A 2022 chicken study measured significantly more protoporphyrin IX in speckled regions than in adjacent normal regions. The spot is a concentration difference, not printed decoration.'],
      ['Microstructure', 'Speckled regions contained more deposited material between the vertical crystal and cuticle layers and were locally thicker than adjacent areas.'],
      ['Quality caution', 'The same study found no broad shell-quality difference between normal and speckled eggs beyond color lightness. A visible mark should not be treated as a simple defect or strength claim.'],
      ['Economy', 'Speckles affect consumer preference and economic value. A biological irregularity becomes a sorting category as soon as the egg enters a market.']
    ],
    recordIds: ['shell-speckle-pigment', 'shell-speckle-structure', 'shell-speckle-market', 'shell-color-not-grade'],
    sourceIds: ['ning-speckles', 'usda-shell-color']
  }
};

const CURATED_RECORDS = [
  { id: 'origin-formation', category: 'origin', title: 'A little more than 24 hours', description: 'A hen usually forms a complete egg in a little more than 24 hours as the yolk moves through the oviduct.', type: 'Quantitative process', value: '>24 hours', period: 'Biological cycle', sourceId: 'psu-reproduction', tags: ['formation', 'process', 'animal body'] },
  { id: 'origin-embryo', category: 'origin', title: 'Development before laying', description: 'In a fertilized egg, development begins before laying; major hatching changes occur between incubation days 18 and 21.', type: 'Documented process', value: 'Days 18–21', period: 'Incubation', sourceId: 'psu-embryo', tags: ['development', 'incubation', 'animal body'] },
  { id: 'production-scale', category: 'production', title: '109 billion eggs in 2024', description: 'U.S. egg production totaled 109 billion in 2024, with an annual average of 375 million layers.', type: 'Quantitative observation', value: '109 billion eggs', period: '2024', sourceId: 'usda-nass-2024', tags: ['production', 'industrial agriculture', 'scale'] },
  { id: 'production-hpai', category: 'production', title: '50.7 million laying hens lost', description: 'The October 2024–March 10, 2025 HPAI wave resulted in the loss of 50.7 million laying hens.', type: 'Documented event', value: '50.7 million hens', period: '2024–2025', sourceId: 'usda-ers-mar-2025', tags: ['HPAI', 'supply disruption', 'industrial agriculture', 'price'] },
  { id: 'journey-grade', category: 'journey', title: 'Quality becomes a grade', description: 'Officially graded shell eggs are categorized as U.S. Grade AA, A, or B under documented quality standards.', type: 'Categorical process', value: 'AA · A · B', period: 'Current standard', sourceId: 'usda-ams-grades', tags: ['grading', 'quality', 'state regulation', 'standardization'] },
  { id: 'journey-cold', category: 'journey', title: 'A 45°F cold chain', description: 'Packed shell eggs for consumer use must be stored and transported at an ambient temperature no higher than 45°F.', type: 'Quantitative threshold', value: '≤45°F / 7°C', period: 'Current standard', sourceId: 'fda-cold-chain', tags: ['transport', 'refrigeration', 'state regulation', 'infrastructure'] },
  { id: 'wholesale-feb-2025', category: 'economy', title: 'February wholesale price', description: 'USDA ERS reports the February 2025 monthly wholesale price at approximately $8.20 per dozen.', type: 'Quantitative observation', value: '≈$8.20 / dozen', period: 'February 2025', sourceId: 'usda-ers-may-2025', tags: ['wholesale', 'price', 'market'] },
  { id: 'wholesale-mar-2025', category: 'economy', title: 'March wholesale price', description: 'USDA ERS reports the March 2025 monthly wholesale price at approximately $5.34 per dozen.', type: 'Quantitative observation', value: '≈$5.34 / dozen', period: 'March 2025', sourceId: 'usda-ers-may-2025', tags: ['wholesale', 'price', 'market'] },
  { id: 'retail-feb-2025', category: 'economy', title: 'February retail price', description: 'The U.S. city average price for Grade A large eggs was $5.897 per dozen in February 2025.', type: 'Quantitative observation', value: '$5.897 / dozen', period: 'February 2025', sourceId: 'bls-fred-eggs', tags: ['retail', 'price', 'market'] },
  { id: 'retail-mar-2025', category: 'economy', title: 'March retail price', description: 'The U.S. city average price for Grade A large eggs was $6.227 per dozen in March 2025.', type: 'Quantitative observation', value: '$6.227 / dozen', period: 'March 2025', sourceId: 'bls-fred-eggs', tags: ['retail', 'price', 'market'] },
  { id: 'nutrition-energy', category: 'nutrition', title: '72 kilocalories', description: 'One large raw whole egg, a 50 g edible portion, contains 72 kilocalories in the USDA reference record.', type: 'Quantitative observation', value: '72 kcal / large egg', period: 'Reference serving', sourceId: 'usda-ars-sr28', tags: ['nutrition', 'large egg', 'standardization'] },
  { id: 'nutrition-protein', category: 'nutrition', title: '6.28 grams of protein', description: 'One large raw whole egg contains 6.28 grams of protein in the USDA reference table.', type: 'Quantitative observation', value: '6.28 g / large egg', period: 'Reference serving', sourceId: 'usda-protein', tags: ['nutrition', 'large egg', 'labor power'] },
  { id: 'culture-pysanka', category: 'culture', title: 'A symbol of new life', description: 'Polish pisanka and Ukrainian pysanka are exchanged at Easter and may symbolize new life, fertility, and protection.', type: 'Documented cultural context', value: 'New life · fertility · protection', period: 'Living tradition', sourceId: 'smithsonian-eggs', tags: ['symbolism', 'decoration', 'ritual'] },
  { id: 'culture-tamagoyaki', category: 'culture', title: 'A regional culinary practice', description: 'Tokyo-style tamagoyaki is thick and sweet; Kansai dashimaki uses dashi and is cooked without browning.', type: 'Documented cultural process', value: 'Tokyo · Kansai', period: 'Living tradition', sourceId: 'maff-tamagoyaki', tags: ['culinary practice', 'region', 'domestic labor'] },
  { id: 'egg-marketing-board', category: 'economy', title: 'The state enters the egg market', description: 'The British Egg Marketing Board was created in 1956 to stabilize prices and organize a nationally standardized egg market.', type: 'Policy and market institution', value: 'National price system', period: '1956–1971', sourceId: 'go-to-work', tags: ['state regulation', 'market', 'price', 'standardization'] },
  { id: 'go-to-work-campaign', category: 'culture', title: '“Go to work on an egg”', description: 'After wartime shortages and rationing ended, a national advertising campaign promoted the egg as an efficient breakfast for a healthy workforce.', type: 'Advertising campaign', value: 'Breakfast as labor power', period: '1957–1971', sourceId: 'go-to-work', tags: ['advertising', 'labor power', 'state regulation', 'consumption'] },
  { id: 'egg-as-clock', category: 'technology', title: 'From egg-time to timed egg', description: 'Before standardized mechanical time, the duration of cooking an egg could describe a short distance; later, clock time became a tool for controlling both cooking and labor.', type: 'Historical measurement practice', value: 'Food → unit of time', period: 'Before and after the 19th century', sourceId: 'go-to-work', tags: ['labor', 'time', 'standardization', 'domestic technology'] },
  { id: 'microwave-egg-cooker', category: 'technology', title: 'The microwave egg cooker', description: 'A plastic membrane was designed to contain the egg during microwave heating, joining a naturally fragile material to a synthetic protective shell.', type: 'Domestic technology', value: 'Plastic containment', period: '20th century', sourceId: 'go-to-work', tags: ['plastic', 'domestic technology', 'material', 'containment'] },
  { id: 'shell-white-material', category: 'origin', title: 'White is a low-pigment reading', description: 'A white shell is still a calcite-rich composite with an organic matrix. Spectroscopy detected protoporphyrin IX in white shells even when visible pigment was very low.', type: 'Material evidence', value: 'Low visible pigment', period: '2019 study', sourceId: 'ostertag-pigments', tags: ['white shell', 'shell pigment', 'calcite', 'material'] },
  { id: 'shell-white-control', category: 'production', title: 'White Leghorn as comparison line', description: 'A study comparing eggshell brownness used White Leghorn hens as the white-shell group alongside light- and dark-brown Rhode Island Red lines.', type: 'Research comparison', value: 'White-shell control', period: '2022 study', sourceId: 'wei-brownness', tags: ['white shell', 'breed', 'research method', 'production'] },
  { id: 'shell-color-not-grade', category: 'economy', title: 'Shell color is not a quality grade', description: 'USDA guidance states that shell color does not affect egg quality and is not a factor in U.S. standards or grades, although eggs are sorted and marketed by color.', type: 'Regulatory distinction', value: 'Color ≠ grade', period: 'Current standard', sourceId: 'usda-shell-color', tags: ['white shell', 'brown shell', 'blue-green shell', 'speckled shell', 'grading', 'market myth'] },
  { id: 'shell-brown-pigment', category: 'origin', title: 'Brownness is protoporphyrin IX', description: 'Protoporphyrin IX is the primary pigment associated with brown chicken eggshells; measured brownness rises with pigment content and aggregation.', type: 'Pigment chemistry', value: 'Protoporphyrin IX', period: '2019–2022 studies', sourceId: 'ostertag-pigments', tags: ['brown shell', 'shell pigment', 'protoporphyrin IX', 'chemistry'] },
  { id: 'shell-brown-gland', category: 'production', title: 'Brown pigment is made in the shell gland', description: 'Comparative work found protoporphyrin IX synthesized de novo and stored in the shell gland, identifying ALAS1 as a key regulator of brownness.', type: 'Biological process', value: 'Shell gland · ALAS1', period: '2022 study', sourceId: 'wei-brownness', tags: ['brown shell', 'shell gland', 'protoporphyrin IX', 'genetics'] },
  { id: 'shell-brown-market', category: 'economy', title: 'A color becomes a market segment', description: 'White and brown eggs are commonly sorted and packed separately even though official U.S. grades do not treat shell color as a quality factor.', type: 'Market classification', value: 'Sorted by color', period: 'Current practice', sourceId: 'usda-shell-color', tags: ['brown shell', 'white shell', 'market', 'consumer preference', 'grading'] },
  { id: 'shell-blue-biliverdin', category: 'origin', title: 'Biliverdin shifts the shell blue–green', description: 'Biliverdin is the signature pigment of blue–green shells; pigment studies connect HMOX1 expression with biliverdin content in differently colored shells.', type: 'Pigment chemistry', value: 'Biliverdin', period: '2023 study', sourceId: 'yang-shell-pigments', tags: ['blue-green shell', 'shell pigment', 'biliverdin', 'chemistry'] },
  { id: 'shell-blue-slco1b3', category: 'origin', title: 'A retroviral insertion switches on blue', description: 'A roughly 4.2 kb EAV-HP insertion upstream of SLCO1B3 promotes expression in the shell gland and is strongly associated with the blue-shell phenotype.', type: 'Genetic mechanism', value: 'EAV-HP → SLCO1B3', period: '2013 study', sourceId: 'wang-blue-shell', tags: ['blue-green shell', 'genetics', 'SLCO1B3', 'domestication'] },
  { id: 'shell-green-mixture', category: 'technology', title: 'Green is a mixture, not a swatch', description: 'Spectroscopy found green shell appearance associated with both protoporphyrin IX and biliverdin, showing how one visible color can combine pigment systems.', type: 'Spectroscopic evidence', value: 'PPIX + biliverdin', period: '2019 study', sourceId: 'ostertag-pigments', tags: ['blue-green shell', 'shell pigment', 'spectroscopy', 'protoporphyrin IX', 'biliverdin'] },
  { id: 'shell-speckle-pigment', category: 'origin', title: 'A speckle is concentrated pigment', description: 'Speckled regions contained significantly more protoporphyrin IX than immediately adjacent non-speckled shell in a study of chicken eggs.', type: 'Spatial pigment evidence', value: 'Uneven PPIX', period: '2022 study', sourceId: 'ning-speckles', tags: ['speckled shell', 'shell pigment', 'protoporphyrin IX', 'pattern'] },
  { id: 'shell-speckle-structure', category: 'technology', title: 'The spot has a local structure', description: 'Researchers observed more deposited material between the vertical crystal and cuticle layers, making speckled regions locally thicker than adjacent areas.', type: 'Microscopy evidence', value: 'Locally thicker', period: '2022 study', sourceId: 'ning-speckles', tags: ['speckled shell', 'microstructure', 'cuticle', 'material'] },
  { id: 'shell-speckle-market', category: 'economy', title: 'Irregularity becomes economic value', description: 'Speckles influence consumer preference and egg value, turning uneven biological deposition into a commercial sorting signal.', type: 'Market consequence', value: 'Pattern → preference', period: '2022 study', sourceId: 'ning-speckles', tags: ['speckled shell', 'market', 'consumer preference', 'sorting'] }
].map(record => ({ ...record, status: 'curated' }));

const STORAGE_KEY = 'eggpedia-platform-v1';
const LEGACY_STORAGE_KEY = 'egg-otherwise-platform-v2';
const defaultState = {
  saved: [], notes: {}, submissions: [], collectionTitle: 'My Eggpedia Tapestry', collectionNote: '',
  search: '', categories: Object.keys(CATEGORIES), statuses: ['curated', 'community'], activeTags: [], sort: 'relevance', mode: 'index', specimen: 'brown'
};

let state = loadState();
let currentRoute = 'archive';
let toastTimer;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
const slug = value => String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY) || 'null');
    if (!stored) return { ...defaultState };
    const migrated = {
      ...defaultState, ...stored,
      saved: Array.isArray(stored.saved) ? stored.saved : [],
      notes: stored.notes && typeof stored.notes === 'object' ? stored.notes : {},
      submissions: Array.isArray(stored.submissions) ? stored.submissions : [],
      categories: Array.isArray(stored.categories) ? stored.categories.filter(key => CATEGORIES[key]) : Object.keys(CATEGORIES),
      statuses: Array.isArray(stored.statuses) ? stored.statuses.filter(value => ['curated', 'community'].includes(value)) : ['curated', 'community'],
      activeTags: Array.isArray(stored.activeTags) ? stored.activeTags : [],
      specimen: SHELL_SPECIMENS[stored.specimen] ? stored.specimen : 'brown'
    };
    if (migrated.collectionTitle === 'My Egg Tapestry') migrated.collectionTitle = 'My Eggpedia Tapestry';
    return migrated;
  } catch { return { ...defaultState }; }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function allRecords() { return [...CURATED_RECORDS, ...state.submissions]; }
function recordById(id) { return allRecords().find(record => record.id === id); }
function sourceFor(record) {
  if (record.status === 'community') return { label: record.contributor ? `Community draft · ${record.contributor}` : 'Community draft', url: record.sourceUrl };
  return SOURCES[record.sourceId];
}
function allTags() {
  const counts = new Map();
  allRecords().forEach(record => record.tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
function yearOf(record) {
  const years = String(record.period || '').match(/\d{4}/g);
  return years ? Number(years[0]) : 9999;
}
function sharedTags(first, second) { return first.tags.filter(tag => second.tags.includes(tag)); }

function init() {
  renderStaticOptions();
  bindEvents();
  syncControls();
  renderAll();
  const route = location.hash.replace('#', '');
  if (['archive', 'tags', 'tapestry', 'contribute', 'about'].includes(route)) navigate(route, false);
}

function renderStaticOptions() {
  $('#contribute-category').innerHTML = '<option value="">Choose one</option>' + Object.entries(CATEGORIES).map(([key, category]) => `<option value="${key}">${category.label}</option>`).join('');
}

function syncControls() {
  $('#archive-search').value = state.search;
  $('#sort-select').value = state.sort;
  $('#collection-title').value = state.collectionTitle;
  $('#collection-note').value = state.collectionNote;
}

function renderSpecimen() {
  const specimen = SHELL_SPECIMENS[state.specimen] || SHELL_SPECIMENS.brown;
  const related = specimen.recordIds.map(recordById).filter(Boolean);
  const sources = specimen.sourceIds.map(id => SOURCES[id]).filter(Boolean);
  $('#stage-specimen-number').textContent = `Specimen ${specimen.number}`;
  $('#egg-hero').dataset.specimen = state.specimen;
  $$('[data-specimen]').forEach(button => {
    const active = button.dataset.specimen === state.specimen;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  $('#specimen-dossier').style.setProperty('--specimen-accent', specimen.accent);
  $('#specimen-dossier').innerHTML = `
    <div class="dossier-heading">
      <div><span>Specimen ${specimen.number}</span><h3>${escapeHtml(specimen.label)}</h3><p>${escapeHtml(specimen.subtitle)}</p></div>
      <span class="dossier-status">Evidence set · ${related.length}</span>
    </div>
    <p class="dossier-thesis">${escapeHtml(specimen.thesis)}</p>
    <dl class="specimen-metrics">${specimen.metrics.map(([term, value]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
    <div class="dossier-lenses">${specimen.lenses.map(([title, copy], index) => `<article><span>${String(index + 1).padStart(2, '0')}</span><div><h4>${escapeHtml(title)}</h4><p>${escapeHtml(copy)}</p></div></article>`).join('')}</div>
    <section class="dossier-evidence">
      <div class="dossier-section-heading"><h4>Connected archive records</h4><button data-specimen-archive="${state.specimen}" data-tag="${escapeHtml(specimen.archiveTag)}">Open all ${related.length} in Archive ↓</button></div>
      <div class="dossier-records">${related.map(record => `<button data-record="${record.id}" style="--record-color:${CATEGORIES[record.category].color}"><span>${CATEGORIES[record.category].label}</span><strong>${escapeHtml(record.title)}</strong><small>${escapeHtml(record.value)}</small></button>`).join('')}</div>
    </section>
    <section class="dossier-sources"><h4>Primary evidence</h4>${sources.map(source => `<a href="${source.url}" target="_blank" rel="noreferrer">${escapeHtml(source.label)} ↗</a>`).join('')}</section>`;
}

function selectSpecimen(id) {
  if (!SHELL_SPECIMENS[id] || id === state.specimen) return;
  const shellTags = Object.values(SHELL_SPECIMENS).map(item => item.archiveTag);
  const archiveIsFollowingSpecimen = state.activeTags.some(tag => shellTags.includes(tag));
  state.specimen = id;
  if (archiveIsFollowingSpecimen) state.activeTags = [SHELL_SPECIMENS[id].archiveTag];
  saveState();
  archiveIsFollowingSpecimen ? renderAll() : renderSpecimen();
  window.dispatchEvent(new CustomEvent('eggpedia:specimen-change', { detail: { id } }));
}

function renderAll() {
  const records = allRecords();
  $('#stat-records').textContent = records.length;
  $('#stat-tags').textContent = allTags().length;
  $('#stat-sources').textContent = new Set(records.map(record => sourceFor(record)?.url).filter(Boolean)).size;
  $('#saved-count').textContent = state.saved.length;
  $('#curated-count').textContent = CURATED_RECORDS.length;
  $('#draft-count').textContent = state.submissions.length;
  renderSpecimen();
  renderFilters();
  renderArchive();
  renderTags();
  renderTapestry();
}

function renderFilters() {
  const counts = Object.fromEntries(Object.keys(CATEGORIES).map(key => [key, allRecords().filter(record => record.category === key).length]));
  $('#category-filters').innerHTML = Object.entries(CATEGORIES).map(([key, category]) => `
    <label class="check-row" style="--check-color:${category.color}"><input type="checkbox" value="${key}" data-category-filter ${state.categories.includes(key) ? 'checked' : ''}><span>${category.label}</span><small>${counts[key]}</small></label>`).join('');
  $$('[data-status-filter]').forEach(input => { input.checked = state.statuses.includes(input.value); });
  $('#active-tags').innerHTML = state.activeTags.length
    ? state.activeTags.map(tag => `<button class="tag-chip is-active" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')
    : '<p>No tag selected.</p>';
}

function filteredRecords() {
  const query = state.search.trim().toLowerCase();
  let records = allRecords().filter(record => state.categories.includes(record.category) && state.statuses.includes(record.status));
  if (state.activeTags.length) records = records.filter(record => state.activeTags.every(tag => record.tags.includes(tag)));
  if (query) {
    records = records.filter(record => [record.title, record.description, record.type, record.value, record.period, record.tags.join(' '), CATEGORIES[record.category].label].join(' ').toLowerCase().includes(query));
  }
  if (state.sort === 'oldest') records.sort((a, b) => yearOf(a) - yearOf(b));
  if (state.sort === 'newest') records.sort((a, b) => yearOf(b) - yearOf(a));
  if (state.sort === 'title') records.sort((a, b) => a.title.localeCompare(b.title));
  return records;
}

function renderArchive() {
  const records = filteredRecords();
  const activeMode = window.matchMedia('(max-width: 520px)').matches ? 'index' : state.mode;
  $('#result-count').textContent = `${records.length} record${records.length === 1 ? '' : 's'}`;
  const contexts = [];
  if (state.search) contexts.push(`matching “${state.search}”`);
  if (state.activeTags.length) contexts.push(`tagged ${state.activeTags.join(' + ')}`);
  $('#result-context').textContent = contexts.length ? ` ${contexts.join(' and ')}` : ' in the full archive';
  $('#archive-index').hidden = activeMode !== 'index';
  $('#archive-constellation').hidden = activeMode !== 'constellation';
  $$('.view-switch button').forEach(button => {
    const active = button.dataset.mode === activeMode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (!records.length) {
    $('#archive-index').innerHTML = '<div class="empty-results"><h2>No records found.</h2><p>Try clearing a filter, or contribute the missing connection.</p><button class="quiet-button" data-clear-inline>Clear filters</button></div>';
  } else {
    $('#archive-index').innerHTML = records.map(recordRowHtml).join('');
  }
  renderConstellation(records);
}

function recordRowHtml(record) {
  const category = CATEGORIES[record.category];
  const saved = state.saved.includes(record.id);
  return `<article class="record-row" style="--category-color:${category.color}">
    <div class="record-period">${escapeHtml(record.period || 'Undated')}</div>
    <div><span class="category-label">${category.label}</span>${record.status === 'community' ? '<span class="draft-badge">Community draft</span>' : ''}</div>
    <button class="record-main" data-record="${record.id}"><h2>${escapeHtml(record.title)}</h2><small>${escapeHtml(record.type)} · ${escapeHtml(record.value || '')}</small></button>
    <div><p class="record-description">${escapeHtml(record.description)}</p><div class="record-tags">${record.tags.map(tag => `<button class="tag-chip" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}</div></div>
    <div class="record-actions"><button class="save-button ${saved ? 'is-saved' : ''}" data-save="${record.id}">${saved ? '✓ Saved' : '+ Tapestry'}</button></div>
  </article>`;
}

function renderConstellation(records) {
  const container = $('#archive-constellation');
  if (!records.length) { container.innerHTML = '<div class="empty-results"><h2>No nodes in this view.</h2></div>'; return; }
  const width = 980;
  const height = 680;
  const cx = width / 2;
  const cy = height / 2;
  const placed = records.map((record, index) => {
    const categoryIndex = Object.keys(CATEGORIES).indexOf(record.category);
    const angleBase = (Math.PI * 2 * categoryIndex / Object.keys(CATEGORIES).length) - Math.PI / 2;
    const peers = records.filter(item => item.category === record.category);
    const peerIndex = peers.findIndex(item => item.id === record.id);
    const spread = (peerIndex - (peers.length - 1) / 2) * .13;
    const radius = 220 + (peerIndex % 3) * 48;
    return { record, x: cx + Math.cos(angleBase + spread) * radius, y: cy + Math.sin(angleBase + spread) * radius, index };
  });
  const lines = [];
  placed.forEach((first, i) => placed.slice(i + 1).forEach(second => {
    const shared = sharedTags(first.record, second.record);
    if (!shared.length) return;
    const emphasized = state.activeTags.some(tag => shared.includes(tag));
    lines.push(`<line x1="${first.x}" y1="${first.y}" x2="${second.x}" y2="${second.y}" class="${emphasized ? 'is-tag-match' : ''}"><title>${escapeHtml(shared.join(', '))}</title></line>`);
  }));
  const nodes = placed.map(({ record, x, y }) => {
    const category = CATEGORIES[record.category];
    const shortTitle = record.title.length > 29 ? `${record.title.slice(0, 27)}…` : record.title;
    return `<g class="node" data-record="${record.id}" style="--node-color:${category.color}" tabindex="0" role="button" aria-label="Open ${escapeHtml(record.title)}">
      <circle cx="${x}" cy="${y}" r="7"></circle>
      <text x="${x}" y="${y + 23}">${escapeHtml(shortTitle)}</text>
      <text class="node-meta" x="${x}" y="${y + 36}">${category.label}</text>
    </g>`;
  }).join('');
  container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Records connected by shared tags">
    ${lines.join('')}
    <path class="egg-shape" d="M490 250 C450 250 418 322 418 379 C418 429 450 456 490 456 C530 456 562 429 562 379 C562 322 530 250 490 250 Z"></path>
    <text class="egg-copy" x="490" y="354">${records.length} records</text><text class="egg-subcopy" x="490" y="372">connected by tags</text>
    ${nodes}
  </svg>`;
}

function renderTags() {
  const query = ($('#tag-search')?.value || '').toLowerCase();
  const tags = allTags().filter(([tag]) => tag.toLowerCase().includes(query));
  $('#tag-directory').innerHTML = tags.map(([tag, count]) => {
    const systems = new Set(allRecords().filter(record => record.tags.includes(tag)).map(record => record.category)).size;
    return `<button data-tag-page="${escapeHtml(tag)}"><strong>${escapeHtml(tag)}</strong><i>${count}</i><small>${count} record${count === 1 ? '' : 's'} across ${systems} system${systems === 1 ? '' : 's'}</small></button>`;
  }).join('') || '<div class="empty-results"><p>No matching tags.</p></div>';
}

function renderTapestry() {
  const records = state.saved.map(recordById).filter(Boolean);
  $('#saved-count').textContent = records.length;
  const systems = [...new Set(records.map(record => record.category))];
  const tags = [...new Set(records.flatMap(record => record.tags))];
  $('#tapestry-summary').innerHTML = records.length ? [
    `<span class="summary-chip">${records.length} record${records.length === 1 ? '' : 's'}</span>`,
    `<span class="summary-chip">${systems.length} system${systems.length === 1 ? '' : 's'}</span>`,
    ...tags.slice(0, 8).map(tag => `<span class="summary-chip">#${escapeHtml(tag)}</span>`)
  ].join('') : '';
  if (!records.length) {
    $('#tapestry-list').innerHTML = '<div class="empty-tapestry"><div class="empty-egg"></div><h2>Your tapestry is empty.</h2><p>Save records from the archive to build a situated reading path.</p><button class="primary-button" data-route="archive">Browse the archive</button></div>';
    return;
  }
  $('#tapestry-list').innerHTML = records.map((record, index) => {
    const category = CATEGORIES[record.category];
    return `<article class="tapestry-item" style="--category-color:${category.color}">
      <div class="tapestry-order">${String(index + 1).padStart(2, '0')}</div>
      <div><span class="category-label">${category.label}</span><div class="record-tags">${record.tags.slice(0, 3).map(tag => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join('')}</div></div>
      <div><h2>${escapeHtml(record.title)}</h2><p class="record-description">${escapeHtml(record.description)}</p></div>
      <label class="note-box">Your annotation<textarea data-note="${record.id}" placeholder="Why did you save this? What does it connect to?">${escapeHtml(state.notes[record.id] || '')}</textarea></label>
      <div class="item-controls"><button data-move="up" data-id="${record.id}" ${index === 0 ? 'disabled' : ''}>Move up</button><button data-move="down" data-id="${record.id}" ${index === records.length - 1 ? 'disabled' : ''}>Move down</button><button data-save="${record.id}">Remove</button></div>
    </article>`;
  }).join('');
}

function openRecord(id) {
  const record = recordById(id);
  if (!record) return;
  const category = CATEGORIES[record.category];
  const source = sourceFor(record);
  const related = allRecords().filter(other => other.id !== record.id && sharedTags(record, other).length).sort((a, b) => sharedTags(record, b).length - sharedTags(record, a).length).slice(0, 4);
  const saved = state.saved.includes(id);
  $('#drawer-content').innerHTML = `
    <p class="drawer-kicker" style="--category-color:${category.color}">${category.label} · ${escapeHtml(record.type)}${record.status === 'community' ? ' · Community draft' : ''}</p>
    <h2 id="drawer-title">${escapeHtml(record.title)}</h2>
    <span class="drawer-value" style="--category-color:${category.color}">${escapeHtml(record.value || record.period || '')}</span>
    <p class="drawer-description">${escapeHtml(record.description)}</p>
    <section class="drawer-section"><h3>Period</h3><p>${escapeHtml(record.period || 'Undated')}</p></section>
    <section class="drawer-section"><h3>Tags</h3><div class="record-tags">${record.tags.map(tag => `<button class="tag-chip" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}</div></section>
    <section class="drawer-section"><h3>Source</h3><p>${escapeHtml(source?.label || 'Source supplied by contributor')}</p><a href="${escapeHtml(source?.url || '#')}" target="_blank" rel="noreferrer">Inspect original source ↗</a></section>
    <section class="drawer-section"><h3>Related through shared tags</h3><div class="drawer-related">${related.length ? related.map(other => `<button data-record="${other.id}">${escapeHtml(other.title)} <small>· ${escapeHtml(sharedTags(record, other).join(', '))}</small></button>`).join('') : '<p>No related records yet.</p>'}</div></section>
    <div class="drawer-actions"><button class="primary-button" data-save="${record.id}">${saved ? 'Remove from My Tapestry' : 'Add to My Tapestry'}</button><button class="quiet-button" data-route="tapestry">Open tapestry</button></div>`;
  $('#drawer-backdrop').hidden = false;
  $('#record-drawer').classList.add('is-open');
  $('#record-drawer').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  $('#record-drawer').classList.remove('is-open');
  $('#record-drawer').setAttribute('aria-hidden', 'true');
  $('#drawer-backdrop').hidden = true;
  document.body.style.overflow = '';
}

function toggleSaved(id) {
  const index = state.saved.indexOf(id);
  if (index >= 0) {
    state.saved.splice(index, 1);
    delete state.notes[id];
    showToast('Removed from My Tapestry.');
  } else {
    state.saved.push(id);
    showToast('Saved to My Tapestry.');
  }
  saveState();
  renderAll();
  if ($('#record-drawer').classList.contains('is-open')) openRecord(id);
}

function applyTag(tag) {
  if (!state.activeTags.includes(tag)) state.activeTags.push(tag);
  state.search = '';
  $('#archive-search').value = '';
  saveState();
  closeDrawer();
  navigate('archive');
  renderAll();
}

function removeTag(tag) {
  state.activeTags = state.activeTags.filter(value => value !== tag);
  saveState();
  renderAll();
}

function clearFilters() {
  state.search = '';
  state.categories = Object.keys(CATEGORIES);
  state.statuses = ['curated', 'community'];
  state.activeTags = [];
  state.sort = 'relevance';
  syncControls();
  saveState();
  renderAll();
}

function moveSaved(id, direction) {
  const index = state.saved.indexOf(id);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= state.saved.length) return;
  [state.saved[index], state.saved[target]] = [state.saved[target], state.saved[index]];
  saveState();
  renderTapestry();
}

function addSubmission(form) {
  const data = new FormData(form);
  const title = String(data.get('title')).trim();
  const tags = String(data.get('tags')).split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean);
  const record = {
    id: `community-${Date.now()}-${slug(title).slice(0, 38)}`,
    category: String(data.get('category')),
    title,
    description: String(data.get('description')).trim(),
    type: String(data.get('type')),
    value: 'Community contribution',
    period: String(data.get('period')).trim() || 'Undated',
    sourceUrl: String(data.get('source')).trim(),
    tags: [...new Set(tags)],
    contributor: String(data.get('contributor')).trim(),
    status: 'community'
  };
  state.submissions.unshift(record);
  state.categories = Object.keys(CATEGORIES);
  state.statuses = ['curated', 'community'];
  state.activeTags = [];
  state.search = title;
  saveState();
  form.reset();
  $('#archive-search').value = state.search;
  renderAll();
  navigate('archive');
  showToast('Draft added. It is now searchable in this browser.');
  setTimeout(() => openRecord(record.id), 180);
}

function exportCollection(format) {
  const records = state.saved.map(recordById).filter(Boolean);
  if (!records.length) { showToast('Save at least one record before exporting.'); return; }
  let content;
  let type;
  if (format === 'json') {
    content = JSON.stringify({ title: state.collectionTitle, note: state.collectionNote, exportedAt: new Date().toISOString(), records: records.map(record => ({ ...record, annotation: state.notes[record.id] || '', source: sourceFor(record) })) }, null, 2);
    type = 'application/json';
  } else {
    content = `${state.collectionTitle}\n${'='.repeat(state.collectionTitle.length)}\n${state.collectionNote ? `\n${state.collectionNote}\n` : ''}\n` + records.map((record, index) => `${index + 1}. ${record.title}\n${record.period} · ${CATEGORIES[record.category].label}\n${record.description}\nTags: ${record.tags.join(', ')}\nSource: ${sourceFor(record)?.url || ''}${state.notes[record.id] ? `\nMy note: ${state.notes[record.id]}` : ''}`).join('\n\n');
    type = 'text/plain';
  }
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${slug(state.collectionTitle) || 'egg-tapestry'}.${format}`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${format.toUpperCase()}.`);
}

function navigate(route, updateHash = true) {
  if (!['archive', 'tags', 'tapestry', 'contribute', 'about'].includes(route)) return;
  currentRoute = route;
  $$('.view').forEach(view => view.classList.toggle('is-active', view.id === `view-${route}`));
  $$('.nav-link').forEach(link => link.classList.toggle('is-active', link.dataset.route === route));
  if (updateHash) history.replaceState(null, '', `#${route}`);
  closeDrawer();
  if (route === 'tapestry') renderTapestry();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function bindEvents() {
  document.addEventListener('click', event => {
    const routeButton = event.target.closest('[data-route]');
    if (routeButton) { navigate(routeButton.dataset.route); return; }
    const recordButton = event.target.closest('[data-record]');
    if (recordButton) { openRecord(recordButton.dataset.record); return; }
    const saveButton = event.target.closest('[data-save]');
    if (saveButton) { toggleSaved(saveButton.dataset.save); return; }
    const tagButton = event.target.closest('[data-tag]');
    if (tagButton) {
      const tag = tagButton.dataset.tag;
      if (tagButton.hasAttribute('data-specimen-archive')) {
        state.categories = Object.keys(CATEGORIES);
        state.statuses = ['curated', 'community'];
        state.activeTags = [];
      }
      state.activeTags.includes(tag) && currentRoute === 'archive' ? removeTag(tag) : applyTag(tag);
      if (tagButton.hasAttribute('data-specimen-archive')) $('.archive-toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const tagPageButton = event.target.closest('[data-tag-page]');
    if (tagPageButton) { applyTag(tagPageButton.dataset.tagPage); return; }
    const modeButton = event.target.closest('[data-mode]');
    if (modeButton) { state.mode = modeButton.dataset.mode; saveState(); renderArchive(); return; }
    const specimenButton = event.target.closest('[data-specimen]');
    if (specimenButton) { selectSpecimen(specimenButton.dataset.specimen); return; }
    const heroCategory = event.target.closest('[data-hero-category]');
    if (heroCategory) {
      state.categories = [heroCategory.dataset.heroCategory];
      state.activeTags = [];
      state.search = '';
      $('#archive-search').value = '';
      saveState();
      renderAll();
      $('.archive-toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const moveButton = event.target.closest('[data-move]');
    if (moveButton) { moveSaved(moveButton.dataset.id, moveButton.dataset.move); return; }
    if (event.target.closest('#clear-filters') || event.target.closest('[data-clear-inline]')) { clearFilters(); return; }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDrawer();
    if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { event.preventDefault(); navigate('archive'); $('#archive-search').focus(); }
    const node = event.target.closest?.('.constellation .node');
    if (node && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openRecord(node.dataset.record); }
  });

  $('#archive-search').addEventListener('input', event => { state.search = event.target.value; saveState(); renderArchive(); });
  $('#sort-select').addEventListener('change', event => { state.sort = event.target.value; saveState(); renderArchive(); });
  $('#category-filters').addEventListener('change', event => {
    if (!event.target.matches('[data-category-filter]')) return;
    state.categories = $$('[data-category-filter]:checked').map(input => input.value);
    saveState(); renderAll();
  });
  $$('[data-status-filter]').forEach(input => input.addEventListener('change', () => { state.statuses = $$('[data-status-filter]:checked').map(item => item.value); saveState(); renderAll(); }));
  $('#surprise-button').addEventListener('click', () => { const records = filteredRecords(); if (records.length) openRecord(records[Math.floor(Math.random() * records.length)].id); else showToast('No records in the current filter.'); });
  $('#tag-search').addEventListener('input', renderTags);
  $('#collection-title').addEventListener('input', event => { state.collectionTitle = event.target.value; saveState(); });
  $('#collection-note').addEventListener('input', event => { state.collectionNote = event.target.value; saveState(); });
  $('#tapestry-list').addEventListener('input', event => { if (event.target.matches('[data-note]')) { state.notes[event.target.dataset.note] = event.target.value; saveState(); } });
  $('#export-text').addEventListener('click', () => exportCollection('txt'));
  $('#export-json').addEventListener('click', () => exportCollection('json'));
  $('#contribute-form').addEventListener('submit', event => { event.preventDefault(); addSubmission(event.currentTarget); });
  $('#drawer-close').addEventListener('click', closeDrawer);
  $('#drawer-backdrop').addEventListener('click', closeDrawer);
}

init();
