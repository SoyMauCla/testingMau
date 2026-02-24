export interface RCIDestination {
  id: string;
  name: string;
  location: string;
  fullText: string;
  image: string;
  region: 'mexico' | 'usa' | 'international';
}

export const rciDestinations: RCIDestination[] = [
  {
    id: 'vidanta-cabos',
    name: 'The Grand Mayan at Vidanta Cabos',
    location: 'San José del Cabo, Baja California Sur, México',
    fullText: 'The Grand Mayan at Vidanta Cabos\nSan José del Cabo, Baja California Sur, México',
    image: '/img/rci-destinations/vidanta-cabos.webp',
    region: 'mexico'
  },
  {
    id: 'pueblo-bonito-cabo',
    name: 'Pueblo Bonito Rose Spa & Resort',
    location: 'Cabo San Lucas, Baja California Sur, México',
    fullText: 'Pueblo Bonito Rose Spa & Resort\nCabo San Lucas, Baja California Sur, México',
    image: '/img/rci-destinations/pueblo-bonito-cabo.webp',
    region: 'mexico'
  },
  {
    id: 'pueblo-bonito-mazatlan',
    name: 'Pueblo Bonito Resort at Emerald Bay',
    location: 'Mazatlán, Sinaloa, México',
    fullText: 'Pueblo Bonito Resort at Emerald Bay\nMazatlán, Sinaloa, México',
    image: '/img/rci-destinations/pueblo-bonito-mazatlan.webp',
    region: 'mexico'
  },
  {
    id: 'vidanta-vallarta',
    name: 'Mayan Palace at Vidanta Puerto Vallarta',
    location: 'Puerto Vallarta, Jalisco, México',
    fullText: 'Mayan Palace at Vidanta Puerto Vallarta\nPuerto Vallarta, Jalisco, México',
    image: '/img/rci-destinations/vidanta-vallarta.webp',
    region: 'mexico'
  },
  {
    id: 'vidanta-acapulco',
    name: 'The Grand Mayan at Vidanta Acapulco',
    location: 'Acapulco, Guerrero, México',
    fullText: 'The Grand Mayan at Vidanta Acapulco\nAcapulco, Guerrero, México',
    image: '/img/rci-destinations/vidanta-acapulco.webp',
    region: 'mexico'
  },
  {
    id: 'marriott-oaxaca',
    name: 'City Centro by Marriott Oaxaca - 4 Nights',
    location: 'OAXACA, México',
    fullText: 'City Centro by Marriott Oaxaca - 4 Nights\nOAXACA, México',
    image: '/img/rci-destinations/marriott-oaxaca.webp',
    region: 'mexico'
  },
  {
    id: 'golden-palm-malaysia',
    name: 'Golden Palm Tree Malaysia - 4 Nights',
    location: 'Selangor, Malasia',
    fullText: 'Golden Palm Tree Malaysia - 4 Nights\nSelangor, Malasia',
    image: '/img/rci-destinations/golden-palm-malaysia.webp',
    region: 'international'
  },
  {
    id: 'hilton-dubai',
    name: 'Hilton Al Habtoor City',
    location: 'Dubai, Emiratos Árabes Unidos',
    fullText: 'Hilton Al Habtoor City\nDubai, Emiratos Árabes Unidos',
    image: '/img/rci-destinations/hilton-dubai.webp',
    region: 'international'
  },
  {
    id: 'hilton-orlando',
    name: 'Tuscany Village, a Hilton Grand Vacations Club',
    location: 'Orlando, FL, EE. UU.',
    fullText: 'Tuscany Village, a Hilton Grand Vacations Club\nOrlando, FL, EE. UU.',
    image: '/img/rci-destinations/hilton-orlando.webp',
    region: 'usa'
  },
  {
    id: 'bb-hotel-paris',
    name: 'B&B Hotel Paris Nord 18',
    location: '75018 Paris, Francia',
    fullText: 'B&B Hotel Paris Nord 18\n75018 Paris, Francia',
    image: '/img/rci-destinations/bb-hotel-paris.webp',
    region: 'international'
  },
  {
    id: 'lawai-beach-hawaii',
    name: 'Lawai Beach Resort',
    location: 'Koloa, Kauai, HI, EE. UU.',
    fullText: 'Lawai Beach Resort\nKoloa, Kauai, HI, EE. UU.',
    image: '/img/rci-destinations/lawai-beach-hawaii.webp',
    region: 'usa'
  }
];

export const regionInfo = {
  mexico: {
    label: 'México 🇲🇽',
    color: '142 76 36', // Verde México
    bgColor: '142 76 96'
  },
  usa: {
    label: 'Estados Unidos 🇺🇸',
    color: '221 83 53', // Azul USA
    bgColor: '221 83 96'
  },
  international: {
    label: 'Internacional 🌍',
    color: '43 74 49', // Dorado
    bgColor: '43 74 95'
  }
};
