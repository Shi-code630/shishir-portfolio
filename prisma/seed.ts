import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function main() {
  const email = requireEnv("ADMIN_EMAIL").trim().toLowerCase();
  const password = requireEnv("ADMIN_PASSWORD");

  await prisma.user.upsert({
    where: { email },
    update: {
      name: "Shishir Kumar Chaudhary",
      role: "ADMIN",
    },
    create: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      name: "Shishir Kumar Chaudhary",
      role: "ADMIN",
    },
  });

  const projects = [
    {
      slug: "aster-labs",
      name: "Aster Labs",
      category: "Web Platform",
      year: 2026,
      description:
        "A complete identity, Next.js web platform, and secure CMS architecture for a fast-moving research team.",
      tags: ["Next.js", "Tailwind CSS", "PostgreSQL"],
      imageUrl:
        "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1600&q=85",
      published: true,
      order: 1,
    },
    {
      slug: "nova-finance",
      name: "Nova Finance",
      category: "Product Design",
      year: 2025,
      description:
        "A finance dashboard reimagined — real-time telemetry, calm editorial interfaces, and effortless flows.",
      tags: ["JavaScript", "Design System", "Auth"],
      imageUrl:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85",
      published: true,
      order: 2,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project,
    });
  }

  const services = [
    {
      id: "lumora-service-development",
      title: "Full-Stack Next.js Development",
      description:
        "Fast, accessible web applications engineered with Next.js, JavaScript, HTML, and Tailwind CSS.",
      order: 1,
      published: true,
    },
    {
      id: "lumora-service-design",
      title: "UI Engineering & Motion",
      description:
        "Editorial typography, smooth scroll choreography, and responsive micro-interactions built phone-first.",
      order: 2,
      published: true,
    },
    {
      id: "lumora-service-qa",
      title: "Security & Authentication",
      description:
        "Role-based access control, Zod input validation, rate limiting, and hardened HTTP security headers.",
      order: 3,
      published: true,
    },
    {
      id: "lumora-service-consulting",
      title: "Database & CMS Architecture",
      description:
        "Dynamic Prisma + PostgreSQL content pipelines so every headline, metric, and case study updates live.",
      order: 4,
      published: true,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: service,
      create: service,
    });
  }

  const stats = [
    {
      id: "lumora-stat-projects",
      value: 25,
      suffix: "+",
      label: "Web projects shipped",
      order: 1,
    },
    {
      id: "lumora-stat-retention",
      value: 100,
      suffix: "%",
      label: "Security & auth audited",
      order: 2,
    },
    {
      id: "lumora-stat-years",
      value: 4,
      suffix: "+",
      label: "Years building for web",
      order: 3,
    },
    {
      id: "lumora-stat-team",
      value: 60,
      suffix: "fps",
      label: "Smooth motion target",
      order: 4,
    },
  ];

  for (const stat of stats) {
    await prisma.stat.upsert({
      where: { id: stat.id },
      update: stat,
      create: stat,
    });
  }

  const partners = [
    { id: "lumora-partner-northstar", name: "Next.js", order: 1 },
    { id: "lumora-partner-vertex", name: "Tailwind CSS", order: 2 },
    { id: "lumora-partner-aperture", name: "JavaScript", order: 3 },
    { id: "lumora-partner-kinetic", name: "PostgreSQL", order: 4 },
  ];

  for (const partner of partners) {
    await prisma.partner.upsert({
      where: { id: partner.id },
      update: partner,
      create: partner,
    });
  }

  const heroSlides = [
    {
      id: "lumora-hero-1",
      caption: "Shishir Kumar Chaudhary · Full-Stack Developer",
      title: "Crafting fast, secure & expressive web products.",
      imageUrl:
        "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1800&q=85",
      order: 1,
      active: true,
    },
    {
      id: "lumora-hero-2",
      caption: "Next.js · Tailwind CSS · Secure Auth",
      title: "Dynamic systems built with clarity & motion.",
      imageUrl:
        "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1800&q=85",
      order: 2,
      active: true,
    },
  ];

  for (const slide of heroSlides) {
    await prisma.heroSlide.upsert({
      where: { id: slide.id },
      update: slide,
      create: slide,
    });
  }

  const settings = [
    ["brandName", "SHISHIR"],
    ["siteTitle", "Shishir Kumar Chaudhary — Full-Stack Developer & Designer"],
    [
      "siteDescription",
      "Portfolio of Shishir Kumar Chaudhary — building fast, secure Next.js applications, Tailwind CSS interfaces, and expressive web experiences.",
    ],
    ["contactEmail", email],
    ["phone", "+977 980 000 0000"],
    ["address", "Kathmandu, Nepal · Remote Worldwide"],
    ["heroEyebrow", "Shishir Kumar Chaudhary · Portfolio"],
    ["heroTitle", "Crafting fast, secure & expressive web products."],
    [
      "heroDescription",
      "I'm Shishir Kumar Chaudhary — building full-stack Next.js applications, Tailwind CSS interfaces, and dynamic digital products with hardened authentication.",
    ],
    ["heroCta", "Start a project"],
    ["heroSecondaryCta", "Explore work"],
    ["aboutEyebrow", "About Shishir"],
    ["aboutTitle", "Engineering with design taste and security first."],
    [
      "aboutBody",
      "I'm Shishir Kumar Chaudhary, a web developer working with Next.js, Tailwind CSS, JavaScript, and modern PostgreSQL backends. I care about clean architecture, responsive motion, and bulletproof authentication.",
    ],
    ["workEyebrow", "Selected work"],
    ["workTitle", "Projects built with craft & precision."],
    ["servicesEyebrow", "Capabilities"],
    ["servicesTitle", "From architecture to motion."],
    ["statsLabel", "Shishir Kumar Chaudhary metrics"],
    ["partnersEyebrow", "Core stack & technologies"],
    ["footerEyebrow", "Start a conversation"],
    ["footerTitle", "Let's build something remarkable together."],
    ["footerCta", "Request a project"],
    ["footerText", "© 2026 Shishir Kumar Chaudhary"],
    ["requestTitle", "Tell me what you are building"],
    [
      "requestDescription",
      "Share your idea, timeline, or goals and I will get back to you soon.",
    ],
  ] as const;

  for (const [key, value] of settings) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
