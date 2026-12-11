import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ABASAKESE FOOD STORE database with official TIPA, Shine & Rain catalog...");

  // 1. Seed default Admin
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@abasakese.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME || "Abasakese Store Admin";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  // 2. Seed StoreSettings (singleton row id = 1)
  const envWhatsapp = (process.env.STORE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {
      ...(envWhatsapp ? { whatsappNumber: envWhatsapp } : {}),
    },
    create: {
      id: 1,
      storeName: "ABASAKESE FOOD STORE",
      tagline: "Quality Food Products, Delivered to Your Doorstep.",
      whatsappNumber: envWhatsapp,
      phoneNumber: "+233 50 142 3292",
      email: "orders@abasakesefoodstore.com",
      address: "Accra, Ghana (Update in Admin Settings)",
      deliveryInfo:
        "Fast doorstep delivery across Accra and surrounding areas. Store pickup is completely free.",
      deliveryFee: 25.0,
      freeDeliveryThreshold: null,
      openingHours: "Monday - Saturday: 7:30 AM - 7:30 PM | Sunday: 1:00 PM - 6:00 PM",
    },
  });

  // 3. Seed Categories using real product images
  const categoryData = [
    {
      name: "Cooking Oils",
      slug: "cooking-oils",
      description: "TIPA Export Quality pure vegetable cooking oils in family and everyday sizes.",
      imageUrl: "/images/new 5l.jpg",
      displayOrder: 1,
    },
    {
      name: "Rice and Grains",
      slug: "rice-and-grains",
      description: "Fragrant TIPA Perfumed Jasmine Rice in 800g, 25kg, and 45kg bags.",
      imageUrl: "/images/rice 25.jpg",
      displayOrder: 2,
    },
    {
      name: "Tomato Mix & Paste",
      slug: "tomato-mix-and-paste",
      description: "Rich TIPA, Shine, and Rain enriched tomato mixes in sachets, pouches, tins, and buckets.",
      imageUrl: "/images/all Shine .jpeg",
      displayOrder: 3,
    },
    {
      name: "Canned Foods",
      slug: "canned-foods",
      description: "TIPA Mackerel in tomato sauce, Sardines in vegetable oil, and Baked Beans.",
      imageUrl: "/images/TIPA Mackerel in Tomato Sauce.png",
      displayOrder: 4,
    },
    {
      name: "Beverages",
      slug: "beverages",
      description: "Creamy TIPA Kreemy Evaporated Milk cans for tea, breakfast, and desserts.",
      imageUrl: "/images/TIPA Kreemy 390ml Milk Can.png",
      displayOrder: 5,
    },
    {
      name: "Other Groceries",
      slug: "other-groceries",
      description: "TIPA Spaghetti pasta and everyday Ghanaian pantry staples.",
      imageUrl: "/images/Spagetetii.png",
      displayOrder: 6,
    },
  ];

  const categoriesBySlug: Record<string, number> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        displayOrder: cat.displayOrder,
      },
      create: cat,
    });
    categoriesBySlug[cat.slug] = created.id;
  }

  // 4. Seed Real Products using every image in public/images/
  const products = [
    // --- COOKING OILS ---
    {
      name: "TIPA Vegetable Cooking Oil (5 Litres)",
      slug: "tipa-vegetable-cooking-oil-5l",
      shortDescription: "Export quality pure vegetable cooking oil in a convenient 5L family bottle.",
      description:
        "TIPA Export Quality Vegetable Cooking Oil is light, cholesterol-free, and ideal for frying, jollof rice, Ghanaian stews, and everyday family cooking. Sealed 5-litre jerrycan.",
      price: 185.0,
      compareAtPrice: 205.0,
      unit: "5 Litres",
      imageUrl: "/images/new 5l.jpg",
      stock: 40,
      lowStockThreshold: 6,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: true,
      categorySlug: "cooking-oils",
    },
    {
      name: "TIPA Vegetable Cooking Oil (1.5 Litres)",
      slug: "tipa-vegetable-cooking-oil-1-5l",
      shortDescription: "Handy 1.5L bottle of pure TIPA vegetable cooking oil for daily kitchen use.",
      description:
        "Pure, golden TIPA Export Quality vegetable oil in an easy-pour 1.5-litre bottle. Great for everyday frying, sautéing, and baking.",
      price: 62.0,
      compareAtPrice: null,
      unit: "1.5 Litres",
      imageUrl: "/images/oil 1.5.jpg",
      stock: 55,
      lowStockThreshold: 8,
      isFeatured: true,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "cooking-oils",
    },

    // --- RICE AND GRAINS ---
    {
      name: "TIPA Perfumed Jasmine Rice (25kg)",
      slug: "tipa-perfumed-jasmine-rice-25kg",
      shortDescription: "Fragrant long-grain TIPA Perfumed Jasmine Rice in a 25kg family sack.",
      description:
        "Export quality long-grain perfumed jasmine rice that cooks fluffy, aromatic, and non-sticky. Ideal for Ghanaian jollof, fried rice, waakye, and family meals.",
      price: 680.0,
      compareAtPrice: 720.0,
      unit: "25kg Bag",
      imageUrl: "/images/rice 25.jpg",
      stock: 30,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: true,
      categorySlug: "rice-and-grains",
    },
    {
      name: "TIPA Perfumed Jasmine Rice (45kg)",
      slug: "tipa-perfumed-jasmine-rice-45kg",
      shortDescription: "Bulk 45kg sack of TIPA Export Quality Perfumed Jasmine Rice for homes & caterers.",
      description:
        "Wholesale value 45kg sack of fragrant TIPA Perfumed Jasmine Rice. Perfect for large households, restaurants, events, and bulk pantry stocking.",
      price: 1180.0,
      compareAtPrice: 1250.0,
      unit: "45kg Bag",
      imageUrl: "/images/rice 45.jpg",
      stock: 18,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isSpecialOffer: true,
      categorySlug: "rice-and-grains",
    },
    {
      name: "TIPA Perfumed Jasmine Rice (800g)",
      slug: "tipa-perfumed-jasmine-rice-800g",
      shortDescription: "Convenient 800g pack of aromatic TIPA Perfumed Jasmine Rice.",
      description:
        "Easy-to-carry 800g pouch of TIPA long-grain perfumed jasmine rice. Clean, stone-free, and quick cooking for everyday meals.",
      price: 26.0,
      compareAtPrice: null,
      unit: "800g Pack",
      imageUrl: "/images/rice800gr.jpg",
      stock: 65,
      lowStockThreshold: 10,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "rice-and-grains",
    },

    // --- CANNED FOODS ---
    {
      name: "TIPA Mackerel in Tomato Sauce (425g)",
      slug: "tipa-mackerel-in-tomato-sauce-425g",
      shortDescription: "Tender mackerel fillets packed in rich, savoury TIPA tomato sauce.",
      description:
        "Export quality TIPA Mackerel in Tomato Sauce (425g). Protein-rich and flavourful—delicious with boiled yam, rice, banku, kenkey, or stewed dishes.",
      price: 34.0,
      compareAtPrice: 38.0,
      unit: "425g Tin",
      imageUrl: "/images/TIPA Mackerel in Tomato Sauce.png",
      stock: 72,
      lowStockThreshold: 10,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: true,
      categorySlug: "canned-foods",
    },
    {
      name: "TIPA Mackerel in Tomato Sauce (155g)",
      slug: "tipa-mackerel-in-tomato-sauce-155g",
      shortDescription: "Single-serve 155g tin of TIPA Mackerel in seasoned tomato sauce.",
      description:
        "Convenient 155g tin of tender TIPA mackerel in rich tomato sauce—perfect for quick meals, noodles, and sandwiches.",
      price: 16.0,
      compareAtPrice: null,
      unit: "155g Tin",
      imageUrl: "/images/TIPA 155g Mackerel in Tomato Sauce.png",
      stock: 80,
      lowStockThreshold: 10,
      isFeatured: false,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "canned-foods",
    },
    {
      name: "TIPA Green Label Mackerel in Tomato Sauce",
      slug: "tipa-green-mackerel-in-tomato-sauce",
      shortDescription: "Classic green-tin TIPA Maquereau in rich, tangy tomato sauce.",
      description:
        "TIPA Maquereau à la Sauce Tomate—firm, juicy mackerel chunks steeped in savoury tomato sauce for traditional Ghanaian cooking.",
      price: 32.0,
      compareAtPrice: null,
      unit: "425g Tin",
      imageUrl: "/images/Vibrant Green Mackerel Tin Packshot.png",
      stock: 48,
      lowStockThreshold: 8,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "canned-foods",
    },
    {
      name: "TIPA Sardines in Vegetable Oil (Red Tin)",
      slug: "tipa-sardines-in-vegetable-oil-red",
      shortDescription: "Classic TIPA Sardines in pure vegetable oil with easy pull-tab lid.",
      description:
        "Tender, savoury TIPA Sardines packed in quality vegetable oil. Ideal with gari soakings, bread, boiled yam, and salads.",
      price: 18.0,
      compareAtPrice: null,
      unit: "125g Tin",
      imageUrl: "/images/sardines.png",
      stock: 90,
      lowStockThreshold: 12,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "canned-foods",
    },
    {
      name: "TIPA Sardines in Vegetable Oil (Yellow Tin)",
      slug: "tipa-sardines-in-vegetable-oil-yellow",
      shortDescription: "Golden yellow-tin TIPA Sardines in smooth vegetable oil.",
      description:
        "Rich, flavourful TIPA Sardines in vegetable oil with easy-open pull ring. A Ghanaian breakfast and pantry favourite.",
      price: 18.0,
      compareAtPrice: null,
      unit: "125g Tin",
      imageUrl: "/images/yellow Sardine .png",
      stock: 85,
      lowStockThreshold: 12,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "canned-foods",
    },
    {
      name: "TIPA Baked Beans in Tomato Sauce",
      slug: "tipa-baked-beans-in-tomato-sauce",
      shortDescription: "Wholesome TIPA Baked Beans simmered in rich, mildly sweet tomato sauce.",
      description:
        "Nutritious, ready-to-eat TIPA Baked Beans in Tomato Sauce. Delicious for English/Ghanaian breakfasts, toast, fried plantain, and stews.",
      price: 22.0,
      compareAtPrice: null,
      unit: "400g Tin",
      imageUrl: "/images/beans.png",
      stock: 54,
      lowStockThreshold: 8,
      isFeatured: true,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "canned-foods",
    },

    // --- TOMATO MIX & PASTE ---
    {
      name: "TIPA Tomato Mix (2.2kg Family Tin)",
      slug: "tipa-tomato-mix-2-2kg-tin",
      shortDescription: "Large 2.2kg catering & family tin of thick TIPA Tomato Mix.",
      description:
        "Rich, deep-red TIPA Export Quality Tomato Mix in an economical 2.2kg tin. Ideal for caterers, restaurants, and large family jollof and stews.",
      price: 95.0,
      compareAtPrice: 108.0,
      unit: "2.2kg Tin",
      imageUrl: "/images/tipa 2.2kg.png",
      stock: 28,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: true,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix (1.1kg Pouch)",
      slug: "tipa-tomato-mix-1-1kg-pouch",
      shortDescription: "Convenient 1.1kg stand-up pouch of rich TIPA Tomato Mix.",
      description:
        "Thick, vibrant TIPA Tomato Mix in a 1.1kg resealable pouch. Delivers authentic rich red colour and savoury taste to every stew.",
      price: 48.0,
      compareAtPrice: null,
      unit: "1.1kg Pouch",
      imageUrl: "/images/Tipa 1.1kg.jpg",
      stock: 44,
      lowStockThreshold: 8,
      isFeatured: false,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix (1.1kg Bucket)",
      slug: "tipa-tomato-mix-1-1kg-bucket",
      shortDescription: "Reusable 1.1kg bucket packed with thick TIPA Tomato Mix.",
      description:
        "Convenient 1.1kg lidded kitchen bucket of TIPA Tomato Mix—easy to scoop, store in the fridge, and use for multiple family meals.",
      price: 52.0,
      compareAtPrice: null,
      unit: "1.1kg Bucket",
      imageUrl: "/images/1.1kg bucket.jpg",
      stock: 32,
      lowStockThreshold: 6,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix (400g Pouch)",
      slug: "tipa-tomato-mix-400g-pouch",
      shortDescription: "Everyday 400g pouch of TIPA Tomato Mix for rich jollof and stews.",
      description:
        "Smooth, concentrated 400g TIPA Tomato Mix pouch—just the right size for family weekend jollof or tomato stew.",
      price: 22.0,
      compareAtPrice: null,
      unit: "400g Pouch",
      imageUrl: "/images/Tipa 400.jpg",
      stock: 70,
      lowStockThreshold: 10,
      isFeatured: false,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix (210g Pouch)",
      slug: "tipa-tomato-mix-210g-pouch",
      shortDescription: "Handy 210g pouch of TIPA Tomato Mix for quick home cooking.",
      description:
        "Rich TIPA Tomato Mix in a 210g pouch—ideal for everyday weekday stews, gravies, and pasta sauces.",
      price: 13.0,
      compareAtPrice: null,
      unit: "210g Pouch",
      imageUrl: "/images/Tipa 210.jpg",
      stock: 85,
      lowStockThreshold: 12,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix 70g Sachets Bucket",
      slug: "tipa-tomato-mix-70g-bucket",
      shortDescription: "Value bucket filled with 70g TIPA Tomato Mix sachets.",
      description:
        "Stock up and save with a full bucket of 70g TIPA Tomato Mix sachets—great for homes, shops, and food vendors.",
      price: 145.0,
      compareAtPrice: 160.0,
      unit: "70g Bucket Pack",
      imageUrl: "/images/Tipa 70gs buckets.jpg",
      stock: 20,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: true,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Tomato Mix Sachet (56g)",
      slug: "tipa-tomato-mix-sachet-56g",
      shortDescription: "Single-meal 56g sachet of TIPA Export Quality Tomato Mix.",
      description:
        "Fresh, convenient 56g sachet of TIPA Tomato Mix for quick single-pot stews, soups, and sauces.",
      price: 4.5,
      compareAtPrice: null,
      unit: "56g Sachet",
      imageUrl: "/images/Tipa 56g.jpg",
      stock: 150,
      lowStockThreshold: 20,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "TIPA Premium Tomato Mix Sachet",
      slug: "tipa-premium-tomato-mix-sachet",
      shortDescription: "Rich, vibrant TIPA Premium Tomato Mix sachet for authentic flavour.",
      description:
        "Premium sun-ripened TIPA Tomato Mix sachet crafted for deep red colour and smooth cooking consistency.",
      price: 5.0,
      compareAtPrice: null,
      unit: "70g Sachet",
      imageUrl: "/images/TIPA Premium Tomato Mix Sachet.png",
      stock: 120,
      lowStockThreshold: 15,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Shine Enriched Tomato Mix (1.1kg)",
      slug: "shine-enriched-tomato-mix-1-1kg",
      shortDescription: "Family-size 1.1kg pouch of Shine Enriched Tomato Mix with lycopene.",
      description:
        "Shine Enriched Tomato Mix (1.1kg) gives your stews, soups, and jollof rice a rich, thick tomato taste and natural colour.",
      price: 46.0,
      compareAtPrice: null,
      unit: "1.1kg Pouch",
      imageUrl: "/images/shine1.1kg.jpg",
      stock: 38,
      lowStockThreshold: 6,
      isFeatured: true,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Shine Enriched Tomato Mix (400g)",
      slug: "shine-enriched-tomato-mix-400g",
      shortDescription: "Thick and savoury 400g pouch of Shine Enriched Tomato Mix.",
      description:
        "Everyday 400g stand-up pouch of Shine Enriched Tomato Mix—easy to pour and perfect for family meals.",
      price: 21.0,
      compareAtPrice: null,
      unit: "400g Pouch",
      imageUrl: "/images/shine 400.jpg",
      stock: 60,
      lowStockThreshold: 10,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Shine Enriched Tomato Mix (210g)",
      slug: "shine-enriched-tomato-mix-210g",
      shortDescription: "Compact 210g pouch of Shine Enriched Tomato Mix.",
      description:
        "Smooth, delicious 210g pouch of Shine Enriched Tomato Mix for everyday Ghanaian cooking.",
      price: 12.5,
      compareAtPrice: null,
      unit: "210g Pouch",
      imageUrl: "/images/shine210g.jpg",
      stock: 75,
      lowStockThreshold: 10,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Shine Enriched Tomato Mix (56g Sachet)",
      slug: "shine-enriched-tomato-mix-56g",
      shortDescription: "Handy 56g sachet of Shine Enriched Tomato Mix.",
      description:
        "Single-use 56g sachet of Shine Enriched Tomato Mix with natural tomato solids and fibre.",
      price: 4.0,
      compareAtPrice: null,
      unit: "56g Sachet",
      imageUrl: "/images/shine56.jpg",
      stock: 140,
      lowStockThreshold: 20,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Shine Extra Pepper & Onion Tomato Seasoning Mix",
      slug: "shine-extra-pepper-onion-seasoning-mix",
      shortDescription: "Spicy Shine Extra Tomato Mix blended with real pepper and onion.",
      description:
        "Save prep time in the kitchen with Shine Extra Pepper & Onion Tomato Seasoning Mix—richly spiced for bold Ghanaian stews and jollof.",
      price: 6.5,
      compareAtPrice: null,
      unit: "70g Sachet",
      imageUrl: "/images/shine xtra.jpg",
      stock: 95,
      lowStockThreshold: 15,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },
    {
      name: "Rain Enriched Tomato Mix (56g Sachet)",
      slug: "rain-enriched-tomato-mix-56g",
      shortDescription: "Rich, natural-tasting Rain Enriched Tomato Mix in a 56g sachet.",
      description:
        "Rain Enriched Tomato Mix delivers thick consistency and fresh tomato taste for everyday soups, stews, and sauces.",
      price: 4.0,
      compareAtPrice: null,
      unit: "56g Sachet",
      imageUrl: "/images/rain.png",
      stock: 130,
      lowStockThreshold: 20,
      isFeatured: false,
      isBestSeller: false,
      isSpecialOffer: false,
      categorySlug: "tomato-mix-and-paste",
    },

    // --- BEVERAGES ---
    {
      name: "TIPA Kreemy Evaporated Milk (390ml)",
      slug: "tipa-kreemy-evaporated-milk-390ml",
      shortDescription: "Large 390ml family can of rich, smooth TIPA Kreemy Evaporated Milk.",
      description:
        "Creamy, full-bodied TIPA Kreemy Evaporated Milk (390ml). Delicious in tea, coffee, oats, hausa koko, gari soakings, and baking.",
      price: 26.0,
      compareAtPrice: null,
      unit: "390ml Can",
      imageUrl: "/images/TIPA Kreemy 390ml Milk Can.png",
      stock: 64,
      lowStockThreshold: 10,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "beverages",
    },
    {
      name: "TIPA Kreemy Evaporated Milk (160g)",
      slug: "tipa-kreemy-evaporated-milk-160g",
      shortDescription: "Classic 160g tin of creamy TIPA Kreemy Evaporated Milk.",
      description:
        "Smooth and rich 160g TIPA Kreemy Evaporated Milk tin—a daily Ghanaian breakfast staple.",
      price: 14.0,
      compareAtPrice: null,
      unit: "160g Tin",
      imageUrl: "/images/milk 160g.png",
      stock: 88,
      lowStockThreshold: 12,
      isFeatured: false,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "beverages",
    },

    // --- OTHER GROCERIES ---
    {
      name: "TIPA Spaghetti Pasta (500g)",
      slug: "tipa-spaghetti-pasta-500g",
      shortDescription: "Firm, non-sticky TIPA Export Quality spaghetti pasta.",
      description:
        "Quality durum wheat TIPA Spaghetti (500g) that cooks firm and delicious without clumping. Great for stewed spaghetti, stir-fry pasta, and family dinners.",
      price: 17.0,
      compareAtPrice: null,
      unit: "500g Pack",
      imageUrl: "/images/Spagetetii.png",
      stock: 76,
      lowStockThreshold: 12,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: false,
      categorySlug: "other-groceries",
    },
  ];

  for (const item of products) {
    const { categorySlug, ...rest } = item;
    await prisma.product.upsert({
      where: { slug: rest.slug },
      update: {
        ...rest,
        categoryId: categoriesBySlug[categorySlug],
      },
      create: {
        ...rest,
        categoryId: categoriesBySlug[categorySlug],
      },
    });
  }

  console.log(`Database seed completed with ${products.length} official products!`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
