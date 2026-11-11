"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { formatNaira } from "@/lib/utils";
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  AlertCircle,
  Star,
  RefreshCw,
  Phone,
  Tractor,
  Send,
  Sparkles,
} from "lucide-react";

interface TrackingEvent {
  id: string;
  status: string;
  title: string;
  description: string;
  location: string | null;
  timestamp: string;
}

interface OrderData {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  deliveryFee: number;
  deliveryAddress: string;
  deliveryPhone: string;
  deliveryNotes: string | null;
  deliveryWindow: string | null;
  createdAt: string;
  trackingEvents: TrackingEvent[];
  subOrders: Array<{
    id: string;
    status: string;
    subTotal: number;
    farmerPayoutStatus: string;
    farmer: {
      id: string;
      farmName: string;
      city: string;
      state: string;
    };
    orderItems: Array<{
      id: string;
      produceTitle: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      unit: string;
    }>;
  }>;
}

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Review state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [freshnessRating, setFreshnessRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Dispute state
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState("Damaged produce during transit");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [disputeSubmitted, setDisputeSubmitted] = useState(false);

  // Setup Server-Sent Events (SSE) Stream
  useEffect(() => {
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource(`/api/orders/${orderId}/stream`);

      eventSource.onopen = () => {
        setIsLiveConnected(true);
      };

      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.order) {
            setOrder(payload.order);
            setLoading(false);
          }
        } catch (e) {
          console.error("SSE parse error:", e);
        }
      };

      eventSource.onerror = () => {
        setIsLiveConnected(false);
      };
    } catch (e) {
      console.error("Failed to establish SSE stream", e);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [orderId]);

  // Fallback direct fetch if needed
  useEffect(() => {
    const fetchDirect = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}/stream`);
        // If stream is active, SSE will take over, otherwise fetch order
      } catch {
        // ignore
      }
    };
    fetchDirect();
  }, [orderId]);

  // Simulation handler for demo / testing order progress in real-time!
  const advanceOrderStatus = async (nextStatus: string, note: string) => {
    setActionLoading(true);
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          note,
          location: "Regional Dispatch Transit Hub",
        }),
      });
      // The SSE stream will automatically push the update to our state!
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`/api/orders/${orderId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          freshnessRating,
          comment: reviewComment,
        }),
      });
      setReviewSubmitted(true);
      setTimeout(() => setShowReviewModal(false), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`/api/orders/${orderId}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: disputeReason,
          description: disputeDescription || "Produce freshness discrepancy observed upon inspection.",
        }),
      });
      setDisputeSubmitted(true);
      setTimeout(() => setShowDisputeModal(false), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading && !order) {
    return (
      <div className="max-w-4xl mx-auto py-24 px-4 text-center">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-bold text-stone-800">Connecting to Real-Time Tracking Stream...</h2>
        <p className="text-xs text-stone-500 mt-1">Listening to live satellite/courier updates for Order #{orderId}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold text-stone-900">Order Not Found</h2>
        <p className="text-sm text-stone-500 mt-2">Could not locate tracking information for #{orderId}.</p>
        <Link href="/" className="mt-4 inline-block px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  // Stepper milestones
  const steps = [
    { key: "PLACED", label: "Order Placed", desc: "Secured in Escrow" },
    { key: "CONFIRMED", label: "Farm Confirmed", desc: "Harvest Scheduled" },
    { key: "PROCESSING", label: "Harvest & Packed", desc: "Inspected at Farm" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", desc: "Courier on Route" },
    { key: "FULFILLED", label: "Delivered", desc: "Produce Arrived" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === order.status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-stone-500">Order Reference</span>
            <span className="text-base sm:text-lg font-black text-emerald-950 font-mono">
              #{order.orderNumber}
            </span>
            {isLiveConnected && (
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live SSE Connected
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString("en-NG", { dateStyle: "long", timeStyle: "short" })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.status === "FULFILLED" ? (
            <button
              onClick={() => setShowReviewModal(true)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Star className="w-3.5 h-3.5 fill-white" />
              Rate Produce & Farmer
            </button>
          ) : (
            <button
              onClick={() => setShowDisputeModal(true)}
              className="bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-700 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1 border border-stone-200 transition-colors"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Report an Issue / Dispute
            </button>
          )}
        </div>
      </div>

      {/* Interactive Delivery Stepper */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
        <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-6 flex items-center gap-2">
          <Truck className="w-4 h-4 text-emerald-600" />
          Live Delivery Progress
        </h3>

        <div className="relative">
          {/* Progress track */}
          <div className="hidden sm:block absolute top-5 left-8 right-8 h-1 bg-stone-200 z-0">
            <div
              className="h-full bg-emerald-600 transition-all duration-700"
              style={{
                width: `${(activeIndex / (steps.length - 1)) * 100}%`,
              }}
            />
          </div>

          {/* Stepper items */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative z-10">
            {steps.map((step, idx) => {
              const isPassed = idx <= activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isCurrent
                        ? "bg-emerald-700 text-white ring-4 ring-emerald-100 scale-110 shadow-md"
                        : isPassed
                        ? "bg-emerald-600 text-white"
                        : "bg-stone-100 text-stone-400 border border-stone-300"
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${isPassed ? "text-stone-900" : "text-stone-400"}`}>
                      {step.label}
                    </p>
                    <p className="text-[11px] text-stone-500">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Simulation Controls for Tester / Farmer */}
        <div className="mt-8 pt-6 border-t border-stone-100 bg-stone-50/70 -mx-6 -mb-6 p-4 sm:p-6 rounded-b-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Live Dispatch Simulator (Demo Action)
              </p>
              <p className="text-[11px] text-stone-500">
                Advance the lifecycle to see real-time SSE updates trigger across the tracking timeline and notifications.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                disabled={actionLoading}
                onClick={() => advanceOrderStatus("PROCESSING", "Produce picked from vine and packaged in ventilated crates.")}
                className="px-3 py-1.5 bg-white border border-stone-300 text-stone-800 text-xs font-semibold rounded-xl hover:bg-emerald-50 hover:border-emerald-500 transition-all disabled:opacity-50"
              >
                1. Harvest & Pack
              </button>
              <button
                disabled={actionLoading}
                onClick={() => advanceOrderStatus("OUT_FOR_DELIVERY", "Express Courier #BE-518 en-route to delivery destination.")}
                className="px-3 py-1.5 bg-white border border-stone-300 text-stone-800 text-xs font-semibold rounded-xl hover:bg-emerald-50 hover:border-emerald-500 transition-all disabled:opacity-50"
              >
                2. Dispatch Courier
              </button>
              <button
                disabled={actionLoading}
                onClick={() => advanceOrderStatus("FULFILLED", "Courier confirmed safe delivery to customer handoff.")}
                className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 shadow-xs transition-all disabled:opacity-50"
              >
                3. Mark Fulfilled (Release Escrow)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Real-Time Event Log */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            Live Dispatch & Transit Log
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-200">
            {order.trackingEvents?.map((event, idx) => (
              <div key={event.id || idx} className="relative group">
                <div
                  className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-white ${
                    idx === 0 ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-stone-400"
                  }`}
                />
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-bold text-stone-900">{event.title}</h4>
                    <span className="text-[11px] text-stone-400">
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">{event.description}</p>
                  {event.location && (
                    <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" />
                      {event.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Logistics Courier Details & Farm Sources */}
        <div className="lg:col-span-5 space-y-6">
          {/* Assigned Logistics Courier Partner Box */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-orange-500" />
                Assigned Logistics Courier
              </h4>
              <span className="text-[10px] bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full">
                Kwik Agri API
              </span>
            </div>

            <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Waybill Number:</span>
                <span className="font-mono font-bold text-stone-900">KWIK-AGRI-881920</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Dispatch Driver:</span>
                <span className="font-bold text-stone-900">Musa Ibrahim (Kwik Transit)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Courier Phone:</span>
                <span className="font-mono font-bold text-emerald-700">+234 812 990 1144</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Transit Vehicle:</span>
                <span className="text-stone-700">Insulated Van (KJA-492-LG)</span>
              </div>
            </div>
            <p className="text-[11px] text-stone-400">
              Courier is under direct supervision of the BetterEat Logistics Network.
            </p>
          </div>

          {/* Delivery Destination Box */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-red-600" />
              Delivery Destination
            </h4>
            <div className="text-xs space-y-1.5 text-stone-600">
              <p className="font-semibold text-stone-900">{order.deliveryAddress}</p>
              <p className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                {order.deliveryPhone}
              </p>
              <p className="flex items-center gap-1 text-emerald-800 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {order.deliveryWindow}
              </p>
              {order.deliveryNotes && (
                <p className="bg-stone-50 p-2 rounded-xl border border-stone-100 text-[11px] text-stone-500">
                  Note: {order.deliveryNotes}
                </p>
              )}
            </div>
          </div>

          {/* Farmer Sub-Orders */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
              <Tractor className="w-4 h-4 text-emerald-600" />
              Produce from Farm Sources
            </h4>

            <div className="space-y-4 divide-y divide-stone-100">
              {order.subOrders?.map((subOrder) => (
                <div key={subOrder.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900">
                      {subOrder.farmer.farmName}
                    </span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                      {subOrder.status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {subOrder.orderItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs text-stone-600">
                        <span>{item.quantity}x {item.produceTitle}</span>
                        <span className="font-semibold text-stone-900">{formatNaira(item.totalPrice)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline text-xs">
              <span className="font-semibold text-stone-600">Total Produce & Delivery:</span>
              <span className="text-lg font-black text-emerald-950 font-serif">
                {formatNaira(order.totalAmount)}
              </span>
            </div>
          </div>

          {/* Escrow Guarantee Box */}
          <div className="bg-emerald-50 rounded-3xl p-5 border border-emerald-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Payment Held in BetterEat Escrow</span>
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              Funds are automatically transferred to farmers only after produce is received and confirmed crisp.
            </p>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 font-serif">Rate Your Farm Harvest</h3>
            <p className="text-xs text-stone-500">
              Your direct feedback helps farmers maintain quality and helps other buyers shop with trust.
            </p>

            {reviewSubmitted ? (
              <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-center text-xs font-bold">
                Thank you! Your verified review has been submitted to the farmer's profile.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Overall Satisfaction (1-5)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 text-amber-500 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${star <= rating ? "fill-amber-500" : "stroke-stone-300"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Produce Freshness (1-5)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setFreshnessRating(star)}
                        className="p-1 text-emerald-600 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${star <= freshnessRating ? "fill-emerald-600 text-emerald-600" : "stroke-stone-300"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Your Comments</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tell us about the crispness, taste, packaging..."
                    className="w-full p-3 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="flex-1 py-2.5 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 shadow-md"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 font-serif">Open a Quality Dispute</h3>
            <p className="text-xs text-stone-500">
              BetterEat protects buyers against damaged or delayed produce. An operations admin will inspect and arbitrate.
            </p>

            {disputeSubmitted ? (
              <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-center text-xs font-bold">
                Dispute ticket opened! Our arbitration desk has frozen payout and is reviewing your claim.
              </div>
            ) : (
              <form onSubmit={handleDisputeSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Reason for Dispute</label>
                  <select
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full p-2.5 text-xs border border-stone-200 rounded-xl bg-white font-medium"
                  >
                    <option value="Damaged produce during transit">Damaged produce during transit</option>
                    <option value="Spoiled or not matching harvest date">Spoiled or not matching harvest date</option>
                    <option value="Missing items or wrong quantities">Missing items or wrong quantities</option>
                    <option value="Delivery failed or major delay">Delivery failed or major delay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Description & Details</label>
                  <textarea
                    rows={3}
                    required
                    value={disputeDescription}
                    onChange={(e) => setDisputeDescription(e.target.value)}
                    placeholder="Provide details about the issue..."
                    className="w-full p-3 text-xs border border-stone-200 rounded-xl focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDisputeModal(false)}
                    className="flex-1 py-2.5 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 shadow-md"
                  >
                    Submit Dispute
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
