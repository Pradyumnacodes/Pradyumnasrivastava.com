import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { NavHeader } from "@/components/NavHeader";
import { BlogCover } from "@/components/blog/BlogCover";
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
      links: [{ rel: "canonical", href: post.link }],
    };
  },
  component: BlogPostPreviewPage,
  notFoundComponent: () => (
    <div className="min-h-dvh bg-background text-foreground flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
          404
        </p>
        <h1 className="text-2xl font-medium tracking-tight mb-4">Essay not found</h1>
        <Link
          to="/blog"
          className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Writing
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

      {/* Official Medium RSS clientViewed pixel when available */}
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

      <article className="max-w-2xl mx-auto px-6 pt-36 pb-32">
        {/* Top return link + minimal metadata */}
        <div className="flex items-center justify-between gap-4 mb-12 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <Link
            to="/blog"
            className="group inline-flex items-center gap-2 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            Writing
          </Link>

          <span>
            {post.date} · {post.readMin} min
          </span>
        </div>

        {/* Title */}
        <header className="mb-12">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] font-medium tracking-[-0.03em] leading-[1.12] text-foreground">
            {post.title}
          </h1>

          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Published in {post.publication}
            {post.reads ? ` · ${post.reads} reads` : ""}
          </p>
        </header>

        {/* Quiet full-bleed aspect figure */}
        <div className="mb-12 overflow-hidden rounded-lg border border-border/50 bg-secondary aspect-[16/9]">
          <BlogCover
            src={post.coverImg}
            alt={post.title}
            width={1200}
            height={675}
            priority
            className="w-full h-full object-cover"
          />
        </div>

        {/* Opening preview */}
        <div className="relative">
          <div className="space-y-6 text-[17px] leading-[1.8] text-foreground/80 font-normal">
            {post.previewBlocks.map((block: BlogPreviewBlock, idx: number) => {
              if (block.type === "heading") {
                return (
                  <h2
                    key={idx}
                    className="text-xl font-medium text-foreground tracking-tight pt-3"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={idx}
                    className="pl-5 border-l border-border italic text-foreground/90 leading-relaxed my-7"
                  >
                    "{block.text}"
                  </blockquote>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={idx} className="list-disc pl-5 space-y-2 text-muted-foreground">
                    {block.items.map((item: string, j: number) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={idx}>{block.text}</p>;
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none h-24 -mt-20 relative z-10 bg-gradient-to-t from-background via-background/85 to-transparent"
          />
        </div>

        {/* Quiet typographic Medium handoff */}
        <div className="relative z-20 pt-8 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Continue the remaining ~{post.remainingMin} min directly on Medium.
          </p>

          <a
            href={post.link}
            target="_blank"
            rel="noopener"
            className="group shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background font-mono text-[11px] uppercase tracking-[0.14em] font-medium hover:opacity-90 transition-opacity"
          >
            Read on Medium
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* Minimal Next Up list */}
        {related.length > 0 && (
          <div className="mt-24 pt-10 border-t border-border/70">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-6">
              Further Reading
            </p>
            <div className="divide-y divide-border/60">
              {related.map((r: BlogPost) => (
                <Link
                  key={r.slug}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group py-4 flex items-baseline justify-between gap-4 hover:opacity-100 opacity-75 transition-opacity"
                >
                  <span className="text-base font-medium tracking-tight text-foreground group-hover:underline underline-offset-4">
                    {r.title}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {r.readMin}m
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
