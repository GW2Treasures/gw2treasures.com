import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_rethrow } from 'next/navigation';
import { database } from '@/lib/database';
import type { Language } from '@gw2treasures/database';
import { getLanguage } from '@/lib/translate';

export interface PublicApiErrorResponse {
  error: number,
  text?: string,
}

export interface CallbackParams<DynamicRouteSegments extends string = never> {
  params: Record<DynamicRouteSegments, string>,
  searchParams: Record<string, string | undefined>,
  language: Language,
}

export interface CallbackResult<T = unknown> {
  status?: number,
  header?: Record<string, string>,
  json?: T,
  stringAsJson?: string,
}

export type PublicApiResponse<T = unknown> = CallbackResult<T> | PublicApiErrorResponse;

export function publicApi<DynamicRouteSegments extends string = never, ResponseType = unknown>(
  endpoint: string,
  callback: (request: CallbackParams<DynamicRouteSegments>) => PublicApiResponse<ResponseType> | Promise<PublicApiResponse<ResponseType>>,
  { maxAge = 60 }: { maxAge?: number } = {}
): (
  request: NextRequest,
  context: { params: Promise<Record<DynamicRouteSegments, string>> }
) => Promise<NextResponse<ResponseType | PublicApiErrorResponse>>
{
  return async (request, { params }) => {
    try {
      const header = await headers();

      // get request id
      const requestId = header.get('x-request-id');

      if(!requestId) {
        throw new Error('Missing x-request-id header');
      }

      // verify api key
      const apiKey = header.get('x-gw2t-apikey');
      if(!apiKey) {
        return NextResponse.json(
          { error: 401, text: 'Missing API key' },
          { status: 401, headers: { 'Access-Control-Allow-Origin': '*' }}
        );
      }

      const db = await database();
      const application = await db.application.findUnique({ where: { apiKey }});

      if(!application) {
        return NextResponse.json(
          { error: 401, text: 'Invalid API key' },
          { status: 401, headers: { 'Access-Control-Allow-Origin': '*' }}
        );
      }

      // log request to database
      await db.applicationApiRequest.create({
        data: {
          requestId,
          applicationId: application.id,
          endpoint,
        }
      });

      const language = await getLanguage();

      const searchParams = request.nextUrl.searchParams;
      searchParams.delete('apiKey');
      searchParams.delete('lang');
      searchParams.sort();
      const searchParamsAsObject = Object.fromEntries(searchParams);

      // TODO: add global cache here instead of caching inside the callback?
      const response = await callback({ params: await params, searchParams: searchParamsAsObject, language });

      if(isPublicApiErrorResponse(response)) {
        return NextResponse.json(response, {
          status: response.error,
          headers: {
            'Cache-Control': 'public, max-age=60',
            'Access-Control-Allow-Origin': '*',
            'Vary': 'Authorization',
          }
        });
      }

      // return new response
      return new NextResponse(response.stringAsJson ?? JSON.stringify(response.json), {
        status: response.status ?? 200,
        headers: {
          ...response.header,
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${maxAge}`,
          'Access-Control-Allow-Origin': '*',
          'Vary': 'Authorization',
        }
      });
    } catch(error) {
      // let Next.js handle its internal errors (for example bailing out of prerendering when accessing `headers()`)
      unstable_rethrow(error);

      console.error(error);

      return NextResponse.json<PublicApiErrorResponse>(
        { error: 500, text: 'Internal Server Error' },
        { status: 500, headers: { 'Access-Control-Allow-Origin': '*' }}
      );
    }
  };
}

function isPublicApiErrorResponse(response: CallbackResult | PublicApiErrorResponse): response is PublicApiErrorResponse {
  return 'error' in response;
}
