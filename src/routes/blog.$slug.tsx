import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { BlogCover } from "@/components/blog/BlogCover";
import {
  fetchMediumPostBySlug,
  type BlogPost,
  type BlogPreviewBlock,
} from "@/lib/medium.functions";
import { EMAIL } from "@/data/portfolio-data";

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
    <div className="dark min-h-dvh bg-[#09090B] text-[#F4F4F2] flex items-center justify-center px-6">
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
    <div className="dark relative min-h-dvh w-full overflow-x-hidden bg-[#09090B] text-[#F4F4F2] font-sans antialiased selection:bg-foreground/20">
      {/* Subtle Ambient Backdrop matching Hero */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#09090B]">
        <div className="absolute inset-0 bg-[#09090B]/88 z-10 backdrop-blur-[8px]" />
        <img
          src={`https://wsrv.nl/?url=${encodeURIComponent(post.coverImg)}&w=1200&h=800&fit=cover&output=jpg`}
          alt=""
          loading="eager"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20 grayscale contrast-125 scale-105"
        />
      </div>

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

      <article className="relative z-10 w-full min-h-dvh flex flex-col lg:block px-6 py-12 lg:p-0">
        {/* Left Fixed Column (35% Width — identical to Hero) */}
        <aside className="lg:fixed lg:inset-y-12 lg:left-0 lg:w-[35%] lg:pl-12 lg:pr-6 flex flex-col justify-between z-20 pointer-events-auto mb-12 lg:mb-0">
          <div>
            <Link to="/" className="inline-block group">
              <span className="text-[clamp(1.25rem,2vw,1.75rem)] font-medium tracking-[-0.04em] text-foreground leading-none group-hover:opacity-80 transition-opacity">
                Pradyumna Srivastava
              </span>
            </Link>
            <p className="text-[clamp(0.875rem,1.2vw,1rem)] tracking-tight text-muted-foreground font-normal mt-2 leading-none">
              {post.publication} · {post.date}
            </p>
          </div>

          <div>
            <p className="text-[clamp(0.875rem,1vw,1rem)] tracking-tight text-muted-foreground font-normal leading-relaxed antialiased">
              Opening preview ({post.readMin} min total read). Continue on Medium so your reading time and claps count directly toward the story.
            </p>

            <div className="flex flex-wrap items-center gap-6 lg:gap-8 pt-6 pb-4 lg:pt-8 lg:pb-8 font-sans font-light tracking-tight text-[clamp(0.75rem,0.8vw,0.875rem)]">
              <Link
                to="/blog"
                className="group relative flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-300 py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-500 ease-out group-hover:-translate-x-1" />
                <span>All Essays</span>
                <span className="absolute left-0 bottom-1 w-0 h-[1px] bg-foreground transition-all duration-500 ease-out group-hover:w-full" />
              </Link>

              <a
                href={post.link}
                target="_blank"
                rel="noopener"
                className="group relative flex items-center gap-2 text-foreground transition-colors duration-300 py-2"
              >
                <span>Read on Medium</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span className="absolute left-0 bottom-1 w-full h-[1px] bg-foreground/60 group-hover:bg-foreground transition-colors duration-300" />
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

            <div className="hidden lg:flex items-center justify-between text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground/70 border-t border-border pt-6 mt-2">
              <span>{post.readMin} min read</span>
              <span>{post.views ? `${post.views} Views` : post.publication}</span>
            </div>
          </div>
        </aside>

        {/* Right Reading Column (60% Width) */}
        <div className="lg:ml-[40%] lg:w-[60%] lg:pl-4 lg:pr-12 xl:pr-24 lg:py-16 z-10">
          <div className="max-w-2xl">
            <h1 className="animate-entrance-glass text-[clamp(2rem,4vw,3.5rem)] font-medium tracking-[-0.035em] leading-[1.06] text-foreground mb-10">
              {post.title}
            </h1>

            <div className="mb-10 overflow-hidden rounded-lg border border-border/50 bg-[#121215] aspect-[16/9]">
              <BlogCover
                src={post.coverImg}
                alt={post.title}
                width={1200}
                height={675}
                priority
                className="w-full h-full object-cover"
              />
            </div>

            <div className="relative">
              <div className="space-y-6 text-[17px] leading-[1.85] text-foreground/80 font-normal">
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
                className="pointer-events-none h-24 -mt-20 relative z-10 bg-gradient-to-t from-[#09090B] via-[#09090B]/85 to-transparent"
              />
            </div>

            {/* Minimal Medium Handoff */}
            <div className="relative z-20 pt-8 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <span className="text-sm text-muted-foreground">
                ~{post.remainingMin} min remaining on Medium
              </span>

              <a
                href={post.link}
                target="_blank"
                rel="noopener"
                className="group relative inline-flex items-center gap-2 text-sm font-medium tracking-tight text-foreground py-1.5"
              >
                <span>Continue reading on Medium</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span className="absolute left-0 bottom-0 w-full h-[1px] bg-foreground/50 group-hover:bg-foreground transition-colors" />
              </a>
            </div>

            {/* Further Reading (Hero Ghost Typography Style) */}
            {related.length > 0 && (
              <div className="mt-20 pt-10 border-t border-border/70">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-6">
                  More Essays
                </p>
                <div className="flex flex-col gap-5 group/more">
                  {related.map((r: BlogPost) => (
                    <Link
                      key={r.slug}
                      to="/blog/$slug"
                      params={{ slug: r.slug }}
                      className="group/m flex items-baseline justify-between gap-6 transition-opacity duration-500 lg:group-hover/more:opacity-25 hover:!opacity-100"
                    >
                      <span className="text-xl md:text-2xl font-medium tracking-[-0.025em] text-ghost group-hover/m:text-foreground transition-colors duration-300">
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
          </div>
        </div>
      </article>
    </div>
  );
}
