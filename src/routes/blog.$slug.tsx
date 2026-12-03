import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { EditorialShell } from "@/components/case-study/EditorialCaseStudy";
import { BlogCover } from "@/components/blog/BlogCover";
import {
  fetchMediumPostBySlug,
  type BlogPost,
  type BlogPreviewBlock,
} from "@/lib/medium.functions";
import { MEDIUM } from "@/data/portfolio-data";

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
    <EditorialShell>
      <div className="max-w-3xl mx-auto px-6 py-28 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400 mb-3">
          404
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 mb-6">
          Essay not found
        </h1>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white underline underline-offset-4"
        >
          ← Back to all essays
        </Link>
      </div>
    </EditorialShell>
  ),
});

function BlogPostPreviewPage() {
  const { post, related } = Route.useLoaderData() as BlogPostDetailData;

  return (
    <EditorialShell
      footerHeadline="Read all stories directly on Medium."
      footerCTA={{ label: "medium.com/@ecapsdesign", href: MEDIUM }}
      footerLinks={[{ label: "All Essays", href: "/blog" }]}
    >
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

      <article className="max-w-4xl mx-auto px-6 md:px-12 pt-12 pb-24 text-[18px] leading-[1.8] text-neutral-800 dark:text-neutral-300 font-sans antialiased">
        {/* Back to Blog */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            to="/blog"
            className="group inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            All Essays
          </Link>

          <a
            href={post.link}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          >
            Original on Medium
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* ── HEADER (matches PaperView) ── */}
        <header className="mb-10">
          <h1 className="text-[36px] sm:text-[44px] md:text-[50px] leading-[1.15] font-bold text-neutral-900 dark:text-neutral-100 mb-6 tracking-tight">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 border-y border-neutral-200 dark:border-neutral-800 py-4 text-sm text-neutral-500 dark:text-neutral-400">
            <div className="w-9 h-9 rounded-full bg-neutral-900 dark:bg-neutral-800 text-white dark:text-neutral-100 flex items-center justify-center font-bold text-xs shrink-0 border border-transparent dark:border-neutral-700">
              PS
            </div>
            <div>
              <div className="font-medium text-neutral-900 dark:text-neutral-100">
                Pradyumna Srivastava
              </div>
              <div className="text-xs mt-0.5">
                Published in {post.publication} · {post.readMin} min read · {post.date}
                {post.views ? ` · ${post.views} Views` : ""}
                {post.reads ? ` · ${post.reads} Reads` : ""}
              </div>
            </div>
          </div>
        </header>

        {/* ── COVER FIGURE ── */}
        <figure className="my-10">
          <div className="overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 aspect-[16/9]">
            <BlogCover
              src={post.coverImg}
              alt={post.title}
              width={1200}
              height={675}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </figure>

        {/* ── ARTICLE PREVIEW BODY ── */}
        <div className="relative">
          <div className="space-y-5">
            {post.previewBlocks.map((block: BlogPreviewBlock, idx: number) => {
              if (block.type === "heading") {
                return (
                  <h2
                    key={idx}
                    className="text-[24px] font-bold text-neutral-900 dark:text-neutral-100 pt-4 tracking-tight leading-tight"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={idx}
                    className="pl-5 border-l-2 border-neutral-900 dark:border-neutral-600 text-[20px] italic text-neutral-600 dark:text-neutral-300 leading-[1.5] my-6"
                  >
                    "{block.text}"
                  </blockquote>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={idx} className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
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
            className="pointer-events-none h-24 -mt-20 relative z-10 bg-gradient-to-t from-white dark:from-[#09090B] via-white/80 dark:via-[#09090B]/80 to-transparent"
          />
        </div>

        {/* ── CONTINUE ON MEDIUM HANDOFF ── */}
        <div className="relative z-20 mt-4 p-6 md:p-8 bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-[20px] font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
              Continue reading on Medium
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
              Finish the remaining ~{post.remainingMin} min directly on Medium so your reading time and claps count toward the story.
            </p>
          </div>

          <a
            href={post.link}
            target="_blank"
            rel="noopener"
            className="group shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Read Full Story
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* ── MORE ESSAYS ── */}
        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-neutral-200 dark:border-neutral-800">
            <h3 className="text-[18px] font-bold text-neutral-900 dark:text-neutral-100 mb-4 tracking-tight">
              More from Medium
            </h3>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {related.map((r: BlogPost) => (
                <Link
                  key={r.slug}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group py-4 flex items-baseline justify-between gap-4"
                >
                  <span className="text-base font-medium text-neutral-800 dark:text-neutral-200 group-hover:text-neutral-900 dark:group-hover:text-white group-hover:underline underline-offset-4">
                    {r.title}
                  </span>
                  <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                    {r.readMin} min · {r.date}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </EditorialShell>
  );
}
