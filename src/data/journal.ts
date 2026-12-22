import { VOSCOMO_ASSETS } from '../lib/media';

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Creative Insights'
    | 'Behind-the-Scenes'
    | 'Photography Stories'
    | 'Design Principles'
    | 'Fashion Development';
  date: string;
  readTime: string;
  isSample: boolean;
  published: boolean;
  excerpt: string;
  body: string[];
  imageUrl: string;
}

export const initialJournalEntries: JournalEntry[] = [
  {
    id: 'jrn-01',
    slug: 'why-the-statue-turns-before-the-logo-appears',
    title: 'Why the Statue Turns Before the Wordmark Appears',
    category: 'Creative Insights',
    date: 'December 2026',
    readTime: '3 min read',
    isSample: true,
    published: true,
    excerpt:
      'Notes on bridging classical sculptural restraint with contemporary cinema, and why patience in light reveal matters more than speed.',
    body: [
      'A creative studio should announce its point of view before it lists its services. Opening in complete darkness allows light to act as an editorial instrument rather than ambient wallpaper.',
      'Classical Greek sculpture endures because every fold and proportion was resolved around three-dimensional form. Rotating the sculpture 180 degrees reveals both the composed front profile and the structural discipline behind it.',
      'Only when that classical weight settles into silhouette does the modern VOSCOMO geometry emerge—signaling an identity rooted in craft rather than fleeting visual trends.',
    ],
    imageUrl: VOSCOMO_ASSETS.statueReference,
  },
  {
    id: 'jrn-02',
    slug: 'photographing-travertine-at-solar-equilibrium',
    title: 'Photographing Travertine & Concrete at Solar Equilibrium',
    category: 'Photography Stories',
    date: 'December 2026',
    readTime: '4 min read',
    isSample: true,
    published: true,
    excerpt:
      'How architectural photography moves beyond documentation when exposure is timed to structural shadow lines.',
    body: [
      'Luxury architecture is defined as much by its shadows as by its materials. When photographing raw travertine or board-formed concrete, flat midday light erases the texture clients invest months perfecting.',
      'Our architectural workflow begins with sun-path study rather than equipment lists—waiting for raking diagonal light that carves depth across stone relief and warms interior oak joinery naturally.',
    ],
    imageUrl: VOSCOMO_ASSETS.stillArchitecture,
  },
  {
    id: 'jrn-03',
    slug: 'designing-with-restraint-swiss-grids-and-purposeful-orange',
    title: 'Designing With Restraint: Obsidian, Architectural Grey & Purposeful Orange',
    category: 'Design Principles',
    date: 'December 2026',
    readTime: '3 min read',
    isSample: true,
    published: true,
    excerpt:
      'Establishing a color and typographic discipline where accent color appears only at moments of intentional action.',
    body: [
      'Color loses authority when applied everywhere. Within the VOSCOMO visual system, #0B0B0B Obsidian and #EAEAEA Architectural Grey carry structural calm across cinema, still, and print surfaces.',
      'Burnt Orange (#FF4D00) is reserved strictly for moments of orientation and conversion—guiding attention cleanly without visual noise.',
    ],
    imageUrl: VOSCOMO_ASSETS.designMonograph,
  },
  {
    id: 'jrn-04',
    slug: 'voscomo-fashion-architectural-notes-on-future-form',
    title: 'VOSCOMO Fashion: Architectural Notes on Future Form',
    category: 'Fashion Development',
    date: 'December 2026',
    readTime: '3 min read',
    isSample: true,
    published: true,
    excerpt:
      'Preparing a disciplined editorial foundation for VOSCOMO’s upcoming clothing venture before a single garment enters production.',
    body: [
      'VOSCOMO Fashion is intentionally positioned as an upcoming venture. Rather than rushing into generic merchandise, we are building the visual grammar, collection numbering (VOSCOMO 01, VOSCOMO 02, VOSCOMO Archive), and campaign aesthetics first.',
      'When physical garments are ready, they will enter a house already defined by proportion, fabric weight, and photographic rigor.',
    ],
    imageUrl: VOSCOMO_ASSETS.fashionEditorial,
  },
];
