import { getBaseUrl } from '@/lib/url';
import { Language } from '@gw2treasures/database';
import { NextResponse } from 'next/server';

export async function GET() {
  const origins = await Promise.all(Object.values(Language).map(async (language) => (await getBaseUrl(language)).origin));

  return NextResponse.json(Object.fromEntries(
    origins.map((origin) => [origin, { scope: '/' }])
  ));
}
