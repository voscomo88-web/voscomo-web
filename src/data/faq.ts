export interface WorkflowStep {
  step: string;
  title: string;
  summary: string;
  deliverable: string;
}

export const THREE_STEP_WORKFLOW: WorkflowStep[] = [
  {
    step: '01',
    title: 'Discovery & Concept',
    summary:
      'We align on your visual goals, target audience, locations, shot list, and delivery timeline via WhatsApp or studio call before shoot day.',
    deliverable: 'Creative Brief & Moodboard',
  },
  {
    step: '02',
    title: 'Production & Direction',
    summary:
      'On-location capture or studio design build with intentional lighting, stable framing, and real-time art direction for unmistakable craft.',
    deliverable: 'Directed Shoot & Design Drafts',
  },
  {
    step: '03',
    title: 'Post-Production & Delivery',
    summary:
      'Editorial pacing, color grading, sound design, retouching, and final web/print exports delivered cleanly in an easy-to-download gallery.',
    deliverable: 'Graded Masters & Download Links',
  },
];

export interface StudioFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STUDIO_FAQ_ITEMS: StudioFaqItem[] = [
  {
    id: 'turnaround',
    question: 'What are your typical turnaround times?',
    answer:
      'Portrait sessions deliver within 2–4 business days. School and event coverage typically ships within 3–5 business days, while full brand commercials and custom visual identity systems take 7–21 business days depending on scope. Express 48-hour delivery can be arranged on booking.',
  },
  {
    id: 'raw-vs-edited',
    question: 'Do you deliver raw files or edited finals?',
    answer:
      'Every booking includes high-resolution, color-graded and retouched final deliverables optimized for print, social media, and large screens. Unedited raw photo or video archives are not part of standard packages to protect quality consistency, though licensed raw selects can be added upon request.',
  },
  {
    id: 'kenya-coverage',
    question: 'Do you cover schools and events across Kenya?',
    answer:
      'Yes. VOSCOMO travels nationwide across Kenya for school events, sports days, graduation ceremonies, hospitality launches, and commercial productions. Travel and accommodation outside our primary studio base are quoted transparently upfront inside your project brief.',
  },
  {
    id: 'deposit-booking',
    question: 'What are your deposit and booking terms?',
    answer:
      'A 50% booking deposit locks in your shoot date and pre-production slot, with the remaining 50% due before final high-resolution master delivery. We accept mobile money (M-Pesa), bank transfer, and international USD settlement.',
  },
];
