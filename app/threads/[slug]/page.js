import { getRelatedThreads, getThreadByIdOrSlug } from "@/app/data/threads";
import ThreadsDetailsPage from "@/features/threads/threads-details-page";
import { notFound } from "next/navigation";
import React from "react";

const Page = async ({ params }) => {
  const { slug } = await params;

  const post = getThreadByIdOrSlug(slug);
  const related = getRelatedThreads(slug)

  console.log(related)
  if (!post || post.status !== "published") {
    notFound();
  }
  return <ThreadsDetailsPage post={post} more={related} />;
};

export default Page;
