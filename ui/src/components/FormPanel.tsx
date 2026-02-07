import { useEffect, useMemo, useState } from "react";
import Form from "@rjsf/core";
import { customizeValidator } from "@rjsf/validator-ajv8";
import Ajv2020 from "ajv/dist/2020";

type Props = {
  schemaText: string;

  selectedInstanceId: string | null;
  selectedInstanceJsonText: string;
  onChangeInstanceJsonText: (id: string, jsonText: string) => void;
};

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function safeParseJson<T>(text: string): Parsed<T> {
  try {
    return { ok: true, value: JSON.parse(text) as T };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: msg };
  }
}

function normalizeErrors(errs: any[]): any[] {
  if (!Array.isArray(errs)) return [];
  return errs
    .map((e) => (e && typeof e === "object" ? e : { stack: String(e) }))
    .filter(Boolean);
}

function isPlainObject(v: unknown): v is Record<string, any> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// merge for objects. replaces arrays and primitives
function mergeJSON(base: any, patch: any): any {
  if (!isPlainObject(base) || !isPlainObject(patch)) return patch;

  const out: Record<string, any> = { ...base };
  for (const key of Object.keys(patch)) {
    const b = (base as any)[key];
    const p = (patch as any)[key];

    if (isPlainObject(b) && isPlainObject(p)) out[key] = mergeJSON(b, p);
    else out[key] = p;
  }
  return out;
}

const validator2020 = customizeValidator({
  AjvClass: Ajv2020,
  ajvOptionsOverrides: {
    allErrors: true,
    strict: false,
  },
});

export default function FormPanel({
  schemaText,
  selectedInstanceId,
  selectedInstanceJsonText,
  onChangeInstanceJsonText,
}: Props) {
  const parsedSchema = useMemo(() => safeParseJson<any>(schemaText), [schemaText]);
  const parsedInstance = useMemo(
    () => safeParseJson<any>(selectedInstanceJsonText),
    [selectedInstanceJsonText]
  );

  const [lastErrors, setLastErrors] = useState<any[]>([]);

  useEffect(() => {
    setLastErrors([]);
  }, [selectedInstanceId, schemaText]);

  const hasSchema = schemaText.trim().length > 0;
  const hasInstance = Boolean(selectedInstanceId);

  if (!hasSchema) {
    return (
      <div className="panel form">
        <div className="panelHeader">Form</div>
        <div className="hint">Compile to generate a schema.</div>
      </div>
    );
  }

  if (!hasInstance) {
    return (
      <div className="panel form">
        <div className="panelHeader">Form</div>
        <div className="hint">Create or select an instance first.</div>
      </div>
    );
  }

  if (!parsedSchema.ok) {
    return (
      <div className="panel form">
        <div className="panelHeader">Form</div>
        <pre className="pre">{`Schema JSON parse error: ${parsedSchema.error}`}</pre>
      </div>
    );
  }

  const schema = parsedSchema.value;

  // reads from the textarea JSON if it is valid, otherwise it starts empty.
  const formData = parsedInstance.ok ? parsedInstance.value : undefined;

  const writeMergedToInstance = (nextFormData: any) => {
    if (!selectedInstanceId) return;

    if (parsedInstance.ok) {
      const merged = mergeJSON(parsedInstance.value, nextFormData);
      onChangeInstanceJsonText(selectedInstanceId, JSON.stringify(merged, null, 2));
    } else {
      onChangeInstanceJsonText(selectedInstanceId, JSON.stringify(nextFormData ?? {}, null, 2));
    }
  };

  return (
    <div>
      {!parsedInstance.ok ? (
        <div className="hint">
          Instance JSON is invalid. Form changes will replace it with valid JSON.
        </div>
      ) : null}

      <Form
        schema={schema}
        validator={validator2020}
        formData={formData}
        liveValidate={true}
        noHtml5Validate={true}
        showErrorList={false}
        onChange={(e) => {
          writeMergedToInstance(e.formData);
          setLastErrors(normalizeErrors(e.errors ?? []));
        }}
        onError={(errors) => setLastErrors(normalizeErrors(errors ?? []))}
        onSubmit={(e) => {
          writeMergedToInstance(e.formData);
          setLastErrors([]);
        }}
      />

      <div className="panel validationErrors">
        <div className="panelHeader">Validation errors</div>

        {lastErrors.length > 0 ? (
          <pre className="pre">{JSON.stringify(lastErrors, null, 2)}</pre>
        ) : (
          <pre className="pre">No Errors!</pre>
        )}
      </div>
    </div>
  );
}
