type Props = {
  schemaText: string;
  instanceOk: boolean;
  instanceValue: any | null;
};

export default function FormPanel({ schemaText, instanceOk, instanceValue }: Props) {
  return (
    <div className="panel form">
      <div className="panelHeader">Validate instance against schema</div>

      <div style={{ padding: 10, display: "grid", gap: 10 }}>
        <div className="hint">
          RJSF will render here later. For now this shows the current instance JSON parse status.
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div className="panel" style={{ gridTemplateRows: "auto 1fr" }}>
            <div className="panelHeader">Instance parsed</div>
            {instanceOk ? (
              <pre className="pre">{JSON.stringify(instanceValue, null, 2)}</pre>
            ) : (
              <div className="hint">Instance JSON is invalid.</div>
            )}
          </div>

          <div className="panel" style={{ gridTemplateRows: "auto 1fr" }}>
            <div className="panelHeader">Schema (text)</div>
            <pre className="pre">{schemaText}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
