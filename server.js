// server.ts
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import express from "express";
import dotenv from "dotenv";

// src/lib/media.ts
var VOSCOMO_ASSETS = {
  // Official supplied VOSCOMO logo mark + wordmark (transparent white PNG, 612x408)
  officialLogo: "/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png",
  // Classical Greek marble bust & drapery reference (chiaroscuro obsidian void)
  statueReference: "/assets/aistudio/e44d5a0bbf5e10e1b94b85c7e36ba09f__1__b275a0f2.jpg",
  // Classical Greek marble head & raised hand close-up anatomy reference
  statuePortraitReference: "/assets/aistudio/ab2f03cd99b896dfe1ee4c16f89a9279_621cf95f.jpg",
  // Official intro soundtrack (plays seamlessly across intro and main page for 30s)
  introMusic: "/assets/aistudio/EVOLUTION__Slowed__256k__f8d9dc2f.mp3",
  // Studio showcase plates
  heroCinema: "/src/assets/images/voscomo_hero_cinema_1797084313476.jpg",
  stillArchitecture: "/src/assets/images/voscomo_still_architecture_1797084313724.jpg",
  designMonograph: "/src/assets/images/voscomo_design_monograph_1797084312268.jpg",
  directionMoodboard: "/src/assets/images/voscomo_direction_moodboard_1797084313019.jpg",
  fashionEditorial: "/src/assets/images/voscomo_fashion_editorial_1797084314767.jpg",
  // Curated Photography Portfolio & Studio Production Plates
  stillGallery: {
    fx30LoungeRig: "/assets/aistudio/9646a7d4e58cd23e2b7a7f3515fbfb8e_90de26e1.jpg",
    tetheredHoodieSet: "/assets/aistudio/77e34872df62a7228ed0a80c6ecd8ea4_8acf382b.jpg",
    canonCycloramaPortrait: "/assets/aistudio/2f2bbbb8637edf090dea54b8ce45bae4_f43d28e0.jpg",
    scrimTetheredRig: "/assets/aistudio/0108463b486b72e9f909c02ece2ab4c2_fe18f414.jpg",
    terraceGoldenHour: "/assets/aistudio/7d3aadf9cc80fc78b781f564b1887fb1_5d9babc1.jpg",
    crownedEditorialLcd: "/assets/aistudio/c66778f9be95b357403db609b0a2ac7b_3880466b.jpg",
    macroRetouchSuite: "/assets/aistudio/fbcdde5810d87c3b1703017d162baf58_bd4f67fb.jpg",
    leatherTimberCapture: "/assets/aistudio/da378029340ce80f035b06b5d9d76101_7bf2b51d.jpg",
    alpineGfxGrade: "/assets/aistudio/8f845a978ae46c23712e4879468ab1c2_4f218463.jpg",
    atelierSpreadPair: "/assets/aistudio/d34221f7cfacad17ed896809ba31045c_ca08d75c.jpg",
    slateGownTether: "/assets/aistudio/2c507d90a82bd327aacbf740abf1fc7b_0229761e.jpg",
    parabolicStudioArray: "/assets/aistudio/9c36fe0bc77d192083732f596d25fe30_f497b4c7.jpg",
    terracottaKeyPortrait: "/assets/aistudio/9128bd10646aa27a7a86604991122ede_356b0209.jpg",
    silverSweepMotion: "/assets/aistudio/7bc09e19ed5db14e42945469a783873b_0252cf3e.jpg",
    gearedKitchenInterior: "/assets/aistudio/d4be48180f59b359cd488ee9f08ba5d3_e8f34ac5.jpg",
    slateChiaroscuroGrade: "/assets/aistudio/e9a18d91f54e97f7ffb01800c743c181_3167e15d.jpg",
    tailoredSuitingTrio: "/assets/aistudio/44420ce6e09b1edec2778ae327e0e757_e4312b4e.jpg",
    tabletopBeverageRig: "/assets/aistudio/InShot_20261116_190410692_80ac01da.jpg"
  },
  // Curated Videography, Cinema Production & Video Editing Plates
  motionGallery: {
    acousticBandCinemaRig: "/assets/aistudio/d50555568cd882a8ba89aa2ef0b2d76c_64a20160.jpg",
    keynoteStageXavcRig: "/assets/aistudio/661609e349c3addec5397075ef458fe4_d51b375d.jpg",
    nocturneRoseBmdRig: "/assets/aistudio/5b37b332b6fc7287e88cfd954739e2f6_b75aa107.jpg",
    shortFilmAssemblyCut: "/assets/aistudio/1bdf7578a876e0d1178adf1c8c806da7_8b8706a5.jpg",
    roninGimbalWalkthrough: "/assets/aistudio/e0b8f18f20a2b7f7a29c8cbbbeffa6cf_a89616a6.jpg",
    podcastIsoSwitcher: "/assets/aistudio/383390916db59b5901c52de19e55f6c6_c31c8161.jpg",
    portraitDocRec709Rig: "/assets/aistudio/07404e3e066fe131508d0ac52ee04d38_07a564ac.jpg",
    resolveVlogGradeSuite: "/assets/aistudio/c243c2ff90749c8e6422a0b57a7c778e_a332e35a.jpg",
    midnightFlashFrameCut: "/assets/aistudio/1a8231d971f4ab57dece7ddda1245d03_de38afdc.jpg",
    resolveNarrativeTimeline: "/assets/aistudio/e1dc8db695b5c46abc3612476f79449f_7daec61c.jpg",
    loungeAudioMotionRig: "/assets/aistudio/189847a76d6695d952b4487de9605e3f_bd929033.jpg",
    saramonicDualInterview: "/assets/aistudio/5106de3b448aa47ac0611c55b998cb1d_d0eaa8c1.jpg",
    pianoOverheadSessionRig: "/assets/aistudio/7b10484cef09fc9f9382372db98a584f_3d8cebdc.jpg",
    cycloramaProductionCrew: "/assets/aistudio/bb65d64694b38293057601ca7875fa78_acccde26.jpg",
    overheadCulinaryBoom: "/assets/aistudio/03dd9f8ed6712c95cbef85a5138a91aa_72e53cfc.jpg",
    dessertTabletopMonitor: "/assets/aistudio/d56bfb2572f18815c16dee09c484676e_77b61220.jpg",
    courtyardPoolsideNikon: "/assets/aistudio/87b957450cbabaf4faffe1f8c050ed2f_de1064db.jpg",
    hospitalityDaylightSpread: "/assets/aistudio/d362b52fa0de382fec22c4cbf295fe3f_a24d800b.jpg",
    tribeLookbookStrobe: "/assets/aistudio/acd96b85b935347003da9e9869268e29_c01ad08d.jpg",
    opticalSnootCyclorama: "/assets/aistudio/9a1a50a4634e8b302f17d83c5a512be0_dede527d.jpg"
  },
  // Curated Digital Design, Visual Identity & Editorial Typography Showcase
  designGallery: {
    voscomoDesignInMotion: "/assets/aistudio/file_00000000973c8211ade07665c72a63cd_ae5fb99c.png",
    voscomoPortfolioCrimson: "/assets/aistudio/file_000000002aa8821198befb6e35ce0bcc_515e18ad.png",
    voscomoShootStudio: "/assets/aistudio/file_00000000251c82119fec8aacc6674464_4683a69f.png",
    voscomoPortfolioStudio: "/assets/aistudio/file_000000007cc88211ab0b5ab9062e036b_04c171b4.png",
    dexriodIdentitySystem: "/assets/aistudio/3eeec409466bb442adeed941ba352396_102a980f.jpg",
    figmaTypographicPoster: "/assets/aistudio/f6de2b505a2489bcf59ca43c78832aae_6b628d00.jpg",
    swissTypographyLecture: "/assets/aistudio/02afefd8e45b788b3a3272bf69517f2d_5e9bc968.jpg",
    iconaclubEditorialPoster: "/assets/aistudio/19fd30b1e9f928808d625860cb8842e5_eba52268.jpg",
    doubleVCalligraphy: "/assets/aistudio/0adc6f28de8045eb40b6ce2444afcc4b_8a18ad67.jpg",
    graphicPosterHalftone: "/assets/aistudio/a2197114b821de9c555c4d1da7148865_244b7c03.jpg",
    geometricWordmarkGrid: "/assets/aistudio/8019cf05e32e1d1f9710f93539da6b1a_ebfe817c.jpg"
  }
};

