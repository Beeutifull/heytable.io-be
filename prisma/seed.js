/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// Fiksni ID-evi za demo - omogućava resetovanje
const DEMO_IDS = {
  restaurant: 'demo0000-0000-0000-0000-000000000001',
  categories: {
    topliNapici: 'demo0000-0000-0000-0000-category0001',
    hladniNapici: 'demo0000-0000-0000-0000-category0002',
    hrana: 'demo0000-0000-0000-0000-category0003',
    deserti: 'demo0000-0000-0000-0000-category0004',
    alkohol: 'demo0000-0000-0000-0000-category0005'
  }
};

// Demo restoran podaci
const DEMO_RESTAURANT = {
  id: DEMO_IDS.restaurant,
  name: 'Kafić Demo',
  slug: 'kafic-demo',
  email: 'demo@heytable.io',
  password: 'demo123456', // Će biti hešovan
  isActive: true,
  hasCompletedOnboarding: true
};

// Kategorije
const CATEGORIES = [
  { id: DEMO_IDS.categories.topliNapici, name: 'Topli napici', sortOrder: 1 },
  { id: DEMO_IDS.categories.hladniNapici, name: 'Hladni napici', sortOrder: 2 },
  { id: DEMO_IDS.categories.hrana, name: 'Hrana', sortOrder: 3 },
  { id: DEMO_IDS.categories.deserti, name: 'Deserti', sortOrder: 4 },
  { id: DEMO_IDS.categories.alkohol, name: 'Alkoholna pića', sortOrder: 5 }
];

