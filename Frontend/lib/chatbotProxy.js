// Vyoma AI Bot proxy: forwards a visitor's question to the Vyoma chatbot
// service, scoped to Vyoma's public knowledge. Kept out of the route file so
// it can be tested (Next.js route files may only export route handlers).
import { extractTrustedClientIp } from './clientIp.js';

const UPSTREAM_CHATBOT_API = 'https://cross-platform-chatbot.ai.vyoma.org/v1/chat';
const PREVIEW_CHATBOT_API = 'https://cross-platform-chatbot.ai.vyoma.org/staging-chat/v1/chat';
const STAGING_ORIGIN = 'https://new.vyoma.org';
const ALLOWED_PLATFORM_ID = 'vyoma';
const MAX_MESSAGE_LEN = 2000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map();

// Rate-limit key: the client IP as observed by the one trusted hop in front
// of this app (nginx on Lightsail, Vercel's edge on TEST) -- the LAST
// X-Forwarded-For entry, via the same helper the auth proxy uses. The first
// entry is client-supplied and must never be trusted: keying on it would let
// anyone bypass the limit by sending a different fake IP per request.
function rateLimitKey(request) {
  return extractTrustedClientIp(request) || 'unknown';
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

export function clearChatbotRateLimitForTests() {
  rateBuckets.clear();
}

export async function handleChatbotRequest(request, { fetchImpl = fetch } = {}) {
  try {
    if (isRateLimited(rateLimitKey(request))) {
      return Response.json(
        { error: 'Too many chat requests right now. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!message) {
      return Response.json({ error: 'Please enter a message.' }, { status: 400 });
    }
    if (message.length > MAX_MESSAGE_LEN) {
      return Response.json(
        { error: `Message must be ${MAX_MESSAGE_LEN} characters or fewer.` },
        { status: 400 }
      );
    }

    const sessionId =
      typeof body?.session_id === 'string' && body.session_id.trim()
        ? body.session_id.trim().slice(0, 120)
        : `vyoma-${Date.now()}`;

    // Nginx passes the original host. Require the matching browser origin too.
    // Never use a client-supplied URL or pass visitor credentials upstream.
    const preview = request.headers.get('host') === 'new.vyoma.org' &&
      request.headers.get('origin') === STAGING_ORIGIN;
    const upstreamRes = await fetchImpl(preview ? PREVIEW_CHATBOT_API : UPSTREAM_CHATBOT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(preview ? { Origin: STAGING_ORIGIN } : {}) },
      redirect: 'error',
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
      // Never pass the chat service's own error text to visitors: it can
      // carry internal details. Log it on the server instead.
      console.error('[chatbot] upstream error', upstreamRes.status, typeof parsed?.detail === 'string' ? parsed.detail.slice(0, 300) : '');
      if (upstreamRes.status === 429) {
        return Response.json(
          { error: 'Vyoma AI Bot is busy right now. Please try again in a moment.' },
          { status: 429 }
        );
      }
      return Response.json(
        { error: 'The chat service is temporarily unavailable. Please try again later.' },
        { status: 502 }
      );
    }

    if (!parsed || typeof parsed.message !== 'string') {
      return Response.json(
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

    return Response.json({
      message: parsed.message,
      sources,
      suggestions,
      platform_scope: [ALLOWED_PLATFORM_ID],
    });
  } catch (error) {
    const isTimeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return Response.json(
      {
        error: isTimeout
          ? 'The chat service took too long to respond. Please try again.'
          : 'Unable to reach Vyoma AI Bot right now. Please try again shortly.',
      },
      { status: 502 }
    );
  }
}
