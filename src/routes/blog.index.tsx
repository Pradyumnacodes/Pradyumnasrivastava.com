import { createFileRoute, Link } from "@tanstack/react-router";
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
      { title: "Blog — Pradyumna Srivastava" },
      {
        name: "description",
        content:
          "Notes on product systems, craft, and user research — integrated with Medium.",
      },
      { property: "og:title", content: "Blog — Pradyumna Srivastava" },
      {
        property: "og:description",
        content:
          "Notes on product systems, craft, and user research — integrated with Medium.",
      },
    ],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const { posts, mediumProfileUrl } = Route.useLoaderData() as BlogFeedPayload;

  return (
    <div className="min-h-dvh bg-background text-foreground font-sans antialiased selection:bg-foreground/20">
      <NavHeader />

      <div className="max-w-4xl mx-auto px-6 pt-36 pb-28">
        {/* Minimal Architectural Header (matches dir listing aesthetic) */}
        <header className="mb-14">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h1 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Writing · Medium
            </h1>
            <a
              href={mediumProfileUrl || MEDIUM}
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors"
            >
              @ecapsdesign
              <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
          <div className="h-px w-full bg-border" />
        </header>

        {/* Quiet Single-Line Typographic Essay Index */}
        <div className="divide-y divide-border/40 border-b border-border/40">
          {posts.map((post: BlogPost) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group py-5 px-2 -mx-2 rounded-md flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 hover:bg-foreground/[0.025] transition-colors"
            >
              <span className="text-base sm:text-[17px] font-normal tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">
                {post.title}
              </span>

              <div className="shrink-0 flex items-center gap-3 font-mono text-xs text-muted-foreground tabular">
                <span className="hidden md:inline opacity-60">{post.publication}</span>
                <span>{post.date}</span>
                <span className="opacity-40">·</span>
                <span>{post.readMin}m</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
