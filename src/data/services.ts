import type { VoscomoRoute } from '../lib/navigation';
import type { ServiceInquiryType } from '../lib/contact';
import { VOSCOMO_ASSETS } from '../lib/media';

export interface ServiceDivision {
  index: string;
  id: string;
  name: string;
  shortTitle: string;
  route: VoscomoRoute;
  inquiryType: ServiceInquiryType;
  positioning: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
}

export const VOSCOMO_SERVICES: ServiceDivision[] = [
  {
    index: '01',
    id: 'motion',
    name: 'VOSCOMO MOTION',
    shortTitle: 'Motion',
    route: '/motion',
    inquiryType: 'videography',
    positioning: 'Cinematic videography, property films, and intentional visual storytelling.',
    description:
      'From architectural dusk films to commercial campaigns and corporate narratives, every frame is engineered with deliberate camera movement, sound design, and tonal discipline.',
    deliverables: [
      'Commercial Films',
      'Luxury Property Films',
      'Brand & Corporate Productions',
      'Creative Films & Selected Occasions',
    ],
    imageUrl: VOSCOMO_ASSETS.heroCinema,
  },
  {
    index: '02',
    id: 'still',
    name: 'VOSCOMO STILL',
    shortTitle: 'Still',
    route: '/still',
    inquiryType: 'photography',
    positioning: 'Editorial, architectural, hospitality, and commercial image production.',
    description:
      'Medium-format clarity, disciplined natural light, and sculptural composition crafted for luxury estates, hospitality destinations, product houses, and discerning brands.',
    deliverables: [
      'Architectural & Property Stills',
      'Editorial & Fashion Photography',
      'Commercial & Product Campaigns',
      'Hospitality Visual Libraries',
    ],
    imageUrl: VOSCOMO_ASSETS.stillArchitecture,
  },
  {
    index: '03',
    id: 'design',
    name: 'VOSCOMO DESIGN',
    shortTitle: 'Design',
    route: '/design',
    inquiryType: 'digital-design',
    positioning: 'Visual identity, digital advertising, brand applications, and avant-garde UI/UX.',
    description:
      'Swiss-grid precision meets contemporary digital craft—building cohesive brand systems, editorial layouts, advertising creatives, and digital platforms designed to endure.',
    deliverables: [
      'Visual Identity Systems',
      'Digital Advertising Creatives',
      'Editorial & Print Monographs',
      'Digital Flagships & UI/UX',
    ],
    imageUrl: VOSCOMO_ASSETS.designMonograph,
  },
  {
    index: '04',
    id: 'creative-direction',
    name: 'VOSCOMO CREATIVE DIRECTION',
    shortTitle: 'Creative Direction',
    route: '/creative-direction',
    inquiryType: 'creative-direction',
    positioning: 'Concept architecture, art direction, and end-to-end visual coherence.',
    description:
      'Uniting motion, still photography, and design under one singular point of view—guiding projects from initial concept and moodboards through production coordination and final execution.',
    deliverables: [
      'Concept & Narrative Architecture',
      'Moodboards & Lighting Bibles',
      'Art Direction & Set Curation',
      'Production Coordination',
    ],
    imageUrl: VOSCOMO_ASSETS.directionMoodboard,
  },
];

export interface ProcessStage {
  step: string;
  title: string;
  summary: string;
  artifacts: string;
}

export const STUDIO_PROCESS: ProcessStage[] = [
  {
    step: '01',
    title: 'CONCEPT',
    summary:
      'We interrogate the objective, audience, and commercial purpose before lifting a camera or opening a grid.',
    artifacts: 'Strategic Brief · Visual Thesis',
  },
  {
    step: '02',
    title: 'DIRECTION',
    summary:
      'We establish a unified aesthetic system—lighting temperature, framing grammar, materiality, and typographic voice.',
    artifacts: 'Moodboards · Shot Architecture · Art Direction',
  },
  {
    step: '03',
    title: 'PRODUCTION',
    summary:
      'Disciplined on-set execution or studio fabrication where every angle, surface, and timing cue serves the concept.',
    artifacts: 'Cinema Capture · Still Stills · Design Build',
  },
  {
    step: '04',
    title: 'REFINEMENT',
    summary:
      'Editorial pacing, color calibration, sound sculpting, and typographic micro-spacing bring the work to flagship standard.',
    artifacts: 'Color Grading · Sound Mix · Grid Audit',
  },
  {
    step: '05',
    title: 'DELIVERY',
    summary:
      'Formatted master deliverables engineered for cinema screens, print monographs, digital flagships, and campaign deployment.',
    artifacts: 'Master Exports · Brand Asset Library',
  },
];
