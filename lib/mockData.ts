import { HAND_PICKED } from "./handPicked";
import { getRetailer, type Category } from "./retailers";
import type { Product } from "./types";

/**
 * Seed rows: [title, brand, price, mrp (0 = none), "retailer|retailer", curatedScore].
 * When a row lists two retailers, the second gets a slightly different price,
 * which exercises the de-duplication step (cheapest wins).
 */
type Row = [string, string, number, number, string, number];

const SEED: Record<Category, Row[]> = {
  kettle: [
    ["Smeg Retro Kettle, Pastel Blue", "Smeg", 15990, 17990, "tata-cliq-luxury", 0.92],
    ["Smeg 50's Style Kettle, Cream", "Smeg", 14990, 0, "ajio-luxe", 0.88],
    ["Alessi Plissé Electric Kettle, Pink", "Alessi", 12500, 0, "tata-cliq-luxury", 0.95],
    ["KitchenAid Artisan Kettle, Almond Cream", "KitchenAid", 24990, 27990, "tata-cliq-luxury", 0.9],
    ["Dualit Classic Kettle, Copper", "Dualit", 26500, 0, "ajio-luxe", 0.86],
    ["Morphy Richards Venus Kettle, Sage", "Morphy Richards", 2899, 3495, "croma|amazon", 0.55],
    ["Philips Viva Glass Kettle 1.7L", "Philips", 2499, 2995, "croma", 0.45],
    ["Prestige Electric Kettle 1.5L", "Prestige", 849, 1195, "swiggy-instamart|zepto", 0.2],
    ["Pigeon Amaze Plus Kettle 1.5L", "Pigeon", 649, 1095, "amazon|blinkit", 0.15],
    ["Bajaj KTX 1.7L Kettle", "Bajaj", 799, 1150, "flipkart", 0.15],
    ["Havells Aqua Plus Kettle, Black", "Havells", 1399, 2095, "amazon", 0.25],
    ["Stainless Steel Electric Kettle 1.8L", "Generic", 599, 999, "meesho", 0.1],
    ["Inalsa Retro Kettle, Pastel Pink", "Inalsa", 1899, 2999, "flipkart", 0.4],
    ["Borosil Gooseneck Pour-over Kettle", "Borosil", 2990, 0, "pepperfry|croma", 0.6],
    ["Wonderchef Regalia Tea Kettle", "Wonderchef", 2299, 3200, "pepperfry", 0.5],
    ["Kent Glass Kettle with LED", "Kent", 1599, 2100, "zepto", 0.3],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Smeg KLF03 Electric Kettle, Pastel Blue", "Smeg", 15990, 0, "amazon-luxury", 0.9],
    ["De'Longhi Icona Vintage Electric Kettle, Cream", "De'Longhi", 8990, 0, "amazon-luxury", 0.84],
    ["KitchenAid 5KEK1722 Electric Kettle, Empire Red", "KitchenAid", 17990, 0, "amazon-luxury", 0.86],
  ],
  sneakers: [
    ["Golden Goose Super-Star Sneakers", "Golden Goose", 48000, 0, "tata-cliq-luxury", 0.96],
    ["Common Projects Achilles Low, White", "Common Projects", 41000, 0, "ajio-luxe", 0.9],
    ["Veja V-10 Leather Sneakers, Pierre", "Veja", 15999, 0, "ajio-luxe", 0.85],
    ["Axel Arigato Clean 90 Sneakers", "Axel Arigato", 22500, 0, "tata-cliq-luxury", 0.82],
    ["Onitsuka Tiger Mexico 66, Birch", "Onitsuka Tiger", 9999, 0, "myntra", 0.7],
    ["Adidas Samba OG, Cloud White", "Adidas", 10999, 0, "myntra|flipkart", 0.6],
    ["New Balance 550, Pastel Lilac", "New Balance", 11999, 0, "myntra", 0.65],
    ["Puma Carina Street Sneakers", "Puma", 3999, 5999, "nykaa-fashion|amazon", 0.35],
    ["Nike Court Vision Low", "Nike", 4695, 0, "flipkart|amazon", 0.4],
    ["Skechers Go Walk Arch Fit", "Skechers", 5999, 7999, "amazon", 0.3],
    ["Campus Retro Court Sneakers", "Campus", 1299, 2199, "flipkart", 0.2],
    ["Red Tape Casual Sneakers, White", "Red Tape", 1499, 5999, "amazon", 0.15],
    ["Bacca Bucci Chunky Sneakers", "Bacca Bucci", 1099, 2499, "meesho", 0.1],
    ["Women's Pastel Canvas Sneakers", "Generic", 449, 899, "meesho", 0.1],
    ["Converse Chuck 70 Hi, Parchment", "Converse", 6999, 0, "nykaa-fashion", 0.55],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Tommy Hilfiger Men's Leather Sneakers, White", "Tommy Hilfiger", 8999, 0, "amazon-luxury", 0.82],
    ["Hugo Boss Men's Leather Low-top Sneakers", "Hugo Boss", 14990, 0, "amazon-luxury", 0.85],
    ["Michael Kors Women's Keaton Slip-On Sneakers", "Michael Kors", 11990, 0, "amazon-luxury", 0.84],
  ],
  perfume: [
    [
      "Maison Francis Kurkdjian Baccarat Rouge 540 EDP 70ml",
      "Maison Francis Kurkdjian",
      32000,
      0,
      "nykaa-luxe|tata-cliq-luxury",
      0.97,
    ],
    ["Diptyque Eau Rose EDT 100ml", "Diptyque", 17500, 0, "nykaa-luxe", 0.93],
    ["Le Labo Santal 33 EDP 50ml", "Le Labo", 24500, 0, "tata-cliq-luxury", 0.92],
    ["Chanel Coco Mademoiselle EDP 50ml", "Chanel", 13990, 0, "nykaa-luxe", 0.85],
    ["Jo Malone Peony & Blush Suede Cologne 100ml", "Jo Malone", 14500, 0, "nykaa-luxe", 0.9],
    ["Byredo Gypsy Water EDP 50ml", "Byredo", 21000, 0, "ajio-luxe", 0.9],
    ["Guerlain Mon Guerlain EDP 50ml", "Guerlain", 9900, 0, "nykaa-luxe", 0.8],
    ["Lattafa Yara EDP 100ml", "Lattafa", 2499, 3500, "myntra|amazon", 0.4],
    ["Bella Vita Date Woman EDP 100ml", "Bella Vita", 549, 899, "blinkit|flipkart", 0.15],
    ["Skinn by Titan Celeste EDP 100ml", "Skinn", 2295, 2595, "myntra", 0.35],
    ["Engage On Woman Pocket Perfume", "Engage", 199, 250, "zepto", 0.1],
    ["Fogg Scent Xpressio EDP", "Fogg", 349, 499, "swiggy-instamart", 0.1],
    ["Ajmal Wisal Dhahab EDP 50ml", "Ajmal", 1450, 1800, "amazon", 0.3],
    ["Villain Classic EDP 100ml", "Villain", 599, 899, "flipkart", 0.15],
    ["The Body Shop White Musk EDT 60ml", "The Body Shop", 1995, 0, "myntra", 0.3],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Versace Eros EDT 100ml", "Versace", 7900, 0, "amazon-luxury", 0.86],
    ["Montblanc Explorer EDP 100ml", "Montblanc", 6900, 0, "amazon-luxury", 0.84],
    ["Hugo Boss Bottled EDT 100ml", "Hugo Boss", 7500, 0, "amazon-luxury", 0.82],
  ],
  "table-lamp": [
    ["Good Earth Brass Lotus Table Lamp", "Good Earth", 18500, 0, "tata-cliq-luxury", 0.94],
    ["Nicobar Pastel Mushroom Glass Lamp, Blush", "Nicobar", 6500, 0, "tata-cliq-luxury", 0.9],
    ["Ellementry Ceramic Table Lamp, Sage", "Ellementry", 4499, 0, "tata-cliq-luxury", 0.78],
    ["Casacraft Arched Rattan Table Lamp", "Casacraft", 3499, 5999, "pepperfry", 0.55],
    ["Fabuliv Pleated Linen Table Lamp", "Fabuliv", 2299, 3499, "pepperfry", 0.45],
    ["Orange Tree Mid-Century Lamp, Mustard", "Orange Tree", 5499, 0, "pepperfry", 0.65],
    ["Philips WiZ Smart Table Lamp", "Philips", 2799, 3999, "amazon", 0.3],
    ["Homesake Scalloped Pastel Table Lamp", "Homesake", 1299, 2499, "amazon|flipkart", 0.35],
    ["Wipro Garnet LED Study Lamp", "Wipro", 1199, 1599, "flipkart", 0.15],
    ["Moon Night Lamp, Pastel", "Generic", 349, 699, "meesho", 0.1],
    ["Syska Rechargeable Desk Lamp", "Syska", 999, 1499, "croma", 0.15],
    ["Home Centre Ceramic Lamp, Lavender", "Home Centre", 1999, 2999, "myntra", 0.4],
    ["Halonix Study Lamp", "Halonix", 699, 999, "blinkit", 0.1],
    ["Portable LED Table Lamp", "Generic", 499, 799, "zepto", 0.1],
    ["Gojeeva Bubble Lamp, Butter Yellow", "Gojeeva", 899, 1499, "flipkart", 0.3],
    // IKEA sample listings (prices are illustrative until a feed is connected)
    ["IKEA FADO Table Lamp, White", "IKEA", 1990, 0, "ikea", 0.6],
    ["IKEA TERTIAL Work Lamp, Dark Grey", "IKEA", 1490, 0, "ikea", 0.45],
    ["IKEA LAMPAN Table Lamp, White", "IKEA", 399, 0, "ikea", 0.25],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Philips Hue Go Portable Table Lamp", "Philips Hue", 8999, 0, "amazon-luxury", 0.84],
    ["Philips Hue Iris Table Lamp", "Philips Hue", 12999, 0, "amazon-luxury", 0.86],
  ],
  headphones: [
    ["Bang & Olufsen Beoplay H95", "Bang & Olufsen", 89990, 0, "tata-cliq-luxury", 0.95],
    ["Bowers & Wilkins Px8, Tan", "Bowers & Wilkins", 59990, 0, "tata-cliq-luxury", 0.9],
    ["Apple AirPods Max, Pink", "Apple", 59900, 0, "tata-cliq-luxury|croma", 0.8],
    ["Sony WH-1000XM6 Noise-Cancelling Headphones", "Sony", 39990, 42990, "croma|amazon", 0.7],
    ["Bose QuietComfort Ultra, Sandstone", "Bose", 35900, 0, "croma", 0.7],
    ["Marshall Major V, Cream", "Marshall", 14999, 0, "myntra|amazon", 0.65],
    ["Sennheiser Momentum 4 Wireless", "Sennheiser", 24990, 34990, "flipkart", 0.6],
    ["JBL Tune 770NC, Blue", "JBL", 5999, 7999, "flipkart|amazon", 0.35],
    ["Sony WH-CH720N, White", "Sony", 8990, 0, "croma", 0.35],
    ["boAt Rockerz 551 ANC", "boAt", 1999, 6990, "amazon|blinkit", 0.15],
    ["Noise Two Wireless Headphones", "Noise", 1299, 3999, "zepto|flipkart", 0.1],
    ["boAt Airdopes 141", "boAt", 999, 4490, "swiggy-instamart", 0.1],
    ["Wired Pastel Earphones", "Generic", 199, 499, "meesho", 0.05],
    ["Nothing Headphone (1)", "Nothing", 21999, 0, "flipkart", 0.7],
    ["Urbanista Los Angeles, Sage", "Urbanista", 15999, 0, "myntra", 0.6],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Bose QuietComfort Ultra Headphones", "Bose", 35900, 0, "amazon-luxury", 0.9],
    ["Sennheiser Momentum 4 Wireless Headphones", "Sennheiser", 29990, 0, "amazon-luxury", 0.88],
    ["Bang & Olufsen Beoplay H95 Headphones", "Bang & Olufsen", 89990, 0, "amazon-luxury", 0.94],
  ],
  "linen-shirt": [
    ["Loro Piana André Linen Shirt", "Loro Piana", 98000, 0, "tata-cliq-luxury", 0.98],
    [
      "Polo Ralph Lauren Classic Fit Linen Shirt",
      "Polo Ralph Lauren",
      14999,
      0,
      "ajio-luxe|tata-cliq-luxury",
      0.8,
    ],
    ["Massimo Dutti 100% Linen Shirt", "Massimo Dutti", 4950, 0, "tata-cliq-luxury", 0.7],
    ["Andamen Pure Linen Shirt, Powder Blue", "Andamen", 3950, 0, "tata-cliq-luxury", 0.75],
    ["Fabindia Linen Kurta Shirt", "Fabindia", 2490, 0, "myntra", 0.5],
    ["Linen Club Pure Linen Shirt, Sage", "Linen Club", 2299, 3299, "myntra|amazon", 0.45],
    ["H&M Relaxed Fit Linen Shirt", "H&M", 2299, 0, "myntra", 0.4],
    ["Mango Linen Blend Shirt, Lavender", "Mango", 2990, 0, "nykaa-fashion|myntra", 0.45],
    ["Vero Moda Linen Shirt, Butter", "Vero Moda", 1999, 2799, "nykaa-fashion", 0.4],
    ["Snitch Linen Overshirt", "Snitch", 1299, 1999, "flipkart", 0.25],
    ["Bewakoof Linen Shirt", "Bewakoof", 999, 1499, "flipkart", 0.15],
    ["Symbol Linen Blend Shirt", "Symbol", 699, 1999, "amazon", 0.15],
    ["Pastel Linen Shirt for Women", "Generic", 399, 899, "meesho", 0.1],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Tommy Hilfiger Men's Linen Shirt", "Tommy Hilfiger", 5999, 0, "amazon-luxury", 0.82],
    ["Calvin Klein Men's Linen Blend Shirt", "Calvin Klein", 6499, 0, "amazon-luxury", 0.82],
  ],
  handbag: [
    ["Coach Tabby Shoulder Bag 26", "Coach", 39500, 0, "tata-cliq-luxury|ajio-luxe", 0.88],
    ["Kate Spade Knott Satchel, Pale Pink", "Kate Spade", 28000, 0, "nykaa-luxe", 0.85],
    ["Michael Kors Jet Set Tote", "Michael Kors", 24500, 0, "tata-cliq-luxury", 0.75],
    ["Furla Metropolis Mini, Lilac", "Furla", 31000, 0, "ajio-luxe", 0.9],
    ["Hidesign Lily Leather Tote", "Hidesign", 6495, 0, "myntra", 0.6],
    ["Charles & Keith Scalloped Shoulder Bag", "Charles & Keith", 4299, 0, "nykaa-fashion|myntra", 0.55],
    ["Lavie Pastel Tote", "Lavie", 1499, 3299, "myntra|amazon", 0.3],
    ["Caprese Satchel, Butter", "Caprese", 1999, 3999, "nykaa-fashion", 0.35],
    ["Baggit Sling Bag", "Baggit", 1199, 1999, "flipkart", 0.2],
    ["Miraggio Quilted Crossbody", "Miraggio", 1499, 2799, "nykaa-fashion", 0.4],
    ["Women's Handbag Set of 3", "Generic", 449, 1299, "meesho", 0.1],
    ["Eden & Ivy Tote Bag", "Eden & Ivy", 699, 1599, "amazon", 0.15],
    ["Dressberry Pleated Shoulder Bag", "Dressberry", 899, 1999, "myntra", 0.25],
    ["Chumbak Toile Print Tote", "Chumbak", 1295, 0, "amazon", 0.45],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["Michael Kors Jet Set Travel Large Tote", "Michael Kors", 24990, 0, "amazon-luxury", 0.9],
    ["Guess Women's Noelle Tote Bag", "Guess", 9999, 0, "amazon-luxury", 0.84],
    ["Kate Spade New York Women's Tote Bag", "Kate Spade", 21990, 0, "amazon-luxury", 0.88],
  ],
  "coffee-maker": [
    ["De'Longhi La Specialista Arte Evo", "De'Longhi", 79990, 0, "tata-cliq-luxury|croma", 0.9],
    ["Smeg Drip Coffee Machine, Pastel Green", "Smeg", 21990, 0, "tata-cliq-luxury", 0.9],
    ["Breville Barista Express", "Breville", 64990, 0, "tata-cliq-luxury", 0.85],
    ["Nespresso Vertuo Pop, Coconut White", "Nespresso", 9990, 0, "croma|amazon", 0.6],
    ["Bodum Chambord French Press 1L", "Bodum", 3499, 0, "pepperfry|amazon", 0.55],
    ["Hario V60 Pour-over Kit", "Hario", 2650, 0, "amazon", 0.55],
    ["Philips 3200 LatteGo Espresso Machine", "Philips", 59999, 0, "croma", 0.7],
    ["Morphy Richards Europa Drip Coffee Maker", "Morphy Richards", 2799, 3495, "flipkart|croma", 0.3],
    ["Agaro Imperial Espresso Machine", "Agaro", 7999, 12999, "amazon", 0.35],
    ["Prestige Drip Coffee Maker", "Prestige", 1799, 2495, "blinkit", 0.2],
    ["Borosil Glass French Press 600ml", "Borosil", 999, 1290, "swiggy-instamart|zepto", 0.2],
    ["Wonderchef Regalia Espresso Machine", "Wonderchef", 11999, 0, "pepperfry", 0.45],
    ["Handheld Milk Frother", "Generic", 299, 599, "meesho", 0.05],
    ["Moka Pot 6 Cup, Aluminium", "Generic", 699, 1199, "flipkart", 0.3],
    ["Inalsa Cafe Aroma 6 Cup", "Inalsa", 1499, 2195, "zepto", 0.15],
    // IKEA sample listings (prices are illustrative until a feed is connected)
    ["IKEA UPPHETTA Coffee/Tea Maker", "IKEA", 549, 0, "ikea", 0.35],
    ["IKEA METALLISK Espresso Maker", "IKEA", 1490, 0, "ikea", 0.45],
    // Premium brands on Amazon.in (each links to an Amazon search for the exact name).
    ["De'Longhi Dedica EC685 Espresso Machine", "De'Longhi", 22990, 0, "amazon-luxury", 0.88],
    ["Philips 3200 LatteGo Fully Automatic Espresso Machine", "Philips", 59990, 0, "amazon-luxury", 0.9],
    ["Nespresso Vertuo Next Coffee Machine", "Nespresso", 14990, 0, "amazon-luxury", 0.84],
  ],
  // Books: brand is the author. Twisty psychological thrillers in the vein of
  // The Locked Door (Freida McFadden), which links straight to its Amazon page.
  book: [
    ["The Locked Door", "Freida McFadden", 249, 399, "amazon", 0.97],
    ["The Housemaid", "Freida McFadden", 279, 399, "crossword|amazon", 0.95],
    ["The Housemaid's Secret", "Freida McFadden", 289, 399, "amazon|flipkart", 0.9],
    ["The Housemaid Is Watching", "Freida McFadden", 299, 399, "crossword", 0.88],
    ["Never Lie", "Freida McFadden", 269, 399, "flipkart|amazon", 0.86],
    ["The Inmate", "Freida McFadden", 279, 399, "crossword", 0.84],
    ["The Coworker", "Freida McFadden", 289, 399, "amazon", 0.83],
    ["The Teacher", "Freida McFadden", 299, 399, "crossword|flipkart", 0.85],
    ["The Boyfriend", "Freida McFadden", 349, 499, "amazon", 0.84],
    ["Ward D", "Freida McFadden", 279, 399, "flipkart", 0.8],
    ["The Silent Patient", "Alex Michaelides", 299, 499, "crossword|amazon", 0.93],
    ["Behind Closed Doors", "B. A. Paris", 299, 399, "crossword", 0.88],
    ["Verity", "Colleen Hoover", 329, 499, "amazon|flipkart", 0.9],
    ["Gone Girl", "Gillian Flynn", 349, 499, "crossword", 0.9],
    ["The Girl on the Train", "Paula Hawkins", 299, 399, "flipkart", 0.82],
    ["The Woman in the Window", "A. J. Finn", 349, 499, "amazon", 0.8],
    ["The Perfect Marriage", "Jeneva Rose", 299, 399, "crossword|amazon", 0.82],
    ["The Family Upstairs", "Lisa Jewell", 349, 499, "crossword", 0.84],
    ["The Guest List", "Lucy Foley", 329, 499, "flipkart", 0.8],
    ["The Wife Between Us", "Greer Hendricks & Sarah Pekkanen", 349, 499, "amazon", 0.78],
  ],
  // Home decor: vases, candles, cushions, mirrors, clocks, planters and wall art.
  "home-decor": [
    ["Art Street Wooden Collage Photo Frame Set of 10, Brown", "Art Street", 849, 2499, "amazon", 0.96],
    ["Wooden Gallery Wall Photo Frame Set of 7, Black", "Generic", 1099, 1999, "flipkart", 0.3],
    ["Good Earth Ceramic Vase, Lotus Garden", "Good Earth", 6500, 0, "tata-cliq-luxury", 0.92],
    ["Nicobar Scented Candle, Monsoon Rain", "Nicobar", 2450, 0, "tata-cliq-luxury", 0.86],
    ["Ellementry Terracotta Planter, Sage", "Ellementry", 2199, 0, "tata-cliq-luxury", 0.8],
    ["Yankee Candle Large Jar Candle, Pink Sands", "Yankee Candle", 2799, 0, "amazon-luxury", 0.82],
    ["Casacraft Round Wall Mirror", "Casacraft", 4499, 6999, "pepperfry", 0.7],
    ["Orange Tree Wooden Wall Clock, Mustard", "Orange Tree", 2499, 3999, "pepperfry", 0.62],
    ["Fabindia Hand Block Printed Cushion Cover", "Fabindia", 899, 0, "myntra", 0.6],
    ["Home Centre Ceramic Flower Vase, Blush", "Home Centre", 1299, 1999, "myntra", 0.5],
    ["IKEA FEJKA Artificial Plant in Pot", "IKEA", 599, 0, "ikea", 0.45],
    ["IKEA KNOPPANG Photo Frame, Black", "IKEA", 349, 0, "ikea", 0.4],
    ["IKEA SINNLIG Scented Candle in Glass", "IKEA", 299, 0, "ikea", 0.35],
    ["IKEA GURLI Cushion Cover, Beige", "IKEA", 299, 0, "ikea", 0.35],
    ["Ugaoo Self-Watering Planter, Pastel Pink", "Ugaoo", 499, 699, "amazon", 0.35],
    ["Iris Fragrances Scented Candle Jar, Vanilla", "Iris", 349, 499, "amazon|flipkart", 0.3],
    ["Solimo Round Wall Clock, White", "Solimo", 499, 999, "amazon", 0.2],
    ["Round Wall Mirror with Rope Hanger", "Generic", 1999, 3999, "amazon", 0.3],
    ["Abstract Canvas Wall Art, Set of 3", "Generic", 999, 2499, "amazon|flipkart", 0.25],
    ["Boho Knitted Throw Blanket, Cream", "Generic", 1199, 1999, "flipkart", 0.3],
    ["Glass Tealight Candle Holders, Set of 4", "Generic", 699, 1299, "flipkart", 0.25],
    ["Macrame Hanging Planter", "Generic", 399, 799, "meesho", 0.15],
  ],
};

