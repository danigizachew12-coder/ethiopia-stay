"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarDays,
  DollarSign,
  Eye,
  Home,
  Star,
  TrendingUp,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface PropertyPerformance {
  id: string;
  title: string;
  imageUrl: string;
  views: number;
  bookings: number;
  revenue: number;
  rating: number;
}

interface HostStats {
  totalProperties: number;
  totalBookings: number;
  totalRevenue: number;
  averageRating: number;
}

export default function HostAnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<HostStats>({
    totalProperties: 0,
    totalBookings: 0,
    totalRevenue: 0,
    averageRating: 0,
  });
  const [properties, setProperties] = useState<PropertyPerformance[]>([]);

  useEffect(() => {
    async function loadAnalytics() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!userProfile || (userProfile.role !== "host" && userProfile.role !== "admin")) {
        router.push("/");
        return;
      }

      const { data: hostProperties } = await supabase
        .from("properties")
        .select("id, title, image_url, images")
        .eq("host_id", userProfile.id);

      const propertyIds = (hostProperties || []).map((property: any) => property.id);

      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("id, property_id, total_price")
        .in("property_id", propertyIds);

      const { data: paymentsData } = await supabase
        .from("payments")
        .select("amount, status, booking_id")
        .in("booking_id", (bookingsData || []).map((booking: any) => booking.id));

      const { data: viewsData } = await supabase
        .from("property_views")
        .select("property_id")
        .in("property_id", propertyIds);

      const { data: reviewsData } = await supabase
        .from("reviews")
        .select("property_id, rating")
        .in("property_id", propertyIds);

      const bookingCounts = new Map<number, number>();
      const bookingRevenue = new Map<number, number>();
      const viewCounts = new Map<number, number>();
      const reviewMap = new Map<number, number[]>();

      (bookingsData || []).forEach((booking: any) => {
        bookingCounts.set(booking.property_id, (bookingCounts.get(booking.property_id) || 0) + 1);
      });

      (paymentsData || []).forEach((payment: any) => {
        if (payment.status !== "paid") return;
        const booking = (bookingsData || []).find((item: any) => item.id === payment.booking_id);
        if (!booking) return;
        const existing = bookingRevenue.get(booking.property_id) || 0;
        bookingRevenue.set(booking.property_id, existing + Number(payment.amount || 0));
      });

      (viewsData || []).forEach((view: any) => {
        viewCounts.set(view.property_id, (viewCounts.get(view.property_id) || 0) + 1);
      });

      (reviewsData || []).forEach((review: any) => {
        const current = reviewMap.get(review.property_id) || [];
        current.push(Number(review.rating || 0));
        reviewMap.set(review.property_id, current);
      });

      const performance = (hostProperties || []).map((property: any) => {
        const ratings = reviewMap.get(property.id) || [];
        const averagePropertyRating = ratings.length
          ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
          : 0;

        return {
          id: String(property.id),
          title: property.title || "Untitled Property",
          imageUrl: Array.isArray(property.images)
            ? property.images[0]
            : property.image_url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
          views: viewCounts.get(property.id) || 0,
          bookings: bookingCounts.get(property.id) || 0,
          revenue: bookingRevenue.get(property.id) || 0,
          rating: averagePropertyRating,
        };
      });

      setProperties(performance);
      setStats({
        totalProperties: performance.length,
        totalBookings: bookingsData?.length || 0,
        totalRevenue: performance.reduce((sum, item) => sum + item.revenue, 0),
        averageRating:
          performance.length > 0
            ? performance.reduce((sum, item) => sum + item.rating, 0) / performance.length
            : 0,
      });
      setLoading(false);
    }

    loadAnalytics();
  }, [router]);

  const maxViews = useMemo(() => {
    if (!properties.length) return 1;
    return Math.max(...properties.map((property) => property.views), 1);
  }, [properties]);

  const maxRevenue = useMemo(() => {
    if (!properties.length) return 1;
    return Math.max(...properties.map((property) => property.revenue), 1);
  }, [properties]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent" />
          <p className="text-gray-500">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Host Analytics</h1>
            <p className="mt-1 text-gray-500">Understand how your listings are performing</p>
          </div>
        </div>
        <Link
          href="/host"
          className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-ethiopia-green transition-colors hover:bg-green-100"
        >
          <Home className="h-4 w-4" />
          Back to Host Dashboard
        </Link>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50">
            <Building2 className="h-5 w-5 text-ethiopia-green" />
          </div>
          <p className="text-sm text-gray-500">Total Properties</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalProperties}</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50">
            <CalendarDays className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50">
            <DollarSign className="h-5 w-5 text-amber-600" />
          </div>
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">${stats.totalRevenue.toFixed(0)}</p>
        </div>
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50">
            <Star className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-sm text-gray-500">Average Rating</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats.averageRating.toFixed(1)}</p>
        </div>
      </div>

      <div className="mb-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-ethiopia-green" />
            <h2 className="text-lg font-semibold text-gray-900">Performance Snapshot</h2>
          </div>
          <div className="space-y-4">
            {properties.map((property) => (
              <div key={property.id}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{property.title}</span>
                  <span className="text-gray-500">{property.views} views</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-ethiopia-green"
                    style={{ width: `${(property.views / maxViews) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-ethiopia-green" />
            <h2 className="text-lg font-semibold text-gray-900">Revenue by Property</h2>
          </div>
          <div className="space-y-4">
            {properties.map((property) => (
              <div key={property.id}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{property.title}</span>
                  <span className="text-gray-500">${property.revenue}</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-amber-500"
                    style={{ width: `${(property.revenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-ethiopia-green" />
          <h2 className="text-lg font-semibold text-gray-900">Property Performance</h2>
        </div>

        {properties.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-10 text-center shadow-sm">
            <Building2 className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-lg font-semibold text-gray-900">No property performance data yet</p>
            <p className="mt-2 text-gray-500">Once guests view and book your properties, analytics will appear here.</p>
          </div>
        ) : (
          properties.map((property) => (
            <div key={property.id} className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-28 overflow-hidden rounded-2xl">
                    <Image
                      src={property.imageUrl}
                      alt={property.title}
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{property.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {property.views} views
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {property.bookings} bookings
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        ${property.revenue}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        {property.rating.toFixed(1)} rating
                      </span>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm font-medium text-ethiopia-green">
                  {property.bookings > 0 ? "Strong demand" : "New listing"}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
