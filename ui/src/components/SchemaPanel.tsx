import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import type { Theme } from "../state/useTheme";
import { forwardRef, useEffect, useRef } from "react";

type Props = {
  schemaText: string;
  onOpenForm: () => void;
  theme: Theme;
  maxHeight: string;
  updateMaxHeight: (newHeight: string) => void;
};

const SchemaPanel = forwardRef<HTMLDivElement, Props>(function SchemaPanel(
  { schemaText, onOpenForm, theme, maxHeight, updateMaxHeight }: Props,
  panelRef
) {
  const hasSchema = schemaText.trim().length > 0;
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasSchema) return;

    const toVh = (px: number) =>
      window.innerHeight > 0 ? (px / window.innerHeight) * 100 : 0;

    const measure = () => {
      requestAnimationFrame(() => {
        const h = el.clientHeight || 0;
        const vh = toVh(h);
        updateMaxHeight(`${vh}vh`);
      });
    };

    measure();

    const onResize = () => measure();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [schemaText, hasSchema, updateMaxHeight]);

  return (
    <div className="panel schemaPanel" ref={panelRef}>
      <div className="panelHeader">
        <div>JSON Schema</div>
        <div className="actions">
          <button type="button" onClick={onOpenForm} disabled={!hasSchema}>
            Validate JSON
          </button>
        </div>
      </div>

      {hasSchema ? (
        <div className="codeContainer" ref={containerRef}>
          <CodeMirror
            value={schemaText}
            theme={theme}
            extensions={[json()]}
            editable={false}
            minHeight={parseFloat(maxHeight) < 50 ? "50vh" : maxHeight}
            basicSetup={{
              lineNumbers: true,
              autocompletion: false,
            }}
          />
        </div>
      ) : (
        <div className="hint">
          No schema yet. Compile your DSL to generate JSON Schema.
        </div>
      )}
    </div>
  );
});

export default SchemaPanel;
