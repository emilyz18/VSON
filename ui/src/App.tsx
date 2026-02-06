import { useMemo, useState } from "react";
import Sidebar, { type InstanceItem } from "./components/Sidebar";
import EditorPanel from "./components/EditorPanel";
import SchemaPanel from "./components/SchemaPanel";
import ErrorPanel from "./components/ErrorPanel";
import FormPanel from "./components/FormPanel";
import "./App.css";

import { compile } from "../../src/compiler";

function newId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function safeJsonParse(text: string): { ok: true; value: any } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? "Invalid JSON" };
  }
}

const EMPTY_SCHEMA_TEXT = JSON.stringify(
  {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    properties: {},
  },
  null,
  2
);

export default function App() {
  // dsl editing state
  const [dsl, setDsl] = useState<string>("");
  const [compiledDsl, setCompiledDsl] = useState<string>("");

  // output schema text from the last compile
  const [schemaText, setSchemaText] = useState<string>(EMPTY_SCHEMA_TEXT);

  // compile errors from the last compile
  const [compileErrors, setCompileErrors] = useState<string[]>([]);

  const [instances, setInstances] = useState<InstanceItem[]>([
    { id: newId(), name: "instance-1", jsonText: "{\n\n}" },
  ]);
  const [selectedId, setSelectedId] = useState<string>(instances[0]?.id ?? "");

  const selected = useMemo(
    () => instances.find((x) => x.id === selectedId) ?? null,
    [instances, selectedId]
  );

  const instanceParse = useMemo(
    () => safeJsonParse(selected?.jsonText ?? "{}"),
    [selected?.jsonText]
  );

  const isDirty = dsl !== compiledDsl;
  const canCompile = dsl.trim().length > 0;

  function runCompile() {
    const source = dsl;

    if (!source.trim()) {
      setSchemaText(EMPTY_SCHEMA_TEXT);
      setCompileErrors([]);
      setCompiledDsl(source);
      return;
    }

    try {
      const schemas = compile(source) as Record<string, unknown>;
      const schemaNames = Object.keys(schemas);

      if (schemaNames.length === 0) {
        setSchemaText(EMPTY_SCHEMA_TEXT);
        setCompileErrors(["Compiler returned no schemas."]);
        return;
      }

      const output = schemaNames.length === 1 ? (schemas as any)[schemaNames[0]!] : { $defs: schemas };
      setSchemaText(JSON.stringify(output, null, 2));
      setCompileErrors([]);
      setCompiledDsl(source);
      console.log("runcompile success:", schemas);

    } catch (e: any) {
      console.log("runcompile failed :", e);
      setSchemaText(EMPTY_SCHEMA_TEXT);
      setCompileErrors([e?.message ?? String(e)]);
    }
  }

  const errors = useMemo(() => {
    const out: string[] = [];
    for (const e of compileErrors) out.push(`[Compile] ${e}`);
    if (selected && !instanceParse.ok) out.push(`[Instance JSON] ${instanceParse.error}`);
    if (isDirty) out.push("[DSL] Changes not compiled yet.");
    return out;
  }, [compileErrors, instanceParse, selected, isDirty]);

  function createInstance() {
    const n = instances.length + 1;
    const item: InstanceItem = { id: newId(), name: `instance-${n}`, jsonText: "{\n\n}" };
    setInstances([item, ...instances]);
    setSelectedId(item.id);
  }

  async function uploadJsonFile(file: File) {
    const text = await file.text();
    const item: InstanceItem = { id: newId(), name: file.name, jsonText: text };
    setInstances([item, ...instances]);
    setSelectedId(item.id);
  }

  function renameInstance(id: string, name: string) {
    setInstances(instances.map((x) => (x.id === id ? { ...x, name } : x)));
  }

  function updateInstanceJsonText(id: string, jsonText: string) {
    setInstances(instances.map((x) => (x.id === id ? { ...x, jsonText } : x)));
  }

  return (
    <div className="shell">
      <Sidebar
        instances={instances}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onCreate={createInstance}
        onUploadFile={uploadJsonFile}
        onRename={renameInstance}
        onChangeJsonText={updateInstanceJsonText}
      />

      <main className="main">
        <section className="top">
          <EditorPanel
            dsl={dsl}
            onChange={setDsl}
            onCompile={runCompile}
            isDirty={isDirty}
            canCompile={canCompile}
          />
          <SchemaPanel schemaText={schemaText} />
        </section>

        <section className="middle">
          <FormPanel schemaText={schemaText} instanceOk={instanceParse.ok} instanceValue={instanceParse.ok ? instanceParse.value : null} />
        </section>

        <section className="bottom">
          <ErrorPanel errors={errors} />
        </section>
      </main>
    </div>
  );
}