// src/data/portfolioData.ts
var portfolioData = {
  videography: [
    {
      id: "mot-07",
      division: "videography",
      title: "Residence Architecture \u2014 Ronin Gimbal Walkthrough",
      category: "Luxury Properties",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Fluid 3-axis stabilized architectural property tour balancing brass globe chandelier accents and daylight glass terraces at f/2.8.",
      services: ["Luxury Property Cinema", "3-Axis Gimbal Operation", "Color Matching"],
      directionNotes: "Sony A7 III mounted on Ronin-S pulling smooth architectural reveal passes at 1/60s ISO 800.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.roninGimbalWalkthrough,
      duration: "02:08",
      aspect: "portrait"
    },
    {
      id: "mot-08",
      division: "videography",
      title: "Nocturne Rose \u2014 Narrative Cinema Study",
      category: "Creative Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Intimate dramatic close-up filmed in Blackmagic RAW with 180-degree shutter and warm practical tungsten rim lighting.",
      services: ["Narrative Cinematography", "BRAW Acquisition", "External Monitoring"],
      directionNotes: "25fps 180\xB0 shutter angle at 5600K ISO 320 preserving deep shadow richness and floral amber warmth.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.nocturneRoseBmdRig,
      duration: "01:36",
      aspect: "portrait"
    },
    {
      id: "mot-09",
      division: "videography",
      title: "Commercial DI Suite \u2014 DaVinci Resolve Grade",
      category: "Video Editing",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Dedicated dual-display color finishing pipeline converting Panasonic V-Log 10-bit footage through calibrated node trees and RGB parades.",
      services: ["DaVinci Resolve Color Grading", "Look Development", "10-Bit Finishing"],
      directionNotes: "Dual-monitor node pipeline separating exposure balance, skin-tone qualifiers, and subtle halation.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.resolveVlogGradeSuite,
      duration: "02:40",
      aspect: "portrait"
    },
    {
      id: "mot-10",
      division: "videography",
      title: "Executive Dialogue \u2014 Dual-Channel 4K Interview",
      category: "Corporate Productions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Corporate founder interview setup uniting Sony 4K 24p capture with Saramonic dual wireless broadcast audio monitoring.",
      services: ["Corporate Interview", "4K 24p Acquisition", "Dual Wireless Audio"],
      directionNotes: "Clean two-shot rule-of-thirds composition balanced at 4400K with continuous Eye-AF lock.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.saramonicDualInterview,
      duration: "03:18",
      aspect: "portrait"
    },
    {
      id: "mot-11",
      division: "videography",
      title: "Multi-Cam Studio Broadcast \u2014 Live ISO Control",
      category: "Corporate Productions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Four-camera podcast and executive roundtable control station combining live ISO recording, R\xD8DECaster mixdown, and RTMP streaming.",
      services: ["Multi-Cam Direction", "Live Switching", "Studio Audio Mixing"],
      directionNotes: "Coordinated key-to-fill studio blue accent lighting across three calibrated wide and tight angles.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.podcastIsoSwitcher,
      duration: "04:12",
      aspect: "portrait"
    },
    {
      id: "mot-12",
      division: "videography",
      title: "Keynote Stage Documentary \u2014 4K Cinema Rig",
      category: "Corporate Productions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Auditorium keynote and speaker coverage rigged with Sony XAVC S 4K 4:2:2 10-bit, shotgun directional mic, and director monitor.",
      services: ["Event & Keynote Film", "10-Bit 4:2:2 Cinema", "Shotgun Audio Capture"],
      directionNotes: "Positioned down-aisle at f/2.8 5100K locking crisp lectern framing across long auditorium throw.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.keynoteStageXavcRig,
      duration: "02:54",
      aspect: "portrait"
    },
    {
      id: "mot-13",
      division: "videography",
      title: "Acoustic Live Session \u2014 Multi-Player Cinema Rig",
      category: "Selected Occasions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Live studio music performance filmed at 24fps 1/48s shutter against ambient hexagonal LED acoustic walls.",
      services: ["Performance Cinematography", "Live Sound Sync", "Anamorphic Framing"],
      directionNotes: "6500K crisp stage lighting separating musicians cleanly against atmospheric practical LED haze.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.acousticBandCinemaRig,
      duration: "03:45",
      aspect: "portrait"
    },
    {
      id: "mot-14",
      division: "videography",
      title: "Portrait Documentary \u2014 Natural Window Key",
      category: "Brand Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Seated brand documentary conversation captured on Blackmagic fluid head in soft architectural daylight.",
      services: ["Brand Documentary", "Cinema Tripod Framing", "Natural Light Fill"],
      directionNotes: "Warm directional blind light calibrated at ISO 800 for organic skin texture and quiet spatial depth.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.portraitDocRec709Rig,
      duration: "02:22",
      aspect: "portrait"
    },
    {
      id: "mot-15",
      division: "videography",
      title: "Brand Narrative Timeline \u2014 DaVinci Resolve 20",
      category: "Video Editing",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Multi-layer narrative timeline editing rhythmic visual cuts against synchronized dual-channel dialogue and ambient stems.",
      services: ["Offline & Online Editing", "Soundtrack Sync", "Visual Pacing"],
      directionNotes: "Precision frame-accurate audio wave alignment bridging wide architectural establishing shots and night sequences.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.resolveNarrativeTimeline,
      duration: "01:58",
      aspect: "portrait"
    },
    {
      id: "mot-16",
      division: "videography",
      title: "Acoustic Piano \u2014 Top-Down Moving Session Rig",
      category: "Selected Occasions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Intimate live instrumental performance framed from overhead between stereo condenser pairs using dual-monitor rig telemetry.",
      services: ["Musical Session Film", "Stereo Mic Coordination", "Top-Down Camera"],
      directionNotes: "Balanced warm timber recital room lighting paired with symmetric upright piano framing.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.pianoOverheadSessionRig,
      duration: "02:34",
      aspect: "portrait"
    },
    {
      id: "mot-17",
      division: "videography",
      title: "Short Film Assembly \u2014 4K Editorial Lock",
      category: "Video Editing",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Final picture lock assembly with custom typographic end-slate, narrative voiceover tracks, and 4K UHD delivery mastering.",
      services: ["Narrative Editing", "End-Title Design", "4K UHD Mastering"],
      directionNotes: "Deliberate closing hold into monochrome minimalist title typography.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.shortFilmAssemblyCut,
      duration: "04:54",
      aspect: "portrait"
    },
    {
      id: "mot-18",
      division: "videography",
      title: "Midnight Culture Cut \u2014 Flash-Frame Assembly",
      category: "Video Editing",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Rhythmic late-night editorial collage cut pacing infrared monochrome portraiture across split-screen vignette grids.",
      services: ["Music & Culture Edit", "Flash-Frame Pacing", "Visual Effects"],
      directionNotes: "High-tempo proxy assembly synchronizing flash exposure bursts with rhythmic percussion cuts.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.midnightFlashFrameCut,
      duration: "01:18",
      aspect: "portrait"
    },
    {
      id: "mot-19",
      division: "videography",
      title: "Hospitality Lounge \u2014 Sound & Motion Coverage",
      category: "Selected Occasions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "After-hours venue and DJ hospitality coverage pairing cage-mounted mirrorless cinema capture with live deck cue telemetry.",
      services: ["Nightlife & Hospitality Film", "Low-Light Capture", "Live Audio Mix"],
      directionNotes: "Balanced crimson venue ambiance and clean horizon-level electronic leveling on cage mount.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.loungeAudioMotionRig,
      duration: "01:44",
      aspect: "portrait"
    },
    {
      id: "mot-20",
      division: "videography",
      title: "Courtyard Residence \u2014 Poolside Architectural Pass",
      category: "Luxury Properties",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Outdoor luxury residence film production framing louvered pergola architecture, poolside reflections, and midday sky.",
      services: ["Luxury Property Cinema", "Tripod Slider Motion", "Daylight Color Match"],
      directionNotes: "Balanced exterior exposure locking clean architectural lines across pool deck reveals.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.courtyardPoolsideNikon,
      duration: "01:52",
      aspect: "portrait"
    },
    {
      id: "mot-21",
      division: "videography",
      title: "Cyclorama Film Stage \u2014 Continuous Key Rig",
      category: "Brand Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Full studio production crew shaping wraparound Phottix octabox and parabolic softbox lighting on an infinity white cove.",
      services: ["Brand Film Production", "Studio Lighting Direction", "Motion Blocking"],
      directionNotes: "Dual-bank continuous diffusion balanced with live fill bounce for crisp skin roll-off.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.cycloramaProductionCrew,
      duration: "02:16",
      aspect: "portrait"
    },
    {
      id: "mot-22",
      division: "videography",
      title: "Optical Spotlight & Fresnel \u2014 Commercial Lighting Stage",
      category: "Commercial Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Precision studio cinema lighting rig projecting circular optical spotlight halos across white cyclorama alongside parabolic and Fresnel key sources.",
      services: ["Commercial Cinematography", "Gaffer & Grip Design", "Set Lighting"],
      directionNotes: "Circular optical snoot halo balanced with warm practical backlight separation.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.opticalSnootCyclorama,
      duration: "01:40",
      aspect: "portrait"
    },
    {
      id: "mot-23",
      division: "videography",
      title: "Artisan Tabletop \u2014 Dual-LED Commercial Motion Set",
      category: "Commercial Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Commercial food-and-floral motion production lit by twin F&V continuous LED softboxes, overhead Fresnel spot, and dual client director monitors.",
      services: ["Commercial Food Film", "Continuous LED Lighting", "Client Video Village"],
      directionNotes: "Overhead Fresnel accent carving pastry texture with real-time frame verification on twin monitors.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.dessertTabletopMonitor,
      duration: "02:04",
      aspect: "portrait"
    },
    {
      id: "mot-24",
      division: "videography",
      title: "Culinary Motion Study \u2014 Overhead Boom Rig",
      category: "Selected Occasions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Vertical top-down hospitality motion study framed over artisan burgers and onion rings in directional window sidelight.",
      services: ["Hospitality Motion", "Overhead Rigging", "Commercial B-Roll"],
      directionNotes: "Locked overhead tripod column isolating subtle steam and crisp golden crust highlight.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.overheadCulinaryBoom,
      duration: "01:28",
      aspect: "portrait"
    },
    {
      id: "mot-25",
      division: "videography",
      title: "Hospitality Reel \u2014 Sony 4K Cage Coverage",
      category: "Selected Occasions",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Restaurant signature dish and beverage coverage filmed on a cage-rigged Sony Alpha 4K camera at 1/80s f/4.0.",
      services: ["Hospitality B-Roll", "4K Mirrorless Rig", "Natural Light Motion"],
      directionNotes: "Crisp 45-degree table rack focus moving smoothly from iced citrus glass to foreground plate.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.hospitalityDaylightSpread,
      duration: "01:32",
      aspect: "portrait"
    },
    {
      id: "mot-26",
      division: "videography",
      title: "Tribe Apparel Campaign \u2014 Seamless Studio Production",
      category: "Brand Films",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Full-length apparel campaign shoot inside white seamless stage uniting multi-parabolic lighting and director-monitored performance passes.",
      services: ["Fashion Brand Film", "Director Supervision", "Studio Lighting"],
      directionNotes: "Balanced three-point parabolic wrap maintaining garment typography legibility in motion.",
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.motionGallery.tribeLookbookStrobe,
      duration: "02:26",
      aspect: "portrait"
    },
    {
      id: "mot-01",
      division: "videography",
      title: "Cliffside Monograph \u2014 Blue Hour Study",
      category: "Luxury Properties",
      year: "2026",
      isConcept: true,
      published: true,
      description: "A twilight architectural film exploring how cantilevered concrete, warm amber interiors, and coastal horizon light establish emotional stillness for luxury residences.",
      services: ["Cinematography", "Architectural Lighting", "Color Grading", "Sound Design"],
      directionNotes: "Slow precision dolly movements timed to dusk luminance shifts; zero rushed cuts, letting architectural geometry hold the frame.",
      // INSERT VOSCOMO VIDEO URL HERE (MP4 or HLS .m3u8)
      videoUrl: "",
      // INSERT VOSCOMO PHOTO HERE
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      duration: "01:48",
      aspect: "landscape"
    },
    {
      id: "mot-02",
      division: "videography",
      title: "Travertine Atrium \u2014 Spatial Rhythm",
      category: "Commercial Films",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Commercial hospitality study capturing human scale against monolithic stone and warm timber galleries through disciplined wide-format framing.",
      services: ["Direction", "Commercial Film", "Anamorphic Framing"],
      directionNotes: "Natural window shaft choreography shot across midday sun angles to emphasize stone relief and quiet prestige.",
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      duration: "02:15",
      aspect: "landscape"
    },
    {
      id: "mot-03",
      division: "videography",
      title: "Atelier Study \u2014 Form in Shadow",
      category: "Brand Films",
      year: "2026",
      isConcept: true,
      published: true,
      description: "A tonal brand film concept pairing sculptural tailoring, stark concrete acoustics, and high-contrast monochrome-warm color science.",
      services: ["Brand Film", "Creative Direction", "Original Score"],
      directionNotes: "Single-key directional lighting inspired by classical marble chiaroscuro, maintaining sharp silhouette separation.",
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      duration: "01:24",
      aspect: "portrait"
    },
    {
      id: "mot-04",
      division: "videography",
      title: "Executive Architecture \u2014 Precision Portrait",
      category: "Corporate Productions",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Corporate leadership & facility documentary framework designed for established institutions communicating heritage, precision, and operational gravity.",
      services: ["Corporate Film", "Interview Lighting", "Editorial Cut"],
      directionNotes: "Controlled 50mm framing with tactile material B-roll and unhurried editorial pacing.",
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.directionMoodboard,
      duration: "03:05",
      aspect: "landscape"
    },
    {
      id: "mot-05",
      division: "videography",
      title: "Chiaroscuro Study No. 01",
      category: "Creative Films",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Experimental motion piece examining how classical marble proportions translate into contemporary light-and-shadow cinema.",
      services: ["Experimental Cinema", "Lighting Design", "Soundscape"],
      directionNotes: "Inspired directly by the VOSCOMO statue opening: rotational camera choreography around static stone form.",
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.statueReference,
      duration: "01:12",
      aspect: "portrait"
    },
    {
      id: "mot-06",
      division: "videography",
      title: "Private Gala \u2014 Nocturne",
      category: "Selected Occasions",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Discreet, documentary-grade coverage for private architectural unveilings and invitation-only brand milestones.",
      services: ["Event Cinema", "Low-Light Production", "Same-Week Cut"],
      directionNotes: "Unobtrusive prime-lens capture preserving genuine atmosphere without intrusive production rigs.",
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: "",
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      duration: "01:55",
      aspect: "landscape"
    }
  ],
  photography: [
    {
      id: "stl-07",
      division: "photography",
      title: "Private Dining Lounge \u2014 Geared Camera Framing",
      category: "Hospitality & Estates",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Interior hospitality production capturing architectural timber panelling, travertine tabletops, and warm tungsten accents balanced at 4200K.",
      services: ["Hospitality Photography", "Interior Framing", "Tethered Composition"],
      directionNotes: "Low-angle tripod alignment keeping vertical drapery geometry parallel.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.fx30LoungeRig,
      aspect: "portrait",
      cameraMeta: {
        camera: "Sony Cinema Line FX30",
        lens: "24mm f/1.4 GM",
        settings: "f/3.5 \xB7 1/60s \xB7 ISO 640"
      }
    },
    {
      id: "stl-08",
      division: "photography",
      title: "Monolithic Kitchen \u2014 Geared Head Architectural Capture",
      category: "Luxury Property",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Precision open-plan residential interior session uniting brushed cabinetry, natural timber cladding, and veined stone island surfaces.",
      services: ["Luxury Property Stills", "Geared Tilt Calibration", "Flash-Ambient Blend"],
      directionNotes: "Ceiling bounce diffuser matched seamlessly to ambient kitchen recessed light.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.gearedKitchenInterior,
      aspect: "portrait",
      cameraMeta: {
        camera: "Full-Frame DSLR Rig",
        lens: "24mm f/3.5 Tilt-Shift",
        settings: "f/8.0 \xB7 1/125s \xB7 ISO 200"
      }
    },
    {
      id: "stl-09",
      division: "photography",
      title: "Streetwear Lookbook \u2014 Live Capture One Session",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "High-volume tethered studio lookbook production calibrating heavy fleece denim textures under directional overhead key light.",
      services: ["Lookbook Photography", "Live Tether Grading", "Studio Lighting"],
      directionNotes: "Real-time Capture One comparison pairing warm paper fill against sharp strobe falloff.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.tetheredHoodieSet,
      aspect: "portrait",
      cameraMeta: {
        camera: "Sony Alpha Mirrorless",
        lens: "50mm f/1.2 GM",
        settings: "f/5.6 \xB7 1/125s \xB7 ISO 800"
      }
    },
    {
      id: "stl-10",
      division: "photography",
      title: "Overhead Scrim Cyclorama \u2014 Tethered Production Rig",
      category: "Commercial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Minimalist studio rigging tailored for commercial e-commerce and sculptural campaign silhouettes on an infinity white curve.",
      services: ["Commercial Studio Setup", "Cyclorama Lighting", "Tethered Workflow"],
      directionNotes: "Large overhead diffusion silk creating wraparound highlight roll-off.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.scrimTetheredRig,
      aspect: "portrait",
      cameraMeta: {
        camera: "Sony Full-Frame Tethered",
        lens: "35mm f/1.4 GM",
        settings: "f/3.5 \xB7 1/125s \xB7 ISO 500"
      }
    },
    {
      id: "stl-11",
      division: "photography",
      title: "Cyclorama Beauty Frame \u2014 Classic Black Silhouette",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Crisp studio portraiture on seamless sweep emphasizing skin luminance, jewellery speculars, and quiet poise.",
      services: ["Beauty Photography", "Studio Strobe Shaping", "Portrait Direction"],
      directionNotes: "Wireless strobe sync stopped down to f/8.0 for razor-sharp eye micro-contrast.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.canonCycloramaPortrait,
      aspect: "portrait",
      cameraMeta: {
        camera: "Canon EOS 5D Series",
        lens: "85mm f/1.4L IS",
        settings: "f/8.0 \xB7 1/160s \xB7 Godox XPro-C"
      }
    },
    {
      id: "stl-12",
      division: "photography",
      title: "Terrace Steps \u2014 Golden Hour Portrait Study",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Outdoor architectural portrait leveraging low afternoon coastal light and geometric timber staircase shadows.",
      services: ["Location Portraiture", "Natural Light Direction", "Color Continuity"],
      directionNotes: "Exposed for rich golden skin warmth without clipping specular highlights on silk.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.terraceGoldenHour,
      aspect: "portrait",
      cameraMeta: {
        camera: "Canon EOS R5",
        lens: "50mm f/1.2L RF",
        settings: "f/2.8 \xB7 1/500s \xB7 ISO 160"
      }
    },
    {
      id: "stl-13",
      division: "photography",
      title: "Regalia Framing \u2014 Crowned Editorial Beauty",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "High-fashion portrait choreography utilizing symmetrical hand geometry, metallic accessories, and clean seamless contrast.",
      services: ["Fashion Editorial", "Hand & Pose Direction", "RAW Capture"],
      directionNotes: "Fast strobe freeze at 1/200s holding crisp ring highlights and skin sheen.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.crownedEditorialLcd,
      aspect: "portrait",
      cameraMeta: {
        camera: "Canon EOS Studio Body",
        lens: "70-200mm f/2.8L",
        settings: "f/5.6 \xB7 1/200s \xB7 ISO 400 RAW"
      }
    },
    {
      id: "stl-14",
      division: "photography",
      title: "Macro Beauty Retouch \u2014 Dodge, Burn & Speculars",
      category: "Commercial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "16-bit non-destructive beauty finishing preserving natural skin pores alongside high-gloss editorial cosmetic detail.",
      services: ["High-End Retouching", "Macro Beauty Still", "16-Bit Color Mastering"],
      directionNotes: "Frequency-free dodge-and-burn contour refinement preserving authentic skin grain.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.macroRetouchSuite,
      aspect: "portrait",
      cameraMeta: {
        camera: "Nikon Z9 / 16-Bit NEF",
        lens: "105mm f/2.8 VR Macro",
        settings: "f/11 \xB7 1/160s \xB7 ISO 64"
      }
    },
    {
      id: "stl-15",
      division: "photography",
      title: "Menswear Outerwear \u2014 Seated Timber Composition",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Relaxed architectural menswear portrait in structured leather jacket against warm bone studio cyclorama.",
      services: ["Menswear Editorial", "Tethered Art Direction", "Wardrobe Styling"],
      directionNotes: "Medium-telephoto compression at f/8 locking tactile leather grain across the frame.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.leatherTimberCapture,
      aspect: "portrait",
      cameraMeta: {
        camera: "Tethered Full-Frame Digital",
        lens: "54mm Zoom Standard",
        settings: "f/8.0 \xB7 1/125s \xB7 ISO 1000"
      }
    },
    {
      id: "stl-16",
      division: "photography",
      title: "Medium Format Campaign \u2014 High-Altitude Outerwear",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Dual-display color grading workstation reviewing 102MP medium-format winter location plates.",
      services: ["Campaign Photography", "Medium Format Capture", "Dual-Screen Color Grade"],
      directionNotes: "Fujifilm GFX100 II raw tonal latitude balanced for snow highlights and granite shadow.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.alpineGfxGrade,
      aspect: "portrait",
      cameraMeta: {
        camera: "Fujifilm GFX100 II",
        lens: "GF 55mm f/1.7",
        settings: "f/5.6 \xB7 1/400s \xB7 ISO 1600"
      }
    },
    {
      id: "stl-17",
      division: "photography",
      title: "Atelier Contact Spread \u2014 Front & Back Lookbook",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Coordinated front-and-rear garment inspection layout crafted for apparel drops and fashion brand archives.",
      services: ["Apparel Lookbook", "Contact Sheet Layout", "Editorial Color Match"],
      directionNotes: "Matched studio exposure across twin poses at ISO 100 for pristine shadow density.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.atelierSpreadPair,
      aspect: "portrait",
      cameraMeta: {
        camera: "Sony Alpha ARW",
        lens: "50mm Prime",
        settings: "f/6.3 \xB7 1/125s \xB7 ISO 100"
      }
    },
    {
      id: "stl-18",
      division: "photography",
      title: "Nocturne Gown \u2014 Slate Seamless Composition",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Full-length couture silhouette set against obsidian studio grey with sculptural chiaroscuro falloff.",
      services: ["Couture Portraiture", "Long-Lens Compression", "Tonal Grading"],
      directionNotes: "153mm telephoto compression elongating gown drapery in quiet low-key light.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.slateGownTether,
      aspect: "portrait",
      cameraMeta: {
        camera: "Tethered Digital Studio",
        lens: "153mm Telephoto Zoom",
        settings: "f/6.3 \xB7 1/160s \xB7 ISO 200"
      }
    },
    {
      id: "stl-19",
      division: "photography",
      title: "Parabolic Array \u2014 Full-Scale Commercial Stage",
      category: "Commercial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Multi-strobe parabolic beauty modifier rig with overhead boom and wind fan staged for live client tether monitoring.",
      services: ["Commercial Stage Rig", "Multi-Strobe Shaping", "Client Video Village"],
      directionNotes: "Dual silver parabolics paired with overhead strip fill for wraparound commercial polish.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.parabolicStudioArray,
      aspect: "portrait",
      cameraMeta: {
        camera: "Live Tether Workstation",
        lens: "24-70mm f/2.8",
        settings: "Multi-Strobe \xB7 Overhead Boom \xB7 Wind FX"
      }
    },
    {
      id: "stl-20",
      division: "photography",
      title: "Terracotta Backdrop \u2014 Warm Key Editorial",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Intimate studio portrait sculpted against burnt-clay paper backdrop with soft feathering and natural movement.",
      services: ["Studio Portraiture", "Colored Seamless Set", "RAW Acquisition"],
      directionNotes: "Warm feathered key placed 45 degrees off-axis to echo earthy backdrop hues.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.terracottaKeyPortrait,
      aspect: "portrait",
      cameraMeta: {
        camera: "Sony Alpha Mirrorless",
        lens: "85mm Prime",
        settings: "f/7.1 \xB7 1/100s \xB7 ISO 400 RAW"
      }
    },
    {
      id: "stl-21",
      division: "photography",
      title: "Silver Sweep \u2014 Expressive Studio Motion",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "High-energy monochrome-grey portrait frame balancing subtle motion energy with composed editorial symmetry.",
      services: ["Editorial Portrait", "Expressive Casting", "Studio Strobe"],
      directionNotes: "Balanced shutter at 1/80s letting strobe crisp the silhouette while preserving gesture.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.silverSweepMotion,
      aspect: "portrait",
      cameraMeta: {
        camera: "Canon EOS Studio Body",
        lens: "50mm f/1.4",
        settings: "f/5.0 \xB7 1/80s \xB7 RAW"
      }
    },
    {
      id: "stl-22",
      division: "photography",
      title: "Slate Chiaroscuro \u2014 Beauty Calibration Workstation",
      category: "Editorial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Post-production finishing environment calibrating close-up cool-slate beauty portraits across matched reference monitors.",
      services: ["Beauty Finishing", "Reference Monitor Grading", "Print Proofing"],
      directionNotes: "Neutral slate shadow preservation designed for luxury print and gallery display.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.slateChiaroscuroGrade,
      aspect: "portrait",
      cameraMeta: {
        camera: "Calibrated RAW Suite",
        lens: "85mm Portrait Prime",
        settings: "Adobe RGB \xB7 16-Bit Color Pipeline"
      }
    },
    {
      id: "stl-23",
      division: "photography",
      title: "Tailored Trio \u2014 Executive Campaign Portrait",
      category: "Commercial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Synchronized three-subject corporate and brand leadership portrait rendered in monochrome suiting on white infinity sweep.",
      services: ["Corporate Campaign", "Group Composition", "Uniform Studio Strobe"],
      directionNotes: "Stopped down to f/9.0 at 1/160s so all three planes stay tack-sharp across staggered depth.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.tailoredSuitingTrio,
      aspect: "portrait",
      cameraMeta: {
        camera: "Canon EOS Studio Body",
        lens: "50mm Prime",
        settings: "f/9.0 \xB7 1/160s \xB7 ISO 400 RAW"
      }
    },
    {
      id: "stl-24",
      division: "photography",
      title: "Tabletop Curve \u2014 Commercial Product Lighting Rig",
      category: "Commercial",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Dedicated tabletop advertising rig combining overhead diffusion, rim strobe, and live laptop tethering for QSR & beverage campaigns.",
      services: ["Product Still Life", "Tabletop Lighting", "Live Client Tether"],
      directionNotes: "Overhead softbox paired with edge rim strobe separating matte cup branding from white curve.",
      imageUrl: VOSCOMO_ASSETS.stillGallery.tabletopBeverageRig,
      aspect: "portrait",
      cameraMeta: {
        camera: "Tethered Commercial Rig",
        lens: "90mm Macro",
        settings: "Godox Edge Strobe \xB7 Overhead Softbox"
      }
    },
    {
      id: "stl-01",
      division: "photography",
      title: "Travertine Light Axis",
      category: "Luxury Property",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Medium-format architectural study tracing diagonal afternoon sunbeams across raw travertine walls and oiled oak joinery.",
      services: ["Architectural Photography", "Natural Light Planning", "Color Print Mastering"],
      directionNotes: "Zero artificial fill; composed strictly around structural shadow diagonals.",
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      aspect: "landscape",
      cameraMeta: {
        camera: "Medium Format Digital",
        lens: "32mm f/4 Tilt-Shift",
        settings: "f/8 \xB7 1/125s \xB7 ISO 64"
      }
    },
    {
      id: "stl-02",
      division: "photography",
      title: "Monolith Overcoat \u2014 Study I",
      category: "Editorial",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Full-length editorial portrait examining wool weight, architectural tailoring, and raw concrete spatial tension.",
      services: ["Editorial Photography", "Styling Direction", "Retouching"],
      directionNotes: "Hard lateral key light creating sculpted shadow relief behind silhouette.",
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      aspect: "portrait",
      cameraMeta: {
        camera: "Full-Frame Mirrorless",
        lens: "50mm f/1.2 Prime",
        settings: "f/2.8 \xB7 1/320s \xB7 ISO 100"
      }
    },
    {
      id: "stl-03",
      division: "photography",
      title: "Marble Chiaroscuro \u2014 Form Study",
      category: "Editorial",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Gallery reference study capturing classical drapery folds and marble translucency against an obsidian void.",
      services: ["Fine Art Still", "Studio Lighting", "Tonal Calibration"],
      directionNotes: "Single top-left museum spot calibrated to preserve micro-highlight texture.",
      imageUrl: VOSCOMO_ASSETS.statueReference,
      aspect: "portrait",
      cameraMeta: {
        camera: "Medium Format Digital",
        lens: "80mm f/1.9",
        settings: "f/5.6 \xB7 1/160s \xB7 ISO 100"
      }
    },
    {
      id: "stl-04",
      division: "photography",
      title: "Cliffside Residence \u2014 Dusk Horizon",
      category: "Hospitality & Estates",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Twilight estate study balancing warm interior tungsten radiance with deep coastal blue-hour reflections.",
      services: ["Estate Photography", "Twilight Production", "Architectural Stills"],
      directionNotes: "Captured within the 14-minute ambient equilibrium window post-sunset.",
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      aspect: "landscape",
      cameraMeta: {
        camera: "Full-Frame Cinema Still",
        lens: "24mm f/1.4",
        settings: "f/4 \xB7 1/30s \xB7 ISO 400"
      }
    },
    {
      id: "stl-05",
      division: "photography",
      title: "Basalt & Cotton \u2014 Tactile Print System",
      category: "Commercial",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Commercial still-life production highlighting blind debossing, linen bookbinding, and burnt-orange edge foil on raw stone.",
      services: ["Commercial Product Still", "Set Styling", "Macro Lighting"],
      directionNotes: "Overhead raking studio strobe to reveal cotton grain and stone texture.",
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      aspect: "landscape",
      cameraMeta: {
        camera: "Medium Format Digital",
        lens: "90mm Macro",
        settings: "f/11 \xB7 1/200s \xB7 ISO 50"
      }
    },
    {
      id: "stl-06",
      division: "photography",
      title: "Director Desk \u2014 Contact Sheet Archive",
      category: "Commercial",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Documentary still inside the pre-production studio capturing silver-gelatin contact prints, stone swatches, and drafting sheets.",
      services: ["Brand Documentary", "Studio Still"],
      directionNotes: "Warm tungsten practical light blended with cool ambient window fill.",
      imageUrl: VOSCOMO_ASSETS.directionMoodboard,
      aspect: "landscape",
      cameraMeta: {
        camera: "35mm Digital",
        lens: "35mm f/1.4",
        settings: "f/2.2 \xB7 1/100s \xB7 ISO 320"
      }
    }
  ],
  digitalDesign: [
    {
      id: "des-05",
      division: "digitalDesign",
      title: "VOSCOMO Visual Culture \u2014 Design in Motion",
      category: "Visual Identity",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Flagship monochrome campaign poster pairing high-contrast sculptural outerwear portraiture with vertical outline wordmark layering and surgical cobalt rule lines.",
      services: ["Visual Identity", "Poster Art Direction", "Editorial Typography"],
      directionNotes: "Contrast-anchored typography uniting classic high-waist serif headers with ghosted architectural vertical display forms.",
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoDesignInMotion,
      aspect: "portrait",
      caseStudy: {
        problem: "Flagship brand posters often drift into generic lifestyle templates that lack typographic authority.",
        approach: "Engineered an architectural monochrome composition anchored by ghosted VOSCOMO vertical display lettering and razor-thin cobalt callouts.",
        result: "Signature visual culture poster deployed across digital flagship unveilings and campaign previews."
      }
    },
    {
      id: "des-06",
      division: "digitalDesign",
      title: "VOSCOMO 2026 \u2014 Turning Ideas Into Visual Experiences",
      category: "Digital Advertising",
      year: "2026",
      isConcept: false,
      published: true,
      description: "High-impact crimson editorial campaign plate combining oversized condensed display type with layered foreground portraiture and Swiss directional metadata.",
      services: ["Digital Advertising", "Campaign Key Visual", "Layered Typography"],
      directionNotes: "Depth-interlocking foreground blazer silhouette seated cleanly across monumental condensed typography.",
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoPortfolioCrimson,
      aspect: "portrait",
      caseStudy: {
        problem: "Digital campaign ads frequently sacrifice editorial poise when competing for scroll attention.",
        approach: "Balanced saturated crimson tailoring against stark white monumental type and disciplined cobalt structural indicators.",
        result: "Scroll-stopping key visual framework built for brand launches and digital campaign placements."
      }
    },
    {
      id: "des-07",
      division: "digitalDesign",
      title: "Shoot Studio VOSCOMO \u2014 Geometric Split System",
      category: "Brand Applications",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Precision geometric split-frame campaign plate marrying crisp monochrome beauty macro capture with negative-space editorial typography.",
      services: ["Brand Applications", "Geometric Layout", "Studio Collateral"],
      directionNotes: "45-degree chamfered crop creating crisp visual tension between skin texture and clean off-white typographic space.",
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoShootStudio,
      aspect: "portrait",
      caseStudy: {
        problem: "Studio divisions need modular visual lockups that harmonize photography and graphic branding simultaneously.",
        approach: "Constructed a diagonal diamond aperture framing high-detail studio portraiture beside balanced serif-and-sans branding.",
        result: "Cohesive cross-division asset ready for studio signage, lookbooks, and digital banners."
      }
    },
    {
      id: "des-08",
      division: "digitalDesign",
      title: "VOSCOMO Digital Design \u2014 Web & Graphic Portfolio Plate",
      category: "Brand Applications",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Architectural creative director portrait poster celebrating multidisciplinary web engineering, graphic direction, and tactile brand building.",
      services: ["Brand Applications", "Web & Graphic Identity", "Creative Direction"],
      directionNotes: "Warm umber studio key lighting paired with clean condensed headline stacking and horizontal spec rules.",
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoPortfolioStudio,
      aspect: "portrait",
      caseStudy: {
        problem: "Multidisciplinary design studios require unified flagship collateral bridging code, brand strategy, and graphic craft.",
        approach: "Paired bespoke environmental portrait lighting with crisp cobalt micro-accents and tabular tagline hierarchy.",
        result: "Authoritative showcase plate representing VOSCOMO Digital Design across client decks and web previews."
      }
    },
    {
      id: "des-09",
      division: "digitalDesign",
      title: "Dexriod \u2014 Multi-Display Brand & UI/UX Ecosystem",
      category: "UI/UX Concepts",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Comprehensive identity, Aeonik typographic specimen, color palette tokens, and multi-device digital rollout spanning desktop, tablet, and OOH.",
      services: ["UI/UX Architecture", "Design System Tokens", "Multi-Device Rollout"],
      directionNotes: "Tested simultaneously across ultrawide studio monitor, laptop workstation, and tablet environmental mockups.",
      imageUrl: VOSCOMO_ASSETS.designGallery.dexriodIdentitySystem,
      aspect: "portrait",
      caseStudy: {
        problem: "Emerging technology brands often deploy fragmented screens without unified typography or chromatic discipline.",
        approach: "Built a tokenized identity grid unifying Aeonik typography, coral/ebony surface contrast, and OOH campaign mockups.",
        result: "Production-ready brand operating system validated across every screen class."
      }
    },
    {
      id: "des-10",
      division: "digitalDesign",
      title: "Designers Manifesto \u2014 Optical Motion Poster (Figma)",
      category: "Graphic Design",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Monochrome architectural typography poster exploring vertical glass-flute refraction and tight Swiss uppercase rhythm built inside Figma.",
      services: ["Graphic Design", "Typographic Poster", "Optical Shader Study"],
      directionNotes: "Left-aligned stacked grotesque display type dissolving into directional vertical blur columns.",
      imageUrl: VOSCOMO_ASSETS.designGallery.figmaTypographicPoster,
      aspect: "portrait",
      caseStudy: {
        problem: "Minimal text posters risk feeling static without dimensional materiality.",
        approach: "Introduced graduated vertical optical ribbing alongside austere uppercase spacing to imply kinetic stillness.",
        result: "Distinctive typographic statement piece suited for studio print editions and digital installations."
      }
    },
    {
      id: "des-11",
      division: "digitalDesign",
      title: "The Art of Typography \u2014 Swiss Lecture Editorial",
      category: "Editorial Layouts",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Editorial poster architecture inspired by Max Miedinger and Swiss International Style grid discipline over tactile folded paper geometry.",
      services: ["Editorial Layouts", "Grid Systems", "Exhibition Posters"],
      directionNotes: "Rotated modular 6-column baseline grid honoring historic Neo-Grotesque typographic proportions.",
      imageUrl: VOSCOMO_ASSETS.designGallery.swissTypographyLecture,
      aspect: "portrait",
      caseStudy: {
        problem: "Cultural lecture series require typographic authority that feels historical yet freshly composed.",
        approach: "Built an angled modular cyan-guide grid uniting bold condensed blocks with crisp micro-annotations.",
        result: "Print-ready 300ppi editorial poster system honoring modernist Swiss design principles."
      }
    },
    {
      id: "des-12",
      division: "digitalDesign",
      title: "ICONACLUB \u2014 Automotive Editorial Cover Art",
      category: "Digital Advertising",
      year: "2026",
      isConcept: false,
      published: true,
      description: 'Print-resolution 8.5\xD711" magazine cover creative merging automotive heritage photography, custom crests, and punchy multi-weight headline hierarchy.',
      services: ["Editorial Cover Art", "Digital Advertising", "Print Mastering"],
      directionNotes: "300ppi layered Photoshop build balancing cobalt header bars, monochrome cutout depth, and distressed corner badges.",
      imageUrl: VOSCOMO_ASSETS.designGallery.iconaclubEditorialPoster,
      aspect: "portrait",
      caseStudy: {
        problem: "Culture-driven automotive fashion campaigns need editorial grit without sacrificing legibility.",
        approach: "Structured layered masking, custom emblem vectors, and crisp spec callouts in an archival magazine format.",
        result: "High-impact print and social cover suite built for automotive & apparel culture drops."
      }
    },
    {
      id: "des-13",
      division: "digitalDesign",
      title: "Double V \u2014 Bespoke Serif & Script Monogram Study",
      category: "Visual Identity",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Vector typography and luxury fashion monogram exploration pairing tall Bodoni display proportions with fluid calligraphic flourishes in Illustrator.",
      services: ["Custom Lettering", "Monogram Architecture", "Luxury Type Pairing"],
      directionNotes: "High-contrast hairlines refined via Pathfinder curve tension across positive and negative artboards.",
      imageUrl: VOSCOMO_ASSETS.designGallery.doubleVCalligraphy,
      aspect: "portrait",
      caseStudy: {
        problem: "Bespoke luxury labels require distinctive monograms that hold presence at both woven-label and billboard scales.",
        approach: "Audited calligraphic stroke weight against condensed Didone small-caps across inverted black-and-white artboards.",
        result: "Scalable custom monogram direction tailored for fashion houses and private brands."
      }
    },
    {
      id: "des-14",
      division: "digitalDesign",
      title: "Acid Halftone & Textile \u2014 Experimental Poster Graphics",
      category: "Graphic Design",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Mixed-media graphic art direction fusing distressed screenprint halftones, double-exposure hoodie graphics, and brutalist display marks.",
      services: ["Graphic Design", "Apparel Graphics", "Texture Compositing"],
      directionNotes: "Multi-layer tonal masking blending photographic depth directly into apparel print graphics and background grit.",
      imageUrl: VOSCOMO_ASSETS.designGallery.graphicPosterHalftone,
      aspect: "portrait",
      caseStudy: {
        problem: "Merchandise and music campaign artwork often looks flat without analog halftone surface weight.",
        approach: "Built multi-pass color threshold textures and integrated graphic overlays directly in high-bit-depth Photoshop.",
        result: "Raw, tactile key visual primed for limited-edition capsule drops and digital promos."
      }
    },
    {
      id: "des-15",
      division: "digitalDesign",
      title: "Brutalist Block \u2014 Custom Geometric Wordmark Construction",
      category: "Visual Identity",
      year: "2026",
      isConcept: false,
      published: true,
      description: "Bespoke modular logotype engineered on an orthogonal snap grid with interlocking negative-space ligatures.",
      services: ["Logotype Design", "Geometric Grid Construction", "Vector Mastering"],
      directionNotes: "Tight geometric kerning rhythm locking blocky glyph counters into a unified sculptural silhouette.",
      imageUrl: VOSCOMO_ASSETS.designGallery.geometricWordmarkGrid,
      aspect: "portrait",
      caseStudy: {
        problem: "Standard system fonts cannot deliver unmistakable silhouette recognition for avant-garde creative labels.",
        approach: "Constructed custom polygonal letterforms anchored on strict baseline and cap-height alignment guides.",
        result: "Unmistakable custom wordmark adaptable to motion graphics, embroidery, and signage."
      }
    },
    {
      id: "des-01",
      division: "digitalDesign",
      title: "Structura \u2014 Architectural Brand System",
      category: "Visual Identity",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Complete visual identity, monograph layout, and stationery system engineered for an architectural design practice.",
      services: ["Visual Identity", "Print Monograph", "Swiss Grid Typography", "Brand Guidelines"],
      directionNotes: "Strict modular grid anchored by matte obsidian surfaces, raw cotton stock, and surgical burnt-orange edge accents.",
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      aspect: "landscape",
      caseStudy: {
        problem: "High-value architectural studios often suffer from fragmented visual collateral that weakens perceived rigor during private tenders.",
        approach: "Established a unified typographic grid, tactile blind-debossed monograph format, and disciplined monochrome-plus-amber color system.",
        result: "Cohesive brand toolkit scalable across print proposals, site signage, and digital presentations."
      }
    },
    {
      id: "des-02",
      division: "digitalDesign",
      title: "Obsidian Flagship \u2014 Interactive Experience",
      category: "UI/UX Concepts",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Digital flagship architecture combining WebGL depth, horizontal division choreography, and zero-clutter editorial typography.",
      services: ["UI/UX Architecture", "Motion System", "Interactive Prototyping"],
      directionNotes: "Every motion curve serves spatial orientation rather than decorative distraction.",
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      aspect: "landscape",
      caseStudy: {
        problem: "Conventional agency websites rely on generic card grids that commoditize bespoke creative work.",
        approach: "Designed an atmospheric gallery opening paired with directional horizontal division transitions and clear conversion pathways.",
        result: "Memorable digital identity structured for long-term portfolio growth."
      }
    },
    {
      id: "des-03",
      division: "digitalDesign",
      title: "Edition 01 \u2014 Editorial Campaign Key Visuals",
      category: "Digital Advertising",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Digital campaign art direction and modular advertising layouts crafted for luxury hospitality and product launches.",
      services: ["Digital Advertising", "Editorial Layouts", "Art Direction"],
      directionNotes: "Oversized expressive display typography balanced against generous architectural negative space.",
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      aspect: "landscape",
      caseStudy: {
        problem: "Luxury campaigns frequently lose distinction when compressed into crowded social and display formats.",
        approach: "Created a high-contrast typographic template system that preserves breathing room across vertical and widescreen placements.",
        result: "Consistent campaign recognizability across digital touchpoints."
      }
    },
    {
      id: "des-04",
      division: "digitalDesign",
      title: "Atelier Monograph \u2014 Lookbook Grid System",
      category: "Editorial Layouts",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Editorial publication grid and digital lookbook framework built for emerging luxury fashion and design houses.",
      services: ["Editorial Layout", "Graphic Design", "Brand Applications"],
      directionNotes: "Asymmetric dual-column spreads pairing full-bleed plates with quiet tabular technical annotations.",
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      aspect: "portrait",
      caseStudy: {
        problem: "Editorial collections require presentation frameworks that elevate garment form without noisy e-commerce clutter.",
        approach: "Developed an architectural lookbook specification uniting Swiss typography with gallery-paced image sequencing.",
        result: "Ready-to-deploy visual system built to expand as collections launch."
      }
    }
  ],
  creativeDirection: [
    {
      id: "dir-01",
      division: "creativeDirection",
      title: "Monolith & Chiaroscuro \u2014 Brand World Bible",
      category: "Concept & Art Direction",
      year: "2026",
      isConcept: true,
      published: true,
      description: "End-to-end creative direction translating classical sculptural geometry into lighting, materiality, motion, and digital architecture.",
      services: ["Concept Development", "Moodboarding", "Lighting Bible", "Production Coordination"],
      directionNotes: "Unifies physical set materials (travertine, brushed bronze, wool) with digital color discipline (#0B0B0B, #EAEAEA, #FF4D00).",
      imageUrl: VOSCOMO_ASSETS.directionMoodboard
    },
    {
      id: "dir-02",
      division: "creativeDirection",
      title: "Coastal Estate Launch \u2014 Production Blueprint",
      category: "Production Planning",
      year: "2026",
      isConcept: true,
      published: true,
      description: "Coordinated motion, architectural still photography, and digital identity direction for a flagship property unveiling.",
      services: ["Visual Planning", "Shot Choreography", "Cross-Medium Consistency"],
      directionNotes: "Single sun-path schedule aligning cinema dolly takes and medium-format stills so every deliverable shares identical light temperature.",
      imageUrl: VOSCOMO_ASSETS.heroCinema
    }
  ]
};

