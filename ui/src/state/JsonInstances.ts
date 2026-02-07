import { useCallback, useMemo, useState } from "react";
import type { InstanceItem } from "../components/Sidebar";

function newId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useJsonInstances() {
  const [instances, setInstances] = useState<InstanceItem[]>([
    { id: newId(), name: "json-1", jsonText: "{\n\n}" },
  ]);
  const [selectedId, setSelectedId] = useState<string>(instances[0]?.id ?? "");

  const selected = useMemo(
    () => instances.find((x) => x.id === selectedId) ?? null,
    [instances, selectedId]
  );

  const createInstance = useCallback(() => {
    setInstances((prev) => {
      const n = prev.length + 1;
      const item: InstanceItem = { id: newId(), name: `json-${n}`, jsonText: "{\n\n}" };
      setSelectedId(item.id);
      return [item, ...prev];
    });
  }, []);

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
    setInstances((prev) => prev.map((x) => (x.id === id ? { ...x, jsonText } : x)));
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
