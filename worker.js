/**
 * SIGMA F DAILY TIMES — Cloudflare Worker for GNews
 * Required Worker Secret: GNEWS_API_KEY
 * Routes: GET /headlines and GET /search
 * Supports CORS and forwards the requested page number to GNews.
 */

const CORS_HEADERS = {
  // Public read-only news endpoint; the frontend sends credentials: omit.
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
  "Access-Control-Max-Age": "86400",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: CORS_HEADERS
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "GET") {
      return jsonResponse({ errors: ["Only GET requests are allowed."] }, 405);
    }

    if (!env || !env.GNEWS_API_KEY) {
      return jsonResponse({ errors: ["GNEWS_API_KEY Worker Secret is missing."] }, 500);
    }

    const incoming = new URL(request.url);
    const path = incoming.pathname.replace(/\/+$/, "") || "/";
    // News coverage stays international; interface language is handled only by the frontend.
    const language = "en";
    const pageValue = incoming.searchParams.get("page") || "1";
    const page = Number(pageValue);

    if (!Number.isInteger(page) || page < 1 || page > 100) {
      return jsonResponse({ errors: ["Page must be an integer from 1 to 100."] }, 400);
    }

    const params = new URLSearchParams({
      lang: language,
      max: "10",
      page: String(page),
      nullable: "description,image"
    });

    let endpoint;

    if (path === "/headlines") {
      endpoint = "top-headlines";
      const allowedCategories = new Set([
        "general", "world", "nation", "business", "technology",
        "entertainment", "sports", "science", "health"
      ]);
      const category = incoming.searchParams.get("category") || "general";

      if (!allowedCategories.has(category)) {
        return jsonResponse({ errors: ["Unknown news category."] }, 400);
      }

      params.set("category", category);
      // Intentionally omit country: results should remain worldwide, not Indonesia-only.
    } else if (path === "/search") {
      endpoint = "search";
      const query = (incoming.searchParams.get("q") || "").trim();

      if (!query || query.length > 150) {
        return jsonResponse({
          errors: ["Search query is required and must be 150 characters or fewer."]
        }, 400);
      }

      params.set("q", query);
    } else {
      return jsonResponse({
        errors: ["Endpoint not found. Use /headlines or /search."]
      }, 404);
    }

    const apiUrl = `https://gnews.io/api/v4/${endpoint}?${params.toString()}`;

    try {
      const apiResponse = await fetch(apiUrl, {
        method: "GET",
        headers: { "X-Api-Key": env.GNEWS_API_KEY }
      });

      const responseText = await apiResponse.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        data = {
          errors: ["GNews returned a response that was not valid JSON."],
          details: responseText.slice(0, 400)
        };
      }

      // CORS headers are also returned for upstream errors such as quota limits.
      return jsonResponse(data, apiResponse.status);
    } catch (error) {
      return jsonResponse({
        errors: ["Could not contact GNews."],
        details: String(error)
      }, 502);
    }
  }
};
