import { Code } from '@/components/Layout/Code';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Highlight } from '@/components/Layout/Highlight';
import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';
import { getBaseUrl } from '@/lib/url';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import Link from 'next/link';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import ogImage from './api-og.png';
import { createMetadata } from '@/lib/metadata';
import { PageView } from '@/components/PageView/PageView';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const exampleCodeFetchWithAuthorizationHeader =
// eslint-disable-next-line @stylistic/indent
`fetch('https://api.gw2treasures.com/items', {
  headers: {
    Authorization: \`Bearer \${apiKey}\`
  }
})`;

const containerContentsSchema =
// eslint-disable-next-line @stylistic/indent
`Array<{
  id: number,
  contents: Array<
    | { type: 'Item', id: number, quantity: number, chance: 'Chance' | 'Choice' | 'Guaranteed' }
    | { type: 'Currency', id: number, min: number, max: number }
  >
}>`;

export default async function DeveloperIconsPage() {
  const apiUrl = await getBaseUrl('api');

  return (
    <HeroLayout hero={<Headline id="api">API</Headline>} color="#2c8566" toc>
      <p>
        gw2treasures.com provides a public API. The API contains data not available in the official Guild Wars 2 API,
        for example deleted or community contributed content.
      </p>
      <p>
        The API is available at <ExternalLink target="_blank" href={apiUrl.toString()}><Code inline>{apiUrl.toString()}</Code></ExternalLink>.
      </p>

      <Headline id="authorization">API Key</Headline>
      <p>
        All requests to the gw2treasures.com API require an API key. This API key is used for per application rate limiting
        and versioning. Some endpoints may require approval before an application can use them in the future.
      </p>
      <p>
        First you have to <Link href="/dev/app/create">register your application</Link> to access the API key.
        You can view all your applications on the <Link href="/dev#applications">Developer page</Link>.
      </p>
      <p>
        The API key can be passed as header (<Code inline>Authorization: Bearer &lt;api-key&gt;</Code>) or as <Code inline>apiKey</Code> query parameter.
        Note that using the <Code inline>Authorization</Code> header to make a request from a browser will issue an
        additional <ExternalLink href="https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request">CORS preflight</ExternalLink> request,
        so you should prefer the query parameter when making client-side requests.
      </p>

      <Code><Highlight language="javascript" code={exampleCodeFetchWithAuthorizationHeader}/></Code>

      <Headline id="endpoints">Endpoints</Headline>

      <Table>
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Link href="#/achievements"><Code inline>/achievements</Code></Link></th>
            <td>Get a list of all achievement IDs</td>
          </tr>
          <tr>
            <th><Link href="#/achievements/:id/data"><Code inline>/achievements/:id/data</Code></Link></th>
            <td>Get data of an achievement (same format as returned by the official Guild Wars 2 API)</td>
          </tr>
          <tr>
            <th><Link href="#/currencies"><Code inline>/currencies</Code></Link></th>
            <td>Get a list of all currency IDs</td>
          </tr>
          <tr>
            <th><Link href="#/currencies/bulk/data"><Code inline>/currencies/bulk/data</Code></Link></th>
            <td>Get data of multiple currencies (same format as returned by the official Guild Wars 2 API)</td>
          </tr>
          <tr>
            <th><Link href="#/items"><Code inline>/items</Code></Link></th>
            <td>Get a list of all item IDs</td>
          </tr>
          <tr>
            <th><Link href="#/items/:id/data"><Code inline>/items/:id/data</Code></Link></th>
            <td>Get data of an item (same format as returned by the official Guild Wars 2 API)</td>
          </tr>
          <tr>
            <th><Link href="#/items/:id/mystic-forge"><Code inline>/items/:id/mystic-forge</Code></Link></th>
            <td>Returns all the mystic forge recipes that can be used to craft the item.</td>
          </tr>
          <tr>
            <th><Link href="#/items/bulk/data"><Code inline>/items/bulk/data</Code></Link></th>
            <td>Get data of multiple items (same format as returned by the official Guild Wars 2 API)</td>
          </tr>
          <tr>
            <th><Link href="#/items/bulk/container-contents"><Code inline>/items/bulk/container-contents</Code></Link></th>
            <td>Get the contents of container</td>
          </tr>
          <tr>
            <th><Link href="#/items/bulk/tp-prices"><Code inline>/items/bulk/tp-prices</Code></Link></th>
            <td>Get TP prices of multiple items (same format as returned by the official Guild Wars 2 API)</td>
          </tr>
        </tbody>
      </Table>

      <Headline id="/achievements">GET <Code inline>/achievements</Code></Headline>
      <p>Get a list of all achievement IDs.</p>

      <Headline id="/achievements/:id/data">GET <Code inline>/achievements/:id/data</Code></Headline>
      <p>Get data of an achievement (same format as returned by the official Guild Wars 2 API).</p>
      <p>The HTTP response will contain a <Code inline>X-Created-At</Code> header with an ISO 8601 timestamp of when the achievement was first discovered.</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>lang</Code></th>
            <td>The language of the achievement (<Code inline>de</Code> / <Code inline>en</Code> / <Code inline>es</Code> / <Code inline>fr</Code>)</td>
          </tr>
        </tbody>
      </Table>


      <Headline id="/currencies">GET <Code inline>/currencies</Code></Headline>
      <p>Get a list of all currency IDs.</p>

      <Headline id="/currencies/bulk/data">GET <Code inline>/currencies/bulk/data</Code></Headline>
      <p>Get data of multiple currencies (same format as returned by the official Guild Wars 2 API).</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>ids</Code></th>
            <td>Comma-separated list of currency ids (max 1000) or <Code inline>all</Code> to load all currencies in one request</td>
          </tr>
          <tr>
            <th><Code inline>lang</Code></th>
            <td>The language of the currency (<Code inline>de</Code>/<Code inline>en</Code>/<Code inline>es</Code>/<Code inline>fr</Code>)</td>
          </tr>
        </tbody>
      </Table>


      <Headline id="/items">GET <Code inline>/items</Code></Headline>
      <p>Get a list of all item IDs.</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>type</Code></th>
            <td>Filter the item <Code inline>type</Code>. Examples: Weapon, Armor, …</td>
          </tr>
          <tr>
            <th><Code inline>subtype</Code></th>
            <td>Filter the item subtype (provided in <Code inline>details.type</Code>). Examples: Axe, Coat, …</td>
          </tr>
          <tr>
            <th><Code inline>rarity</Code></th>
            <td>Filter the item <Code inline>rarity</Code>. Examples: Exotic, Ascended, …</td>
          </tr>
          <tr>
            <th><Code inline>weight</Code></th>
            <td>Filter the item weight. Only returns items with type Armor. Examples: Light, Medium, Heavy</td>
          </tr>
          <tr>
            <th style={{ whiteSpace: 'nowrap' }}><Code inline>tp-tradeable</Code></th>
            <td>Only include items that are tradeable on the trading post and can be resolved against <Link href="#/items/bulk/tp-prices"><Code inline>/items/bulk/tp-prices</Code></Link>.</td>
          </tr>
          <tr>
            <th style={{ whiteSpace: 'nowrap' }}><Code inline>container-contents</Code></th>
            <td>Only include items that have container contents and can be resolved against <Link href="#/items/bulk/container-contents"><Code inline>/items/bulk/container-contents</Code></Link>.</td>
          </tr>
          <tr>
            <th style={{ whiteSpace: 'nowrap' }}><Code inline>mystic-forge</Code></th>
            <td>Only include items that have a mystic forge recipe and can be resolved against <Link href="#/items/:id/mystic-forge"><Code inline>/items/:id/mystic-forge</Code></Link>.</td>
          </tr>
        </tbody>
      </Table>

      <Headline id="/items/:id/data">GET <Code inline>/items/:id/data</Code></Headline>
      <p>Get data of an item (same format as returned by the official Guild Wars 2 API).</p>
      <Notice>Data for some older items will be returned in the format used by the <ExternalLink href="https://wiki.guildwars2.com/wiki/API:1/item_details">/v1/item_details</ExternalLink> API.</Notice>
      <p>The HTTP response will contain a <Code inline>X-Created-At</Code> header with an ISO 8601 timestamp of when the item was first discovered.</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>lang</Code></th>
            <td>The language of the item (<Code inline>de</Code>/<Code inline>en</Code>/<Code inline>es</Code>/<Code inline>fr</Code>)</td>
          </tr>
        </tbody>
      </Table>

      <Headline id="/items/:id/mystic-forge">GET <Code inline>/items/:id/mystic-forge</Code></Headline>
      <p>Returns all the mystic forge recipes that can be used to craft the item.</p>

      <Headline id="/items/bulk/data">GET <Code inline>/items/bulk/data</Code></Headline>
      <p>Get data of multiple items (same format as returned by the official Guild Wars 2 API).</p>
      <Notice>Data for some older items will be returned in the format used by the <ExternalLink href="https://wiki.guildwars2.com/wiki/API:1/item_details">/v1/item_details</ExternalLink> API.</Notice>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>ids</Code></th>
            <td>Comma-separated list of item ids (max 1000)</td>
          </tr>
          <tr>
            <th><Code inline>lang</Code></th>
            <td>The language of the item (<Code inline>de</Code>/<Code inline>en</Code>/<Code inline>es</Code>/<Code inline>fr</Code>)</td>
          </tr>
        </tbody>
      </Table>

      <Headline id="/items/bulk/container-contents">GET <Code inline>/items/bulk/container-contents</Code></Headline>
      <p>Get the contents of container.</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>ids</Code></th>
            <td>Comma-separated list of item ids (max 1000)</td>
          </tr>
        </tbody>
      </Table>

      <p>The data returned by this endpoint follows this typescript schema:</p>

      <Code>
        <Highlight language="ts" code={containerContentsSchema}/>
      </Code>

      <Headline id="/items/bulk/tp-prices">GET <Code inline>/items/bulk/tp-prices</Code></Headline>
      <p>Get the TP prices of multiple items (same format as returned by the official Guild Wars 2 API).</p>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell small>Parameter</Table.HeaderCell>
            <Table.HeaderCell>Description</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Code inline>ids</Code></th>
            <td>Comma-separated list of item ids (max 1000)</td>
          </tr>
        </tbody>
      </Table>
      <PageView page="dev/api"/>
    </HeroLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'API',
  description: 'Use the gw2treasures.com API to access content not available in the official Guild Wars 2 API.',
  keywords: ['api', 'whitelist', 'deleted', 'community', 'api key', 'mystic-forge', 'container', 'item', 'achievement', 'tradingpost', 'data', 'bulk'],
  image: ogImage
});