// src/data/journal.ts
var initialJournalEntries = [
  {
    id: "jrn-01",
    slug: "why-the-statue-turns-before-the-logo-appears",
    title: "Why the Statue Turns Before the Wordmark Appears",
    category: "Creative Insights",
    date: "December 2026",
    readTime: "3 min read",
    isSample: true,
    published: true,
    excerpt: "Notes on bridging classical sculptural restraint with contemporary cinema, and why patience in light reveal matters more than speed.",
    body: [
      "A creative studio should announce its point of view before it lists its services. Opening in complete darkness allows light to act as an editorial instrument rather than ambient wallpaper.",
      "Classical Greek sculpture endures because every fold and proportion was resolved around three-dimensional form. Rotating the sculpture 180 degrees reveals both the composed front profile and the structural discipline behind it.",
      "Only when that classical weight settles into silhouette does the modern VOSCOMO geometry emerge\u2014signaling an identity rooted in craft rather than fleeting visual trends."
    ],
    imageUrl: VOSCOMO_ASSETS.statueReference
  },
  {
    id: "jrn-02",
    slug: "photographing-travertine-at-solar-equilibrium",
    title: "Photographing Travertine & Concrete at Solar Equilibrium",
    category: "Photography Stories",
    date: "December 2026",
    readTime: "4 min read",
    isSample: true,
    published: true,
    excerpt: "How architectural photography moves beyond documentation when exposure is timed to structural shadow lines.",
    body: [
      "Luxury architecture is defined as much by its shadows as by its materials. When photographing raw travertine or board-formed concrete, flat midday light erases the texture clients invest months perfecting.",
      "Our architectural workflow begins with sun-path study rather than equipment lists\u2014waiting for raking diagonal light that carves depth across stone relief and warms interior oak joinery naturally."
    ],
    imageUrl: VOSCOMO_ASSETS.stillArchitecture
  },
  {
    id: "jrn-03",
    slug: "designing-with-restraint-swiss-grids-and-purposeful-orange",
    title: "Designing With Restraint: Obsidian, Architectural Grey & Purposeful Orange",
    category: "Design Principles",
    date: "December 2026",
    readTime: "3 min read",
    isSample: true,
    published: true,
    excerpt: "Establishing a color and typographic discipline where accent color appears only at moments of intentional action.",
    body: [
      "Color loses authority when applied everywhere. Within the VOSCOMO visual system, #0B0B0B Obsidian and #EAEAEA Architectural Grey carry structural calm across cinema, still, and print surfaces.",
      "Burnt Orange (#FF4D00) is reserved strictly for moments of orientation and conversion\u2014guiding attention cleanly without visual noise."
    ],
    imageUrl: VOSCOMO_ASSETS.designMonograph
  },
  {
    id: "jrn-04",
    slug: "voscomo-fashion-architectural-notes-on-future-form",
    title: "VOSCOMO Fashion: Architectural Notes on Future Form",
    category: "Fashion Development",
    date: "December 2026",
    readTime: "3 min read",
    isSample: true,
    published: true,
    excerpt: "Preparing a disciplined editorial foundation for VOSCOMO\u2019s upcoming clothing venture before a single garment enters production.",
    body: [
      "VOSCOMO Fashion is intentionally positioned as an upcoming venture. Rather than rushing into generic merchandise, we are building the visual grammar, collection numbering (VOSCOMO 01, VOSCOMO 02, VOSCOMO Archive), and campaign aesthetics first.",
      "When physical garments are ready, they will enter a house already defined by proportion, fabric weight, and photographic rigor."
    ],
    imageUrl: VOSCOMO_ASSETS.fashionEditorial
  }
];

