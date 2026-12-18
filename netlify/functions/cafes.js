export default async (req) => {
  const params = new URL(req.url).searchParams;
  const lat = parseFloat(params.get("lat"));
  const lng = parseFloat(params.get("lng"));

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return new Response(JSON.stringify({ error: "Missing lat/lng" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": Netlify.env.get("GOOGLE_MAPS_API_KEY"),
      "X-Goog-FieldMask": "places.id,places.displayName,places.rating,places.photos",
    },
    body: JSON.stringify({
      includedTypes: ["cafe"],
      maxResultCount: 20,
      locationRestriction: {
        circle: { center: { latitude: lat, longitude: lng }, radius: 1500 },
      },
    }),
  });

  return new Response(await res.text(), {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
};