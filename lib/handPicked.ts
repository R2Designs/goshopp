/**
 * Hand-picked real products: exact product pages, prices and the store's own
 * photos, copied by hand from stores we have affiliate links with. Prices were
 * checked on the date noted per store and can drift; refresh them now and then.
 * To add more, append rows below. Clicks still go through /go and the affiliate wrapper.
 */
import type { Category } from "./retailers";

export type HandPicked = {
  store: string;
  category: Category;
  title: string;
  brand: string;
  price: number;
  /** 0 when the store shows no MRP. */
  mrp: number;
  url: string;
  image: string;
  /** 0–1, for "Something Unique" ranking. */
  curated: number;
};

const VS = "https://www.vijaysales.com/p/";
const VS_IMG = "https://vsprod.vijaysales.com/media/catalog/product";

export const HAND_PICKED: HandPicked[] = [
  // Vijay Sales, prices checked 7 Dec 2026.
  {
    store: "vijay-sales",
    category: "headphones",
    title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones, Black",
    brand: "Sony",
    price: 28990,
    mrp: 34990,
    url:
      VS +
      "P206834/206834/sony-wh-1000xm5-wireless-industry-leading-noise-canceling-headphones-with-auto-noise-canceling-up-to-30-hours-battery-life-black",
    image: VS_IMG + "/2/0/206834-image1_2.jpg",
    curated: 0.87,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "Marshall Major V On-Ear Bluetooth Headphones, Midnight Blue",
    brand: "Marshall",
    price: 14999,
    mrp: 0,
    url:
      VS +
      "P230402/242894/marshall-major-v-on-ear-bluetooth-headphone-with-100-hours-playtime-wireless-charging-foldable-marshall-signature-sound-midnight-blue",
    image: VS_IMG + "/2/4/242894_4_.jpg",
    curated: 0.52,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "Sony WH-ULT900N Wireless Noise Cancelling Headphones, Black",
    brand: "Sony",
    price: 16990,
    mrp: 24990,
    url:
      VS +
      "P230271/230271/sony-wh-ult900n-wireless-bluetooth-headphones-up-to-50hrs-battery-over-ear-noise-cancelling-deep-bass-black",
    image: VS_IMG + "/2/3/230271_1__1.jpg",
    curated: 0.57,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "Sony WH-CH720N Wireless Noise Cancelling Headphones, Black",
    brand: "Sony",
    price: 7989,
    mrp: 14990,
    url:
      VS +
      "P216071/216071/sony-wh-ch720n-wireless-headphones-with-active-noise-cancellation-with-mic-up-to-35-hours-playtime-black",
    image: VS_IMG + "/2/1/216071-image1_1.jpg",
    curated: 0.35,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "JBL Tune 780NC Wireless Over-Ear Headphones, White",
    brand: "JBL",
    price: 7499,
    mrp: 10999,
    url:
      VS +
      "P258516/258519/jbl-tune-780nc-wireless-over-ear-headphones-hi-res-audio-adaptive-noise-cancelling-76h-battery-life-white",
    image: VS_IMG + "/2/5/258519_1_.jpg",
    curated: 0.34,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "CMF by Nothing Headphone Pro, Dark Grey",
    brand: "CMF by Nothing",
    price: 5999,
    mrp: 9999,
    url:
      VS +
      "P251327/251327/cmf-by-nothing-headphone-pro-hi-res-audio-with-ldac-40db-hybrid-anc-up-to-100h-playback-fast-charge-bluetooth-5-4-wired-support-dark-grey",
    image: VS_IMG + "/c/m/cmf_headphone1-dark-grey.jpg",
    curated: 0.3,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "JBL Tune 520BT Wireless On-Ear Headphones, Black",
    brand: "JBL",
    price: 3499,
    mrp: 4999,
    url:
      VS +
      "P218613/218613/jbl-tune-520bt-wireless-on-ear-headphones-jbl-pure-bass-sound-up-to-57h-playtime-speed-charge-bluetooth-5-3-headphones-app-support-built-in-mic-black",
    image: VS_IMG + "/2/1/218613-image1_1.jpg",
    curated: 0.24,
  },
  {
    store: "vijay-sales",
    category: "headphones",
    title: "boAt Rockerz 421 Bluetooth Headphones, Black Sabre",
    brand: "boAt",
    price: 1199,
    mrp: 2490,
    url:
      VS +
      "P243464/243464/boat-rockerz-421-bluetooth-wireless-headphones-with-mic-2025-launch-with-40hrs-battery-enx-technology-40mm-drivers-low-latency-bluetooth-v5-4-black-sabre",
    image: VS_IMG + "/2/4/243264_2_.jpg",
    curated: 0.18,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Prestige PKOSS 1.5L Electric Kettle",
    brand: "Prestige",
    price: 649,
    mrp: 1445,
    url: VS + "140990/prestige-pkoss-1-5l-kettle",
    image: VS_IMG + "/1/4/140990-1_1_.jpg",
    curated: 0.17,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Havells Aqua Black Plus 1.2L Electric Kettle",
    brand: "Havells",
    price: 1729,
    mrp: 3565,
    url:
      VS +
      "234817/havells-aqua-black-plus-1-2-litres-electric-kettle-with-1250-watts-wider-mouth-double-wall-stainless-steel-tank",
    image: VS_IMG + "/2/3/234817-image.jpg",
    curated: 0.19,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Philips HD9378 1.5L Double-Walled Electric Kettle, Black",
    brand: "Philips",
    price: 2499,
    mrp: 3145,
    url:
      VS +
      "237659/philips-1-5-litres-double-walled-electric-kettle-with-keep-warm-function-1300-w-power-cool-touch-plastic-hd9378-80-black",
    image: VS_IMG + "/2/3/237659_1_.jpg",
    curated: 0.21,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Bajaj KTX 1.5L Electric Kettle",
    brand: "Bajaj",
    price: 730,
    mrp: 2050,
    url: VS + "212857/bajaj-1-5-litres-electric-kettle-with-auto-shut-off-power-indicators-ktx1-5ldlx",
    image: VS_IMG + "/2/1/212857-image1_1.jpg",
    curated: 0.17,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Wonderchef Cool Touch 1.8L Electric Kettle, Black",
    brand: "Wonderchef",
    price: 849,
    mrp: 2100,
    url:
      VS +
      "244902/wonderchef-1500w-cool-touch-electric-kettle-1-8l-capacity-double-walled-body-auto-shut-off-stainless-steel-interior-1-year-warranty-black",
    image: VS_IMG + "/2/4/244902_1.jpg",
    curated: 0.17,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Hafele Dome Plus Electric Kettle with Temperature Display, Red",
    brand: "Hafele",
    price: 3299,
    mrp: 7890,
    url:
      VS +
      "221365/hafele-dome-plus-2200-watts-eletric-kettle-with-analogue-temperature-display-boil-dry-protection-spout-cover-red",
    image: VS_IMG + "/2/2/221365-image1.jpg",
    curated: 0.23,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "Havells Capture Multi-Cook 1.2L Kettle, Green",
    brand: "Havells",
    price: 1799,
    mrp: 3240,
    url:
      VS +
      "234818/havells-capture-multi-cook-kettle-1-2-litres-electric-kettle-with-650-watts-concealed-heating-element-cool-touch-outer-body-green",
    image: VS_IMG + "/2/3/234818-image.jpg",
    curated: 0.19,
  },
  {
    store: "vijay-sales",
    category: "kettle",
    title: "KENT Amaze 1.8L Electric Kettle, Aqua",
    brand: "KENT",
    price: 599,
    mrp: 1900,
    url:
      VS +
      "165765/kent-amaze-electric-kettle-1-8l-1500w-cool-touch-plastic-outer-stainless-steel-inner-body-auto-shut-off-360-cordless-rotation-led-indicator-aqua",
    image: VS_IMG + "/1/6/165765_2__2.jpg",
    curated: 0.16,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Morphy Richards DuoPresso 2-in-1 Coffee Maker",
    brand: "Morphy Richards",
    price: 16353,
    mrp: 35995,
    url:
      VS +
      "224291/morphy-richards-duopresso-2-in-1-coffee-maker-with-1000-watts-for-rich-flavour-upto-15-bar-pressure-digital-display-removable-drip-tray-black",
    image: VS_IMG + "/2/2/224291-1_1_.jpg",
    curated: 0.56,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Wonderchef Regalia Automatic Espresso Machine",
    brand: "Wonderchef",
    price: 17999,
    mrp: 33000,
    url:
      VS +
      "246226/wonderchef-regalia-automatic-coffee-maker-1-8l-capacity-espresso-machine-20-bar-pressure-auto-milk-frother-auto-clean-metal-porta-filter-regalia20-barcoffeemaker-black",
    image: VS_IMG + "/2/4/246226_1.jpg",
    curated: 0.6,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Wonderchef Regenta Espresso Coffee Maker",
    brand: "Wonderchef",
    price: 4178,
    mrp: 6500,
    url:
      VS +
      "223946/wonderchef-regenta-espresso-coffee-maker-with-5-bar-pressure-steamer-metal-porta-filter-temperature-dial-black",
    image: VS_IMG + "/2/2/223946-image1_1.jpg",
    curated: 0.25,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Philips HD7430 Drip Coffee Maker",
    brand: "Philips",
    price: 3199,
    mrp: 3995,
    url:
      VS +
      "245841/philips-drip-coffee-maker-1000w-aroma-twister-auto-shut-off-drip-stop-dishwasher-safe-hd7430-90-black",
    image: VS_IMG + "/2/4/245841_2_.jpg",
    curated: 0.23,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Morphy Richards Impresso Espresso Coffee Maker",
    brand: "Morphy Richards",
    price: 8788,
    mrp: 18595,
    url:
      VS +
      "224292/morphy-richards-impresso-coffee-maker-with-1100-watts-for-rich-flavour-upto20-bar-pressure-milk-frothing-nozzle-removable-drip-tray-black-steel",
    image: VS_IMG + "/2/2/224292-1_1_.jpg",
    curated: 0.37,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Morphy Richards New Europa Espresso & Cappuccino Maker",
    brand: "Morphy Richards",
    price: 3949,
    mrp: 9995,
    url:
      VS +
      "212895/morphy-richards-new-europa-espresso-cappuccino-coffee-maker-with-800-watts-power-stainless-steel-filter-removable-drip-tray-black",
    image: VS_IMG + "/2/1/212895-image1_1.jpg",
    curated: 0.25,
  },
  {
    store: "vijay-sales",
    category: "coffee-maker",
    title: "Morphy Richards Europa Drip Coffee Maker, 6 Cups",
    brand: "Morphy Richards",
    price: 1999,
    mrp: 3095,
    url:
      VS +
      "262443/morphy-richards-manual-coffee-maker-600w-power-6-cups-capacity-drip-type-anti-drip-function-dry-heat-protection-warming-plate-europa-drip-coffee-maker-black",
    image: VS_IMG + "/2/6/262443_1.jpg",
    curated: 0.2,
  },
];
