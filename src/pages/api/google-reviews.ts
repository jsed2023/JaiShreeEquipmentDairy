
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async () => {
  const apiKey = import.meta.env.GOOGLE_PLACES_API_KEY;
  const placeId = import.meta.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return new Response(
      JSON.stringify({ error: "Google API configuration missing" }),
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "id,displayName,rating,userRatingCount,reviews,googleMapsUri",
        },
      }
    );

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Google API request failed" }),
        { status: response.status }
      );
    }

    const data = await response.json();

    return new Response(
      JSON.stringify({
        businessName: data.displayName?.text || "Jai Shree Equipment Dairy",
        rating: data.rating ?? null,
        totalReviews: data.userRatingCount ?? 0,
        googleMapsUrl: data.googleMapsUri || "",
        reviews: (data.reviews || []).map((review: any) => ({
          id: review.name,
          name: review.authorAttribution?.displayName || "Google User",
          photo: review.authorAttribution?.photoUri || "",
          rating: review.rating || 0,
          message: review.text?.text || "",
          date: review.relativePublishTimeDescription || "",
        })),
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=3600",
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Unable to load Google reviews" }),
      { status: 500 }
    );
  }
};
