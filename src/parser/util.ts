import { RuleContext } from "antlr4ts";

// Returns type context names with more general contexts first
// Unknown contexts are marked as "_"
export function getContextPath(context: RuleContext | undefined): string[] {
    if (context === undefined) {
        return ["_"];
    }

    return (context.constructor.name || "_").split("_").reverse();
}