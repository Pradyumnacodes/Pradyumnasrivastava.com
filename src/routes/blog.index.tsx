import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { EditorialShell } from "@/components/case-study/EditorialCaseStudy";
import { fetchMediumBlogPosts, type BlogFeedPayload, type BlogPost } from "@/lib/medium.functions";
import { MEDIUM } from "@/data/portfolio-data";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    return await fetchMediumBlogPosts();
  },
  head: () => ({
    meta: [
      { title: "Writing — Pradyumna Srivastava" },
      {
        name: "description",
        content:
          "Notes on product systems, craft, and user research — synced from Medium.",
      },
      { property: "og:title", content: "Writing — Pradyumna Srivastava" },
      {
        property: "og:description",
        content:
          "Notes on product systems, craft, and user research — synced from Medium.",
      },
    ],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const { posts, syncedLive, mediumProfileUrl } = Route.useLoaderData() as BlogFeedPayload;

  return (
    <EditorialShell
      footerHeadline="Read all stories directly on Medium."
      footerCTA={{ label: "medium.com/@ecapsdesign", href: mediumProfileUrl || MEDIUM }}
      footerLinks={[{ label: "Creatives", href: "/creatives" }]}
    >
      <div className="max-w-5xl mx-auto px-6 md:px-12 pt-14 pb-24 font-sans antialiased">
        {/* ── HEADER (matches PaperView editorial header) ── */}
        <header className="mb-12">
          <h1 className="text-[36px] sm:text-[44px] md:text-[50px] leading-[1.15] font-bold text-neutral-900 dark:text-neutral-100 mb-6 tracking-tight">
            Notes on product systems, craft, and research
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-neutral-200 dark:border-neutral-800 py-4 text-sm text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-neutral-900 dark:bg-neutral-800 text-white dark:text-neutral-100 flex items-center justify-center font-bold text-xs shrink-0 border border-transparent dark:border-neutral-700">
                PS
              </div>
              <div>
                <div className="font-medium text-neutral-900 dark:text-neutral-100">
                  Pradyumna Srivastava
                </div>
                <div className="text-xs mt-0.5">
                  {posts.length} essays · {syncedLive ? "Live synced with Medium" : "Medium archive"}
                </div>
              </div>
            </div>

            <a
              href={mediumProfileUrl || MEDIUM}
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              @ecapsdesign on Medium
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </header>

        {/* ── MINIMAL EDITORIAL ESSAY LIST ── */}
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800">
          {posts.map((post: BlogPost) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group block py-8 first:pt-2 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400">
                  <span className="text-neutral-900 dark:text-neutral-200">{post.publication}</span>
                  <span>·</span>
                  <span>{post.date}</span>
                  <span>·</span>
                  <span>{post.readMin} min read</span>
                  {post.reads && (
                    <>
                      <span>·</span>
                      <span>{post.reads} reads</span>
                    </>
                  )}
                </div>

                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-neutral-100 transition-colors">
                  Read preview
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>

              <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight leading-snug text-neutral-900 dark:text-neutral-100 group-hover:opacity-75 transition-opacity">
                {post.title}
              </h2>

              <p className="mt-2.5 text-[16px] leading-[1.7] text-neutral-600 dark:text-neutral-400 max-w-3xl line-clamp-2">
                {post.excerpt}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </EditorialShell>
  );
}
