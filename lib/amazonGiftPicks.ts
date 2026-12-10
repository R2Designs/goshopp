/**
 * The Amazon.in rows of the gift catalogue (lib/giftCatalog.ts) that fit
 * goshopp's gifting style: known brands, gift sets and hampers, boxed book sets,
 * coffee-table books and decorative pieces. Every other Amazon row is left off
 * the site. Add or remove a gift id here to change what is listed.
 */
export const AMAZON_GIFT_PICKS: ReadonlySet<string> = new Set([
  // Kettles and teapots
  "G003", // Hario V60 drip kettle
  "G008", // Cuisinart PerfecTemp kettle
  "G011", // Hario Buono pouring kettle
  "G012", // Ufine cast-iron tetsubin tea set
  "G015", // InstaCuppa pour-over kettle with thermometer
  "G019", // EDT Flow temperature kettle
  "G020", // Sechudo enamelled cast-iron teapot
  // Lamps
  "G180", // Crosscut tripod floor lamp with shelves
  "G184", // Crosscut wooden floor lamp with shelf
  "G211", // Deco Crush brass shelf floor lamp
  "G224", // Divine Trends brass 3-shelf floor lamp
  "G225", // Divine Trends brass shelf floor lamp
  // Headphones
  "G227", // Shokz OpenRun Pro 2
  "G228", // Marshall Major V
  "G231", // Sony WH-CH720N
  "G232", // Huawei FreeClip 2
  "G234", // Sony ULT Wear WH-ULT900N
  "G235", // Noise Master Buds Open (sound by Bose)
  "G240", // JBL Live 780NC
  "G244", // CMF by Nothing Headphone Pro
  "G247", // JBL Live 770NC
  "G252", // Noise Master Buds Max (sound by Bose)
  "G262", // OnePlus Buds 4
  // Coffee machines, hampers and gift sets
  "G391", // Wonderchef Regalia bean-to-cup
  "G392", // Blue Tokai New Nest hamper
  "G396", // Sleepy Owl instant coffee gift pack
  "G398", // De'Longhi Magnifica EVO
  "G400", // Smeg automatic coffee machine
  "G401", // Toffee Coffee Roasters filter coffee hamper
  "G406", // Blue Tokai Better Together hamper
  "G407", // Russell Hobbs grind and brew
  "G410", // Bacha Coffee Turquino drip bags
  "G411", // The Gift Tree premium hamper
  "G412", // Rasatva coffee gift set
  "G414", // Blue Tokai Homecoming hamper
  "G416", // Blue Tokai Cherished Company hamper
  "G420", // Continental coffee gift box
  "G422", // Coffeeza Finero Next pod machine combo
  "G424", // Bacha Coffee Sidamo
  "G426", // The Wandering Bean coffee hamper
  // Books: boxed sets and coffee-table books
  "G431", // Harry Potter complete collection
  "G432", // Destinations of a Lifetime
  "G434", // A Dictionary of Color Combinations
  "G435", // National Geographic Stunning Photographs
  "G436", // The Hobbit & The Lord of the Rings boxed set
  "G437", // Harry Potter 1–3 box set
  "G438", // Best of Children's Classics gift set
  "G439", // Sherlock Holmes complete collection
  "G440", // Picturing Time: Raghu Rai
  "G442", // Temples of India
  "G444", // Greatest Works of Jane Austen
  "G446", // National Geographic: The Photographs
  "G447", // Chanel: Collections and Creations
  "G452", // Field Guide to Birds of the Indian Subcontinent
  "G453", // The Lord of the Rings boxed set
  "G454", // Made for Living
  "G455", // Royal Palaces of India
  "G458", // Forever Saul Leiter
  "G464", // The Dogist
  // Home decor
  "G469", // Handmade ceramic tealight holder
  "G476", // Behoma swan candle holders in a gift box
  "G480", // Silver-plated elephant idols
  "G482", // Behoma love birds candle tree
  "G484", // Behoma dancing peacock votive
  "G492", // Behoma gold flower vase
  "G494", // Behoma elephant pillar candle holder
  "G499", // Extreme Karigari 5-arm candle stand
]);

/** Ids (as built in lib/mockData.ts) end with the lower-cased gift id, e.g. "…-g003". */
export function isAmazonGiftPick(p: { id: string; retailerId: string }): boolean {
  if (p.retailerId !== "amazon" && p.retailerId !== "amazon-luxury") return false;
  const m = /-(g\d+)$/.exec(p.id);
  return Boolean(m && AMAZON_GIFT_PICKS.has(m[1].toUpperCase()));
}
