import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  if (!q) {
    return NextResponse.json(
      { ok: false, error: 'Sila masukkan emel berdaftar atau Kod/PIN.' },
      { status: 400 }
    );
  }

  const apiUrl = (process.env.LEAVE_API_URL || '').trim();
  const apiKey = (process.env.LEAVE_API_KEY || '').trim();

  if (!apiUrl || !apiKey) {
    return NextResponse.json(
      { ok: false, error: 'Konfigurasi LEAVE_API_URL atau LEAVE_API_KEY belum lengkap.' },
      { status: 500 }
    );
  }

  const url = new URL(apiUrl);
  url.searchParams.set('action', 'lookup');
  url.searchParams.set('key', apiKey);
  url.searchParams.set('q', q);

  const res = await fetch(url.toString(), {
    method: 'GET',
    cache: 'no-store',
    redirect: 'follow',
  });

  const text = await res.text();
  try {
    const json = JSON.parse(text);
    return NextResponse.json(json, { status: json.ok ? 200 : 404 });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: `Respons Apps Script bukan JSON yang sah (HTTP ${res.status}): ${text.slice(0, 180)}`,
      },
      { status: 502 }
    );
  }
}