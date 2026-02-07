import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";

type Props = {
  dsl: string;
  onChange: (next: string) => void;
  onCompile: () => void;
  hasUncompiledChanges: boolean;
  isCompiling: boolean;
  canCompile: boolean;
};

export default function EditorPanel({
  dsl,
  onChange,
  onCompile,
  hasUncompiledChanges,
  isCompiling,
  canCompile,
}: Props) {
  let badgeText = "compiled";
  let badgeClass = "badge ok";

  if (isCompiling) {
    badgeText = "compiling...";
    badgeClass = "badge warn";
  } else if (hasUncompiledChanges) {
    badgeText = "uncompiled";
    badgeClass = "badge warn";
  }

  return (
    <div className="panel">
      <div className="panelHeader">
        <div>
          Edit VSON
          <span className={badgeClass}>{badgeText}</span>
        </div>
        
        <div className="actions">
          
          <button type="button" onClick={onCompile} disabled={!canCompile}>
            Compile
          </button>
        </div>
      </div>

      <div className="codeContainer">
        <CodeMirror
          value={dsl}
          theme="dark"
          extensions={[javascript({ jsx: true })]}
          onChange={(value) => onChange(value)}
          basicSetup={{
            lineNumbers: true,
            autocompletion: false,
          }}
        />
      </div>
    </div>
  );
}
