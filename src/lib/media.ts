/**
 * Central VOSCOMO Visual & 3D Asset Registry
 *
 * Official user-supplied brand identity & classical Greek marble references are stored
 * under /public/assets/aistudio/ so Vite serves them cleanly in both dev and build.
 */

export const STATUE_MODEL_URL: string | null = null;

export const VOSCOMO_ASSETS = {
  // Official supplied VOSCOMO logo mark + wordmark (transparent white PNG, 612x408)
  officialLogo: '/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png',
  // Classical Greek marble bust & drapery reference (chiaroscuro obsidian void)
  statueReference: '/assets/aistudio/e44d5a0bbf5e10e1b94b85c7e36ba09f__1__b275a0f2.jpg',
  // Classical Greek marble head & raised hand close-up anatomy reference
  statuePortraitReference: '/assets/aistudio/ab2f03cd99b896dfe1ee4c16f89a9279_621cf95f.jpg',
  // Official intro soundtrack (plays seamlessly across intro and main page for 30s)
  introMusic: '/assets/aistudio/EVOLUTION__Slowed__256k__f8d9dc2f.mp3',
  // Studio showcase plates
  heroCinema: '/src/assets/images/voscomo_hero_cinema_1797084313476.jpg',
  stillArchitecture: '/src/assets/images/voscomo_still_architecture_1797084313724.jpg',
  designMonograph: '/src/assets/images/voscomo_design_monograph_1797084312268.jpg',
  directionMoodboard: '/src/assets/images/voscomo_direction_moodboard_1797084313019.jpg',
  fashionEditorial: '/src/assets/images/voscomo_fashion_editorial_1797084314767.jpg',
  // Curated Photography Portfolio & Studio Production Plates
  stillGallery: {
    fx30LoungeRig: '/assets/aistudio/9646a7d4e58cd23e2b7a7f3515fbfb8e_90de26e1.jpg',
    tetheredHoodieSet: '/assets/aistudio/77e34872df62a7228ed0a80c6ecd8ea4_8acf382b.jpg',
    canonCycloramaPortrait: '/assets/aistudio/2f2bbbb8637edf090dea54b8ce45bae4_f43d28e0.jpg',
    scrimTetheredRig: '/assets/aistudio/0108463b486b72e9f909c02ece2ab4c2_fe18f414.jpg',
    terraceGoldenHour: '/assets/aistudio/7d3aadf9cc80fc78b781f564b1887fb1_5d9babc1.jpg',
    crownedEditorialLcd: '/assets/aistudio/c66778f9be95b357403db609b0a2ac7b_3880466b.jpg',
    macroRetouchSuite: '/assets/aistudio/fbcdde5810d87c3b1703017d162baf58_bd4f67fb.jpg',
    leatherTimberCapture: '/assets/aistudio/da378029340ce80f035b06b5d9d76101_7bf2b51d.jpg',
    alpineGfxGrade: '/assets/aistudio/8f845a978ae46c23712e4879468ab1c2_4f218463.jpg',
    atelierSpreadPair: '/assets/aistudio/d34221f7cfacad17ed896809ba31045c_ca08d75c.jpg',
    slateGownTether: '/assets/aistudio/2c507d90a82bd327aacbf740abf1fc7b_0229761e.jpg',
    parabolicStudioArray: '/assets/aistudio/9c36fe0bc77d192083732f596d25fe30_f497b4c7.jpg',
    terracottaKeyPortrait: '/assets/aistudio/9128bd10646aa27a7a86604991122ede_356b0209.jpg',
    silverSweepMotion: '/assets/aistudio/7bc09e19ed5db14e42945469a783873b_0252cf3e.jpg',
    gearedKitchenInterior: '/assets/aistudio/d4be48180f59b359cd488ee9f08ba5d3_e8f34ac5.jpg',
    slateChiaroscuroGrade: '/assets/aistudio/e9a18d91f54e97f7ffb01800c743c181_3167e15d.jpg',
    tailoredSuitingTrio: '/assets/aistudio/44420ce6e09b1edec2778ae327e0e757_e4312b4e.jpg',
    tabletopBeverageRig: '/assets/aistudio/InShot_20261116_190410692_80ac01da.jpg',
  },
  // Curated Videography, Cinema Production & Video Editing Plates
  motionGallery: {
    acousticBandCinemaRig: '/assets/aistudio/d50555568cd882a8ba89aa2ef0b2d76c_64a20160.jpg',
    keynoteStageXavcRig: '/assets/aistudio/661609e349c3addec5397075ef458fe4_d51b375d.jpg',
    nocturneRoseBmdRig: '/assets/aistudio/5b37b332b6fc7287e88cfd954739e2f6_b75aa107.jpg',
    shortFilmAssemblyCut: '/assets/aistudio/1bdf7578a876e0d1178adf1c8c806da7_8b8706a5.jpg',
    roninGimbalWalkthrough: '/assets/aistudio/e0b8f18f20a2b7f7a29c8cbbbeffa6cf_a89616a6.jpg',
    podcastIsoSwitcher: '/assets/aistudio/383390916db59b5901c52de19e55f6c6_c31c8161.jpg',
    portraitDocRec709Rig: '/assets/aistudio/07404e3e066fe131508d0ac52ee04d38_07a564ac.jpg',
    resolveVlogGradeSuite: '/assets/aistudio/c243c2ff90749c8e6422a0b57a7c778e_a332e35a.jpg',
    midnightFlashFrameCut: '/assets/aistudio/1a8231d971f4ab57dece7ddda1245d03_de38afdc.jpg',
    resolveNarrativeTimeline: '/assets/aistudio/e1dc8db695b5c46abc3612476f79449f_7daec61c.jpg',
    loungeAudioMotionRig: '/assets/aistudio/189847a76d6695d952b4487de9605e3f_bd929033.jpg',
    saramonicDualInterview: '/assets/aistudio/5106de3b448aa47ac0611c55b998cb1d_d0eaa8c1.jpg',
    pianoOverheadSessionRig: '/assets/aistudio/7b10484cef09fc9f9382372db98a584f_3d8cebdc.jpg',
    cycloramaProductionCrew: '/assets/aistudio/bb65d64694b38293057601ca7875fa78_acccde26.jpg',
    overheadCulinaryBoom: '/assets/aistudio/03dd9f8ed6712c95cbef85a5138a91aa_72e53cfc.jpg',
    dessertTabletopMonitor: '/assets/aistudio/d56bfb2572f18815c16dee09c484676e_77b61220.jpg',
    courtyardPoolsideNikon: '/assets/aistudio/87b957450cbabaf4faffe1f8c050ed2f_de1064db.jpg',
    hospitalityDaylightSpread: '/assets/aistudio/d362b52fa0de382fec22c4cbf295fe3f_a24d800b.jpg',
    tribeLookbookStrobe: '/assets/aistudio/acd96b85b935347003da9e9869268e29_c01ad08d.jpg',
    opticalSnootCyclorama: '/assets/aistudio/9a1a50a4634e8b302f17d83c5a512be0_dede527d.jpg',
  },
  // Curated Digital Design, Visual Identity & Editorial Typography Showcase
  designGallery: {
    voscomoDesignInMotion: '/assets/aistudio/file_00000000973c8211ade07665c72a63cd_ae5fb99c.png',
    voscomoPortfolioCrimson: '/assets/aistudio/file_000000002aa8821198befb6e35ce0bcc_515e18ad.png',
    voscomoShootStudio: '/assets/aistudio/file_00000000251c82119fec8aacc6674464_4683a69f.png',
    voscomoPortfolioStudio: '/assets/aistudio/file_000000007cc88211ab0b5ab9062e036b_04c171b4.png',
    dexriodIdentitySystem: '/assets/aistudio/3eeec409466bb442adeed941ba352396_102a980f.jpg',
    figmaTypographicPoster: '/assets/aistudio/f6de2b505a2489bcf59ca43c78832aae_6b628d00.jpg',
    swissTypographyLecture: '/assets/aistudio/02afefd8e45b788b3a3272bf69517f2d_5e9bc968.jpg',
    iconaclubEditorialPoster: '/assets/aistudio/19fd30b1e9f928808d625860cb8842e5_eba52268.jpg',
    doubleVCalligraphy: '/assets/aistudio/0adc6f28de8045eb40b6ce2444afcc4b_8a18ad67.jpg',
    graphicPosterHalftone: '/assets/aistudio/a2197114b821de9c555c4d1da7148865_244b7c03.jpg',
    geometricWordmarkGrid: '/assets/aistudio/8019cf05e32e1d1f9710f93539da6b1a_ebfe817c.jpg',
  },
} as const;

export const ASSET_ARCHITECTURE_NOTES = {
  missingExternalAssets: [
    'Optional external scanned GLB classical full-body Greek statue mesh (replaceable via STATUE_MODEL_URL)',
    'Studio MP4 / HLS video streams (supported natively by MotionPlayer; procedural studio reel active until footage URLs are inserted)',
  ],
  recommendedModelWorkflow:
    'Sculpt or acquire a clean classical full-body Greek sculpture in Blender (<= 60k triangles, Y-up pivot at plinth base), export as glTF Binary (.glb), place in /public/models/voscomo-statue.glb, and assign STATUE_MODEL_URL in src/lib/media.ts.',
};
