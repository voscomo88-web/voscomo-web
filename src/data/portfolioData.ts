import { VOSCOMO_ASSETS } from '../lib/media';

export type DivisionKey =
  | 'videography'
  | 'photography'
  | 'digitalDesign'
  | 'creativeDirection';

export interface PortfolioProject {
  id: string;
  division: DivisionKey;
  title: string;
  category: string;
  year: string;
  isConcept: boolean;
  published: boolean;
  description: string;
  services: string[];
  directionNotes: string;
  imageUrl: string;
  videoUrl?: string;
  duration?: string;
  aspect?: 'landscape' | 'portrait' | 'square';
  cameraMeta?: {
    camera: string;
    lens: string;
    settings: string;
  };
  caseStudy?: {
    problem: string;
    approach: string;
    result: string;
  };
  additionalImages?: string[];
  additionalVideos?: string[];
  client?: string;
  location?: string;
  deliverables?: string[];
}

export const portfolioData: Record<DivisionKey, PortfolioProject[]> = {
  videography: [
    {
      id: 'mot-07',
      division: 'videography',
      title: 'Residence Architecture — Ronin Gimbal Walkthrough',
      category: 'Luxury Properties',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Fluid 3-axis stabilized architectural property tour balancing brass globe chandelier accents and daylight glass terraces at f/2.8.',
      services: ['Luxury Property Cinema', '3-Axis Gimbal Operation', 'Color Matching'],
      directionNotes:
        'Sony A7 III mounted on Ronin-S pulling smooth architectural reveal passes at 1/60s ISO 800.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.roninGimbalWalkthrough,
      duration: '02:08',
      aspect: 'portrait',
    },
    {
      id: 'mot-08',
      division: 'videography',
      title: 'Nocturne Rose — Narrative Cinema Study',
      category: 'Creative Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Intimate dramatic close-up filmed in Blackmagic RAW with 180-degree shutter and warm practical tungsten rim lighting.',
      services: ['Narrative Cinematography', 'BRAW Acquisition', 'External Monitoring'],
      directionNotes:
        '25fps 180° shutter angle at 5600K ISO 320 preserving deep shadow richness and floral amber warmth.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.nocturneRoseBmdRig,
      duration: '01:36',
      aspect: 'portrait',
    },
    {
      id: 'mot-09',
      division: 'videography',
      title: 'Commercial DI Suite — DaVinci Resolve Grade',
      category: 'Video Editing',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Dedicated dual-display color finishing pipeline converting Panasonic V-Log 10-bit footage through calibrated node trees and RGB parades.',
      services: ['DaVinci Resolve Color Grading', 'Look Development', '10-Bit Finishing'],
      directionNotes:
        'Dual-monitor node pipeline separating exposure balance, skin-tone qualifiers, and subtle halation.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.resolveVlogGradeSuite,
      duration: '02:40',
      aspect: 'portrait',
    },
    {
      id: 'mot-10',
      division: 'videography',
      title: 'Executive Dialogue — Dual-Channel 4K Interview',
      category: 'Corporate Productions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Corporate founder interview setup uniting Sony 4K 24p capture with Saramonic dual wireless broadcast audio monitoring.',
      services: ['Corporate Interview', '4K 24p Acquisition', 'Dual Wireless Audio'],
      directionNotes:
        'Clean two-shot rule-of-thirds composition balanced at 4400K with continuous Eye-AF lock.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.saramonicDualInterview,
      duration: '03:18',
      aspect: 'portrait',
    },
    {
      id: 'mot-11',
      division: 'videography',
      title: 'Multi-Cam Studio Broadcast — Live ISO Control',
      category: 'Corporate Productions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Four-camera podcast and executive roundtable control station combining live ISO recording, RØDECaster mixdown, and RTMP streaming.',
      services: ['Multi-Cam Direction', 'Live Switching', 'Studio Audio Mixing'],
      directionNotes:
        'Coordinated key-to-fill studio blue accent lighting across three calibrated wide and tight angles.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.podcastIsoSwitcher,
      duration: '04:12',
      aspect: 'portrait',
    },
    {
      id: 'mot-12',
      division: 'videography',
      title: 'Keynote Stage Documentary — 4K Cinema Rig',
      category: 'Corporate Productions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Auditorium keynote and speaker coverage rigged with Sony XAVC S 4K 4:2:2 10-bit, shotgun directional mic, and director monitor.',
      services: ['Event & Keynote Film', '10-Bit 4:2:2 Cinema', 'Shotgun Audio Capture'],
      directionNotes:
        'Positioned down-aisle at f/2.8 5100K locking crisp lectern framing across long auditorium throw.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.keynoteStageXavcRig,
      duration: '02:54',
      aspect: 'portrait',
    },
    {
      id: 'mot-13',
      division: 'videography',
      title: 'Acoustic Live Session — Multi-Player Cinema Rig',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Live studio music performance filmed at 24fps 1/48s shutter against ambient hexagonal LED acoustic walls.',
      services: ['Performance Cinematography', 'Live Sound Sync', 'Anamorphic Framing'],
      directionNotes:
        '6500K crisp stage lighting separating musicians cleanly against atmospheric practical LED haze.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.acousticBandCinemaRig,
      duration: '03:45',
      aspect: 'portrait',
    },
    {
      id: 'mot-14',
      division: 'videography',
      title: 'Portrait Documentary — Natural Window Key',
      category: 'Brand Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Seated brand documentary conversation captured on Blackmagic fluid head in soft architectural daylight.',
      services: ['Brand Documentary', 'Cinema Tripod Framing', 'Natural Light Fill'],
      directionNotes:
        'Warm directional blind light calibrated at ISO 800 for organic skin texture and quiet spatial depth.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.portraitDocRec709Rig,
      duration: '02:22',
      aspect: 'portrait',
    },
    {
      id: 'mot-15',
      division: 'videography',
      title: 'Brand Narrative Timeline — DaVinci Resolve 20',
      category: 'Video Editing',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Multi-layer narrative timeline editing rhythmic visual cuts against synchronized dual-channel dialogue and ambient stems.',
      services: ['Offline & Online Editing', 'Soundtrack Sync', 'Visual Pacing'],
      directionNotes:
        'Precision frame-accurate audio wave alignment bridging wide architectural establishing shots and night sequences.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.resolveNarrativeTimeline,
      duration: '01:58',
      aspect: 'portrait',
    },
    {
      id: 'mot-16',
      division: 'videography',
      title: 'Acoustic Piano — Top-Down Moving Session Rig',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Intimate live instrumental performance framed from overhead between stereo condenser pairs using dual-monitor rig telemetry.',
      services: ['Musical Session Film', 'Stereo Mic Coordination', 'Top-Down Camera'],
      directionNotes:
        'Balanced warm timber recital room lighting paired with symmetric upright piano framing.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.pianoOverheadSessionRig,
      duration: '02:34',
      aspect: 'portrait',
    },
    {
      id: 'mot-17',
      division: 'videography',
      title: 'Short Film Assembly — 4K Editorial Lock',
      category: 'Video Editing',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Final picture lock assembly with custom typographic end-slate, narrative voiceover tracks, and 4K UHD delivery mastering.',
      services: ['Narrative Editing', 'End-Title Design', '4K UHD Mastering'],
      directionNotes:
        'Deliberate closing hold into monochrome minimalist title typography.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.shortFilmAssemblyCut,
      duration: '04:54',
      aspect: 'portrait',
    },
    {
      id: 'mot-18',
      division: 'videography',
      title: 'Midnight Culture Cut — Flash-Frame Assembly',
      category: 'Video Editing',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Rhythmic late-night editorial collage cut pacing infrared monochrome portraiture across split-screen vignette grids.',
      services: ['Music & Culture Edit', 'Flash-Frame Pacing', 'Visual Effects'],
      directionNotes:
        'High-tempo proxy assembly synchronizing flash exposure bursts with rhythmic percussion cuts.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.midnightFlashFrameCut,
      duration: '01:18',
      aspect: 'portrait',
    },
    {
      id: 'mot-19',
      division: 'videography',
      title: 'Hospitality Lounge — Sound & Motion Coverage',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'After-hours venue and DJ hospitality coverage pairing cage-mounted mirrorless cinema capture with live deck cue telemetry.',
      services: ['Nightlife & Hospitality Film', 'Low-Light Capture', 'Live Audio Mix'],
      directionNotes:
        'Balanced crimson venue ambiance and clean horizon-level electronic leveling on cage mount.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.loungeAudioMotionRig,
      duration: '01:44',
      aspect: 'portrait',
    },
    {
      id: 'mot-20',
      division: 'videography',
      title: 'Courtyard Residence — Poolside Architectural Pass',
      category: 'Luxury Properties',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Outdoor luxury residence film production framing louvered pergola architecture, poolside reflections, and midday sky.',
      services: ['Luxury Property Cinema', 'Tripod Slider Motion', 'Daylight Color Match'],
      directionNotes:
        'Balanced exterior exposure locking clean architectural lines across pool deck reveals.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.courtyardPoolsideNikon,
      duration: '01:52',
      aspect: 'portrait',
    },
    {
      id: 'mot-21',
      division: 'videography',
      title: 'Cyclorama Film Stage — Continuous Key Rig',
      category: 'Brand Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Full studio production crew shaping wraparound Phottix octabox and parabolic softbox lighting on an infinity white cove.',
      services: ['Brand Film Production', 'Studio Lighting Direction', 'Motion Blocking'],
      directionNotes:
        'Dual-bank continuous diffusion balanced with live fill bounce for crisp skin roll-off.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.cycloramaProductionCrew,
      duration: '02:16',
      aspect: 'portrait',
    },
    {
      id: 'mot-22',
      division: 'videography',
      title: 'Optical Spotlight & Fresnel — Commercial Lighting Stage',
      category: 'Commercial Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Precision studio cinema lighting rig projecting circular optical spotlight halos across white cyclorama alongside parabolic and Fresnel key sources.',
      services: ['Commercial Cinematography', 'Gaffer & Grip Design', 'Set Lighting'],
      directionNotes:
        'Circular optical snoot halo balanced with warm practical backlight separation.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.opticalSnootCyclorama,
      duration: '01:40',
      aspect: 'portrait',
    },
    {
      id: 'mot-23',
      division: 'videography',
      title: 'Artisan Tabletop — Dual-LED Commercial Motion Set',
      category: 'Commercial Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Commercial food-and-floral motion production lit by twin F&V continuous LED softboxes, overhead Fresnel spot, and dual client director monitors.',
      services: ['Commercial Food Film', 'Continuous LED Lighting', 'Client Video Village'],
      directionNotes:
        'Overhead Fresnel accent carving pastry texture with real-time frame verification on twin monitors.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.dessertTabletopMonitor,
      duration: '02:04',
      aspect: 'portrait',
    },
    {
      id: 'mot-24',
      division: 'videography',
      title: 'Culinary Motion Study — Overhead Boom Rig',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Vertical top-down hospitality motion study framed over artisan burgers and onion rings in directional window sidelight.',
      services: ['Hospitality Motion', 'Overhead Rigging', 'Commercial B-Roll'],
      directionNotes:
        'Locked overhead tripod column isolating subtle steam and crisp golden crust highlight.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.overheadCulinaryBoom,
      duration: '01:28',
      aspect: 'portrait',
    },
    {
      id: 'mot-25',
      division: 'videography',
      title: 'Hospitality Reel — Sony 4K Cage Coverage',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Restaurant signature dish and beverage coverage filmed on a cage-rigged Sony Alpha 4K camera at 1/80s f/4.0.',
      services: ['Hospitality B-Roll', '4K Mirrorless Rig', 'Natural Light Motion'],
      directionNotes:
        'Crisp 45-degree table rack focus moving smoothly from iced citrus glass to foreground plate.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.hospitalityDaylightSpread,
      duration: '01:32',
      aspect: 'portrait',
    },
    {
      id: 'mot-26',
      division: 'videography',
      title: 'Tribe Apparel Campaign — Seamless Studio Production',
      category: 'Brand Films',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Full-length apparel campaign shoot inside white seamless stage uniting multi-parabolic lighting and director-monitored performance passes.',
      services: ['Fashion Brand Film', 'Director Supervision', 'Studio Lighting'],
      directionNotes:
        'Balanced three-point parabolic wrap maintaining garment typography legibility in motion.',
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.motionGallery.tribeLookbookStrobe,
      duration: '02:26',
      aspect: 'portrait',
    },
    {
      id: 'mot-01',
      division: 'videography',
      title: 'Cliffside Monograph — Blue Hour Study',
      category: 'Luxury Properties',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'A twilight architectural film exploring how cantilevered concrete, warm amber interiors, and coastal horizon light establish emotional stillness for luxury residences.',
      services: ['Cinematography', 'Architectural Lighting', 'Color Grading', 'Sound Design'],
      directionNotes:
        'Slow precision dolly movements timed to dusk luminance shifts; zero rushed cuts, letting architectural geometry hold the frame.',
      // INSERT VOSCOMO VIDEO URL HERE (MP4 or HLS .m3u8)
      videoUrl: '',
      // INSERT VOSCOMO PHOTO HERE
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      duration: '01:48',
      aspect: 'landscape',
    },
    {
      id: 'mot-02',
      division: 'videography',
      title: 'Travertine Atrium — Spatial Rhythm',
      category: 'Commercial Films',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Commercial hospitality study capturing human scale against monolithic stone and warm timber galleries through disciplined wide-format framing.',
      services: ['Direction', 'Commercial Film', 'Anamorphic Framing'],
      directionNotes:
        'Natural window shaft choreography shot across midday sun angles to emphasize stone relief and quiet prestige.',
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      duration: '02:15',
      aspect: 'landscape',
    },
    {
      id: 'mot-03',
      division: 'videography',
      title: 'Atelier Study — Form in Shadow',
      category: 'Brand Films',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'A tonal brand film concept pairing sculptural tailoring, stark concrete acoustics, and high-contrast monochrome-warm color science.',
      services: ['Brand Film', 'Creative Direction', 'Original Score'],
      directionNotes:
        'Single-key directional lighting inspired by classical marble chiaroscuro, maintaining sharp silhouette separation.',
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      duration: '01:24',
      aspect: 'portrait',
    },
    {
      id: 'mot-04',
      division: 'videography',
      title: 'Executive Architecture — Precision Portrait',
      category: 'Corporate Productions',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Corporate leadership & facility documentary framework designed for established institutions communicating heritage, precision, and operational gravity.',
      services: ['Corporate Film', 'Interview Lighting', 'Editorial Cut'],
      directionNotes:
        'Controlled 50mm framing with tactile material B-roll and unhurried editorial pacing.',
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.directionMoodboard,
      duration: '03:05',
      aspect: 'landscape',
    },
    {
      id: 'mot-05',
      division: 'videography',
      title: 'Chiaroscuro Study No. 01',
      category: 'Creative Films',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Experimental motion piece examining how classical marble proportions translate into contemporary light-and-shadow cinema.',
      services: ['Experimental Cinema', 'Lighting Design', 'Soundscape'],
      directionNotes:
        'Inspired directly by the VOSCOMO statue opening: rotational camera choreography around static stone form.',
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.statueReference,
      duration: '01:12',
      aspect: 'portrait',
    },
    {
      id: 'mot-06',
      division: 'videography',
      title: 'Private Gala — Nocturne',
      category: 'Selected Occasions',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Discreet, documentary-grade coverage for private architectural unveilings and invitation-only brand milestones.',
      services: ['Event Cinema', 'Low-Light Production', 'Same-Week Cut'],
      directionNotes:
        'Unobtrusive prime-lens capture preserving genuine atmosphere without intrusive production rigs.',
      // INSERT VOSCOMO VIDEO URL HERE
      videoUrl: '',
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      duration: '01:55',
      aspect: 'landscape',
    },
  ],
  photography: [
    {
      id: 'stl-07',
      division: 'photography',
      title: 'Private Dining Lounge — Geared Camera Framing',
      category: 'Hospitality & Estates',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Interior hospitality production capturing architectural timber panelling, travertine tabletops, and warm tungsten accents balanced at 4200K.',
      services: ['Hospitality Photography', 'Interior Framing', 'Tethered Composition'],
      directionNotes: 'Low-angle tripod alignment keeping vertical drapery geometry parallel.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.fx30LoungeRig,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Sony Cinema Line FX30',
        lens: '24mm f/1.4 GM',
        settings: 'f/3.5 · 1/60s · ISO 640',
      },
    },
    {
      id: 'stl-08',
      division: 'photography',
      title: 'Monolithic Kitchen — Geared Head Architectural Capture',
      category: 'Luxury Property',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Precision open-plan residential interior session uniting brushed cabinetry, natural timber cladding, and veined stone island surfaces.',
      services: ['Luxury Property Stills', 'Geared Tilt Calibration', 'Flash-Ambient Blend'],
      directionNotes: 'Ceiling bounce diffuser matched seamlessly to ambient kitchen recessed light.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.gearedKitchenInterior,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Full-Frame DSLR Rig',
        lens: '24mm f/3.5 Tilt-Shift',
        settings: 'f/8.0 · 1/125s · ISO 200',
      },
    },
    {
      id: 'stl-09',
      division: 'photography',
      title: 'Streetwear Lookbook — Live Capture One Session',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'High-volume tethered studio lookbook production calibrating heavy fleece denim textures under directional overhead key light.',
      services: ['Lookbook Photography', 'Live Tether Grading', 'Studio Lighting'],
      directionNotes: 'Real-time Capture One comparison pairing warm paper fill against sharp strobe falloff.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.tetheredHoodieSet,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Sony Alpha Mirrorless',
        lens: '50mm f/1.2 GM',
        settings: 'f/5.6 · 1/125s · ISO 800',
      },
    },
    {
      id: 'stl-10',
      division: 'photography',
      title: 'Overhead Scrim Cyclorama — Tethered Production Rig',
      category: 'Commercial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Minimalist studio rigging tailored for commercial e-commerce and sculptural campaign silhouettes on an infinity white curve.',
      services: ['Commercial Studio Setup', 'Cyclorama Lighting', 'Tethered Workflow'],
      directionNotes: 'Large overhead diffusion silk creating wraparound highlight roll-off.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.scrimTetheredRig,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Sony Full-Frame Tethered',
        lens: '35mm f/1.4 GM',
        settings: 'f/3.5 · 1/125s · ISO 500',
      },
    },
    {
      id: 'stl-11',
      division: 'photography',
      title: 'Cyclorama Beauty Frame — Classic Black Silhouette',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Crisp studio portraiture on seamless sweep emphasizing skin luminance, jewellery speculars, and quiet poise.',
      services: ['Beauty Photography', 'Studio Strobe Shaping', 'Portrait Direction'],
      directionNotes: 'Wireless strobe sync stopped down to f/8.0 for razor-sharp eye micro-contrast.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.canonCycloramaPortrait,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Canon EOS 5D Series',
        lens: '85mm f/1.4L IS',
        settings: 'f/8.0 · 1/160s · Godox XPro-C',
      },
    },
    {
      id: 'stl-12',
      division: 'photography',
      title: 'Terrace Steps — Golden Hour Portrait Study',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Outdoor architectural portrait leveraging low afternoon coastal light and geometric timber staircase shadows.',
      services: ['Location Portraiture', 'Natural Light Direction', 'Color Continuity'],
      directionNotes: 'Exposed for rich golden skin warmth without clipping specular highlights on silk.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.terraceGoldenHour,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Canon EOS R5',
        lens: '50mm f/1.2L RF',
        settings: 'f/2.8 · 1/500s · ISO 160',
      },
    },
    {
      id: 'stl-13',
      division: 'photography',
      title: 'Regalia Framing — Crowned Editorial Beauty',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'High-fashion portrait choreography utilizing symmetrical hand geometry, metallic accessories, and clean seamless contrast.',
      services: ['Fashion Editorial', 'Hand & Pose Direction', 'RAW Capture'],
      directionNotes: 'Fast strobe freeze at 1/200s holding crisp ring highlights and skin sheen.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.crownedEditorialLcd,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Canon EOS Studio Body',
        lens: '70-200mm f/2.8L',
        settings: 'f/5.6 · 1/200s · ISO 400 RAW',
      },
    },
    {
      id: 'stl-14',
      division: 'photography',
      title: 'Macro Beauty Retouch — Dodge, Burn & Speculars',
      category: 'Commercial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        '16-bit non-destructive beauty finishing preserving natural skin pores alongside high-gloss editorial cosmetic detail.',
      services: ['High-End Retouching', 'Macro Beauty Still', '16-Bit Color Mastering'],
      directionNotes: 'Frequency-free dodge-and-burn contour refinement preserving authentic skin grain.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.macroRetouchSuite,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Nikon Z9 / 16-Bit NEF',
        lens: '105mm f/2.8 VR Macro',
        settings: 'f/11 · 1/160s · ISO 64',
      },
    },
    {
      id: 'stl-15',
      division: 'photography',
      title: 'Menswear Outerwear — Seated Timber Composition',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Relaxed architectural menswear portrait in structured leather jacket against warm bone studio cyclorama.',
      services: ['Menswear Editorial', 'Tethered Art Direction', 'Wardrobe Styling'],
      directionNotes: 'Medium-telephoto compression at f/8 locking tactile leather grain across the frame.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.leatherTimberCapture,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Tethered Full-Frame Digital',
        lens: '54mm Zoom Standard',
        settings: 'f/8.0 · 1/125s · ISO 1000',
      },
    },
    {
      id: 'stl-16',
      division: 'photography',
      title: 'Medium Format Campaign — High-Altitude Outerwear',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Dual-display color grading workstation reviewing 102MP medium-format winter location plates.',
      services: ['Campaign Photography', 'Medium Format Capture', 'Dual-Screen Color Grade'],
      directionNotes: 'Fujifilm GFX100 II raw tonal latitude balanced for snow highlights and granite shadow.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.alpineGfxGrade,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Fujifilm GFX100 II',
        lens: 'GF 55mm f/1.7',
        settings: 'f/5.6 · 1/400s · ISO 1600',
      },
    },
    {
      id: 'stl-17',
      division: 'photography',
      title: 'Atelier Contact Spread — Front & Back Lookbook',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Coordinated front-and-rear garment inspection layout crafted for apparel drops and fashion brand archives.',
      services: ['Apparel Lookbook', 'Contact Sheet Layout', 'Editorial Color Match'],
      directionNotes: 'Matched studio exposure across twin poses at ISO 100 for pristine shadow density.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.atelierSpreadPair,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Sony Alpha ARW',
        lens: '50mm Prime',
        settings: 'f/6.3 · 1/125s · ISO 100',
      },
    },
    {
      id: 'stl-18',
      division: 'photography',
      title: 'Nocturne Gown — Slate Seamless Composition',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Full-length couture silhouette set against obsidian studio grey with sculptural chiaroscuro falloff.',
      services: ['Couture Portraiture', 'Long-Lens Compression', 'Tonal Grading'],
      directionNotes: '153mm telephoto compression elongating gown drapery in quiet low-key light.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.slateGownTether,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Tethered Digital Studio',
        lens: '153mm Telephoto Zoom',
        settings: 'f/6.3 · 1/160s · ISO 200',
      },
    },
    {
      id: 'stl-19',
      division: 'photography',
      title: 'Parabolic Array — Full-Scale Commercial Stage',
      category: 'Commercial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Multi-strobe parabolic beauty modifier rig with overhead boom and wind fan staged for live client tether monitoring.',
      services: ['Commercial Stage Rig', 'Multi-Strobe Shaping', 'Client Video Village'],
      directionNotes: 'Dual silver parabolics paired with overhead strip fill for wraparound commercial polish.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.parabolicStudioArray,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Live Tether Workstation',
        lens: '24-70mm f/2.8',
        settings: 'Multi-Strobe · Overhead Boom · Wind FX',
      },
    },
    {
      id: 'stl-20',
      division: 'photography',
      title: 'Terracotta Backdrop — Warm Key Editorial',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Intimate studio portrait sculpted against burnt-clay paper backdrop with soft feathering and natural movement.',
      services: ['Studio Portraiture', 'Colored Seamless Set', 'RAW Acquisition'],
      directionNotes: 'Warm feathered key placed 45 degrees off-axis to echo earthy backdrop hues.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.terracottaKeyPortrait,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Sony Alpha Mirrorless',
        lens: '85mm Prime',
        settings: 'f/7.1 · 1/100s · ISO 400 RAW',
      },
    },
    {
      id: 'stl-21',
      division: 'photography',
      title: 'Silver Sweep — Expressive Studio Motion',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'High-energy monochrome-grey portrait frame balancing subtle motion energy with composed editorial symmetry.',
      services: ['Editorial Portrait', 'Expressive Casting', 'Studio Strobe'],
      directionNotes: 'Balanced shutter at 1/80s letting strobe crisp the silhouette while preserving gesture.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.silverSweepMotion,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Canon EOS Studio Body',
        lens: '50mm f/1.4',
        settings: 'f/5.0 · 1/80s · RAW',
      },
    },
    {
      id: 'stl-22',
      division: 'photography',
      title: 'Slate Chiaroscuro — Beauty Calibration Workstation',
      category: 'Editorial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Post-production finishing environment calibrating close-up cool-slate beauty portraits across matched reference monitors.',
      services: ['Beauty Finishing', 'Reference Monitor Grading', 'Print Proofing'],
      directionNotes: 'Neutral slate shadow preservation designed for luxury print and gallery display.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.slateChiaroscuroGrade,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Calibrated RAW Suite',
        lens: '85mm Portrait Prime',
        settings: 'Adobe RGB · 16-Bit Color Pipeline',
      },
    },
    {
      id: 'stl-23',
      division: 'photography',
      title: 'Tailored Trio — Executive Campaign Portrait',
      category: 'Commercial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Synchronized three-subject corporate and brand leadership portrait rendered in monochrome suiting on white infinity sweep.',
      services: ['Corporate Campaign', 'Group Composition', 'Uniform Studio Strobe'],
      directionNotes: 'Stopped down to f/9.0 at 1/160s so all three planes stay tack-sharp across staggered depth.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.tailoredSuitingTrio,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Canon EOS Studio Body',
        lens: '50mm Prime',
        settings: 'f/9.0 · 1/160s · ISO 400 RAW',
      },
    },
    {
      id: 'stl-24',
      division: 'photography',
      title: 'Tabletop Curve — Commercial Product Lighting Rig',
      category: 'Commercial',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Dedicated tabletop advertising rig combining overhead diffusion, rim strobe, and live laptop tethering for QSR & beverage campaigns.',
      services: ['Product Still Life', 'Tabletop Lighting', 'Live Client Tether'],
      directionNotes: 'Overhead softbox paired with edge rim strobe separating matte cup branding from white curve.',
      imageUrl: VOSCOMO_ASSETS.stillGallery.tabletopBeverageRig,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Tethered Commercial Rig',
        lens: '90mm Macro',
        settings: 'Godox Edge Strobe · Overhead Softbox',
      },
    },
    {
      id: 'stl-01',
      division: 'photography',
      title: 'Travertine Light Axis',
      category: 'Luxury Property',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Medium-format architectural study tracing diagonal afternoon sunbeams across raw travertine walls and oiled oak joinery.',
      services: ['Architectural Photography', 'Natural Light Planning', 'Color Print Mastering'],
      directionNotes: 'Zero artificial fill; composed strictly around structural shadow diagonals.',
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      aspect: 'landscape',
      cameraMeta: {
        camera: 'Medium Format Digital',
        lens: '32mm f/4 Tilt-Shift',
        settings: 'f/8 · 1/125s · ISO 64',
      },
    },
    {
      id: 'stl-02',
      division: 'photography',
      title: 'Monolith Overcoat — Study I',
      category: 'Editorial',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Full-length editorial portrait examining wool weight, architectural tailoring, and raw concrete spatial tension.',
      services: ['Editorial Photography', 'Styling Direction', 'Retouching'],
      directionNotes: 'Hard lateral key light creating sculpted shadow relief behind silhouette.',
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Full-Frame Mirrorless',
        lens: '50mm f/1.2 Prime',
        settings: 'f/2.8 · 1/320s · ISO 100',
      },
    },
    {
      id: 'stl-03',
      division: 'photography',
      title: 'Marble Chiaroscuro — Form Study',
      category: 'Editorial',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Gallery reference study capturing classical drapery folds and marble translucency against an obsidian void.',
      services: ['Fine Art Still', 'Studio Lighting', 'Tonal Calibration'],
      directionNotes: 'Single top-left museum spot calibrated to preserve micro-highlight texture.',
      imageUrl: VOSCOMO_ASSETS.statueReference,
      aspect: 'portrait',
      cameraMeta: {
        camera: 'Medium Format Digital',
        lens: '80mm f/1.9',
        settings: 'f/5.6 · 1/160s · ISO 100',
      },
    },
    {
      id: 'stl-04',
      division: 'photography',
      title: 'Cliffside Residence — Dusk Horizon',
      category: 'Hospitality & Estates',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Twilight estate study balancing warm interior tungsten radiance with deep coastal blue-hour reflections.',
      services: ['Estate Photography', 'Twilight Production', 'Architectural Stills'],
      directionNotes: 'Captured within the 14-minute ambient equilibrium window post-sunset.',
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      aspect: 'landscape',
      cameraMeta: {
        camera: 'Full-Frame Cinema Still',
        lens: '24mm f/1.4',
        settings: 'f/4 · 1/30s · ISO 400',
      },
    },
    {
      id: 'stl-05',
      division: 'photography',
      title: 'Basalt & Cotton — Tactile Print System',
      category: 'Commercial',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Commercial still-life production highlighting blind debossing, linen bookbinding, and burnt-orange edge foil on raw stone.',
      services: ['Commercial Product Still', 'Set Styling', 'Macro Lighting'],
      directionNotes: 'Overhead raking studio strobe to reveal cotton grain and stone texture.',
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      aspect: 'landscape',
      cameraMeta: {
        camera: 'Medium Format Digital',
        lens: '90mm Macro',
        settings: 'f/11 · 1/200s · ISO 50',
      },
    },
    {
      id: 'stl-06',
      division: 'photography',
      title: 'Director Desk — Contact Sheet Archive',
      category: 'Commercial',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Documentary still inside the pre-production studio capturing silver-gelatin contact prints, stone swatches, and drafting sheets.',
      services: ['Brand Documentary', 'Studio Still'],
      directionNotes: 'Warm tungsten practical light blended with cool ambient window fill.',
      imageUrl: VOSCOMO_ASSETS.directionMoodboard,
      aspect: 'landscape',
      cameraMeta: {
        camera: '35mm Digital',
        lens: '35mm f/1.4',
        settings: 'f/2.2 · 1/100s · ISO 320',
      },
    },
  ],
  digitalDesign: [
    {
      id: 'des-05',
      division: 'digitalDesign',
      title: 'VOSCOMO Visual Culture — Design in Motion',
      category: 'Visual Identity',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Flagship monochrome campaign poster pairing high-contrast sculptural outerwear portraiture with vertical outline wordmark layering and surgical cobalt rule lines.',
      services: ['Visual Identity', 'Poster Art Direction', 'Editorial Typography'],
      directionNotes:
        'Contrast-anchored typography uniting classic high-waist serif headers with ghosted architectural vertical display forms.',
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoDesignInMotion,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Flagship brand posters often drift into generic lifestyle templates that lack typographic authority.',
        approach:
          'Engineered an architectural monochrome composition anchored by ghosted VOSCOMO vertical display lettering and razor-thin cobalt callouts.',
        result:
          'Signature visual culture poster deployed across digital flagship unveilings and campaign previews.',
      },
    },
    {
      id: 'des-06',
      division: 'digitalDesign',
      title: 'VOSCOMO 2026 — Turning Ideas Into Visual Experiences',
      category: 'Digital Advertising',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'High-impact crimson editorial campaign plate combining oversized condensed display type with layered foreground portraiture and Swiss directional metadata.',
      services: ['Digital Advertising', 'Campaign Key Visual', 'Layered Typography'],
      directionNotes:
        'Depth-interlocking foreground blazer silhouette seated cleanly across monumental condensed typography.',
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoPortfolioCrimson,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Digital campaign ads frequently sacrifice editorial poise when competing for scroll attention.',
        approach:
          'Balanced saturated crimson tailoring against stark white monumental type and disciplined cobalt structural indicators.',
        result:
          'Scroll-stopping key visual framework built for brand launches and digital campaign placements.',
      },
    },
    {
      id: 'des-07',
      division: 'digitalDesign',
      title: 'Shoot Studio VOSCOMO — Geometric Split System',
      category: 'Brand Applications',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Precision geometric split-frame campaign plate marrying crisp monochrome beauty macro capture with negative-space editorial typography.',
      services: ['Brand Applications', 'Geometric Layout', 'Studio Collateral'],
      directionNotes:
        '45-degree chamfered crop creating crisp visual tension between skin texture and clean off-white typographic space.',
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoShootStudio,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Studio divisions need modular visual lockups that harmonize photography and graphic branding simultaneously.',
        approach:
          'Constructed a diagonal diamond aperture framing high-detail studio portraiture beside balanced serif-and-sans branding.',
        result:
          'Cohesive cross-division asset ready for studio signage, lookbooks, and digital banners.',
      },
    },
    {
      id: 'des-08',
      division: 'digitalDesign',
      title: 'VOSCOMO Digital Design — Web & Graphic Portfolio Plate',
      category: 'Brand Applications',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Architectural creative director portrait poster celebrating multidisciplinary web engineering, graphic direction, and tactile brand building.',
      services: ['Brand Applications', 'Web & Graphic Identity', 'Creative Direction'],
      directionNotes:
        'Warm umber studio key lighting paired with clean condensed headline stacking and horizontal spec rules.',
      imageUrl: VOSCOMO_ASSETS.designGallery.voscomoPortfolioStudio,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Multidisciplinary design studios require unified flagship collateral bridging code, brand strategy, and graphic craft.',
        approach:
          'Paired bespoke environmental portrait lighting with crisp cobalt micro-accents and tabular tagline hierarchy.',
        result:
          'Authoritative showcase plate representing VOSCOMO Digital Design across client decks and web previews.',
      },
    },
    {
      id: 'des-09',
      division: 'digitalDesign',
      title: 'Dexriod — Multi-Display Brand & UI/UX Ecosystem',
      category: 'UI/UX Concepts',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Comprehensive identity, Aeonik typographic specimen, color palette tokens, and multi-device digital rollout spanning desktop, tablet, and OOH.',
      services: ['UI/UX Architecture', 'Design System Tokens', 'Multi-Device Rollout'],
      directionNotes:
        'Tested simultaneously across ultrawide studio monitor, laptop workstation, and tablet environmental mockups.',
      imageUrl: VOSCOMO_ASSETS.designGallery.dexriodIdentitySystem,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Emerging technology brands often deploy fragmented screens without unified typography or chromatic discipline.',
        approach:
          'Built a tokenized identity grid unifying Aeonik typography, coral/ebony surface contrast, and OOH campaign mockups.',
        result:
          'Production-ready brand operating system validated across every screen class.',
      },
    },
    {
      id: 'des-10',
      division: 'digitalDesign',
      title: 'Designers Manifesto — Optical Motion Poster (Figma)',
      category: 'Graphic Design',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Monochrome architectural typography poster exploring vertical glass-flute refraction and tight Swiss uppercase rhythm built inside Figma.',
      services: ['Graphic Design', 'Typographic Poster', 'Optical Shader Study'],
      directionNotes:
        'Left-aligned stacked grotesque display type dissolving into directional vertical blur columns.',
      imageUrl: VOSCOMO_ASSETS.designGallery.figmaTypographicPoster,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Minimal text posters risk feeling static without dimensional materiality.',
        approach:
          'Introduced graduated vertical optical ribbing alongside austere uppercase spacing to imply kinetic stillness.',
        result:
          'Distinctive typographic statement piece suited for studio print editions and digital installations.',
      },
    },
    {
      id: 'des-11',
      division: 'digitalDesign',
      title: 'The Art of Typography — Swiss Lecture Editorial',
      category: 'Editorial Layouts',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Editorial poster architecture inspired by Max Miedinger and Swiss International Style grid discipline over tactile folded paper geometry.',
      services: ['Editorial Layouts', 'Grid Systems', 'Exhibition Posters'],
      directionNotes:
        'Rotated modular 6-column baseline grid honoring historic Neo-Grotesque typographic proportions.',
      imageUrl: VOSCOMO_ASSETS.designGallery.swissTypographyLecture,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Cultural lecture series require typographic authority that feels historical yet freshly composed.',
        approach:
          'Built an angled modular cyan-guide grid uniting bold condensed blocks with crisp micro-annotations.',
        result:
          'Print-ready 300ppi editorial poster system honoring modernist Swiss design principles.',
      },
    },
    {
      id: 'des-12',
      division: 'digitalDesign',
      title: 'ICONACLUB — Automotive Editorial Cover Art',
      category: 'Digital Advertising',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Print-resolution 8.5×11" magazine cover creative merging automotive heritage photography, custom crests, and punchy multi-weight headline hierarchy.',
      services: ['Editorial Cover Art', 'Digital Advertising', 'Print Mastering'],
      directionNotes:
        '300ppi layered Photoshop build balancing cobalt header bars, monochrome cutout depth, and distressed corner badges.',
      imageUrl: VOSCOMO_ASSETS.designGallery.iconaclubEditorialPoster,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Culture-driven automotive fashion campaigns need editorial grit without sacrificing legibility.',
        approach:
          'Structured layered masking, custom emblem vectors, and crisp spec callouts in an archival magazine format.',
        result:
          'High-impact print and social cover suite built for automotive & apparel culture drops.',
      },
    },
    {
      id: 'des-13',
      division: 'digitalDesign',
      title: 'Double V — Bespoke Serif & Script Monogram Study',
      category: 'Visual Identity',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Vector typography and luxury fashion monogram exploration pairing tall Bodoni display proportions with fluid calligraphic flourishes in Illustrator.',
      services: ['Custom Lettering', 'Monogram Architecture', 'Luxury Type Pairing'],
      directionNotes:
        'High-contrast hairlines refined via Pathfinder curve tension across positive and negative artboards.',
      imageUrl: VOSCOMO_ASSETS.designGallery.doubleVCalligraphy,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Bespoke luxury labels require distinctive monograms that hold presence at both woven-label and billboard scales.',
        approach:
          'Audited calligraphic stroke weight against condensed Didone small-caps across inverted black-and-white artboards.',
        result:
          'Scalable custom monogram direction tailored for fashion houses and private brands.',
      },
    },
    {
      id: 'des-14',
      division: 'digitalDesign',
      title: 'Acid Halftone & Textile — Experimental Poster Graphics',
      category: 'Graphic Design',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Mixed-media graphic art direction fusing distressed screenprint halftones, double-exposure hoodie graphics, and brutalist display marks.',
      services: ['Graphic Design', 'Apparel Graphics', 'Texture Compositing'],
      directionNotes:
        'Multi-layer tonal masking blending photographic depth directly into apparel print graphics and background grit.',
      imageUrl: VOSCOMO_ASSETS.designGallery.graphicPosterHalftone,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Merchandise and music campaign artwork often looks flat without analog halftone surface weight.',
        approach:
          'Built multi-pass color threshold textures and integrated graphic overlays directly in high-bit-depth Photoshop.',
        result:
          'Raw, tactile key visual primed for limited-edition capsule drops and digital promos.',
      },
    },
    {
      id: 'des-15',
      division: 'digitalDesign',
      title: 'Brutalist Block — Custom Geometric Wordmark Construction',
      category: 'Visual Identity',
      year: '2026',
      isConcept: false,
      published: true,
      description:
        'Bespoke modular logotype engineered on an orthogonal snap grid with interlocking negative-space ligatures.',
      services: ['Logotype Design', 'Geometric Grid Construction', 'Vector Mastering'],
      directionNotes:
        'Tight geometric kerning rhythm locking blocky glyph counters into a unified sculptural silhouette.',
      imageUrl: VOSCOMO_ASSETS.designGallery.geometricWordmarkGrid,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Standard system fonts cannot deliver unmistakable silhouette recognition for avant-garde creative labels.',
        approach:
          'Constructed custom polygonal letterforms anchored on strict baseline and cap-height alignment guides.',
        result:
          'Unmistakable custom wordmark adaptable to motion graphics, embroidery, and signage.',
      },
    },
    {
      id: 'des-01',
      division: 'digitalDesign',
      title: 'Structura — Architectural Brand System',
      category: 'Visual Identity',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Complete visual identity, monograph layout, and stationery system engineered for an architectural design practice.',
      services: ['Visual Identity', 'Print Monograph', 'Swiss Grid Typography', 'Brand Guidelines'],
      directionNotes:
        'Strict modular grid anchored by matte obsidian surfaces, raw cotton stock, and surgical burnt-orange edge accents.',
      imageUrl: VOSCOMO_ASSETS.designMonograph,
      aspect: 'landscape',
      caseStudy: {
        problem:
          'High-value architectural studios often suffer from fragmented visual collateral that weakens perceived rigor during private tenders.',
        approach:
          'Established a unified typographic grid, tactile blind-debossed monograph format, and disciplined monochrome-plus-amber color system.',
        result:
          'Cohesive brand toolkit scalable across print proposals, site signage, and digital presentations.',
      },
    },
    {
      id: 'des-02',
      division: 'digitalDesign',
      title: 'Obsidian Flagship — Interactive Experience',
      category: 'UI/UX Concepts',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Digital flagship architecture combining WebGL depth, horizontal division choreography, and zero-clutter editorial typography.',
      services: ['UI/UX Architecture', 'Motion System', 'Interactive Prototyping'],
      directionNotes:
        'Every motion curve serves spatial orientation rather than decorative distraction.',
      imageUrl: VOSCOMO_ASSETS.heroCinema,
      aspect: 'landscape',
      caseStudy: {
        problem:
          'Conventional agency websites rely on generic card grids that commoditize bespoke creative work.',
        approach:
          'Designed an atmospheric gallery opening paired with directional horizontal division transitions and clear conversion pathways.',
        result:
          'Memorable digital identity structured for long-term portfolio growth.',
      },
    },
    {
      id: 'des-03',
      division: 'digitalDesign',
      title: 'Edition 01 — Editorial Campaign Key Visuals',
      category: 'Digital Advertising',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Digital campaign art direction and modular advertising layouts crafted for luxury hospitality and product launches.',
      services: ['Digital Advertising', 'Editorial Layouts', 'Art Direction'],
      directionNotes:
        'Oversized expressive display typography balanced against generous architectural negative space.',
      imageUrl: VOSCOMO_ASSETS.stillArchitecture,
      aspect: 'landscape',
      caseStudy: {
        problem:
          'Luxury campaigns frequently lose distinction when compressed into crowded social and display formats.',
        approach:
          'Created a high-contrast typographic template system that preserves breathing room across vertical and widescreen placements.',
        result:
          'Consistent campaign recognizability across digital touchpoints.',
      },
    },
    {
      id: 'des-04',
      division: 'digitalDesign',
      title: 'Atelier Monograph — Lookbook Grid System',
      category: 'Editorial Layouts',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Editorial publication grid and digital lookbook framework built for emerging luxury fashion and design houses.',
      services: ['Editorial Layout', 'Graphic Design', 'Brand Applications'],
      directionNotes:
        'Asymmetric dual-column spreads pairing full-bleed plates with quiet tabular technical annotations.',
      imageUrl: VOSCOMO_ASSETS.fashionEditorial,
      aspect: 'portrait',
      caseStudy: {
        problem:
          'Editorial collections require presentation frameworks that elevate garment form without noisy e-commerce clutter.',
        approach:
          'Developed an architectural lookbook specification uniting Swiss typography with gallery-paced image sequencing.',
        result:
          'Ready-to-deploy visual system built to expand as collections launch.',
      },
    },
  ],
  creativeDirection: [
    {
      id: 'dir-01',
      division: 'creativeDirection',
      title: 'Monolith & Chiaroscuro — Brand World Bible',
      category: 'Concept & Art Direction',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'End-to-end creative direction translating classical sculptural geometry into lighting, materiality, motion, and digital architecture.',
      services: ['Concept Development', 'Moodboarding', 'Lighting Bible', 'Production Coordination'],
      directionNotes:
        'Unifies physical set materials (travertine, brushed bronze, wool) with digital color discipline (#0B0B0B, #EAEAEA, #FF4D00).',
      imageUrl: VOSCOMO_ASSETS.directionMoodboard,
    },
    {
      id: 'dir-02',
      division: 'creativeDirection',
      title: 'Coastal Estate Launch — Production Blueprint',
      category: 'Production Planning',
      year: '2026',
      isConcept: true,
      published: true,
      description:
        'Coordinated motion, architectural still photography, and digital identity direction for a flagship property unveiling.',
      services: ['Visual Planning', 'Shot Choreography', 'Cross-Medium Consistency'],
      directionNotes:
        'Single sun-path schedule aligning cinema dolly takes and medium-format stills so every deliverable shares identical light temperature.',
      imageUrl: VOSCOMO_ASSETS.heroCinema,
    },
  ],
};
