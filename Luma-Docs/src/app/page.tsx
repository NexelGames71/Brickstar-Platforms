import { DocsHome } from "@/components/docs-home";
import { DocsFrame } from "@/components/docs-frame";
import { getDocBySlug } from "@/content/docs";
import { notFound } from "next/navigation";

export default function HomePage() {
  const page = getDocBySlug("overview");
  if (!page) notFound();

  return (
    <DocsFrame page={page}>
      <DocsHome />
    </DocsFrame>
  );
}
