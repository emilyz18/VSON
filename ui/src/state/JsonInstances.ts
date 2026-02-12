import { useCallback, useMemo, useState } from "react";
import type { InstanceItem } from "../components/Sidebar";

function newId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useJsonInstances() {
  const initialId = useMemo(() => newId(), []);

  const [instances, setInstances] = useState<InstanceItem[]>([
    { id: initialId, name: "json-1", jsonText: "{\n\n}" },
  ]);
  const [selectedId, setSelectedId] = useState<string>(initialId);

  const selected = useMemo(
    () => instances.find((x) => x.id === selectedId) ?? null,
    [instances, selectedId]
  );

  const createInstance = useCallback(() => {
    const item: InstanceItem = {
      id: newId(),
      name: `json-${instances.length + 1}`,
      jsonText: "{\n\n}",
    };

    setInstances((prev) => [item, ...prev]);
    setSelectedId(item.id);
  }, [instances.length]);

  const uploadJsonFile = useCallback(async (file: File) => {
    const text = await file.text();
    const item: InstanceItem = { id: newId(), name: file.name, jsonText: text };
    setInstances((prev) => [item, ...prev]);
    setSelectedId(item.id);
  }, []);

  const renameInstance = useCallback((id: string, name: string) => {
    setInstances((prev) => prev.map((x) => (x.id === id ? { ...x, name } : x)));
  }, []);

  const updateInstanceJsonText = useCallback((id: string, jsonText: string) => {
    setInstances((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        if (x.jsonText === jsonText) return x;
        return { ...x, jsonText };
      })
    );
  }, []);

  return {
    instances,
    selectedId,
    setSelectedId,
    selected,
    createInstance,
    uploadJsonFile,
    renameInstance,
    updateInstanceJsonText,
  };
}
