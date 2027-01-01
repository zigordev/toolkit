import { AsyncLocalStorage } from 'node:async_hooks';
import type { BetterAuthPlugin } from 'better-auth';

export function routeFailures(report: (error: unknown) => void) {
  const requests = new AsyncLocalStorage<{ routed: boolean }>();

  const plugin: BetterAuthPlugin = {
    id: 'route-failures',
    onRequest: async () => {
      const request = requests.getStore();
      if (request !== undefined) {
        request.routed = true;
      }
    },
  };

  return {
    plugin,
    async answer(handle: () => Promise<Response>): Promise<Response> {
      const request = { routed: false };
      try {
        return await requests.run(request, handle);
      } catch (error) {
        if (!request.routed) {
          throw error;
        }
        report(error);
        return new Response(null, { status: 500, statusText: 'Internal Server Error' });
      }
    },
  };
}
