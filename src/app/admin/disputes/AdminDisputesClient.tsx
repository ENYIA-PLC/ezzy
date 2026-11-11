"use client";

import React, { useState } from "react";
import { formatNaira } from "@/lib/utils";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  Eye,
  FileText,
} from "lucide-react";

interface DisputeItem {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  status: string;
  refundAmount: number;
  adminNotes: string | null;
  createdAt: string;
  order: {
    orderNumber: string;
    totalAmount: number;
    customer: { fullName: string; email: string };
    subOrders: Array<{
      farmer: { farmName: string };
    }>;
  };
  raisedBy: { fullName: string; email: string };
}

export function AdminDisputesClient({ initialDisputes }: { initialDisputes: DisputeItem[] }) {
  const [disputes, setDisputes] = useState<DisputeItem[]>(initialDisputes);
  const [selectedDispute, setSelectedDispute] = useState<DisputeItem | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleResolve = async (action: "REFUND" | "DISMISS") => {
    if (!selectedDispute) return;
    setLoading(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/disputes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disputeId: selectedDispute.id,
          action,
          adminNotes: adminNotes || (action === "REFUND" ? "Refund approved by operations desk." : "Delivery verified by logistics courier."),
          refundAmount: selectedDispute.refundAmount,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to process dispute action");
      }

      setStatusMessage(
        action === "REFUND"
          ? `Refund of ${formatNaira(selectedDispute.refundAmount)} processed back to customer.`
          : "Dispute dismissed and escrow released to farmer."
      );

      // Update local state
      setDisputes(
        disputes.map((d) =>
          d.id === selectedDispute.id
            ? {
                ...d,
                status: action === "REFUND" ? "RESOLVED_REFUNDED" : "RESOLVED_DISMISSED",
                adminNotes,
              }
            : d
        )
      );

      setTimeout(() => {
        setSelectedDispute(null);
        setStatusMessage(null);
      }, 2000);
    } catch (e: unknown) {
      const errorMsg = e instanceof Error ? e.message : "Error resolving dispute";
      setStatusMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-6 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-stone-900 font-serif">
              Dispute Queue & Arbitration
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Review buyer quality complaints, transit damages, and refund requests.
            </p>
          </div>
          <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
            {disputes.filter((d) => d.status === "OPEN").length} Open Ticket(s)
          </span>
        </div>

        {disputes.length === 0 ? (
          <div className="py-12 text-center text-xs text-stone-400">
            No active disputes filed. All farm deliveries are peaceful and crisp!
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {disputes.map((d) => {
              const isOpen = d.status === "OPEN";

              return (
                <div
                  key={d.id}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-stone-900">
                        Order #{d.order.orderNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isOpen
                            ? "bg-rose-100 text-rose-800"
                            : d.status === "RESOLVED_REFUNDED"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-stone-800">
                      Reason: <span className="text-rose-700 font-bold">{d.reason}</span>
                    </p>
                    <p className="text-xs text-stone-600 max-w-xl">{d.description}</p>
                    <p className="text-[11px] text-stone-400">
                      Buyer: {d.raisedBy.fullName} ({d.raisedBy.email}) • Farm: {d.order.subOrders[0]?.farmer.farmName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-stone-400">Disputed Amount</p>
                      <p className="text-sm font-black text-rose-700">
                        {formatNaira(d.refundAmount)}
                      </p>
                    </div>

                    {isOpen ? (
                      <button
                        onClick={() => {
                          setSelectedDispute(d);
                          setAdminNotes("");
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-xs"
                      >
                        Arbitrate Ticket
                      </button>
                    ) : (
                      <span className="text-xs text-stone-400 italic">Resolved</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Arbitration Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 font-serif">
              Arbitrate Dispute for Order #{selectedDispute.order.orderNumber}
            </h3>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Complaint Reason:</span>
                <span className="font-bold text-rose-700">{selectedDispute.reason}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Buyer Explanation:</span>
                <span className="text-stone-800 text-right max-w-xs">{selectedDispute.description}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 font-bold">
                <span>Escrow Refund Claim:</span>
                <span className="text-stone-900">{formatNaira(selectedDispute.refundAmount)}</span>
              </div>
            </div>

            {statusMessage && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl text-center">
                {statusMessage}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Admin Resolution Notes / Evidence Check
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Document findings, photos inspected, or courier report..."
                className="w-full p-3 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="py-2.5 px-4 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold"
              >
                Close
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleResolve("DISMISS")}
                className="flex-1 py-2.5 px-3 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                Dismiss & Release to Farmer
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleResolve("REFUND")}
                className="flex-1 py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md disabled:opacity-50"
              >
                Approve Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
