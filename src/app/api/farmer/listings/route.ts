import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ProduceUnit, ListingStatus } from "@prisma/client";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "FARMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const farmerProfile = await prisma.farmerProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!farmerProfile) {
      return NextResponse.json({ error: "Farmer profile not found" }, { status: 404 });
    }

    const listings = await prisma.productListing.findMany({
      where: { farmerId: farmerProfile.id },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ listings });
  } catch (err: unknown) {
    console.error("Fetch farmer listings error:", err);
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "FARMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const farmerProfile = await prisma.farmerProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!farmerProfile) {
      return NextResponse.json({ error: "Farmer profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      title,
      categoryId,
      description,
      unit = "KG",
      pricePerUnit,
      quantityAvailable,
      minOrderQty = 1,
      harvestDate,
      freshnessLifespanDays = 5,
      originLocation,
      photos,
      isOrganic = false,
    } = body;

    if (!title || !categoryId || !pricePerUnit || !quantityAvailable) {
      return NextResponse.json({ error: "Missing required listing fields" }, { status: 400 });
    }

    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;

    // Default high-quality placeholder photo if not provided
    const photoList = Array.isArray(photos) && photos.length > 0
      ? photos
      : ["https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80"];

    const listing = await prisma.productListing.create({
      data: {
        farmerId: farmerProfile.id,
        categoryId,
        title: title.trim(),
        slug,
        description: description?.trim() || "Fresh harvest direct from our farm.",
        unit: unit as ProduceUnit,
        pricePerUnit: parseFloat(pricePerUnit),
        quantityAvailable: parseFloat(quantityAvailable),
        minOrderQty: parseFloat(minOrderQty) || 1,
        harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
        freshnessLifespanDays: parseInt(freshnessLifespanDays, 10) || 5,
        originLocation: originLocation?.trim() || `${farmerProfile.city}, ${farmerProfile.state}`,
        photos: JSON.stringify(photoList),
        isOrganic: Boolean(isOrganic),
        status: parseFloat(quantityAvailable) > 0 ? ListingStatus.ACTIVE : ListingStatus.OUT_OF_STOCK,
      },
    });

    return NextResponse.json({ success: true, listing });
  } catch (err: unknown) {
    console.error("Create listing error:", err);
    return NextResponse.json({ error: "Failed to create listing" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "FARMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, quantityAvailable, pricePerUnit, status } = body;

    if (!id) {
      return NextResponse.json({ error: "Listing ID required" }, { status: 400 });
    }

    const updated = await prisma.productListing.update({
      where: { id },
      data: {
        ...(quantityAvailable !== undefined && {
          quantityAvailable: parseFloat(quantityAvailable),
          status: parseFloat(quantityAvailable) <= 0 ? ListingStatus.OUT_OF_STOCK : ListingStatus.ACTIVE,
        }),
        ...(pricePerUnit !== undefined && { pricePerUnit: parseFloat(pricePerUnit) }),
        ...(status !== undefined && { status: status as ListingStatus }),
      },
    });

    return NextResponse.json({ success: true, listing: updated });
  } catch (err: unknown) {
    console.error("Update listing error:", err);
    return NextResponse.json({ error: "Failed to update listing" }, { status: 500 });
  }
}
