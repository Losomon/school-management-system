const unsplash = (id: string, w: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const photo = (id: string, width = 1200) => unsplash(id, width);

/** Responsive srcset for an Unsplash photo id (phones get 640w, not 1600w). */
export function unsplashSrcSet(id: string) {
  return [640, 960, 1280, 1600].map((w) => `${unsplash(id, w)} ${w}w`).join(', ');
}

export const unsplashSizes = '(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px';

/** Social share image: a real 1200x630 JPG (SVG og:image is not rendered by most platforms). */
export const ogImageUrl =
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&h=630&q=80';

export const publicImages = {
  hero: photo('photo-1523050854058-8df90110c9f1'),
  campus: photo('photo-1562774053-701939374585'),
  classroom: photo('photo-1509062522246-3755977927d7'),
  students: photo('photo-1523240795612-9a054b0db644'),
  science: photo('photo-1532094349884-543bc11b234d'),
  library: photo('photo-1524995997946-a1c2e315a42f'),
  sports: photo('photo-1461896836934-ffe607ba8211'),
  football: photo('photo-1579952363873-27f3bade9f55'),
  arts: photo('photo-1516280440614-37939bbacd81'),
  music: photo('photo-1507838153414-b4b713384a76'),
  graduation: photo('photo-1523580846011-d3a5bc25702b'),
  principal: photo('photo-1560250097-0b93528c311a'),
  leadership: photo('photo-1551836022-d5d88e9218df'),
  campusLife: photo('photo-1577896851231-70ef18881754'),
  computerLab: photo('photo-1516321318423-f06f85e504b3'),
  cultural: photo('photo-1529156069898-49953e39b3ac'),
  admissions: photo('photo-1564981797816-1043664bf78d'),
  boarding: photo('photo-1568598035460-8c72643a1bfc'),
  dining: photo('photo-1517248135467-4c7edcad34c4'),
};
