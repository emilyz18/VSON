import { useCallback, useEffect, useState } from "react";
import { compileViaApi } from "../services/compilerApi";

export function useCompileFlow() {
  const [dsl, setDsl] = useState("");
  const [compiledDsl, setCompiledDsl] = useState("");

  // no placeholder schema at startup
  const [schemaText, setSchemaText] = useState("");
  
  const [compileErrors, setCompileErrors] = useState<string[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadDefaultVson() {
      try {
        const r = await fetch("/api/default-vson");
        if (!r.ok) return;

        const data = (await r.json()) as { source?: unknown };
        if (!cancelled && typeof data.source === "string") {
          setDsl(data.source);
        }
      } catch {
        // ignore
      }
    }

    loadDefaultVson();

    return () => {
      cancelled = true;
    };
  }, []);

  const hasUncompiledChanges = dsl !== compiledDsl;
  const canCompile = dsl.trim().length > 0 && !isCompiling;

  const runCompile = useCallback(async () => {
    if (isCompiling) return;

    setIsCompiling(true);

    try {
      if (!dsl.trim()) {
        setSchemaText("");
        setCompileErrors([]);
        setCompiledDsl(dsl);
        return;
      }

      const data = await compileViaApi(dsl);

      setSchemaText(data.schemaText);

      const errs = Array.isArray(data.errors) ? data.errors : [];
      const cleaned = errs
        .flatMap((e) => (typeof e === "string" ? e.split("\n") : [String(e)]))
        .map((s) => s.trim())
        .filter(Boolean);

      setCompileErrors(cleaned);
      setCompiledDsl(dsl);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);

      const lines = msg
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      setSchemaText("");
      setCompileErrors(lines.length ? lines : ["Compile failed"]);
    } finally {
      setIsCompiling(false);
    }
  }, [dsl, isCompiling]);

  return {
    dsl,
    setDsl,
    schemaText,
    compileErrors,
    hasUncompiledChanges,
    isCompiling,
    canCompile,
    runCompile,
  };
}
