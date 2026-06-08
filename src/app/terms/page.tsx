import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Ethiopia Stay",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
      <p className="mt-2 text-sm text-gray-400">Last updated: June 2026</p>

      <div className="mt-10 space-y-8 text-gray-600">
        <section>
          <h2 className="text-lg font-semibold text-gray-900">1. Acceptance of Terms</h2>
          <p className="mt-2 leading-relaxed">
            By accessing or using Ethiopia Stay, you agree to be bound by these Terms of
            Service. If you do not agree, please do not use our platform.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">2. Bookings & Payments</h2>
          <p className="mt-2 leading-relaxed">
            All bookings made through Ethiopia Stay are subject to availability and
            confirmation. Prices displayed are per night in USD and may vary. Payment
            terms will be communicated at the time of booking.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">3. Host Responsibilities</h2>
          <p className="mt-2 leading-relaxed">
            Hosts are responsible for providing accurate listing information, maintaining
            their properties to a high standard, and honoring confirmed reservations.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">4. Cancellations</h2>
          <p className="mt-2 leading-relaxed">
            Cancellation policies vary by property. Please review the specific
            cancellation terms on each listing before booking.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">5. Contact</h2>
          <p className="mt-2 leading-relaxed">
            For questions about these terms, contact us at hello@ethiopiastay.com.
          </p>
        </section>
      </div>
    </div>
  );
}
