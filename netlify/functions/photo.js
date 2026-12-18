export default async (req) => {
  const name = new URL(req.url).searchParams.get("name");

  // Expected format: places/<id>/photos/<ref>
  if (!name || !/^places\/[^/]+\/photos\/[^/]+$/.test(name)) {
    return new Response("Bad photo name", { status: 400 });
  }

  const key = Netlify.env.get("GOOGLE_MAPS_API_KEY");
  const res = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=400&skipHttpRedirect=true&key=${key}`
  );

  if (!res.ok) return new Response("Photo not found", { status: res.status });

  const { photoUri } = await res.json();
  return new Response(null, {
    status: 302,
    headers: {
      Location: photoUri,
      "Cache-Control": "public, max-age=86400",
    },
  });
};