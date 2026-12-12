import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { join } from "node:path";

export function serve(folder: string, screen: string, port: number, run: (input: Record<string, unknown>) => unknown) {
  const key = randomBytes(24).toString("hex");
  const html = readFileSync(join(folder, screen + ".html"), "utf8").replace("DESK_KEY", key);
  const css = readFileSync(join(folder, "style.css"), "utf8");
  const js = readFileSync(join(folder, "request.js"), "utf8") + "\n" + readFileSync(join(folder, screen + ".js"), "utf8");
  let host = "";
  const server = createServer(async (req, res) => {
    function send(status: number, content: string, mime = "application/json") {
      res.writeHead(status, {
        "Content-Type": mime + "; charset=utf-8", "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
      });
      res.end(content);
    }
    if (req.headers.host !== host) return send(403, "{}");
    if (req.method === "GET") {
      if (req.url === "/") return send(200, html, "text/html");
      if (req.url === "/style.css") return send(200, css, "text/css");
      if (req.url === "/screen.js") return send(200, js, "text/javascript");
      return send(404, "{}");
    }
    if (req.method !== "POST" || req.url !== "/run" || req.headers.origin !== "http://" + host ||
        req.headers["x-desk"] !== key || req.headers["content-type"] !== "application/json") {
      return send(403, "{}");
    }
    try {
      const chunks: Buffer[] = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 2_000_000) return send(413, '{"error":"Choose a smaller CSV."}');
        chunks.push(chunk);
      }
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!body || typeof body !== "object" || Array.isArray(body)) throw Error("Expected an object.");
      return send(200, JSON.stringify(run(body)));
    } catch (error) {
      const message = error instanceof Error && !(error instanceof SyntaxError) && !("code" in error)
        ? error.message : "Cannot process this request. Check the input or folder.";
      send(400, JSON.stringify({ error: message }));
    }
  });
  server.listen(port, "127.0.0.1", () => {
    const address = server.address();
    if (!address || typeof address === "string") throw Error("No local address.");
    host = "127.0.0.1:" + address.port;
    console.log("http://" + host);
  });
}
