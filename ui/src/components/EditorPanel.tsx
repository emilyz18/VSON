type Props = {
  dsl: string;
  onChange: (next: string) => void;

  onCompile: () => void;
  isDirty: boolean;
  canCompile: boolean;
};

export default function EditorPanel({ dsl, onChange, onCompile, isDirty, canCompile }: Props) {
  return (
    <div className="panel left">
      <div className="panelHeader panelHeaderRow">
        <div>DSL</div>

        <div className="panelHeaderActions">
          {isDirty ? <span className="badge">edited</span> : <span className="badge ok">compiled</span>}
          <button type="button" onClick={onCompile} disabled={!canCompile}>
            Compile
          </button>
        </div>
      </div>

      <textarea
        className="editor"
        value={dsl}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your DSL here..."
        spellCheck={false}
      />
    </div>
  );
}
