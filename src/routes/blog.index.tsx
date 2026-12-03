import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { fetchMediumBlogPosts, type BlogFeedPayload, type BlogPost } from "@/lib/medium.functions";
import { EMAIL, MEDIUM } from "@/data/portfolio-data";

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
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="dark relative min-h-dvh w-full overflow-x-hidden bg-[#09090B] text-[#F4F4F2] font-sans antialiased selection:bg-foreground/20">
      {/* Ambient background that cross-fades smoothly on hover (identical to Hero) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#09090B]">
        {posts.map((post: BlogPost) => (
          <div
            key={post.slug}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              hoveredSlug === post.slug ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="absolute inset-0 bg-[#09090B]/82 z-10 backdrop-blur-[4px]" />
            <img
              src={`https://wsrv.nl/?url=${encodeURIComponent(post.coverImg)}&w=1200&h=800&fit=cover&output=jpg`}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallback !== "1") {
                  img.dataset.fallback = "1";
                  img.src = post.coverImg;
                }
              }}
              className={`w-full h-full object-cover opacity-25 grayscale contrast-125 transition-transform duration-1000 ease-out ${
                hoveredSlug === post.slug ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        ))}
      </div>

      <article className="relative z-10 w-full min-h-dvh flex flex-col lg:block px-6 py-12 lg:p-0">
        {/* Left Column (Fixed Anchor — 35% Width, identical to Hero) */}
        <aside className="lg:fixed lg:inset-y-12 lg:left-0 lg:w-[35%] lg:pl-12 lg:pr-4 flex flex-col justify-between z-20 pointer-events-auto mb-14 lg:mb-0">
          {/* Top: Page Title & Identity */}
          <div>
            <Link
              to="/"
              className="animate-entrance-glass inline-block group"
              style={{ animationDelay: "150ms" }}
            >
              <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-medium tracking-[-0.04em] text-foreground leading-none group-hover:opacity-80 transition-opacity">
                Pradyumna Srivastava
              </h1>
            </Link>
            <p
              className="animate-entrance-glass text-[clamp(0.875rem,1.2vw,1rem)] tracking-tight text-muted-foreground font-normal mt-2 leading-none"
              style={{ animationDelay: "250ms" }}
            >
              Writing · Notes &amp; Essays
            </p>
          </div>

          {/* Bottom: Editorial Note & Hero-Matched Action Links */}
          <div>
            <p
              className="animate-entrance-glass text-[clamp(0.875rem,1vw,1rem)] tracking-tight text-muted-foreground font-normal leading-relaxed antialiased"
              style={{ animationDelay: "350ms" }}
            >
              Essays on product architecture, design systems, and research. Read the opening arguments here and continue on Medium where every full read counts directly.
            </p>

            <div
              className="animate-entrance-glass flex flex-wrap items-center gap-6 lg:gap-8 pt-6 pb-4 lg:pt-8 lg:pb-8 font-sans font-light tracking-tight text-[clamp(0.75rem,0.8vw,0.875rem)]"
              style={{ animationDelay: "450ms" }}
            >
              <Link
                to="/"
                className="group relative flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-300 py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-500 ease-out group-hover:-translate-x-1" />
                <span>Home</span>
                <span className="absolute left-0 bottom-1 w-0 h-[1px] bg-foreground transition-all duration-500 ease-out group-hover:w-full" />
              </Link>

              <a
                href={mediumProfileUrl || MEDIUM}
                target="_blank"
                rel="noopener"
                className="group relative flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-300 py-2"
              >
                <span>Medium</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-2 translate-y-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-500 ease-out" />
                <span className="absolute left-0 bottom-1 w-0 h-[1px] bg-foreground transition-all duration-500 ease-out group-hover:w-full" />
              </a>

              <a
                href={`mailto:${EMAIL}`}
                className="group relative flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-300 py-2"
              >
                <span>Get in touch</span>
                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 group-hover:bg-foreground animate-pulse transition-colors duration-300" />
                <span className="absolute left-0 bottom-1 w-0 h-[1px] bg-foreground transition-all duration-500 ease-out group-hover:w-full" />
              </a>
            </div>

            <div
              className="animate-entrance-glass hidden lg:flex items-center justify-between text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground/70 border-t border-border pt-6 mt-2"
              style={{ animationDelay: "550ms" }}
            >
              <span>{posts.length} Stories</span>
              <span>Bootcamp · NYC Design</span>
            </div>
          </div>
        </aside>

        {/* Right Column (Monumental Right-Aligned Essay List — 60% Width, identical to Hero) */}
        <div className="lg:ml-[40%] lg:w-[60%] lg:pl-4 lg:pr-12 xl:pr-24 lg:py-16 flex flex-col z-10">
          <nav className="flex flex-col w-full items-start lg:items-end text-left lg:text-right group/list gap-10 lg:gap-14 pb-16">
            {posts.map((post: BlogPost, i: number) => (
              <Link
                key={post.slug}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                onMouseEnter={() => setHoveredSlug(post.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                className="animate-entrance-nav group/item flex flex-col items-start lg:items-end gap-2 cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-100 lg:group-hover/list:opacity-20 hover:!opacity-100 max-w-4xl"
                style={{ animationDelay: `${Math.min(i, 6) * 100}ms` }}
              >
                <span className="text-[clamp(1.75rem,3.4vw,4.25rem)] tracking-[-0.035em] font-medium text-ghost group-hover/item:text-foreground transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] leading-[0.98]">
                  {post.title}
                </span>

                {/* Description & Metadata revealed smoothly on hover (matching Hero) */}
                <div className="mt-1 lg:mt-2 flex flex-col items-start lg:items-end gap-1.5 opacity-100 lg:opacity-0 group-hover/item:opacity-100 transition-all duration-700 lg:transform lg:translate-y-2 group-hover/item:translate-y-0">
                  <p className="hidden md:block tracking-[-0.02em] text-muted-foreground font-normal max-w-[480px] leading-relaxed text-left lg:text-right text-[clamp(0.875rem,0.95vw,1rem)]">
                    {post.excerpt}
                  </p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground/75">
                    {post.publication} · {post.date} · {post.readMin} min
                    {post.reads ? ` · ${post.reads} reads` : ""}
                  </span>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </article>
    </div>
  );
}
