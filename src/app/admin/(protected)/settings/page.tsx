"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MessageCircle, Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    storeName: "ABASAKESE FOOD STORE",
    tagline: "Quality Food Products, Delivered to Your Doorstep.",
    whatsappNumber: "",
    phoneNumber: "",
    email: "",
    address: "",
    deliveryInfo: "",
    deliveryFee: "25",
    freeDeliveryThreshold: "350",
    openingHours: "",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          const s = data.settings;
          setForm({
            storeName: s.storeName || "",
            tagline: s.tagline || "",
            whatsappNumber: s.whatsappNumber || "",
            phoneNumber: s.phoneNumber || "",
            email: s.email || "",
            address: s.address || "",
            deliveryInfo: s.deliveryInfo || "",
            deliveryFee: String(s.deliveryFee ?? 25),
            freeDeliveryThreshold:
              s.freeDeliveryThreshold !== null && s.freeDeliveryThreshold !== undefined
                ? String(s.freeDeliveryThreshold)
                : "",
            openingHours: s.openingHours || "",
          });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          deliveryFee: Number(form.deliveryFee) || 0,
          freeDeliveryThreshold: form.freeDeliveryThreshold
            ? Number(form.freeDeliveryThreshold)
            : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update store settings");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-stone-500">Loading store settings...</p>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-emerald-950">
          Store Settings
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Configure your WhatsApp ordering number, contact information, delivery fees, and
          business hours.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Store settings saved successfully!
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
      >
        {/* WhatsApp Configuration Highlight */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-2 text-emerald-900">
            <MessageCircle className="h-5 w-5 text-[#25D366]" />
            <h2 className="font-display text-sm font-extrabold">
              WhatsApp Ordering Number (Important)
            </h2>
          </div>
          <p className="mt-1 text-xs text-emerald-800/90">
            Enter your business WhatsApp number in international format{" "}
            <strong>without the + sign</strong> (for Ghana, start with{" "}
            <code>233</code>, e.g. <code>233241234567</code>). All customer checkout orders
            will open WhatsApp directly to this number.
          </p>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            placeholder="23324XXXXXXX"
            className="mt-3 w-full rounded-xl border border-emerald-300 bg-white px-4 py-2.5 font-mono text-sm text-stone-900 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-stone-700">
              Store Name *
            </label>
            <input
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-stone-700">
              Store Tagline *
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-700">
              Store Phone Number *
            </label>
            <input
              type="text"
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-700">
              Store Email *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-stone-700">
              Store Address *
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-700">
              Standard Delivery Fee (GH₵)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-700">
              Free Delivery Above (GH₵, optional)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.freeDeliveryThreshold}
              onChange={(e) =>
                setForm({ ...form, freeDeliveryThreshold: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-stone-700">
              Delivery Information *
            </label>
            <textarea
              rows={3}
              required
              value={form.deliveryInfo}
              onChange={(e) => setForm({ ...form, deliveryInfo: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-stone-700">
              Business Opening Hours *
            </label>
            <input
              type="text"
              required
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-emerald-900 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Store Settings
          </button>
        </div>
      </form>
    </div>
  );
}
