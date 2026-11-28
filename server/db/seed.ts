/**
 * Idempotent seed script for Neon Serverless PostgreSQL.
 * Populates default editorial tags and 30 BlogPress sample articles.
 */
import 'dotenv/config'
import { randomBytes, scryptSync } from 'node:crypto'
import { neon } from '@neondatabase/serverless'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

const DEFAULT_TAGS = [
  { name: 'Announcement', slug: 'announcement' },
  { name: 'Informatics', slug: 'informatics' },
  { name: 'Events', slug: 'events' },
  { name: 'Workshop', slug: 'workshop' },
  { name: 'Alumni', slug: 'alumni' },
  { name: 'Campus', slug: 'campus' },
] as const

const SAMPLE_BLOGS = [
  {
    title: 'Announced: Informatics — Introducing REGENETICS 2026',
    description:
      "We're ecstatic to share that PUMA Informatics Regeneration 2025 is almost here! Prepare to join PUMA Informatics as we soon welcome new members! Stay tuned for updates and be among the first to embark on this thrilling adventure with us!",
    content:
      "We're ecstatic to share that PUMA Informatics Regeneration 2025 is almost here! Prepare to join PUMA Informatics as we soon welcome new members. Across workshops, mentorship tracks, and community showcases, REGENETICS 2026 opens the door for incoming students to collaborate, build, and lead within Informatics.",
    imageUrl: '',
    tags: ['Announcement', 'Informatics'],
  },
  {
    title: 'Event Highlights — Tech Fair 2025',
    description:
      'Our recent Tech Fair gathered hundreds of enthusiasts exploring the future of AI, robotics, and informatics. Check out the snapshots and key takeaways!',
    content:
      'Our recent Tech Fair gathered hundreds of students, faculty, and industry guests exploring the future of AI, robotics, and software engineering. Teams demonstrated live prototypes, exchanged ideas with alumni mentors, and celebrated hands-on innovation across campus.',
    imageUrl: '',
    tags: ['Events', 'Informatics'],
  },
  {
    title: 'Member Achievements — Top Hackathon Winners',
    description:
      'Congratulations to our Informatics team for securing the top prize at the National Hackathon 2025. Their innovation in smart health monitoring is truly groundbreaking.',
    content:
      'Congratulations to our Informatics team for securing the top prize at the National Hackathon 2025. Built over 36 hours, their smart health monitoring platform combines low-latency telemetry with accessible mobile alerts designed for community clinics.',
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Workshops Incoming: Master Flutter',
    description:
      'Ready to level up your mobile dev skills? Our upcoming Flutter workshops will guide you from basic widgets to deploying your own app.',
    content:
      'Ready to level up your mobile development skills? Our upcoming multi-part Flutter workshop series walks through reactive state management, clean UI architecture, API integration, and shipping cross-platform builds.',
    imageUrl: '',
    tags: ['Workshop', 'Informatics'],
  },
  {
    title: 'Behind the Scenes — Informatics Board 2025',
    description:
      'Meet the dedicated minds driving our organization forward. From event planning to partnerships, they keep the gears turning.',
    content:
      'Meet the dedicated minds driving our organization forward. From technical workshops and editorial publishing to external partnerships, the Informatics Board coordinates every initiative so student voices and projects thrive.',
    imageUrl: '',
    tags: ['Campus', 'Informatics'],
  },
  {
    title: 'Upcoming Elections: Shape the Future',
    description:
      "It's almost time for new leadership! Get involved and have your say in who will guide Informatics through 2026.",
    content:
      "It's almost time for new leadership! Review candidate manifestos, join the open town hall Q&A, and cast your vote to shape the direction of Informatics through 2026.",
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Alumni Spotlight: Innovating in the Industry',
    description:
      'Our alumni continue to shine. Learn how past Informatics members are pushing boundaries in tech companies worldwide.',
    content:
      'Our alumni continue to shine across global engineering teams and startups. In this spotlight, former Informatics editors and builders share career lessons, technical advice, and what still connects them to campus.',
    imageUrl: '',
    tags: ['Alumni', 'Informatics'],
  },
  {
    title: 'Workshop Recap: Full-Stack Web Apps with Nuxt and TypeScript',
    description:
      'Over 80 students built and deployed type-safe full-stack apps during our weekend Nuxt and TypeScript hands-on clinic.',
    content:
      'During Saturday\'s full-stack clinic, participants walked through file-based routing, Nitro API handlers, schema validation with Zod, and server-side rendering in Nuxt. Mentors stayed after the lab to review student repositories and discuss deployment patterns for serverless hosting.',
    imageUrl: '',
    tags: ['Workshop', 'Informatics'],
  },
  {
    title: 'Open Call: Student Speakers for Informatics Lightning Talks',
    description:
      'Have a side project, research insight, or engineering story to share? Submit your 7-minute talk proposal before Friday.',
    content:
      'Informatics Lightning Talks returns next month with a relaxed, fast-paced format designed for first-time and seasoned student speakers alike. Topics can range from compiler quirks and home-lab automation to lessons learned shipping a capstone app.',
    imageUrl: '',
    tags: ['Announcement', 'Events'],
  },
  {
    title: 'Deep Dive: PostgreSQL Indexing and Query Plans for Beginners',
    description:
      'Learn how B-tree indexes, composite keys, and EXPLAIN ANALYZE help keep relational queries fast as datasets grow.',
    content:
      'Slow queries often start small and only surface when tables scale into thousands of rows. In this editorial guide, we unpack how PostgreSQL evaluates sequential scans versus index scans, why column order matters in composite indexes, and how to read query execution plans with confidence.',
    imageUrl: '',
    tags: ['Informatics', 'Workshop'],
  },
  {
    title: 'Campus Study Night: Finals Prep & Code Review Lounge',
    description:
      'Grab coffee, bring your algorithms problem sets, and pair with upperclassmen tutors in the Innovation Lab all week.',
    content:
      'Ahead of final exams, the Informatics Student Association is hosting late-evening study lounges equipped with whiteboards, peer mentors, and practice problem banks covering data structures, operating systems, and database design.',
    imageUrl: '',
    tags: ['Campus', 'Events'],
  },
  {
    title: 'Alumni Q&A: Transitioning from Campus Projects to Production Systems',
    description:
      'Three graduates share what surprised them most during their first year working on high-traffic backend services.',
    content:
      'Writing code that passes an assignment is very different from operating services with real users and on-call rotations. Our alumni panelists discussed observability, code review etiquette, writing clear incident postmortems, and how campus team projects prepared them for engineering collaboration.',
    imageUrl: '',
    tags: ['Alumni', 'Campus'],
  },
  {
    title: 'Cybersecurity Clinic: Practical Threat Modeling for Web Developers',
    description:
      'Hands-on session covering session cookies, password hashing, CSRF mitigation, and input validation fundamentals.',
    content:
      'Security works best when built into application architecture from day one rather than bolted on before release. Attendees audited sample web applications to spot broken authorization checks, unsafe query construction, and leaked server secrets.',
    imageUrl: '',
    tags: ['Workshop', 'Informatics'],
  },
  {
    title: 'Community Showcase: Open-Source Contributions Month',
    description:
      'Celebrating 42 merged pull requests submitted by Informatics students across documentation, tooling, and web frameworks.',
    content:
      'Throughout Open-Source Contributions Month, students teamed up to triage issues, write reproduction tests, and submit patches to widely used community libraries. Weekly office hours helped newcomers navigate git workflows and maintainer feedback.',
    imageUrl: '',
    tags: ['Events', 'Informatics'],
  },
  {
    title: 'New Lab Equipment: Robotics & Embedded Systems Bench Now Open',
    description:
      'Students can now reserve microcontrollers, logic analyzers, and sensor kits directly through the department lab portal.',
    content:
      'The upgraded hardware corner in Building C features twelve fully stocked soldering and testing stations alongside Raspberry Pi, ESP32, and lidar modules. Orientation sessions run every Tuesday afternoon for first-time lab users.',
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Design Systems 101: Bridging Engineering and Product Design',
    description:
      'How reusable tokens, accessible focus states, and typography scales speed up student product teams.',
    content:
      'When developers and designers share a common vocabulary of spacing, color contrast, and component states, shipping consistent interfaces becomes much faster. This workshop summary outlines practical habits for building lightweight design systems with Tailwind CSS.',
    imageUrl: '',
    tags: ['Workshop', 'Campus'],
  },
  {
    title: 'Annual Informatics Symposium 2026: Registration Now Live',
    description:
      'Reserve your seat for keynote talks, student research posters, and live engineering demos on campus this spring.',
    content:
      'Our flagship academic and industry gathering brings together faculty researchers, alumni founders, and undergraduate builders for a full day of talks and demos. Early registrants receive workshop priority and access to the afternoon networking fair.',
    imageUrl: '',
    tags: ['Announcement', 'Events'],
  },
  {
    title: 'From Intern to Full-Time Engineer: Resume & Portfolio Takeaways',
    description:
      'Alumni recruiters and senior engineers break down what makes student engineering portfolios stand out.',
    content:
      'Rather than listing dozens of frameworks, reviewers look for clear problem statements, measurable outcomes, and deployed projects with thoughtful READMEs. Here are the top portfolio patterns recommended during our spring career clinic.',
    imageUrl: '',
    tags: ['Alumni', 'Workshop'],
  },
  {
    title: 'Building Reliable REST APIs with Schema Validation',
    description:
      'Why runtime boundary validation prevents subtle bugs and keeps frontend and backend contracts aligned.',
    content:
      'TypeScript checks types at compile time, but network payloads arrive as untrusted runtime data. Using shared validation schemas lets teams enforce payload bounds, return actionable 400 responses, and share inferred DTO types across client and server.',
    imageUrl: '',
    tags: ['Informatics'],
  },
  {
    title: 'Campus Sustainability Hack: Smart Energy Dashboards',
    description:
      'Student teams partnered with facilities staff to prototype real-time classroom power and occupancy monitors.',
    content:
      'Over one energetic weekend, fourteen multidisciplinary teams analyzed anonymized campus energy logs and built interactive dashboards highlighting peak usage windows. Two winning prototypes will pilot in the engineering wing next semester.',
    imageUrl: '',
    tags: ['Events', 'Campus'],
  },
  {
    title: 'Docker & Local Dev Environments Without the Headaches',
    description:
      'A practical starter guide to containerizing databases, search engines, and background workers for group projects.',
    content:
      'Nothing stalls a student hackathon faster than inconsistent local setups across laptops. This guide explains how concise Compose files, health checks, and pinned image tags ensure every teammate boots the exact same stack in minutes.',
    imageUrl: '',
    tags: ['Workshop', 'Informatics'],
  },
  {
    title: 'Meet the Mentors: Freshman Onboarding Program 2026',
    description:
      'Senior students volunteer to guide incoming cohorts through coursework, club projects, and campus resources.',
    content:
      'Starting university in a fast-moving technical major can feel overwhelming. Our peer mentorship program pairs small groups of freshmen with experienced upperclassmen for monthly check-ins, code walkthroughs, and campus tours.',
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Alumni Stories: Founding a Developer Tools Startup',
    description:
      'Class of 2022 graduates reflect on validating customer pain points, shipping an MVP, and raising their first round.',
    content:
      'What began as a capstone CLI utility evolved into a developer productivity platform used by hundreds of small teams. The founders returned to campus to talk candidly about user interviews, pricing experiments, and balancing engineering with product discovery.',
    imageUrl: '',
    tags: ['Alumni', 'Events'],
  },
  {
    title: 'Introduction to Full-Text Search: Tokenizers, Ranking, and Facets',
    description:
      'Explore why simple LIKE queries fall short and how inverted indexes power fast, typo-tolerant article discovery.',
    content:
      'Readers expect instant, forgiving search experiences even when they misspell a term or filter by multiple tags. We compare SQL pattern matching against inverted indexes, BM25 relevance scoring, and field boosting strategies used in modern editorial apps.',
    imageUrl: '',
    tags: ['Informatics', 'Workshop'],
  },
  {
    title: 'Weekend Game Jam Recap: 48 Hours of Pixel Art and Shaders',
    description:
      'Check out the twelve playable browser games built around this year\'s mystery theme: "Signal Lost."',
    content:
      'Programmers, composers, and illustrators packed the auditorium for 48 hours of rapid prototyping, playtesting, and midnight pizza. All twelve submissions are archived on the club arcade page with source repositories open for exploration.',
    imageUrl: '',
    tags: ['Events', 'Campus'],
  },
  {
    title: 'Scholarship & Research Grant Deadlines for Fall 2026',
    description:
      'Key dates and application checklists for undergraduate research stipends and conference travel grants.',
    content:
      'Students planning independent research or aiming to present papers at national conferences can apply for departmental micro-grants this month. Faculty advisors are available during Friday drop-in hours to review draft proposals.',
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Automated Testing Habits That Save Teams Before Demos',
    description:
      'Focusing on high-leverage integration tests, type checks, and lint gates keeps student repositories healthy.',
    content:
      'Writing exhaustive tests under tight semester deadlines is hard, so choosing where to invest matters. This article outlines a pragmatic testing pyramid centered on boundary validation tests, core utility specs, and CI lint checks.',
    imageUrl: '',
    tags: ['Informatics', 'Workshop'],
  },
  {
    title: 'Alumni Roundtable: Careers in Data Engineering and ML Ops',
    description:
      'Hear how alumni build reliable data pipelines, monitor model drift, and collaborate with analytics teams.',
    content:
      'Beyond training notebooks, production machine learning depends heavily on clean ingestion pipelines, reproducible feature stores, and automated evaluation suites. Alumni engineers shared concrete roadmaps and coursework recommendations for interested students.',
    imageUrl: '',
    tags: ['Alumni', 'Informatics'],
  },
  {
    title: 'Campus Library & Tech Lounge Extended Hours Announced',
    description:
      'Quiet collaborative pods, dual-monitor desks, and fast charging lockers are now accessible until midnight.',
    content:
      'Following feedback from student council surveys, the university library has expanded evening access to its collaborative coding wing. Group rooms can be booked up to seven days ahead with a valid student ID.',
    imageUrl: '',
    tags: ['Announcement', 'Campus'],
  },
  {
    title: 'Editorial Retrospective: Building BlogPress for Our Community',
    description:
      'How our student publication evolved into a fast, searchable editorial platform powered by Nuxt and Neon.',
    content:
      'BlogPress started as a simple bulletin board for department news and grew into a full-stack publishing hub for announcements, workshop guides, and alumni stories. We look back at the architecture choices, lessons learned, and upcoming roadmap for contributors.',
    imageUrl: '',
    tags: ['Informatics', 'Campus'],
  },
] as const

function hashSeedPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `scrypt:${salt}:${derived}`
}

async function seed() {
  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and add your Neon URI.')
    process.exit(1)
  }

  const sql = neon(databaseUrl)
  const db = drizzle(sql, { schema })

  // Ensure default editorial author exists for seeded posts.
  const editorEmail = 'editor@blogpress.com'
  let [editor] = await db.select().from(schema.users).where(eq(schema.users.email, editorEmail))

  if (!editor) {
    const inserted = await db
      .insert(schema.users)
      .values({
        email: editorEmail,
        passwordHash: hashSeedPassword('BlogPressDemo!2026'),
        displayName: 'BlogPress Editorial',
      })
      .returning()
    editor = inserted[0]!
  }

  // Upsert default tags idempotently.
  const tagMap = new Map<string, string>()
  for (const tag of DEFAULT_TAGS) {
    await db
      .insert(schema.tags)
      .values(tag)
      .onConflictDoNothing({ target: schema.tags.slug })

    const [stored] = await db.select().from(schema.tags).where(eq(schema.tags.slug, tag.slug))
    if (stored) {
      tagMap.set(stored.name, stored.id)
    }
  }

  // Insert sample blogs only when no matching title exists yet.
  // Stagger timestamps by one day per entry so newest-first feeds order deterministically.
  const existingBlogs = await db.select({ title: schema.blogs.title }).from(schema.blogs)
  const existingTitles = new Set(existingBlogs.map((b) => b.title))
  const seedBaseTime = Date.now()

  let createdCount = 0
  for (const [index, item] of SAMPLE_BLOGS.entries()) {
    if (existingTitles.has(item.title)) {
      continue
    }

    const postedAt = new Date(seedBaseTime - index * 24 * 60 * 60 * 1000)

    const [created] = await db
      .insert(schema.blogs)
      .values({
        title: item.title,
        description: item.description,
        content: item.content,
        imageUrl: item.imageUrl,
        authorId: editor.id,
        postedAt,
        editedAt: postedAt,
      })
      .returning()

    if (created) {
      for (const tagName of item.tags) {
        const tagId = tagMap.get(tagName)
        if (tagId) {
          await db
            .insert(schema.blogTags)
            .values({ blogId: created.id, tagId })
            .onConflictDoNothing()
        }
      }
      createdCount += 1
    }
  }

  console.log(
    `Seed complete: ${tagMap.size} tags ensured, ${createdCount} new blogs inserted (${existingTitles.size + createdCount} total).`,
  )
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
