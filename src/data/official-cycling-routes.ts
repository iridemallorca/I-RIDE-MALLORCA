// Distances, accumulated ascent and route codes: Consell de Mallorca, Pla de Vies Ciclistes.
// External tracks may follow a variant of the officially mapped route.
export const officialRoutesPath = '/cycling-guide/official-cycling-routes/';
export const officialPlan = 'https://pterritorial.conselldemallorca.es/pla-vies-ciclistes';
export const officialMap = 'https://www.conselldemallorca.es/media/planificacioterritorial/20180228_PVC/2_Cartografia/6_rutes_ciclistes_A1.pdf';
export const trackDirectory = 'https://www.mallorcabike.info/mbenglish.htm';
export const regions = { A: 'Alcúdia & North', C: 'Calvià & Southwest', M: 'Cala Millor & East', P: 'Palma & Central' } as const;
export const grades = {
  '1': { label: 'Green · Easier', theme: 'Hamlets', style: 'bg-green-100 text-green-800' },
  '2': { label: 'Blue · Moderate', theme: 'Lighthouses', style: 'bg-blue-100 text-blue-800' },
  '3': { label: 'Red · Difficult', theme: 'Hermitages & churches', style: 'bg-red-100 text-red-800' },
  '4': { label: 'Black · Very difficult', theme: 'Tramuntana mountains', style: 'bg-neutral-900 text-white' },
} as const;
type Region = keyof typeof regions;
type Grade = keyof typeof grades;
type Route = { code: string; name: string; distance: number; ascent: number; description: string; region: Region; grade: Grade; archive: string; gpx?: string };
function route(code: string, name: string, distance: number, ascent: number, description: string, gpxSlug?: string): Route {
  return { code, name, distance, ascent, description, region: code[0] as Region, grade: code[1] as Grade, archive: `https://www.mallorcabike.info/${code}.zip`, gpx: gpxSlug ? `https://mallorcavelo.com/gpx/${gpxSlug}.gpx` : undefined };
}
export const officialRoutes = [
  route("A1", "Llogarets del Raiguer", 84.2, 679, "Discover the lesser-known hamlets of the Raiguer district, along the foothills of the Serra de Tramuntana. A rolling rural ride for exploring inland Mallorca."),
  route("A2", "Far de Formentor", 96, 990, "Ride towards the iconic Formentor lighthouse on Mallorca’s northern peninsula, with exposed coastal roads, viewpoints and demanding stretches of climbing.", "far-de-formentor"),
  route("A3", "Ermites del Raiguer", 116.4, 1392, "Explore the Raiguer’s inland roads and hilltop religious heritage. This long route combines rural scenery with repeated climbs towards historic hermitages."),
  route("A4", "Serra de Tramuntana – Nord", 109.4, 1977, "The northern Tramuntana’s dramatic mountain scenery, winding roads and sustained climbs make this a demanding endurance ride.", "serra-de-tramuntana-nord"),
  route("C1", "Llogarets de Ponent", 53, 690, "A shorter circuit through the villages and foothills of southwestern Mallorca, with rolling terrain and traditional stone-built settlements."),
  route("C2", "Fars de Ponent", 74.5, 1377, "Explore the western coast and lighthouse country. Expect coastal scenery and considerably more climbing than the distance alone suggests."),
  route("C3", "Esglesietes de Ponent", 66.5, 1196, "A challenging ride through the southwest’s countryside and religious heritage, connecting village landscapes and hillier inland roads."),
  route("C4", "Serra de Tramuntana – Sud", 126.5, 2360, "The southern Tramuntana combines long mountain roads, Mediterranean coastal views and demanding climbing. Reserve a full day for this route.", "serra-de-tramuntana-sud"),
  route("M1", "Llogarets de Llevant", 95, 900, "Discover the east of Mallorca beyond its beaches, with rolling inland roads, traditional hamlets and agricultural landscapes.", "llogarets-del-llevant"),
  route("M2", "Fars de Llevant", 100, 1195, "A ride through eastern Mallorca’s coastal landscapes and lighthouse heritage, mixing inland terrain with sea views."),
  route("M3", "Ermites de Llevant", 130, 1772, "A long, challenging exploration of eastern Mallorca’s sanctuaries and inland landscapes, with substantial accumulated climbing."),
  route("M4", "Serra de Tramuntana – Central 1", 176.6, 1835, "The longest of the 16 signposted routes links the eastern riding area to the central Tramuntana. A full-day endurance challenge.", "serra-de-tramuntana-central-1"),
  route("P1", "Llogarets del Pla", 89.5, 888, "Discover the heart of Mallorca: small villages, agricultural landscapes and gently rolling country roads across the Pla.", "llogarets-del-pla-de-mallorca"),
  route("P2", "Fars de Migjorn", 151.5, 945, "A long-distance ride exploring the southern coast and its lighthouse heritage. Relatively moderate accumulated climbing for its considerable distance.", "fars-de-migjorn"),
  route("P3", "Ermites del Pla", 135.5, 1621, "Explore the central plain and its hilltop religious sites, combining long rural sections with strenuous climbs.", "ermites-del-pla"),
  route("P4", "Serra de Tramuntana – Central 2", 127, 1833, "A long ride from the Palma-area network into the central Tramuntana, combining inland roads and sustained mountain climbing."),
];
