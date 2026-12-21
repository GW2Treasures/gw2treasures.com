import { db } from '@/lib/prisma';
import { getAlternateUrls } from '@/lib/url';
import type { Language } from '@gw2treasures/database';

interface SitemapEntry {
  url: string | URL,
  lastmod?: Date,
  alternates?: {
    lang: string,
    href: string | URL,
  }[],
}

interface Sitemap {
  getCount(): number | Promise<number>,
  getEntries(language: Language, skip: number, take: number): SitemapEntry[] | Promise<SitemapEntry[]>,
}

export const pageSize = 20_000;

export const sitemaps: Record<string, Sitemap> = {
  'items': {
    getCount() {
      return db.item.count();
    },

    async getEntries(language, skip, take) {
      const items = await db.item.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(items.map((item) => getEntryForUrl(
        language,
        `/item/${item.id}`,
        { lastmod: item.updatedAt }
      )));

    }
  },
  'skills': {
    getCount() {
      return db.skill.count();
    },

    async getEntries(language, skip, take) {
      const skills = await db.skill.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(skills.map((skill) => getEntryForUrl(
        language,
        `/skill/${skill.id}`,
        { lastmod: skill.updatedAt }
      )));

    }
  },
  'traits': {
    getCount() {
      return db.trait.count();
    },

    async getEntries(language, skip, take) {
      const traits = await db.trait.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(traits.map((trait) => getEntryForUrl(
        language,
        `/traits/${trait.id}`,
        { lastmod: trait.updatedAt }
      )));

    }
  },
  'professions': {
    getCount() {
      return db.profession.count();
    },

    async getEntries(language, skip, take) {
      const professions = await db.profession.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(professions.map((profession) => getEntryForUrl(
        language,
        `/professions/${profession.id}`,
        { lastmod: profession.updatedAt }
      )));
    }
  },
  'achievements': {
    getCount() {
      return db.achievement.count();
    },

    async getEntries(language, skip, take) {
      const achievements = await db.achievement.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(achievements.map((achievement) => getEntryForUrl(
        language,
        `/achievement/${achievement.id}`,
        { lastmod: achievement.updatedAt }
      )));
    }
  },
  'achievement-categories': {
    getCount() {
      return db.achievementCategory.count();
    },

    async getEntries(language, skip, take) {
      const achievementCategories = await db.achievementCategory.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(achievementCategories.map((category) => getEntryForUrl(
        language,
        `/achievement/category/${category.id}`,
        { lastmod: category.updatedAt }
      )));
    }
  },
  'builds': {
    getCount() {
      return db.build.count();
    },

    async getEntries(language, skip, take) {
      const builds = await db.build.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(builds.map((build) => getEntryForUrl(language, `/build/${build.id}`, { lastmod: build.updatedAt })));
    }
  },
  'currencies': {
    getCount() {
      return db.currency.count();
    },

    async getEntries(language, skip, take) {
      const currencies = await db.currency.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(currencies.map((currency) => getEntryForUrl(language, `/currency/${currency.id}`, { lastmod: currency.updatedAt })));
    }
  },
  'skins': {
    getCount() {
      return db.skin.count();
    },

    async getEntries(language, skip, take) {
      const skins = await db.skin.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(skins.map((skin) => getEntryForUrl(language, `/skin/${skin.id}`, { lastmod: skin.updatedAt })));
    }
  },
  'minis': {
    getCount() {
      return db.mini.count();
    },

    async getEntries(language, skip, take) {
      const minis = await db.mini.findMany({ skip, take, select: { id: true, updatedAt: true }});

      return Promise.all(minis.map((mini) => getEntryForUrl(language, `/minis/${mini.id}`, { lastmod: mini.updatedAt })));
    }
  },
  'static': {
    getCount() {
      // always returning 1 is okay because 1 page will always be enough for all static pages
      return 1;
    },

    getEntries(language) {
      return Promise.all([
        '/',
        '/about',
        '/status',
        '/status/jobs',
        '/status/api',
        '/dev',
        '/dev/icons',
        '/dev/api',
        '/login',
        '/review',
        '/item/empty-containers',
        '/achievement/uncategorized',
        '/incursive-investigation',

        // wizards vault
        '/wizards-vault',
        '/wizards-vault/objectives',
        '/wizards-vault/rewards',

        // homestead
        '/homestead/nodes',
        '/homestead/garden-plots',
        '/homestead/cats',
        '/homestead/decorations',
        '/homestead/materials',
        '/homestead/glyphs',

        // wardrobe
        '/skins',
        '/outfits',
        '/colors',
        '/gliders',
        '/minis',

        // professions
        '/professions',
        '/skills',

        // instances
        '/fractals',
        '/raids',
        '/dungeons',

        // festivals
        '/festival/wintersday',
        '/festival/wintersday/achievements',
        '/festival/wintersday/skins',
        '/festival/wintersday/minis',
        '/festival/wintersday/wizards-vault',
        '/festival/lunar-new-year',
        '/festival/lunar-new-year/achievements',
        '/festival/lunar-new-year/skins',
        '/festival/lunar-new-year/minis',
        '/festival/lunar-new-year/wizards-vault',
        '/festival/super-adventure',
        '/festival/super-adventure/box',
        '/festival/super-adventure/achievements',
        '/festival/super-adventure/skins',
        '/festival/super-adventure/minis',
        '/festival/super-adventure/wizards-vault',
        '/festival/dragon-bash',
        '/festival/dragon-bash/achievements',
        '/festival/dragon-bash/skins',
        '/festival/dragon-bash/minis',
        '/festival/dragon-bash/wizards-vault',
        '/festival/four-winds',
        '/festival/four-winds/achievements',
        '/festival/four-winds/skins',
        '/festival/four-winds/minis',
        '/festival/four-winds/wizards-vault',
        '/festival/four-winds/zephyrite-box',
        '/festival/halloween',
        '/festival/halloween/achievements',
        '/festival/halloween/skins',
        '/festival/halloween/minis',
        '/festival/halloween/wizards-vault',
        '/bonus-event/evon-gnashblades-birthday',

        // legendary armory
        '/legendary/weapons',
        '/legendary/armor',
        '/legendary/trinkets',
        '/legendary/relics',
      ].map((page) => getEntryForUrl(language, page)));
    }
  }
};

async function getEntryForUrl(currentLanguage: Language, pathname: string, additionalProps: Omit<SitemapEntry, 'url' | 'alternates'> = {}): Promise<SitemapEntry> {
  const alternates = await getAlternateUrls(pathname, currentLanguage);

  return {
    url: alternates.canonical,
    alternates: Object.entries(alternates.languages).map(([lang, href]) => ({ lang, href })),
    ...additionalProps
  };
}

export const getSitemapsForType = (baseUrl: string) => async (type: keyof typeof sitemaps) => {
  const count = await sitemaps[type].getCount();

  const pageCount = Math.ceil(count / pageSize);
  const pages = Array(pageCount).fill(undefined);

  const sitemapXml = pages
    .map((_, page) => `<sitemap><loc>${baseUrl}/${type}/${page}</loc></sitemap>`)
    .join('');

  return sitemapXml;
};

