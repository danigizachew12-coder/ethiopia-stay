"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import {
  Calendar,
  Users,
  CreditCard,
  Smartphone,
  Building2,
  ArrowLeft,
  Check,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Booking {
  id: string;
  property_id: string;
  user_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  properties: {
    title: string;
    images: string[];
    city: string;
    price_per_night: number;
  };
}

const paymentMethods = [
  { id: "telebirr", name: "Telebirr", icon: "📱", description: "Mobile payment" },
  { id: "commercial_bank_of_ethiopia", name: "Commercial Bank of Ethiopia", icon: "🏦", description: "Commercial Bank of Ethiopia" },
  { id: "abyssinia_bank", name: "Abyssinia Bank", icon: "🏦", description: "Bank of Abyssinia" },
  { id: "bank_transfer", name: "Bank Transfer", icon: "🏦", description: "Direct bank transfer" },
  { id: "card", name: "Card Payment", icon: "💳", description: "Credit/Debit card" },
];

export default function PaymentPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params.bookingId as string;

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [selectedMethod, setSelectedMethod] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setUser(session.user);

      // Fetch booking with property details
      const { data: bookingData, error } = await supabase
        .from("bookings")
        .select(`
          *,
          properties (
            title,
            images,
            city,
            price_per_night
          )
        `)
        .eq("id", bookingId)
        .eq("user_id", session.user.id)
        .single();

      if (error || !bookingData) {
        console.error("Error fetching booking:", error);
        router.push("/dashboard");
        return;
      }

      setBooking(bookingData as Booking);
      setLoading(false);
    }

    fetchData();
  }, [bookingId, router]);

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMethod || !transactionId || !booking || !user) {
      setMessage({ type: "error", text: "Please select a payment method and enter transaction ID" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setSubmitting(true);

    try {
      // Create payment record
      const { error: paymentError } = await supabase
        .from("payments")
        .insert([{
          booking_id: booking.id,
          user_id: user.id,
          amount: booking.total_price,
          payment_method: selectedMethod,
          transaction_id: transactionId,
          status: "pending",
        }]);

      if (paymentError) throw paymentError;

      // Update booking payment status
      const { error: bookingError } = await supabase
        .from("bookings")
        .update({ payment_status: "paid" })
        .eq("id", booking.id);

      if (bookingError) throw bookingError;

      setMessage({ type: "success", text: "Payment submitted successfully! We will verify your payment." });
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (error) {
      console.error("Error submitting payment:", error);
      setMessage({ type: "error", text: "Failed to submit payment. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!booking) {
    return <div className="flex min-h-screen items-center justify-center">Booking not found</div>;
  }

  const checkIn = new Date(booking.check_in);
  const checkOut = new Date(booking.check_out);
  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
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

      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-ethiopia-green"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">Complete Your Payment</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Payment Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payment Method Selection */}
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Select Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`relative flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all ${
                    selectedMethod === method.id
                      ? "border-ethiopia-green bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={method.id}
                    checked={selectedMethod === method.id}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-2xl">
                    {method.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{method.name}</p>
                    <p className="text-sm text-gray-500">{method.description}</p>
                  </div>
                  {selectedMethod === method.id && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <Check className="h-5 w-5 text-ethiopia-green" />
                    </div>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Transaction ID Input */}
          {selectedMethod && (
            <div className="card p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Payment Details</h2>
              <form onSubmit={handleSubmitPayment} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Transaction ID / Reference Number
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter your transaction ID"
                    className="input-field"
                    required
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Please enter the transaction ID from your payment confirmation
                  </p>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Payment"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-8 p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Booking Summary</h2>

            {/* Property Image */}
            <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src={booking.properties.images[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"}
                alt={booking.properties.title}
                fill
                className="object-cover"
              />
            </div>

            <h3 className="mb-2 font-semibold text-gray-900">{booking.properties.title}</h3>
            <p className="mb-4 text-sm text-gray-500">{booking.properties.city}</p>

            <div className="space-y-3 border-t border-gray-200 pt-4">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-500">Check-in</p>
                  <p className="font-medium text-gray-900">{checkIn.toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-500">Check-out</p>
                  <p className="font-medium text-gray-900">{checkOut.toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Users className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-500">Guests</p>
                  <p className="font-medium text-gray-900">{booking.guests}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{booking.properties.price_per_night} x {nights} nights</span>
                <span className="font-medium text-gray-900">
                  ${booking.properties.price_per_night * nights}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span className="text-gray-900">Total</span>
                <span className="text-ethiopia-green">${booking.total_price}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