// src/lib/validation.ts
var VALID_SERVICES = /* @__PURE__ */ new Set([
  "videography",
  "photography",
  "digital-design",
  "creative-direction",
  "general"
]);
var VALID_METHODS = /* @__PURE__ */ new Set([
  "email",
  "whatsapp",
  "either"
]);
function sanitizePlainText(input, maxLength = 2e3) {
  if (typeof input !== "string") return "";
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}
function isValidEmailAddress(email) {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
function validateInquiryInput(raw) {
  const errors = {};
  if (!raw || typeof raw !== "object") {
    return { valid: false, errors: { form: "Invalid inquiry payload." } };
  }
  const record = raw;
  if (typeof record.companyWebsite === "string" && record.companyWebsite.trim().length > 0) {
    return { valid: false, errors: { form: "Submission rejected." } };
  }
  const name = sanitizePlainText(record.name, 120);
  const email = sanitizePlainText(record.email, 254).toLowerCase();
  const description = sanitizePlainText(record.description, 2500);
  const budget = sanitizePlainText(record.budget, 80);
  const timeline = sanitizePlainText(record.timeline, 100);
  const location = sanitizePlainText(record.location, 120);
  const preferredService = typeof record.preferredService === "string" && VALID_SERVICES.has(record.preferredService) ? record.preferredService : "general";
  const preferredMethod = typeof record.preferredMethod === "string" && VALID_METHODS.has(record.preferredMethod) ? record.preferredMethod : "either";
  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }
  if (!isValidEmailAddress(email)) {
    errors.email = "Please provide a valid email address.";
  }
  if (description.length < 15) {
    errors.description = "Please share a brief overview of your project (at least 15 characters).";
  }
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      email,
      preferredService,
      description,
      budget: budget || void 0,
      timeline: timeline || void 0,
      location: location || void 0,
      preferredMethod
    }
  };
}
var VALID_DIVISIONS = /* @__PURE__ */ new Set([
  "videography",
  "photography",
  "digitalDesign",
  "creativeDirection"
]);
function isSafeMediaUrl(url) {
  if (!url) return true;
  const trimmed = url.trim();
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("\\") && !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
function validatePortfolioInput(raw) {
  const errors = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, errors: { form: "Invalid project payload." } };
  }
  const r = raw;
  const title = sanitizePlainText(r.title, 140);
  const category = sanitizePlainText(r.category, 80);
  const description = sanitizePlainText(r.description, 1500);
  const directionNotes = sanitizePlainText(r.directionNotes, 1e3);
  const imageUrl = typeof r.imageUrl === "string" ? r.imageUrl.trim().slice(0, 500) : "";
  const videoUrl = typeof r.videoUrl === "string" ? r.videoUrl.trim().slice(0, 500) : "";
  if (title.length < 2) errors.title = "Project title is required.";
  if (typeof r.division !== "string" || !VALID_DIVISIONS.has(r.division)) {
    errors.division = "Select a valid VOSCOMO division.";
  }
  if (category.length < 2) errors.category = "Category is required.";
  if (description.length < 10) errors.description = "Description must be at least 10 characters.";
  if (!isSafeMediaUrl(imageUrl)) errors.imageUrl = "Image URL must use https:// or a safe local / path.";
  if (!isSafeMediaUrl(videoUrl)) errors.videoUrl = "Video URL must use https:// or a safe local / path.";
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      division: r.division,
      category,
      description,
      directionNotes: directionNotes || "Studio visual direction study.",
      imageUrl: imageUrl || void 0,
      videoUrl: videoUrl || void 0,
      isConcept: typeof r.isConcept === "boolean" ? r.isConcept : true,
      published: typeof r.published === "boolean" ? r.published : true
    }
  };
}

