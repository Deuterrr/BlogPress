/**
 * Idempotent seed script for Neon Serverless PostgreSQL.
 * Ensures the env-configured Super Admin, editorial author, tags, and sample blogs.
 */
import 'dotenv/config'
import { neon } from '@neondatabase/serverless'
import { and, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/neon-http'
import { hashScryptPassword } from '../utils/password'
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
] as const

async function seed() {
  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and add your Neon URI.')
    process.exit(1)
  }

  const sql = neon(databaseUrl)
  const db = drizzle(sql, { schema })
  const now = new Date()

  // Ensure initial Super Admin from environment variables exists and holds full privileges.
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() ?? ''
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD ?? ''
  const superAdminName = process.env.SUPER_ADMIN_NAME?.trim() || 'BlogPress Super Admin'

  if (superAdminEmail && superAdminPassword) {
    const [existingSuperAdmin] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, superAdminEmail))

    if (!existingSuperAdmin) {
      await db.insert(schema.users).values({
        email: superAdminEmail,
        passwordHash: hashScryptPassword(superAdminPassword),
        displayName: superAdminName,
        role: 'super_admin',
        approvalStatus: 'approved',
        isVerified: true,
        reviewedAt: now,
      })
      console.log(`Super Admin seeded: ${superAdminEmail}`)
    } else {
      // Preserve existing passwordHash while guaranteeing privilege and verification flags.
      await db
        .update(schema.users)
        .set({
          role: 'super_admin',
          approvalStatus: 'approved',
          isVerified: true,
          updatedAt: now,
        })
        .where(eq(schema.users.id, existingSuperAdmin.id))
      console.log(`Super Admin ensured: ${superAdminEmail}`)
    }
  } else {
    console.warn(
      'Skipping Super Admin seed: set both SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in .env.',
    )
  }

  // Ensure default editorial author exists for seeded sample posts.
  const editorEmail = 'editor@blogpress.com'
  let [editor] = await db.select().from(schema.users).where(eq(schema.users.email, editorEmail))

  if (!editor) {
    const inserted = await db
      .insert(schema.users)
      .values({
        email: editorEmail,
        passwordHash: hashScryptPassword('BlogPressDemo!2026'),
        displayName: 'BlogPress Editorial',
        role: 'author',
        approvalStatus: 'approved',
        isVerified: true,
        reviewedAt: now,
      })
      .returning()
    editor = inserted[0]!
  } else {
    // Ensure pre-migration editorial account carries verified author status.
    const [updatedEditor] = await db
      .update(schema.users)
      .set({
        role: 'author',
        approvalStatus: 'approved',
        isVerified: true,
        updatedAt: now,
      })
      .where(eq(schema.users.id, editor.id))
      .returning()
    if (updatedEditor) {
      editor = updatedEditor
    }
  }

  // Backfill pre-migration editorial posts so legacy author dispatches display as Verified.
  await db
    .update(schema.blogs)
    .set({
      isVerified: true,
      verifiedAt: now,
      publishedAt: now,
      publishedBy: editor.id,
    })
    .where(
      and(
        eq(schema.blogs.authorId, editor.id),
        eq(schema.blogs.source, 'author'),
        eq(schema.blogs.isVerified, false),
      ),
    )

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
  const existingBlogs = await db.select({ title: schema.blogs.title }).from(schema.blogs)
  const existingTitles = new Set(existingBlogs.map((b) => b.title))

  let createdCount = 0
  for (const item of SAMPLE_BLOGS) {
    if (existingTitles.has(item.title)) {
      continue
    }

    const [created] = await db
      .insert(schema.blogs)
      .values({
        title: item.title,
        description: item.description,
        content: item.content,
        imageUrl: item.imageUrl,
        authorId: editor.id,
        status: 'published',
        source: 'author',
        isVerified: true,
        verifiedAt: now,
        publishedAt: now,
        publishedBy: editor.id,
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

  console.log(`Seed complete: ${tagMap.size} tags ensured, ${createdCount} new blogs inserted.`)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
