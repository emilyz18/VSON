import { useRef } from "react";

export type InstanceItem = {
  id: string;
  name: string;
  jsonText: string;
};

type Props = {
  instances: InstanceItem[];
  selectedId: string;
  onSelect: (id: string) => void;

  onCreate: () => void;
  onUploadFile: (file: File) => void;

  onRename: (id: string, name: string) => void;
  onChangeJsonText: (id: string, jsonText: string) => void;
};

export default function Sidebar({
  instances,
  selectedId,
  onSelect,
  onCreate,
  onUploadFile,
  onRename,
  onChangeJsonText,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const selected = instances.find((x) => x.id === selectedId) ?? null;

  return (
    <aside className="sidebar">
      <div className="sidebarHeader">
        <div className="title">Instances</div>
        <button type="button" onClick={onCreate}>
          New
        </button>
      </div>

      <button type="button" className="uploadBtn" onClick={() => inputRef.current?.click()}>
        Upload JSON
      </button>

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

      <div className="instanceList">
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
        <div className="instanceEditor">
          <label>
            Name
            <input value={selected.name} onChange={(e) => onRename(selected.id, e.target.value)} />
          </label>

          <label>
            JSON
            <textarea
              value={selected.jsonText}
              onChange={(e) => onChangeJsonText(selected.id, e.target.value)}
              spellCheck={false}
            />
          </label>
        </div>
      ) : (
        <div className="hint">Create or select an instance.</div>
      )}
    </aside>
  );
}