// src/lib/security.ts
var SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
var SAFE_HOST_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;
var LOOPBACK_HOST_PATTERN = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;
function isValidRecordId(id) {
  return typeof id === "string" && SAFE_ID_PATTERN.test(id);
}
function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function escapeXml(input) {
  return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function sanitizeHostHeader(rawHost, fallbackHost) {
  const candidate = (rawHost ?? "").trim();
  if (candidate && SAFE_HOST_PATTERN.test(candidate)) {
    return candidate;
  }
  return fallbackHost;
}
function isLoopbackHost(host) {
  return LOOPBACK_HOST_PATTERN.test(host.trim());
}
function resolveSafeBaseUrl(options) {
  const envUrl = options.appUrlEnv?.trim();
  if (envUrl && envUrl !== "MY_APP_URL") {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:" && isLoopbackHost(parsed.host)) {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
    }
  }
  const safeHost = sanitizeHostHeader(options.hostHeader, `localhost:${options.fallbackPort}`);
  const protocol = isLoopbackHost(safeHost) ? options.protocol === "https" ? "https" : "http" : "https";
  return `${protocol}://${safeHost}`;
}
function buildTrustedOrigins(options) {
  const origins = /* @__PURE__ */ new Set();
  const addOrigin = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "*") return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || !options.isProd && parsed.protocol === "http:" && isLoopbackHost(parsed.host)) {
        origins.add(parsed.origin.toLowerCase());
      }
    } catch {
    }
  };
  if (options.appUrlEnv && options.appUrlEnv !== "MY_APP_URL") {
    addOrigin(options.appUrlEnv);
  }
  if (options.corsAllowedOriginsEnv) {
    for (const part of options.corsAllowedOriginsEnv.split(",")) {
      addOrigin(part);
    }
  }
  if (options.requestHost && SAFE_HOST_PATTERN.test(options.requestHost.trim())) {
    const host = options.requestHost.trim();
    if (isLoopbackHost(host)) {
      if (!options.isProd) {
        origins.add(`http://${host.toLowerCase()}`);
        origins.add(`https://${host.toLowerCase()}`);
      } else if (options.requestProtocol === "https") {
        origins.add(`https://${host.toLowerCase()}`);
      }
    } else {
      origins.add(`https://${host.toLowerCase()}`);
    }
  }
  if (!options.isProd) {
    origins.add(`http://localhost:${options.port}`);
    origins.add(`http://127.0.0.1:${options.port}`);
  }
  return origins;
}
function isTrustedOrigin(originHeader, trustedOrigins) {
  if (!originHeader) return false;
  try {
    const parsed = new URL(originHeader.trim());
    return trustedOrigins.has(parsed.origin.toLowerCase());
  } catch {
    return false;
  }
}
function createRateLimiter(options) {
  const maxEntries = options.maxEntries ?? 5e3;
  const buckets = /* @__PURE__ */ new Map();
  const prune = (now) => {
    for (const [key, entry] of buckets) {
      if (entry.resetAt <= now) {
        buckets.delete(key);
      }
    }
    if (buckets.size >= maxEntries) {
      const overflow = buckets.size - maxEntries + 1;
      let removed = 0;
      for (const key of buckets.keys()) {
        buckets.delete(key);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  };
  return function check(rawKey, now = Date.now()) {
    const key = (rawKey || "unknown").slice(0, 128);
    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      if (buckets.size >= maxEntries) {
        prune(now);
      }
      entry = { count: 1, resetAt: now + options.windowMs };
      buckets.set(key, entry);
      return {
        allowed: true,
        limit: options.maxRequests,
        remaining: Math.max(0, options.maxRequests - 1),
        resetAtMs: entry.resetAt,
        retryAfterSec: Math.max(1, Math.ceil(options.windowMs / 1e3))
      };
    }
    if (entry.count >= options.maxRequests) {
      return {
        allowed: false,
        limit: options.maxRequests,
        remaining: 0,
        resetAtMs: entry.resetAt,
        retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1e3))
      };
    }
    entry.count += 1;
    return {
      allowed: true,
      limit: options.maxRequests,
      remaining: Math.max(0, options.maxRequests - entry.count),
      resetAtMs: entry.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1e3))
    };
  };
}
function buildCspHeader(options) {
  const scriptSrc = options.isProd ? "script-src 'self' https://www.googletagmanager.com" : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com";
  const connectSrc = options.isProd ? "connect-src 'self' https://api.web3forms.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://fonts.googleapis.com https://fonts.gstatic.com https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://*.firebasestorage.app https://firebasestorage.googleapis.com https://*.cloudfunctions.net" : "connect-src 'self' ws: wss: https://api.web3forms.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://fonts.googleapis.com https://fonts.gstatic.com https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://*.firebasestorage.app https://firebasestorage.googleapis.com https://*.cloudfunctions.net";
  const frameAncestors = options.allowPreviewIframe ? "frame-ancestors 'self' https://aistudio.google.com https://*.google.com" : "frame-ancestors 'none'";
  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    connectSrc,
    "frame-src 'self' https://*.firebaseapp.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    frameAncestors
  ];
  if (options.isProd) {
    directives.push("upgrade-insecure-requests");
  }
  return directives.join("; ");
}

