import { NextResponse } from 'next/server';
import { BetaAnalyticsDataClient } from '@google-analytics/data';
import { getAdminAuth, getServiceAccount } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

const propertyId = process.env.GA4_PROPERTY_ID;

function getClient() {
  const serviceAccount = getServiceAccount();
  return new BetaAnalyticsDataClient({
    credentials: {
      client_email: serviceAccount.clientEmail,
      private_key: serviceAccount.privateKey,
    },
  });
}

export async function GET(request: Request) {
  try {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    let decoded;
    try {
      decoded = await getAdminAuth().verifyIdToken(token, true);
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (decoded.admin !== true) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!propertyId) {
      return NextResponse.json({ error: 'GA4_PROPERTY_ID not configured' }, { status: 500 });
    }

    const client = getClient();
    const property = `properties/${propertyId}`;

    const [daily] = await client.runReport({
      property,
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'date' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
      ],
      orderBys: [{ dimension: { dimensionName: 'date' } }],
    });

    const [topPages] = await client.runReport({
      property,
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      limit: 10,
    });

    const [countries] = await client.runReport({
      property,
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'country' }],
      metrics: [{ name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
      limit: 10,
    });

    const [devices] = await client.runReport({
      property,
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'deviceCategory' }],
      metrics: [{ name: 'sessions' }],
    });

    const [totals] = await client.runReport({
      property,
      dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'averageSessionDuration' },
        { name: 'bounceRate' },
      ],
    });

    const [realtime] = await client.runRealtimeReport({
      property,
      metrics: [{ name: 'activeUsers' }],
    });

    return NextResponse.json({ daily, topPages, countries, devices, totals, realtime });
  } catch (error) {
    console.error('Analytics error:', error);
    const code = (error as { code?: number | string }).code;
    const message =
      code === 7 || code === 'PERMISSION_DENIED'
        ? 'Analytics access denied — grant the service account Viewer on the GA4 property and enable the Google Analytics Data API.'
        : code === 5 || code === 'NOT_FOUND'
          ? 'GA4 property not found — check GA4_PROPERTY_ID is the numeric property ID.'
          : code === 16 || code === 'UNAUTHENTICATED'
            ? 'Analytics authentication failed — check the service-account credentials.'
            : 'Failed to load analytics';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
