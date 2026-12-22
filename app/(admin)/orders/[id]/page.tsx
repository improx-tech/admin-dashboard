"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Store as StoreIcon,
  User,
} from "lucide-react";
import { SuperAdminGuard } from "@/components/SuperAdminGuard";
import { StatusBadge } from "@/components/StatusBadge";
import { getOrderDetail, OrderDetail } from "@/lib/supabaseService";

export default function OrderDetailPage() {
  const params = useParams();
  const rawId = params?.id as string;
  const orderId = rawId ? decodeURIComponent(rawId) : "";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const data = await getOrderDetail(orderId);
        setOrder(data);
      } catch (err) {
        console.error("Failed to load order detail:", err);
        setError(err instanceof Error ? err.message : "Failed to load order details.");
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderId]);

  const totalUnits = (order?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const totalMrp = (order?.items ?? []).reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - (order?.total ?? 0));
  const primaryAddress =
    order?.customer?.addresses.find((addr) => addr.is_default) ?? order?.customer?.addresses[0];

  return (
    <SuperAdminGuard>
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-navy transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Orders
          </Link>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-gray-400">
            Loading order details...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700" role="alert">
            {error}
          </div>
        ) : !order ? (
          <div className="py-20 text-center">
            <h2 className="text-xl font-bold text-navy">Order Not Found</h2>
            <p className="text-sm text-gray-500 mt-1">
              Could not find an order matching ID: {orderId}
            </p>
          </div>
        ) : (
          <>
            {/* Order Overview Card */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-navy flex items-center justify-center shrink-0">
                    <ShoppingBag size={22} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-extrabold text-navy">
                        Order #{order.order_number || order.id.slice(0, 8)}
                      </h1>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-xs font-mono text-gray-400 mt-0.5">
                      Order ID: {order.id}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-gray-600 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-gray-400" />
                    {new Date(order.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <StoreIcon size={13} className="text-gray-400" />
                    {order.store_name || "—"}
                  </span>
                  {order.order_type?.toUpperCase() === "PICKUP" ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <Package size={12} />
                      Self Pickup
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700">
                      <Clock size={12} />
                      {order.order_type?.toUpperCase() === "DELIVERY" ? "Delivery" : order.order_type || "Delivery"}
                      {order.delivery_slot_name ? ` · ${order.delivery_slot_name}` : ""}
                    </span>
                  )}
                </div>
              </div>

              {/* Order Summary Metrics */}
              <div className="grid grid-cols-3 gap-3 w-full lg:w-auto">
                <div className="px-4 py-3 rounded-2xl bg-blue-50 border border-blue-100">
                  <p className="text-[11px] font-bold text-blue-600 uppercase">Items</p>
                  <p className="text-lg font-extrabold text-navy mt-0.5 tabular-nums">
                    {order.items.length} <span className="text-xs font-semibold text-gray-500">({totalUnits} units)</span>
                  </p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200">
                  <p className="text-[11px] font-bold text-gray-500 uppercase">Total MRP</p>
                  <p className="text-lg font-extrabold text-gray-700 mt-0.5 tabular-nums">
                    ₹{totalMrp.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-green-50 border border-green-100">
                  <p className="text-[11px] font-bold text-green-600 uppercase">Order Total</p>
                  <p className="text-lg font-extrabold text-navy mt-0.5 tabular-nums">
                    ₹{order.total.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Customer Details Card */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-navy flex items-center gap-2">
                    <User size={18} className="text-red" />
                    Customer Details
                  </h2>
                  {order.customer?.id && (
                    <Link
                      href={`/customers/${order.customer.id}`}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      View all orders →
                    </Link>
                  )}
                </div>

                {!order.customer ? (
                  <p className="text-sm text-gray-400">Customer details unavailable.</p>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <p className="text-base font-bold text-navy">
                        {order.customer.id ? (
                          <Link href={`/customers/${order.customer.id}`} className="hover:underline">
                            {order.customer.name || "Unnamed Customer"}
                          </Link>
                        ) : (
                          order.customer.name || "Unnamed Customer"
                        )}
                      </p>
                      <p className="text-xs font-mono text-gray-400 mt-0.5">
                        ID: {order.customer.id}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
                      {order.customer.email && (
                        <p className="flex items-center gap-2">
                          <Mail size={13} className="text-gray-400 shrink-0" />
                          <span className="truncate">{order.customer.email}</span>
                        </p>
                      )}
                      {order.customer.phone && (
                        <p className="flex items-center gap-2">
                          <Phone size={13} className="text-gray-400 shrink-0" />
                          <span>{order.customer.phone}</span>
                        </p>
                      )}
                    </div>

                    {primaryAddress && (
                      <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70 text-xs space-y-1">
                        <p className="font-bold text-gray-500 uppercase tracking-wider text-[10px] flex items-center gap-1">
                          <MapPin size={11} className="text-red" />
                          {primaryAddress.is_default ? "Default Address" : "Saved Address"}
                        </p>
                        <p className="font-semibold text-navy">{primaryAddress.line1}</p>
                        {primaryAddress.line2 && <p className="text-gray-500">{primaryAddress.line2}</p>}
                        <p className="text-gray-600">
                          {primaryAddress.city}, {primaryAddress.state} — {primaryAddress.pincode}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Order Items Table */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-navy flex items-center gap-2">
                      <Package size={18} className="text-navy" />
                      Order Items ({order.items.length})
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Itemized breakdown with MRP, selling price, quantity, and line total.
                    </p>
                  </div>
                  {totalSavings > 0 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 tabular-nums">
                      Saved ₹{totalSavings.toLocaleString("en-IN")} on MRP
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[640px]">
                    <thead>
                      <tr style={{ backgroundColor: "#F8FAFC" }}>
                        <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100">
                          Product
                        </th>
                        <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100 text-right whitespace-nowrap">
                          MRP (₹)
                        </th>
                        <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100 text-right whitespace-nowrap">
                          Selling Price (₹)
                        </th>
                        <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100 text-right whitespace-nowrap">
                          Qty
                        </th>
                        <th className="py-3 px-6 text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100 text-right whitespace-nowrap">
                          Line Total (₹)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                            No items found for this order.
                          </td>
                        </tr>
                      ) : (
                        order.items.map((item, idx) => (
                          <tr
                            key={`${item.product_id}-${idx}`}
                            className="hover:bg-gray-50/50 border-b border-gray-50 last:border-0"
                          >
                            <td className="py-3.5 px-6">
                              <p className="text-sm font-bold text-navy">{item.product_name}</p>
                              {(item.sku || item.category) && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  {[item.sku ? `SKU: ${item.sku}` : null, item.category || null]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-sm text-right tabular-nums whitespace-nowrap">
                              <span
                                className={
                                  item.mrp > item.selling_price
                                    ? "text-gray-400 line-through"
                                    : "text-gray-600 font-medium"
                                }
                              >
                                ₹{item.mrp.toLocaleString("en-IN")}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-sm font-semibold text-navy text-right tabular-nums whitespace-nowrap">
                              ₹{item.selling_price.toLocaleString("en-IN")}
                            </td>
                            <td className="py-3.5 px-4 text-sm font-semibold text-gray-600 text-right tabular-nums whitespace-nowrap">
                              × {item.quantity}
                            </td>
                            <td className="py-3.5 px-6 text-sm font-extrabold text-navy text-right tabular-nums whitespace-nowrap">
                              ₹{item.line_total.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    {order.items.length > 0 && (
                      <tfoot>
                        <tr className="bg-gray-50/80 border-t border-gray-200">
                          <td className="py-3.5 px-6 text-xs font-bold uppercase tracking-wide text-gray-500">
                            Total ({order.items.length} {order.items.length === 1 ? "item" : "items"})
                          </td>
                          <td className="py-3.5 px-4 text-sm font-semibold text-gray-500 text-right tabular-nums whitespace-nowrap">
                            ₹{totalMrp.toLocaleString("en-IN")}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-gray-400 text-right">—</td>
                          <td className="py-3.5 px-4 text-sm font-bold text-gray-700 text-right tabular-nums whitespace-nowrap">
                            {totalUnits}
                          </td>
                          <td className="py-3.5 px-6 text-base font-extrabold text-navy text-right tabular-nums whitespace-nowrap">
                            ₹{order.total.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </SuperAdminGuard>
  );
}
