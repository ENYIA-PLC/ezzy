import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";
import { DisputeStatus, OrderStatus, PaymentStatus, EscrowStatus } from "@prisma/client";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const disputes = await prisma.dispute.findMany({
      include: {
        order: {
          include: {
            customer: true,
            subOrders: {
              include: { farmer: true },
            },
          },
        },
        raisedBy: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ disputes });
  } catch (err: unknown) {
    console.error("Admin disputes fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch disputes" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { disputeId, action, adminNotes, refundAmount } = body;

    if (!disputeId || !action) {
      return NextResponse.json({ error: "Dispute ID and action are required" }, { status: 400 });
    }

    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: { order: true },
    });

    if (!dispute) {
      return NextResponse.json({ error: "Dispute not found" }, { status: 404 });
    }

    if (action === "REFUND") {
      // Approve refund
      await prisma.$transaction([
        prisma.dispute.update({
          where: { id: disputeId },
          data: {
            status: DisputeStatus.RESOLVED_REFUNDED,
            adminNotes,
            refundAmount: refundAmount || dispute.refundAmount,
          },
        }),
        prisma.order.update({
          where: { id: dispute.orderId },
          data: {
            status: OrderStatus.CANCELLED,
            paymentStatus: PaymentStatus.REFUNDED,
          },
        }),
        prisma.subOrder.updateMany({
          where: { orderId: dispute.orderId },
          data: {
            farmerPayoutStatus: EscrowStatus.REFUNDED,
          },
        }),
        prisma.trackingEvent.create({
          data: {
            orderId: dispute.orderId,
            status: OrderStatus.CANCELLED,
            title: "Dispute Resolved — Refund Processed",
            description: `BetterEat Admin approved refund of ₦${(refundAmount || dispute.refundAmount).toLocaleString()} back to customer. Note: ${adminNotes || "Quality dispute settled."}`,
            location: "BetterEat Escrow Clearinghouse",
          },
        }),
      ]);

      return NextResponse.json({ success: true, message: "Refund processed successfully" });
    } else {
      // Dismiss dispute & release escrow to farmer
      await prisma.$transaction([
        prisma.dispute.update({
          where: { id: disputeId },
          data: {
            status: DisputeStatus.RESOLVED_DISMISSED,
            adminNotes,
          },
        }),
        prisma.order.update({
          where: { id: dispute.orderId },
          data: {
            status: OrderStatus.FULFILLED,
          },
        }),
        prisma.trackingEvent.create({
          data: {
            orderId: dispute.orderId,
            status: OrderStatus.FULFILLED,
            title: "Dispute Investigated & Dismissed",
            description: `Admin reviewed evidence and concluded delivery fulfillment. Note: ${adminNotes || "Deliveries verified."}`,
            location: "BetterEat Arbitration Unit",
          },
        }),
      ]);

      return NextResponse.json({ success: true, message: "Dispute dismissed" });
    }
  } catch (err: unknown) {
    console.error("Dispute resolution error:", err);
    return NextResponse.json({ error: "Failed to resolve dispute" }, { status: 500 });
  }
}
