import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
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
      return { meta: [{ title: "Essay not found — Pradyumna Srivastava" }] };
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
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
          404
        </p>
        <h1 className="text-xl font-medium tracking-tight mb-6">Essay not found</h1>
        <Link
          to="/blog"
          className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Blog
        </Link>
      </div>
    </div>
  ),
});

function BlogPostPreviewPage() {
  const { post, related } = Route.useLoaderData() as BlogPostDetailData;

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

      <div className="max-w-3xl mx-auto px-6 pt-36 pb-28">
        {/* Minimal Breadcrumb Header (matches dir.$slug aesthetic) */}
        <div className="mb-12">
          <div className="flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/blog" className="hover:text-foreground transition-colors shrink-0">
                /blog
              </Link>
              <span className="opacity-40">/</span>
              <span className="text-foreground truncate">{post.publication}</span>
            </div>
            <span className="shrink-0 tabular">
              {post.date} · {post.readMin}m
            </span>
          </div>
          <div className="h-px w-full bg-border" />
        </div>

        {/* Clean Minimal Reading Sheet */}
        <article className="font-sans font-light">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-snug mb-8">
            {post.title}
          </h1>

          <div className="mb-10 overflow-hidden rounded-lg border border-border/50 bg-secondary/40 aspect-[16/9]">
            <BlogCover
              src={post.coverImg}
              alt={post.title}
              width={1080}
              height={608}
              priority
              className="w-full h-full object-cover"
            />
          </div>

          <div className="relative">
            <div className="space-y-5 text-[16px] leading-[1.85] text-foreground/80">
              {post.previewBlocks.map((block: BlogPreviewBlock, idx: number) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={idx}
                      className="text-lg font-medium text-foreground tracking-tight pt-3"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={idx}
                      className="pl-4 border-l border-border italic text-muted-foreground leading-relaxed my-6"
                    >
                      "{block.text}"
                    </blockquote>
                  );
                }
                if (block.type === "list") {
                  return (
                    <ul key={idx} className="list-disc pl-5 space-y-1.5 text-muted-foreground">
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
              className="pointer-events-none h-20 -mt-16 relative z-10 bg-gradient-to-t from-background via-background/85 to-transparent"
            />
          </div>

          {/* Minimal Medium Continuation Row */}
          <div className="relative z-20 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="font-mono text-xs text-muted-foreground">
              {post.remainingMin}m remaining on Medium · counts as a full read
            </span>

            <a
              href={post.link}
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground hover:opacity-80 transition-opacity underline underline-offset-4 decoration-foreground/40 hover:decoration-foreground"
            >
              Continue on Medium
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </article>

        {/* Minimal Related Links */}
        {related.length > 0 && (
          <div className="mt-20 pt-8 border-t border-border/50">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-4">
              Next
            </p>
            <div className="divide-y divide-border/30">
              {related.map((r: BlogPost) => (
                <Link
                  key={r.slug}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group py-3 flex items-baseline justify-between gap-4 text-sm text-foreground/75 hover:text-foreground transition-colors"
                >
                  <span className="truncate">{r.title}</span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground tabular">
                    {r.readMin}m
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