// server.ts
dotenv.config();
var PORT = Number(process.env.PORT || 3e3);
var IS_PROD = process.env.NODE_ENV === "production";
var ALLOW_PREVIEW_IFRAME = !IS_PROD && process.env.DISABLE_HMR === "true" && process.env.ALLOW_PREVIEW_IFRAME !== "false";
var DATA_DIR = path.resolve(process.cwd(), ".voscomo-data");
var STORE_PATH = path.join(DATA_DIR, "store.json");
var EXPORT_ZIP_PATH = path.resolve(process.cwd(), ".export", "voscomo-project.zip");
function getConfiguredLegacyAdminPasscode() {
  const value = process.env.VOSCOMO_ADMIN_PASSCODE?.trim() ?? "";
  return value.length >= 8 ? value : null;
}
var SESSION_SIGNING_KEY = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16 ? process.env.SESSION_SECRET : crypto.randomBytes(32).toString("hex");
var CATALOG_VERSION = 6;
var RETIRED_SEED_IDS = {
  photography: /* @__PURE__ */ new Set(["stl-25", "stl-26", "stl-27", "stl-28", "stl-29", "stl-30", "stl-31"])
};
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function loadStore() {
  ensureDataDir();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      if (parsed.projects && parsed.journal) {
        const store = {
          catalogVersion: parsed.catalogVersion,
          projects: parsed.projects,
          journal: parsed.journal,
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : []
        };
        if (store.catalogVersion !== CATALOG_VERSION) {
          for (const div of Object.keys(portfolioData)) {
            const retired = RETIRED_SEED_IDS[div];
            const existing = (Array.isArray(store.projects[div]) ? store.projects[div] : []).filter(
              (item) => !retired?.has(item.id)
            );
            const seedById = new Map(portfolioData[div].map((p) => [p.id, p]));
            const refreshedExisting = existing.map((item) => {
              const seed = seedById.get(item.id);
              return seed ? { ...seed, published: item.published } : item;
            });
            const existingIds = new Set(existing.map((p) => p.id));
            const newSeeds = portfolioData[div].filter((p) => !existingIds.has(p.id));
            store.projects[div] = [...newSeeds, ...refreshedExisting];
          }
          store.catalogVersion = CATALOG_VERSION;
          saveStore(store);
        }
        return store;
      }
    } catch {
    }
  }
  const initial = {
    catalogVersion: CATALOG_VERSION,
    projects: structuredClone(portfolioData),
    journal: structuredClone(initialJournalEntries),
    inquiries: []
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
  return initial;
}
function saveStore(store) {
  ensureDataDir();
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), "utf8");
  fs.renameSync(tempPath, STORE_PATH);
}
function verifyEnvPasscode(candidate, configured) {
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}
function signSessionToken(role) {
  const payload = {
    role,
    iat: Date.now(),
    exp: Date.now() + 1e3 * 60 * 60 * 8,
    // 8 hours
    nonce: crypto.randomBytes(8).toString("hex")
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SIGNING_KEY).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifySessionToken(token) {
  if (!token || token.length > 1024) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto.createHmac("sha256", SESSION_SIGNING_KEY).update(encoded).digest("base64url");
  const sigA = Buffer.from(providedSig);
  const sigB = Buffer.from(expectedSig);
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return payload.role === "admin" && typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}
function requireAdminAuth(req, res, next) {
  if (!getConfiguredLegacyAdminPasscode()) {
    res.status(403).json({ error: "Legacy API admin endpoints are disabled." });
    return;
  }
  const header = req.header("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match || !verifySessionToken(match[1])) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  next();
}
var apiLimiter = createRateLimiter({ windowMs: 6e4, maxRequests: 120, maxEntries: 5e3 });
var inquiryLimiter = createRateLimiter({ windowMs: 6e4, maxRequests: 10, maxEntries: 2e3 });
var authLimiter = createRateLimiter({ windowMs: 15 * 6e4, maxRequests: 5, maxEntries: 2e3 });
var adminMutationLimiter = createRateLimiter({
  windowMs: 6e4,
  maxRequests: 30,
  maxEntries: 1e3
});
var downloadLimiter = createRateLimiter({
  windowMs: 6e4,
  maxRequests: 10,
  maxEntries: 1e3
});
function createRateLimitMiddleware(limiter, message) {
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const result = limiter(key);
    res.setHeader("X-RateLimit-Limit", String(result.limit));
    res.setHeader("X-RateLimit-Remaining", String(result.remaining));
    if (!result.allowed) {
      res.setHeader("Retry-After", String(result.retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }
    next();
  };
}
var enforceApiRateLimit = createRateLimitMiddleware(
  apiLimiter,
  "Too many API requests. Please wait a moment before trying again."
);
var enforceInquiryRateLimit = createRateLimitMiddleware(
  inquiryLimiter,
  "Too many inquiry submissions. Please wait a moment before trying again."
);
var enforceAuthRateLimit = createRateLimitMiddleware(
  authLimiter,
  "Too many authentication attempts. Please wait before trying again."
);
var enforceAdminMutationRateLimit = createRateLimitMiddleware(
  adminMutationLimiter,
  "Too many admin update requests. Please slow down."
);
var enforceDownloadRateLimit = createRateLimitMiddleware(
  downloadLimiter,
  "Too many download requests. Please wait a moment before trying again."
);
async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  const resolvePublicBaseUrl = (req) => resolveSafeBaseUrl({
    appUrlEnv: process.env.APP_URL,
    hostHeader: req.get("host"),
    protocol: req.protocol,
    fallbackPort: PORT
  });
  app.use((req, res, next) => {
    if (IS_PROD) {
      const forwardedProto = req.header("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
      const safeHost = sanitizeHostHeader(req.get("host"), "");
      if (forwardedProto === "http" && safeHost && !isLoopbackHost(safeHost)) {
        const safePath = req.originalUrl.startsWith("/") && !req.originalUrl.startsWith("//") ? req.originalUrl : "/";
        res.redirect(301, `https://${safeHost}${safePath}`);
        return;
      }
    }
    next();
  });
  app.use((_req, res, next) => {
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    if (!ALLOW_PREVIEW_IFRAME) {
      res.setHeader("X-Frame-Options", "DENY");
    }
    res.setHeader(
      "Content-Security-Policy",
      buildCspHeader({ isProd: IS_PROD, allowPreviewIframe: ALLOW_PREVIEW_IFRAME })
    );
    next();
  });
  app.use("/api", enforceApiRateLimit, (req, res, next) => {
    const originHeader = req.header("origin");
    if (originHeader) {
      const trustedOrigins = buildTrustedOrigins({
        appUrlEnv: process.env.APP_URL,
        corsAllowedOriginsEnv: process.env.CORS_ALLOWED_ORIGINS,
        requestHost: req.get("host"),
        requestProtocol: req.protocol,
        isProd: IS_PROD,
        port: PORT
      });
      res.setHeader("Vary", "Origin");
      if (!isTrustedOrigin(originHeader, trustedOrigins)) {
        res.status(403).json({ error: "Cross-origin request denied." });
        return;
      }
      const normalizedOrigin = new URL(originHeader.trim()).origin;
      res.setHeader("Access-Control-Allow-Origin", normalizedOrigin);
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Max-Age", "600");
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
    } else if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));
  app.use((err, _req, res, next) => {
    const hasBadRequestStatus = err instanceof SyntaxError && "status" in err && err.status === 400;
    if (hasBadRequestStatus) {
      res.status(400).json({ error: "Invalid JSON payload." });
      return;
    }
    next(err);
  });
  app.get("/robots.txt", (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type("text/plain").send(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /api/",
        `Sitemap: ${baseUrl}/sitemap.xml`
      ].join("\n")
    );
  });
  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const routes = [
      "/",
      "/studio",
      "/work",
      "/colour-science",
      "/about",
      "/motion",
      "/still",
      "/design",
      "/creative-direction",
      "/universe",
      "/fashion",
      "/journal",
      "/contact"
    ];
    const urls = routes.map(
      (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r}`)}</loc>
    <lastmod>${escapeXml(today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${r === "/" || r === "/studio" ? "1.0" : "0.8"}</priority>
  </url>`
    ).join("\n");
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
    );
  });
  app.get("/manifest.webmanifest", (_req, res) => {
    res.type("application/manifest+json").json({
      name: "VOSCOMO \u2014 Digital Flagship & Creative Studio",
      short_name: "V \xB7 VOSCOMO",
      description: "VOSCOMO (VOSCOMO Zweb): High-tier cinema, video editing, elite photography, and avant-garde digital design.",
      start_url: "/studio",
      display: "standalone",
      background_color: "#0B0B0B",
      theme_color: "#0B0B0B",
      icons: [
        {
          src: "/favicon.svg",
          sizes: "any",
          type: "image/svg+xml"
        },
        {
          src: "/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png",
          sizes: "612x408",
          type: "image/png"
        }
      ]
    });
  });
  app.get("/favicon.ico", (_req, res) => {
    const svgPath = path.resolve(process.cwd(), "public/favicon.svg");
    if (fs.existsSync(svgPath)) {
      res.type("image/svg+xml").sendFile(svgPath);
      return;
    }
    const iconPath = path.resolve(
      process.cwd(),
      "public/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png"
    );
    if (fs.existsSync(iconPath)) {
      res.type("image/png").sendFile(iconPath);
      return;
    }
    res.status(204).end();
  });
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", brand: "VOSCOMO" });
  });
  app.get("/api/download-zip", enforceDownloadRateLimit, (_req, res) => {
    if (!fs.existsSync(EXPORT_ZIP_PATH)) {
      res.status(404).json({ error: "Project archive is not available." });
      return;
    }
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.download(EXPORT_ZIP_PATH, "voscomo-project.zip", (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ error: "Unable to send project archive." });
      }
    });
  });
  app.get("/api/content", (_req, res) => {
    const store = loadStore();
    const publishedProjects = {
      videography: store.projects.videography.filter((p) => p.published),
      photography: store.projects.photography.filter((p) => p.published),
      digitalDesign: store.projects.digitalDesign.filter((p) => p.published),
      creativeDirection: store.projects.creativeDirection.filter((p) => p.published)
    };
    const publishedJournal = store.journal.filter((j) => j.published);
    res.json({ projects: publishedProjects, journal: publishedJournal });
  });
  app.post("/api/inquiries", enforceInquiryRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }
    const validation = validateInquiryInput(req.body);
    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({ error: "Validation failed.", errors: validation.errors });
      return;
    }
    const store = loadStore();
    const record = {
      ...validation.sanitized,
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.inquiries.unshift(record);
    saveStore(store);
    res.status(201).json({
      received: true,
      id: record.id,
      message: "Your inquiry has been logged with VOSCOMO Studio."
    });
  });
  app.get("/api/admin/status", (_req, res) => {
    const envConfigured = Boolean(getConfiguredLegacyAdminPasscode());
    res.json({
      mode: envConfigured ? "env" : "disabled"
    });
  });
  app.post("/api/admin/bootstrap", enforceAuthRateLimit, (_req, res) => {
    res.status(403).json({
      error: "Legacy first-run admin bootstrap is disabled. Use Firebase Authentication at /admin or set VOSCOMO_ADMIN_PASSCODE on the server."
    });
  });
  app.post("/api/admin/login", enforceAuthRateLimit, (req, res) => {
    const envPass = getConfiguredLegacyAdminPasscode();
    if (!envPass) {
      res.status(403).json({
        error: "Legacy API admin login is disabled. Sign in with Firebase Authentication at /admin."
      });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!password || password.length > 256) {
      res.status(400).json({ error: "Password is required." });
      return;
    }
    if (!verifyEnvPasscode(password, envPass)) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    res.json({ token: signSessionToken("admin") });
  });
  app.get("/api/admin/overview", requireAdminAuth, (_req, res) => {
    const store = loadStore();
    res.json(store);
  });
  app.post("/api/admin/projects", requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid project payload." });
      return;
    }
    const result = validatePortfolioInput(req.body);
    if (!result.valid || !result.sanitized) {
      res.status(400).json({ error: "Invalid project payload.", errors: result.errors });
      return;
    }
    const store = loadStore();
    const s = result.sanitized;
    const defaultImg = "/src/assets/images/voscomo_hero_cinema_1797084313476.jpg";
    const newProject = {
      id: `${s.division.slice(0, 3)}-${crypto.randomUUID().slice(0, 6)}`,
      division: s.division,
      title: s.title,
      category: s.category,
      year: String((/* @__PURE__ */ new Date()).getFullYear()),
      isConcept: s.isConcept ?? true,
      published: s.published ?? true,
      description: s.description,
      services: [s.category],
      directionNotes: s.directionNotes,
      imageUrl: s.imageUrl || defaultImg,
      videoUrl: s.videoUrl,
      aspect: "landscape"
    };
    store.projects[s.division].unshift(newProject);
    saveStore(store);
    res.status(201).json(newProject);
  });
  app.patch("/api/admin/projects/:id", requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: "Invalid project identifier." });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }
    const projectId = req.params.id;
    const store = loadStore();
    for (const key of Object.keys(store.projects)) {
      const idx = store.projects[key].findIndex((p) => p.id === projectId);
      if (idx !== -1) {
        const current = store.projects[key][idx];
        const nextPublished = typeof req.body.published === "boolean" ? req.body.published : current.published;
        const nextDescription = typeof req.body.description === "string" && req.body.description.trim().length >= 10 ? sanitizePlainText(req.body.description, 1500) : current.description;
        store.projects[key][idx] = {
          ...current,
          published: nextPublished,
          description: nextDescription
        };
        saveStore(store);
        res.json(store.projects[key][idx]);
        return;
      }
    }
    res.status(404).json({ error: "Project not found." });
  });
  app.delete("/api/admin/projects/:id", requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: "Invalid project identifier." });
      return;
    }
    const projectId = req.params.id;
    const store = loadStore();
    for (const key of Object.keys(store.projects)) {
      const before = store.projects[key].length;
      store.projects[key] = store.projects[key].filter((p) => p.id !== projectId);
      if (store.projects[key].length !== before) {
        saveStore(store);
        res.json({ deleted: true });
        return;
      }
    }
    res.status(404).json({ error: "Project not found." });
  });
  app.post("/api/admin/journal", requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid journal payload." });
      return;
    }
    const title = sanitizePlainText(req.body.title, 160);
    const excerpt = sanitizePlainText(req.body.excerpt, 400);
    const bodyText = sanitizePlainText(req.body.body, 4e3);
    const category = sanitizePlainText(req.body.category, 60);
    const validCategories = /* @__PURE__ */ new Set([
      "Creative Insights",
      "Behind-the-Scenes",
      "Photography Stories",
      "Design Principles",
      "Fashion Development"
    ]);
    if (title.length < 4 || excerpt.length < 10 || bodyText.length < 20) {
      res.status(400).json({ error: "Title, excerpt, and article body are required." });
      return;
    }
    const store = loadStore();
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const entry = {
      id: `jrn-${crypto.randomUUID().slice(0, 6)}`,
      slug: slug || `entry-${Date.now()}`,
      title,
      category: validCategories.has(category) ? category : "Creative Insights",
      date: (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      readTime: `${Math.max(1, Math.ceil(bodyText.split(/\s+/).length / 180))} min read`,
      isSample: false,
      published: true,
      excerpt,
      body: bodyText.split(/\n+/).filter(Boolean),
      imageUrl: "/src/assets/images/voscomo_direction_moodboard_1797084313019.jpg"
    };
    store.journal.unshift(entry);
    saveStore(store);
    res.status(201).json(entry);
  });
  app.patch("/api/admin/journal/:id", requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: "Invalid journal identifier." });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: "Invalid request payload." });
      return;
    }
    const store = loadStore();
    const idx = store.journal.findIndex((j) => j.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Journal entry not found." });
      return;
    }
    if (typeof req.body.published === "boolean") {
      store.journal[idx].published = req.body.published;
      saveStore(store);
    }
    res.json(store.journal[idx]);
  });
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {}
      },
      appType: "spa"
    });
    if (hmrDisabled) {
      app.get("/@vite/client", (_req, res) => {
        res.type("application/javascript").send(`
const sheetsMap = new Map();
function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'https://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
class ErrorOverlay extends HTMLElement {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "Not found." });
        return;
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.use((err, _req, res, _next) => {
    const message = err instanceof Error ? err.message : "Unexpected error";
    console.error("[VOSCOMO Server Error]", message);
    if (res.headersSent) return;
    res.status(500).json({ error: "Internal server error." });
  });
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`VOSCOMO Flagship server listening on port ${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start VOSCOMO server:", err);
  process.exit(1);
});
