import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { PageLayout } from '@/components/Layout/PageLayout';
import { getUser } from '@/lib/getUser';
import { database } from '@/lib/database';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { CopyButton } from '@gw2treasures/ui/components/Form/Buttons/CopyButton';
import { Label } from '@gw2treasures/ui/components/Form/Label';
import { TextInput } from '@gw2treasures/ui/components/Form/TextInput';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { notFound, redirect } from 'next/navigation';
import { getLoginUrlWithReturnTo } from '@/lib/login-url';
import { Form } from '@gw2treasures/ui/components/Form/Form';
import Link from 'next/link';
import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import { deleteApplication, saveApplication, updateOrigins } from './actions';
import { createMetadata } from '@/lib/metadata';
import { cache, Suspense, type ReactNode } from 'react';
import { Skeleton } from '@/components/Skeleton/Skeleton';

const getApplication = cache(async function getApplication(id: string) {
  const db = await database();
  const user = await getUser();

  if(!user) {
    redirect(await getLoginUrlWithReturnTo());
  }

  const application = await db.application.findUnique({
    where: { id, ownerId: user.id }
  });

  if(!application) {
    notFound();
  }

  return application;
});

type Application = Awaited<ReturnType<typeof getApplication>>;

type DevAppPageProps = PageProps<'/[language]/dev/app/[id]'>;

export default function DevAppPage({ params }: DevAppPageProps) {
  const application = params.then(({ id }) => getApplication(id));

  return (
    <PageLayout toc>
      <Headline id="application">
        <Suspense fallback={<Skeleton width={240}/>}>
          <Await promise={application}>{({ name }) => name}</Await>
        </Suspense>
      </Headline>

      <Suspense fallback={<ApplicationForm/>}>
        <Await promise={application}>{(application) => <ApplicationForm application={application}/>}</Await>
      </Suspense>

      <Headline id="api-key">API Key</Headline>
      <p>
        Use this API key to access the <Link href="/dev/api">gw2treasures.com API</Link>.
        It is okay to include this API key in native/mobile apps or client-side web applications.
      </p>

      <Suspense fallback={<ApiKey/>}>
        <Await promise={application}>{(application) => <ApiKey application={application}/>}</Await>
      </Suspense>

      <Headline id="origins">Origins</Headline>
      <p>
        To access the gw2treasures.com API directly from a web browser, you&apos;ll need to register
        the <ExternalLink href="https://developer.mozilla.org/en-US/docs/Glossary/Origin">origins</ExternalLink> your
        application uses. This is not required if you are making requests from a server-side environment
        without <ExternalLink href="https://developer.mozilla.org/en-US/docs/Glossary/CORS">CORS</ExternalLink> restrictions.
      </p>

      <Suspense fallback={<Origins/>}>
        <Await promise={application}>{(application) => <Origins application={application}/>}</Await>
      </Suspense>
    </PageLayout>
  );
}

async function Await<T>({ promise, children }: { promise: Promise<T>, children: (value: T) => ReactNode }) {
  return children(await promise);
}

// The components below render disabled while the application is loading

function ApplicationForm({ application }: { application?: Application }) {
  const fields = (
    <>
      <Label label="Name">
        <TextInput defaultValue={application?.name} name="name" disabled={!application}/>
      </Label>

      <FlexRow>
        <Button type="submit" disabled={!application}>Save</Button>
        <Button intent="delete" icon="delete" type="submit" disabled={!application} formAction={application && deleteApplication.bind(null, application.id)}>
          Delete Application
        </Button>
      </FlexRow>
    </>
  );

  return application
    ? <Form action={saveApplication.bind(null, application.id)}>{fields}</Form>
    : fields;
}

function ApiKey({ application }: { application?: Application }) {
  return (
    <Label label="API Key">
      <TextInput value={application?.apiKey ?? ''} readOnly disabled={!application}/>
      {application
        ? <CopyButton copy={application.apiKey} icon="copy">Copy</CopyButton>
        : <Button icon="copy" disabled>Copy</Button>}
    </Label>
  );
}

function Origins({ application }: { application?: Application }) {
  const table = (
    <Table>
      <thead>
        <tr>
          <Table.HeaderCell>Origin</Table.HeaderCell>
          <Table.HeaderCell small>Actions</Table.HeaderCell>
        </tr>
      </thead>
      <tbody>
        {application ? application.origins.map((origin) => (
          <tr key={origin}>
            <th>{origin}</th>
            <td><Button type="submit" name="delete" value={origin}>Delete</Button></td>
          </tr>
        )) : (
          <tr>
            <th><Skeleton/></th>
            <td><Button disabled>Delete</Button></td>
          </tr>
        )}
        <tr>
          <td><FlexRow><TextInput name="origin" disabled={!application}/></FlexRow></td>
          <td><Button type="submit" icon="add" disabled={!application}>Add Origin</Button></td>
        </tr>
      </tbody>
    </Table>
  );

  return application
    ? <Form action={updateOrigins.bind(null, application.id)}>{table}</Form>
    : table;
}

export const generateMetadata = createMetadata<DevAppPageProps>(async ({ params }) => {
  const { id } = await params;
  const application = await getApplication(id);

  if(!application) {
    return notFound();
  }

  return {
    title: `Application: ${application.name}`
  };
});
