import prisma from "../db";
import { PaymentMethod, PaymentStatus, OrderStatus, EscrowStatus } from "@prisma/client";
import { NotificationService } from "../notifications/service";

export interface InitializePaymentParams {
  orderId: string;
  orderNumber: string;
  amount: number;
  email: string;
  phone: string;
  paymentMethod: PaymentMethod;
}

export interface PaymentInitializationResult {
  reference: string;
  authorizationUrl?: string;
  accessCode?: string;
  gateway: "PAYSTACK" | "FLUTTERWAVE" | "MOCK";
  status: "SUCCESS" | "PENDING";
}

export class PaymentService {
  /**
   * Generates a unique transaction reference for orders
   */
  static generateReference(orderNumber: string): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `BET_${orderNumber}_${timestamp}_${random}`;
  }

  /**
   * Initializes a payment (Card or Mobile Money)
   */
  static async initializePayment(params: InitializePaymentParams): Promise<PaymentInitializationResult> {
    const { orderId, orderNumber, amount, email, phone, paymentMethod } = params;
    const reference = this.generateReference(orderNumber);

    // Record pending transaction in database
    const channel =
      paymentMethod === PaymentMethod.OPAY
        ? "opay"
        : paymentMethod === PaymentMethod.MOBILE_MONEY
        ? "mobile_money"
        : "card";

    await prisma.paymentTransaction.create({
      data: {
        orderId,
        reference,
        gateway: paymentMethod === PaymentMethod.OPAY ? "OPAY" : "PAYSTACK",
        amount,
        currency: "NGN",
        channel,
        status: PaymentStatus.PENDING,
      },
    });

    return {
      reference,
      gateway: paymentMethod === PaymentMethod.OPAY ? "MOCK" : "PAYSTACK",
      status: "SUCCESS",
    };
  }

  /**
   * Fulfills an order payment upon successful checkout or webhook event
   */
  static async confirmPayment(reference: string, channel: string = "card"): Promise<boolean> {
    const transaction = await prisma.paymentTransaction.findUnique({
      where: { reference },
      include: {
        order: {
          include: {
            customer: true,
            subOrders: {
              include: {
                farmer: {
                  include: { user: true },
                },
              },
            },
          },
        },
      },
    });

    if (!transaction || transaction.status === PaymentStatus.PAID) {
      return !!transaction;
    }

    // 1. Mark transaction as PAID
    await prisma.paymentTransaction.update({
      where: { id: transaction.id },
      data: {
        status: PaymentStatus.PAID,
        paidAt: new Date(),
        channel,
      },
    });

    // 2. Mark master order as CONFIRMED / PAID
    await prisma.order.update({
      where: { id: transaction.orderId },
      data: {
        status: OrderStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      },
    });

    // 3. Mark all farmer sub-orders as CONFIRMED and hold payout in escrow
    await prisma.subOrder.updateMany({
      where: { orderId: transaction.orderId },
      data: {
        status: OrderStatus.CONFIRMED,
        farmerPayoutStatus: EscrowStatus.HELD_IN_ESCROW,
      },
    });

    // 4. Create initial Tracking Event
    await prisma.trackingEvent.create({
      data: {
        orderId: transaction.orderId,
        status: OrderStatus.CONFIRMED,
        title: "Payment Confirmed — Held in BetterEat Escrow",
        description: `₦${transaction.amount.toLocaleString()} secured. Farmers have been notified to prepare harvest.`,
        location: "BetterEat Escrow Vault",
      },
    });

    // 5. Send Notifications
    const order = transaction.order;
    if (order) {
      await NotificationService.notifyOrderMilestone({
        recipientEmail: order.customer.email,
        recipientPhone: order.customer.phone,
        recipientName: order.customer.fullName,
        orderNumber: order.orderNumber,
        type: "ORDER_CONFIRMED",
      });

      // Notify each farmer
      for (const subOrder of order.subOrders) {
        if (subOrder.farmer?.user) {
          await NotificationService.sendSMS(
            subOrder.farmer.user.phone,
            `BetterEat24/7 Farmer Alert: New paid order #${order.orderNumber} (₦${subOrder.payoutAmount.toLocaleString()}) assigned to ${subOrder.farmer.farmName}. Check your farmer dashboard!`
          );
        }
      }
    }

    return true;
  }

  /**
   * Release escrow payout to farmer upon successful fulfillment
   */
  static async releaseEscrowPayout(subOrderId: string): Promise<boolean> {
    const subOrder = await prisma.subOrder.findUnique({
      where: { id: subOrderId },
      include: { farmer: true },
    });

    if (!subOrder || subOrder.farmerPayoutStatus === EscrowStatus.RELEASED) {
      return false;
    }

    // Transfer amount to farmer wallet balance
    await prisma.$transaction([
      prisma.subOrder.update({
        where: { id: subOrderId },
        data: { farmerPayoutStatus: EscrowStatus.RELEASED },
      }),
      prisma.farmerProfile.update({
        where: { id: subOrder.farmerId },
        data: {
          walletBalance: { increment: subOrder.payoutAmount },
        },
      }),
    ]);

    return true;
  }
}
