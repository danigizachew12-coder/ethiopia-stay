"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Home,
  DollarSign,
  Star,
  X,
  Upload,
  BarChart3,
  Image as ImageIcon,
  MapPin,
  Shield,
  Check,
  Clock3,
  CircleCheckBig,
} from "lucide-react";
const PropertyMap = dynamic(() => import("@/components/PropertyMap"), { ssr: false });
import { supabase } from "@/lib/supabase";
import { ethiopiaCities } from "@/lib/locations";
import { Property, Payout } from "@/types";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import { syncPayoutsFromBookings } from "@/lib/payouts";

const emptyProperty = {
  title: "",
  city: "",
  location: "",
  address: "",
  description: "",
  pricePerNight: 0,
  rating: 4.5,
  image_url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  amenities: ["WiFi"],
  host_name: "Abebe Kebede",
  maxGuests: 2,
  bedrooms: 1,
  bathrooms: 1,
  featured: false,
  latitude: 8.9806,
  longitude: 38.7578,
};

export default function HostDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [listings, setListings] = useState<Property[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyProperty);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedLocationProperty, setSelectedLocationProperty] = useState<Property | null>(null);
  const [locationForm, setLocationForm] = useState({ latitude: 8.9806, longitude: 38.7578 });
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<"pending" | "approved" | "rejected" | null>(null);
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [verificationForm, setVerificationForm] = useState({
    full_name: "",
    phone: "",
    document_file: null as File | null,
    profile_image: null as File | null,
  });
  const [uploadingVerification, setUploadingVerification] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  // Fetch properties from Supabase
  const fetchProperties = useCallback(async () => {
    if (!userProfile) return;

    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("host_id", userProfile.id);

    if (error) {
      console.error("Error fetching properties:", error);
      return;
    }

    if (data) {
      const mappedProperties = data.map((item) => ({
        id: item.id,
        title: item.title || item.description || "Untitled Property",
        location: item.address || item.city || "Unknown Location",
        city: item.city || "Unknown City",
        description: item.description || "",
        pricePerNight: item.price_per_night || 0,
        rating: item.rating || 4.5,
        reviewCount: 0,
        images: item.image_url ? [item.image_url] : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"],
        amenities: Array.isArray(item.amenities) ? item.amenities : [],
        hostId: item.host_id || "unknown",
        hostName: item.host_name || "Unknown Host",
        maxGuests: item.max_guests || 2,
        bedrooms: item.bedrooms || 1,
        bathrooms: item.bathrooms || 1,
        featured: item.featured || false,
        latitude: item.latitude !== null && item.latitude !== undefined ? Number(item.latitude) : null,
        longitude: item.longitude !== null && item.longitude !== undefined ? Number(item.longitude) : null,
        hostVerified: item.host_verified ?? false,
        safetyChecked: item.safety_checked ?? false,
        reportCount: item.report_count || 0,
        isActive: item.is_active ?? true,
        status: item.status || "active",
      }));
      setListings(mappedProperties);
    }
  }, [userProfile]);

  // Check authentication and role on mount
  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Check if user has host or admin role and fetch profile
      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (!userProfile || (userProfile.role !== "host" && userProfile.role !== "admin")) {
        router.push("/");
        return;
      }

      setUserProfile(userProfile);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  // Fetch properties when userProfile is loaded
  useEffect(() => {
    if (!loading && userProfile) {
      fetchProperties();
    }
  }, [loading, userProfile, fetchProperties]);

  // Fetch verification status
  useEffect(() => {
    async function fetchVerificationStatus() {
      if (!userProfile) return;

      const { data } = await supabase
        .from("host_verifications")
        .select("status")
        .eq("user_id", userProfile.id)
        .single();

      if (data) {
        setVerificationStatus(data.status as "pending" | "approved" | "rejected");
      }
    }

    fetchVerificationStatus();
  }, [userProfile]);

  // Fetch bookings and sync payouts for host's properties
  useEffect(() => {
    async function fetchBookings() {
      if (!userProfile) return;

      const { data } = await supabase
        .from("bookings")
        .select(`
          *,
          properties (
            host_id
          )
        `)
        .eq("properties.host_id", userProfile.id);

      if (data) {
        setBookings(data);
      }

      try {
        const syncedPayouts = await syncPayoutsFromBookings(supabase, userProfile.id);
        setPayouts(syncedPayouts as Payout[]);
      } catch (error) {
        console.error("Error syncing payouts:", error);
      }
    }

    fetchBookings();
  }, [userProfile]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const openAddForm = () => {
    setFormData(emptyProperty);
    setEditingId(null);
    setShowForm(true);
    setImageFiles([]);
    setImagePreviews([]);
  };

  const openEditForm = (property: Property) => {
    setFormData({
      title: property.title,
      city: property.city,
      location: property.location,
      address: property.location,
      description: property.description,
      pricePerNight: property.pricePerNight,
      rating: property.rating,
      image_url: property.images[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
      amenities: property.amenities,
      host_name: property.hostName,
      maxGuests: property.maxGuests,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      featured: property.featured || false,
      latitude: property.latitude ?? 8.9806,
      longitude: property.longitude ?? 38.7578,
    });
    setEditingId(property.id);
    setShowForm(true);
  };

  const totalReportCount = listings.reduce((sum, property) => sum + (property.reportCount ?? 0), 0);
  const totalSafeListings = listings.filter((property) => property.safetyChecked).length;
  const totalEarnings = payouts.reduce((sum, payout) => sum + Number(payout.host_earnings || 0), 0);
  const pendingPayoutAmount = payouts
    .filter((payout) => payout.status === "pending" || payout.status === "processing")
    .reduce((sum, payout) => sum + Number(payout.host_earnings || 0), 0);
  const completedPayoutAmount = payouts
    .filter((payout) => payout.status === "completed")
    .reduce((sum, payout) => sum + Number(payout.host_earnings || 0), 0);

  const openLocationForm = (property: Property) => {
    setSelectedLocationProperty(property);
    setLocationForm({
      latitude: property.latitude ?? 8.9806,
      longitude: property.longitude ?? 38.7578,
    });
    setShowLocationModal(true);
  };

  const handleLocationUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocationProperty) return;

    try {
      const { error } = await supabase
        .from("properties")
        .update({
          latitude: locationForm.latitude,
          longitude: locationForm.longitude,
        })
        .eq("id", selectedLocationProperty.id);

      if (error) throw error;

      await fetchProperties();
      setShowLocationModal(false);
      setSelectedLocationProperty(null);
      setMessage({ type: "success", text: "Location updated successfully!" });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error updating location:", error);
      setMessage({ type: "error", text: "Failed to update location. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Upload images if any
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        imageUrls = await uploadImages();
      } else if (formData.image_url) {
        // Use existing image URL if no new images
        imageUrls = [formData.image_url];
      } else {
        // Use default image
        imageUrls = ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"];
      }

      const propertyData = {
        title: formData.title,
        city: formData.city,
        location: formData.location,
        address: formData.address,
        description: formData.description,
        price_per_night: formData.pricePerNight,
        rating: formData.rating,
        image_url: imageUrls[0],
        images: imageUrls,
        amenities: formData.amenities,
        host_name: formData.host_name,
        host_id: userProfile.id,
        max_guests: formData.maxGuests,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        featured: formData.featured,
        latitude: formData.latitude,
        longitude: formData.longitude,
      };

      if (editingId) {
        // Update existing property
        const { error } = await supabase
          .from("properties")
          .update(propertyData)
          .eq("id", editingId);

        if (error) throw error;
        setMessage({ type: "success", text: "Property updated successfully!" });
      } else {
        // Create new property
        const { error } = await supabase
          .from("properties")
          .insert([propertyData]);

        if (error) throw error;
        setMessage({ type: "success", text: "Property added successfully!" });
      }

      // Refresh the list
      await fetchProperties();
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyProperty);
      setImageFiles([]);
      setImagePreviews([]);

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error saving property:", JSON.stringify(error, null, 2));
      if (error && typeof error === "object" && "message" in error) {
        setMessage({ type: "error", text: String(error.message) });
      } else {
        setMessage({ type: "error", text: "Failed to save property. Please try again." });
      }
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("properties")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setMessage({ type: "success", text: "Property deleted successfully!" });
      await fetchProperties();
      setDeleteConfirm(null);

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error deleting property:", error);
      setMessage({ type: "error", text: "Failed to delete property. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate file count
    if (imageFiles.length + files.length > 10) {
      setMessage({ type: "error", text: "Maximum 10 images allowed" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    // Validate file types and sizes
    const validFiles: File[] = [];
    const previews: string[] = [];

    files.forEach((file) => {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        setMessage({ type: "error", text: `Invalid file type: ${file.name}. Only jpg, jpeg, png, webp allowed.` });
        setTimeout(() => setMessage(null), 3000);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: "error", text: `File too large: ${file.name}. Maximum 5MB allowed.` });
        setTimeout(() => setMessage(null), 3000);
        return;
      }

      validFiles.push(file);
      previews.push(URL.createObjectURL(file));
    });

    setImageFiles([...imageFiles, ...validFiles]);
    setImagePreviews([...imagePreviews, ...previews]);
  };

  const removeImage = (index: number) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImageFiles(newFiles);
    setImagePreviews(newPreviews);
  };

  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];

    setUploadingImages(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of imageFiles) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${userProfile.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("property-images")
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      return uploadedUrls;
    } catch (error) {
      console.error("Error uploading images:", error);
      throw error;
    } finally {
      setUploadingImages(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userProfile || !verificationForm.document_file || !verificationForm.profile_image) {
      setMessage({ type: "error", text: "Please upload both ID document and profile photo" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setUploadingVerification(true);

    try {
      // Upload document
      const docExt = verificationForm.document_file.name.split(".").pop();
      const docFileName = `${userProfile.id}-document-${Date.now()}.${docExt}`;
      const docPath = `${userProfile.id}/${docFileName}`;

      const { error: docError } = await supabase.storage
        .from("verification-documents")
        .upload(docPath, verificationForm.document_file);

      if (docError) throw docError;

      const { data: { publicUrl: docUrl } } = supabase.storage
        .from("verification-documents")
        .getPublicUrl(docPath);

      // Upload profile image
      const imgExt = verificationForm.profile_image.name.split(".").pop();
      const imgFileName = `${userProfile.id}-profile-${Date.now()}.${imgExt}`;
      const imgPath = `${userProfile.id}/${imgFileName}`;

      const { error: imgError } = await supabase.storage
        .from("verification-documents")
        .upload(imgPath, verificationForm.profile_image);

      if (imgError) throw imgError;

      const { data: { publicUrl: imgUrl } } = supabase.storage
        .from("verification-documents")
        .getPublicUrl(imgPath);

      // Insert verification record
      const { error: insertError } = await supabase
        .from("host_verifications")
        .insert([{
          user_id: userProfile.id,
          full_name: verificationForm.full_name,
          phone: verificationForm.phone,
          document_url: docUrl,
          profile_image_url: imgUrl,
          status: "pending",
        }]);

      if (insertError) throw insertError;

      setVerificationStatus("pending");
      setShowVerificationForm(false);
      setVerificationForm({
        full_name: "",
        phone: "",
        document_file: null,
        profile_image: null,
      });

      setMessage({ type: "success", text: "Verification submitted successfully! We will review your documents." });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Error submitting verification:", error);
      setMessage({ type: "error", text: "Failed to submit verification. Please try again." });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setUploadingVerification(false);
    }
  };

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

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Welcome, {userProfile?.full_name || "Host"}!
          </h1>
          <p className="mt-1 text-gray-500">Manage your property listings</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => router.push("/host/analytics")}
            className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </button>
          <button onClick={openAddForm} className="btn-primary flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Property
          </button>
        </div>
      </div>

      {/* Verification Status */}
      <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Host Verification Status</h2>
        {verificationStatus === null ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600">You have not submitted verification yet.</p>
              <p className="mt-1 text-sm text-gray-500">Verify your identity to become a trusted host on Ethiopia Stay.</p>
            </div>
            <button
              onClick={() => setShowVerificationForm(true)}
              className="btn-primary"
            >
              Submit Verification
            </button>
          </div>
        ) : verificationStatus === "pending" ? (
          <div className="flex items-center gap-3 rounded-xl bg-yellow-50 p-4">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-yellow-600 border-t-transparent" />
            <div>
              <p className="font-medium text-yellow-800">Verification Pending</p>
              <p className="text-sm text-yellow-700">We are reviewing your documents. This usually takes 1-2 business days.</p>
            </div>
          </div>
        ) : verificationStatus === "approved" ? (
          <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600">
              <span className="text-white">✓</span>
            </div>
            <div>
              <p className="font-medium text-green-800">Verified Host</p>
              <p className="text-sm text-green-700">Your account has been verified. You can now list properties with confidence.</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-red-50 p-4">
            <div>
              <p className="font-medium text-red-800">Verification Rejected</p>
              <p className="text-sm text-red-700">Please contact support or submit a new verification request.</p>
            </div>
            <button
              onClick={() => setShowVerificationForm(true)}
              className="btn-primary"
            >
              Resubmit
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-50 p-3">
            <Home className="h-6 w-6 text-ethiopia-green" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Listings</p>
            <p className="text-2xl font-bold">{listings.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-50 p-3">
            <DollarSign className="h-6 w-6 text-ethiopia-green" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Earnings</p>
            <p className="text-2xl font-bold">${totalEarnings.toFixed(2)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-yellow-50 p-3">
            <Clock3 className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Pending Payouts</p>
            <p className="text-2xl font-bold">${pendingPayoutAmount.toFixed(2)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-blue-50 p-3">
            <CircleCheckBig className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Completed Payouts</p>
            <p className="text-2xl font-bold">${completedPayoutAmount.toFixed(2)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-blue-50 p-3">
            <Star className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Paid Bookings</p>
            <p className="text-2xl font-bold">{bookings.filter((b) => b.payment_status === "paid").length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-yellow-50 p-3">
            <Shield className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Safety reports</p>
            <p className="text-2xl font-bold">{totalReportCount}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-50 p-3">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Safe listings</p>
            <p className="text-2xl font-bold">{totalSafeListings}</p>
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="space-y-4">
        {listings.map((property) => (
          <div key={property.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-32">
              <Image
                src={property.images[0]}
                alt={property.title}
                fill
                className="object-cover"
                sizes="128px"
              />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{property.title}</h3>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  property.latitude !== null && property.longitude !== null &&
                  property.latitude !== undefined && property.longitude !== undefined
                    ? "bg-green-100 text-emerald-700"
                    : "bg-yellow-100 text-amber-700"
                }`}
              >
                {property.latitude !== null && property.longitude !== null &&
                property.latitude !== undefined && property.longitude !== undefined
                  ? "Location Added ✓"
                  : "Add Map Location"}
              </span>
              <p className="mt-2 text-sm text-gray-500">{property.city}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium text-ethiopia-green">
                  ${property.pricePerNight}/night
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-ethiopia-yellow text-ethiopia-yellow" />
                  {property.rating}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${property.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {property.isActive ? "Active" : "Inactive"}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${property.safetyChecked ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {property.safetyChecked ? "Safe Stay" : "Safety Review"}
                </span>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                  {property.reportCount ?? 0} report{property.reportCount === 1 ? "" : "s"}
                </span>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-3 sm:mt-0 sm:w-[320px]">
              <p className="mb-2 text-sm font-semibold text-gray-900">Availability calendar</p>
              <AvailabilityCalendar propertyId={property.id} mode="host" />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openEditForm(property)}
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium transition-all hover:border-ethiopia-green hover:text-ethiopia-green"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </button>
              <button
                onClick={() => openLocationForm(property)}
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium transition-all hover:border-ethiopia-green hover:text-ethiopia-green"
              >
                <MapPin className="h-4 w-4" />
                Update Location
              </button>
              <button
                onClick={() => setDeleteConfirm(property.id)}
                className="btn-danger flex items-center gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </div>
        ))}

        {listings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center">
            <Home className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-lg font-medium text-gray-900">No properties yet. Create your first listing.</p>
            <button onClick={openAddForm} className="btn-primary mt-4">
              Add New Property
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Property" : "Add New Property"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">City</label>
                <input
                  type="text"
                  list="ethiopia-cities"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="input-field"
                  required
                />
                <datalist id="ethiopia-cities">
                  {ethiopiaCities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={formData.latitude ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, latitude: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Longitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={formData.longitude ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, longitude: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-gray-50 p-4">
                <p className="mb-3 text-sm text-gray-600">
                  Click on the map to pick the exact property location, or update the coordinates manually.
                </p>
                <div className="h-64">
                  <PropertyMap
                    properties={[
                      {
                        id: editingId ?? "preview",
                        title: formData.title || "Selected Location",
                        latitude: formData.latitude ?? null,
                        longitude: formData.longitude ?? null,
                        location: formData.location,
                      },
                    ]}
                    selectedPosition={
                      formData.latitude !== undefined && formData.longitude !== undefined
                        ? { lat: formData.latitude, lng: formData.longitude }
                        : null
                    }
                    onLocationSelect={(lat, lng) =>
                      setFormData({ ...formData, latitude: lat, longitude: lng })
                    }
                    height="100%"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field min-h-[100px] resize-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Property Images</label>
                <div className="mb-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 transition-colors hover:border-ethiopia-green hover:bg-green-50">
                    <Upload className="mb-2 h-8 w-8 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">
                      {imageFiles.length > 0 ? `${imageFiles.length} image(s) selected` : "Click to upload images"}
                    </span>
                    <span className="mt-1 text-xs text-gray-500">
                      JPG, JPEG, PNG, WEBP (max 5MB each, max 10 images)
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-square overflow-hidden rounded-lg border border-gray-200">
                        <Image
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="100px"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white transition-colors hover:bg-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {uploadingImages && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-ethiopia-green">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-ethiopia-green border-t-transparent" />
                    <span>Uploading images...</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Price per night ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.pricePerNight || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, pricePerNight: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Rating</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={(e) =>
                      setFormData({ ...formData, rating: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Max guests</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxGuests}
                    onChange={(e) =>
                      setFormData({ ...formData, maxGuests: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Bedrooms</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.bedrooms}
                    onChange={(e) =>
                      setFormData({ ...formData, bedrooms: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.bathrooms}
                    onChange={(e) =>
                      setFormData({ ...formData, bathrooms: Number(e.target.value) })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Host Name</label>
                  <input
                    type="text"
                    value={formData.host_name}
                    onChange={(e) => setFormData({ ...formData, host_name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="rounded border-gray-300 text-ethiopia-green focus:ring-ethiopia-green"
                />
                <label htmlFor="featured" className="text-sm font-medium">Featured Property</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  {editingId ? "Save Changes" : "Add Property"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location Update Modal */}
      {showLocationModal && selectedLocationProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Update Location</h2>
              <button
                onClick={() => setShowLocationModal(false)}
                className="rounded-lg p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleLocationUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={locationForm.latitude}
                    onChange={(e) => setLocationForm({ ...locationForm, latitude: Number(e.target.value) })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Longitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={locationForm.longitude}
                    onChange={(e) => setLocationForm({ ...locationForm, longitude: Number(e.target.value) })}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">
                  Save Location
                </button>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Delete Property?</h3>
            <p className="mt-2 text-gray-500">
              This action cannot be undone. The listing will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="btn-danger flex-1"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verification Form Modal */}
      {showVerificationForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Host Verification</h2>
              <button
                onClick={() => setShowVerificationForm(false)}
                className="rounded-lg p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleVerificationSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Full Name</label>
                <input
                  type="text"
                  value={verificationForm.full_name}
                  onChange={(e) => setVerificationForm({ ...verificationForm, full_name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone Number</label>
                <input
                  type="tel"
                  value={verificationForm.phone}
                  onChange={(e) => setVerificationForm({ ...verificationForm, phone: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">ID Document</label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 transition-colors hover:border-ethiopia-green hover:bg-green-50">
                  <Upload className="mb-2 h-8 w-8 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    {verificationForm.document_file ? verificationForm.document_file.name : "Click to upload ID document"}
                  </span>
                  <span className="mt-1 text-xs text-gray-500">PDF, JPG, PNG (max 5MB)</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setVerificationForm({ ...verificationForm, document_file: e.target.files?.[0] || null })}
                    className="hidden"
                    required
                  />
                </label>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Profile Photo</label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 transition-colors hover:border-ethiopia-green hover:bg-green-50">
                  <ImageIcon className="mb-2 h-8 w-8 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    {verificationForm.profile_image ? verificationForm.profile_image.name : "Click to upload profile photo"}
                  </span>
                  <span className="mt-1 text-xs text-gray-500">JPG, PNG (max 5MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) => setVerificationForm({ ...verificationForm, profile_image: e.target.files?.[0] || null })}
                    className="hidden"
                    required
                  />
                </label>
              </div>
              {uploadingVerification && (
                <div className="flex items-center justify-center gap-2 text-sm text-ethiopia-green">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-ethiopia-green border-t-transparent" />
                  <span>Uploading documents...</span>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={uploadingVerification}>
                  {uploadingVerification ? "Submitting..." : "Submit Verification"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowVerificationForm(false)}
                  className="btn-secondary flex-1"
                  disabled={uploadingVerification}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