// Menu stavke - realistični podaci za kafić
const MENU_ITEMS = [
  // Topli napici
  {
    categoryId: DEMO_IDS.categories.topliNapici,
    name: 'Espresso',
    price: 150,
    aliases: ['espreso', 'kafa', 'kratka kafa'],
    modifiers: ['dupli', 'bez šećera', 'sa mlekom']
  },
  {
    categoryId: DEMO_IDS.categories.topliNapici,
    name: 'Kapućino',
    price: 250,
    aliases: ['cappuccino', 'kapucino'],
    modifiers: ['veliki', 'mali', 'bez šećera', 'sa sojinim mlekom']
  },
  {
    categoryId: DEMO_IDS.categories.topliNapici,
    name: 'Kafa sa mlekom',
    price: 180,
    aliases: ['bela kafa', 'kafa i mleko'],
    modifiers: ['bez šećera']
  },
  {
    categoryId: DEMO_IDS.categories.topliNapici,
    name: 'Čaj',
    price: 150,
    aliases: ['tea'],
    modifiers: ['sa limunom', 'sa medom', 'zeleni', 'crni', 'voćni']
  },
  {
    categoryId: DEMO_IDS.categories.topliNapici,
    name: 'Topla čokolada',
    price: 280,
    aliases: ['kakao', 'vruca cokolada'],
    modifiers: ['sa šlagom', 'bez šlaga']
  },

  // Hladni napici
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Coca-Cola',
    price: 200,
    aliases: ['kola', 'cola', 'koka kola'],
    modifiers: ['sa ledom', 'bez leda']
  },
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Fanta',
    price: 200,
    aliases: ['pomorandža'],
    modifiers: ['sa ledom']
  },
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Sprite',
    price: 200,
    aliases: ['sprajt'],
    modifiers: ['sa ledom']
  },
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Ceđena pomorandža',
    price: 350,
    aliases: ['sok od pomorandže', 'fresh'],
    modifiers: ['sa ledom']
  },
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Kisela voda',
    price: 150,
    aliases: ['mineralna', 'knjaz miloš'],
    modifiers: []
  },
  {
    categoryId: DEMO_IDS.categories.hladniNapici,
    name: 'Ledeni čaj',
    price: 220,
    aliases: ['ice tea'],
    modifiers: ['breskva', 'limun']
  },

  // Hrana
  {
    categoryId: DEMO_IDS.categories.hrana,
    name: 'Klub sendvič',
    price: 550,
    aliases: ['club sandwich', 'sendvic'],
    modifiers: ['bez majoneza', 'ekstra sir']
  },
  {
    categoryId: DEMO_IDS.categories.hrana,
    name: 'Cezar salata',
    price: 650,
    aliases: ['caesar', 'salata sa piletinom'],
    modifiers: ['bez dresinga', 'ekstra piletina']
  },
  {
    categoryId: DEMO_IDS.categories.hrana,
    name: 'Palačinke',
    price: 350,
    aliases: ['palacinke', 'crepes'],
    modifiers: ['sa nutellom', 'sa džemom', 'sa medom', 'sa sirom']
  },
  {
    categoryId: DEMO_IDS.categories.hrana,
    name: 'Tost',
    price: 300,
    aliases: ['toast', 'topli sendvič'],
    modifiers: ['sa šunkom', 'sa sirom', 'sa šunkom i sirom']
  },
  {
    categoryId: DEMO_IDS.categories.hrana,
    name: 'Pizza Margherita',
    price: 750,
    aliases: ['margarita', 'pica'],
    modifiers: ['ekstra sir', 'bez bosiljka']
  },

  // Deserti
  {
    categoryId: DEMO_IDS.categories.deserti,
    name: 'Čokoladna torta',
    price: 350,
    aliases: ['cokoladna torta', 'sacher'],
    modifiers: ['sa šlagom']
  },
  {
    categoryId: DEMO_IDS.categories.deserti,
    name: 'Cheesecake',
    price: 400,
    aliases: ['čizkejk', 'torta sa sirom'],
    modifiers: ['sa malinama', 'sa čokoladom']
  },
  {
    categoryId: DEMO_IDS.categories.deserti,
    name: 'Tiramisu',
    price: 420,
    aliases: ['tiramisu'],
    modifiers: []
  },
  {
    categoryId: DEMO_IDS.categories.deserti,
    name: 'Sladoled',
    price: 180,
    aliases: ['ice cream'],
    modifiers: ['čokolada', 'vanila', 'jagoda', 'sa šlagom']
  },

  // Alkohol
  {
    categoryId: DEMO_IDS.categories.alkohol,
    name: 'Pivo točeno',
    price: 280,
    aliases: ['pivo', 'krigle'],
    modifiers: ['0.3l', '0.5l']
  },
  {
    categoryId: DEMO_IDS.categories.alkohol,
    name: 'Pivo flaša',
    price: 250,
    aliases: ['lav', 'jelen', 'heineken'],
    modifiers: []
  },
  {
    categoryId: DEMO_IDS.categories.alkohol,
    name: 'Belo vino',
    price: 220,
    aliases: ['vino', 'chardonnay'],
    modifiers: ['čaša', 'flaša']
  },
  {
    categoryId: DEMO_IDS.categories.alkohol,
    name: 'Crno vino',
    price: 220,
    aliases: ['crveno vino', 'merlot', 'cabernet'],
    modifiers: ['čaša', 'flaša']
  }
];

// Stolovi
const TABLES = [
  { tableNumber: 'Sto 1', token: 'demo-sto-001' },
  { tableNumber: 'Sto 2', token: 'demo-sto-002' },
  { tableNumber: 'Sto 3', token: 'demo-sto-003' },
  { tableNumber: 'Sto 4', token: 'demo-sto-004' },
  { tableNumber: 'Sto 5', token: 'demo-sto-005' },
  { tableNumber: 'Bašta 1', token: 'demo-basta01' },
  { tableNumber: 'Bašta 2', token: 'demo-basta02' },
  { tableNumber: 'Bašta 3', token: 'demo-basta03' },
  { tableNumber: 'VIP 1', token: 'demo-vip-001' },
  { tableNumber: 'VIP 2', token: 'demo-vip-002' }
];

