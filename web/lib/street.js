// The sample street: the ad on our own home page, /demo and /wall. It holds every sample shop, whatever city it is from, so there is always something hot, cold, sweet or filling.
// A real launch, a share link or a poster never uses it: those keep their real areas, distances and hours.
export const SAMPLE = "sample";
const CORNER = { lat: 17.44, lng: 78.4983 }, STEP_M = 100, LAT_M = 111_195;
// In walking order. Shops that are neighbours in their own city stay neighbours here.
const ALONG = ["chai-adda", "lakshmi", "noor", "amma-mess", "selvi", "malligai", "gulab", "taaza", "namma-darshini", "lakhmela"];
export const STREET = { id: SAMPLE, name: { en: "Sample street", hi: "नमूना गली", te: "నమూనా వీధి", ta: "மாதிரி தெரு", kn: "ಮಾದರಿ ಬೀದಿ" }, ...CORNER };
export const WEATHER_OF = "secunderabad"; // the street has to have some weather
// Only our own shops: never one that joined a brand.
export const onStreet = (shop) => !shop.brand && ALONG.includes(shop.id);
export const spotOf = (shop) => ({ lat: CORNER.lat + (STEP_M * (ALONG.indexOf(shop.id) + 1)) / LAT_M, lng: CORNER.lng });
// Where a shop stands for someone in this area.
export const standsAt = (shop, area) => (area === SAMPLE ? spotOf(shop) : shop);
export const areaOf = (areas, id) => (id === SAMPLE ? STREET : areas.find((a) => a.id === id));
