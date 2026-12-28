import type { SampleScenario } from './types';

export const DEMO_REQUEST_TEXT =
  'Create a modern business website with all important features as soon as possible.';

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'vague-business-website',
    title: 'Vague Business Website',
    badge: 'Vague',
    context: 'Default demo request',
    projectType: 'Website Redesign',
    rawText: DEMO_REQUEST_TEXT,
  },
  {
    id: 'detailed-portfolio',
    title: 'Detailed Portfolio Website',
    badge: 'Detailed',
    context: 'Clear scope with minor gaps',
    projectType: 'Website Redesign',
    rawText: `Build a 5-page architecture portfolio website featuring Home, Selected Projects, Project Detail, About, and Contact pages. Use a light editorial background with dark charcoal typography and high-resolution project galleries that lazy-load smoothly on desktop and mobile.

Each project detail page must show location, completion year, floor area, client type, and an image carousel with keyboard navigation. The Contact page should include a validated inquiry form sending submissions to our studio email.

Our team will provide all final project photographs, captions, and biography copy before development begins. Launch target is 8 weeks after kickoff, and final sign-off will be completed by the principal architect across two scheduled review rounds.`,
  },
  {
    id: 'mobile-app',
    title: 'Mobile Application Request',
    badge: 'Mobile',
    context: 'Product MVP notes',
    projectType: 'Mobile App',
    rawText: `We need a mobile app for field technicians inspecting solar panels out in rural sites where cell signal drops frequently. Technicians should open an assigned checklist, mark pass or fail items, attach photos of damaged panels, and capture a signature.

When the device reconnects to Wi-Fi, inspections should sync automatically to an operations dashboard where managers can export PDF reports. We want both iOS and Android eventually, though most leads currently carry iPads. Login should work simply with email/password or our existing company directory. Aiming to pilot with about 12 technicians in Q3.`,
  },
  {
    id: 'contradictory-request',
    title: 'Contradictory Client Request',
    badge: 'Conflict',
    context: 'Conflicting asks to detect',
    projectType: 'Web Application',
    rawText: `We want a minimalist single-page website with almost zero text and ultra-fast loading under 1 second. At the same time, include an interactive 3D product viewer, full video backgrounds on every section, a 10-page documentation center, live chat, and multilingual support for 5 languages.

Keep the project strictly fixed-budget and super low cost, and launch everything completely finished by the end of next week. Also, do not allow users to log in anywhere, because we want zero accounts—except clients must sign in to view their private invoices and billing history.`,
  },
];

export const PROJECT_TYPES = [
  'Website Redesign',
  'Web Application',
  'Mobile App',
  'Brand & Content',
  'Internal Tool',
  'Other',
];
