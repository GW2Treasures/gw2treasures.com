import Link from 'next/link';
import { DiffLayout, DiffLayoutHeader, DiffLayoutRow } from '@/components/Layout/DiffLayout';
import { EntityIcon } from '@/components/Entity/EntityIcon';
import { parseIcon } from '@/lib/parseIcon';
import { FormatDate } from '@/components/Format/FormatDate';
import { Fact } from '@/components/Skill/SkillFact';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { Separator } from '@gw2treasures/ui/components/Layout/Separator';
import { Json } from '@/components/Format/Json';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { database } from '@/lib/database';
import { cache } from '@/lib/cache';
import { createMetadata } from '@/lib/metadata';
import type { Skill } from '@gw2api/types/data/skill';
import { Gw2Markup } from '@/components/Format/Gw2Markup';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getRevisions = cache(async (idA: string, idB: string) => {
  const db = await database();
  const [a, b] = await Promise.all([
    db?.revision.findUnique({ where: { id: idA }}),
    db?.revision.findUnique({ where: { id: idB }}),
  ]);

  if(!a || !b || a.entity !== 'Skill' || b.entity !== 'Skill') {
    notFound();
  }

  return { a, b };
}, ['skill-revisions-compare']);

async function SkillDiffPage({ params }: PageProps<'/[language]/skill/diff/[a]/[b]'>) {
  const { a: paramA, b: paramB } = await params;

  const idA = paramA.toString();
  const idB = paramB.toString();

  const { a, b } = await getRevisions(idA, idB);

  const dataA: Skill = JSON.parse(a.data);
  const dataB: Skill = JSON.parse(b.data);

  const iconA = parseIcon(dataA.icon);
  const iconB = parseIcon(dataB.icon);

  const factsDiff = diffFacts(dataA.facts, dataB.facts);
  const traitedFactsDiff = diffFacts(dataA.traited_facts, dataB.traited_facts);

  return (
    <DiffLayout>
      <DiffLayoutHeader icons={[
        iconA && <EntityIcon type="skill" icon={iconA} size={48}/>,
        iconB && <EntityIcon type="skill" icon={iconB} size={48}/>,
      ]} title={[
        dataA.name,
        dataB.name,
      ]} subtitle={[
        <Fragment key="a"><FormatDate date={a.createdAt}/> (<Link href={`/build/${a.buildId}`}>Build {a.buildId}</Link>) ▪ <Link href={`/skill/${dataA.id}/${a.id}`}>View revision</Link></Fragment>,
        <Fragment key="b"><FormatDate date={b.createdAt}/> (<Link href={`/build/${b.buildId}`}>Build {b.buildId}</Link>) ▪ <Link href={`/skill/${dataB.id}/${b.id}`}>View revision</Link></Fragment>,
      ]}/>

      {dataA.id !== dataB.id && (
        <div style={{ padding: 16, paddingBottom: 0 }}>
          <Notice>You are comparing two different skills</Notice>
        </div>
      )}

      {a.createdAt > b.createdAt && (
        <div style={{ padding: 16, paddingBottom: 0 }}>
          <Notice>You are comparing an old version against a newer version. <Link href={`/skill/diff/${b.id}/${a.id}`}>Switch around</Link></Notice>
        </div>
      )}

      <DiffLayoutRow changed={dataA.description !== dataB.description}
        left={<Gw2Markup markup={dataA.description} as="p"/>}
        right={<Gw2Markup markup={dataB.description} as="p"/>}/>

      {factsDiff.map(({ left, right }, index) => {
        // eslint-disable-next-line react/no-array-index-key
        return (<DiffLayoutRow key={index} left={left && <Fact fact={left}/>} right={right && <Fact fact={right}/>}/>);
      })}
      {factsDiff.length > 0 && traitedFactsDiff.length > 0 && (
        <DiffLayoutRow left={<Separator/>} right={<Separator/>}/>
      )}
      {traitedFactsDiff.map(({ left, right }, index) => {
        // eslint-disable-next-line react/no-array-index-key
        return (<DiffLayoutRow key={index} left={left && <Fact fact={left}/>} right={right && <Fact fact={right}/>}/>);
      })}
      <DiffLayoutRow left={<Separator/>} right={<Separator/>}/>
      <DiffLayoutRow left={<Json data={dataA} borderless/>} right={<Json data={dataB} borderless/>} changed/>
    </DiffLayout>
  );
}

function diffFacts<T>(left: T[] | undefined, right: T[] | undefined): { left?: T, right?: T }[] {
  if(left === undefined) {
    if(right === undefined) {
      return [];
    }

    return right.map((right) => ({ right }));
  }
  if(right === undefined) {
    return left.map((left) => ({ left }));
  }

  let leftIndex = 0;
  let rightIndex = 0;
  const diff: { left?: T, right?: T }[] = [];

  const leftData = left.map((value) => JSON.stringify(value));
  const rightData = right.map((value) => JSON.stringify(value));

  while(leftIndex < left.length && rightIndex < right.length) {
    if(leftData[leftIndex] === rightData[rightIndex]) {
      diff.push({ left: left[leftIndex], right: right[rightIndex] });
      leftIndex++;
      rightIndex++;
    } else {
      // check if we find the matching element later on the right
      let foundRight = false;
      for(let i = rightIndex + 1; i < right.length; i++) {
        if(leftData[leftIndex] === rightData[i]) {
          for(; rightIndex < i; rightIndex++) {
            diff.push({ right: right[rightIndex] });
          }
          diff.push({ left: left[leftIndex], right: right[rightIndex] });
          leftIndex++;
          rightIndex++;
          foundRight = true;
          break;
        }
      }

      if(!foundRight) {
        diff.push({ left: left[leftIndex] });
        leftIndex++;
      }
    }
  }

  // push remaining objects
  for(; leftIndex < left.length; leftIndex++) {
    diff.push({ left: left[leftIndex] });
  }
  for(; rightIndex < right.length; rightIndex++) {
    diff.push({ right: right[rightIndex] });
  }

  return diff;
}

export default SkillDiffPage;

export const generateMetadata = createMetadata({
  title: 'Compare Skills',
  robots: { index: false }
});
