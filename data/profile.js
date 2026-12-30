// ALL the text of the portfolio lives in this file.
// Change the name, experience, projects and skills here. Nothing else needs to change.

export const PROFILE = {
  name: 'Dipesh Joshi',
  initials: 'DJ',
  role: 'Frontend Developer',
  location: 'Ahmedabad, Gujarat',
  email: 'dipeshj2310@gmail.com',
  status: 'Open to work',
  statusNote: 'Full-time · Remote · Freelance',
  socials: [
    { label: 'GitHub', handle: '@dipeshjoshi4', href: 'https://github.com/dipeshjoshi4' },
    { label: 'X', handle: '@DipeshJ2310', href: 'https://x.com/DipeshJ2310' },
  ],
};

export const SECTIONS = {
  home: {
    title: 'Ready for lift-off',
    quest: { title: 'Back to base', sub: 'Where the trip starts' },
    bullets: [
      'I’m Dipesh Joshi, a frontend developer who builds fast, friendly interfaces with React and Next.js.',
      'I like the part of the job where a rough idea turns into something people can click, break and enjoy.',
    ],
  },

  about: {
    title: 'A little about the pilot',
    quest: { title: 'Meet the pilot', sub: 'A little about me' },
    paragraphs: [
      'I started with plain HTML and CSS, making small pages for local shops. One of them asked for a booking form, and that form is how I met JavaScript.',
      'Today I work mostly in React. I care about clean components, layouts that hold up on a small phone, and pages that load before you lose patience.',
      'Away from the keyboard I play cricket badly, drink too much chai and read about how browsers work.',
    ],
    facts: [
      { label: 'Based in', value: 'Ahmedabad, Gujarat' },
      { label: 'Focus', value: 'React · Next.js · UI' },
      { label: 'Languages', value: 'English · Hindi · Gujarati' },
      { label: 'Fuel', value: 'Masala chai' },
    ],
  },

  skills: {
    title: 'The toolkit',
    quest: { title: 'Open the toolkit', sub: 'Web, UI and tooling' },
    groups: [
      { name: 'Core', items: ['HTML', 'CSS', 'JavaScript (ES6+)', 'TypeScript'] },
      { name: 'Frameworks', items: ['React', 'Next.js', 'Redux Toolkit', 'Zustand', 'React Router'] },
      { name: 'Styling & motion', items: ['Tailwind CSS', 'Sass', 'GSAP', 'Framer Motion', 'Three.js'] },
      { name: 'Data', items: ['REST APIs', 'Axios', 'React Query', 'Firebase', 'MongoDB'] },
      { name: 'Tools', items: ['Git & GitHub', 'Vite', 'Figma', 'Vercel', 'Chrome DevTools'] },
    ],
  },

  journal: {
    title: 'Notes from the observatory',
    quest: { title: 'Read the journal', sub: 'What I am learning' },
    posts: [
      {
        title: 'What useEffect is really for',
        date: 'Oct 2026',
        read: '5 min',
        text: 'Most of my early bugs came from using effects for things that were not effects. Here is the rule I follow now.',
      },
      {
        title: 'Making a layout that survives a 320px phone',
        date: 'Sep 2026',
        read: '4 min',
        text: 'Fluid type, min() and clamp(), and why I stopped writing so many breakpoints.',
      },
      {
        title: 'My first week with Three.js',
        date: 'Aug 2026',
        read: '6 min',
        text: 'Cameras, lights and the mistakes that gave me a black screen for two days.',
      },
      {
        title: 'Server components, explained to myself',
        date: 'Jul 2026',
        read: '7 min',
        text: 'Notes I wrote while moving a small app to the Next.js app router.',
      },
    ],
    learning: ['System design basics', 'Testing with Vitest', 'Web performance'],
  },

  contact: {
    title: 'Send a signal',
    quest: { title: 'Send a signal', sub: 'Something good starts here' },
    paragraphs: [
      'Have a role, a project or just a question? The station is always listening, and I reply within a day.',
    ],
  },
};
