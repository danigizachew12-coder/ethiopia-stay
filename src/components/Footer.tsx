import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/Logo";

const footerLinks = {
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/host", label: "Become a Host" },
  ],
  legal: [
    { href: "/terms", label: "Terms" },
    { href: "/privacy", label: "Privacy Policy" },
  ],
  explore: [
    { href: "/search?city=addis-ababa", label: "Addis Ababa" },
    { href: "/search?city=bahir-dar", label: "Bahir Dar" },
    { href: "/search?city=gondar", label: "Gondar" },
    { href: "/search?city=lalibela", label: "Lalibela" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2 lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-500">
              Ethiopia Stay connects travelers with exceptional accommodations across
              Ethiopia — from luxury city apartments to heritage guesthouses in
              ancient holy cities.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-gray-600">
              <a
                href="mailto:hello@ethiopiastay.com"
                className="flex items-center gap-2 transition-colors hover:text-ethiopia-green"
              >
                <Mail className="h-4 w-4 text-ethiopia-green" />
                hello@ethiopiastay.com
              </a>
              <a
                href="tel:+251111234567"
                className="flex items-center gap-2 transition-colors hover:text-ethiopia-green"
              >
                <Phone className="h-4 w-4 text-ethiopia-green" />
                +251 11 123 4567
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-ethiopia-green" />
                Bole, Addis Ababa, Ethiopia
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Company</h3>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-ethiopia-green"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Legal</h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-ethiopia-green"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Destinations</h3>
            <ul className="space-y-2.5">
              {footerLinks.explore.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-ethiopia-green"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-8 sm:flex-row">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Ethiopia Stay. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-10 rounded-full bg-ethiopia-green" />
            <div className="h-2.5 w-10 rounded-full bg-ethiopia-yellow" />
            <div className="h-2.5 w-10 rounded-full bg-ethiopia-red" />
          </div>
        </div>
      </div>
    </footer>
  );
}
