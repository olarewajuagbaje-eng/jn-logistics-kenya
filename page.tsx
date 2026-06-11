"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Truck, Package, Clock, CheckCircle, Users, DollarSign,
  Activity, TrendingUp, RefreshCw, LogOut, LayoutDashboard,
  ClipboardList, User
} from "lucide-react";
import { getDashboardMetrics, getActivityLog } from "@/lib/api";
import type { DashboardMetrics } from "@/types";

interface ActivityEntry {
  id: string;
  action: string;
  description: string;
  actor: string;
  role: string;
  timestamp: string;
}

function PortalNav({ role }: { role: string }) {
  return (
    <aside className="w-64 bg-brand-navy min-h-screen flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-gold rounded-lg flex items-center justify-center">
            <Truck className="w-5 h-5 text-brand-navy" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm">JN Logistics</p>
            <p className="text-brand-gold text-xs capitalize">{role} Portal</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {[
          { href: "/portal/admin", icon: LayoutDashboard, label: "Dashboard" },
          { href: "/portal/dispatch", icon: ClipboardList, label: "Dispatch Board" },
          { href: "/portal/driver", icon: Truck, label: "Driver Portal" },
        ].map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all text-sm">
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-300 text-sm transition-colors">
          <LogOut className="w-4 h-4" />
          Back to Website
        </Link>
      </div>
    </aside>
  );
}

function MetricCard({ icon: Icon, label, value, sub, color = "gold" }: {
  icon: typeof Package; label: string; value: string | number; sub?: string; color?: string;
}) {
  const colorMap: Record<string, string> = {
    gold: "bg-brand-gold/10 text-brand-gold",
    blue: "bg-blue-500/10 text-blue-400",
    purple: "bg-purple-500/10 text-purple-400",
    green: "bg-green-500/10 text-green-400",
    amber: "bg-amber-500/10 text-amber-400",
  };
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-3xl font-display font-bold text-brand-navy">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [m, a] = await Promise.all([getDashboardMetrics(), getActivityLog()]);
      setMetrics(m);
      setActivity(a.logs || []);
      setLastRefresh(new Date());
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const formatTime = (ts: string) =>
    new Date(ts).toLocaleString("en-KE", { dateStyle: "short", timeStyle: "short" });

  const actionColor: Record<string, string> = {
    SHIPMENT_CREATED: "bg-blue-100 text-blue-700",
    DRIVER_ASSIGNED: "bg-purple-100 text-purple-700",
    STATUS_UPDATED: "bg-amber-100 text-amber-700",
    DELIVERY_COMPLETED: "bg-green-100 text-green-700",
    INVOICE_GENERATED: "bg-teal-100 text-teal-700",
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <PortalNav role="admin" />
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold text-brand-navy">Operations Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Last updated: {lastRefresh.toLocaleTimeString("en-KE")}
            </p>
          </div>
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 hover:border-brand-gold hover:text-brand-gold transition-all disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {loading && !metrics ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse">
                <div className="h-4 bg-gray-100 rounded mb-3 w-3/4" />
                <div className="h-8 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : metrics ? (
          <>
            {/* Primary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard icon={Package} label="Total Shipments" value={metrics.totalShipments} color="blue" />
              <MetricCard icon={Clock} label="Pending" value={metrics.pending} sub="Awaiting assignment" color="amber" />
              <MetricCard icon={Truck} label="In Transit" value={metrics.inTransit} sub="Active deliveries" color="purple" />
              <MetricCard icon={CheckCircle} label="Delivered" value={metrics.delivered} sub="Completed" color="green" />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <MetricCard icon={Users} label="Available Drivers" value={metrics.available} color="blue" />
              <MetricCard icon={ClipboardList} label="Assigned" value={metrics.assigned} sub="Driver en route" color="purple" />
              <MetricCard
                icon={DollarSign}
                label="Revenue (Paid)"
                value={`KES ${(metrics.revenue || 0).toLocaleString()}`}
                sub="Collected invoices"
                color="green"
              />
              <MetricCard
                icon={TrendingUp}
                label="Delivery Rate"
                value={metrics.totalShipments > 0
                  ? `${Math.round((metrics.delivered / metrics.totalShipments) * 100)}%`
                  : "—"}
                sub="Completion rate"
                color="gold"
              />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Link href="/portal/dispatch"
                className="bg-brand-navy text-white rounded-xl p-5 flex items-center gap-4 hover:bg-brand-steel transition-colors group">
                <div className="w-10 h-10 bg-brand-gold rounded-lg flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-brand-navy" />
                </div>
                <div>
                  <p className="font-bold">Dispatch Board</p>
                  <p className="text-gray-400 text-xs">{metrics.pending} pending shipments</p>
                </div>
              </Link>
              <Link href="/portal/driver"
                className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:border-brand-gold transition-colors">
                <div className="w-10 h-10 bg-brand-gold/10 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-brand-gold" />
                </div>
                <div>
                  <p className="font-bold text-brand-navy">Driver Portal</p>
                  <p className="text-gray-400 text-xs">{metrics.available} available</p>
                </div>
              </Link>
              <Link href="/tracking"
                className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:border-brand-gold transition-colors">
                <div className="w-10 h-10 bg-brand-gold/10 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-brand-gold" />
                </div>
                <div>
                  <p className="font-bold text-brand-navy">Track Shipment</p>
                  <p className="text-gray-400 text-xs">Public tracking page</p>
                </div>
              </Link>
            </div>
          </>
        ) : null}

        {/* Activity Feed */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="font-display font-bold text-brand-navy">Recent Activity</h2>
            <span className="text-xs text-gray-400">Last 50 events</span>
          </div>
          <div className="divide-y divide-gray-50">
            {activity.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No activity recorded yet</p>
              </div>
            ) : (
              activity.slice(0, 20).map((log, i) => (
                <div key={log.id || i} className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                  <span className={`text-xs font-bold px-2 py-1 rounded-full mt-0.5 flex-shrink-0 ${actionColor[log.action] || "bg-gray-100 text-gray-600"}`}>
                    {log.action?.replace(/_/g, " ")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{log.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      By <span className="font-medium">{log.actor}</span>
                      {log.role && <span className="text-gray-300"> · {log.role}</span>}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatTime(log.timestamp)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
