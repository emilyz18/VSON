import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import type { Theme } from "../state/useTheme";

type Props = {
  dsl: string;
  onChange: (next: string) => void;
  onCompile: () => void;
  hasUncompiledChanges: boolean;
  isCompiling: boolean;
  canCompile: boolean;
  theme: Theme;
};

export default function EditorPanel({
  dsl,
  onChange,
  onCompile,
  hasUncompiledChanges,
  isCompiling,
  canCompile,
  theme,
  maxHeight,
  updateMaxHeight,
}: Props & { maxHeight: string; updateMaxHeight: (newHeight: string) => void }) {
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
          theme={theme}
          extensions={[javascript({ jsx: true })]}
          onChange={(value) => {
            onChange(value);
            const editorHeight = document.querySelector(".codeContainer")?.clientHeight || 0;
            updateMaxHeight(`${editorHeight / window.innerHeight * 100}vh`);
          }}
          minHeight={parseFloat(maxHeight) < 50 ? "50vh" : maxHeight}
          basicSetup={{
            lineNumbers: true,
            autocompletion: false,
          }}
        />
      </div>
    </div>
  );
}
