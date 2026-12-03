import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MEDIUM_STORIES } from "@/data/creatives-data";

export type BlogPreviewBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export interface BlogPost {
  slug: string;
  postId: string | null;
  title: string;
  link: string;
  publication: string;
  date: string;
  publishedAt: number;
  readMin: number;
  remainingMin: number;
  coverImg: string;
  categories: string[];
  excerpt: string;
  previewBlocks: BlogPreviewBlock[];
  statPixelUrl: string | null;
  views?: string;
  reads?: string;
  source: "rss" | "archive";
}

export interface BlogFeedPayload {
  posts: BlogPost[];
  syncedLive: boolean;
  lastSyncedAt: number;
  mediumProfileUrl: string;
}

const MEDIUM_RSS_URL = "https://medium.com/feed/@ecapsdesign";
const MEDIUM_PROFILE_URL = "https://medium.com/@ecapsdesign";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

let cachedFeed: BlogFeedPayload | null = null;

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\u00a0/g, " ")
    .trim();
}

function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function cleanMediumUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.trim());
    u.searchParams.delete("source");
    return u.toString();
  } catch {
    return rawUrl.split("?")[0].trim();
  }
}

function extractSlugFromUrl(url: string, fallbackTitle: string): string {
  try {
    const u = new URL(url);
    const segments = u.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || "";
    // Remove Medium's trailing hex ID (e.g. "-b44b1eaa0026") for cleaner URLs
    const cleaned = last.replace(/-[0-9a-f]{8,}$/i, "");
    if (cleaned.length > 3) return cleaned.toLowerCase();
  } catch {
    // ignore
  }
  return fallbackTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function inferPublication(url: string): string {
  if (url.includes("/design-bootcamp/")) return "Bootcamp";
  if (url.includes("/nyc-design/")) return "NYC Design";
  if (url.includes("/ux-planet/") || url.includes("uxplanet.org")) return "UX Planet";
  return "Medium";
}

function formatDate(raw: string): { formatted: string; timestamp: number } {
  const ts = Date.parse(raw);
  if (Number.isNaN(ts)) {
    return { formatted: raw, timestamp: 0 };
  }
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ts));
  return { formatted, timestamp: ts };
}

function extractPreviewFromHtml(html: string): {
  coverImg: string | null;
  statPixelUrl: string | null;
  wordCount: number;
  excerpt: string;
  previewBlocks: BlogPreviewBlock[];
} {
  // Stat pixel Medium appends inside RSS content:encoded
  const pixelMatch = html.match(
    /<img[^>]+src=["'](https:\/\/medium\.com\/_\/stat\?[^"']+)["']/i
  );
  const statPixelUrl = pixelMatch ? decodeHtmlEntities(pixelMatch[1]) : null;

  // First real content image (skip 1x1 stat pixels)
  const imgMatches = Array.from(html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi));
  let coverImg: string | null = null;
  for (const m of imgMatches) {
    const src = decodeHtmlEntities(m[1]);
    if (!src.includes("medium.com/_/stat")) {
      coverImg = src;
      break;
    }
  }

  // Remove the trailing Medium boilerplate ("originally published in ... on Medium") and stat pixel
  const cleanedHtml = html
    .replace(/<img[^>]+medium\.com\/_\/stat[^>]*>/gi, "")
    .replace(/<hr\s*\/?>\s*<p>[^<]*<a[^>]+>[^<]*<\/a>\s*was originally published in[\s\S]*$/i, "");

  const plainAll = stripHtml(cleanedHtml);
  const wordCount = plainAll ? plainAll.split(/\s+/).length : 600;

  // Extract ordered structural blocks for the preview reader (stop at ~240 words or 4 blocks)
  const blockRegex = /<(h[1-4]|p|blockquote|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const previewBlocks: BlogPreviewBlock[] = [];
  let accumulatedWords = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(cleanedHtml)) !== null) {
    const tag = match[1].toLowerCase();
    const inner = match[2];

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi))
        .map((li) => stripHtml(li[1]))
        .filter((t) => t.length > 0)
        .slice(0, 4);
      if (items.length > 0) {
        previewBlocks.push({ type: "list", items });
        accumulatedWords += items.join(" ").split(/\s+/).length;
      }
    } else {
      const text = stripHtml(inner);
      if (!text || text.length < 3) continue;
      // Skip image captions or tiny single-word italics if we already have blocks
      if (tag === "p" && text.length < 12 && previewBlocks.length === 0) continue;

      if (tag.startsWith("h")) {
        previewBlocks.push({ type: "heading", text });
      } else if (tag === "blockquote") {
        previewBlocks.push({ type: "quote", text });
      } else {
        previewBlocks.push({ type: "paragraph", text });
      }
      accumulatedWords += text.split(/\s+/).length;
    }

    if (previewBlocks.length >= 5 || accumulatedWords >= 210) {
      break;
    }
  }

  const firstParagraph =
    previewBlocks.find((b) => b.type === "paragraph")?.text ||
    plainAll.slice(0, 220);

  const excerpt =
    firstParagraph.length > 185
      ? `${firstParagraph.slice(0, 182).trimEnd()}…`
      : firstParagraph;

  return { coverImg, statPixelUrl, wordCount, excerpt, previewBlocks };
}

