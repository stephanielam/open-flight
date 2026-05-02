// Eastern Hemisphere airport graph
// region codes: SEA SAS CAS MEA EAF NAF SAF EUR OCE

export const AIRPORTS = {
  // Southeast Asia
  BKK: { name: "Suvarnabhumi", city: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "SEA" },
  KUL: { name: "Kuala Lumpur Intl", city: "Kuala Lumpur", country: "Malaysia", flag: "🇲🇾", region: "SEA" },
  SGN: { name: "Tan Son Nhat", city: "Ho Chi Minh City", country: "Vietnam", flag: "🇻🇳", region: "SEA" },
  CGK: { name: "Soekarno-Hatta", city: "Jakarta", country: "Indonesia", flag: "🇮🇩", region: "SEA" },
  MNL: { name: "Ninoy Aquino", city: "Manila", country: "Philippines", flag: "🇵🇭", region: "SEA" },
  SIN: { name: "Changi", city: "Singapore", country: "Singapore", flag: "🇸🇬", region: "SEA" },
  RGN: { name: "Yangon Intl", city: "Yangon", country: "Myanmar", flag: "🇲🇲", region: "SEA" },
  // South Asia
  DEL: { name: "Indira Gandhi Intl", city: "Delhi", country: "India", flag: "🇮🇳", region: "SAS" },
  BOM: { name: "Chhatrapati Shivaji", city: "Mumbai", country: "India", flag: "🇮🇳", region: "SAS" },
  CMB: { name: "Bandaranaike Intl", city: "Colombo", country: "Sri Lanka", flag: "🇱🇰", region: "SAS" },
  DAC: { name: "Hazrat Shahjalal", city: "Dhaka", country: "Bangladesh", flag: "🇧🇩", region: "SAS" },
  KTM: { name: "Tribhuvan Intl", city: "Kathmandu", country: "Nepal", flag: "🇳🇵", region: "SAS" },
  // Central Asia / Caucasus
  ALA: { name: "Almaty Intl", city: "Almaty", country: "Kazakhstan", flag: "🇰🇿", region: "CAS" },
  TAS: { name: "Islam Karimov Intl", city: "Tashkent", country: "Uzbekistan", flag: "🇺🇿", region: "CAS" },
  TBS: { name: "Tbilisi Intl", city: "Tbilisi", country: "Georgia", flag: "🇬🇪", region: "CAS" },
  EVN: { name: "Zvartnots Intl", city: "Yerevan", country: "Armenia", flag: "🇦🇲", region: "CAS" },
  // Middle East
  DXB: { name: "Dubai Intl", city: "Dubai", country: "UAE", flag: "🇦🇪", region: "MEA" },
  DOH: { name: "Hamad Intl", city: "Doha", country: "Qatar", flag: "🇶🇦", region: "MEA" },
  AUH: { name: "Abu Dhabi Intl", city: "Abu Dhabi", country: "UAE", flag: "🇦🇪", region: "MEA" },
  AMM: { name: "Queen Alia Intl", city: "Amman", country: "Jordan", flag: "🇯🇴", region: "MEA" },
  BEY: { name: "Beirut-Rafic Hariri", city: "Beirut", country: "Lebanon", flag: "🇱🇧", region: "MEA" },
  KWI: { name: "Kuwait Intl", city: "Kuwait City", country: "Kuwait", flag: "🇰🇼", region: "MEA" },
  MCT: { name: "Muscat Intl", city: "Muscat", country: "Oman", flag: "🇴🇲", region: "MEA" },
  RUH: { name: "King Khalid Intl", city: "Riyadh", country: "Saudi Arabia", flag: "🇸🇦", region: "MEA" },
  // East Africa
  NBO: { name: "Jomo Kenyatta Intl", city: "Nairobi", country: "Kenya", flag: "🇰🇪", region: "EAF" },
  ADD: { name: "Addis Ababa Bole", city: "Addis Ababa", country: "Ethiopia", flag: "🇪🇹", region: "EAF" },
  DAR: { name: "Julius Nyerere Intl", city: "Dar es Salaam", country: "Tanzania", flag: "🇹🇿", region: "EAF" },
  EBB: { name: "Entebbe Intl", city: "Entebbe", country: "Uganda", flag: "🇺🇬", region: "EAF" },
  // North / West Africa
  CMN: { name: "Mohammed V Intl", city: "Casablanca", country: "Morocco", flag: "🇲🇦", region: "NAF" },
  CAI: { name: "Cairo Intl", city: "Cairo", country: "Egypt", flag: "🇪🇬", region: "NAF" },
  TUN: { name: "Tunis-Carthage", city: "Tunis", country: "Tunisia", flag: "🇹🇳", region: "NAF" },
  ALG: { name: "Houari Boumediene", city: "Algiers", country: "Algeria", flag: "🇩🇿", region: "NAF" },
  ABJ: { name: "Félix Houphouët-Boigny", city: "Abidjan", country: "Côte d'Ivoire", flag: "🇨🇮", region: "NAF" },
  LOS: { name: "Murtala Muhammed", city: "Lagos", country: "Nigeria", flag: "🇳🇬", region: "NAF" },
  ACC: { name: "Kotoka Intl", city: "Accra", country: "Ghana", flag: "🇬🇭", region: "NAF" },
  // Southern Africa
  JNB: { name: "O.R. Tambo Intl", city: "Johannesburg", country: "South Africa", flag: "🇿🇦", region: "SAF" },
  CPT: { name: "Cape Town Intl", city: "Cape Town", country: "South Africa", flag: "🇿🇦", region: "SAF" },
  // Europe
  MXP: { name: "Malpensa", city: "Milan", country: "Italy", flag: "🇮🇹", region: "EUR" },
  FCO: { name: "Fiumicino", city: "Rome", country: "Italy", flag: "🇮🇹", region: "EUR" },
  MAD: { name: "Adolfo Suárez Barajas", city: "Madrid", country: "Spain", flag: "🇪🇸", region: "EUR" },
  LIS: { name: "Humberto Delgado", city: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "EUR" },
  VIE: { name: "Vienna Intl", city: "Vienna", country: "Austria", flag: "🇦🇹", region: "EUR" },
  BUD: { name: "Ferenc Liszt Intl", city: "Budapest", country: "Hungary", flag: "🇭🇺", region: "EUR" },
  WAW: { name: "Chopin", city: "Warsaw", country: "Poland", flag: "🇵🇱", region: "EUR" },
  ATH: { name: "Eleftherios Venizelos", city: "Athens", country: "Greece", flag: "🇬🇷", region: "EUR" },
  IST: { name: "Istanbul", city: "Istanbul", country: "Turkey", flag: "🇹🇷", region: "EUR" },
  PRG: { name: "Václav Havel", city: "Prague", country: "Czech Republic", flag: "🇨🇿", region: "EUR" },
  BRU: { name: "Brussels", city: "Brussels", country: "Belgium", flag: "🇧🇪", region: "EUR" },
  AMS: { name: "Schiphol", city: "Amsterdam", country: "Netherlands", flag: "🇳🇱", region: "EUR" },
  CDG: { name: "Charles de Gaulle", city: "Paris", country: "France", flag: "🇫🇷", region: "EUR" },
  LHR: { name: "Heathrow", city: "London", country: "UK", flag: "🇬🇧", region: "EUR" },
  BCN: { name: "El Prat", city: "Barcelona", country: "Spain", flag: "🇪🇸", region: "EUR" },
  OPO: { name: "Francisco Sá Carneiro", city: "Porto", country: "Portugal", flag: "🇵🇹", region: "EUR" },
  SVO: { name: "Sheremetyevo", city: "Moscow", country: "Russia", flag: "🇷🇺", region: "EUR" },
  // Oceania
  SYD: { name: "Kingsford Smith", city: "Sydney", country: "Australia", flag: "🇦🇺", region: "OCE" },
  MEL: { name: "Melbourne", city: "Melbourne", country: "Australia", flag: "🇦🇺", region: "OCE" },
  PER: { name: "Perth", city: "Perth", country: "Australia", flag: "🇦🇺", region: "OCE" },
  AKL: { name: "Auckland", city: "Auckland", country: "New Zealand", flag: "🇳🇿", region: "OCE" },
  BNE: { name: "Brisbane", city: "Brisbane", country: "Australia", flag: "🇦🇺", region: "OCE" },
};

export const ALL_CODES = Object.keys(AIRPORTS);

export function searchAirports(query) {
  if (!query || query.length < 1) return [];
  const q = query.toUpperCase().trim();
  const results = [];
  for (const [code, info] of Object.entries(AIRPORTS)) {
    if (
      code.includes(q) ||
      info.city.toUpperCase().includes(q) ||
      info.country.toUpperCase().includes(q) ||
      info.name.toUpperCase().includes(q)
    ) {
      results.push({ code, ...info });
    }
  }
  return results.slice(0, 8);
}
