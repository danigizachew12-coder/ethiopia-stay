"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  DollarSign,
  Smartphone,
  Building2,
  CreditCard,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createNotification } from "@/lib/notifications";

interface Payment {
  id: string;
  booking_id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  transaction_id: string;
  status: "pending" | "paid" | "failed" | "refunded";
  created_at: string;
  bookings: {
    guest_name: string;
    guest_email: string;
    properties: {
      title: string;
    };
  };
}

const paymentMethodIcons: Record<string, any> = {
  telebirr: Smartphone,
  commercial_bank_of_ethiopia: Building2,
  abyssinia_bank: Building2,
  bank_transfer: Building2,
  card: CreditCard,
};

const paymentMethodNames: Record<string, string> = {
  telebirr: "Telebirr",
  commercial_bank_of_ethiopia: "Commercial Bank of Ethiopia",
  abyssinia_bank: "Abyssinia Bank",
  bank_transfer: "Bank Transfer",
  card: "Card Payment",
};

export default function AdminPaymentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Check if user has admin role
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!userProfile || userProfile.role !== "admin") {
        router.push("/");
        return;
      }

      setUserProfile(userProfile);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  useEffect(() => {
    async function fetchPayments() {
      const { data, error } = await supabase
        .from("payments")
        .select(`
          *,
          bookings (
            guest_name,
            guest_email,
            properties (
              title
            )
          )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching payments:", error);
        return;
      }

      if (data) {
        setPayments(data as Payment[]);
      }
    }

    if (!loading) {
      fetchPayments();
    }
  }, [loading]);

  const handleApprove = async (paymentId: string) => {
    try {
      const { error } = await supabase
        .from("payments")
        .update({ status: "paid" })
        .eq("id", paymentId);

      if (error) throw error;

      // Notify guest about payment confirmation
      const payment = payments.find((p) => p.id === paymentId);
      if (payment && payment.user_id) {
        await createNotification(
          payment.user_id,
          "Payment Confirmed",
          "Your payment has been confirmed.",
          "payment_success"
        );
      }

      setPayments(payments.map((p) => 
        p.id === paymentId ? { ...p, status: "paid" } : p
      ));

      setMessage({ type: "success", text: "Payment approved successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error approving payment:", error);
      setMessage({ type: "error", text: "Failed to approve payment." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleReject = async (paymentId: string) => {
    try {
      const { error } = await supabase
        .from("payments")
        .update({ status: "failed" })
        .eq("id", paymentId);

      if (error) throw error;

      setPayments(payments.map((p) => 
        p.id === paymentId ? { ...p, status: "failed" } : p
      ));

      setMessage({ type: "success", text: "Payment rejected." });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error rejecting payment:", error);
      setMessage({ type: "error", text: "Failed to reject payment." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const pendingPayments = payments.filter((p) => p.status === "pending");
  const processedPayments = payments.filter((p) => p.status !== "pending");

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

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Payment Management</h1>
        <p className="mt-1 text-gray-500">Review and approve guest payments</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-yellow-50 p-3">
            <DollarSign className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold">{pendingPayments.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-50 p-3">
            <Check className="h-6 w-6 text-ethiopia-green" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-2xl font-bold">{processedPayments.filter((p) => p.status === "paid").length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-red-50 p-3">
            <X className="h-6 w-6 text-ethiopia-red" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Rejected</p>
            <p className="text-2xl font-bold">{processedPayments.filter((p) => p.status === "failed").length}</p>
          </div>
        </div>
      </div>

      {/* Pending Payments */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Pending Payments</h2>
        {pendingPayments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-8 text-center">
            <DollarSign className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-3 text-gray-500">No pending payments</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingPayments.map((payment) => {
              const Icon = paymentMethodIcons[payment.payment_method] || CreditCard;
              const methodName = paymentMethodNames[payment.payment_method] || payment.payment_method;
              
              return (
                <div key={payment.id} className="card p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
                      {/* Property Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{payment.bookings?.properties?.title || "Unknown Property"}</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Guest: {payment.bookings?.guest_name || "Unknown"} ({payment.bookings?.guest_email || "Unknown"})
                        </p>
                      </div>

                      {/* Payment Details */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2">
                          <Icon className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Method</p>
                            <p className="text-sm font-medium text-gray-900">{methodName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2">
                          <DollarSign className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Amount</p>
                            <p className="text-sm font-medium text-gray-900">${payment.amount}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2">
                          <span className="text-xs text-gray-500">Transaction ID:</span>
                          <p className="text-sm font-medium text-gray-900">{payment.transaction_id}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 lg:flex-shrink-0">
                      <button
                        onClick={() => handleApprove(payment.id)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(payment.id)}
                        className="btn-danger flex items-center gap-2"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Processed Payments */}
      {processedPayments.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Processed Payments</h2>
          <div className="space-y-4">
            {processedPayments.map((payment) => {
              const Icon = paymentMethodIcons[payment.payment_method] || CreditCard;
              const methodName = paymentMethodNames[payment.payment_method] || payment.payment_method;
              
              return (
                <div key={payment.id} className="card p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div>
                        <h3 className="font-semibold text-gray-900">{payment.bookings?.properties?.title || "Unknown Property"}</h3>
                        <p className="text-sm text-gray-500">
                          Guest: {payment.bookings?.guest_name || "Unknown"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{methodName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">${payment.amount}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {payment.transaction_id}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          payment.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : payment.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
