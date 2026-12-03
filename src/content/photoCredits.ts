// Photographs used on the public site. All are free to use under the Unsplash
// License (https://unsplash.com/license). Credit is not required by the
// license, but we give it.

export interface Photo {
  src: string; // 1800px wide
  small: string; // 900px wide
  width: number;
  height: number;
  alt: string;
  photographer: string;
  url: string;
}

const photo = (file: string, height: number, alt: string, photographer: string, slug: string): Photo => ({
  src: `${import.meta.env.BASE_URL}photos/${file}-1800.webp`,
  small: `${import.meta.env.BASE_URL}photos/${file}-900.webp`,
  width: 1800,
  height,
  alt,
  photographer,
  url: `https://unsplash.com/photos/${slug}`,
});

export const PHOTOS = {
  listeningCouch: photo('listening-couch', 1012, 'A doctor sits beside an older man on a sofa and listens as he talks.', 'Vitaly Gariev', 'BUNNEclz-yQ'),
  clinicConversation: photo('clinic-conversation', 1174, 'A doctor reads from her notes and smiles at a patient across from her.', 'National Cancer Institute', 'tl447mekwuQ'),
  handOnArm: photo('hand-on-arm', 1012, 'A doctor rests a hand on a patient’s arm across a desk.', 'Vitaly Gariev', 'E0xu1n9yiPk'),
  brightAtrium: photo('bright-atrium', 1012, 'A bright hospital lobby with tall windows and a reception desk.', 'Mar Ko', 'pQ5hSOrkYgE'),
  officeConsult: photo('office-consult', 1012, 'A doctor talks with an older patient across her desk.', 'Vitaly Gariev', 'Ey-IxmbZ5TQ'),
  consultSmile: photo('consult-smile', 1368, 'A doctor and a patient smile together in a clinic hallway.', 'National Cancer Institute', 'nR2C9AVzfHY'),
} satisfies Record<string, Photo>;

export const PHOTO_CREDITS = Object.values(PHOTOS);
