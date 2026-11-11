import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";
import { OrderStatus, DisputeStatus } from "@prisma/client";
import { NotificationService } from "@/lib/notifications/service";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    const body = await req.json();
    const { reason, description, evidencePhotos, refundAmountRequested } = body;

    if (!reason || !description) {
      return NextResponse.json({ error: "Reason and description are required" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        customer: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const raisedById = session?.userId || order.customerId;

    const dispute = await prisma.dispute.create({
      data: {
        orderId: order.id,
        raisedById,
        reason,
        description,
        evidencePhotos: evidencePhotos ? JSON.stringify(evidencePhotos) : null,
        refundAmount: refundAmountRequested || order.totalAmount,
        status: DisputeStatus.OPEN,
      },
    });

    // Update order status to DISPUTED
    await prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.DISPUTED },
    });

    // Add tracking event
    await prisma.trackingEvent.create({
      data: {
        orderId: order.id,
        status: OrderStatus.DISPUTED,
        title: "Dispute Opened — BetterEat Resolution Team Assigned",
        description: `Dispute reported: "${reason}". An operations admin has been assigned to mediate produce quality and refund resolution.`,
        location: "BetterEat Support Hub",
      },
    });

    // Send notification
    await NotificationService.notifyOrderMilestone({
      recipientEmail: order.customer.email,
      recipientPhone: order.deliveryPhone,
      recipientName: order.customer.fullName,
      orderNumber: order.orderNumber,
      type: "DISPUTE_RAISED",
    });

    return NextResponse.json({ success: true, dispute });
  } catch (err: unknown) {
    console.error("Dispute submission error:", err);
    return NextResponse.json({ error: "Failed to submit dispute" }, { status: 500 });
  }
}