// Curated opening hooks for historical posts (or offline/RSS fallback)
const CURATED_PREVIEWS: Record<
  string,
  {
    categories: string[];
    excerpt: string;
    previewBlocks: BlogPreviewBlock[];
  }
> = {
  "hug-content-or-fill-container-from-zero-to-hero-of-responsive-designs": {
    categories: ["figma", "responsive-design", "ui-design"],
    excerpt:
      "Understanding the difference between Hug Contents, Fill Container, and Fixed constraints is what separates fragile static mockups from production-grade responsive systems.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "When designers move from static artboards to component libraries in Figma, Auto Layout constraints quickly become the make-or-break skill. Choosing between Hug Contents, Fill Container, and Fixed Width isn't cosmetic—it dictates how every card, table cell, and modal survives real-world localization and dynamic data.",
      },
      {
        type: "quote",
        text: "Responsive design doesn't start at breakpoints—it starts at how a single button reacts when its label doubles in length.",
      },
      {
        type: "paragraph",
        text: "In this guide, we walk through practical rules for nesting frames, avoiding accidental clipping inside nested containers, and building bullet-proof Auto Layout components engineers can translate directly to Flexbox and CSS Grid.",
      },
    ],
  },
  "starting-with-design-system-make-sure-you-know-these-ten-points": {
    categories: ["design-systems", "product-design", "tokens"],
    excerpt:
      "Before creating your first Figma button component, align on governance, semantic token architecture, and the real operational cost of maintaining a system.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Most design systems fail not because the typography scale is wrong or the spacing grid lacks precision—they fail because teams start drawing components before agreeing on ownership, contribution workflows, and token naming.",
      },
      {
        type: "quote",
        text: "A design system isn't a Figma file you ship once. It is a living product whose customers are your own designers and engineers.",
      },
      {
        type: "paragraph",
        text: "Before diving into variants and token taxonomies, here are ten foundational realities that keep a system lean, adopted, and genuinely scalable across product squads.",
      },
    ],
  },
  "brutalism-to-neu-brutalism-what-why-and-how": {
    categories: ["visual-design", "ui-trends", "product-design"],
    excerpt:
      "How raw architectural brutalism evolved into digital Neu-brutalism—pairing high-contrast borders, unapologetic typography, and flat shadows with modern usability.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "For nearly a decade, consumer software converged on the exact same aesthetic: frosted glass cards, soft ambient shadows, pastel gradients, and polite rounded corners. Then products like Gumroad, Figma's marketing surfaces, and independent web studios started breaking the mold.",
      },
      {
        type: "paragraph",
        text: "Neu-brutalism borrows the raw structural honesty of 1950s architectural Brutalism and pairs it with clean modern typography and sharp digital contrast. Done carelessly, it feels chaotic; done with discipline, it commands instant attention.",
      },
    ],
  },
  "protect-yourself-from-arguments-at-workplace-like-a-pro": {
    categories: ["design-leadership", "communication", "career"],
    excerpt:
      "Design critiques get personal fast when stakeholders react from gut feeling. Learn how to reframe subjective pushback into objective user outcomes.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Every product designer knows the moment: you spend two weeks solving an intricate edge case, open your prototype in a product review, and someone asks why the button isn't bigger or a different shade of blue.",
      },
      {
        type: "quote",
        text: "The fastest way to lose a design argument is to defend your pixels instead of framing the problem.",
      },
    ],
  },
  "creativity-and-corporate-the-hidden-struggle": {
    categories: ["product-design", "ux-design", "design-documentation"],
    excerpt:
      "Designers often struggle to defend rationale in corporate environments. Structured design documentation turns subjective feedback into aligned decision-making.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Designers often find themselves in a challenging position when it comes to defending their design decisions. Despite our deep understanding of our designs, we encounter resistance from non-design decision-makers in positions of power within our organizations.",
      },
      {
        type: "quote",
        text: "Feedback is often provided with the intentions of dismissal. And when you try to explain it — you're considered unable to handle criticism.",
      },
    ],
  },
  "the-art-and-science-of-user-research": {
    categories: ["ux-research", "user-interviews", "product-strategy"],
    excerpt:
      "User research sits at the intersection of structured behavioral rigor and human empathy—knowing when to trust qualitative silence over survey numbers.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Great user research is neither pure statistics nor casual conversation. It is the discipline of designing inquiries that uncover what users actually do when nobody is grading their answers.",
      },
    ],
  },
  "why-you-suck-as-a-designer-and-how-i-can-change-your-life": {
    categories: ["career", "design-craft", "mentorship"],
    excerpt:
      "An unfiltered breakdown of the habits keeping junior and mid-level designers stuck on surface aesthetics—and what shifts you into the top 1%.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Most design portfolios look polished at first glance and fall apart within thirty seconds of conversation. The difference rarely comes down to visual taste—it comes down to whether you understand business leverage, constraints, and why a screen exists at all.",
      },
    ],
  },
  "the-paradox-of-questionable-ui-in-popular-products": {
    categories: ["ui-design", "product-strategy", "ux-psychology"],
    excerpt:
      "Why products with famously clunky interfaces still dominate their markets—and the crucial distinction between end-users and paying customers.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Designers love critiquing interfaces in isolation. Yet some of the highest-grossing platforms on the planet violate textbook UI heuristics every day. Understanding why reveals the real mechanics of product-market fit.",
      },
    ],
  },
  "iosios-design-for-beginners-a-guide-for-android-designers": {
    categories: ["ios", "mobile-design", "human-interface"],
    excerpt:
      "Moving from Material Design to Apple's Human Interface Guidelines? Here are the navigation, typography, and gesture idioms every cross-platform designer needs.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Designing for iOS after years in Android isn't just swapping back buttons and font families. iOS carries deeply ingrained spatial metaphors, edge-swipe expectations, and sheet hierarchy conventions.",
      },
    ],
  },
  "learning-typography-make-sure-you-know-these-5-tips": {
    categories: ["typography", "web-design", "ui-design"],
    excerpt:
      "Five practical rules for optical spacing, type hierarchy, line length, and pairing fonts so your web interfaces feel effortless to scan.",
    previewBlocks: [
      {
        type: "paragraph",
        text: "Ninety percent of interface design is typography. Before adding illustrations, badges, or gradients, getting scale ratios, measure, and vertical rhythm right solves half your visual hierarchy problems automatically.",
      },
    ],
  },
};

