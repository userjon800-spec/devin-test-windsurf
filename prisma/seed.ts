import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const categories = [
  { name: "Technology" },
  { name: "Business" },
  { name: "Politics" },
  { name: "Science" },
  { name: "Sports" },
  { name: "Health" },
];

const sampleArticles = [
  {
    title: "The Future of Artificial Intelligence in Everyday Life",
    category: "Technology",
    excerpt:
      "From smart assistants to autonomous vehicles, AI is quietly reshaping how we live, work, and connect.",
    featuredImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
    content: `<p>Artificial intelligence has moved from research labs into the fabric of daily life. Recommendation engines decide what we watch, navigation apps reroute us around traffic in real time, and conversational assistants answer questions in natural language.</p><h2>Where we see it most</h2><p>The most visible advances are in language and vision. Models now draft emails, summarize documents, and generate images from a short description.</p><blockquote>The goal is not to replace human judgment, but to augment it.</blockquote><p>As capabilities grow, so do questions about transparency, bias, and accountability that society is only beginning to address.</p>`,
    published: true,
    views: 1240,
  },
  {
    title: "Global Markets Rally as Inflation Cools",
    category: "Business",
    excerpt:
      "Investors cheered softer price data, sending major indexes to multi-month highs.",
    featuredImage:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=80",
    content: `<p>Equity markets surged this week after the latest inflation report came in below expectations, fueling hopes that central banks may soon ease their aggressive tightening campaigns.</p><h2>What changed</h2><p>Core prices rose at their slowest pace in over a year, giving policymakers room to maneuver.</p><p>Analysts caution that a single data point does not make a trend, but the mood among traders was unmistakably optimistic.</p>`,
    published: true,
    views: 860,
  },
  {
    title: "Breakthrough in Renewable Energy Storage Announced",
    category: "Science",
    excerpt:
      "A new battery chemistry promises cheaper, longer-lasting grid storage at scale.",
    featuredImage:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=80",
    content: `<p>Researchers have unveiled a battery design that could dramatically lower the cost of storing renewable energy, a key hurdle in the transition away from fossil fuels.</p><h2>Why it matters</h2><p>Cheap, durable storage allows wind and solar power to be used long after the sun sets or the wind dies down.</p><p>The team expects pilot deployments within two years.</p>`,
    published: true,
    views: 520,
  },
  {
    title: "How Remote Work Is Reshaping Cities",
    category: "Business",
    excerpt:
      "As hybrid schedules stick, downtowns adapt and suburbs boom.",
    featuredImage:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&q=80",
    content: `<p>Three years after offices emptied, the geography of work has permanently shifted. Companies have embraced hybrid models, and workers have voted with their feet.</p><h2>The ripple effects</h2><p>Commercial real estate faces a reckoning while residential demand spreads outward.</p>`,
    published: true,
    views: 410,
  },
  {
    title: "Athletes Prepare for the Upcoming Championship Season",
    category: "Sports",
    excerpt:
      "Training camps open with renewed rivalries and rising stars to watch.",
    featuredImage:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&q=80",
    content: `<p>The new season is almost here, and teams are putting in the work to be ready for opening day.</p><h2>Players to watch</h2><p>A fresh crop of talent is poised to make an immediate impact.</p>`,
    published: true,
    views: 333,
  },
  {
    title: "Simple Habits That Support Long-Term Health",
    category: "Health",
    excerpt:
      "Small, consistent changes beat dramatic overhauls, experts say.",
    featuredImage:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80",
    content: `<p>When it comes to health, sustainability matters more than intensity. Doctors emphasize sleep, movement, and nutrition as the foundation.</p><h2>Start small</h2><p>A daily walk and a consistent sleep schedule can compound into meaningful gains.</p>`,
    published: false,
    views: 0,
  },
];

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin123!";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Site Admin";

  const hashed = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN },
    create: {
      name: adminName,
      email: adminEmail,
      password: hashed,
      role: Role.ADMIN,
    },
  });
  console.log(`Admin user ready: ${admin.email}`);

  const categoryMap = new Map<string, string>();
  for (const c of categories) {
    const slug = slugify(c.name);
    const category = await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: { name: c.name, slug },
    });
    categoryMap.set(c.name, category.id);
  }
  console.log(`Seeded ${categories.length} categories`);

  let created = 0;
  for (const article of sampleArticles) {
    const slug = slugify(article.title);
    const categoryId = categoryMap.get(article.category);
    if (!categoryId) continue;

    const existing = await prisma.news.findUnique({ where: { slug } });
    if (existing) continue;

    await prisma.news.create({
      data: {
        title: article.title,
        slug,
        excerpt: article.excerpt,
        content: article.content,
        featuredImage: article.featuredImage,
        published: article.published,
        views: article.views,
        categoryId,
        authorId: admin.id,
      },
    });
    created++;
  }
  console.log(`Seeded ${created} sample articles`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
