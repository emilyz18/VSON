import { RuleContext } from "antlr4ts";

// Returns the name of the context, defaults to "ProgramContext"
export function getContextName(context: RuleContext | undefined): string {
    if (context === undefined) {
        return "ProgramContext";
    }

    return context.constructor.name;
}

// Returns an array of type context names with more general contexts first
// Unknown contexts are marked as "ProgramContext"
export function getContextPath(context: RuleContext | undefined): string[] {
    return getContextName(context).split("_").reverse();
}