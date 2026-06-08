import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Ethiopia Stay",
  description: "Learn about Ethiopia Stay — Ethiopia's premier accommodation platform.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">About Ethiopia Stay</h1>
      <p className="mt-2 text-gray-500">Connecting travelers with exceptional Ethiopian hospitality.</p>

      <div className="prose prose-gray mt-10 max-w-none space-y-6 text-gray-600">
        <p>
          Ethiopia Stay is a premium travel and accommodation platform dedicated to
          showcasing the best places to stay across Ethiopia. From the cosmopolitan
          energy of Addis Ababa to the spiritual wonder of Lalibela, we help travelers
          discover unique, verified accommodations.
        </p>
        <p>
          Founded with a mission to elevate Ethiopian tourism, we partner with local
          hosts and hoteliers to offer authentic experiences backed by modern booking
          convenience, transparent pricing, and 24/7 customer support.
        </p>
        <p>
          Our team is based in Addis Ababa and passionate about sharing Ethiopia&apos;s
          rich culture, landscapes, and warm hospitality with the world.
        </p>
      </div>

      <Link href="/" className="btn-primary mt-10 inline-block">
        Explore Stays
      </Link>
    </div>
  );
}
