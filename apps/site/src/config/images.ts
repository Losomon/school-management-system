const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

export const publicImages = {
  hero: unsplash('photo-1523050854058-8df90110c9f1'),
  campus: unsplash('photo-1562774053-701939374585'),
  classroom: unsplash('photo-1509062522246-3755977927d7'),
  students: unsplash('photo-1523240795612-9a054b0db644'),
  science: unsplash('photo-1532094349884-543bc11b234d'),
  library: unsplash('photo-1524995997946-a1c2e315a42f'),
  sports: unsplash('photo-1461896836934-ffe607ba8211'),
  football: unsplash('photo-1579952363873-27f3bade9f55'),
  arts: unsplash('photo-1516280440614-37939bbacd81'),
  music: unsplash('photo-1507838153414-b4b713384a76'),
  graduation: unsplash('photo-1523580846011-d3a5bc25702b'),
  principal: unsplash('photo-1560250097-0b93528c311a'),
  leadership: unsplash('photo-1551836022-d5d88e9218df'),
  campusLife: unsplash('photo-1577896851231-70ef18881754'),
  computerLab: unsplash('photo-1516321318423-f06f85e504b3'),
  cultural: unsplash('photo-1529156069898-49953e39b3ac'),
  admissions: unsplash('photo-1564981797816-1043664bf78d'),
  boarding: unsplash('photo-1568598035460-8c72643a1bfc'),
  dining: unsplash('photo-1577896851231-70ef18881754'),
};
