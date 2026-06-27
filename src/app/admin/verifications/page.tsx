"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Check,
  X,
  FileText,
  User,
  Phone,
  Shield,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createNotification } from "@/lib/notifications";

interface Verification {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  document_url: string;
  profile_image_url: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export default function AdminVerificationsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [verifications, setVerifications] = useState<Verification[]>([]);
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
    async function fetchVerifications() {
      const { data, error } = await supabase
        .from("host_verifications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching verifications:", error);
        return;
      }

      if (data) {
        setVerifications(data as Verification[]);
      }
    }

    if (!loading) {
      fetchVerifications();
    }
  }, [loading]);

  const handleApprove = async (verificationId: string) => {
    try {
      const { error } = await supabase
        .from("host_verifications")
        .update({ status: "approved" })
        .eq("id", verificationId);

      if (error) throw error;

      // Notify host about verification approval
      const verification = verifications.find((v) => v.id === verificationId);
      if (verification && verification.user_id) {
        await createNotification(
          verification.user_id,
          "You are now a Verified Host",
          "Your host verification has been approved.",
          "verification_approved"
        );
      }

      setVerifications(verifications.map((v) => 
        v.id === verificationId ? { ...v, status: "approved" } : v
      ));

      setMessage({ type: "success", text: "Verification approved successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error approving verification:", error);
      setMessage({ type: "error", text: "Failed to approve verification." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleReject = async (verificationId: string) => {
    try {
      const { error } = await supabase
        .from("host_verifications")
        .update({ status: "rejected" })
        .eq("id", verificationId);

      if (error) throw error;

      setVerifications(verifications.map((v) => 
        v.id === verificationId ? { ...v, status: "rejected" } : v
      ));

      setMessage({ type: "success", text: "Verification rejected." });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error rejecting verification:", error);
      setMessage({ type: "error", text: "Failed to reject verification." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const pendingVerifications = verifications.filter((v) => v.status === "pending");
  const processedVerifications = verifications.filter((v) => v.status !== "pending");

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
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Host Verifications</h1>
        <p className="mt-1 text-gray-500">Review and approve host verification requests</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-yellow-50 p-3">
            <Shield className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold">{pendingVerifications.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-50 p-3">
            <Check className="h-6 w-6 text-ethiopia-green" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-2xl font-bold">{processedVerifications.filter((v) => v.status === "approved").length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-red-50 p-3">
            <X className="h-6 w-6 text-ethiopia-red" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Rejected</p>
            <p className="text-2xl font-bold">{processedVerifications.filter((v) => v.status === "rejected").length}</p>
          </div>
        </div>
      </div>

      {/* Pending Verifications */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Pending Verifications</h2>
        {pendingVerifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-8 text-center">
            <Shield className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-3 text-gray-500">No pending verifications</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingVerifications.map((verification) => (
              <div key={verification.id} className="card p-6">
                <div className="flex flex-col gap-6 lg:flex-row">
                  {/* Profile Image */}
                  <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl">
                    <Image
                      src={verification.profile_image_url}
                      alt="Profile"
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ethiopia-green text-lg font-bold text-white">
                        {verification.full_name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{verification.full_name}</h3>
                        <p className="text-sm text-gray-500">User ID: {verification.user_id}</p>
                      </div>
                    </div>

                    <div className="mb-4 grid gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">{verification.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          Submitted: {new Date(verification.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <a
                        href={verification.document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                      >
                        <FileText className="h-4 w-4" />
                        View ID Document
                      </a>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(verification.id)}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(verification.id)}
                        className="btn-danger flex items-center gap-2"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Processed Verifications */}
      {processedVerifications.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Processed Verifications</h2>
          <div className="space-y-4">
            {processedVerifications.map((verification) => (
              <div key={verification.id} className="card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={verification.profile_image_url}
                        alt="Profile"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{verification.full_name}</h3>
                      <p className="text-sm text-gray-500">{verification.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${
                        verification.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {verification.status.charAt(0).toUpperCase() + verification.status.slice(1)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(verification.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
