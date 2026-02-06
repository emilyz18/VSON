type Props = {
  schemaText: string;
};

export default function SchemaPanel({ schemaText }: Props) {
  return (
    <div className="panel right">
      <div className="panelHeader">JSON Schema</div>
      <pre className="pre">{schemaText}</pre>
    </div>
  );
}
