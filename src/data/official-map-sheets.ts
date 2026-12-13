import { officialMap, officialRoutes, regions } from './official-cycling-routes';
const base = 'https://www.conselldemallorca.es/media/planificacioterritorial/20180228_PVC/';
const book = base + '1_Documentacio/Pla_de_Vies_.pdf';
export type MapSheet = { title: string; source: string; proxy: string; page: number; fallbackImage?: string; count: number };
export const mapSheets: Record<string, MapSheet> = {
  all: { title: 'All 16 official routes', source: officialMap, proxy: '/cycling-guide/official-network-map.pdf', page: 1, count: 16 },
  A: { title: regions.A, source: book + '#page=96', proxy: '/cycling-guide/official-regions.pdf', page: 96, fallbackImage: 'https://www.mallorcabike.info/mapa%20A.jpeg', count: 4 },
  C: { title: regions.C, source: book + '#page=101', proxy: '/cycling-guide/official-regions.pdf', page: 101, fallbackImage: 'https://www.mallorcabike.info/mapa%20C.jpeg', count: 4 },
  M: { title: regions.M, source: book + '#page=106', proxy: '/cycling-guide/official-regions.pdf', page: 106, fallbackImage: 'https://www.mallorcabike.info/mapa%20M.jpeg', count: 4 },
  P: { title: regions.P, source: book + '#page=111', proxy: '/cycling-guide/official-regions.pdf', page: 111, fallbackImage: 'https://www.mallorcabike.info/mapa%20P.jpeg', count: 4 },
  A1: { title: 'A1 — ' + officialRoutes[0].name, source: base + '2_Cartografia/7_ruta_ciclista_A1.pdf', proxy: '/cycling-guide/official-map-a1.pdf', page: 1, count: 1 },
  A2: { title: 'A2 — ' + officialRoutes[1].name, source: base + '2_Cartografia/8_ruta_ciclista_A2.pdf', proxy: '/cycling-guide/official-map-a2.pdf', page: 1, count: 1 },
  A3: { title: 'A3 — ' + officialRoutes[2].name, source: base + '2_Cartografia/9_ruta_ciclista_A3.pdf', proxy: '/cycling-guide/official-map-a3.pdf', page: 1, count: 1 },
  A4: { title: 'A4 — ' + officialRoutes[3].name, source: base + '2_Cartografia/10_ruta_ciclista_A4.pdf', proxy: '/cycling-guide/official-map-a4.pdf', page: 1, count: 1 },
  C1: { title: 'C1 — ' + officialRoutes[4].name, source: base + '2_Cartografia/11_ruta_ciclista_C1.pdf', proxy: '/cycling-guide/official-map-c1.pdf', page: 1, count: 1 },
  C2: { title: 'C2 — ' + officialRoutes[5].name, source: base + '2_Cartografia/12_ruta_ciclista_C2.pdf', proxy: '/cycling-guide/official-map-c2.pdf', page: 1, count: 1 },
  C3: { title: 'C3 — ' + officialRoutes[6].name, source: base + '2_Cartografia/13_ruta_ciclista_C3.pdf', proxy: '/cycling-guide/official-map-c3.pdf', page: 1, count: 1 },
  C4: { title: 'C4 — ' + officialRoutes[7].name, source: base + '2_Cartografia/14_ruta_ciclista_C4.pdf', proxy: '/cycling-guide/official-map-c4.pdf', page: 1, count: 1 },
  M1: { title: 'M1 — ' + officialRoutes[8].name, source: base + '2_Cartografia/15_ruta_ciclista_M1.pdf', proxy: '/cycling-guide/official-map-m1.pdf', page: 1, count: 1 },
  M2: { title: 'M2 — ' + officialRoutes[9].name, source: base + '2_Cartografia/16_ruta_ciclista_M2.pdf', proxy: '/cycling-guide/official-map-m2.pdf', page: 1, count: 1 },
  M3: { title: 'M3 — ' + officialRoutes[10].name, source: base + '2_Cartografia/17_ruta_ciclista_M3.pdf', proxy: '/cycling-guide/official-map-m3.pdf', page: 1, count: 1 },
  M4: { title: 'M4 — ' + officialRoutes[11].name, source: base + '2_Cartografia/18_ruta_ciclista_M4.pdf', proxy: '/cycling-guide/official-map-m4.pdf', page: 1, count: 1 },
  P1: { title: 'P1 — ' + officialRoutes[12].name, source: base + '2_Cartografia/19_ruta_ciclista_P1.pdf', proxy: '/cycling-guide/official-map-p1.pdf', page: 1, count: 1 },
  P2: { title: 'P2 — ' + officialRoutes[13].name, source: base + '2_Cartografia/20_ruta_ciclista_P2.pdf', proxy: '/cycling-guide/official-map-p2.pdf', page: 1, count: 1 },
  P3: { title: 'P3 — ' + officialRoutes[14].name, source: base + '2_Cartografia/21_ruta_ciclista_P3.pdf', proxy: '/cycling-guide/official-map-p3.pdf', page: 1, count: 1 },
  P4: { title: 'P4 — ' + officialRoutes[15].name, source: base + '2_Cartografia/22_ruta_ciclista_P4.pdf', proxy: '/cycling-guide/official-map-p4.pdf', page: 1, count: 1 },
};
