"use client";

import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you! Our team will get back to you within 24 hours.");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Contact Us</h1>
        <p className="mt-2 text-gray-500">We&apos;d love to hear from you.</p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card-premium flex items-start gap-4 p-6">
            <Mail className="mt-0.5 h-5 w-5 text-ethiopia-green" />
            <div>
              <p className="font-semibold text-gray-900">Email</p>
              <a href="mailto:hello@ethiopiastay.com" className="text-sm text-gray-500 hover:text-ethiopia-green">
                hello@ethiopiastay.com
              </a>
            </div>
          </div>
          <div className="card-premium flex items-start gap-4 p-6">
            <Phone className="mt-0.5 h-5 w-5 text-ethiopia-green" />
            <div>
              <p className="font-semibold text-gray-900">Phone</p>
              <a href="tel:+251111234567" className="text-sm text-gray-500 hover:text-ethiopia-green">
                +251 11 123 4567
              </a>
            </div>
          </div>
          <div className="card-premium flex items-start gap-4 p-6">
            <MapPin className="mt-0.5 h-5 w-5 text-ethiopia-green" />
            <div>
              <p className="font-semibold text-gray-900">Office</p>
              <p className="text-sm text-gray-500">Bole Road, Addis Ababa, Ethiopia</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-premium space-y-5 p-6 sm:p-8">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Name</label>
            <input type="text" className="input-field" required placeholder="Your name" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
            <input type="email" className="input-field" required placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Message</label>
            <textarea className="input-field min-h-[120px] resize-none" required placeholder="How can we help?" />
          </div>
          <button type="submit" className="btn-primary w-full">Send Message</button>
        </form>
      </div>
    </div>
  );
}
