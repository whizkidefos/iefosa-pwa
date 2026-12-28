import { NextResponse } from 'next/server';
import { ContactError, readContactRequest, saveContactMessage, verifyCaptcha } from '@/lib/contact';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin && origin !== (process.env.NEXT_PUBLIC_SITE_URL || 'https://iefosa.me')) {
      return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
    }
    const { name, email, message, website, captchaToken } = await readContactRequest(request);
    if (website) return NextResponse.json({ success: true });
    await verifyCaptcha(captchaToken);
    await saveContactMessage({ name, email, message });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ContactError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: error.status === 429 ? { 'Retry-After': '900' } : {} });
    }
    console.error('Contact submission failed');
    return NextResponse.json({ error: 'Unable to send your message. Please email me directly or try again later.' }, { status: 503 });
  }
}
