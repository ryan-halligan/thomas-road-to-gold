export interface MetroAtlantaSchool {
  id: string;
  name: string;
  shortName: string;
  mascot: string;
  area: string;
  primary: string;
  primaryDark: string;
  accent: string;
  accentText: string;
}

export interface SwimmerColorPreset {
  id: string;
  label: string;
  capColor: string;
  suitColor: string;
}

export const METRO_ATLANTA_SCHOOLS: MetroAtlantaSchool[] = [
  // DeKalb & Perimeter
  { id: 'dunwoody', name: 'Dunwoody High School', shortName: 'DUNWOODY', mascot: 'Wildcats', area: 'DeKalb', primary: '#1E3A8A', primaryDark: '#172554', accent: '#FACC15', accentText: '#1E3A8A' },
  { id: 'chamblee', name: 'Chamblee High School', shortName: 'CHAMBLEE', mascot: 'Bulldogs', area: 'DeKalb', primary: '#1D4ED8', primaryDark: '#1E3A8A', accent: '#FACC15', accentText: '#1E3A8A' },
  { id: 'lakeside-dekalb', name: 'Lakeside High School', shortName: 'LAKESIDE', mascot: 'Vikings', area: 'DeKalb', primary: '#4C1D95', primaryDark: '#2E1065', accent: '#FACC15', accentText: '#2E1065' },
  { id: 'druid-hills', name: 'Druid Hills High School', shortName: 'DRUID HILLS', mascot: 'Red Devils', area: 'DeKalb', primary: '#B91C1C', primaryDark: '#7F1D1D', accent: '#F8FAFC', accentText: '#7F1D1D' },
  { id: 'decatur', name: 'Decatur High School', shortName: 'DECATUR', mascot: 'Bulldogs', area: 'DeKalb', primary: '#1E40AF', primaryDark: '#1E3A8A', accent: '#FACC15', accentText: '#1E3A8A' },
  { id: 'tucker', name: 'Tucker High School', shortName: 'TUCKER', mascot: 'Tigers', area: 'DeKalb', primary: '#991B1B', primaryDark: '#450A0A', accent: '#FACC15', accentText: '#450A0A' },

  // Metro Atlanta Private Schools
  { id: 'marist', name: 'Marist School', shortName: 'MARIST', mascot: 'War Eagles', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'westminster', name: 'The Westminster Schools', shortName: 'WESTMINSTER', mascot: 'Wildcats', area: 'Metro Private', primary: '#14532D', primaryDark: '#052E16', accent: '#F8FAFC', accentText: '#052E16' },
  { id: 'wesleyan', name: 'Wesleyan School', shortName: 'WESLEYAN', mascot: 'Wolves', area: 'Metro Private', primary: '#14532D', primaryDark: '#052E16', accent: '#EAB308', accentText: '#052E16' },
  { id: 'lovett', name: 'The Lovett School', shortName: 'LOVETT', mascot: 'Lions', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#F8FAFC', accentText: '#172554' },
  { id: 'pace-academy', name: 'Pace Academy', shortName: 'PACE', mascot: 'Knights', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#F8FAFC', accentText: '#0F172A' },
  { id: 'blessed-trinity', name: 'Blessed Trinity Catholic', shortName: 'BLESSED TRINITY', mascot: 'Titans', area: 'Metro Private', primary: '#14532D', primaryDark: '#052E16', accent: '#FACC15', accentText: '#052E16' },
  { id: 'st-pius', name: 'St. Pius X Catholic', shortName: 'ST. PIUS X', mascot: 'Golden Lions', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#F59E0B', accentText: '#172554' },
  { id: 'woodward', name: 'Woodward Academy', shortName: 'WOODWARD', mascot: 'War Eagles', area: 'Metro Private', primary: '#991B1B', primaryDark: '#450A0A', accent: '#F8FAFC', accentText: '#450A0A' },
  { id: 'gac', name: 'Greater Atlanta Christian', shortName: 'GAC', mascot: 'Spartans', area: 'Metro Private', primary: '#991B1B', primaryDark: '#450A0A', accent: '#FACC15', accentText: '#450A0A' },
  { id: 'holy-innocents', name: "Holy Innocents' Episcopal", shortName: 'HIES', mascot: 'Golden Bears', area: 'Metro Private', primary: '#991B1B', primaryDark: '#450A0A', accent: '#F59E0B', accentText: '#450A0A' },
  { id: 'mount-pisgah', name: 'Mount Pisgah Christian', shortName: 'MT. PISGAH', mascot: 'Patriots', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#DC2626', accentText: '#FFFFFF' },
  { id: 'fellowship', name: 'Fellowship Christian', shortName: 'FELLOWSHIP', mascot: 'Paladins', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#94A3B8', accentText: '#0F172A' },
  { id: 'galloway', name: 'The Galloway School', shortName: 'GALLOWAY', mascot: 'Scots', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#FACC15', accentText: '#172554' },
  { id: 'ais', name: 'Atlanta International School', shortName: 'AIS', mascot: 'Eagles', area: 'Metro Private', primary: '#0F766E', primaryDark: '#134E4A', accent: '#FACC15', accentText: '#134E4A' },
  { id: 'paideia', name: 'The Paideia School', shortName: 'PAIDEIA', mascot: 'Pythons', area: 'Metro Private', primary: '#047857', primaryDark: '#064E3B', accent: '#F8FAFC', accentText: '#064E3B' },
  { id: 'whitefield', name: 'Whitefield Academy', shortName: 'WHITEFIELD', mascot: 'WolfPack', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'mount-paran', name: 'Mount Paran Christian', shortName: 'MT. PARAN', mascot: 'Eagles', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#FACC15', accentText: '#172554' },
  { id: 'walker', name: 'The Walker School', shortName: 'WALKER', mascot: 'Wolverines', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'landmark', name: 'Landmark Christian', shortName: 'LANDMARK', mascot: 'War Eagles', area: 'Metro Private', primary: '#1E3A8A', primaryDark: '#172554', accent: '#F59E0B', accentText: '#172554' },

  // North Fulton & Atlanta Public
  { id: 'riverwood', name: 'Riverwood International', shortName: 'RIVERWOOD', mascot: 'Raiders', area: 'North Fulton', primary: '#1E3A8A', primaryDark: '#172554', accent: '#CBD5E1', accentText: '#0F172A' },
  { id: 'north-springs', name: 'North Springs High School', shortName: 'NORTH SPRINGS', mascot: 'Spartans', area: 'North Fulton', primary: '#1D4ED8', primaryDark: '#1E3A8A', accent: '#E2E8F0', accentText: '#1E3A8A' },
  { id: 'roswell', name: 'Roswell High School', shortName: 'ROSWELL', mascot: 'Hornets', area: 'North Fulton', primary: '#15803D', primaryDark: '#14532D', accent: '#F8FAFC', accentText: '#14532D' },
  { id: 'milton', name: 'Milton High School', shortName: 'MILTON', mascot: 'Eagles', area: 'North Fulton', primary: '#B91C1C', primaryDark: '#7F1D1D', accent: '#1E3A8A', accentText: '#FFFFFF' },
  { id: 'alpharetta', name: 'Alpharetta High School', shortName: 'ALPHARETTA', mascot: 'Raiders', area: 'North Fulton', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#F59E0B', accentText: '#450A0A' },
  { id: 'chattahoochee', name: 'Chattahoochee High School', shortName: 'CHATTAHOOCHEE', mascot: 'Cougars', area: 'North Fulton', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'johns-creek', name: 'Johns Creek High School', shortName: 'JOHNS CREEK', mascot: 'Gladiators', area: 'North Fulton', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#F59E0B', accentText: '#450A0A' },
  { id: 'centennial', name: 'Centennial High School', shortName: 'CENTENNIAL', mascot: 'Knights', area: 'North Fulton', primary: '#1E40AF', primaryDark: '#1E3A8A', accent: '#E2E8F0', accentText: '#1E3A8A' },
  { id: 'northview', name: 'Northview High School', shortName: 'NORTHVIEW', mascot: 'Titans', area: 'North Fulton', primary: '#0369A1', primaryDark: '#0C4A6E', accent: '#CBD5E1', accentText: '#0C4A6E' },
  { id: 'cambridge', name: 'Cambridge High School', shortName: 'CAMBRIDGE', mascot: 'Bears', area: 'North Fulton', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#DC2626', accentText: '#FFFFFF' },
  { id: 'midtown', name: 'Midtown High School', shortName: 'MIDTOWN', mascot: 'Knights', area: 'Atlanta', primary: '#1E3A8A', primaryDark: '#172554', accent: '#FACC15', accentText: '#172554' },
  { id: 'north-atlanta', name: 'North Atlanta High School', shortName: 'NORTH ATLANTA', mascot: 'Warriors', area: 'Atlanta', primary: '#1E293B', primaryDark: '#0F172A', accent: '#CBD5E1', accentText: '#0F172A' },

  // Cobb County
  { id: 'walton', name: 'Walton High School', shortName: 'WALTON', mascot: 'Raiders', area: 'Cobb', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#DC2626', accentText: '#FFFFFF' },
  { id: 'wheeler', name: 'Wheeler High School', shortName: 'WHEELER', mascot: 'Wildcats', area: 'Cobb', primary: '#1D4ED8', primaryDark: '#1E3A8A', accent: '#FACC15', accentText: '#1E3A8A' },
  { id: 'pope', name: 'Pope High School', shortName: 'POPE', mascot: 'Greyhounds', area: 'Cobb', primary: '#0284C7', primaryDark: '#075985', accent: '#F8FAFC', accentText: '#075985' },
  { id: 'lassiter', name: 'Lassiter High School', shortName: 'LASSITER', mascot: 'Trojans', area: 'Cobb', primary: '#991B1B', primaryDark: '#450A0A', accent: '#FACC15', accentText: '#450A0A' },
  { id: 'harrison', name: 'Harrison High School', shortName: 'HARRISON', mascot: 'Hoyas', area: 'Cobb', primary: '#14532D', primaryDark: '#052E16', accent: '#F8FAFC', accentText: '#052E16' },
  { id: 'hillgrove', name: 'Hillgrove High School', shortName: 'HILLGROVE', mascot: 'Hawks', area: 'Cobb', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#CBD5E1', accentText: '#450A0A' },
  { id: 'campbell', name: 'Campbell High School', shortName: 'CAMPBELL', mascot: 'Spartans', area: 'Cobb', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'marietta', name: 'Marietta High School', shortName: 'MARIETTA', mascot: 'Blue Devils', area: 'Cobb', primary: '#1D4ED8', primaryDark: '#1E3A8A', accent: '#F8FAFC', accentText: '#1E3A8A' },
  { id: 'kennesaw-mountain', name: 'Kennesaw Mountain High', shortName: 'KENNESAW MTN', mascot: 'Mustangs', area: 'Cobb', primary: '#14532D', primaryDark: '#052E16', accent: '#F59E0B', accentText: '#052E16' },
  { id: 'sprayberry', name: 'Sprayberry High School', shortName: 'SPRAYBERRY', mascot: 'Yellow Jackets', area: 'Cobb', primary: '#1E293B', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'kell', name: 'Kell High School', shortName: 'KELL', mascot: 'Longhorns', area: 'Cobb', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#FACC15', accentText: '#450A0A' },
  { id: 'allatoona', name: 'Allatoona High School', shortName: 'ALLATOONA', mascot: 'Buccaneers', area: 'Cobb', primary: '#991B1B', primaryDark: '#450A0A', accent: '#CBD5E1', accentText: '#450A0A' },

  // Forsyth County
  { id: 'lambert', name: 'Lambert High School', shortName: 'LAMBERT', mascot: 'Longhorns', area: 'Forsyth', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#CBD5E1', accentText: '#450A0A' },
  { id: 'south-forsyth', name: 'South Forsyth High School', shortName: 'SOUTH FORSYTH', mascot: 'War Eagles', area: 'Forsyth', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#CBD5E1', accentText: '#0F172A' },
  { id: 'west-forsyth', name: 'West Forsyth High School', shortName: 'WEST FORSYTH', mascot: 'Wolverines', area: 'Forsyth', primary: '#1E3A8A', primaryDark: '#172554', accent: '#15803D', accentText: '#FFFFFF' },
  { id: 'denmark', name: 'Denmark High School', shortName: 'DENMARK', mascot: 'Danes', area: 'Forsyth', primary: '#0F766E', primaryDark: '#134E4A', accent: '#F8FAFC', accentText: '#134E4A' },
  { id: 'forsyth-central', name: 'Forsyth Central High', shortName: 'FORSYTH CENTRAL', mascot: 'Bulldogs', area: 'Forsyth', primary: '#1E293B', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'north-forsyth', name: 'North Forsyth High School', shortName: 'NORTH FORSYTH', mascot: 'Raiders', area: 'Forsyth', primary: '#4C1D95', primaryDark: '#2E1065', accent: '#FACC15', accentText: '#2E1065' },

  // Gwinnett County
  { id: 'brookwood', name: 'Brookwood High School', shortName: 'BROOKWOOD', mascot: 'Broncos', area: 'Gwinnett', primary: '#7F1D1D', primaryDark: '#450A0A', accent: '#F59E0B', accentText: '#450A0A' },
  { id: 'parkview', name: 'Parkview High School', shortName: 'PARKVIEW', mascot: 'Panthers', area: 'Gwinnett', primary: '#EA580C', primaryDark: '#9A3412', accent: '#F8FAFC', accentText: '#9A3412' },
  { id: 'mill-creek', name: 'Mill Creek High School', shortName: 'MILL CREEK', mascot: 'Hawks', area: 'Gwinnett', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#F59E0B', accentText: '#0F172A' },
  { id: 'buford', name: 'Buford High School', shortName: 'BUFORD', mascot: 'Wolves', area: 'Gwinnett', primary: '#14532D', primaryDark: '#052E16', accent: '#FACC15', accentText: '#052E16' },
  { id: 'norcross', name: 'Norcross High School', shortName: 'NORCROSS', mascot: 'Blue Devils', area: 'Gwinnett', primary: '#1D4ED8', primaryDark: '#1E3A8A', accent: '#F8FAFC', accentText: '#1E3A8A' },
  { id: 'peachtree-ridge', name: 'Peachtree Ridge High', shortName: 'PEACHTREE RIDGE', mascot: 'Lions', area: 'Gwinnett', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#DC2626', accentText: '#FFFFFF' },
  { id: 'north-gwinnett', name: 'North Gwinnett High', shortName: 'NORTH GWINNETT', mascot: 'Bulldogs', area: 'Gwinnett', primary: '#B91C1C', primaryDark: '#7F1D1D', accent: '#F8FAFC', accentText: '#7F1D1D' },
  { id: 'collins-hill', name: 'Collins Hill High School', shortName: 'COLLINS HILL', mascot: 'Eagles', area: 'Gwinnett', primary: '#14532D', primaryDark: '#052E16', accent: '#FACC15', accentText: '#052E16' },
  { id: 'duluth', name: 'Duluth High School', shortName: 'DULUTH', mascot: 'Wildcats', area: 'Gwinnett', primary: '#4C1D95', primaryDark: '#2E1065', accent: '#F8FAFC', accentText: '#2E1065' },
  { id: 'grayson', name: 'Grayson High School', shortName: 'GRAYSON', mascot: 'Rams', area: 'Gwinnett', primary: '#14532D', primaryDark: '#052E16', accent: '#FACC15', accentText: '#052E16' },
  { id: 'mountain-view', name: 'Mountain View High', shortName: 'MOUNTAIN VIEW', mascot: 'Bears', area: 'Gwinnett', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#15803D', accentText: '#FFFFFF' },

  // Cherokee & Fayette / South Metro
  { id: 'etowah', name: 'Etowah High School', shortName: 'ETOWAH', mascot: 'Eagles', area: 'Cherokee', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'sequoyah', name: 'Sequoyah High School', shortName: 'SEQUOYAH', mascot: 'Chiefs', area: 'Cherokee', primary: '#1E293B', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'cherokee', name: 'Cherokee High School', shortName: 'CHEROKEE', mascot: 'Warriors', area: 'Cherokee', primary: '#B91C1C', primaryDark: '#7F1D1D', accent: '#F8FAFC', accentText: '#7F1D1D' },
  { id: 'creekview', name: 'Creekview High School', shortName: 'CREEKVIEW', mascot: 'Grizzlies', area: 'Cherokee', primary: '#1E3A8A', primaryDark: '#172554', accent: '#CBD5E1', accentText: '#172554' },
  { id: 'river-ridge', name: 'River Ridge High School', shortName: 'RIVER RIDGE', mascot: 'Knights', area: 'Cherokee', primary: '#1E3A8A', primaryDark: '#0F172A', accent: '#CBD5E1', accentText: '#0F172A' },
  { id: 'starrs-mill', name: "Starr's Mill High School", shortName: "STARR'S MILL", mascot: 'Panthers', area: 'Fayette', primary: '#1E293B', primaryDark: '#0F172A', accent: '#FACC15', accentText: '#0F172A' },
  { id: 'mcintosh', name: 'McIntosh High School', shortName: 'MCINTOSH', mascot: 'Chiefs', area: 'Fayette', primary: '#14532D', primaryDark: '#052E16', accent: '#F8FAFC', accentText: '#052E16' },
  { id: 'whitewater', name: 'Whitewater High School', shortName: 'WHITEWATER', mascot: 'Wildcats', area: 'Fayette', primary: '#B91C1C', primaryDark: '#7F1D1D', accent: '#FACC15', accentText: '#7F1D1D' },
];

export const METRO_ATLANTA_CLUBS: string[] = [
  'Dynamo Swim Club',
  'SwimAtlanta',
  'Chattahoochee Gold',
  'Marietta Marlins',
  'Stingrays Swimming',
  'Spartan Aquatic Club',
  'Gwinnett Aquatics',
  'Summit Swimming',
  'DeKalb Aquatics',
  'Lanier Aquatics',
  'Metro Atlanta Aquatic Club',
  'Cobb Stingrays',
];

export const SWIMMER_COLOR_PRESETS: SwimmerColorPreset[] = [
  { id: 'gold-navy', label: 'Gold & Navy', capColor: '#FACC15', suitColor: '#1E3A8A' },
  { id: 'crimson-white', label: 'Crimson & White', capColor: '#F8FAFC', suitColor: '#B91C1C' },
  { id: 'emerald-gold', label: 'Emerald & Gold', capColor: '#FACC15', suitColor: '#14532D' },
  { id: 'electric-cyan', label: 'Electric Cyan', capColor: '#38BDF8', suitColor: '#0F172A' },
  { id: 'royal-purple', label: 'Royal Purple', capColor: '#FACC15', suitColor: '#4C1D95' },
  { id: 'blaze-orange', label: 'Blaze Orange', capColor: '#FB923C', suitColor: '#1E293B' },
];

export function getMetroAtlantaSchoolById(id: string | undefined | null): MetroAtlantaSchool {
  return METRO_ATLANTA_SCHOOLS.find((s) => s.id === id) ?? METRO_ATLANTA_SCHOOLS[0];
}
