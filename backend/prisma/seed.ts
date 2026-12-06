import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';


// Configuration du pool pour Render :
// - idleTimeoutMillis bas (10s) pour jeter vite les connexions mortes.
// - maxLifetimeSeconds bas (30s) pour forcer le renouvellement.
// - max: 5 pour limiter le nombre de connexions simultanées.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
   ssl: {
    rejectUnauthorized: false, // <-- Ajoute cette ligne cruciale
  },
  idleTimeoutMillis: 10_000,
  maxLifetimeSeconds: 30,
  max: 5,
 });
const prisma = new PrismaClient({ adapter });


// Petit utilitaire pour réessayer en cas de coupure P1017
async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      if (error.code === 'P1017' && attempt < maxAttempts) {
        console.warn(`⚠️ Connexion perdue (tentative ${attempt}/${maxAttempts}), on réessaie...`);
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Attendre 1s
        continue;
      }
      throw error;
    }
  }
  throw new Error('Impossible après plusieurs tentatives');
}

const clients = [
  {
    phone: '+243993233514',
    fullName: 'Jean Kabila',
    prefs: {
      favoriteDishes: ['Poulet mayo', 'Fufu poisson'],
      favoriteDrinks: ['Primus'],
      allergies: 'arachides',
      preferredTime: '19h-21h',
      typicalPartySize: 2,
      birthday: new Date('1990-03-15'),
    },
  },
  {
    phone: '+243812345678',
    fullName: 'Marie Uwase',
    prefs: {
      favoriteDishes: ['Poulet mayo', 'Salade fraiche'],
      favoriteDrinks: ['Fanta orange', 'Eau minerale'],
      allergies: 'fruits de mer',
      preferredTime: '12h-14h',
      typicalPartySize: 4,
      birthday: new Date('1985-07-22'),
    },
  },
  {
    phone: '+243755551234',
    fullName: 'Patrick Mwamba',
    prefs: {
      favoriteDishes: ['Poulet mayo', 'Fufu poisson', 'Brochettes'],
      favoriteDrinks: ['Primus', 'Skoll'],
      preferredTime: '20h-23h',
      typicalPartySize: 6,
      birthday: new Date('1978-11-08'),
    },
  },
  {
    phone: '+243970001122',
    fullName: 'Grace Bahati',
    prefs: {
      favoriteDishes: ['Poulet mayo', 'Salade fraiche', 'Brochettes'],
      favoriteDrinks: ['Jus de passion', 'Eau minerale'],
      allergies: 'gluten',
      preferredTime: '18h-20h',
      typicalPartySize: 3,
      birthday: new Date('1992-05-30'),
    },
  },
  {
    phone: '+243851112233',
    fullName: 'David Kalala',
    prefs: {
      favoriteDishes: ['Fufu poisson', 'Brochettes'],
      favoriteDrinks: ['Primus'],
      preferredTime: '21h-23h',
      typicalPartySize: 8,
      birthday: new Date('1980-01-12'),
    },
  },
  {
    phone: '+243823334455',
    fullName: 'Sarah Nsimba',
    prefs: {
      favoriteDishes: ['Poulet mayo', 'Salade fraiche'],
      favoriteDrinks: ['Coca-Cola', 'Fanta orange'],
      allergies: 'lactose',
      preferredTime: '12h-13h',
      typicalPartySize: 2,
      birthday: new Date('1995-09-18'),
    },
  },
];

async function seedAdmin() {
  const adminEmail = 'admin@residence.com';
  const defaultPassword = 'admin123';
  
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        fullName: 'Christian Musafiri',
        role: 'ADMIN',
      },
    });
    console.log('👤 Admin créé : admin@residence.com / admin123');
  } else {
    console.log('👤 Admin existe déjà.');
  }
}

async function main() {
  console.log('🌱 Seed en cours...');
  for (const c of clients) {
    const client = await prisma.client.upsert({
      where: { phone: c.phone },
      create: { phone: c.phone, fullName: c.fullName },
      update: { fullName: c.fullName },
    });

        await withRetry(() =>
      prisma.clientPreference.upsert({
        where: { clientId: client.id },
        create: { clientId: client.id, ...c.prefs, updatedBy: 'seed' },
        update: { ...c.prefs, updatedBy: 'seed' },
      })
    );
    
    console.log(`  ✓ ${c.fullName} (${c.phone})`);
  }

    await seedAdmin();

  console.log('✅ Seed terminé. 6 clients avec préférences.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());