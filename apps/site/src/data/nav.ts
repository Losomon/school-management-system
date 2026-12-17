export interface NavItem {
  label: string;
  to: string;
  children?: { label: string; to: string; hint?: string }[];
}

/** Primary navigation. Keep it short: eight links and one call to action. */
export const NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'About Us',
    to: '/about/',
    children: [
      { label: 'Our story', to: '/about/#story', hint: 'How the academy began' },
      { label: 'Our founder', to: '/about/#founder', hint: 'Pastor Jennifer Jomo' },
      { label: 'Vision and values', to: '/about/#vision', hint: 'What we stand for' },
      { label: 'Safeguarding', to: '/safeguarding/', hint: 'Keeping every learner safe' },
    ],
  },
  {
    label: 'Academics',
    to: '/academics/',
    children: [
      { label: 'Our approach', to: '/academics/#approach' },
      { label: 'The CBC journey', to: '/academics/#journey' },
      { label: 'Learning areas', to: '/academics/#areas' },
    ],
  },
  { label: 'Student Life', to: '/student-life/' },
  { label: 'Facilities', to: '/facilities/' },
  { label: 'News & Events', to: '/news/' },
  { label: 'Gallery', to: '/gallery/' },
  { label: 'Contact', to: '/contact/' },
];
export const CTA = { label: 'Admissions', to: '/admissions/' };

export const FOOTER_LINKS = {
  explore: [
    { label: 'About Us', to: '/about/' },
    { label: 'Academics', to: '/academics/' },
    { label: 'Student Life', to: '/student-life/' },
    { label: 'Facilities', to: '/facilities/' },
  ],
  community: [
    { label: 'News & Events', to: '/news/' },
    { label: 'Gallery', to: '/gallery/' },
    { label: 'Admissions', to: '/admissions/' },
    { label: 'Contact', to: '/contact/' },
  ],
  legal: [
    { label: 'Safeguarding', to: '/safeguarding/' },
    { label: 'Privacy Policy', to: '/privacy/' },
    { label: 'Terms of Service', to: '/terms/' },
  ],
};
