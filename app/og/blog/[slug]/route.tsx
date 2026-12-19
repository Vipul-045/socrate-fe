import { POSTS, getPost } from "@/lib/blog";
import { ogCard } from "@/lib/og";

/* /og/blog/<slug>: the share card for each blog post, pre-rendered at
   build time. Any other slug is a 404. */

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) return new Response("Not found", { status: 404 });

  return ogCard({
    eyebrow: "Blog",
    title: post.title,
    footer: `${post.category} · ${post.readingMinutes} min read`,
  });
}
