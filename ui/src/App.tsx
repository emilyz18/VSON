import { useCallback, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import EditorPanel from "./components/EditorPanel";
import SchemaPanel from "./components/SchemaPanel";
import ErrorPanel from "./components/ErrorPanel";
import FormPanel from "./components/FormPanel";
import TutorialWindow from "./components/TutorialWindow";
import "./App.css";

import { safeJsonParse } from "./lib/json";
import { buildErrors } from "./lib/errors";
import { useJsonInstances } from "./state/JsonInstances";
import { useCompileFlow } from "./state/useCompileFlow";
import { useTheme } from "./state/useTheme";

export default function App() {
  const instances = useJsonInstances();
  const compileFlow = useCompileFlow();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [schemaRect, setSchemaRect] = useState<DOMRect | null>(null);
  const schemaPanelRef = useRef<HTMLDivElement | null>(null);
  const [theme, setTheme] = useTheme();
  const [maxHeight, setMaxHeight] = useState("50vh");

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

  const updateMaxHeight = useCallback((newHeight: string) => {
    setMaxHeight((prev) => {
      const prevValue = parseFloat(prev);
      const nextValue = parseFloat(newHeight);
      // round to prevent jitter
      const prevRounded = Math.round(prevValue * 100) / 100;
      const nextRounded = Math.round(nextValue * 100) / 100;
      return prevRounded === nextRounded ? prev : `${nextRounded}vh`;
    });
  }, []);

  const openTutorial = () => {
    const el =
      schemaPanelRef.current ?? (document.querySelector(".schemaPanel") as HTMLDivElement | null);

    setSchemaRect(el ? el.getBoundingClientRect() : null);
    setTutorialOpen(true);
  };

  return (
    <div className="shell">
      <TutorialWindow
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
        initialRect={schemaRect}
      />
      <header className="appHeader">
        <img
          className="logo"
          alt="Logo"
          src={theme === "dark" ? "dark_logo.png" : "light_logo.png"}
        />
        <h1>Validate Schema Object Notation</h1>
        <div className="topRightControls">
          <button
          type="button"
          className="instructionsBtn"
          onClick={openTutorial}
          >
            Reference
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={theme === "dark"}
            aria-label="Dark mode"
            title={
              theme === "dark"
                ? "Dark mode on (click for light)"
                : "Light mode (click for dark)"
            }
            className="themeSwitch"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span className="themeSwitchTrack">
              <span className="themeSwitchIcon themeSwitchSun" aria-hidden>☀️</span>
              <span className="themeSwitchIcon themeSwitchMoon" aria-hidden>🌙</span>
              <span className="themeSwitchThumb" />
            </span>
          </button>
        </div>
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
            theme={theme}
            maxHeight={maxHeight}
          />

          <SchemaPanel
            ref={schemaPanelRef}
            schemaText={compileFlow.schemaText}
            onOpenForm={() => setSidebarOpen(true)}
            theme={theme}
            maxHeight={maxHeight}
            updateMaxHeight={updateMaxHeight}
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
        theme={theme}
      >
        <FormPanel
          schemaText={compileFlow.schemaText}
          selectedInstanceId={instances.selected?.id ?? null}
          selectedInstanceJsonText={instances.selected?.jsonText ?? ""}
          onChangeInstanceJsonText={instances.updateInstanceJsonText}
          theme={theme}
          maxHeight={maxHeight}
        />
      </Sidebar>
    </div>
  );
}
