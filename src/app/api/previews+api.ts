import { authorizePreviewRequest } from '@/server/auth';

export async function GET(request: Request) {
  const denied = await authorizePreviewRequest(request);
  if (denied) {
    return denied;
  }

  const url = process.env.PREVIEWS_API_URL;
  const token = process.env.PREVIEWS_API_TOKEN;

  if (!url || !token) {
    return new Response('The previews server is not configured.', { status: 500 });
  }

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('The previews server failed.');
    }

    return Response.json(await response.json(), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response('Could not load the channels.', { status: 502 });
  }
}
