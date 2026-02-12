import { useEffect, useMemo, useState } from "react";
import { customizeValidator } from "@rjsf/validator-ajv8";
import Ajv2020 from "ajv/dist/2020";
import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import type { Theme } from "../state/useTheme";
import Form from "@rjsf/react-bootstrap";


type Props = {
  schemaText: string;

  selectedInstanceId: string | null;
  selectedInstanceJsonText: string;
  onChangeInstanceJsonText: (id: string, jsonText: string) => void;
  theme: Theme;
  maxHeight: string;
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
  theme,
  maxHeight,
}: Props) {
  const parsedSchema = useMemo(() => safeParseJson<any>(schemaText), [schemaText]);
  const parsedInstance = useMemo(
    () => safeParseJson<any>(selectedInstanceJsonText),
    [selectedInstanceJsonText]
  );

const [validation, setValidation] = useState<{ hasRun: boolean; errors: any[] }>({
  hasRun: false,
  errors: [],
});

useEffect(() => {
  setValidation({ hasRun: false, errors: [] });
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
  const uiSchema = useMemo(
  () => ({
    "ui:submitButtonOptions": {
      submitText: "Validate",
    },
  }),
  []
);

  const formData = parsedInstance.ok ? parsedInstance.value : undefined;

  const writeMergedToInstance = (nextFormData: any) => {
    if (!selectedInstanceId) return;
    const nextText = JSON.stringify(nextFormData ?? {}, null, 2);
    if (nextText === selectedInstanceJsonText) return;
    onChangeInstanceJsonText(selectedInstanceId, nextText);
  };

  return (
    <div>
      {!parsedInstance.ok ? (
        <div className="hint">
          Instance JSON is invalid. Form changes will replace it with valid JSON.
        </div>
      ) : null}
      <div className="formPanelRjsf">
        <Form
          schema={schema}
          uiSchema={uiSchema}
          validator={validator2020}
          formData={formData}
          liveValidate={true}
          noHtml5Validate={true}
          showErrorList={false}
          onChange={(e) => {
            writeMergedToInstance(e.formData);
            if (validation.hasRun) {
              setValidation({ hasRun: true, errors: normalizeErrors(e.errors ?? []),});
            }
          }}
          onError={(errors) =>
            setValidation({ hasRun: true, errors: normalizeErrors(errors ?? []) })
          }
          onSubmit={(e) => {
            writeMergedToInstance(e.formData);
            setValidation({ hasRun: true, errors: [] });
          }}
        />
      </div>


      <div className="panel validationErrors">
        <div className="panelHeader">Validation errors</div>

        <div className="validationErrorsCodeMirror">
          {!validation.hasRun ? (
            <div className="validationHint">
              Click <i>Validate</i> to run schema validation and see errors here.
            </div>
          ) : (
            <CodeMirror
              value={
                validation.errors.length > 0
                  ? JSON.stringify(validation.errors, null, 2)
                  : "No validation errors found ✅"
              }
              theme={theme}
              extensions={[json()]}
              readOnly={true}
              minHeight={parseFloat(maxHeight) < 50 ? "50vh" : maxHeight}
              basicSetup={{
                lineNumbers: true,
                autocompletion: false,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
