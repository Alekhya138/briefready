# BriefReady

BriefReady turns a client's project request into a structured, editable brief. It keeps requirements tied to source wording, highlights open decisions and evidence-backed scope risks, and lets you apply client clarifications before exporting the brief.

## Run locally

Requirements: Node.js 20.19 or newer.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` on the server.
3. Start the API: `npm run server`
4. In a second terminal, start the frontend: `npm run dev`
5. Open the local URL printed by Vite.

The API key stays in the backend environment and is never sent to the browser. Requests are sent to Google Gemini for analysis; do not submit passwords or confidential data.

## Verify before a demo

- Run `npm run build` to validate and build the frontend.
- Run `node --check server/index.js` to check backend syntax.
- Open `/api/health` on the backend to confirm the server is responding and whether its Gemini key is configured.
- Make a test review using a request you can safely share, then verify its source quotations and questions before presenting the brief.

## Deploy

Deploy as one Node.js web service:

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Runtime: Node.js 20.19+
- Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` as server environment variables.
- Set the hosting provider's `PORT` environment variable if required.

The Express server serves the built frontend from `dist`. Keep `.env` out of source control and configure the API key in the hosting provider's secret manager.

## Review limitations

BriefReady asks Gemini to extract each explicit requirement and validates every returned quotation against the original request or a submitted clarification. An unverifiable quotation fails the review instead of being silently converted to an unclear requirement. AI can still miss or misunderstand context; verify the brief and risk explanations with the client before treating them as agreed scope.
