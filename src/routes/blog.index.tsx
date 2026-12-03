import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { NavHeader } from "@/components/NavHeader";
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
  const { posts, mediumProfileUrl } = Route.useLoaderData() as BlogFeedPayload;

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-dvh bg-background text-foreground font-sans antialiased selection:bg-foreground/20">
      <NavHeader />

      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-36 pb-32">
        {/* ── MINIMAL HEADER ── */}
        <header className="mb-16 md:mb-20 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-4">
              Writing
            </p>
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium tracking-[-0.035em] leading-[1.05] text-foreground">
              Notes &amp; Essays
            </h1>
          </div>

          <a
            href={mediumProfileUrl || MEDIUM}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors pb-1"
          >
            <span>@ecapsdesign</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </header>

        {/* ── PURE TYPOGRAPHIC LIST ── */}
        <div className="border-t border-border/70 group/list">
          {posts.map((post: BlogPost) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group/item block border-b border-border/70 py-7 md:py-8 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover/list:opacity-25 hover:!opacity-100"
            >
              <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 md:gap-8">
                <h2 className="text-xl md:text-2xl font-medium tracking-[-0.025em] text-foreground/85 group-hover/item:text-foreground transition-colors duration-300 leading-snug">
                  {post.title}
                </h2>

                <div className="shrink-0 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  <span>{post.date}</span>
                  <span>·</span>
                  <span>{post.readMin}m</span>
                </div>
              </div>

              <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-2xl line-clamp-2 group-hover/item:text-foreground/70 transition-colors duration-300">
                {post.excerpt}
              </p>
            </Link>
          ))}
        </div>

        {/* ── QUIET FOOTER ── */}
        <footer className="mt-16 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition-colors">
            ← Home
          </Link>
          <a
            href={mediumProfileUrl || MEDIUM}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            Medium Archive
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </footer>
      </div>
    </div>
  );
}
