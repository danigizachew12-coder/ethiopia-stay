"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Users,
  Home,
  CalendarCheck,
  DollarSign,
  Trash2,
  Shield,
  Search,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import StatCard from "@/components/StatCard";
import {
  users as initialUsers,
  properties as initialProperties,
  adminStats,
} from "@/data/mockData";
import { User, Property, Payout } from "@/types";
import { supabase } from "@/lib/supabase";
import { syncPayoutsFromBookings, updatePayoutStatus } from "@/lib/payouts";

type Tab = "overview" | "users" | "listings" | "payouts";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [userList, setUserList] = useState<User[]>(initialUsers);
  const [listingList, setListingList] = useState<Property[]>(initialProperties);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [listingSearch, setListingSearch] = useState("");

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
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (!userProfile || userProfile.role !== "admin") {
        router.push("/");
        return;
      }

      try {
        const syncedPayouts = await syncPayoutsFromBookings(supabase);
        setPayouts(syncedPayouts as Payout[]);
      } catch (error) {
        console.error("Error syncing payouts:", error);
      }

      setLoading(false);
    }

    checkAuth();
  }, [router]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const filteredUsers = userList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredListings = listingList.filter(
    (p) =>
      p.title.toLowerCase().includes(listingSearch.toLowerCase()) ||
      p.city.toLowerCase().includes(listingSearch.toLowerCase())
  );

  const deleteUser = (id: string) => {
    setUserList((prev) => prev.filter((u) => u.id !== id));
  };

  const deleteListing = (id: string) => {
    setListingList((prev) => prev.filter((p) => p.id !== id));
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Manage Users" },
    { id: "listings", label: "Manage Listings" },
    { id: "payouts", label: "Manage Payouts" },
  ];

  const roleBadgeColor = {
    guest: "bg-blue-100 text-blue-700",
    host: "bg-green-100 text-ethiopia-green",
    admin: "bg-red-100 text-ethiopia-red",
  };

  const handlePayoutStatusChange = async (payoutId: string, status: "pending" | "processing" | "completed" | "failed") => {
    try {
      await updatePayoutStatus(supabase, payoutId, status);
      const syncedPayouts = await syncPayoutsFromBookings(supabase);
      setPayouts(syncedPayouts as Payout[]);
    } catch (error) {
      console.error("Error updating payout status:", error);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-ethiopia-red/10 p-3">
          <Shield className="h-6 w-6 text-ethiopia-red" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Admin Dashboard</h1>
          <p className="text-gray-500">Platform management and analytics</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex gap-1 rounded-xl bg-gray-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={adminStats.totalUsers.toLocaleString()}
              icon={Users}
              color="green"
            />
            <StatCard
              title="Total Listings"
              value={adminStats.totalListings}
              icon={Home}
              color="yellow"
            />
            <StatCard
              title="Total Bookings"
              value={adminStats.totalBookings.toLocaleString()}
              icon={CalendarCheck}
              color="red"
            />
            <StatCard
              title="Total Revenue"
              value={`$${adminStats.totalRevenue.toLocaleString()}`}
              icon={DollarSign}
              color="blue"
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Recent Users</h3>
              <div className="space-y-3">
                {userList.slice(0, 4).map((user) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ethiopia-green text-sm font-bold text-white">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${roleBadgeColor[user.role]}`}
                    >
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Recent Listings</h3>
              <div className="space-y-3">
                {listingList.slice(0, 4).map((property) => (
                  <div key={property.id} className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={property.images[0]}
                        alt={property.title}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">{property.title}</p>
                      <p className="text-xs text-gray-500">{property.city}</p>
                    </div>
                    <span className="text-sm font-medium text-ethiopia-green">
                      ${property.pricePerNight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payouts Tab */}
      {activeTab === "payouts" && (
        <div className="card overflow-hidden">
          <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
            <h3 className="font-semibold text-gray-900">Manage payouts</h3>
            <p className="mt-1 text-sm text-gray-500">Review booking revenue, platform fees, and host earnings.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 font-semibold text-gray-900">Property</th>
                  <th className="px-6 py-3 font-semibold text-gray-900">Revenue</th>
                  <th className="px-6 py-3 font-semibold text-gray-900">Fee</th>
                  <th className="px-6 py-3 font-semibold text-gray-900">Host Earnings</th>
                  <th className="px-6 py-3 font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payouts.map((payout) => (
                  <tr key={payout.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{payout.properties?.title || "Property"}</div>
                      <div className="text-xs text-gray-500">{payout.booking_id}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">${Number(payout.booking_revenue || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-700">${Number(payout.platform_fee || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold text-ethiopia-green">${Number(payout.host_earnings || 0).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${payout.status === "completed" ? "bg-green-100 text-green-700" : payout.status === "processing" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {payout.status === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                        {payout.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handlePayoutStatusChange(payout.id, "completed")} className="rounded-lg border border-green-200 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50">Mark paid</button>
                        <button onClick={() => handlePayoutStatusChange(payout.id, "pending")} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">Pending</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div>
          <div className="mb-6 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-gray-900">User</th>
                    <th className="px-6 py-3 font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 font-semibold text-gray-900">Role</th>
                    <th className="px-6 py-3 font-semibold text-gray-900">Joined</th>
                    <th className="px-6 py-3 font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ethiopia-green text-xs font-bold text-white">
                            {user.name.charAt(0)}
                          </div>
                          <span className="font-medium">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${roleBadgeColor[user.role]}`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.joinedAt}</td>
                      <td className="px-6 py-4">
                        {user.role !== "admin" && (
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="text-ethiopia-red hover:underline"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Listings Tab */}
      {activeTab === "listings" && (
        <div>
          <div className="mb-6 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search listings..."
              value={listingSearch}
              onChange={(e) => setListingSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <div className="space-y-3">
            {filteredListings.map((property) => (
              <div
                key={property.id}
                className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="relative h-16 w-full shrink-0 overflow-hidden rounded-xl sm:h-14 sm:w-20">
                  <Image
                    src={property.images[0]}
                    alt={property.title}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="truncate font-semibold text-gray-900">{property.title}</h3>
                  <p className="text-sm text-gray-500">
                    {property.location} &middot; Host: {property.hostName}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-medium text-ethiopia-green">
                    ${property.pricePerNight}/night
                  </span>
                  <button
                    onClick={() => deleteListing(property.id)}
                    className="btn-danger flex items-center gap-1.5 !px-3"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
