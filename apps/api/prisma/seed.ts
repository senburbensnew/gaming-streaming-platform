import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Fortnite', slug: 'fortnite', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/33214_IGDB-285x380.jpg' },
  { name: 'Minecraft', slug: 'minecraft', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/27471_IGDB-285x380.jpg' },
  { name: 'League of Legends', slug: 'league-of-legends', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/21779_IGDB-285x380.jpg' },
  { name: 'Valorant', slug: 'valorant', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/516575_IGDB-285x380.jpg' },
  { name: 'Counter-Strike 2', slug: 'counter-strike-2', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/32399_IGDB-285x380.jpg' },
  { name: 'Apex Legends', slug: 'apex-legends', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/511224_IGDB-285x380.jpg' },
  { name: 'Grand Theft Auto V', slug: 'gta-v', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/32982_IGDB-285x380.jpg' },
  { name: 'Overwatch 2', slug: 'overwatch-2', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/515025_IGDB-285x380.jpg' },
  { name: 'Just Chatting', slug: 'just-chatting', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/509658-285x380.jpg' },
  { name: 'World of Warcraft', slug: 'world-of-warcraft', coverUrl: 'https://static-cdn.jtvnw.net/ttv-boxart/18122_IGDB-285x380.jpg' },
];

async function main() {
  console.log('Seeding categories...');
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`Seeded ${categories.length} categories.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
