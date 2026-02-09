import { RuleContext } from "antlr4ts";

// Returns type context names with more general contexts first
// Unknown contexts are marked as "ProgramContext"
export function getContextPath(context: RuleContext | undefined): string[] {
    return (context?.constructor.name || "ProgramContext").split("_").reverse();
}