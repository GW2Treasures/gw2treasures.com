import type { Language } from '@gw2treasures/database';
import DetailLayout from '@/components/Layout/DetailLayout';
import { database } from '@/lib/database';
import { compareLocalizedName, localizedName } from '@/lib/localizedName';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Json } from '@/components/Format/Json';
import { Tip } from '@gw2treasures/ui/components/Tip/Tip';
import { notFound } from 'next/navigation';
import { Icon } from '@gw2treasures/ui';
import { RemovedFromApiNotice } from '@/components/Notice/RemovedFromApiNotice';
import { achievementTableInclude } from '@/components/Achievement/AchievementTable.data';
import { cache } from '@/lib/cache';
import { AchievementTable } from '@/components/Achievement/AchievementTable';
import { Breadcrumb, BreadcrumbItem } from '@/components/Breadcrumb/Breadcrumb';
import { getLanguage, getTranslate } from '@/lib/translate';
import { createMetadata } from '@/lib/metadata';
import { incursiveInvestigationAchievementCategoryIds, IncursiveInvestigationBanner } from '@/app/[language]/incursive-investigation/Banner';
import type { AchievementCategory } from '@gw2api/types/data/achievement-category';
import { PageView } from '@/components/PageView/PageView';

export type AchievementCategoryPageProps = PageProps<'/[language]/achievement/category/[id]'>;

const getAchievementCategory = cache(async (id: number, language: Language) => {
  const db = await database();
  const [achievementCategory, revision] = await Promise.all([
    db.achievementCategory.findUnique({
      where: { id },
      include: {
        icon: true,
        achievements: { include: achievementTableInclude },
        achievementGroup: true,
      }
    }),
    db.revision.findFirst({ where: { [`currentAchievementCategory_${language}`]: { id }}})
  ]);

  if(!achievementCategory || !revision) {
    notFound();
  }

  return { achievementCategory, revision };
}, ['achievement-category'], { revalidate: 60 });

async function AchievementCategoryPage({ params }: AchievementCategoryPageProps) {
  const language = await getLanguage();
  const { id } = await params;
  const achievementCategoryId = Number(id);

  if(isNaN(achievementCategoryId)) {
    notFound();
  }

  const { achievementCategory, revision } = await getAchievementCategory(achievementCategoryId, language);

  const data: AchievementCategory<undefined> = JSON.parse(revision.data);

  const achievements = achievementCategory.achievements.sort(compareLocalizedName(language));
  const [currentAchievements, historicAchievements] = achievements.reduce<[typeof achievements, typeof achievements]>(
    ([current, historic], achievement) => achievement.historic
      ? [current, [...historic, achievement]]
      : [[...current, achievement], historic],
    [[], []]
  );

  const t = getTranslate(language);

  return (
    <DetailLayout
      color={achievementCategory.icon?.color ?? undefined}
      title={data.name}
      icon={achievementCategory.icon}
      breadcrumb={(
        <Breadcrumb>
          <BreadcrumbItem href="/achievement" name={t('navigation.achievements')}/>
          {achievementCategory?.achievementGroup ? <BreadcrumbItem href={`/achievement#${achievementCategory.achievementGroup.id}`} name={localizedName(achievementCategory.achievementGroup, language)}/> : <BreadcrumbItem name="Unknown Group"/>}
        </Breadcrumb>
      )}
    >
      {achievementCategory.removedFromApi && (
        <RemovedFromApiNotice type="achievement category"/>
      )}

      {incursiveInvestigationAchievementCategoryIds.includes(achievementCategoryId) && (
        <IncursiveInvestigationBanner/>
      )}

      {data.description && (
        <p>{data.description}</p>
      )}

      <AchievementTable
        language={language}
        achievements={currentAchievements}
        headline="Achievements"
        headlineId="achievements"/>

      {historicAchievements.length > 0 && (
        <AchievementTable
          language={language}
          achievements={historicAchievements}
          collapsed
          headline={<>Historic <Tip tip="Historic achievements have either been removed from the game or are part of a rotation."><Icon icon="info"/></Tip></>}
          headlineId="historic"/>
      )}

      <Headline id="data">Data</Headline>
      <Json data={data}/>

      <PageView page="achievement/category" pageId={achievementCategoryId}/>
    </DetailLayout>
  );
}

export default AchievementCategoryPage;

export const generateMetadata = createMetadata<AchievementCategoryPageProps>(async ({ params }) => {
  const db = await database();
  const language = await getLanguage();
  const { id: idParam } = await params;
  const id = Number(idParam);

  const achievementCategory = await db.achievementCategory.findUnique({
    where: { id },
    select: { name_de: true, name_en: true, name_es: true, name_fr: true }
  });

  if(!achievementCategory) {
    notFound();
  }

  return {
    title: localizedName(achievementCategory, language)
  };
});
