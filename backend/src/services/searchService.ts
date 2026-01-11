import prisma from '../config/prisma';
import { getCache, setCache } from '../config/redis';

export const searchAll = async (keyword: string, type?: string) => {
  const query = keyword.trim();
  if (!query) return [];
  const cacheKey = `search:${type || 'all'}:${query.toLowerCase()}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const includeTypes = type ? [type] : ['course', 'science', 'news', 'product', 'competition', 'activity'];

  const results = [] as Array<{ type: string; id: number; title: string; excerpt?: string }>;

  if (includeTypes.includes('course')) {
    const courses = await prisma.course.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(
      ...courses.map((course) => ({ type: 'course', id: course.id, title: course.title }))
    );
  }

  if (includeTypes.includes('science')) {
    const contents = await prisma.scienceContent.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(
      ...contents.map((content) => ({ type: 'science', id: content.id, title: content.title }))
    );
  }

  if (includeTypes.includes('news')) {
    const news = await prisma.news.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(...news.map((item) => ({ type: 'news', id: item.id, title: item.title })));
  }

  if (includeTypes.includes('product')) {
    const products = await prisma.product.findMany({
      where: { name: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(
      ...products.map((product) => ({ type: 'product', id: product.id, title: product.name }))
    );
  }

  if (includeTypes.includes('competition')) {
    const competitions = await prisma.competition.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(
      ...competitions.map((comp) => ({ type: 'competition', id: comp.id, title: comp.title }))
    );
  }

  if (includeTypes.includes('activity')) {
    const activities = await prisma.activity.findMany({
      where: { title: { contains: query, mode: 'insensitive' } },
      take: 10
    });
    results.push(
      ...activities.map((activity) => ({ type: 'activity', id: activity.id, title: activity.title }))
    );
  }

  await setCache(cacheKey, JSON.stringify(results), 30);
  return results;
};

export const getSuggestions = async (keyword: string) => {
  const results = await searchAll(keyword);
  return results.slice(0, 8).map((result) => result.title);
};
