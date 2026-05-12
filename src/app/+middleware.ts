/**
 * Server middleware in Expo Router allows you to run code before requests reach your routes, enabling powerful server-side functionality like authentication and logging for every request.
 * https://docs.expo.dev/router/web/middleware/
 */
import { log } from "@/core/server/log";

export const unstable_settings = {
  matcher: {
    // Only run on POST requests
    methods: ["POST"],
    // Only run on API routes and specific paths
    patterns: ["/api/[...path]"],
  },
};

export default function middleware(request: Request) {
  log.info("processing request", request.url);

  const secret = request.headers.get("x-api-secret");

  if (secret !== process.env.EXPO_PUBLIC_API_SECRET) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
}
