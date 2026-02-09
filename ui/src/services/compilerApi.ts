export type CompileResponseOk = {
  output: unknown;
  schemaText: string;
  errors?: string[];
};

export type CompileResponseErr = {
  error?: string;
  errors?: string[];
};

export async function compileViaApi(source: string): Promise<CompileResponseOk> {
  const r = await fetch("/api/compile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source }),
  });

  let data: CompileResponseOk | CompileResponseErr | null = null;

  try {
    data = (await r.json()) as any;
  } catch {
    // non-JSON response
  }

  if (!r.ok) {
    const errs =
      data && typeof data === "object" && Array.isArray((data as any).errors)
        ? ((data as any).errors as string[])
        : [];

    const msg =
      errs.length > 0
        ? errs.join("\n")
        : data && typeof (data as any).error === "string"
          ? (data as any).error
          : "Compile failed";

    throw new Error(msg);
  }

  if (!data || typeof (data as any).schemaText !== "string") {
    throw new Error("Compile response missing schemaText");
  }

  return data as CompileResponseOk;
}
