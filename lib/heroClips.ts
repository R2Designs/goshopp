/**
 * Background footage for the homepage hero: people shopping in malls and
 * boutiques, carrying bags, trying on clothes, plus a few luxury moments.
 *
 * Every clip is from Pexels under the Pexels License: free for commercial
 * use, no attribution required (we credit Pexels anyway in the hero).
 * https://www.pexels.com/license/
 * Each `page` below is the clip's Pexels page, which shows its licence.
 *
 * 32 clips, about 9 minutes in all, shuffled per visit. Wide screens play
 * the 20 landscape clips; phones play all of them. Files are served from
 * Pexels' CDN for now; to self-host, upload them (e.g. to Vercel Blob) and
 * change `clipSources`.
 */
export type HeroClip = {
  /** Pexels video id. */
  id: number;
  /** Verified file name under videos.pexels.com/video-files/{id}/. */
  file: string;
  portrait: boolean;
  seconds: number;
  page: string;
};

const clip = (page: string, file: string, seconds: number): HeroClip => {
  const id = Number(page.match(/-(\d+)$/)![1]);
  return { id, file, seconds, portrait: isTall(file), page: `https://www.pexels.com/video/${page}/` };
};

function isTall(file: string): boolean {
  const m = file.match(/(\d{3,4})_(\d{3,4})_\d+fps/);
  return !!m && Number(m[2]) > Number(m[1]);
}

export const HERO_CLIPS: HeroClip[] = [
  // Landscape: malls, shopping sprees, boutiques
  clip("people-walking-inside-the-mall-4750042", "4750042-hd_1920_1080_30fps.mp4", 13),
  clip("people-walking-inside-the-shopping-mall-4750061", "4750061-hd_1920_1080_30fps.mp4", 26),
  clip("shopping-spree-on-black-friday-5889454", "5889454-uhd_2560_1440_25fps.mp4", 14),
  clip("a-woman-went-into-a-shopping-spree-on-black-friday-5889063", "5889063-uhd_2560_1440_25fps.mp4", 16),
  clip("a-man-went-into-a-shopping-spree-5889062", "5889062-uhd_2560_1440_25fps.mp4", 15),
  clip("a-woman-enjoying-her-shopping-spree-on-black-friday-5889055", "5889055-uhd_2560_1440_25fps.mp4", 13),
  clip("two-women-choosing-clothes-in-a-store-8386979", "8386979-uhd_2732_1440_25fps.mp4", 46),
  clip("women-looking-the-paper-bag-7100933", "7100933-uhd_2560_1440_30fps.mp4", 7),
  clip("backside-of-a-man-carrying-shopping-bagswh-5889459", "5889459-uhd_2560_1440_25fps.mp4", 12),
  clip("shopping-on-black-friday-5889468", "5889468-uhd_2560_1440_25fps.mp4", 10),
  clip("a-woman-went-into-a-shopping-spree-5889065", "5889065-uhd_2560_1440_25fps.mp4", 16),
  clip("a-man-holding-shopping-bags-5889467", "5889467-uhd_2560_1440_25fps.mp4", 12),
  clip("a-woman-went-into-a-shopping-spree-5889074", "5889074-uhd_2560_1440_25fps.mp4", 11),
  clip("shopping-mall-escalator-in-mall-14393753", "14393753-hd_1920_1080_30fps.mp4", 31),
  clip("gift-bags-used-in-shopping-5644312", "5644312-uhd_2732_1440_25fps.mp4", 8),
  clip("woman-taking-a-selfie-8423929", "8423929-uhd_2732_1440_25fps.mp4", 11),
  clip("woman-trying-on-hanged-clothes-8308005", "8308005-uhd_2732_1440_25fps.mp4", 31),
  clip("vibrant-indoor-shopping-mall-scene-captured-35308049", "14959167_2560_1440_30fps.mp4", 8),
  clip("luxurious-shopping-mall-tour-in-the-city-34738710", "14726377_2560_1440_30fps.mp4", 8),
  clip("modern-shopping-mall-with-escalators-38532213", "16365559_1920_1080_30fps.mp4", 14),
  // Portrait: shopping bags, boutiques, fashion
  clip("a-woman-carrying-her-shopping-bags-5889731", "5889731-uhd_1440_2560_25fps.mp4", 18),
  clip("women-carrying-shopping-bags-5836297", "5836297-uhd_1440_2560_30fps.mp4", 16),
  clip("woman-in-white-dress-shirt-holding-red-and-white-paper-bags-5836304", "5836304-uhd_1440_2560_30fps.mp4", 18),
  clip("woman-window-shopping-6565343", "6565343-uhd_1440_2560_24fps.mp4", 10),
  clip("a-woman-choosing-clothes-8311919", "8311919-uhd_1440_2732_25fps.mp4", 20),
  clip("back-view-of-women-walking-in-the-pavement-beside-the-buildings-8345809", "8345809-uhd_1440_2732_25fps.mp4", 17),
  clip("a-woman-shopping-on-a-black-friday-5889734", "5889734-uhd_1440_2560_25fps.mp4", 11),
  clip("a-woman-shopping-on-black-friday-5889745", "5889745-uhd_1440_2560_25fps.mp4", 13),
  clip("person-choosing-clothes-8322525", "8322525-uhd_1440_2732_25fps.mp4", 26),
  clip("crio-person-browsing-on-store-6649434", "6649434-uhd_1440_2732_25fps.mp4", 30),
  clip("elegant-woman-posing-in-stylish-boutique-setting-34555114", "14647360_1440_2560_50fps.mp4", 12),
  clip("elegant-fashion-consultation-in-stylish-boutique-34555127", "14647618_1440_2560_50fps.mp4", 7),
];

const BASE = "https://videos.pexels.com/video-files";

/**
 * Files to try for a clip, lightest first. Older Pexels uploads also have a
 * 720p rendition with a predictable name, which is a fraction of the size
 * of the large file; if it isn't there, the verified file plays instead.
 */
export function clipSources(c: HeroClip): string[] {
  const verified = `${BASE}/${c.id}/${c.file}`;
  const m = c.file.match(/^\d+-u?hd_(\d+)_(\d+)_(\d+fps)\.mp4$/);
  if (!m) return [verified];
  const [w, h] = [Number(m[1]), Number(m[2])];
  const long = Math.round((Math.max(w, h) / Math.min(w, h)) * 720);
  const small = c.portrait ? `hd_720_${long}` : `hd_${long}_720`;
  return [`${BASE}/${c.id}/${c.id}-${small}_${m[3]}.mp4`, verified];
}

/** A still frame from the clip, shown before the video starts. */
export function clipPoster(c: HeroClip): string {
  return `https://images.pexels.com/videos/${c.id}/pictures/preview-0.jpg`;
}

/** The clips to play: landscape only on wide screens, everything on phones. */
export function clipsFor(narrow: boolean): HeroClip[] {
  return narrow ? HERO_CLIPS : HERO_CLIPS.filter((c) => !c.portrait);
}
