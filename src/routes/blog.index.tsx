import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { ArrowUpRight, ArrowRight, BookOpen, Clock, Eye, Sparkles } from "lucide-react";
import { NavHeader } from "@/components/NavHeader";
import { BlogCover, formatCategoryLabel } from "@/components/blog/BlogCover";
import {
  fetchMediumBlogPosts,
  type BlogFeedPayload,
  type BlogPost,
} from "@/lib/medium.functions";
import { MEDIUM, EMAIL } from "@/data/portfolio-data";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    return await fetchMediumBlogPosts();
  },
  head: () => ({
    meta: [
      { title: "Writing & Blog — Pradyumna Srivastava" },
      {
        name: "description",
        content:
          "Essays on product design, design systems, UX research, and frontend craft — live-synced from @ecapsdesign on Medium.",
      },
      { property: "og:title", content: "Writing & Blog — Pradyumna Srivastava" },
      {
        property: "og:description",
        content:
          "Essays on product design, design systems, UX research, and frontend craft — live-synced from Medium.",
      },
    ],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const { posts, syncedLive, mediumProfileUrl } = Route.useLoaderData() as BlogFeedPayload;
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const topCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const c of p.categories) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([cat]) => cat);
    return ["All", ...sorted];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((p) => p.categories.includes(selectedCategory));
  }, [posts, selectedCategory]);

  const featuredPost: BlogPost | undefined = filteredPosts[0];
  const restPosts = filteredPosts.slice(1);

  return (
    <div className="min-h-dvh bg-background text-foreground font-sans antialiased selection:bg-foreground/20">
      <NavHeader />

      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-32 pb-28">
        {/* ── HEADER ── */}
        <header className="border-b border-border pb-12 mb-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span>Writing · @ecapsdesign</span>
              <span className="text-border">/</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-500 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {syncedLive ? "Live Medium RSS Sync" : "Curated Medium Archive"}
              </span>
            </div>

            <a
              href={mediumProfileUrl || MEDIUM}
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground transition-colors"
            >
              Follow on Medium
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <h1 className="font-serif text-[clamp(2.5rem,5.5vw,4.75rem)] font-medium tracking-[-0.03em] leading-[1.02] text-foreground max-w-4xl">
            Notes on product systems, craft, and scale.
          </h1>

          <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed font-normal">
            Essays published in <span className="text-foreground">Bootcamp</span> and{" "}
            <span className="text-foreground">NYC Design</span>. Read the opening arguments here and
            continue on Medium where your claps and reads are counted directly.
          </p>

          {/* Summary Metrics */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-border/60">
            <div>
              <div className="font-mono text-2xl font-medium tracking-tight text-foreground tabular-nums">
                {posts.length}+
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1">
                Published Essays
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tracking-tight text-foreground tabular-nums">
                25K+
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1">
                Verified Views
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tracking-tight text-foreground tabular-nums">
                11.7K+
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1">
                Verified Reads
              </div>
            </div>
            <div>
              <div className="font-mono text-2xl font-medium tracking-tight text-foreground">
                47%
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-1">
                Avg Read Ratio
              </div>
            </div>
          </div>
        </header>

        {/* ── TOPIC FILTERS ── */}
        <div className="flex flex-wrap items-center gap-2 mb-12" role="tablist" aria-label="Filter articles by topic">
          {topCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-[0.12em] transition-all cursor-pointer border ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {cat === "All" ? `All (${posts.length})` : formatCategoryLabel(cat)}
              </button>
            );
          })}
        </div>

        {/* ── FEATURED LEAD STORY ── */}
        {featuredPost && (
          <section className="mb-16">
            <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-border bg-card overflow-hidden transition-colors hover:border-foreground/25">
              <Link
                to="/blog/$slug"
                params={{ slug: featuredPost.slug }}
                className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-secondary relative"
              >
                <BlogCover
                  src={featuredPost.coverImg}
                  alt={featuredPost.title}
                  width={1200}
                  height={750}
                  priority
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.14em] text-white border border-white/10">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Latest · {featuredPost.publication}
                </div>
              </Link>

              <div className="lg:col-span-6 p-7 md:p-10 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-4">
                    <span>{featuredPost.date}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {featuredPost.readMin} min read
                    </span>
                    {featuredPost.views && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-foreground">
                          <Eye className="w-3 h-3" />
                          {featuredPost.views} views
                        </span>
                      </>
                    )}
                  </div>

                  <Link to="/blog/$slug" params={{ slug: featuredPost.slug }}>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-[1.15] text-foreground group-hover:opacity-90 transition-opacity">
                      {featuredPost.title}
                    </h2>
                  </Link>

                  <p className="mt-4 text-sm md:text-base text-muted-foreground leading-relaxed line-clamp-3">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-border/70">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: featuredPost.slug }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground text-background text-xs font-mono uppercase tracking-[0.14em] font-medium hover:opacity-90 transition-opacity"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Preview
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={featuredPost.link}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Open on Medium
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* ── ARTICLE GRID ── */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restPosts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-foreground/30 hover:-translate-y-0.5"
            >
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="aspect-[16/9] overflow-hidden bg-secondary relative block"
              >
                <BlogCover
                  src={post.coverImg}
                  alt={post.title}
                  width={720}
                  height={405}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.14em] text-white/90 border border-white/10">
                  {post.publication}
                </span>
              </Link>

              <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground mb-3">
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>{post.readMin} min</span>
                    {post.reads && (
                      <>
                        <span>·</span>
                        <span className="text-foreground">{post.reads} reads</span>
                      </>
                    )}
                  </div>

                  <Link to="/blog/$slug" params={{ slug: post.slug }}>
                    <h3 className="font-serif text-xl font-medium tracking-tight leading-snug text-foreground group-hover:opacity-85 transition-opacity line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/60">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em] text-foreground hover:opacity-75 transition-opacity"
                  >
                    Read Preview
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={post.link}
                    target="_blank"
                    rel="noopener"
                    title="Continue reading on Medium"
                    className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Medium
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* ── FOOTER BAR ── */}
        <footer className="mt-24 pt-10 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono uppercase tracking-[0.15em] text-muted-foreground">
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-foreground transition-colors">
              ← Home
            </Link>
            <a href={`mailto:${EMAIL}`} className="hover:text-foreground transition-colors">
              {EMAIL}
            </a>
          </div>
          <a
            href={mediumProfileUrl || MEDIUM}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 text-foreground hover:opacity-80 transition-opacity"
          >
            All articles on Medium
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </footer>
      </div>
    </div>
  );
}
