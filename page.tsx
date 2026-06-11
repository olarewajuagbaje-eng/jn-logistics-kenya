"use client";
import { useState } from "react";
import Link from "next/link";
import { Truck, Search, CheckCircle, Package, MapPin, Clock, ArrowRight, AlertCircle, Image as ImageIcon } from "lucide-react";
import { getTrackingData } from "@/lib/api";
import type { TrackingData, ShipmentStatus } from "@/types";

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; color: string; bg: string; icon: typeof Package }> = {
  Pending: { label: "Pending Confirmation", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: Clock },
  Assigned: { label: "Driver Assigned", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: Truck },
  "In Transit": { label: "In Transit", color: "text-purple-700", bg: "bg-purple-50 border-purple-200", icon: Truck },
  Delivered: { label: "Delivered", color: "text-green-700", bg: "bg-green-50 border-green-200", icon: CheckCircle },
  Cancelled: { label: "Cancelled", color: "text-red-700", bg: "bg-red-50 border-red-200", icon: AlertCircle },
};

const STATUS_ORDER: ShipmentStatus[] = ["Pending", "Assigned", "In Transit", "Delivered"];

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = cfg.icon;
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${cfg.bg} ${cfg.color} font-semibold text-sm`}>
      <Icon className="w-4 h-4" />
      {cfg.label}
    </div>
  );
}

function ProgressBar({ status }: { status: ShipmentStatus }) {
  const idx = STATUS_ORDER.indexOf(status);
  return (
    <div className="flex items-center gap-0 mt-6">
      {STATUS_ORDER.map((s, i) => {
        const done = i <= idx;
        const active = i === idx;
        return (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex flex-col items-center ${i < STATUS_ORDER.length - 1 ? "flex-1" : ""}`}>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${done ? "bg-brand-gold border-brand-gold text-brand-navy" : "bg-white border-gray-300 text-gray-400"} ${active ? "ring-4 ring-brand-gold/20" : ""}`}>
                {done && !active ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs mt-1 text-center hidden md:block ${done ? "text-brand-gold font-semibold" : "text-gray-400"}`}>{s}</span>
            </div>
            {i < STATUS_ORDER.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 transition-all ${i < idx ? "bg-brand-gold" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function TrackingPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TrackingData | null>(null);
  const [error, setError] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const tn = input.trim().toUpperCase();
    if (!tn) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const result = await getTrackingData(tn);
      if (!result.found) {
        setError(`No shipment found for tracking number "${tn}". Please check and try again.`);
      } else {
        setData(result);
      }
    } catch {
      setError("Could not retrieve tracking information. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d?: string) => d ? new Date(d).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" }) : "—";

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Header */}
      <div className="bg-brand-navy py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Link href="/" className="flex items-center gap-2 text-brand-gold hover:text-brand-gold-light transition-colors">
              <div className="w-8 h-8 bg-brand-gold rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-brand-navy" />
              </div>
              <span className="font-display font-bold text-white">JN Logistics Kenya</span>
            </Link>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">Track Your Shipment</h1>
          <p className="text-gray-400 mb-8">Enter your tracking number for live shipment status</p>
          <form onSubmit={handleTrack} className="flex gap-2 max-w-xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="JNK-20260610-0001"
              className="flex-1 px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-brand-gold text-lg tracking-wider uppercase"
            />
            <button type="submit" disabled={loading}
              className="btn-primary px-6 py-4 disabled:opacity-60 text-lg">
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {loading && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-brand-gold/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Search className="w-8 h-8 text-brand-gold" />
            </div>
            <p className="text-gray-500">Fetching shipment details...</p>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-6">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-700 mb-1">Shipment Not Found</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Tracking Number</p>
                  <p className="font-display font-bold text-brand-navy text-2xl tracking-wider">{data.trackingNumber}</p>
                </div>
                <StatusBadge status={data.status} />
              </div>
              <ProgressBar status={data.status} />
            </div>

            {/* Route Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-display font-bold text-brand-navy mb-4">Route</h3>
              <div className="flex items-center gap-4">
                <div className="flex-1 text-center">
                  <div className="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center mx-auto mb-2">
                    <MapPin className="w-5 h-5 text-brand-navy" />
                  </div>
                  <p className="font-bold text-brand-navy">{data.pickupCity}</p>
                  <p className="text-xs text-gray-400">Origin</p>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="h-0.5 flex-1 bg-gray-200" />
                  <Truck className="w-6 h-6 text-brand-gold mx-2 flex-shrink-0" />
                  <div className="h-0.5 flex-1 bg-gray-200" />
                </div>
                <div className="flex-1 text-center">
                  <div className="w-10 h-10 bg-brand-navy rounded-full flex items-center justify-center mx-auto mb-2">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-bold text-brand-navy">{data.deliveryCity}</p>
                  <p className="text-xs text-gray-400">Destination</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100">
                {data.driverName && <div><p className="text-xs text-gray-400">Driver</p><p className="font-semibold text-sm">{data.driverName}</p></div>}
                {data.estimatedDeliveryDate && <div><p className="text-xs text-gray-400">Est. Delivery</p><p className="font-semibold text-sm">{formatDate(data.estimatedDeliveryDate)}</p></div>}
                {data.actualDeliveryTime && <div><p className="text-xs text-gray-400">Delivered</p><p className="font-semibold text-sm text-green-600">{formatDate(data.actualDeliveryTime)}</p></div>}
              </div>
            </div>

            {/* Timeline */}
            {data.timeline && data.timeline.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-display font-bold text-brand-navy mb-4">Timeline</h3>
                <div className="space-y-4">
                  {data.timeline.slice().reverse().map((event, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${i === 0 ? "bg-brand-gold" : "bg-gray-300"}`} />
                        {i < data.timeline.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 mt-1" />}
                      </div>
                      <div className="pb-4">
                        <p className="font-semibold text-brand-navy text-sm">{event.newStatus}</p>
                        {event.note && <p className="text-gray-500 text-xs mt-0.5">{event.note}</p>}
                        {event.location && (
                          <p className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                            <MapPin className="w-3 h-3" /> {event.location}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">{formatDate(event.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* POD */}
            {data.proofOfDelivery && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <h3 className="font-display font-bold text-green-800">Proof of Delivery</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div><p className="text-xs text-gray-500">Received By</p><p className="font-semibold">{data.proofOfDelivery.recipientName}</p></div>
                  <div><p className="text-xs text-gray-500">Delivered At</p><p className="font-semibold">{formatDate(data.proofOfDelivery.deliveredAt)}</p></div>
                  {data.proofOfDelivery.deliveryNotes && (
                    <div className="col-span-2"><p className="text-xs text-gray-500">Notes</p><p className="text-sm">{data.proofOfDelivery.deliveryNotes}</p></div>
                  )}
                </div>
                {(data.proofOfDelivery.photoURL || data.proofOfDelivery.signatureURL) && (
                  <div className="flex gap-4">
                    {data.proofOfDelivery.photoURL && (
                      <a href={data.proofOfDelivery.photoURL} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-green-700 hover:text-green-900 text-sm font-medium border border-green-300 rounded-lg px-3 py-2 hover:bg-green-100 transition-colors">
                        <ImageIcon className="w-4 h-4" /> View Photo
                      </a>
                    )}
                    {data.proofOfDelivery.signatureURL && (
                      <a href={data.proofOfDelivery.signatureURL} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-green-700 hover:text-green-900 text-sm font-medium border border-green-300 rounded-lg px-3 py-2 hover:bg-green-100 transition-colors">
                        <CheckCircle className="w-4 h-4" /> View Signature
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="text-center pt-4">
              <Link href="/#request" className="btn-primary">
                Ship Again <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {!loading && !data && !error && (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-brand-navy/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-10 h-10 text-brand-muted" />
            </div>
            <p className="text-gray-400">Enter a tracking number above to check your shipment status</p>
          </div>
        )}
      </div>
    </div>
  );
}
