import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { hashPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import { Role, VerificationStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      email,
      password,
      fullName,
      phone,
      role = "CUSTOMER",
      // Farmer specific fields
      farmName,
      farmBio,
      farmAddress,
      state,
      city,
      // Customer specific fields
      defaultDeliveryAddress,
    } = body;

    if (!email || !password || !fullName || !phone) {
      return NextResponse.json({ error: "Missing required profile fields" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const assignedRole = role === "FARMER" ? Role.FARMER : Role.CUSTOMER;

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        phone: phone.trim(),
        role: assignedRole,
        isVerified: assignedRole === Role.CUSTOMER, // Customers verified immediately, farmers go through badge review
        ...(assignedRole === Role.FARMER && {
          farmerProfile: {
            create: {
              farmName: farmName?.trim() || `${fullName}'s Farm`,
              farmBio: farmBio?.trim() || "Fresh produce grower supplying direct to BetterEat24/7 buyers.",
              farmAddress: farmAddress?.trim() || "Local Agricultural Region",
              state: state?.trim() || "Lagos",
              city: city?.trim() || "Lagos",
              verificationStatus: VerificationStatus.PENDING,
              verificationBadges: "VERIFIED",
            },
          },
        }),
        ...(assignedRole === Role.CUSTOMER && {
          customerProfile: {
            create: {
              defaultDeliveryAddress: defaultDeliveryAddress || "",
              deliveryPhone: phone,
              state: state || "Lagos",
              city: city || "Lagos",
            },
          },
        }),
      },
      include: {
        farmerProfile: true,
      },
    });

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
    console.error("Register API error:", err);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
