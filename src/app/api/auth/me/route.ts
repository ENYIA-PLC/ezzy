import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession, clearSessionCookie } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        farmerProfile: true,
      },
    });

    if (!user || user.status === "SUSPENDED") {
      await clearSessionCookie();
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        farmerProfile: user.farmerProfile
          ? {
              id: user.farmerProfile.id,
              farmName: user.farmerProfile.farmName,
              verificationStatus: user.farmerProfile.verificationStatus,
              verificationBadges: user.farmerProfile.verificationBadges,
              walletBalance: user.farmerProfile.walletBalance,
              ratingAvg: user.farmerProfile.ratingAvg,
            }
          : null,
      },
    });
  } catch (err: unknown) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null });
  }
}
