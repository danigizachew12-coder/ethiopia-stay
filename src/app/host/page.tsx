"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Home,
  DollarSign,
  Star,
  X,
} from "lucide-react";
import { properties as initialProperties } from "@/data/mockData";
import { Property } from "@/types";

const emptyProperty: Omit<Property, "id" | "hostId" | "hostName" | "reviewCount"> = {
  title: "",
  location: "",
  city: "",
  description: "",
  pricePerNight: 0,
  rating: 4.5,
  images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"],
  amenities: ["WiFi"],
  maxGuests: 2,
  bedrooms: 1,
  bathrooms: 1,
};

export default function HostDashboard() {
  const [listings, setListings] = useState<Property[]>(
    initialProperties.filter((p) => p.hostId === "host1")
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyProperty);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const openAddForm = () => {
    setFormData(emptyProperty);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (property: Property) => {
    setFormData({
      title: property.title,
      location: property.location,
      city: property.city,
      description: property.description,
      pricePerNight: property.pricePerNight,
      rating: property.rating,
      images: property.images,
      amenities: property.amenities,
      maxGuests: property.maxGuests,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
    });
    setEditingId(property.id);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setListings((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? { ...p, ...formData }
            : p
        )
      );
    } else {
      const newProperty: Property = {
        ...formData,
        id: String(Date.now()),
        hostId: "host1",
        hostName: "Abebe Kebede",
        reviewCount: 0,
      };
      setListings((prev) => [...prev, newProperty]);
    }
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyProperty);
  };

  const handleDelete = (id: string) => {
    setListings((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Host Dashboard</h1>
          <p className="mt-1 text-gray-500">Manage your property listings</p>
        </div>
        <button onClick={openAddForm} className="btn-primary flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Add Property
        </button>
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
          <div className="rounded-xl bg-yellow-50 p-3">
            <DollarSign className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Avg. Price/Night</p>
            <p className="text-2xl font-bold">
              ${listings.length ? Math.round(listings.reduce((s, p) => s + p.pricePerNight, 0) / listings.length) : 0}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-red-50 p-3">
            <Star className="h-6 w-6 text-ethiopia-red" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Avg. Rating</p>
            <p className="text-2xl font-bold">
              {listings.length ? (listings.reduce((s, p) => s + p.rating, 0) / listings.length).toFixed(1) : "—"}
            </p>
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
              <p className="text-sm text-gray-500">{property.location}</p>
              <div className="mt-1 flex items-center gap-3 text-sm">
                <span className="font-medium text-ethiopia-green">
                  ${property.pricePerNight}/night
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-ethiopia-yellow text-ethiopia-yellow" />
                  {property.rating}
                </span>
              </div>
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
            <p className="mt-4 text-lg font-medium text-gray-900">No listings yet</p>
            <p className="mt-2 text-gray-500">Add your first property to get started</p>
            <button onClick={openAddForm} className="btn-primary mt-4">
              Add Property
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="input-field"
                    required
                  />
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
              </div>
              <div className="grid grid-cols-2 gap-4">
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
    </div>
  );
}
