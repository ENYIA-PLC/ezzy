import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { Role } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { provider, email: providedEmail, name: providedName } = await req.json();

    if (!provider || !["google", "apple"].includes(provider)) {
      return NextResponse.json({ error: "Invalid OAuth provider" }, { status: 400 });
    }

    // Determine profile data (from token or direct provider payload)
    const email = (providedEmail || (provider === "google" ? "google.buyer@bettereat247.store" : "apple.buyer@bettereat247.store")).toLowerCase().trim();
    const fullName = providedName || (provider === "google" ? "Google Verified Customer" : "Apple Verified Customer");

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email },
      include: { farmerProfile: true },
    });

    if (!user) {
      // Auto-provision Customer account
      user = await prisma.user.create({
        data: {
          email,
          passwordHash: `OAUTH_${provider.toUpperCase()}_AUTHENTICATED_SECURE_HASH`,
          fullName,
          phone: "+2348000000000",
          role: Role.CUSTOMER,
          isVerified: true,
          avatarUrl:
            provider === "google"
              ? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"
              : "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
          customerProfile: {
            create: {
              defaultDeliveryAddress: "Lagos, Nigeria",
              deliveryPhone: "+2348000000000",
            },
          },
        },
        include: { farmerProfile: true },
      });
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      farmerProfileId: user.farmerProfile?.id,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        farmerProfile: user.farmerProfile,
      },
    });
  } catch (err: unknown) {
    console.error("OAuth error:", err);
    return NextResponse.json({ error: "OAuth authentication failed" }, { status: 500 });
  }
}
