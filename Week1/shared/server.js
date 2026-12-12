import express from "express";

/**
 * Registers a POST route with the standard flow used by every project:
 *   1. validate(body)  -> { errors } => HTTP 400 (no model call)
 *   2. handle(value, req) -> final text => HTTP 200 { response }
 *   3. any thrown error => HTTP 502 with a generic message (details logged only)
 */
export function postRoute(app, route, { validate, handle, failureMessage }) {
  app.post(route, async (req, res) => {
    const { errors, value } = validate(req.body);
    if (errors) return res.status(400).json({ error: "Invalid request", details: errors });

    try {
      const text = await handle(value, req);
      return res.json({ response: text });
    } catch (err) {
      console.error(`${route} failed:`, err.message);
      return res.status(502).json({ error: failureMessage ?? "Unable to generate a response right now. Please try again later." });
    }
  });
}

/** Creates an Express app that parses JSON bodies. */
export function createApp() {
  const app = express();
  app.use(express.json());
  return app;
}

/** Adds the JSON error handler (bad JSON -> 400, other -> 500) and starts listening. */
export function startServer(app, config, name) {
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Request body must be valid JSON" });
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app.listen(config.port, () => console.log(`${name} running on http://localhost:${config.port}`));
}
