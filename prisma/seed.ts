import { PrismaClient, Role, VerificationStatus, ProduceUnit, OrderStatus, PaymentStatus, PaymentMethod, DeliveryMethod, EscrowStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting BetterEat24/7 database seed...");

  // Clean existing data in reverse relation order
  await prisma.auditLog.deleteMany();
  await prisma.dispute.deleteMany();
  await prisma.review.deleteMany();
  await prisma.trackingEvent.deleteMany();
  await prisma.paymentTransaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.subOrder.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productListing.deleteMany();
  await prisma.productCategory.deleteMany();
  await prisma.farmerProfile.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.user.deleteMany();

  const defaultPasswordHash = await bcrypt.hash("Password@123", 10);
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);

  // 1. Categories
  const categories = await Promise.all([
    prisma.productCategory.create({
      data: {
        name: "Vegetables & Greens",
        slug: "vegetables-and-greens",
        description: "Fresh leafy greens, bell peppers, tomatoes, onions, and garden vegetables straight from harvest.",
        icon: "Carrot",
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Tubers & Roots",
        slug: "tubers-and-roots",
        description: "Premium farm yams, cassava, sweet potatoes, and organic root produce.",
        icon: "Wheat",
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Fresh Fruits",
        slug: "fresh-fruits",
        description: "Tree-ripened pineapples, sweet oranges, plantains, bananas, and watermelons.",
        icon: "Apple",
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Grains & Cereals",
        slug: "grains-and-cereals",
        description: "Locally grown stone-free rice, yellow maize, white beans, and sorghum.",
        icon: "Grain",
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Poultry & Fish",
        slug: "poultry-and-fish",
        description: "Farm-fresh crate eggs, organic free-range chicken, and fresh table catfish.",
        icon: "Egg",
      },
    }),
    prisma.productCategory.create({
      data: {
        name: "Oils & Seasonings",
        slug: "oils-and-seasonings",
        description: "Unadulterated red palm oil, pure cold-pressed groundnut oil, ginger, and garlic.",
        icon: "Droplets",
      },
    }),
  ]);

  const [vegCat, tuberCat, fruitCat, grainCat, poultryCat, oilCat] = categories;

  // 2. Admin
  const admin = await prisma.user.create({
    data: {
      email: "admin@bettereat247.store",
      passwordHash: adminPasswordHash,
      fullName: "BetterEat24/7 Operations Admin",
      phone: "+2348011112222",
      role: Role.ADMIN,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
  });

  // 3. Farmers
  const farmerChidubem = await prisma.user.create({
    data: {
      email: "chidubem.farms@bettereat247.store",
      passwordHash: defaultPasswordHash,
      fullName: "Chidubem Okafor",
      phone: "+2348035551234",
      role: Role.FARMER,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      farmerProfile: {
        create: {
          farmName: "Okafor Green Acre Farms",
          farmBio: "Pioneering sustainable organic greenhouse farming in Ogun state. We supply crisp bell peppers, vine-ripened tomatoes, and fresh leafy vegetables within 24 hours of harvest.",
          farmAddress: "KM 14 Abeokuta-Sagamu Expressway, Obafemi Owode LGA",
          state: "Ogun",
          city: "Abeokuta",
          verificationStatus: VerificationStatus.VERIFIED,
          verificationBadges: "ORGANIC,COOPERATIVE,CERTIFIED",
          ratingAvg: 4.95,
          totalRatings: 48,
          bankName: "Guaranty Trust Bank",
          bankAccountNumber: "0123456789",
          bankAccountName: "Okafor Green Acre Farms Ltd",
          walletBalance: 145000.0,
        },
      },
    },
    include: { farmerProfile: true },
  });

  const farmerFatima = await prisma.user.create({
    data: {
      email: "fatima.agro@bettereat247.store",
      passwordHash: defaultPasswordHash,
      fullName: "Hajiya Fatima Bello",
      phone: "+2348028889999",
      role: Role.FARMER,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      farmerProfile: {
        create: {
          farmName: "Bello Valley Harvest",
          farmBio: "Family-owned farm in Oyo agricultural belt. Cultivators of premium white yams, sweet potatoes, stone-free local rice, and tropical sweet pineapples.",
          farmAddress: "Plot 8 Ijaiye Agri-Zone, Akinyele LGA",
          state: "Oyo",
          city: "Ibadan",
          verificationStatus: VerificationStatus.VERIFIED,
          verificationBadges: "VERIFIED,COOPERATIVE",
          ratingAvg: 4.88,
          totalRatings: 34,
          bankName: "Zenith Bank",
          bankAccountNumber: "2198765432",
          bankAccountName: "Bello Valley Agro Enterprises",
          walletBalance: 98000.0,
        },
      },
    },
    include: { farmerProfile: true },
  });

  const farmerSegun = await prisma.user.create({
    data: {
      email: "segun.sunshine@bettereat247.store",
      passwordHash: defaultPasswordHash,
      fullName: "Segun Adeyemi",
      phone: "+2348147773322",
      role: Role.FARMER,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      farmerProfile: {
        create: {
          farmName: "Sunshine Agro Haven",
          farmBio: "Direct-from-farm poultry and plantain plantation in Epe. Cage-free organic eggs laid this week, live/dressed poultry, and naturally ripened plantains.",
          farmAddress: "Epe Agricultural Settlement, Epe",
          state: "Lagos",
          city: "Epe",
          verificationStatus: VerificationStatus.VERIFIED,
          verificationBadges: "ORGANIC,CERTIFIED",
          ratingAvg: 4.92,
          totalRatings: 61,
          bankName: "Access Bank",
          bankAccountNumber: "0099887766",
          bankAccountName: "Sunshine Agro Haven",
          walletBalance: 230000.0,
        },
      },
    },
    include: { farmerProfile: true },
  });

  // 4. Customers
  const customerAdaeze = await prisma.user.create({
    data: {
      email: "adaeze.customer@bettereat247.store",
      passwordHash: defaultPasswordHash,
      fullName: "Adaeze Nwosu",
      phone: "+2348094441122",
      role: Role.CUSTOMER,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      customerProfile: {
        create: {
          defaultDeliveryAddress: "12 Admiralty Way, Lekki Phase 1, Lagos",
          deliveryPhone: "+2348094441122",
          state: "Lagos",
          city: "Lekki",
          buyerRating: 5.0,
          totalOrdersCompleted: 4,
        },
      },
    },
  });

  const customerTunde = await prisma.user.create({
    data: {
      email: "tunde.customer@bettereat247.store",
      passwordHash: defaultPasswordHash,
      fullName: "Babatunde Alabi",
      phone: "+2348123334455",
      role: Role.CUSTOMER,
      isVerified: true,
      avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      customerProfile: {
        create: {
          defaultDeliveryAddress: "45 Isaac John Street, GRA Ikeja, Lagos",
          deliveryPhone: "+2348123334455",
          state: "Lagos",
          city: "Ikeja",
          buyerRating: 4.9,
          totalOrdersCompleted: 2,
        },
      },
    },
  });

  // 5. Product Listings
  const today = new Date();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

  const listings = await Promise.all([
    // Chidubem's listings
    prisma.productListing.create({
      data: {
        farmerId: farmerChidubem.farmerProfile!.id,
        categoryId: vegCat.id,
        title: "Fresh Greenhouse Roma Tomatoes (Big Basket)",
        slug: "fresh-greenhouse-roma-tomatoes",
        description: "Crisp, deeply red Roma tomatoes picked ripe from our greenhouse. No chemical sprays. Perfect for stews, sauces, and salads.",
        unit: ProduceUnit.BASKET,
        pricePerUnit: 14500.0,
        quantityAvailable: 35,
        minOrderQty: 1,
        harvestDate: yesterday,
        freshnessLifespanDays: 7,
        originLocation: "Abeokuta, Ogun State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80",
          "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: true,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerChidubem.farmerProfile!.id,
        categoryId: vegCat.id,
        title: "Organic Fresh Bell Peppers (Rodo & Tatashe Mix)",
        slug: "organic-fresh-bell-peppers-mix",
        description: "Vibrant Scotch bonnet peppers and juicy Tatashe harvested within 24 hours. Aromatic, fiery, and full of natural farm freshness.",
        unit: ProduceUnit.BAG,
        pricePerUnit: 12000.0,
        quantityAvailable: 20,
        minOrderQty: 1,
        harvestDate: today,
        freshnessLifespanDays: 6,
        originLocation: "Abeokuta, Ogun State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: true,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerChidubem.farmerProfile!.id,
        categoryId: vegCat.id,
        title: "Fresh Farm Ugu (Fluted Pumpkin) Leaves",
        slug: "fresh-farm-ugu-fluted-pumpkin-leaves",
        description: "Juicy, tender, dark green Ugu leaves tied in generous bundles. Cut this morning with dew still intact.",
        unit: ProduceUnit.BUNCH,
        pricePerUnit: 1500.0,
        quantityAvailable: 50,
        minOrderQty: 2,
        harvestDate: today,
        freshnessLifespanDays: 3,
        originLocation: "Abeokuta, Ogun State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: false,
      },
    }),

    // Fatima's listings
    prisma.productListing.create({
      data: {
        farmerId: farmerFatima.farmerProfile!.id,
        categoryId: tuberCat.id,
        title: "Abakaliki & Oyo Premium White Yams (5 Heavy Tubers)",
        slug: "oyo-premium-white-yams",
        description: "Dry, starchy, delicious farm-gate white yams. Guaranteed non-watery, sweet for boiling, frying, or pounding.",
        unit: ProduceUnit.PIECE,
        pricePerUnit: 22000.0,
        quantityAvailable: 40,
        minOrderQty: 1,
        harvestDate: twoDaysAgo,
        freshnessLifespanDays: 45,
        originLocation: "Ibadan, Oyo State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: true,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerFatima.farmerProfile!.id,
        categoryId: fruitCat.id,
        title: "Sugar Loaf Farm Sweet Pineapples (Bundle of 4)",
        slug: "sugar-loaf-farm-sweet-pineapples",
        description: "Naturally golden, extra sweet Sugar Loaf pineapples with tender edible core. Bursting with tropical nectar.",
        unit: ProduceUnit.BUNCH,
        pricePerUnit: 6000.0,
        quantityAvailable: 25,
        minOrderQty: 1,
        harvestDate: yesterday,
        freshnessLifespanDays: 10,
        originLocation: "Ibadan, Oyo State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: false,
        isFeatured: true,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerFatima.farmerProfile!.id,
        categoryId: grainCat.id,
        title: "Stone-Free Premium Ofada Rice (5kg Bag)",
        slug: "stone-free-premium-ofada-rice-5kg",
        description: "Aromatic indigenous short-grain brown Ofada rice, meticulously de-stoned, sorted, and hygienically packaged directly on the farm.",
        unit: ProduceUnit.BAG,
        pricePerUnit: 18500.0,
        quantityAvailable: 30,
        minOrderQty: 1,
        harvestDate: twoDaysAgo,
        freshnessLifespanDays: 180,
        originLocation: "Ibadan, Oyo State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: false,
      },
    }),

    // Segun's listings
    prisma.productListing.create({
      data: {
        farmerId: farmerSegun.farmerProfile!.id,
        categoryId: poultryCat.id,
        title: "Jumbo Farm Fresh Brown Eggs (Full Crate of 30)",
        slug: "jumbo-farm-fresh-brown-eggs-crate",
        description: "Clean, organic, grain-fed hen eggs collected this morning. Rich orange yolk, sturdy shells, maximum protein value.",
        unit: ProduceUnit.CRATE,
        pricePerUnit: 5200.0,
        quantityAvailable: 60,
        minOrderQty: 1,
        harvestDate: today,
        freshnessLifespanDays: 28,
        originLocation: "Epe, Lagos State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80",
          "https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: true,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerSegun.farmerProfile!.id,
        categoryId: fruitCat.id,
        title: "Giant Semi-Ripe Plantains (Heavy Bunch)",
        slug: "giant-semi-ripe-plantains-bunch",
        description: "Huge bunch of naturally grown plantains directly from our Epe grove. Perfect for frying dodo, roasting bole, or making plantain chips.",
        unit: ProduceUnit.BUNCH,
        pricePerUnit: 7500.0,
        quantityAvailable: 18,
        minOrderQty: 1,
        harvestDate: yesterday,
        freshnessLifespanDays: 8,
        originLocation: "Epe, Lagos State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: false,
      },
    }),
    prisma.productListing.create({
      data: {
        farmerId: farmerSegun.farmerProfile!.id,
        categoryId: oilCat.id,
        title: "Pure Unadulterated Nsukka Palm Oil (5 Litre Keg)",
        slug: "pure-unadulterated-nsukka-palm-oil-5l",
        description: "Zero colorants or additives. Rich deep red palm oil sourced straight from smallholder presses, sweet natural scent and taste.",
        unit: ProduceUnit.PIECE,
        pricePerUnit: 14000.0,
        quantityAvailable: 22,
        minOrderQty: 1,
        harvestDate: twoDaysAgo,
        freshnessLifespanDays: 365,
        originLocation: "Epe, Lagos State",
        photos: JSON.stringify([
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&auto=format&fit=crop&q=80",
        ]),
        isOrganic: true,
        isFeatured: true,
      },
    }),
  ]);

  const [tomatoesListing, peppersListing, , yamsListing, , , eggsListing] = listings;

  // 6. Sample Multi-Farmer Order with Live Real-time Tracking
  const sampleOrder = await prisma.order.create({
    data: {
      orderNumber: "BET-2026-88192",
      customerId: customerAdaeze.id,
      totalAmount: 44200.0,
      deliveryFee: 2500.0,
      platformFee: 0.0,
      status: OrderStatus.OUT_FOR_DELIVERY,
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: PaymentMethod.CARD,
      deliveryMethod: DeliveryMethod.COURIER,
      deliveryAddress: "12 Admiralty Way, Lekki Phase 1, Lagos",
      deliveryPhone: "+2348094441122",
      deliveryNotes: "Call upon arrival at the gate, ask for Flat 3B.",
      deliveryWindow: "Today, 1:00 PM - 4:00 PM",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      payment: {
        create: {
          reference: "BET_TXN_88192_PAYSTACK_OK",
          gateway: "PAYSTACK",
          amount: 44200.0,
          currency: "NGN",
          channel: "card",
          status: PaymentStatus.PAID,
          paidAt: new Date(Date.now() - 3.8 * 60 * 60 * 1000),
        },
      },
    },
  });

  const subOrder1 = await prisma.subOrder.create({
    data: {
      orderId: sampleOrder.id,
      farmerId: farmerChidubem.farmerProfile!.id,
      subTotal: 26500.0,
      deliveryFee: 1500.0,
      status: OrderStatus.OUT_FOR_DELIVERY,
      farmerPayoutStatus: EscrowStatus.HELD_IN_ESCROW,
      payoutAmount: 26500.0,
    },
  });

  await prisma.orderItem.createMany({
    data: [
      {
        orderId: sampleOrder.id,
        subOrderId: subOrder1.id,
        listingId: tomatoesListing.id,
        produceTitle: tomatoesListing.title,
        quantity: 1,
        unitPrice: 14500.0,
        totalPrice: 14500.0,
        unit: ProduceUnit.BASKET,
      },
      {
        orderId: sampleOrder.id,
        subOrderId: subOrder1.id,
        listingId: peppersListing.id,
        produceTitle: peppersListing.title,
        quantity: 1,
        unitPrice: 12000.0,
        totalPrice: 12000.0,
        unit: ProduceUnit.BAG,
      },
    ],
  });

  const subOrder2 = await prisma.subOrder.create({
    data: {
      orderId: sampleOrder.id,
      farmerId: farmerSegun.farmerProfile!.id,
      subTotal: 15200.0,
      deliveryFee: 1000.0,
      status: OrderStatus.OUT_FOR_DELIVERY,
      farmerPayoutStatus: EscrowStatus.HELD_IN_ESCROW,
      payoutAmount: 15200.0,
    },
  });

  await prisma.orderItem.create({
    data: {
      orderId: sampleOrder.id,
      subOrderId: subOrder2.id,
      listingId: eggsListing.id,
      produceTitle: eggsListing.title,
      quantity: 2,
      unitPrice: 5200.0,
      totalPrice: 10400.0,
      unit: ProduceUnit.CRATE,
    },
  });

  // Add Tracking Timeline Events for the sample order
  await prisma.trackingEvent.createMany({
    data: [
      {
        orderId: sampleOrder.id,
        status: OrderStatus.PLACED,
        title: "Order Placed & Payment Verified",
        description: "Customer placed order for fresh farm produce. Payment of ₦44,200 held in BetterEat24/7 Escrow.",
        location: "BetterEat247 Secure Gateway",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.CONFIRMED,
        title: "Order Confirmed by Farmers",
        description: "Okafor Farms & Sunshine Agro Haven acknowledged the produce harvest schedule.",
        location: "Abeokuta & Epe Farm Centers",
        timestamp: new Date(Date.now() - 3.2 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.PROCESSING,
        title: "Produce Inspected & Packed Fresh",
        description: "Tomatoes, peppers, and crate eggs packed in breathable, eco-friendly insulated crates.",
        location: "Direct Farm Packhouses",
        timestamp: new Date(Date.now() - 1.8 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.OUT_FOR_DELIVERY,
        title: "Out for Delivery — On the Way to Lekki",
        description: "BetterEat Express Courier #BE-518 has dispatched from the central aggregation hub. Expected delivery within 45 minutes.",
        location: "Lekki-Epe Expressway, Chevron Toll Gate",
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
      },
    ],
  });

  // 7. Add sample review
  await prisma.review.create({
    data: {
      orderId: sampleOrder.id,
      reviewerId: customerAdaeze.id,
      targetUserId: farmerChidubem.id,
      rating: 5,
      freshnessRating: 5,
      promptnessRating: 5,
      comment: "Incredible freshness! The tomatoes still smelled like the morning harvest vine. Fast delivery directly to Lekki.",
    },
  });

  console.log("✅ BetterEat24/7 database successfully seeded!");
  console.log(`- Created ${categories.length} Produce Categories`);
  console.log(`- Created 1 Admin (admin@bettereat247.store / Admin@12345)`);
  console.log(`- Created 3 Farmers (Chidubem, Fatima, Segun / Password@123)`);
  console.log(`- Created 2 Customers (Adaeze, Babatunde / Password@123)`);
  console.log(`- Created ${listings.length} Farm Produce Listings`);
  console.log(`- Created 1 Active Multi-Farmer Order (${sampleOrder.orderNumber}) with real-time tracking`);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
