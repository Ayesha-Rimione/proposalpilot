import { createFileRoute } from "@tanstack/react-router";
import { seedDemo } from "@/lib/seed.functions";

export const Route = createFileRoute("/api/public/seed-demo")({
  server: {
    handlers: {
      GET: async () => {
        const result = await seedDemo();
        return new Response(JSON.stringify(result), {
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
