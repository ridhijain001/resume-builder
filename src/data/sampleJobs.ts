import { Job } from '../types';

export const SAMPLE_JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Senior Frontend Engineer (Next.js)',
    company: 'Vercel',
    logoBg: 'bg-black text-white',
    logoText: 'V',
    location: 'Remote (US/Canada)',
    locationType: 'Remote',
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    salaryRange: '$150,000 - $180,000',
    educationRequirement: 'Bachelors',
    requiredSkills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GraphQL', 'Performance Optimization'],
    description: `We are looking for a Senior Frontend Engineer to join our core framework team at Vercel. In this role, you will help design, develop, and optimize the next generation of Next.js and frontend infrastructure.

Key Responsibilities:
- Build, test, and deploy robust web interfaces using React and Next.js.
- Optimize frontend codebases for maximum runtime performance, layout stability, and SEO efficiency.
- Work closely with designers and product managers to deliver polished, high-fidelity developer dashboards.
- Mentor junior and mid-level engineers on frontend architecture and modern web standards.

Requirements:
- 5+ years of software engineering experience specializing in modern JavaScript frameworks.
- Deep expertise in React, TypeScript, and semantic HTML/CSS layouts.
- Excellent communication skills and experience working in fully remote, highly collaborative teams.`
  },
  {
    id: 'job-2',
    title: 'Full Stack Engineer (Node.js & React)',
    company: 'Linear',
    logoBg: 'bg-violet-600 text-white',
    logoText: 'L',
    location: 'Remote (Worldwide)',
    locationType: 'Remote',
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    salaryRange: '$140,000 - $175,000',
    educationRequirement: 'Any',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'GraphQL', 'AWS', 'WebSockets'],
    description: `Linear is seeking a Senior Full Stack Engineer to lead product-driven initiatives across our real-time issue tracking platform. You will build highly responsive web applications that feel instantaneous.

Key Responsibilities:
- Design and implement end-to-end features using React, TypeScript, and Node.js.
- Optimize database schemas and write efficient SQL queries in PostgreSQL.
- Maintain real-time sync systems using WebSockets and conflict-free replicated data types.
- Maintain AWS cloud infrastructure, ensuring low latency and high availability.

Requirements:
- Strong proficiency in TypeScript across both client and server stacks.
- Proven experience engineering real-time data sync, state management, or offline-first architectures.
- Passion for crafting minimalist, keyboard-navigable, and ultra-fast user interfaces.`
  },
  {
    id: 'job-3',
    title: 'Backend API Developer (Go/Node)',
    company: 'Stripe',
    logoBg: 'bg-indigo-600 text-white',
    logoText: 'S',
    location: 'San Francisco, CA',
    locationType: 'Hybrid',
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    salaryRange: '$180,000 - $215,000',
    educationRequirement: 'Bachelors',
    requiredSkills: ['Node.js', 'Go', 'SQL', 'Redis', 'REST APIs', 'System Design', 'Docker'],
    description: `Stripe's payment platforms handle trillions of operations. We are looking for an experienced Backend Engineer to scale our transactional APIs and fraud detection pipelines.

Key Responsibilities:
- Build and maintain highly secure, resilient payment endpoints in Go and Node.js.
- Write complex, performant SQL queries and orchestrate distributed Redis caching.
- Architect high-throughput distributed systems capable of surviving server outages with minimal data loss.
- Collaborate with product and compliance teams to launch localized payment gateways worldwide.

Requirements:
- 6+ years of backend engineering, preferably in financial tech, distributed systems, or high-traffic consumer web.
- Advanced SQL optimization, database clustering, and message queue experience.
- Solid understanding of cybersecurity standards, OAuth protocols, and data encryption.`
  },
  {
    id: 'job-4',
    title: 'Junior Web Developer',
    company: 'Shopify',
    logoBg: 'bg-emerald-600 text-white',
    logoText: 'S',
    location: 'Remote (USA)',
    locationType: 'Remote',
    jobType: 'Full-time',
    experienceLevel: 'Entry',
    salaryRange: '$75,000 - $95,000',
    educationRequirement: 'Bachelors',
    requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'UI/UX'],
    description: `Join Shopify's merchant success engineering team as a Junior Web Developer. You will help build and customize stunning, high-converting online storefront templates for millions of business owners globally.

Key Responsibilities:
- Implement responsive, pixel-perfect layouts using HTML, CSS, and modern JavaScript.
- Build theme widgets and interactive checkout configurations using React.
- Debug cross-browser rendering discrepancies and optimize mobile loading speeds.
- Learn Shopify's templating engine (Liquid) and customize merchant store themes.

Requirements:
- 1-2 years of frontend experience or completion of an accredited computer science degree/bootcamp.
- Fluent in vanilla JavaScript, CSS custom properties, and grid/flexbox layouts.
- Basic familiarity with Git version control, GitHub workflows, and responsive UI/UX principles.`
  },
  {
    id: 'job-5',
    title: 'Python & AI Engineer',
    company: 'Scale AI',
    logoBg: 'bg-sky-500 text-white',
    logoText: 'S',
    location: 'San Francisco, CA',
    locationType: 'On-site',
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    salaryRange: '$190,000 - $230,000',
    educationRequirement: 'Masters',
    requiredSkills: ['Python', 'PyTorch', 'Machine Learning', 'Docker', 'AWS', 'SQL'],
    description: `Scale AI is building the data engine for AI. We are looking for a Python and AI Engineer to design training pipelines and deploy state-of-the-art vision and language models.

Key Responsibilities:
- Build and scale distributed training pipelines using Python, PyTorch, and AWS.
- Containerize and orchestrate model inference microservices with Docker.
- Design database queries to manage and slice millions of training dataset samples.
- Collaborate with research scientists to convert bleeding-edge models into production APIs.

Requirements:
- Master's degree in Computer Science, Machine Learning, or equivalent experience.
- Strong Python developer background with deep PyTorch, NumPy, and Pandas skills.
- Experience with large-scale cloud architectures, container orchestration, or data engineering tools.`
  },
  {
    id: 'job-6',
    title: 'Mobile App Engineer (React Native)',
    company: 'Airbnb',
    logoBg: 'bg-rose-500 text-white',
    logoText: 'A',
    location: 'Seattle, WA',
    locationType: 'Hybrid',
    jobType: 'Contract',
    experienceLevel: 'Mid',
    salaryRange: '$100 - $125 / hr',
    educationRequirement: 'Any',
    requiredSkills: ['React Native', 'React', 'TypeScript', 'iOS', 'Android', 'REST APIs'],
    description: `We are seeking a Mobile Engineer experienced in React Native to refine the booking and messaging experiences in our flagship iOS and Android applications.

Key Responsibilities:
- Build and polish cross-platform UI interactions and native bridges using React Native and TypeScript.
- Optimize app launch, list rendering performance, and offline sync mechanics.
- Collaborate with native iOS and Android infrastructure groups to inject React Native widgets.
- Write robust unit tests and handle deployment to App Store Connect and Google Play Console.

Requirements:
- 3+ years of professional mobile app engineering, with at least 1.5 years dedicated to React Native.
- Strong TypeScript foundation with a deep understanding of React Hooks and state containers.
- Experience with mobile performance debugging tools, memory leak tracking, and App Store guidelines.`
  },
  {
    id: 'job-7',
    title: 'DevOps & Infrastructure Architect',
    company: 'Supabase',
    logoBg: 'bg-emerald-500 text-white',
    logoText: 'S',
    location: 'London, UK',
    locationType: 'Remote',
    jobType: 'Full-time',
    experienceLevel: 'Senior',
    salaryRange: '$130,000 - $165,000',
    educationRequirement: 'Any',
    requiredSkills: ['PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
    description: `Supabase is an open-source Firebase alternative. We need an Infrastructure Architect to design and scale the serverless database provisioning backend.

Key Responsibilities:
- Define and scale Infrastructure as Code using Terraform across AWS and other clouds.
- Maintain and scale container clusters with Kubernetes and Docker.
- Engineer safe, zero-downtime replication, backup, and restore routines for Postgres databases.
- Architect automated continuous integration and continuous deployment pipelines (CI/CD).

Requirements:
- Deep administrative knowledge of PostgreSQL (clustering, WAL replication, query optimization).
- Hands-on, production experience maintaining large-scale Kubernetes clusters.
- Fluent in scripting (Go, Python, Bash) to automate infrastructure provisioning tasks.`
  },
  {
    id: 'job-8',
    title: 'Data Platform Engineer',
    company: 'Databricks',
    logoBg: 'bg-orange-500 text-white',
    logoText: 'D',
    location: 'New York, NY',
    locationType: 'On-site',
    jobType: 'Full-time',
    experienceLevel: 'Mid',
    salaryRange: '$140,000 - $165,000',
    educationRequirement: 'Bachelors',
    requiredSkills: ['Python', 'SQL', 'Spark', 'AWS', 'Big Data', 'Docker'],
    description: `Databricks is the lakehouse company. We are seeking a Data Engineer to construct reliable real-time analytics platforms and help our enterprise customers tap into big data datasets.

Key Responsibilities:
- Design, optimize, and maintain data ingestion and ETL workflows using Python, SQL, and Apache Spark.
- Collaborate with cloud teams to safely configure AWS and Azure data buckets and clusters.
- Containerize data tooling and ETL jobs using Docker.
- Monitor pipeline integrity, resolve schema deviations, and optimize massive query performance.

Requirements:
- Bachelor's in CS, Mathematics, or Data Science, plus 3+ years of data engineering.
- Fluent in Python and SQL with hands-on Spark, Hadoop, or Kafka cluster experience.
- Experience building cloud data lakes, structuring data catalogs, and performance tuning SQL.
`
  },
  {
    id: 'job-9',
    title: 'Product UI & CSS Developer',
    company: 'Canva',
    logoBg: 'bg-gradient-to-tr from-sky-400 to-indigo-500 text-white',
    logoText: 'C',
    location: 'Sydney, Australia',
    locationType: 'Hybrid',
    jobType: 'Part-time',
    experienceLevel: 'Mid',
    salaryRange: '$60,000 - $80,000',
    educationRequirement: 'Any',
    requiredSkills: ['CSS', 'HTML', 'JavaScript', 'React', 'UI/UX', 'Figma'],
    description: `We are seeking a dedicated frontend UI Developer who is deeply passionate about CSS, visual transitions, and making interfaces delightful. You will work on Canva's creator templates.

Key Responsibilities:
- Build beautiful, pixel-perfect user interface components from complex Figma specifications.
- Structure responsive and accessible layout grids, flexboxes, and web animations.
- Collaborate with design systems engineering to refine reusable React UI component packages.
- Ensure cross-browser safety, WCAG accessibility, and standard layout rendering.

Requirements:
- 3+ years of web engineering specializing in responsive layouts, CSS modules, Tailwind, or styled primitives.
- Strong eye for detail, spacing rhythms, color schemes, typography, and motion timing.
- Fluent in JavaScript and React, with a deep understanding of DOM nodes and CSS rendering flows.`
  }
];