/**
 * Real photos for rows that don't use the shared category photos (key: title).
 * Books: the cover from Open Library. Home decor: CC0 photos from StockSnap of the
 * same kind of item (not the exact product). See public/products/CREDITS.md.
 */
const PHOTO_URLS: Record<string, string> = {
  "The Locked Door": "https://covers.openlibrary.org/b/id/13156268-L.jpg",
  "The Housemaid": "https://covers.openlibrary.org/b/id/15105883-L.jpg",
  "The Housemaid's Secret": "https://covers.openlibrary.org/b/id/13439869-L.jpg",
  "The Housemaid Is Watching": "https://covers.openlibrary.org/b/id/14633291-L.jpg",
  "Never Lie": "https://covers.openlibrary.org/b/id/13198561-L.jpg",
  "The Inmate": "https://covers.openlibrary.org/b/id/15226270-L.jpg",
  "The Coworker": "https://covers.openlibrary.org/b/id/15125038-L.jpg",
  "The Teacher": "https://covers.openlibrary.org/b/id/14570911-L.jpg",
  "The Boyfriend": "https://covers.openlibrary.org/b/id/14820506-L.jpg",
  "Ward D": "https://covers.openlibrary.org/b/id/15125127-L.jpg",
  "The Silent Patient": "https://covers.openlibrary.org/b/id/9407338-L.jpg",
  "Behind Closed Doors": "https://covers.openlibrary.org/b/id/9802299-L.jpg",
  Verity: "https://covers.openlibrary.org/b/id/8747160-L.jpg",
  "Gone Girl": "https://covers.openlibrary.org/b/id/8368314-L.jpg",
  "The Girl on the Train": "https://covers.openlibrary.org/b/id/7350360-L.jpg",
  "The Woman in the Window": "https://covers.openlibrary.org/b/id/8315362-L.jpg",
  "The Perfect Marriage": "https://covers.openlibrary.org/b/id/10833503-L.jpg",
  "The Family Upstairs": "https://covers.openlibrary.org/b/id/9133194-L.jpg",
  "The Guest List": "https://covers.openlibrary.org/b/id/10096112-L.jpg",
  "The Wife Between Us": "https://covers.openlibrary.org/b/id/10126064-L.jpg",
  "Art Street Wooden Collage Photo Frame Set of 10, Brown":
    "https://cdn.stocksnap.io/img-thumbs/960w/8YEIP5GVCW.jpg",
  "Wooden Gallery Wall Photo Frame Set of 7, Black":
    "https://cdn.stocksnap.io/img-thumbs/960w/EKOJQ0H3PE.jpg",
  "Good Earth Ceramic Vase, Lotus Garden": "https://cdn.stocksnap.io/img-thumbs/960w/VMRKBKSM2Q.jpg",
  "Nicobar Scented Candle, Monsoon Rain": "https://cdn.stocksnap.io/img-thumbs/960w/H9O0VTTYGQ.jpg",
  "Ellementry Terracotta Planter, Sage": "https://cdn.stocksnap.io/img-thumbs/960w/WB8KRMA9GW.jpg",
  "Yankee Candle Large Jar Candle, Pink Sands": "https://cdn.stocksnap.io/img-thumbs/960w/SHPHVPLC7T.jpg",
  "Casacraft Round Wall Mirror": "https://cdn.stocksnap.io/img-thumbs/960w/7WLCWJ9F1J.jpg",
  "Orange Tree Wooden Wall Clock, Mustard": "https://cdn.stocksnap.io/img-thumbs/960w/SKT4GSYZMJ.jpg",
  "Fabindia Hand Block Printed Cushion Cover": "https://cdn.stocksnap.io/img-thumbs/960w/KW8EPCQUQR.jpg",
  "Home Centre Ceramic Flower Vase, Blush": "https://cdn.stocksnap.io/img-thumbs/960w/8C4Z6Z7I3B.jpg",
  "IKEA FEJKA Artificial Plant in Pot": "https://cdn.stocksnap.io/img-thumbs/960w/ENH6AQJ90J.jpg",
  "IKEA KNOPPANG Photo Frame, Black": "https://cdn.stocksnap.io/img-thumbs/960w/UNK2Z4WP7I.jpg",
  "IKEA SINNLIG Scented Candle in Glass": "https://cdn.stocksnap.io/img-thumbs/960w/OVEFAJUOXU.jpg",
  "IKEA GURLI Cushion Cover, Beige": "https://cdn.stocksnap.io/img-thumbs/960w/X1NQN2EPUV.jpg",
  "Ugaoo Self-Watering Planter, Pastel Pink": "https://cdn.stocksnap.io/img-thumbs/960w/MHXOSBYZTC.jpg",
  "Iris Fragrances Scented Candle Jar, Vanilla": "https://cdn.stocksnap.io/img-thumbs/960w/IB1L0U71X9.jpg",
  "Solimo Round Wall Clock, White": "https://cdn.stocksnap.io/img-thumbs/960w/PFD4T6FBTZ.jpg",
  "Round Wall Mirror with Rope Hanger": "https://cdn.stocksnap.io/img-thumbs/960w/JRHSFSKQZQ.jpg",
  "Abstract Canvas Wall Art, Set of 3": "https://cdn.stocksnap.io/img-thumbs/960w/AMQNKBXFIQ.jpg",
  "Boho Knitted Throw Blanket, Cream": "https://cdn.stocksnap.io/img-thumbs/960w/LQZSN13S95.jpg",
  "Glass Tealight Candle Holders, Set of 4": "https://cdn.stocksnap.io/img-thumbs/960w/NXJ0DEK459.jpg",
  "Macrame Hanging Planter": "https://cdn.stocksnap.io/img-thumbs/960w/G4A1655AQD.jpg",
};

