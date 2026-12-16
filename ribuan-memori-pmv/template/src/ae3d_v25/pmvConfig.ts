export interface PMVConfig {
  instagram: string;
  className: string;
  school: string;
  shortSchool: string;
  year: string;
  likesLabel: string;
  hasLogo: boolean;
  logoPath: string;
  audioPath: string;
  photos: {
    // 6 unique Desk photos
    desk_01: string;
    desk_02: string;
    desk_03: string;
    desk_04: string;
    desk_05: string;
    desk_hero: string;
    // 2 unique IG Feed slides
    ig_slide1: string;
    ig_slide2: string;
    // 2 unique TikTok DM backgrounds
    tiktok_bg1: string;
    tiktok_bg2: string;
    // 12 unique Reels Wall cards
    reel_01: string;
    reel_02: string;
    reel_03: string;
    reel_04: string;
    reel_05: string;
    reel_06: string;
    reel_07: string;
    reel_08: string;
    reel_09: string;
    reel_10: string;
    reel_11: string;
    reel_12: string;
    // 3 unique Darkroom photos (s6_pedih also serves as Reels Center Card #2 for seamless portal handoff!)
    s6_pedih: string;
    s6_wall_bg: string;
    s6_mengikat: string;
    // 6 unique Sunlit Hanging Gallery photos
    gal_01: string;
    gal_02: string;
    gal_03: string;
    gal_04: string;
    gal_hero: string;
    gal_06: string;
  };
}

export const PMV_CONFIG: PMVConfig = {
  instagram: "kopiisia",
  className: "kopiisia",
  school: "Politeknik Caltex Riau",
  shortSchool: "PCR",
  year: "2024",
  likesLabel: "2,024 likes",
  hasLogo: true,
  logoPath: "campus_logo.png",
  audioPath: "song.mp3",
  photos: {
    desk_01: "farewell_v26/p01_desk1.jpg",
    desk_02: "farewell_v26/p02_desk2.jpg",
    desk_03: "farewell_v26/p03_desk3.jpg",
    desk_04: "farewell_v26/p04_desk4.jpg",
    desk_05: "farewell_v26/p05_desk5.jpg",
    desk_hero: "farewell_v26/p06_desk_hero.jpg",
    ig_slide1: "farewell_v26/p07_ig1.jpg",
    ig_slide2: "farewell_v26/p08_ig2.jpg",
    tiktok_bg1: "farewell_v26/p09_tt1.jpg",
    tiktok_bg2: "farewell_v26/p10_tt2.jpg",
    reel_01: "farewell_v26/p11_reel01.jpg",
    reel_02: "farewell_v26/p12_reel02.jpg",
    reel_03: "farewell_v26/p13_reel03.jpg",
    reel_04: "farewell_v26/p14_reel04.jpg",
    reel_05: "farewell_v26/p15_reel05.jpg",
    reel_06: "farewell_v26/p16_reel06.jpg",
    reel_07: "farewell_v26/p17_reel07.jpg",
    reel_08: "farewell_v26/p18_reel08.jpg",
    reel_09: "farewell_v26/p19_reel09.jpg",
    reel_10: "farewell_v26/p20_reel10.jpg",
    reel_11: "farewell_v26/p21_reel11.jpg",
    reel_12: "farewell_v26/p22_reel12.jpg",
    s6_pedih: "farewell_v26/p23_pedih.jpg",
    s6_wall_bg: "farewell_v26/p24_wall_bg.jpg",
    s6_mengikat: "farewell_v26/p25_mengikat.jpg",
    gal_01: "farewell_v26/p26_gal01.jpg",
    gal_02: "farewell_v26/p27_gal02.jpg",
    gal_03: "farewell_v26/p28_gal03.jpg",
    gal_04: "farewell_v26/p29_gal04.jpg",
    gal_hero: "farewell_v26/p30_gal_hero.jpg",
    gal_06: "farewell_v26/p31_gal06.jpg",
  },
};
