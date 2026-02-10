import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import type { Theme } from "../state/useTheme";

type Props = {
  schemaText: string;
  onOpenForm: () => void;
  theme: Theme;
};

export default function SchemaPanel({ schemaText, onOpenForm, theme }: Props) {
  const hasSchema = schemaText.trim().length > 0;

  return (
    <div className="panel">
      <div className="panelHeader">
        <div>JSON Schema</div>

        <div className="actions">
          <button type="button" onClick={onOpenForm} disabled={!hasSchema}>
            Validate JSON
          </button>
        </div>
      </div>

      {hasSchema ? (
        <div className="codeContainer">
          <CodeMirror
            value={schemaText}
            theme={theme}
            extensions={[json()]}
            editable={false}
            minHeight="50vh"
            basicSetup={{
              lineNumbers: true,
              autocompletion: false,
            }}
          />
        </div>
      ) : (
        <div className="hint">No schema yet. Compile your DSL to generate JSON Schema.</div>
      )}
    </div>
  );
}
