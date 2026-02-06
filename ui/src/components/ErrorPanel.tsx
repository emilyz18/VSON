type Props = {
  errors: string[];
};

export default function ErrorPanel({ errors }: Props) {
  return (
    <div className="panel errors">
      <div className="panelHeader">Errors</div>
      {errors.length ? (
        <pre className="pre errorsPre">{errors.join("\n")}</pre>
      ) : (
        <div className="hint">No errors.</div>
      )}
    </div>
  );
}
