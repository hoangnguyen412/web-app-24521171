# Exercise 2
## Run the dashboard
1. In ex1, install dependencies and run `npm run dev -- --mode demo --host 127.0.0.1 --port 5174 --strictPort`.
2. In ex2, run `npm ci`. Install Chromium with the Ex0 Playwright CLI or set CHROMIUM_PATH to an existing full Chromium executable in ex2/.env.
3. Run `npm run dev -- --demo` and open http://127.0.0.1:4200. Run QA collects local browser evidence with Playwright MCP and Chrome DevTools MCP. The demo proposal exercises the controls in memory.
4. To run the Gemini workflow, provide GEMINI_API_KEY and optionally GEMINI_MODEL in .env and run `npm run dev`. The Google GenAI SDK counts the evidence tokens and the AI SDK Google provider runs ToolLoopAgent with isStepCount(20). The allowlisted agent tools use the split MCP client over Streamable HTTP.
5. Review the exact before/after diff. Only the explicit dashboard approve button calls the patch writer. Approval in a Gemini run applies one source replacement in Ex1 if the source still matches. Rejection consumes the proposal without writing.

## Connect an MCP client
Stdio command: `node mcp.mjs`. HTTP command: `node --env-file-if-exists=.env mcp.mjs --http` with MCP_TOKEN set. Default endpoint is http://127.0.0.1:4201/mcp. Send Authorization: Bearer followed by the token. Set MCP_ORIGIN if your browser client supplies Origin. Standalone servers queue proposals in their own process. Use the dashboard to review and apply patches.

Run `npm test` and `npm run build`. The build checks syntax. The MCP v2.6 split SDK and Zod v4 handle structured tool schemas. See the [SDK tool registration docs](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/servers/tools.md) and [ToolLoopAgent docs](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent).

See the [Exercise 2 screenshots](../docs/report/report.md#exercise-2) and [shared Lab 6 quality gates](../ex3/README.md).
