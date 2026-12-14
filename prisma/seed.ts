import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@debbiesbakery.sv"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Debbie2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "Debbie",
      passwordHash,
    },
    create: {
      email: adminEmail,
      name: "Debbie",
      passwordHash,
    },
  });

  await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "Debbie's Bakery",
      whatsappPhone: "50370000000",
      bankName: "Banco Agrícola",
      bankAccountType: "Cuenta de Ahorros",
      bankAccountNumber: "0000-0000-0000 (Actualizar en Admin)",
      bankAccountHolder: "Debbie's Bakery",
      largeOrderThreshold: 40,
      depositPercentage: 50,
      outsideAmssShippingFee: 3,
      minLeadTimeHours: 48,
      blockedDatesJson: "[]",
      orderNoticeText:
        "Todos los encargos requieren mínimo 48 horas de anticipación. Pasteles personalizados y pedidos grandes requieren 50% de anticipo por transferencia bancaria al ser aceptados.",
    },
  });

  const products = [
    {
      slug: "pie-de-manzana",
      name: "Pie de manzana",
      category: "Pies y Cheesecakes",
      description:
        "Masa artesanal dorada y crujiente con relleno de manzanas caramelizadas con canela y toque de vainilla.",
      basePrice: 12,
      isQuoteOnly: false,
      imageUrl: "/images/products/pie-manzana.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 1,
      allowsNotes: true,
      variantsJson: JSON.stringify([]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "roles-de-canela",
      name: "Roles de canela",
      category: "Roles y Panadería",
      description:
        "Esponjosos roles recién horneados ($2.75 c/u) bañados con glaseado cremoso de queso crema y vainilla.",
      basePrice: 11,
      isQuoteOnly: false,
      imageUrl: "/images/products/roles-canela.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 2,
      allowsNotes: true,
      variantsJson: JSON.stringify([
        { id: "roles-4", label: "Presentación de 4 ($2.75 c/u)", price: 11, isDefault: true },
        { id: "roles-6", label: "Presentación de 6 ($2.75 c/u)", price: 16.5 },
        { id: "roles-8", label: "Presentación de 8 ($2.75 c/u)", price: 22 },
        { id: "roles-12", label: "Presentación de 12 ($2.75 c/u)", price: 33 },
      ]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "galletas-artesanales",
      name: "Galletas",
      category: "Galletas y Alfajores",
      description:
        "Suaves por dentro y doraditas por fuera ($1.00 c/u). Elige entre chispas de chocolate o M&M.",
      basePrice: 1,
      isQuoteOnly: false,
      imageUrl: "/images/products/galletas.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 3,
      allowsNotes: true,
      variantsJson: JSON.stringify([
        { id: "cookie-choco", label: "Chispas de chocolate", price: 1, isDefault: true },
        { id: "cookie-mm", label: "M&M", price: 1 },
      ]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "alfajores",
      name: "Alfajores",
      category: "Galletas y Alfajores",
      description:
        "Delicadas galletas de maicena que se deshacen en la boca, rellenas de abundante dulce de leche artesanal ($0.75 c/u).",
      basePrice: 0.75,
      isQuoteOnly: false,
      imageUrl: "/images/products/alfajores.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 4,
      allowsNotes: true,
      variantsJson: JSON.stringify([]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "lemon-loaf",
      name: "Lemon loaf",
      category: "Roles y Panadería",
      description:
        "Bizcocho húmedo y cítrico de limón natural cubierto con glaseado brillante de limón.",
      basePrice: 9,
      isQuoteOnly: false,
      imageUrl: "/images/products/lemon-loaf.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 5,
      allowsNotes: true,
      variantsJson: JSON.stringify([]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "loaf-de-banano",
      name: "Loaf de banano",
      category: "Roles y Panadería",
      description:
        "Pan artesanal esponjoso de banano maduro con notas cálidas de canela y acabado casero.",
      basePrice: 9,
      isQuoteOnly: false,
      imageUrl: "/images/products/loaf-banano.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 6,
      allowsNotes: true,
      variantsJson: JSON.stringify([]),
      toppingsJson: JSON.stringify([]),
    },
    {
      slug: "cheesecake",
      name: "Cheesecake",
      category: "Pies y Cheesecakes",
      description:
        "Cremoso cheesecake horneado sobre base crocante de galleta. Incluye topping clásico o elige un topping premium (+$2.00).",
      basePrice: 22,
      isQuoteOnly: false,
      imageUrl: "/images/products/cheesecake.jpg",
      isSeasonal: true,
      isAvailable: true,
      sortOrder: 7,
      allowsNotes: true,
      variantsJson: JSON.stringify([]),
      toppingsJson: JSON.stringify([
        { id: "top-fresa", label: "Fresa", priceDelta: 0, tier: "standard" },
        {
          id: "top-dulce-leche",
          label: "Dulce de leche",
          priceDelta: 0,
          tier: "standard",
        },
        { id: "top-oreo", label: "Oreo", priceDelta: 0, tier: "standard" },
        {
          id: "top-blueberry",
          label: "Blueberry (Premium)",
          priceDelta: 2,
          tier: "premium",
        },
        {
          id: "top-nutella",
          label: "Nutella® (Premium)",
          priceDelta: 2,
          tier: "premium",
        },
      ]),
    },
    {
      slug: "cupcakes-personalizados",
      name: "Cupcakes",
      category: "Cupcakes",
      description:
        "Cupcakes decorados a tu gusto para eventos y regalos. Selecciona la caja estimada e indica sabor y colores en las notas para cotizar.",
      basePrice: 15,
      isQuoteOnly: true,
      imageUrl: "/images/products/cupcakes.jpg",
      isSeasonal: false,
      isAvailable: true,
      sortOrder: 8,
      allowsNotes: true,
      variantsJson: JSON.stringify([
        { id: "cupcakes-6", label: "Caja de 6 (est.)", price: 15, isDefault: true },
        { id: "cupcakes-12", label: "Caja de 12 (est.)", price: 28 },
        { id: "cupcakes-24", label: "Caja de 24 (est.)", price: 54 },
      ]),
      toppingsJson: JSON.stringify([]),
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: prod,
      create: prod,
    });
  }

  const existingCakeOptions = await prisma.cakeOption.count();
  if (existingCakeOptions === 0) {
    await prisma.cakeOption.createMany({
      data: [
        // SIZE
        {
          group: "SIZE",
          name: 'Mini / Bento (4")',
          description: "Ideal para detalles íntimos y celebraciones pequeñas.",
          priceDelta: 18,
          servings: "4 - 6 porciones",
          isAvailable: true,
          sortOrder: 1,
        },
        {
          group: "SIZE",
          name: 'Mediano (6")',
          description: "Nuestro tamaño clásico para cumpleaños y reuniones.",
          priceDelta: 32,
          servings: "10 - 12 porciones",
          isAvailable: true,
          sortOrder: 2,
        },
        {
          group: "SIZE",
          name: 'Grande (8")',
          description: "Perfecto para fiestas familiares o celebraciones especiales.",
          priceDelta: 46,
          servings: "18 - 22 porciones",
          isAvailable: true,
          sortOrder: 3,
        },
        {
          group: "SIZE",
          name: 'Dos pisos (6" + 8")',
          description: "Pastel protagonista de dos niveles con decoración artesanal.",
          priceDelta: 78,
          servings: "30 - 35 porciones",
          isAvailable: true,
          sortOrder: 4,
        },
        // SPONGE
        {
          group: "SPONGE",
          name: "Vainilla artesanal",
          description: "Suave bizcocho húmedo con extracto natural de vainilla.",
          priceDelta: 0,
          servings: null,
          isAvailable: true,
          sortOrder: 1,
        },
        {
          group: "SPONGE",
          name: "Chocolate intenso",
          description: "Bizcocho esponjoso de cacao oscuro con textura húmeda.",
          priceDelta: 2,
          servings: null,
          isAvailable: true,
          sortOrder: 2,
        },
        {
          group: "SPONGE",
          name: "Red Velvet",
          description: "Clásico bizcocho aterciopelado con ligero toque de cacao.",
          priceDelta: 4,
          servings: null,
          isAvailable: true,
          sortOrder: 3,
        },
        {
          group: "SPONGE",
          name: "Zanahoria especiada",
          description: "Con canela, nuez moscada y ralladura fresca.",
          priceDelta: 4,
          servings: null,
          isAvailable: true,
          sortOrder: 4,
        },
        {
          group: "SPONGE",
          name: "Limón y amapola",
          description: "Fresco bizcocho cítrico con semillas de amapola.",
          priceDelta: 3,
          servings: null,
          isAvailable: true,
          sortOrder: 5,
        },
        // FILLING
        {
          group: "FILLING",
          name: "Dulce de leche artesanal",
          description: "Cremoso y equilibrado, favorito de la casa.",
          priceDelta: 0,
          servings: null,
          isAvailable: true,
          sortOrder: 1,
        },
        {
          group: "FILLING",
          name: "Compota de fresa",
          description: "Fresas naturales cocidas a fuego lento.",
          priceDelta: 2,
          servings: null,
          isAvailable: true,
          sortOrder: 2,
        },
        {
          group: "FILLING",
          name: "Crema de queso crema (Cream Cheese)",
          description: "Suave y ligeramente ácida, ideal para Red Velvet o zanahoria.",
          priceDelta: 2,
          servings: null,
          isAvailable: true,
          sortOrder: 3,
        },
        {
          group: "FILLING",
          name: "Ganache de chocolate semiamargo",
          description: "Relleno sedoso de chocolate real.",
          priceDelta: 3,
          servings: null,
          isAvailable: true,
          sortOrder: 4,
        },
        {
          group: "FILLING",
          name: "Nutella® con avellana",
          description: "Cremoso relleno de crema de avellanas.",
          priceDelta: 4,
          servings: null,
          isAvailable: true,
          sortOrder: 5,
        },
        {
          group: "FILLING",
          name: "Crema de Oreo",
          description: "Buttercream suave con trocitos de galleta Oreo.",
          priceDelta: 3,
          servings: null,
          isAvailable: true,
          sortOrder: 6,
        },
        // FROSTING
        {
          group: "FROSTING",
          name: "Buttercream de vainilla clásico",
          description: "Acabado sedoso y personalizable en color.",
          priceDelta: 0,
          servings: null,
          isAvailable: true,
          sortOrder: 1,
        },
        {
          group: "FROSTING",
          name: "Frosting de queso crema",
          description: "Cremoso, fresco y con dulzor balanceado.",
          priceDelta: 3,
          servings: null,
          isAvailable: true,
          sortOrder: 2,
        },
        {
          group: "FROSTING",
          name: "Buttercream de chocolate",
          description: "Cobertura rica de cacao suave.",
          priceDelta: 3,
          servings: null,
          isAvailable: true,
          sortOrder: 3,
        },
        {
          group: "FROSTING",
          name: "Estilo Semi-Naked floral / rústico",
          description: "Capas visibles con acabado artesanal delicado.",
          priceDelta: 2,
          servings: null,
          isAvailable: true,
          sortOrder: 4,
        },
      ],
    });
  }

  console.log("Seed completado con éxito para Debbie's Bakery.");
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
