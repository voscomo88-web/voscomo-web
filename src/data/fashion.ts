import { VOSCOMO_ASSETS } from '../lib/media';

export interface CollectionArchitecture {
  code: string;
  title: string;
  status: string;
  summary: string;
  focusAreas: string[];
}

export const FASHION_COLLECTION_SYSTEM: CollectionArchitecture[] = [
  {
    code: 'VOSCOMO 01',
    title: 'INITIAL COLLECTION',
    status: 'Architectural Concept · In Development',
    summary:
      'The foundational wardrobe study exploring heavy architectural silhouettes, disciplined monochrome textiles, and sculptural tailoring.',
    focusAreas: ['Signature Outerwear', 'Structured Knitwear', 'Editorial Campaign Film'],
  },
  {
    code: 'VOSCOMO 02',
    title: 'FUTURE COLLECTION',
    status: 'Planned Expansion',
    summary:
      'Second-phase material exploration expanding into refined everyday uniforms, modular accessories, and limited-edition studio capsules.',
    focusAreas: ['Premium Streetwear', 'Leather & Hardware Accents', 'Lookbook Monograph'],
  },
  {
    code: 'VOSCOMO ARCHIVE',
    title: 'PAST COLLECTIONS',
    status: 'Future Retrospective System',
    summary:
      'A permanent visual ledger documenting past seasonal releases, pattern studies, fabric provenance, and campaign photography.',
    focusAreas: ['Lookbook Preservation', 'Pattern Lineage', 'Campaign Stills'],
  },
];

export const FASHION_PILLARS = [
  'Original Clothing Collections',
  'Premium Streetwear',
  'Editorial Fashion Campaigns',
  'Curated Lookbooks',
  'Limited-Edition Releases',
  'Signature Garments & Accessories',
];

export const FASHION_VISUAL_PLATES = [
  {
    id: 'fash-plate-01',
    title: 'Architectural Coat Study — Concrete Gallery',
    caption: 'Concept visual direction plate exploring silhouette tension and matte wool drape.',
    imageUrl: VOSCOMO_ASSETS.fashionEditorial,
  },
  {
    id: 'fash-plate-02',
    title: 'Classical Form Reference — Marble Drapery',
    caption: 'Structural fold study informing future garment geometry and tonal balance.',
    imageUrl: VOSCOMO_ASSETS.statueReference,
  },
];