function buildCuratedFallbackPosts(): BlogPost[] {
  return MEDIUM_STORIES.map((s) => {
    const cleanLink = cleanMediumUrl(s.link);
    const slug = extractSlugFromUrl(cleanLink, s.title);
    const { formatted, timestamp } = formatDate(s.date);
    const curated = CURATED_PREVIEWS[slug];
    return {
      slug,
      postId: null,
      title: s.title,
      link: cleanLink,
      publication: inferPublication(cleanLink),
      date: formatted || s.date,
      publishedAt: timestamp,
      readMin: s.readMin,
      remainingMin: Math.max(1, s.readMin - 1),
      coverImg: s.img,
      categories: curated?.categories ?? ["product-design", "ux"],
      excerpt: curated?.excerpt ?? `Read "${s.title}" on Medium.`,
      previewBlocks: curated?.previewBlocks ?? [],
      statPixelUrl: null,
      views: s.views,
      reads: s.reads,
      source: "archive" as const,
    };
  });
}

function parseRssXml(xml: string, fallbackArchive: BlogPost[]): BlogPost[] {
  const itemMatches = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/gi));
  const archiveBySlug = new Map(fallbackArchive.map((p) => [p.slug, p]));
  const rssPosts: BlogPost[] = [];

  for (const m of itemMatches) {
    const block = m[1];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const guidMatch = block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/i);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const contentMatch =
      block.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i) ||
      block.match(/<description>([\s\S]*?)<\/description>/i);

    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : "";
    const rawLink = linkMatch ? decodeHtmlEntities(linkMatch[1]) : "";
    if (!title || !rawLink) continue;

    const cleanLink = cleanMediumUrl(rawLink);
    const slug = extractSlugFromUrl(cleanLink, title);
    const existing = archiveBySlug.get(slug);

    const guidText = guidMatch ? decodeHtmlEntities(guidMatch[1]) : "";
    const postIdMatch = guidText.match(/\/p\/([0-9a-f]+)/i);
    const postId = postIdMatch ? postIdMatch[1] : null;

    const categories = Array.from(block.matchAll(/<category>([\s\S]*?)<\/category>/gi))
      .map((c) => decodeHtmlEntities(c[1]).toLowerCase())
      .filter(Boolean);

    const { formatted, timestamp } = dateMatch
      ? formatDate(decodeHtmlEntities(dateMatch[1]))
      : { formatted: existing?.date ?? "", timestamp: existing?.publishedAt ?? 0 };

    const encodedHtml = contentMatch ? decodeHtmlEntities(contentMatch[1]) : "";
    const parsedContent = extractPreviewFromHtml(encodedHtml);
    const computedReadMin = Math.max(2, Math.round(parsedContent.wordCount / 220));
    const readMin = existing?.readMin ?? computedReadMin;

    rssPosts.push({
      slug,
      postId,
      title,
      link: cleanLink,
      publication: inferPublication(cleanLink),
      date: formatted,
      publishedAt: timestamp,
      readMin,
      remainingMin: Math.max(1, readMin - 1),
      coverImg:
        parsedContent.coverImg ||
        existing?.coverImg ||
        "https://cdn-images-1.medium.com/max/1024/0*jFlbXoh3BlMmg9zZ",
      categories:
        categories.length > 0
          ? categories.slice(0, 4)
          : existing?.categories ?? ["product-design"],
      excerpt:
        parsedContent.excerpt ||
        existing?.excerpt ||
        `Read "${title}" on Medium.`,
      previewBlocks:
        parsedContent.previewBlocks.length > 0
          ? parsedContent.previewBlocks
          : existing?.previewBlocks ?? [],
      statPixelUrl: parsedContent.statPixelUrl,
      views: existing?.views,
      reads: existing?.reads,
      source: "rss",
    });
  }

  // Append any curated archive items not returned in the top-10 RSS window
  const seenSlugs = new Set(rssPosts.map((p) => p.slug));
  for (const archived of fallbackArchive) {
    if (!seenSlugs.has(archived.slug)) {
      rssPosts.push(archived);
    }
  }

  return rssPosts.sort((a, b) => b.publishedAt - a.publishedAt);
}

