export function buildErrors(args: {
  compileErrors: string[];
  instanceJsonError?: string | null;
}) {
  const out: string[] = [];

  for (const e of args.compileErrors) out.push(`${e}`);
  if (args.instanceJsonError) out.push(`[frontend: JSON] ${args.instanceJsonError}`);

  return out;
}
