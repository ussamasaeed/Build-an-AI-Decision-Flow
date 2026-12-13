import { Inngest } from 'inngest';
export const inngest = new Inngest({ id: 'ai-decision-flow' });
export const healthCheck = inngest.createFunction({ id: 'workflow-health-check' }, { event: 'workflow/health.check' }, async ({ event }) => ({ ok: true, receivedAt: new Date().toISOString(), payload: event.data }));
