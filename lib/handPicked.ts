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
  /** Empty when the store sells it unbranded. */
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
  // boAt, prices checked 7 Dec 2026.
  {
    store: "boat",
    category: "headphones",
    title: "boAt Rockerz 650 Pro Wireless Headphones",
    brand: "boAt",
    price: 3099,
    mrp: 8990,
    url: "https://www.boat-lifestyle.com/products/rockerz-650-pro",
    image:
      "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/mainimage_458147a3-eabc-4816-a1c0-429c950422ad.png",
    curated: 0.23,
  },
  {
    store: "boat",
    category: "headphones",
    title: "boAt Nirvana Eutopia 2 ANC Headphones",
    brand: "boAt",
    price: 5999,
    mrp: 9990,
    url: "https://www.boat-lifestyle.com/products/nirvana-eutopia-2-anc",
    image: "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/Frame1597880962.png",
    curated: 0.3,
  },
  {
    store: "boat",
    category: "headphones",
    title: "boAt Nirvana 751 ANC Headphones",
    brand: "boAt",
    price: 5099,
    mrp: 7990,
    url: "https://www.boat-lifestyle.com/products/nirvana-751-anc-headphone",
    image: "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/751ANC_Black_3.png",
    curated: 0.28,
  },
  {
    store: "boat",
    category: "headphones",
    title: "boAt Rockerz 421 Gen 2 Wireless Headphones",
    brand: "boAt",
    price: 1499,
    mrp: 2490,
    url: "https://www.boat-lifestyle.com/products/boat-rockerz-421-gen-2",
    image: "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/Rockerz421Gen2PP.35.png",
    curated: 0.19,
  },
  {
    store: "boat",
    category: "headphones",
    title: "boAt Rockerz Prime 415 Wireless Headphones",
    brand: "boAt",
    price: 2099,
    mrp: 3999,
    url: "https://www.boat-lifestyle.com/products/boat-rockerz-prime-415",
    image:
      "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/Artboard1_ee7cafb6-60de-4f0e-a6a7-f22a500242dc.png",
    curated: 0.2,
  },
  {
    store: "boat",
    category: "headphones",
    title: "boAt Rockerz 412 Wireless Headphones",
    brand: "boAt",
    price: 1599,
    mrp: 2999,
    url: "https://www.boat-lifestyle.com/products/boat-rockerz-412-wireless-headphones",
    image:
      "https://cdn.shopify.com/s/files/1/0057/8938/4802/files/Artboard2_52206726-98d5-45a4-b521-f034ec83e7b6.png",
    curated: 0.19,
  },
  // Nykaa, prices checked 7 Dec 2026.
  {
    store: "nykaa",
    category: "perfume",
    title: "Yves Saint Laurent Libre Eau de Parfum Intense, 90ml",
    brand: "Yves Saint Laurent",
    price: 12367,
    mrp: 14900,
    url: "https://www.nykaa.com/yves-saint-laurent-libre-eau-de-parfum-intense/p/4211838",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/3/c/3cd52933614273069618_1.jpg",
    curated: 0.46,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Carolina Herrera Good Girl Eau de Parfum, 50ml",
    brand: "Carolina Herrera",
    price: 7395,
    mrp: 8700,
    url: "https://www.nykaa.com/carolina-herrera-good-girl-eau-de-parfum/p/177096",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/d/b/db992ab8411061823514.jpg",
    curated: 0.33,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Lancôme Idôle Eau de Parfum, 100ml",
    brand: "Lancôme",
    price: 9520,
    mrp: 11900,
    url: "https://www.nykaa.com/lancome-idole-eau-de-parfum/p/11234670",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/6/6/66e95e6LANCO00000463_1x.jpg",
    curated: 0.39,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Maison Moi Raison D'Etre Eau de Parfum, 100ml",
    brand: "Maison Moi",
    price: 2079,
    mrp: 2599,
    url: "https://www.nykaa.com/moi-by-nykaa-raison-d-etre-eau-de-parfum/p/294071",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/1/0/10e8e618904245702557_1.jpg",
    curated: 0.2,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Kayali Boujee Kitty Caramel Milk Eau de Parfum, 10ml",
    brand: "Kayali",
    price: 2550,
    mrp: 0,
    url: "https://www.nykaa.com/kayali-boujee-kitty-caramel-milk/p/27784486",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/2/9/297730c6295155700095_1.jpg",
    curated: 0.21,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Nykaa Wanderlust Dreaming of Paris Body & Hair Mist, 200ml",
    brand: "Nykaa",
    price: 359,
    mrp: 599,
    url: "https://www.nykaa.com/wanderlust-evening-in-paris-fine-fragrance-mist/p/13898825",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/b/1/b1aa92eWANDE00000190pr_1.jpg",
    curated: 0.16,
  },
  {
    store: "nykaa",
    category: "perfume",
    title: "Maison Moi Vanilla Drip Eau de Parfum, 50ml",
    brand: "Maison Moi",
    price: 629,
    mrp: 899,
    url: "https://www.nykaa.com/moi-vanilla-drip-long-lasting-eau-de-parfum-for-women-sweet-pear-gourmand-cake-day-night/p/22945955",
    image:
      "https://images-static.nykaa.com/media/catalog/product/tr:h-800,w-800,cm-pad_resize/2/7/2783ca3NYKAF00000025p.jpg",
    curated: 0.17,
  },
  // AJIO, prices checked 7 Dec 2026.
  {
    store: "ajio",
    category: "linen-shirt",
    title: "Buda Jeans Co Men Regular Fit Linen Shirt, Navy",
    brand: "Buda Jeans Co",
    price: 870,
    mrp: 2999,
    url: "https://www.ajio.com/buda-jeans-co-men-regular-fit-linen-shirt/p/703738272_navy",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260723/K8M1/6a614c64a0359b385a9acde5/buda_jeans_co__men_regular_fit_linen_shirt.jpg",
    curated: 0.17,
  },
  {
    store: "ajio",
    category: "linen-shirt",
    title: "NEONOMAD Men Regular Fit Linen Shirt, White",
    brand: "NEONOMAD",
    price: 870,
    mrp: 2999,
    url: "https://www.ajio.com/neonomad-men-regular-fit-linen-shirt/p/703306345_white",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260409/mHUH/69d7dc0d5bc52e77e04a1a62/neonomad__men_regular_fit_linen_shirt.jpg",
    curated: 0.17,
  },
  {
    store: "ajio",
    category: "linen-shirt",
    title: "Brooks Brothers Irish Striped Regular Fit Linen Shirt",
    brand: "Brooks Brothers",
    price: 7000,
    mrp: 14000,
    url: "https://www.ajio.com/brooks-brothers-irish-striped-regular-fit-linen-shirt/p/410563015_17",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260622/UY7U/6a38c8dbafd8cf5e738426cd/brooks_brothers__irish_striped_regular_fit_linen_shirt.jpg",
    curated: 0.32,
  },
  {
    store: "ajio",
    category: "linen-shirt",
    title: "Cavallo by Linen Club Men Regular Fit Shirt, Beige",
    brand: "Linen Club",
    price: 800,
    mrp: 1999,
    url: "https://www.ajio.com/cavallo-by-linen-club-men-regular-fit-shirt-with-spread-collar/p/703836296_beige",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260815/GQD8/6a7fa2bf5d467f347acf5dd0/cavallo_by_linen_club__men_regular_fit_shirt_with_spread_collar.jpg",
    curated: 0.17,
  },
  {
    store: "ajio",
    category: "linen-shirt",
    title: "Yousta Men Relaxed Fit Linen Shirt, White",
    brand: "Yousta",
    price: 400,
    mrp: 799,
    url: "https://www.ajio.com/yousta-men-relaxed-fit-linen-shirt/p/444000360_white",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260723/J5k9/6a61403ba0359b385a9aa419/yousta__men_relaxed_fit_linen_shirt.jpg",
    curated: 0.16,
  },
  {
    store: "ajio",
    category: "linen-shirt",
    title: "Bewakoof Men Solid Cotton Linen Shirt, Pink",
    brand: "Bewakoof",
    price: 1289,
    mrp: 2999,
    url: "https://www.ajio.com/bewakoof-men-solid-regular-fit-cotton-linen-shirt/p/702105079_pink",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20250812/aIKP/689a72d58bfb9009ac7b540a/bewakoof__men_solid_regular_fit_cotton_linen_shirt.jpg",
    curated: 0.18,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "GUESS Zakaria Carryall Shopper Tote Bag",
    brand: "GUESS",
    price: 6000,
    mrp: 10000,
    url: "https://www.ajio.com/guess-women-textured-zakaria-carryall-shopper-tote-bag/p/469810460_stonemix",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260225/8xKm/699e8b4967bcd753935180bb/guess__women_textured_zakaria_carryall_shopper_tote_bag.jpg",
    curated: 0.3,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "ALDO Colour-Block Tote Bag with Key Fob, Beige",
    brand: "ALDO",
    price: 7199,
    mrp: 11999,
    url: "https://www.ajio.com/aldo-women-colour-block-tote-bag-with-key-fob/p/700223869_beige",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root/20240724/yAIU/66a0b48d1d763220fa16a90b/aldo__women_colour-block_tote_bag_with_key_fob.jpg",
    curated: 0.33,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "Miraggio Women Sling Bag, Black",
    brand: "Miraggio",
    price: 3079,
    mrp: 3999,
    url: "https://www.ajio.com/miraggio-women-sling-bag/p/700522135_black",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20250924/7jrN/68d387f23d468c61ab1b39d3/miraggio__women_sling_bag.jpg",
    curated: 0.23,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "Zouk Classic Office Handbag, Dark Brown",
    brand: "Zouk",
    price: 1260,
    mrp: 4863,
    url: "https://www.ajio.com/zouk-women-classic-office-handbag/p/464037375_darkbrown",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260327/e8bE/69c6c2229e784a25d598ed19/zouk__women_classic_office_handbag.jpg",
    curated: 0.18,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "Italish Tote Bag with Detachable Strap, Black",
    brand: "Italish",
    price: 1005,
    mrp: 3349,
    url: "https://www.ajio.com/italish-women-tote-bag-with-detachable-strap/p/701500266_black",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root/20250624/DPj6/6859af470f920c69cc4a4ae8/italish__women_tote_bag_with_detachable_strap.jpg",
    curated: 0.18,
  },
  {
    store: "ajio",
    category: "handbag",
    title: "Fig Shoulder Bag with Adjustable Strap, Black",
    brand: "Fig",
    price: 300,
    mrp: 999,
    url: "https://www.ajio.com/fig-women-shoulder-bag-with-adjustable-strap/p/443904312_black",
    image:
      "https://assets-jiocdn.ajio.com/medias/sys_master/root1/20260804/nbov/6a7195ef5d467f347aa7fe88/fig_black_women_shoulder_bag_with_adjustable_strap.jpg",
    curated: 0.16,
  },
  // Myntra, prices checked 7 Dec 2026.
  {
    store: "myntra",
    category: "sneakers",
    title: "Puma Smashic Comfort Casual Sneakers",
    brand: "Puma",
    price: 1574,
    mrp: 4499,
    url: "https://www.myntra.com/casual-shoes/puma/puma-smashic-comfort-casual-sneakers/21767244/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2025/SEPTEMBER/27/5DIvMDnV_48a3fe10ab04480583518b1a595b0f79.jpg",
    curated: 0.19,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Nike SB Alleyoop Skateboarding Shoes, Black",
    brand: "Nike",
    price: 3247,
    mrp: 6495,
    url: "https://www.myntra.com/casual-shoes/nike/nike-unisex-black-sb-alleyoop-skateboarding-shoes/11979890/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/11979890/2024/2/28/137c4b71-74ff-4b5d-946a-91cd1a9d4ee01709111426600-Nike-Unisex-Black-SB-ALLEYOOP-Skateboarding-Shoes-2917091114-2.jpg",
    curated: 0.23,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Puma Court Shatter Low Sneakers",
    brand: "Puma",
    price: 2099,
    mrp: 5999,
    url: "https://www.myntra.com/casual-shoes/puma/puma-court-shatter-low-sneakers/27953916/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2025/SEPTEMBER/26/3vRwqirM_e8f995157389456ab69372ecdbece247.jpg",
    curated: 0.2,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Converse Chuck 70 Canvas High-Top Sneakers",
    brand: "Converse",
    price: 5759,
    mrp: 6399,
    url: "https://www.myntra.com/casual-shoes/converse/converse-unisex-chuck-70-canvas-high-top-sneakers/31116549/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2026/APRIL/16/nekHVydS_19642a6c96014990ada8c75e51e52e30.jpg",
    curated: 0.29,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Puma Speedcat Sneakers",
    brand: "Puma",
    price: 9999,
    mrp: 0,
    url: "https://www.myntra.com/casual-shoes/puma/puma-speedcat-sneakers/44757115/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2026/OCTOBER/13/b84e71d4ecd74209835fdc156a7b497a.jpg",
    curated: 0.4,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "New Balance 327 Driftwood Casual Shoes",
    brand: "New Balance",
    price: 5499,
    mrp: 10999,
    url: "https://www.myntra.com/casual-shoes/new+balance/new-balance-327-driftwood--unisex-casual-shoes/24418422/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2026/MAY/27/wFj8omUk_5b68a0344fa24444bd2ca9996b423aba.jpg",
    curated: 0.29,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Puma Palermo Leather Sneakers",
    brand: "Puma",
    price: 6999,
    mrp: 0,
    url: "https://www.myntra.com/casual-shoes/puma/puma-palermo-lth-res-unisex-sneakers/32695239/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2026/NOVEMBER/18/77e4d3bc9819422b81f91930f20149bf.jpg",
    curated: 0.32,
  },
  {
    store: "myntra",
    category: "sneakers",
    title: "Nike Court Vision Low Suede Shoes",
    brand: "Nike",
    price: 4871,
    mrp: 6495,
    url: "https://www.myntra.com/casual-shoes/nike/nike-court-vision-low-suede-mens-shoes/45710110/buy",
    image:
      "https://assets.myntassets.com/w_600,q_80,c_limit,fl_progressive/assets/images/2026/AUGUST/28/27b34c4004db4945988bed70a665f6c5.jpg",
    curated: 0.27,
  },
  // Pepperfry, prices checked 7 Dec 2026.
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "Retro Metal Table Lamp with Fabric Shade, Green",
    brand: "",
    price: 509,
    mrp: 2400,
    url: "https://www.pepperfry.com/product/retro-metal-table-lamp-with-fabric-shade-green-distress-beige-2203603.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/t/a/494x544/table-lamp-with-fabric-shade-table-lamp-with-fabric-shade-ez2wfg.jpg",
    curated: 0.16,
  },
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "Bristol Grey Fabric Shade Table Lamp with Wood Base",
    brand: "New Era",
    price: 979,
    mrp: 2499,
    url: "https://www.pepperfry.com/product/bristol-grey-cottan-fabric-shade-table-lamp-with-wood-base-2020131.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/g/r/494x544/grey-shade-table-lamp-with-wood-base-by-new-era-grey-shade-table-lamp-with-wood-base-by-new-era-mxjtbf.jpg",
    curated: 0.17,
  },
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "Beige Jute Table Lamp with Wood Base",
    brand: "",
    price: 569,
    mrp: 2399,
    url: "https://www.pepperfry.com/product/beige-jute-table-lamp-with-wood-base-2162132.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/b/e/494x544/beige-jute-table-lamp-with-wood-base-beige-jute-table-lamp-with-wood-base-erxmrq.jpg",
    curated: 0.16,
  },
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "White Jute Table Lamp with Wood Base",
    brand: "",
    price: 759,
    mrp: 2399,
    url: "https://www.pepperfry.com/product/white-jute-table-lamp-with-wood-base-2162112.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/w/h/494x544/white-jute-table-lamp-with-wood-base-white-jute-table-lamp-with-wood-base-acosop.jpg",
    curated: 0.17,
  },
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "Boho Sphere Rattan Cane Table Lamp",
    brand: "",
    price: 1479,
    mrp: 4499,
    url: "https://www.pepperfry.com/product/boho-sphere-indonesian-premium-natural-rattan-cane-braided-beize-wire-2244122.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/b/o/494x544/boho-sphere-indonesian-premium-natural-rattan-cane---braided-beize-wire-boho-sphere-indonesian-premi-kpznvs.jpg",
    curated: 0.19,
  },
  {
    store: "pepperfry",
    category: "table-lamp",
    title: "Pine Wood Table Lamp with Linen Shade",
    brand: "",
    price: 659,
    mrp: 2000,
    url: "https://www.pepperfry.com/product/pine-table-lamp-with-wooden-base-simple-linen-shade-mini-desk-lamp-for-bedroom-2236112.html",
    image:
      "https://ii1.pepperfry.com/media/catalog/product/p/i/494x544/pine-table-lamp-wooden-bedside-lamp-simple-bedroom-light-linen-shade-mini-desk-lamp-nightstand-lamp--9tdunb.jpg",
    curated: 0.17,
  },
];
