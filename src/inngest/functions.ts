import { inngest } from "./client";

export const executeFlow = inngest.createFunction(
  { id: "execute-react-flow", triggers: [{ event: "flow/execute" }] },
  async ({ event, step }) => {
    const { nodes, edges } = event.data;

    for (const node of nodes) {
      await step.run(`node-${node.id}`, async () => {
        // Run your node's specific logic here
        return { nodeId: node.id, status: "completed" };
      });
    }

    return { success: true };
  }
);
