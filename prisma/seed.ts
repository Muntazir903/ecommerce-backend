import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserRole } from '../src/generated/client/index.js';

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  // Seed categories with images
  const categories = [
    {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Latest electronic devices and gadgets',
      image: {
        filename: 'electronics-banner.jpg',
        originalName: 'electronics-banner.jpg',
        mimeType: 'image/jpeg',
        size: 50000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsqx-9L0lMZSwhcrdB8byrEgWqnMNnqYazZU1Pdio4rg&s=10',
        alt: 'Electronics category'
      }
    },
    {
      name: 'Fashion',
      slug: 'fashion',
      description: 'Trending fashion and apparel',
      image: {
        filename: 'fashion-banner.jpg',
        originalName: 'fashion-banner.jpg',
        mimeType: 'image/jpeg',
        size: 45000,
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
        alt: 'Fashion category'
      }
    },
    {
      name: 'Grocery',
      slug: 'grocery',
      description: 'Fresh groceries and daily essentials',
      image: {
        filename: 'grocery-banner.jpg',
        originalName: 'grocery-banner.jpg',
        mimeType: 'image/jpeg',
        size: 48000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQ0zW35J36nrjmIpxdPtr8tmPycPpiS8e3STI8J4QSug&s=10',
        alt: 'Grocery category'
      }
    },
    {
      name: 'Beauty',
      slug: 'beauty',
      description: 'Beauty and personal care products',
      image: {
        filename: 'beauty-banner.jpg',
        originalName: 'beauty-banner.jpg',
        mimeType: 'image/jpeg',
        size: 47000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgZ55B-zWddDZc4HEPLsjhYZ7__-ZDxEkw1oq93IYuiA&s=10',
        alt: 'Beauty category'
      }
    },
    {
      name: 'Home',
      slug: 'home',
      description: 'Home decor and furniture',
      image: {
        filename: 'home-banner.jpg',
        originalName: 'home-banner.jpg',
        mimeType: 'image/jpeg',
        size: 52000,
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85',
        alt: 'Home category'
      }
    },
    {
      name: 'Kitchen',
      slug: 'kitchen',
      description: 'Kitchen appliances and cookware',
      image: {
        filename: 'kitchen-banner.jpg',
        originalName: 'kitchen-banner.jpg',
        mimeType: 'image/jpeg',
        size: 49000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIDM8zQHd2wAH_4N2jj-1bZLVdwP6iQw1tDmCLN822Ug&s=10',
        alt: 'Kitchen category'
      }
    },
    {
      name: 'Sports',
      slug: 'sports',
      description: 'Sports equipment and accessories',
      image: {
        filename: 'sports-banner.jpg',
        originalName: 'sports-banner.jpg',
        mimeType: 'image/jpeg',
        size: 51000,
        url: 'https://images.unsplash.com/photo-1614632537190-23e4146777db',
        alt: 'Sports category'
      }
    },
    {
      name: 'Gaming',
      slug: 'gaming',
      description: 'Gaming consoles and accessories',
      image: {
        filename: 'gaming-banner.jpg',
        originalName: 'gaming-banner.jpg',
        mimeType: 'image/jpeg',
        size: 53000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn7MLLPmWPa9omfW9_X4LC_q0Mv3DOmd34knKP80Oq_Q&s=10',
        alt: 'Gaming category'
      }
    }
  ];

  for (const category of categories) {
    const createdCategory = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: {
          create: category.image
        }
      },
      include: { image: true }
    });
    console.log(`Category seeded: ${createdCategory.name} (ID: ${createdCategory.id})`);
  }

  // Get category IDs for product seeding
  const electronicsCategory = await prisma.category.findUnique({ where: { slug: 'electronics' } });
  const fashionCategory = await prisma.category.findUnique({ where: { slug: 'fashion' } });
  const beautyCategory = await prisma.category.findUnique({ where: { slug: 'beauty' } });

  // Seed products
  const products = [
    // Electronics products
    {
      sku: 'ELEC-001',
      slug: 'apple-iphone-16-pro',
      brand: 'Apple',
      title: 'Apple iPhone 16 Pro',
      description: 'The iPhone 16 Pro Max features a lightweight titanium design with the largest-ever 6.9-inch Super Retina XDR display.',
      price: 1199.99,
      compareAtPrice: 1299.99,
      stock: 50,
      status: 'ACTIVE',
      featured: true,
      flashSale: true,
      bestSeller: true,
      newArrival: true,
      trending: true,
      categoryId: electronicsCategory?.id,
      images: [{
        filename: 'iphone-16-pro.jpg',
        originalName: 'iphone-16-pro.jpg',
        mimeType: 'image/jpeg',
        size: 250000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsqx-9L0lMZSwhcrdB8byrEgWqnMNnqYazZU1Pdio4rg&s=10',
        alt: 'Apple iPhone 16 Pro',
        isPrimary: true
      }]
    },
    {
      sku: 'ELEC-002',
      slug: 'samsung-galaxy-s24',
      brand: 'Samsung',
      title: 'Samsung Galaxy S24 Ultra',
      description: 'The ultimate Galaxy experience with AI-powered features and stunning display.',
      price: 1099.99,
      compareAtPrice: 1199.99,
      stock: 45,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: true,
      newArrival: true,
      trending: true,
      categoryId: electronicsCategory?.id,
      images: [{
        filename: 'samsung-s24.jpg',
        originalName: 'samsung-s24.jpg',
        mimeType: 'image/jpeg',
        size: 230000,
        url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c',
        alt: 'Samsung Galaxy S24 Ultra',
        isPrimary: true
      }]
    },
    {
      sku: 'ELEC-003',
      slug: 'macbook-pro-14',
      brand: 'Apple',
      title: 'MacBook Pro 14-inch',
      description: 'Supercharged by M3 Pro chip for incredible performance.',
      price: 1999.99,
      compareAtPrice: 2199.99,
      stock: 30,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: false,
      newArrival: true,
      trending: false,
      categoryId: electronicsCategory?.id,
      images: [{
        filename: 'macbook-pro.jpg',
        originalName: 'macbook-pro.jpg',
        mimeType: 'image/jpeg',
        size: 280000,
        url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8',
        alt: 'MacBook Pro 14-inch',
        isPrimary: true
      }]
    },
    {
      sku: 'ELEC-004',
      slug: 'sony-wh-1000xm5',
      brand: 'Sony',
      title: 'Sony WH-1000XM5 Headphones',
      description: 'Industry-leading noise cancellation with exceptional sound quality.',
      price: 349.99,
      compareAtPrice: 399.99,
      stock: 60,
      status: 'ACTIVE',
      featured: false,
      flashSale: true,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: electronicsCategory?.id,
      images: [{
        filename: 'sony-headphones.jpg',
        originalName: 'sony-headphones.jpg',
        mimeType: 'image/jpeg',
        size: 180000,
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
        alt: 'Sony WH-1000XM5 Headphones',
        isPrimary: true
      }]
    },
    {
      sku: 'ELEC-005',
      slug: 'ipad-pro-13',
      brand: 'Apple',
      title: 'iPad Pro 13-inch',
      description: 'The ultimate iPad experience with M2 chip and Liquid Retina XDR display.',
      price: 1199.99,
      compareAtPrice: 1299.99,
      stock: 40,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: false,
      newArrival: true,
      trending: false,
      categoryId: electronicsCategory?.id,
      images: [{
        filename: 'ipad-pro.jpg',
        originalName: 'ipad-pro.jpg',
        mimeType: 'image/jpeg',
        size: 220000,
        url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0',
        alt: 'iPad Pro 13-inch',
        isPrimary: true
      }]
    },
    // Fashion products
    {
      sku: 'FASH-001',
      slug: 'nike-air-force-1',
      brand: 'Nike',
      title: 'Nike Air Force 1',
      description: 'Classic everyday sneakers with timeless style and comfort.',
      price: 110.00,
      compareAtPrice: 130.00,
      stock: 100,
      status: 'ACTIVE',
      featured: true,
      flashSale: true,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: fashionCategory?.id,
      images: [{
        filename: 'nike-air-force-1.jpg',
        originalName: 'nike-air-force-1.jpg',
        mimeType: 'image/jpeg',
        size: 150000,
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
        alt: 'Nike Air Force 1',
        isPrimary: true
      }]
    },
    {
      sku: 'FASH-002',
      slug: 'levis-501-jeans',
      brand: 'Levis',
      title: 'Levis 501 Original Fit Jeans',
      description: 'The original blue jean since 1873. Straight leg with button fly.',
      price: 89.99,
      compareAtPrice: 98.00,
      stock: 80,
      status: 'ACTIVE',
      featured: false,
      flashSale: false,
      bestSeller: true,
      newArrival: false,
      trending: false,
      categoryId: fashionCategory?.id,
      images: [{
        filename: 'levis-jeans.jpg',
        originalName: 'levis-jeans.jpg',
        mimeType: 'image/jpeg',
        size: 160000,
        url: 'https://images.unsplash.com/photo-1542272604-787c3835535d',
        alt: 'Levis 501 Original Fit Jeans',
        isPrimary: true
      }]
    },
    {
      sku: 'FASH-003',
      slug: 'zara-hoodie',
      brand: 'Zara',
      title: 'Zara Basic Cotton Hoodie',
      description: 'Comfortable cotton blend hoodie perfect for everyday wear.',
      price: 49.99,
      compareAtPrice: 59.99,
      stock: 120,
      status: 'ACTIVE',
      featured: false,
      flashSale: true,
      bestSeller: false,
      newArrival: true,
      trending: true,
      categoryId: fashionCategory?.id,
      images: [{
        filename: 'zara-hoodie.jpg',
        originalName: 'zara-hoodie.jpg',
        mimeType: 'image/jpeg',
        size: 140000,
        url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7',
        alt: 'Zara Basic Cotton Hoodie',
        isPrimary: true
      }]
    },
    {
      sku: 'FASH-004',
      slug: 'adidas-ultraboost',
      brand: 'Adidas',
      title: 'Adidas Ultraboost 22',
      description: 'Incredible energy return with Boost technology for ultimate comfort.',
      price: 160.00,
      compareAtPrice: 180.00,
      stock: 75,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: fashionCategory?.id,
      images: [{
        filename: 'adidas-ultraboost.jpg',
        originalName: 'adidas-ultraboost.jpg',
        mimeType: 'image/jpeg',
        size: 155000,
        url: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aef4',
        alt: 'Adidas Ultraboost 22',
        isPrimary: true
      }]
    },
    {
      sku: 'FASH-005',
      slug: 'ray-ban-aviator',
      brand: 'Ray-Ban',
      title: 'Ray-Ban Aviator Classic',
      description: 'The classic aviator sunglasses with timeless design.',
      price: 154.00,
      compareAtPrice: 170.00,
      stock: 90,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: true,
      newArrival: false,
      trending: false,
      categoryId: fashionCategory?.id,
      images: [{
        filename: 'ray-ban-aviator.jpg',
        originalName: 'ray-ban-aviator.jpg',
        mimeType: 'image/jpeg',
        size: 130000,
        url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f',
        alt: 'Ray-Ban Aviator Classic',
        isPrimary: true
      }]
    },
    // Beauty products
    {
      sku: 'BEAU-001',
      slug: 'cerave-foaming-cleanser',
      brand: 'CeraVe',
      title: 'CeraVe Foaming Facial Cleanser',
      description: 'Daily facial cleanser for healthy, glowing skin.',
      price: 14.99,
      compareAtPrice: 16.99,
      stock: 200,
      status: 'ACTIVE',
      featured: true,
      flashSale: true,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: beautyCategory?.id,
      images: [{
        filename: 'cerave-cleanser.jpg',
        originalName: 'cerave-cleanser.jpg',
        mimeType: 'image/jpeg',
        size: 120000,
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgZ55B-zWddDZc4HEPLsjhYZ7__-ZDxEkw1oq93IYuiA&s=10',
        alt: 'CeraVe Foaming Facial Cleanser',
        isPrimary: true
      }]
    },
    {
      sku: 'BEAU-002',
      slug: 'la-mer-cream',
      brand: 'La Mer',
      title: 'La Mer Moisturizing Cream',
      description: 'The legendary moisturizer that transforms skin.',
      price: 190.00,
      compareAtPrice: 210.00,
      stock: 50,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: false,
      newArrival: false,
      trending: false,
      categoryId: beautyCategory?.id,
      images: [{
        filename: 'la-mer-cream.jpg',
        originalName: 'la-mer-cream.jpg',
        mimeType: 'image/jpeg',
        size: 140000,
        url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b',
        alt: 'La Mer Moisturizing Cream',
        isPrimary: true
      }]
    },
    {
      sku: 'BEAU-003',
      slug: 'mac-lipstick',
      brand: 'MAC',
      title: 'MAC Matte Lipstick - Ruby Woo',
      description: 'Classic retro matte formula with vivid color.',
      price: 21.00,
      compareAtPrice: 23.00,
      stock: 150,
      status: 'ACTIVE',
      featured: false,
      flashSale: true,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: beautyCategory?.id,
      images: [{
        filename: 'mac-lipstick.jpg',
        originalName: 'mac-lipstick.jpg',
        mimeType: 'image/jpeg',
        size: 110000,
        url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa',
        alt: 'MAC Matte Lipstick',
        isPrimary: true
      }]
    },
    {
      sku: 'BEAU-004',
      slug: 'dyson-airwrap',
      brand: 'Dyson',
      title: 'Dyson Airwrap Complete Long',
      description: 'Revolutionary hair styling tool for multiple hair types.',
      price: 599.99,
      compareAtPrice: 649.99,
      stock: 40,
      status: 'ACTIVE',
      featured: true,
      flashSale: false,
      bestSeller: true,
      newArrival: true,
      trending: true,
      categoryId: beautyCategory?.id,
      images: [{
        filename: 'dyson-airwrap.jpg',
        originalName: 'dyson-airwrap.jpg',
        mimeType: 'image/jpeg',
        size: 200000,
        url: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a',
        alt: 'Dyson Airwrap Complete Long',
        isPrimary: true
      }]
    },
    {
      sku: 'BEAU-005',
      slug: 'fenty-beauty-foundation',
      brand: 'Fenty Beauty',
      title: 'Fenty Beauty Pro Filt\'r Foundation',
      description: 'Soft matte longwear foundation for all skin tones.',
      price: 35.00,
      compareAtPrice: 38.00,
      stock: 180,
      status: 'ACTIVE',
      featured: true,
      flashSale: true,
      bestSeller: true,
      newArrival: false,
      trending: true,
      categoryId: beautyCategory?.id,
      images: [{
        filename: 'fenty-foundation.jpg',
        originalName: 'fenty-foundation.jpg',
        mimeType: 'image/jpeg',
        size: 125000,
        url: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8b92',
        alt: 'Fenty Beauty Pro Filt\'r Foundation',
        isPrimary: true
      }]
    }
  ];

  for (const product of products) {
    const createdProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        title: product.title,
        price: product.price,
        stock: product.stock
      },
      create: {
        sku: product.sku,
        slug: product.slug,
        brand: product.brand,
        title: product.title,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock: product.stock,
        status: product.status as any,
        featured: product.featured,
        flashSale: product.flashSale,
        bestSeller: product.bestSeller,
        newArrival: product.newArrival,
        trending: product.trending,
        categoryId: product.categoryId || 0,
        images: {
          create: product.images
        }
      },
      include: { images: true }
    });
    console.log(`Product seeded: ${createdProduct.title} (SKU: ${createdProduct.sku})`);
  }

  const banners = [
    {
      id: 'slide-1',
      badge: 'Featured',
      title: 'Apple iPhone 16 Pro',
      subtitle: 'Electronics',
      description:
        'The iPhone 16 Pro Max features a lightweight titanium design with the largest-ever 6.9-inch Super Retina XDR display.',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsqx-9L0lMZSwhcrdB8byrEgWqnMNnqYazZU1Pdio4rg&s=10',
      imageAlt: 'Apple iPhone 16 Pro',
      alignment: 'left',
      imagePosition: 'right',
      category: 'electronics',
      isActive: true,
    },
    {
      id: 'slide-2',
      badge: 'Best Seller',
      title: 'Nike Air Force 1',
      subtitle: 'Fashion',
      description: 'Classic everyday sneakers with timeless style and comfort.',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
      imageAlt: 'Nike Air Force 1',
      alignment: 'left',
      imagePosition: 'right',
      category: 'fashion',
      isActive: true,
    },
    {
      id: 'slide-3',
      badge: 'Premium',
      title: 'Organic Raw Honey',
      subtitle: 'Grocery',
      description: '100% pure natural honey from the finest sources.',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQ0zW35J36nrjmIpxdPtr8tmPycPpiS8e3STI8J4QSug&s=10',
      imageAlt: 'Organic Raw Honey',
      alignment: 'left',
      imagePosition: 'right',
      category: 'grocery',
      isActive: true,
    },
    {
      id: 'slide-4',
      badge: 'Best Seller',
      title: 'CeraVe Foaming Cleanser',
      subtitle: 'Beauty',
      description: 'Daily facial cleanser for healthy, glowing skin.',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgZ55B-zWddDZc4HEPLsjhYZ7__-ZDxEkw1oq93IYuiA&s=10',
      imageAlt: 'CeraVe Cleanser',
      alignment: 'left',
      imagePosition: 'right',
      category: 'beauty',
      isActive: true,
    },
    {
      id: 'slide-5',
      badge: 'Featured',
      title: 'Modern Table Lamp',
      subtitle: 'Home',
      description: 'Minimal Scandinavian bedside lamp with warm LED lighting.',
      image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85',
      imageAlt: 'Modern Table Lamp',
      alignment: 'left',
      imagePosition: 'right',
      category: 'home',
      isActive: true,
    },
    {
      id: 'slide-6',
      badge: 'Featured',
      title: 'Ninja Air Fryer XL',
      subtitle: 'Kitchen',
      description: 'Large-capacity air fryer with multiple cooking modes.',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIDM8zQHd2wAH_4N2jj-1bZLVdwP6iQw1tDmCLN822Ug&s=10',
      imageAlt: 'Ninja Air Fryer XL',
      alignment: 'left',
      imagePosition: 'right',
      category: 'kitchen',
      isActive: true,
    },
    {
      id: 'slide-7',
      badge: 'Featured',
      title: 'Nike Academy Football',
      subtitle: 'Sports',
      description: 'Professional training football with durable construction.',
      image: 'https://images.unsplash.com/photo-1614632537190-23e4146777db',
      imageAlt: 'Nike Academy Football',
      alignment: 'left',
      imagePosition: 'right',
      category: 'sports',
      isActive: true,
    },
    {
      id: 'slide-8',
      badge: 'Best Seller',
      title: 'Apple AirTag',
      subtitle: 'Gaming',
      description: 'Item tracker with Precision Finding for your gaming gear.',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn7MLLPmWPa9omfW9_X4LC_q0Mv3DOmd34knKP80Oq_Q&s=10',
      imageAlt: 'Apple AirTag',
      alignment: 'left',
      imagePosition: 'right',
      category: 'gaming',
      isActive: true,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.upsert({
      where: { id: banner.id },
      update: {},
      create: banner,
    });
    console.log(`Banner seeded: ${banner.id}`);
  }

  // Seed admin user
  const adminUser = {
    firstName: "Muntazir",
    lastName: "Mehdi",
    email: "example2@gmail.com",
    password: "Muntazir#14",
    role: UserRole.ADMIN
  };

  await prisma.user.upsert({
    where: { email: adminUser.email },
    update: {},
    create: adminUser,
  });
  console.log(`Admin user seeded: ${adminUser.email}`);

  // Seed orders and cart
  const testUser = await prisma.user.findFirst({
    where: { email: 'example2@gmail.com' }
  });

  if (testUser) {
    // Get some products for cart and orders
    const products = await prisma.product.findMany({ take: 5 });

    // Create a cart for the test user
    const cart = await prisma.cart.upsert({
      where: { userId: testUser.id },
      update: {},
      create: { userId: testUser.id }
    });
    console.log(`Cart seeded for user ${testUser.email} (ID: ${cart.id})`);

    // Add items to cart
    for (let i = 0; i < 3; i++) {
      if (products[i]) {
        await prisma.cartItem.upsert({
          where: {
            cartId_productId: {
              cartId: cart.id,
              productId: products[i].id
            }
          },
          update: { quantity: i + 1 },
          create: {
            cartId: cart.id,
            productId: products[i].id,
            quantity: i + 1
          }
        });
        console.log(`Cart item seeded: ${products[i].title} (Quantity: ${i + 1})`);
      }
    }

    // Create some orders
    const orderNumbers = [];
    for (let i = 0; i < 2; i++) {
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      orderNumbers.push(orderNumber);

      const orderProducts = products.slice(i * 2, (i + 1) * 2);
      const totalAmount = orderProducts.reduce((sum, p) => sum + p.price * (i + 1), 0);

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: testUser.id,
          totalAmount,
          paymentMethod: i === 0 ? 'CREDIT_CARD' : 'CASH_ON_DELIVERY',
          paymentStatus: i === 0 ? 'PAID' : 'PENDING',
          orderStatus: i === 0 ? 'DELIVERED' : 'PROCESSING',
          shippingAddress: `${i + 100} Main Street, City, Country`,
          billingAddress: `${i + 100} Main Street, City, Country`,
          notes: i === 0 ? 'Delivered on time' : 'Processing',
          items: {
            create: orderProducts.map(p => ({
              productId: p.id,
              quantity: i + 1,
              unitPrice: p.price,
              totalPrice: p.price * (i + 1)
            }))
          }
        }
      });
      console.log(`Order seeded: ${order.orderNumber} (Status: ${order.orderStatus})`);
    }
  }

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

