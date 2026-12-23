import { PageLayout } from '@/components/Layout/PageLayout';
import { SubmitButton } from '@gw2treasures/ui/components/Form/Buttons/SubmitButton';
import { Label } from '@gw2treasures/ui/components/Form/Label';
import { TextInput } from '@gw2treasures/ui/components/Form/TextInput';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { database } from '@/lib/database';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/getUser';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import Link from 'next/link';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { Form, type FormState } from '@gw2treasures/ui/components/Form/Form';
import { getLoginUrlWithReturnTo } from '@/lib/login-url';
import { cache, Suspense } from 'react';
import { reauthorize } from '@/components/Gw2Api/reauthorize';
import { Scope } from '@gw2me/client';
import { createMetadata } from '@/lib/metadata';

async function createApplication(_: FormState, data: FormData): Promise<FormState> {
  'use server';
  const db = await database();

  const name = data.get('name');

  if(typeof name !== 'string' || name.trim().length < 2) {
    return { error: 'Invalid name.' };
  }

  const { user, email } = await getUserAndEmail();

  if(!user) {
    return { error: 'Not logged in.' };
  }

  if(!email?.email || !email.emailVerified) {
    return { error: 'Verified email required.' };
  }

  const application = await db.application.create({
    data: {
      name: name.trim(),
      apiKey: crypto.randomUUID(),
      ownerId: user.id,
    }
  });

  redirect(`/dev/app/${application.id}`);
}

const getUserAndEmail = cache(async function getUserAndEmail() {
  const db = await database();
  const user = await getUser();
  const email = user ? await db.user.findUnique({ where: { id: user.id }, select: { email: true, emailVerified: true }}) : undefined;

  return { user, email };
});

export default function DevAppCreatePage() {
  return (
    <PageLayout>
      <Headline id="create">Create Application</Headline>

      <Suspense>
        <LoginNotice/>
      </Suspense>

      <p>
        You can create applications to access gw2treasures.com APIs.
      </p>

      <Suspense fallback={<CreateApplicationForm loading/>}>
        <AsyncCreateApplicationForm/>
      </Suspense>
    </PageLayout>
  );
}

async function LoginNotice() {
  const { user, email } = await getUserAndEmail();

  if(!user) {
    return (
      <Notice type="warning">You need to <Link href={await getLoginUrlWithReturnTo([Scope.Email])}>Login</Link> to create applications.</Notice>
    );
  }

  if(!email?.emailVerified) {
    return (
      <form action={reauthorize.bind(null, [Scope.Email], 'consent')}>
        <Notice type="warning">You need to add a verified email address on gw2.me and authorize gw2treasures.com in order to create applications. <SubmitButton icon="gw2me-outline">Authorize</SubmitButton></Notice>
      </form>
    );
  }

  return null;
}

async function AsyncCreateApplicationForm() {
  const { user, email } = await getUserAndEmail();

  return <CreateApplicationForm disabled={!user || !email?.emailVerified}/>;
}

// rendered disabled while loading, or if the user is not allowed to create applications
function CreateApplicationForm({ loading = false, disabled = loading }: { loading?: boolean, disabled?: boolean }) {
  const fields = (
    <>
      <Label label="Name">
        <TextInput name="name" disabled={disabled}/>
      </Label>
      <FlexRow>
        <SubmitButton type="submit" icon={loading ? 'loading' : 'add'} disabled={disabled}>Create Application</SubmitButton>
      </FlexRow>
    </>
  );

  return disabled ? fields : <Form action={createApplication}>{fields}</Form>;
}

export const generateMetadata = createMetadata({
  title: 'Create Application'
});
