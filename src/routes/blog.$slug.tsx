import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight, Clock, Eye, BookOpen, CheckCircle2 } from "lucide-react";
import { NavHeader } from "@/components/NavHeader";
import { BlogCover, formatCategoryLabel } from "@/components/blog/BlogCover";
import {
  fetchMediumPostBySlug,
  type BlogPost,
  type BlogPreviewBlock,
} from "@/lib/medium.functions";

interface BlogPostDetailData {
  post: BlogPost;
  related: BlogPost[];
  syncedLive: boolean;
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }): Promise<BlogPostDetailData> => {
    const res = await fetchMediumPostBySlug({ data: { slug: params.slug } });
    if (!res.post) {
      throw notFound();
    }
    return {
      post: res.post,
      related: res.related,
      syncedLive: res.syncedLive,
    };
  },
  head: ({ loaderData }) => {
    const data = loaderData as BlogPostDetailData | undefined;
    const post = data?.post;
    if (!post) {
      return { meta: [{ title: "Article not found — Pradyumna Srivastava" }] };
    }
    return {
      meta: [
        { title: `${post.title} — Pradyumna Srivastava` },
        { name: "description", content: post.excerpt },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:image", content: post.coverImg },
        { property: "og:type", content: "article" },
      ],
      links: [
        // Point canonical URL directly to the original Medium essay for clean SEO attribution
        { rel: "canonical", href: post.link },
      ],
    };
  },
  component: BlogPostPreviewPage,
  notFoundComponent: () => (
    <div className="min-h-dvh bg-background text-foreground flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
          404
        </p>
        <h1 className="font-serif text-3xl mb-4">Article not found</h1>
        <p className="text-sm text-muted-foreground mb-8">
          That essay may have moved or is only listed directly on Medium.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-xs font-mono uppercase tracking-[0.15em]"
        >
          ← Back to Blog
        </Link>
      </div>
    </div>
  ),
});

function BlogPostPreviewPage() {
  const { post, related } = Route.useLoaderData() as BlogPostDetailData;

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="min-h-dvh bg-background text-foreground font-sans antialiased selection:bg-foreground/20">
      <NavHeader />

      {/* Official Medium RSS clientViewed telemetry pixel (present on live RSS items) */}
      {post.statPixelUrl && (
        <img
          src={post.statPixelUrl}
          alt=""
          width={1}
          height={1}
          aria-hidden="true"
          className="sr-only pointer-events-none"
        />
      )}

      <article className="max-w-4xl mx-auto px-6 md:px-12 pt-32 pb-28">
        {/* Back link */}
        <div className="mb-10 flex items-center justify-between gap-4">
          <Link
            to="/blog"
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            All Articles
          </Link>

          <a
            href={post.link}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors"
          >
            Read Full Story on Medium
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Header */}
        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-5">
            <span className="px-2.5 py-0.5 rounded-full border border-border bg-secondary text-foreground">
              {post.publication}
            </span>
            <span>{post.date}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {post.readMin} min read
            </span>
            {post.views && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-foreground">
                  <Eye className="w-3 h-3" />
                  {post.views} Views{post.reads ? ` / ${post.reads} Reads` : ""}
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium tracking-[-0.025em] leading-[1.1] text-foreground">
            {post.title}
          </h1>

          {/* Author row */}
          <div className="mt-8 py-4 border-y border-border flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary border border-border text-foreground flex items-center justify-center font-mono text-xs font-semibold">
                PS
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">Pradyumna Srivastava</div>
                <div className="text-xs text-muted-foreground">
                  Originally published in {post.publication} on Medium
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {post.categories.slice(0, 3).map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-1 rounded-md bg-secondary/70 border border-border font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
                >
                  {formatCategoryLabel(cat)}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Cover Image */}
        <div className="mb-12 rounded-xl overflow-hidden border border-border bg-secondary aspect-[16/9]">
          <BlogCover
            src={post.coverImg}
            alt={post.title}
            width={1280}
            height={720}
            priority
            className="w-full h-full object-cover"
          />
        </div>

        {/* Opening Preview Body + Gradient Fade */}
        <div className="relative">
          <div className="space-y-6 text-[18px] leading-[1.8] text-neutral-700 dark:text-neutral-300 font-sans">
            {post.previewBlocks.map((block, idx) => {
              if (block.type === "heading") {
                return (
                  <h2
                    key={idx}
                    className="text-2xl font-semibold text-foreground tracking-tight pt-4"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={idx}
                    className="pl-5 border-l-2 border-foreground/70 italic text-xl text-foreground/90 leading-relaxed my-8"
                  >
                    "{block.text}"
                  </blockquote>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={idx} className="list-disc pl-6 space-y-2 text-muted-foreground">
                    {block.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={idx}>{block.text}</p>;
            })}
          </div>

          {/* Subtle gradient fade at bottom of preview */}
          <div
            aria-hidden="true"
            className="pointer-events-none h-24 -mt-20 relative z-10 bg-gradient-to-t from-background via-background/80 to-transparent"
          />
        </div>

        {/* ── CONTINUE READING ON MEDIUM CTA CARD ── */}
        <div className="relative z-20 mt-4 rounded-2xl border border-border bg-card p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-500 dark:text-emerald-400 mb-3">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Counts directly toward Medium reads & claps
              </div>
              <h3 className="font-serif text-2xl md:text-3xl font-medium text-foreground tracking-tight">
                Continue reading on Medium
              </h3>
              <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed">
                Finish the remaining ~{post.remainingMin} min of this story on Medium ({post.publication}) so your visit, reading time, and highlights are counted directly on the original piece.
              </p>
            </div>

            <a
              href={post.link}
              target="_blank"
              rel="noopener"
              className="shrink-0 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-foreground text-background font-mono text-xs uppercase tracking-[0.14em] font-semibold hover:opacity-90 transition-all hover:scale-[1.02]"
            >
              <BookOpen className="w-4 h-4" />
              Read Full Story
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* ── MORE STORIES ── */}
        {related.length > 0 && (
          <section className="mt-24 pt-12 border-t border-border">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl text-foreground tracking-tight">
                More from the blog
              </h2>
              <Link
                to="/blog"
                className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground transition-colors"
              >
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group rounded-xl border border-border bg-card p-5 hover:border-foreground/30 transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                      {r.publication} · {r.readMin} min
                    </div>
                    <h3 className="font-serif text-base font-medium text-foreground leading-snug group-hover:opacity-80 transition-opacity line-clamp-2">
                      {r.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground group-hover:text-foreground transition-colors">
                    Read preview →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