async function getMediumFeed(): Promise<BlogFeedPayload> {
  const now = Date.now();
  if (cachedFeed && now - cachedFeed.lastSyncedAt < CACHE_TTL_MS) {
    return cachedFeed;
  }

  const archive = buildCuratedFallbackPosts();

  try {
    const res = await fetch(MEDIUM_RSS_URL, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "User-Agent": "PradyumnaPortfolio/1.0 (+https://pradyumnasrivastava.com)",
      },
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      throw new Error(`Medium RSS HTTP ${res.status}`);
    }

    const xml = await res.text();
    const posts = parseRssXml(xml, archive);
    if (posts.length === 0) {
      throw new Error("Parsed 0 posts from Medium RSS");
    }

    cachedFeed = {
      posts,
      syncedLive: true,
      lastSyncedAt: now,
      mediumProfileUrl: MEDIUM_PROFILE_URL,
    };
    return cachedFeed;
  } catch {
    return {
      posts: [...archive].sort((a, b) => b.publishedAt - a.publishedAt),
      syncedLive: false,
      lastSyncedAt: now,
      mediumProfileUrl: MEDIUM_PROFILE_URL,
    };
  }
}

export const fetchMediumBlogPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogFeedPayload> => {
    return getMediumFeed();
  }
);

const SlugSchema = z.object({ slug: z.string().min(1).max(240) });

export const fetchMediumPostBySlug = createServerFn({ method: "GET" })
  .validator((data: unknown) => SlugSchema.parse(data))
  .handler(async ({ data }): Promise<{ post: BlogPost | null; related: BlogPost[]; syncedLive: boolean }> => {
    const feed = await getMediumFeed();
    const post = feed.posts.find((p) => p.slug === data.slug) ?? null;
    if (!post) {
      return { post: null, related: [], syncedLive: feed.syncedLive };
    }
    const related = feed.posts.filter((p) => p.slug !== post.slug).slice(0, 3);
    return { post, related, syncedLive: feed.syncedLive };
  });
