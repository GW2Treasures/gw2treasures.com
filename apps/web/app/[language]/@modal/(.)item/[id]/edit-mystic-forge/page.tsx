import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Modal } from './modal';
import { EditMysticForge } from '@/app/[language]/item/[id]/edit-mystic-forge/EditMysticForge';
import type { EditMysticForgePageProps } from '@/app/[language]/item/[id]/edit-mystic-forge/page';
import { Suspense } from 'react';
import { createMetadata } from '@/lib/metadata';

export default function EditMysticForgePage({ params, searchParams }: EditMysticForgePageProps) {
  // the modal reads the pathname, which is only known at runtime for the dynamic `[id]`.
  // This route only renders when intercepting a client navigation, where the pathname is available immediately.
  return (
    <Suspense>
      <Modal title={<Suspense fallback={<Skeleton width={240}/>}><EditMysticForgeTitle searchParams={searchParams}/></Suspense>}>
        <Suspense fallback={<Skeleton/>}>
          <EditMysticForgeContent params={params} searchParams={searchParams}/>
        </Suspense>
      </Modal>
    </Suspense>
  );
}

async function EditMysticForgeTitle({ searchParams }: Pick<EditMysticForgePageProps, 'searchParams'>) {
  const { recipe } = await searchParams;

  return recipe ? 'Edit Mystic Forge Recipe' : 'Add Mystic Forge Recipe';
}

async function EditMysticForgeContent({ params, searchParams }: EditMysticForgePageProps) {
  const { id } = await params;
  const { recipe } = await searchParams;

  return (
    <EditMysticForge outputItemId={Number(id)} recipeId={Array.isArray(recipe) ? recipe[0] : recipe}/>
  );
}

export const generateMetadata = createMetadata({
  title: 'Edit Mystic Forge'
});
