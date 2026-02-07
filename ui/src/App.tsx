import { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import EditorPanel from "./components/EditorPanel";
import SchemaPanel from "./components/SchemaPanel";
import ErrorPanel from "./components/ErrorPanel";
import FormPanel from "./components/FormPanel";
import "./App.css";

import { safeJsonParse } from "./lib/json";
import { buildErrors } from "./lib/errors";
import { useJsonInstances } from "./state/JsonInstances";
import { useCompileFlow } from "./state/useCompileFlow";

export default function App() {
  const instances = useJsonInstances();
  const compileFlow = useCompileFlow();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const instanceParse = useMemo(
    () => safeJsonParse(instances.selected?.jsonText ?? "{}"),
    [instances.selected?.jsonText]
  );

  const errors = useMemo(() => {
    const instanceJsonError =
      instances.selected && !instanceParse.ok ? instanceParse.error : null;

    return buildErrors({
      compileErrors: compileFlow.compileErrors,
      instanceJsonError,
    });
  }, [compileFlow.compileErrors, instances.selected, instanceParse]);

  return (
    <div className="shell">
      <header className="appHeader">
        <h1>Validate Schema Object Notation (VSON)</h1>
      </header>

      <main className="main">
        <section className="top">
          <EditorPanel
            dsl={compileFlow.dsl}
            onChange={compileFlow.setDsl}
            onCompile={compileFlow.runCompile}
            hasUncompiledChanges={compileFlow.hasUncompiledChanges}
            isCompiling={compileFlow.isCompiling}
            canCompile={compileFlow.canCompile}
          />

          <SchemaPanel
            schemaText={compileFlow.schemaText}
            onOpenForm={() => setSidebarOpen(true)}
          />
        </section>

        <section className="bottom">
          <ErrorPanel errors={errors} />
        </section>
      </main>

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        instances={instances.instances}
        selectedId={instances.selectedId}
        onSelect={instances.setSelectedId}
        onCreate={instances.createInstance}
        onUploadFile={instances.uploadJsonFile}
        onRename={instances.renameInstance}
        onChangeJsonText={instances.updateInstanceJsonText}
      >
        <FormPanel
          schemaText={compileFlow.schemaText}
          selectedInstanceId={instances.selected?.id ?? null}
          selectedInstanceJsonText={instances.selected?.jsonText ?? ""}
          onChangeInstanceJsonText={instances.updateInstanceJsonText}
        />
      </Sidebar>
    </div>
  );
}
