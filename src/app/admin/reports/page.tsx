"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  AlertTriangle,
  User,
  Trash2,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Report {
  id: string;
  property_id: string;
  reporter_id: string;
  reason: string;
  description: string;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  created_at: string;
  properties?: {
    id?: string;
    title?: string;
    is_active?: boolean;
    report_count?: number;
  };
  reporter?: {
    full_name?: string;
  };
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [statusFilter, setStatusFilter] = useState<"pending" | "reviewed" | "resolved">("pending");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!profile || profile.role !== "admin") {
        router.push("/");
        return;
      }

      setUserProfile(profile);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  useEffect(() => {
    async function fetchReports() {
      const { data, error } = await supabase
        .from("property_reports")
        .select("*, properties(id,title,is_active,report_count), reporter:user_profiles(full_name)")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching reports:", error);
        return;
      }

      if (data) {
        setReports(data as Report[]);
      }
    }

    if (!loading) {
      fetchReports();
    }
  }, [loading]);

  const updateReportStatus = async (reportId: string, status: "reviewed" | "resolved") => {
    try {
      const { error } = await supabase
        .from("property_reports")
        .update({ status })
        .eq("id", reportId);

      if (error) throw error;

      setReports(reports.map((report) => (
        report.id === reportId ? { ...report, status } : report
      )));
      setMessage({ type: "success", text: `Report marked ${status}.` });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error updating report status:", error);
      setMessage({ type: "error", text: `Failed to mark report ${status}.` });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const removeProperty = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from("properties")
        .update({ is_active: false })
        .eq("id", propertyId);

      if (error) throw error;

      setReports(reports.map((report) => (
        report.property_id === propertyId
          ? { ...report, properties: { ...report.properties, is_active: false } }
          : report
      )));
      setMessage({ type: "success", text: "Property removed from listing." });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error removing property:", error);
      setMessage({ type: "error", text: "Failed to remove property." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const filteredReports = reports.filter((report) => report.status === statusFilter);
  const inactivePropertyReports = reports.filter((report) => report.properties?.is_active === false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {message && (
        <div className={`mb-6 rounded-xl p-4 ${
          message.type === "success"
            ? "bg-green-50 text-green-800 border border-green-200"
            : "bg-red-50 text-red-800 border border-red-200"
        }`}>
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Property Reports</h1>
          <p className="mt-1 text-gray-500">Manage safety reports and hidden listings.</p>
        </div>
        <div className="inline-flex overflow-hidden rounded-full border border-gray-200 bg-white">
          {(["pending", "reviewed", "resolved"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 text-sm font-medium transition ${
                statusFilter === status
                  ? "bg-ethiopia-green text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {inactivePropertyReports.length > 0 && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5" />
            <div>
              <p className="font-semibold">Admin warning:</p>
              <p>
                {inactivePropertyReports.length} reports are linked to removed or inactive properties. Review these reports and confirm the hidden listings.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-yellow-50 p-3">
            <Shield className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">{statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}</p>
            <p className="text-2xl font-bold">{filteredReports.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-blue-50 p-3">
            <CheckCircle2 className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total reports</p>
            <p className="text-2xl font-bold">{reports.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-gray-100 p-3">
            <CalendarDays className="h-6 w-6 text-gray-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Inactive properties</p>
            <p className="text-2xl font-bold">{inactivePropertyReports.length}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
            <Shield className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">No reports found for this status.</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <div key={report.id} className="rounded-3xl border border-gray-200 p-6 shadow-sm">
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">Property</p>
                  <p className="text-lg font-bold text-gray-900">{report.properties?.title || "Unknown Property"}</p>
                </div>
                <div className="text-sm text-gray-500">
                  Reported by {report.reporter?.full_name || "Guest"}
                </div>
              </div>

              <div className="mb-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs uppercase text-gray-500">Reason</p>
                  <p className="mt-2 text-sm font-medium text-gray-900">{report.reason}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs uppercase text-gray-500">Status</p>
                  <p className="mt-2 text-sm font-medium text-gray-900">{report.status}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs uppercase text-gray-500">Date</p>
                  <p className="mt-2 text-sm font-medium text-gray-900">{new Date(report.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="mb-6 rounded-2xl bg-white p-4 text-sm text-gray-700 border border-gray-100">
                {report.description || "No additional details provided."}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => updateReportStatus(report.id, "reviewed")}
                  className="rounded-2xl bg-ethiopia-green px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
                >
                  Mark Reviewed
                </button>
                <button
                  type="button"
                  onClick={() => updateReportStatus(report.id, "resolved")}
                  className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Mark Resolved
                </button>
                {report.properties?.id && report.properties.is_active !== false && (
                  <button
                    type="button"
                    onClick={() => report.properties?.id && removeProperty(report.properties.id)}
                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="mr-2 inline h-4 w-4" />
                    Remove property
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