// Helper za random izbor iz niza
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper za random broj u opsegu
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generiši random narudžbinu
function generateOrder(menuItems, tables, daysAgo, hourOfDay, isVoice = false) {
  const table = randomChoice(tables);
  const numItems = randomInt(1, 4);
  const items = [];
  let total = 0;

  const usedItems = new Set();
  for (let i = 0; i < numItems; i++) {
    let item;
    do {
      item = randomChoice(menuItems);
    } while (usedItems.has(item.id));
    usedItems.add(item.id);

    const quantity = randomInt(1, 3);
    const note = Math.random() > 0.7 ? randomChoice(item.modifiers || []) : null;

    items.push({
      id: item.id,
      name: item.name,
      categoryId: item.categoryId,
      quantity,
      price: item.price,
      note
    });
    total += item.price * quantity;
  }

  // Kreiraj datum
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hourOfDay, randomInt(0, 59), randomInt(0, 59), 0);

  // Status - starije narudžbine su completed, ~5% cancelled
  let status = 'completed';
  let confirmedAt = null;
  let completedAt = null;

  // ~5% narudžbina su otkazane (za cancellation rate metriku)
  if (Math.random() < 0.05) {
    status = 'cancelled';
  } else if (daysAgo === 0) {
    // Današnje narudžbine - mix statusa
    const statuses = ['pending', 'confirmed', 'preparing', 'completed'];
    status = randomChoice(statuses);
  }

  if (status !== 'pending' && status !== 'cancelled') {
    confirmedAt = new Date(date.getTime() + randomInt(1, 5) * 60000);
  }
  if (status === 'completed') {
    // Prep time: 10-30 min za hranu, 5-15 min za piće
    const hasFood = items.some((i) => i.price > 300);
    const prepTime = hasFood ? randomInt(10, 30) : randomInt(5, 15);
    completedAt = new Date(confirmedAt.getTime() + prepTime * 60000);
  }

  // Voice transcript - simuliraj glasovnu narudžbinu
  let transcript = null;
  if (isVoice) {
    const itemNames = items.map((i) => {
      const qty = i.quantity > 1 ? `${i.quantity} ` : '';
      const note = i.note ? ` ${i.note}` : '';
      return `${qty}${i.name}${note}`;
    });
    transcript = `Želim ${itemNames.join(' i ')}, molim`;
  }

  return {
    tableId: table.id,
    items,
    total,
    status,
    transcript,
    createdAt: date,
    confirmedAt,
    completedAt
  };
}

