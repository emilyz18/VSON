import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";

type Props = {
  schemaText: string;
  onOpenForm: () => void;
};

export default function SchemaPanel({ schemaText, onOpenForm }: Props) {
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
            theme="dark"
            extensions={[json()]}
            editable={false}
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
