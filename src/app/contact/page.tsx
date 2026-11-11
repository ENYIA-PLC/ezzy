"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Produce Freshness & Orders");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-red-50 text-red-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-red-200">
          Customer & Farmer Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif">
          Contact BetterEat Operations
        </h1>
        <p className="text-sm text-stone-600">
          Have an order inquiry, logistics question, or interested in becoming a registered partner farmer? Our central desk is here 24/7.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Information Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-bold text-stone-900 text-base font-serif">Central Operations Desk</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-stone-900">24/7 Support Hotline</p>
                  <p className="text-stone-600 font-mono">+234 (0) 800-BETTEREAT (238-837)</p>
                  <p className="text-stone-400 text-[11px] mt-0.5">Toll-free across all Nigerian networks</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-stone-900">Email Operations</p>
                  <p className="text-stone-600 font-mono">support@bettereat247.store</p>
                  <p className="text-stone-400 text-[11px] mt-0.5">Response time within 15 minutes</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-stone-900">Central Aggregation Hub</p>
                  <p className="text-stone-600">Plot 18 Agricultural Corridor, Epe / Lekki Hub, Lagos</p>
                  <p className="text-stone-400 text-[11px] mt-0.5">Cold storage, sorting, and dispatch center</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-stone-900">Operational Hours</p>
                  <p className="text-stone-600">Harvest Dispatches: 24 Hours / 7 Days</p>
                  <p className="text-stone-400 text-[11px] mt-0.5">Real-time tracking active non-stop</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-emerald-800 to-green-700 text-white rounded-3xl p-6 shadow-md space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Direct Customer Protection</span>
            </div>
            <p className="text-xs text-emerald-100 leading-relaxed">
              All transactions, courier assignments, and quality guarantees are supervised directly by BetterEat24/7. Your funds remain in secure escrow until you approve delivery condition.
            </p>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-md">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-stone-900 font-serif">Message Dispatched</h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Thank you for contacting us. A BetterEat support representative has received your ticket and will respond immediately.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-base font-bold text-stone-900 font-serif mb-2">Send us a Message</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Adaeze Nwosu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Department / Inquiry Type</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-medium bg-white focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                >
                  <option value="Produce Freshness & Orders">Produce Freshness & Order Status</option>
                  <option value="Payment & Escrow Inquiry">Payment & Escrow Protection</option>
                  <option value="Farmer Registration">Farmer / Cooperative Seller Onboarding</option>
                  <option value="Logistics & Delivery Partnership">Logistics & Courier Delivery Partnership</option>
                  <option value="Quality Dispute / Refund">Quality Dispute & Refund Arbitration</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist you today? If regarding an order, please include your order number..."
                  className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-md shadow-red-600/20 transition-all hover:scale-101 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit to Operations Desk</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
