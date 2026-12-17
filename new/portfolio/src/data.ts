export const profile = {
  name: "Ankit Kumar",
  initials: "AK",
  title: "Full Stack Mentor, Senior Curriculum Engineer",
  location: "Bangalore, India",
  availability: "Open to Mentorship & Full-Stack Engineering Roles",
  email: "ankit8287670719@gmail.com",
  phone: "+91 83688 00394",
  whatsapp: "918368800394",
  github: "https://github.com/Ankitkumar-018",
  githubSecondary: "https://github.com/Ankitkumar-tech",
  linkedin: "https://www.linkedin.com/in/ankitkumar9053/",
  summary:
    "Senior Curriculum Engineer and full-stack developer with 4+ years of combined industry and training experience at Masai School. Mentored 6,000+ learners — including institutional cohorts at IIT Mandi and IIT Guwahati — and delivered 200+ live online sessions, sustaining a 4.8/5 rating. Builds and ships the same technology he teaches: LMS platforms serving 20,000+ users in React, TypeScript, Node.js and MongoDB, alongside Python and prompt engineering for AI-assisted development.",
};

export const heroBadges = [
  { label: "Full-Stack Web Dev", icon: "shield" as const },
  { label: "Curriculum & Mentorship", icon: "shield" as const },
  { label: "AI-Assisted Development", icon: "shield" as const },
];

export const stats = [
  { value: "6,000+", label: "Learners Mentored" },
  { value: "200+", label: "Live Sessions Delivered" },
  { value: "4.8/5", label: "Avg. Session Rating" },
  { value: "20,000+", label: "Users on Platforms Built" },
];

export const skillGroups = [
  {
    category: "Programming & Frameworks",
    icon: "code" as const,
    items: [
      { name: "JavaScript / TypeScript", level: "Expert", pct: 95 },
      { name: "React & Redux Toolkit", level: "Expert", pct: 92 },
      { name: "Node.js & Express.js", level: "Advanced", pct: 88 },
      { name: "MongoDB & Mongoose", level: "Advanced", pct: 85 },
    ],
  },
  {
    category: "Mentorship & Teaching",
    icon: "briefcase" as const,
    items: [
      { name: "Live Session Delivery", level: "Expert", pct: 96 },
      { name: "Curriculum Design", level: "Expert", pct: 93 },
      { name: "Code Review & Debugging", level: "Expert", pct: 90 },
      { name: "Career & Interview Guidance", level: "Advanced", pct: 88 },
    ],
  },
  {
    category: "Python, AI & Tools",
    icon: "cpu" as const,
    items: [
      { name: "Python", level: "Proficient", pct: 80 },
      { name: "Prompt Engineering", level: "Advanced", pct: 85 },
      { name: "GraphQL & REST APIs", level: "Advanced", pct: 87 },
      { name: "Git, GitHub & Postman", level: "Expert", pct: 92 },
    ],
  },
];

export const experience = [
  {
    org: "Masai School",
    location: "Bangalore, India",
    period: "Apr 2022 – Present",
    role: "Senior Curriculum Engineer",
    subroles: "Software Engineer · Instructional Associate",
    current: true,
    note: "Delivery partner for IIT Mandi, IIT Guwahati and IIT Roorkee",
    highlights: [
      "Mentored 6,000+ learners through the full-stack development track — guiding projects, assignments and debugging sessions from first commit to deployment.",
      "Delivered 200+ live online sessions covering JavaScript, React, TypeScript, Node.js, MongoDB and Python, consistently rated 4.8/5.",
      "Designed and maintained industry-aligned curriculum, translating current hiring requirements into structured, practical learning paths.",
      "Built course materials, dynamic assignments, quizzes and capstone projects, raising learner engagement and comprehension by 15%.",
      "Engineered and maintained LMS dashboard interfaces in React and TypeScript for a platform serving 20,000+ users.",
      "Shipped real-time notifications with RTK Query, lifting user engagement by 40%.",
      "Built admin modules for user accounts, course content and notifications, cutting administrative effort by 40%.",
      "Delivered OTP-based authentication, Aadhaar validation and centralised error handling across the platform.",
    ],
  },
  {
    org: "Italian Collar",
    location: "Independent",
    period: "Ongoing",
    role: "Founder",
    subroles: "Direct-to-Consumer Apparel Brand",
    current: false,
    note: "Hand-coded storefront, no page-builder platform",
    highlights: [
      "Runs an independent D2C apparel brand alongside a full-time role — hand-coded the storefront end to end.",
      "Owns catalogue, payments, order flow, fulfilment and customer support end-to-end.",
      "Brings learners first-hand context on shipping and maintaining a real product with real users.",
    ],
  },
];

export const projects = [
  {
    name: "Masai School LMS",
    category: "EdTech Platform",
    tagline: "Learning platform for 20,000+ students and staff",
    description:
      "Admin modules, course and event creation, assessment platform integration, report generation and student onboarding.",
    tech: ["React", "TypeScript", "Chakra UI", "Node.js", "Express", "MongoDB", "Mongoose"],
  },
  {
    name: "Level Up",
    category: "Interview Prep",
    tagline: "Learning and interview-preparation platform",
    description:
      "Built the home, interview, hiring, referral and assessment pages, with Google Calendar and Zoom integration for live sessions.",
    tech: ["React", "Redux Toolkit", "Context API", "React Router", "GraphQL", "Tailwind CSS"],
  },
  {
    name: "AnkitBlogs",
    category: "Content Platform",
    tagline: "Responsive blogging platform",
    description:
      "Authentication, admin panel, advanced search, protected routes, code-editor plugins and a comment system.",
    tech: ["React", "Context API", "Firebase", "Tailwind CSS", "Material UI"],
  },
];

export const education = [
  { degree: "B.Sc. Computer Science", school: "MDU University", period: "" },
  { degree: "Full Stack Web Development", school: "Masai School, Bangalore", period: "Sep 2021" },
];

export const certifications = [
  "Full Stack Developer Certificate — Masai School",
  "JavaScript (Intermediate) Certificate — HackerRank",
  "3-Star JavaScript — HackerRank",
  "500+ DSA problems solved — Masai OJ",
  "Author of check-online-user-status, a published npm package",
];

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];
