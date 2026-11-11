import React from "react";
import Link from "next/link";
import prisma from "@/lib/db";
import { formatNaira } from "@/lib/utils";
import { Truck, Clock, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";

export default async function CustomerOrdersPage() {
  const orders = await prisma.order.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: {
      subOrders: {
        include: {
          farmer: true,
          orderItems: true,
        },
      },
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif">
            Your Farm Orders
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Track produce dispatch, view harvest certificates, and inspect escrow receipts.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Order More Produce
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
          <p className="text-stone-500 text-sm">No orders placed yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isDelivered = order.status === "FULFILLED";

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs hover:border-emerald-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-stone-900">
                      #{order.orderNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        isDelivered
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800 animate-pulse"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="text-xs text-stone-500">
                    Placed: {new Date(order.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>

                  <div className="flex flex-wrap gap-2 text-xs text-stone-700">
                    {order.subOrders.map((so) => (
                      <span key={so.id} className="bg-stone-50 border border-stone-200 px-2.5 py-1 rounded-lg">
                        🌱 {so.farmer.farmName}: {so.orderItems.map((oi) => oi.produceTitle).join(", ")}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-stone-100">
                  <div className="text-left md:text-right">
                    <span className="text-xs text-stone-400 block">Total Paid</span>
                    <span className="text-base font-black text-emerald-950 font-serif">
                      {formatNaira(order.totalAmount)}
                    </span>
                  </div>

                  <Link
                    href={`/orders/${order.orderNumber}/track`}
                    className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Track Live</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
