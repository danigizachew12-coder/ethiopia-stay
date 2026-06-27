import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://ethiopiastay.com";
const siteName = "Ethiopia Stay";
const defaultTitle = "Ethiopia Stay | Unique stays across Ethiopia";
const defaultDescription =
  "Discover verified stays, guesthouses, and apartments across Ethiopia with secure booking and local support.";

export function buildMetadata({
  title,
  description,
  path = "/",
  image = "/og-image.svg",
  keywords,
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  keywords?: string[];
} = {}): Metadata {
  const resolvedTitle = title ? `${title} | ${siteName}` : defaultTitle;
  const resolvedDescription = description || defaultDescription;
  const canonicalUrl = new URL(path, siteUrl).toString();
  const imageUrl = new URL(image, siteUrl).toString();

  return {
    metadataBase: new URL(siteUrl),
    title: resolvedTitle,
    description: resolvedDescription,
    keywords: keywords || [
      "Ethiopia stays",
      "book accommodation Ethiopia",
      "Ethiopia guesthouses",
      "travel Ethiopia",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonicalUrl,
      siteName,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: resolvedTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: [imageUrl],
      site: "@ethiopiastay",
    },
  };
}
