import { useRef, type ReactNode } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import type { Theme } from "../state/useTheme";

export type InstanceItem = {
  id: string;
  name: string;
  jsonText: string;
};

type Props = {
  open: boolean;
  onClose: () => void;

  instances: InstanceItem[];
  selectedId: string;
  onSelect: (id: string) => void;

  onCreate: () => void;
  onUploadFile: (file: File) => void;

  onRename: (id: string, name: string) => void;
  onChangeJsonText: (id: string, jsonText: string) => void;

  theme: Theme;
  children?: ReactNode;
};

export default function Sidebar({
  open,
  onClose,
  instances,
  selectedId,
  onSelect,
  onCreate,
  onUploadFile,
  onRename,
  onChangeJsonText,
  theme,
  children,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const selected = instances.find((x) => x.id === selectedId) ?? null;

  if (!open) return null;

  return (
    <div
      className="sidebarOverlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <aside className="sidebar" role="dialog" aria-modal="true" aria-label="Sidebar">
        <div className="sidebarHeader">
          <div className="title">JSON Validation</div>

          <div className="sidebarHeaderActions">
            <button type="button" className="uploadBtn" onClick={() => inputRef.current?.click()}>
              Upload JSON
            </button>
            <button type="button" onClick={onCreate}>
              New
            </button>
            <button type="button" className="sidebarClose" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="uploadInput"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUploadFile(f);
            e.currentTarget.value = "";
          }}
        />

        <div className="instanceGrid">
          {instances.map((it) => (
            <button
              key={it.id}
              type="button"
              className={it.id === selectedId ? "instance active" : "instance"}
              onClick={() => onSelect(it.id)}
              title={it.name}
            >
              {it.name}
            </button>
          ))}
        </div>

        {selected ? (
          <div className="instanceEditor panel form">
            <div className="panelHeader">Edit JSON</div>
            <input value={selected.name} onChange={(e) => onRename(selected.id, e.target.value)} />

            <div className="sidebarCodeMirror">
              <CodeMirror
                value={selected.jsonText}
                theme={theme}
                extensions={[json()]}
                onChange={(value) => onChangeJsonText(selected.id, value)}
                basicSetup={{
                  lineNumbers: true,
                  autocompletion: false,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="hint">Create or select an instance.</div>
        )}

        {children ? <div className="sidebarChildren">{children}</div> : null}
      </aside>
    </div>
  );
}
