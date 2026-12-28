import { NextResponse } from 'next/server';

const UPSTREAM_CHATBOT_API = 'https://cross-platform-chatbot.ai.vyoma.org/v1/chat';
const ALLOWED_PLATFORM_ID = 'vyoma';
const MAX_MESSAGE_LEN = 2000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map();

function getClientIp(request) {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now >= entry.resetAt) {
    if (rateBuckets.size >= 1000) {
      rateBuckets.delete(rateBuckets.keys().next().value);
    }
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.message === 'string' &&
        item.message.trim().length > 0
    )
    .slice(-6)
    .map((item) => ({
      role: item.role,
      message: item.message.trim().slice(0, MAX_MESSAGE_LEN),
    }));
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many chat requests right now. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!message) {
      return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });
    }
    if (message.length > MAX_MESSAGE_LEN) {
      return NextResponse.json(
        { error: `Message must be ${MAX_MESSAGE_LEN} characters or fewer.` },
        { status: 400 }
      );
    }

    const sessionId =
      typeof body?.session_id === 'string' && body.session_id.trim()
        ? body.session_id.trim().slice(0, 120)
        : `vyoma-${Date.now()}`;

    const upstreamRes = await fetch(UPSTREAM_CHATBOT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform_id: ALLOWED_PLATFORM_ID,
        message,
        history: sanitizeHistory(body?.history),
        session_id: sessionId,
      }),
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    });

    const rawText = await upstreamRes.text();
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    if (!upstreamRes.ok) {
      const detail =
        typeof parsed?.detail === 'string' && parsed.detail.trim()
          ? parsed.detail.trim()
          : `The chat service is temporarily unavailable (HTTP ${upstreamRes.status}). Please try again later.`;
      return NextResponse.json({ error: detail }, { status: upstreamRes.status >= 500 ? 502 : upstreamRes.status });
    }

    if (!parsed || typeof parsed.message !== 'string') {
      return NextResponse.json(
        { error: 'The chat service returned an unreadable response.' },
        { status: 502 }
      );
    }

    const sources = Array.isArray(parsed.sources)
      ? parsed.sources
          .filter((s) => s && typeof s.url === 'string' && s.url.startsWith('http'))
          .map((s) => ({
            title: typeof s.title === 'string' && s.title.trim() ? s.title.trim() : s.url,
            url: s.url,
          }))
      : [];

    const suggestions = Array.isArray(parsed.follow_up_suggestions)
      ? parsed.follow_up_suggestions
          .map((item) => (typeof item === 'string' ? item : item?.message || item?.label || ''))
          .filter((text) => typeof text === 'string' && text.trim().length > 0)
          .slice(0, 3)
      : [];

    return NextResponse.json({
      message: parsed.message,
      sources,
      suggestions,
      platform_scope: [ALLOWED_PLATFORM_ID],
    });
  } catch (error) {
    const isTimeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return NextResponse.json(
      {
        error: isTimeout
          ? 'The chat service took too long to respond. Please try again.'
          : 'Unable to reach Vyoma AI Bot right now. Please try again shortly.',
      },
      { status: 502 }
    );
  }
}
