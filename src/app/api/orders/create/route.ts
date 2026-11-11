import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PaymentMethod, DeliveryMethod, OrderStatus, PaymentStatus, EscrowStatus } from "@prisma/client";
import { PaymentService } from "@/lib/payment/service";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();
    const {
      items,
      deliveryAddress,
      deliveryPhone,
      deliveryNotes,
      deliveryWindow,
      paymentMethod = "CARD",
      deliveryMethod = "COURIER",
      customerEmail,
      customerName,
    } = body;

    if (!items || !items.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!deliveryAddress || !deliveryPhone) {
      return NextResponse.json({ error: "Delivery address and phone number are required" }, { status: 400 });
    }

    // Determine user ID: authenticated user or guest registered record
    let userId = session?.userId;
    if (!userId) {
      // Find or create customer
      const guestEmail = (customerEmail || "guest@bettereat247.store").toLowerCase().trim();
      let user = await prisma.user.findUnique({ where: { email: guestEmail } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            email: guestEmail,
            passwordHash: "GUEST_CHECKOUT_PLACEHOLDER",
            fullName: customerName || "Marketplace Customer",
            phone: deliveryPhone,
            role: "CUSTOMER",
            isVerified: true,
            customerProfile: {
              create: {
                defaultDeliveryAddress: deliveryAddress,
                deliveryPhone,
              },
            },
          },
        });
      }
      userId = user.id;
    }

    // Group items by farmer
    const farmerGroups = items.reduce((acc: any, item: any) => {
      if (!acc[item.farmerId]) {
        acc[item.farmerId] = {
          farmerId: item.farmerId,
          items: [],
          subTotal: 0,
        };
      }
      acc[item.farmerId].items.push(item);
      acc[item.farmerId].subTotal += item.pricePerUnit * item.quantity;
      return acc;
    }, {});

    const groupsList = Object.values(farmerGroups) as Array<{
      farmerId: string;
      items: any[];
      subTotal: number;
    }>;

    const subtotal = items.reduce((acc: number, item: any) => acc + item.pricePerUnit * item.quantity, 0);
    const deliveryFee = 1500 + Math.max(0, (groupsList.length - 1) * 1000);
    const totalAmount = subtotal + deliveryFee;

    const orderNumber = `BET-2026-${Math.floor(10000 + Math.random() * 90000)}`;

    // Create Order with SubOrders and OrderItems in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId: userId!,
          totalAmount,
          deliveryFee,
          platformFee: 0,
          status: OrderStatus.PLACED,
          paymentStatus: PaymentStatus.PENDING,
          paymentMethod: paymentMethod as PaymentMethod,
          deliveryMethod: deliveryMethod as DeliveryMethod,
          deliveryAddress,
          deliveryPhone,
          deliveryNotes,
          deliveryWindow: deliveryWindow || "Same-Day Delivery (within 24 hrs of harvest)",
        },
      });

      // Create SubOrders per farmer
      for (const group of groupsList) {
        const subOrderDeliveryFee = deliveryFee / groupsList.length;
        const subOrder = await tx.subOrder.create({
          data: {
            orderId: newOrder.id,
            farmerId: group.farmerId,
            subTotal: group.subTotal,
            deliveryFee: subOrderDeliveryFee,
            status: OrderStatus.PLACED,
            farmerPayoutStatus: EscrowStatus.HELD_IN_ESCROW,
            payoutAmount: group.subTotal,
          },
        });

        // Create OrderItems & deduct stock
        for (const item of group.items) {
          await tx.orderItem.create({
            data: {
              orderId: newOrder.id,
              subOrderId: subOrder.id,
              listingId: item.id,
              produceTitle: item.title,
              quantity: item.quantity,
              unitPrice: item.pricePerUnit,
              totalPrice: item.pricePerUnit * item.quantity,
              unit: item.unit,
            },
          });

          // Deduct stock safely
          await tx.productListing.update({
            where: { id: item.id },
            data: {
              quantityAvailable: {
                decrement: item.quantity,
              },
            },
          });
        }
      }

      // Initial tracking event
      await tx.trackingEvent.create({
        data: {
          orderId: newOrder.id,
          status: OrderStatus.PLACED,
          title: "Order Placed & Fresh Harvest Requested",
          description: `Order #${orderNumber} registered across ${groupsList.length} local farm(s). Total produce amount: ₦${totalAmount.toLocaleString()}.`,
          location: "BetterEat Central Dispatch",
        },
      });

      return newOrder;
    });

    // Initialize Payment Transaction
    const paymentInit = await PaymentService.initializePayment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: totalAmount,
      email: customerEmail || "customer@bettereat247.store",
      phone: deliveryPhone,
      paymentMethod: paymentMethod as PaymentMethod,
    });

    // Automatically confirm payment for instant frictionless testing
    await PaymentService.confirmPayment(paymentInit.reference, paymentMethod.toLowerCase());

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      reference: paymentInit.reference,
    });
  } catch (err: unknown) {
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
