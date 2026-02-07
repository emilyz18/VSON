import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { compile } from "./compiler.js";

const PORT = Number(process.env.PORT ?? 8787);

function setCors(res: http.ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function readJson(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function toLines(value: unknown): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value.flatMap(toLines);

  if (value instanceof Error) {
    return value.message
      ? value.message.split("\n").map((s) => s.trimEnd()).filter(Boolean)
      : ["Error"];
  }

  if (typeof value === "string") {
    return value
      .split("\n")
      .map((s) => s.trimEnd())
      .filter(Boolean);
  }

  try {
    return [JSON.stringify(value)];
  } catch {
    return [String(value)];
  }
}

const server = http.createServer(async (req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/api/default-vson") {
    try {
      const filePath = path.resolve(process.cwd(), "input/user.vson");
      const source = await fs.readFile(filePath, "utf8");

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ source }));
      return;
    } catch (e) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          error: e instanceof Error ? e.message : String(e),
        })
      );
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/compile") {
    const errorMessages: string[] = [];
    const originalError = console.error;

    // catch console.error for ui
    console.error = (...args: any[]) => {
      try {
        errorMessages.push(...args.flatMap(toLines));
      } catch {
        errorMessages.push("Unknown compile error");
      }
      originalError(...args);
    };

    try {
      const body = await readJson(req);
      const source = String(body?.source ?? "");

      const schemas = compile(source);

      const schemaNames = Object.keys(schemas);
      const output =
        schemaNames.length === 1 ? schemas[schemaNames[0]!] : { $defs: schemas };

      const schemaText = JSON.stringify(output, null, 2);


      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          output,
          schemaText,
          errors: errorMessages, // may be []
        })
      );
      return;
    } catch (e: any) {
      const msg = e?.message ?? "Compile failed";
      const errors = errorMessages.length ? errorMessages : [msg];

      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: msg, errors }));
      return;
    } finally {
      console.error = originalError;
    }
  }

  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
