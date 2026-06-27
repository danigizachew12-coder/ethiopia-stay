import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import { buildMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  const { data } = await supabase
    .from("properties")
    .select("title, description, city, image_url")
    .eq("id", id)
    .single();

  const title = data?.title || `${data?.city || "Property"} stay in Ethiopia`;
  const description = data?.description
    ? `${data.description.slice(0, 155)}${data.description.length > 155 ? "..." : ""}`
    : `Book ${title} in Ethiopia with Ethiopia Stay.`;

  return buildMetadata({
    title,
    description,
    path: `/property/${id}`,
    image: data?.image_url || "/og-image.svg",
  });
}

export default function PropertyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