/** Exact product pages for rows that should skip the store search (key: "retailerId|title"). */
const DIRECT_URLS: Record<string, string> = {
  "amazon|The Locked Door": "https://www.amazon.in/dp/0143461168",
};

/** Small deterministic hash so the dataset is identical on every run. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Photos available per category in public/products (see CREDITS.md there).
 * There is one per seed row, so every product gets its own photo.
 */
const PHOTOS: Record<Category, number> = {
  kettle: 16,
  sneakers: 15,
  perfume: 15,
  "table-lamp": 18,
  headphones: 15,
  "linen-shirt": 13,
  handbag: 14,
  "coffee-maker": 17,
  book: 0, // see PHOTO_URLS
  "home-decor": 0,
};

/** Round to a retail-looking price ending in 9 (e.g. 2,537 → 2,539). */
function retailPrice(n: number): number {
  return Math.max(99, Math.round(n / 10) * 10 - 1);
}

function build(): Product[] {
  const out: Product[] = [];
  for (const [category, rows] of Object.entries(SEED) as [Category, Row[]][]) {
    rows.forEach(([title, brand, price, mrp, retailers, curated], row) => {
      retailers.split("|").forEach((retailerId, i) => {
        const retailer = getRetailer(retailerId);
        if (!retailer) throw new Error(`Unknown retailer in seed: ${retailerId}`);
        const h = hash(`${retailerId}:${title}`);
        // Second listing of the same product: ±2–5% price difference.
        const p = i === 0 ? price : retailPrice(price * (1 + (((h % 7) - 3) / 100 || 0.02)));
        out.push({
          id: `${retailerId}--${slugify(title)}`,
          title,
          brand: brand === "Generic" ? undefined : brand,
          price: p,
          mrp: mrp > p ? mrp : undefined,
          currency: "INR",
          // Real CC0 category photos (public/products); the same product keeps one photo at every store.
          imageUrl: PHOTO_URLS[title] ?? `/products/${category}-${row % (PHOTOS[category] || 1)}.jpg`,
          productUrl:
            DIRECT_URLS[`${retailerId}|${title}`] ??
            // Book titles are often shared, so search for the author too.
            retailer.searchUrl(category === "book" ? `${title} ${brand}` : title),
          // No exact product page: the link is only a store search.
          ...(DIRECT_URLS[`${retailerId}|${title}`] ? {} : { placeholder: true }),
          retailerId,
          tier: retailer.tier,
          category,
          rating: Math.round((3.6 + (h % 13) / 10) * 10) / 10,
          curatedScore: curated,
        });
      });
    });
  }
  // Real products with exact pages and store photos (lib/handPicked.ts).
  for (const hp of HAND_PICKED) {
    const retailer = getRetailer(hp.store);
    if (!retailer) throw new Error(`Unknown retailer in handPicked: ${hp.store}`);
    out.push({
      id: `${hp.store}--${slugify(hp.title)}`,
      title: hp.title,
      brand: hp.brand || undefined,
      price: hp.price,
      mrp: hp.mrp > hp.price ? hp.mrp : undefined,
      currency: "INR",
      imageUrl: hp.image,
      productUrl: hp.url,
      retailerId: hp.store,
      tier: retailer.tier,
      category: hp.category,
      curatedScore: hp.curated,
    });
  }
  return out;
}

/** The full mock catalogue (~200 listings across 15 stores). */
export const MOCK_PRODUCTS: Product[] = build();

const byId = new Map(MOCK_PRODUCTS.map((p) => [p.id, p]));
export function getMockProduct(id: string): Product | undefined {
  return byId.get(id);
}
