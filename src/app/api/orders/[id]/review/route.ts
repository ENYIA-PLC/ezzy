import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    const body = await req.json();
    const { rating, freshnessRating, promptnessRating, comment, targetFarmerUserId } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        subOrders: {
          include: {
            farmer: {
              include: { user: true },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const reviewerId = session?.userId || order.customerId;
    const targetUserId = targetFarmerUserId || order.subOrders[0]?.farmer.userId;

    if (!targetUserId) {
      return NextResponse.json({ error: "No target farmer found for this order" }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        orderId: order.id,
        reviewerId,
        targetUserId,
        rating: Math.round(rating),
        freshnessRating: freshnessRating ? Math.round(freshnessRating) : null,
        promptnessRating: promptnessRating ? Math.round(promptnessRating) : null,
        comment: comment || "Great produce!",
      },
    });

    // Update farmer average rating
    const farmerProfile = await prisma.farmerProfile.findFirst({
      where: { userId: targetUserId },
    });

    if (farmerProfile) {
      const allFarmerReviews = await prisma.review.findMany({
        where: { targetUserId },
      });
      const avg =
        allFarmerReviews.reduce((sum, r) => sum + r.rating, 0) / (allFarmerReviews.length || 1);

      await prisma.farmerProfile.update({
        where: { id: farmerProfile.id },
        data: {
          ratingAvg: Math.round(avg * 100) / 100,
          totalRatings: allFarmerReviews.length,
        },
      });
    }

    return NextResponse.json({ success: true, review });
  } catch (err: unknown) {
    console.error("Review submission error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
