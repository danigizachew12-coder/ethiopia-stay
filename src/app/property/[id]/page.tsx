"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Star,
  MapPin,
  Users,
  Bed,
  Bath,
  Check,
  ArrowLeft,
  Heart,
  MessageCircle,
  Shield,
  X,
} from "lucide-react";
const PropertyMap = dynamic(() => import("@/components/PropertyMap"), { ssr: false });
import { supabase } from "@/lib/supabase";
import { createNotification } from "@/lib/notifications";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

interface Property {
  id: string;
  title: string;
  location: string;
  city: string;
  description: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  images: string[];
  amenities: string[];
  hostId: string;
  hostName: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  featured?: boolean;
  hostVerified?: boolean;
  safetyChecked?: boolean;
  reportCount?: number;
  isActive?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  user_name?: string;
}

export default function PropertyPage({ params }: PropertyPageProps) {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    comment: "",
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    guestName: "",
    guestEmail: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({
    reason: "Fake listing",
    description: "",
  });
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [bookingCompleted, setBookingCompleted] = useState(false);

  const reportReasons = [
    "Fake listing",
    "Wrong information",
    "Unsafe property",
    "Scam/fraud",
    "Other",
  ];

  useEffect(() => {
    async function fetchProperty() {
      const { id } = await params;

      // Fetch user session
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
      }

      // Fetch property from Supabase by id
      const { data: propertyData, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();

      if (!propertyData || error) {
        notFound();
        return;
      }

      // Map Supabase fields to Property interface
      const mappedProperty: Property = {
        id: propertyData.id,
        title: propertyData.title || propertyData.description || "Untitled Property",
        location: propertyData.location || propertyData.address || propertyData.city || "Unknown Location",
        city: propertyData.city || "Unknown City",
        description: propertyData.description || "",
        pricePerNight: propertyData.price_per_night || 0,
        rating: propertyData.rating || 4.5,
        reviewCount: propertyData.review_count || 0,
        images: Array.isArray(propertyData.images) ? propertyData.images : (propertyData.image_url ? [propertyData.image_url] : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"]),
        amenities: Array.isArray(propertyData.amenities) ? propertyData.amenities : [],
        hostId: propertyData.host_id || propertyData.hostId || "unknown",
        hostName: propertyData.host_name || propertyData.hostName || "Unknown Host",
        maxGuests: propertyData.max_guests || propertyData.maxGuests || 2,
        bedrooms: propertyData.bedrooms || 1,
        bathrooms: propertyData.bathrooms || 1,
        featured: propertyData.featured || false,
        latitude: propertyData.latitude !== null && propertyData.latitude !== undefined ? Number(propertyData.latitude) : null,
        longitude: propertyData.longitude !== null && propertyData.longitude !== undefined ? Number(propertyData.longitude) : null,
        hostVerified: propertyData.host_verified ?? false,
        safetyChecked: propertyData.safety_checked ?? false,
        reportCount: propertyData.report_count || 0,
        isActive: propertyData.is_active ?? true,
      };

      setProperty(mappedProperty);

      await supabase.from("property_views").insert([
        {
          property_id: propertyData.id,
          user_id: session?.user?.id ?? null,
        },
      ]);

      // Check if property is favorited
      if (session) {
        const { data: favoriteData } = await supabase
          .from("favorites")
          .select("*")
          .eq("user_id", session.user.id)
          .eq("property_id", propertyData.id)
          .single();

        setIsFavorite(!!favoriteData);
      }

      // Fetch reviews for this property
      const { data: reviewsData } = await supabase
        .from("reviews")
        .select(`
          *,
          user_profiles (
            full_name
          )
        `)
        .eq("property_id", propertyData.id)
        .order("created_at", { ascending: false });

      if (reviewsData) {
        const mappedReviews = reviewsData.map((review: any) => ({
          id: review.id,
          user_id: review.user_id,
          rating: review.rating,
          comment: review.comment,
          created_at: review.created_at,
          user_name: review.user_profiles?.full_name || "Anonymous",
        }));
        setReviews(mappedReviews);
      }

      setLoading(false);
    }

    fetchProperty();
  }, [params]);

  const calculateNights = () => {
    if (!bookingForm.checkIn || !bookingForm.checkOut) return 0;
    const checkIn = new Date(bookingForm.checkIn);
    const checkOut = new Date(bookingForm.checkOut);
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateTotalPrice = () => {
    if (!property) return 0;
    const nights = calculateNights();
    return nights * property.pricePerNight;
  };

  const toggleFavorite = async () => {
    if (!user || !property) return;

    try {
      if (isFavorite) {
        // Remove from favorites
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("property_id", property.id);

        if (error) throw error;
        setIsFavorite(false);
      } else {
        // Add to favorites
        const { error } = await supabase
          .from("favorites")
          .insert([{
            user_id: user.id,
            property_id: property.id,
          }]);

        if (error) throw error;
        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !property || reviewForm.rating === 0) return;

    try {
      // Insert review
      const { error: reviewError } = await supabase
        .from("reviews")
        .insert([{
          property_id: property.id,
          user_id: user.id,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }]);

      if (reviewError) throw reviewError;

      // Fetch user profile for the new review
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      // Add new review to state
      const newReview: Review = {
        id: Date.now().toString(),
        user_id: user.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        created_at: new Date().toISOString(),
        user_name: userProfile?.full_name || "Anonymous",
      };
      setReviews([newReview, ...reviews]);

      // Calculate and update property rating
      const allReviews = [...reviews, newReview];
      const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

      const { error: updateError } = await supabase
        .from("properties")
        .update({
          rating: avgRating,
          review_count: allReviews.length,
        })
        .eq("id", property.id);

      if (updateError) throw updateError;

      // Notify host about new review
      await createNotification(
        property.hostId,
        "New Review Received",
        "You received a new review for your property.",
        "review_received"
      );

      // Update local property state
      setProperty({
        ...property,
        rating: avgRating,
        reviewCount: allReviews.length,
      });

      // Reset form
      setReviewForm({ rating: 0, comment: "" });
      setShowReviewForm(false);

      setMessage({ type: "success", text: "Review submitted successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error submitting review:", error);
      setMessage({ type: "error", text: "Failed to submit review. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !property) return;

    try {
      const newReportCount = (property.reportCount ?? 0) + 1;
      const isActive = newReportCount < 3;

      const { error: reportError } = await supabase.from("property_reports").insert([{
        property_id: property.id,
        reporter_id: user.id,
        reason: reportForm.reason,
        description: reportForm.description,
        status: "pending",
      }]);

      if (reportError) throw reportError;

      const { error: updateError } = await supabase
        .from("properties")
        .update({
          report_count: newReportCount,
          is_active: isActive,
        })
        .eq("id", property.id);

      if (updateError) throw updateError;

      setProperty({
        ...property,
        reportCount: newReportCount,
        isActive,
      });
      setShowReportModal(false);
      setReportForm({ reason: "Fake listing", description: "" });
      setMessage({ type: "success", text: "Property report submitted successfully." });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error submitting report:", error);
      setMessage({ type: "error", text: "Failed to submit report. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!property) return;

    const nights = calculateNights();
    if (nights === 0 || !bookingForm.checkIn || !bookingForm.checkOut) {
      setMessage({ type: "error", text: "Please select valid check-in and check-out dates" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const checkInDate = new Date(`${bookingForm.checkIn}T00:00:00`);
    const checkOutDate = new Date(`${bookingForm.checkOut}T00:00:00`);

    if (checkOutDate <= checkInDate) {
      setMessage({ type: "error", text: "Check-out must be after check-in" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    try {
      const dates: string[] = [];
      const cursor = new Date(checkInDate);
      while (cursor < checkOutDate) {
        const dateKey = cursor.toISOString().split("T")[0];
        dates.push(dateKey);
        cursor.setDate(cursor.getDate() + 1);
      }

      const { data: availabilityData, error: availabilityError } = await supabase
        .from("property_availability")
        .select("date, is_available")
        .eq("property_id", property.id)
        .in("date", dates);

      if (availabilityError) throw availabilityError;

      const blockedDates = (availabilityData || []).filter((item: any) => item.is_available === false);
      if (blockedDates.length > 0) {
        throw new Error("One or more selected dates are no longer available.");
      }

      const { data: overlappingBookings, error: bookingLookupError } = await supabase
        .from("bookings")
        .select("check_in_date, check_out_date, status")
        .eq("property_id", property.id);

      if (bookingLookupError) throw bookingLookupError;

      const hasOverlap = (overlappingBookings || []).some((booking: any) => {
        const existingStart = new Date(`${booking.check_in_date}T00:00:00`);
        const existingEnd = new Date(`${booking.check_out_date}T00:00:00`);
        const status = booking.status?.toLowerCase();

        return status !== "cancelled" && status !== "rejected" && status !== "canceled" && existingStart < checkOutDate && checkInDate < existingEnd;
      });

      if (hasOverlap) {
        throw new Error("These dates overlap with an existing booking request.");
      }

      const bookingData = {
        property_id: property.id,
        guest_name: bookingForm.guestName,
        guest_email: bookingForm.guestEmail,
        check_in_date: bookingForm.checkIn,
        check_out_date: bookingForm.checkOut,
        guests: bookingForm.guests,
        total_price: calculateTotalPrice(),
        status: "pending",
      };

      const { error } = await supabase
        .from("bookings")
        .insert([bookingData]);

      if (error) throw error;

      await createNotification(
        property.hostId,
        "New Booking Request",
        "You received a new booking request for your property.",
        "booking_created"
      );

      setBookingCompleted(true);
      setMessage({ type: "success", text: "Booking request sent successfully" });
      setBookingForm({
        guestName: "",
        guestEmail: "",
        checkIn: "",
        checkOut: "",
        guests: 1,
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error creating booking:", JSON.stringify(error, null, 2));
      let errorMessage = "Failed to create booking. Please try again.";
      if (error && typeof error === "object" && "message" in error) {
        errorMessage = String(error.message);
      }
      setMessage({ type: "error", text: errorMessage });
      setTimeout(() => setMessage(null), 5000);
    }
  };

  if (loading || !property) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Success/Error Message */}
      {message && (
        <div
          className={`mb-6 rounded-xl p-4 ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-ethiopia-green"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </Link>
        {user && (
          <button
            onClick={toggleFavorite}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              isFavorite
                ? "bg-red-50 text-red-600 hover:bg-red-100"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-600" : ""}`} />
            {isFavorite ? "Saved" : "Save"}
          </button>
        )}
      </div>

      {/* Image Gallery */}
      <div className="mb-8 grid gap-2 overflow-hidden rounded-2xl sm:grid-cols-4 sm:grid-rows-2">
        <div className="relative aspect-[4/3] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:min-h-[400px]">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 640px) 100vw, 50vw"
          />
        </div>
        {property.images.slice(1, 5).map((image: string, index: number) => (
          <div key={index} className="relative hidden aspect-[4/3] sm:block">
            <Image
              src={image}
              alt={`${property.title} ${index + 2}`}
              fill
              className="object-cover"
              sizes="25vw"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {property.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-ethiopia-yellow text-ethiopia-yellow" />
                <span className="font-semibold">{property.rating}</span>
                <span>({property.reviewCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {property.location}
              </div>
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-6 border-b border-gray-200 pb-8">
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="h-5 w-5 text-ethiopia-green" />
              <span>{property.maxGuests} guests</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Bed className="h-5 w-5 text-ethiopia-green" />
              <span>{property.bedrooms} bedrooms</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Bath className="h-5 w-5 text-ethiopia-green" />
              <span>{property.bathrooms} bathrooms</span>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ethiopia-green text-lg font-bold text-white">
                {property.hostName.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  Hosted by {property.hostName}
                </p>
                <p className="text-sm text-gray-500">Superhost</p>
              </div>
            </div>
            <p className="leading-relaxed text-gray-700">{property.description}</p>
            {user && property.hostId !== user.id && (
              <Link
                href={`/messages/${property.hostId}?propertyId=${property.id}`}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-ethiopia-green transition-colors hover:bg-green-100"
              >
                <MessageCircle className="h-4 w-4" />
                Contact Host
              </Link>
            )}
          </div>

          <div className="mb-8 rounded-3xl border border-gray-200 bg-gray-50 p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {property.latitude !== null && property.longitude !== null && property.latitude !== undefined && property.longitude !== undefined
                    ? "Location on Map"
                    : "Location unavailable"}
                </h2>
                <p className="text-sm text-gray-500">
                  {property.latitude !== null && property.longitude !== null && property.latitude !== undefined && property.longitude !== undefined
                    ? "View the listing location on the map."
                    : "This listing does not currently include map coordinates."
                  }
                </p>
              </div>
              <div className="text-sm text-gray-600">
                {property.latitude !== null && property.longitude !== null && property.latitude !== undefined && property.longitude !== undefined
                  ? `${property.latitude.toFixed(5)}, ${property.longitude.toFixed(5)}`
                  : "Coordinates unavailable"}
              </div>
            </div>
            {property.latitude !== null && property.longitude !== null && property.latitude !== undefined && property.longitude !== undefined ? (
              <PropertyMap properties={[property]} height="320px" />
            ) : (
              <p className="text-sm text-gray-500">Location unavailable.</p>
            )}
          </div>

          <div className="mb-8">
            <h2 className="mb-4 text-xl font-bold text-gray-900">Availability</h2>
            <AvailabilityCalendar
              propertyId={property.id}
              mode="guest"
              onDatesChange={(checkIn, checkOut) =>
                setBookingForm((prev) => ({
                  ...prev,
                  checkIn: checkIn ?? prev.checkIn,
                  checkOut: checkOut ?? prev.checkOut,
                }))
              }
            />
          </div>

          <div>
            <h2 className="mb-4 text-xl font-bold text-gray-900">Amenities</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {property.amenities.map((amenity: string) => (
                <div key={amenity} className="flex items-center gap-3 text-gray-700">
                  <Check className="h-5 w-5 text-ethiopia-green" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Reviews</h2>
              {user && (
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="btn-primary text-sm"
                >
                  {showReviewForm ? "Cancel" : "Write a Review"}
                </button>
              )}
            </div>

            {/* Review Form */}
            {showReviewForm && user && (
              <form onSubmit={handleReviewSubmit} className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-6">
                <h3 className="mb-4 font-semibold text-gray-900">Write a review</h3>
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= reviewForm.rating
                              ? "fill-ethiopia-yellow text-ethiopia-yellow"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Comment</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    rows={4}
                    className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-ethiopia-green focus:outline-none focus:ring-2 focus:ring-ethiopia-green/20"
                    placeholder="Share your experience..."
                    required
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Submit Review
                </button>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 py-8 text-center">
                  <Star className="mx-auto h-10 w-10 text-gray-300" />
                  <p className="mt-3 text-gray-500">No reviews yet. Be the first to review!</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="rounded-2xl border border-gray-200 p-6">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ethiopia-green text-sm font-bold text-white">
                          {(review.user_name || "A").charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{review.user_name || "Anonymous"}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-ethiopia-yellow text-ethiopia-yellow" />
                        <span className="font-semibold">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-gray-200 p-6 shadow-card">
            <div className="mb-6 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-gray-900">
                ${property.pricePerNight}
              </span>
              <span className="text-gray-500">/ night</span>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-0 overflow-hidden rounded-xl border border-gray-200">
                <div className="border-b border-r border-gray-200 p-3">
                  <label className="block text-xs font-semibold uppercase text-gray-900">
                    Check in
                  </label>
                  <input
                    type="date"
                    value={bookingForm.checkIn}
                    onChange={(e) => setBookingForm({ ...bookingForm, checkIn: e.target.value })}
                    className="mt-1 w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
                <div className="border-b border-gray-200 p-3">
                  <label className="block text-xs font-semibold uppercase text-gray-900">
                    Check out
                  </label>
                  <input
                    type="date"
                    value={bookingForm.checkOut}
                    onChange={(e) => setBookingForm({ ...bookingForm, checkOut: e.target.value })}
                    className="mt-1 w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
                <div className="col-span-2 p-3">
                  <label className="block text-xs font-semibold uppercase text-gray-900">
                    Guests
                  </label>
                  <select
                    value={bookingForm.guests}
                    onChange={(e) => setBookingForm({ ...bookingForm, guests: Number(e.target.value) })}
                    className="mt-1 w-full bg-transparent text-sm outline-none"
                    required
                  >
                    {Array.from({ length: property.maxGuests }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} guest{n > 1 ? "s" : ""}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Your name</label>
                <input
                  type="text"
                  value={bookingForm.guestName}
                  onChange={(e) => setBookingForm({ ...bookingForm, guestName: e.target.value })}
                  className="input-field"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Your email</label>
                <input
                  type="email"
                  value={bookingForm.guestEmail}
                  onChange={(e) => setBookingForm({ ...bookingForm, guestEmail: e.target.value })}
                  className="input-field"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <button type="submit" className="btn-primary w-full text-lg">
                Book Now
              </button>
            </form>

            {bookingCompleted && user && property.hostId !== user.id && (
              <Link
                href={`/messages/${property.hostId}?propertyId=${property.id}`}
                className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-ethiopia-green/20 bg-green-50 px-4 py-3 text-sm font-semibold text-ethiopia-green transition-colors hover:bg-green-100"
              >
                <MessageCircle className="h-4 w-4" />
                Message Host
              </Link>
            )}

            {user && property.hostId !== user.id && (
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="mt-4 w-full rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
              >
                <Shield className="mr-2 inline h-4 w-4" />
                Report this property
              </button>
            )}

            <p className="mt-4 text-center text-sm text-gray-500">
              You won&apos;t be charged yet
            </p>

            {showReportModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Report this property</h2>
                      <p className="text-sm text-gray-500">Let us know what is wrong with this listing.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleReportSubmit} className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">Reason</label>
                      <select
                        value={reportForm.reason}
                        onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })}
                        className="input-field w-full"
                      >
                        {reportReasons.map((reason) => (
                          <option key={reason} value={reason}>
                            {reason}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
                      <textarea
                        value={reportForm.description}
                        onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                        rows={5}
                        className="input-field w-full"
                        placeholder="Tell us more about the issue"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowReportModal(false)}
                        className="rounded-2xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn-primary rounded-2xl px-4 py-2 text-sm font-semibold"
                      >
                        Submit report
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-3 border-t border-gray-200 pt-6 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  ${property.pricePerNight} x {calculateNights() || 0} nights
                </span>
                <span>${property.pricePerNight * (calculateNights() || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 font-semibold">
                <span>Total</span>
                <span>${calculateTotalPrice()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
