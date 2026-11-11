import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { OrderStatus, EscrowStatus } from "@prisma/client";
import { NotificationService } from "@/lib/notifications/service";
import { PaymentService } from "@/lib/payment/service";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, note, location, subOrderId } = body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        customer: true,
        subOrders: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Determine event title based on status
    let title = `Order Status: ${status}`;
    switch (status) {
      case OrderStatus.CONFIRMED:
        title = "Order Confirmed by Farmer";
        break;
      case OrderStatus.PROCESSING:
        title = "Harvesting & Quality Packing In Progress";
        break;
      case OrderStatus.OUT_FOR_DELIVERY:
        title = "Out for Delivery — Express Courier Dispatched";
        break;
      case OrderStatus.READY_FOR_PICKUP:
        title = "Produce Ready at Farm Hub for Pickup";
        break;
      case OrderStatus.FULFILLED:
        title = "Delivered & Fulfilled Successfully";
        break;
      case OrderStatus.CANCELLED:
        title = "Order Cancelled";
        break;
      case OrderStatus.DISPUTED:
        title = "Dispute Opened Under Review";
        break;
    }

    // Update order status
    await prisma.order.update({
      where: { id: order.id },
      data: { status: status as OrderStatus },
    });

    // If subOrderId specified or all suborders, update subOrders
    if (subOrderId) {
      await prisma.subOrder.update({
        where: { id: subOrderId },
        data: { status: status as OrderStatus },
      });
    } else {
      await prisma.subOrder.updateMany({
        where: { orderId: order.id },
        data: { status: status as OrderStatus },
      });
    }

    // Add tracking event
    const trackingEvent = await prisma.trackingEvent.create({
      data: {
        orderId: order.id,
        subOrderId: subOrderId || null,
        status: status as OrderStatus,
        title,
        description: note || `Order transitioned to ${status}.`,
        location: location || "BetterEat Logistics Network",
      },
    });

    // If fulfilled, release farmer escrow payouts!
    if (status === OrderStatus.FULFILLED) {
      for (const subOrder of order.subOrders) {
        if (subOrder.farmerPayoutStatus === EscrowStatus.HELD_IN_ESCROW) {
          await PaymentService.releaseEscrowPayout(subOrder.id);
        }
      }
    }

    // Dispatch SMS/Email notification
    await NotificationService.notifyOrderMilestone({
      recipientEmail: order.customer.email,
      recipientPhone: order.deliveryPhone || order.customer.phone,
      recipientName: order.customer.fullName,
      orderNumber: order.orderNumber,
      type: status === OrderStatus.OUT_FOR_DELIVERY ? "OUT_FOR_DELIVERY" : status === OrderStatus.FULFILLED ? "FULFILLED" : "ORDER_CONFIRMED",
      details: note,
    });

    return NextResponse.json({
      success: true,
      status,
      trackingEvent,
    });
  } catch (err: unknown) {
    console.error("Status update error:", err);
    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
  }
}
