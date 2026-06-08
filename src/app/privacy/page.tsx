import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Ethiopia Stay",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-gray-400">Last updated: June 2026</p>

      <div className="mt-10 space-y-8 text-gray-600">
        <section>
          <h2 className="text-lg font-semibold text-gray-900">Information We Collect</h2>
          <p className="mt-2 leading-relaxed">
            We collect information you provide when creating an account, making a
            booking, or contacting us — including your name, email address, and
            payment details.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">How We Use Your Information</h2>
          <p className="mt-2 leading-relaxed">
            Your information is used to process bookings, communicate about your
            reservations, improve our services, and send relevant updates with your
            consent.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">Data Security</h2>
          <p className="mt-2 leading-relaxed">
            We implement industry-standard security measures to protect your personal
            data. However, no method of transmission over the internet is 100% secure.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">Your Rights</h2>
          <p className="mt-2 leading-relaxed">
            You may request access to, correction of, or deletion of your personal data
            by contacting hello@ethiopiastay.com.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-gray-900">Contact</h2>
          <p className="mt-2 leading-relaxed">
            For privacy-related inquiries, email us at hello@ethiopiastay.com.
          </p>
        </section>
      </div>
    </div>
  );
}