async function seedDemo() {
  console.log('🌱 Starting demo seed...\n');

  // 1. Kreiraj ili ažuriraj demo restoran
  console.log('📍 Creating demo restaurant...');
  const passwordHash = await bcrypt.hash(DEMO_RESTAURANT.password, 10);

  const restaurant = await prisma.restaurant.upsert({
    where: { id: DEMO_IDS.restaurant },
    update: {
      name: DEMO_RESTAURANT.name,
      email: DEMO_RESTAURANT.email,
      passwordHash,
      isActive: DEMO_RESTAURANT.isActive,
      hasCompletedOnboarding: DEMO_RESTAURANT.hasCompletedOnboarding
    },
    create: {
      id: DEMO_IDS.restaurant,
      name: DEMO_RESTAURANT.name,
      slug: DEMO_RESTAURANT.slug,
      email: DEMO_RESTAURANT.email,
      passwordHash,
      isActive: DEMO_RESTAURANT.isActive,
      hasCompletedOnboarding: DEMO_RESTAURANT.hasCompletedOnboarding
    }
  });
  console.log(`   ✅ Restaurant: ${restaurant.name} (${restaurant.email})`);

  // 2. Obriši postojeće demo podatke (osim restorana)
  console.log('\n🧹 Cleaning existing demo data...');
  await prisma.order.deleteMany({ where: { restaurantId: DEMO_IDS.restaurant } });
  await prisma.waiterCall.deleteMany({ where: { restaurantId: DEMO_IDS.restaurant } });
  await prisma.table.deleteMany({ where: { restaurantId: DEMO_IDS.restaurant } });
  await prisma.menuItem.deleteMany({ where: { restaurantId: DEMO_IDS.restaurant } });
  await prisma.category.deleteMany({ where: { restaurantId: DEMO_IDS.restaurant } });
  console.log('   ✅ Cleaned');

  // 3. Kreiraj kategorije
  console.log('\n📁 Creating categories...');
  for (const cat of CATEGORIES) {
    await prisma.category.create({
      data: {
        id: cat.id,
        restaurantId: DEMO_IDS.restaurant,
        name: cat.name,
        sortOrder: cat.sortOrder
      }
    });
    console.log(`   ✅ ${cat.name}`);
  }

  // 4. Kreiraj menu stavke
  console.log('\n🍽️  Creating menu items...');
  const createdMenuItems = [];
  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const item = MENU_ITEMS[i];
    const created = await prisma.menuItem.create({
      data: {
        restaurantId: DEMO_IDS.restaurant,
        categoryId: item.categoryId,
        name: item.name,
        price: item.price,
        aliases: item.aliases,
        modifiers: item.modifiers,
        isAvailable: true,
        sortOrder: i
      }
    });
    createdMenuItems.push(created);
  }
  console.log(`   ✅ Created ${createdMenuItems.length} menu items`);

  // 5. Kreiraj stolove
  console.log('\n🪑 Creating tables...');
  const createdTables = [];
  for (const table of TABLES) {
    const created = await prisma.table.create({
      data: {
        restaurantId: DEMO_IDS.restaurant,
        tableNumber: table.tableNumber,
        token: table.token,
        isActive: true
      }
    });
    createdTables.push(created);
    console.log(`   ✅ ${table.tableNumber} (token: ${table.token})`);
  }

  // 6. Generiši narudžbine za poslednjih 30 dana
  console.log('\n📦 Generating orders...');
  const orders = [];

  // Poslednjih 30 dana
  for (let daysAgo = 30; daysAgo >= 0; daysAgo--) {
    // Broj narudžbina zavisi od dana (vikend ima više)
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    const numOrders = isWeekend ? randomInt(15, 25) : randomInt(8, 15);

    for (let i = 0; i < numOrders; i++) {
      // Peak hours: 10-14 i 18-22
      let hour;
      const rand = Math.random();
      if (rand < 0.3) {
        hour = randomInt(10, 14); // Ručak
      } else if (rand < 0.7) {
        hour = randomInt(18, 22); // Večera
      } else {
        hour = randomInt(8, 23); // Ostalo
      }

      // 70% voice, 30% text
      const isVoice = Math.random() < 0.7;

      const order = generateOrder(createdMenuItems, createdTables, daysAgo, hour, isVoice);
      orders.push({
        restaurantId: DEMO_IDS.restaurant,
        ...order
      });
    }
  }

  // Bulk insert narudžbina
  await prisma.order.createMany({ data: orders });
  console.log(`   ✅ Created ${orders.length} orders`);

  // Statistika
  const completedOrders = orders.filter((o) => o.status === 'completed').length;
  const voiceOrders = orders.filter((o) => o.transcript !== null).length;
  const totalRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);

  console.log('\n📊 Demo Statistics:');
  console.log(`   Orders: ${orders.length} total, ${completedOrders} completed`);
  console.log(`   Voice: ${voiceOrders} (${Math.round((voiceOrders / orders.length) * 100)}%)`);
  console.log(`   Revenue: ${totalRevenue.toLocaleString()} din`);

  // 7. Dodaj par pending waiter calls za demo
  console.log('\n🔔 Creating waiter calls...');
  const pendingCalls = [
    { tableId: createdTables[0].id, message: 'Molim račun' },
    { tableId: createdTables[2].id, message: null }
  ];

  for (const call of pendingCalls) {
    await prisma.waiterCall.create({
      data: {
        restaurantId: DEMO_IDS.restaurant,
        tableId: call.tableId,
        message: call.message,
        status: 'pending'
      }
    });
  }
  console.log(`   ✅ Created ${pendingCalls.length} pending waiter calls`);

  console.log('\n✨ Demo seed completed!');
  console.log('\n📝 Login credentials:');
  console.log(`   Email: ${DEMO_RESTAURANT.email}`);
  console.log(`   Password: ${DEMO_RESTAURANT.password}`);
  console.log(`\n🔗 Guest order URL: /o/demo-sto-001`);
}

async function main() {
  try {
    await seedDemo();
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
