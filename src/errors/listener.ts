import { ANTLRErrorListener, RecognitionException, Recognizer } from "antlr4ts";
import { ErrorContext } from "./context";
import _ from "lodash";

export class ErrorListener<T> implements ANTLRErrorListener<T> {
    errorCtx: ErrorContext = new ErrorContext();

    syntaxError = (
        recognizer: Recognizer<T, any>,
        offendingSymbol: T | undefined,
        line: number,
        charPositionInLine: number,
        msg: string,
        e: RecognitionException | undefined
    ): void => {
        // Matches unexpected token
        const text = msg.match(/mismatched input '([^']+)'/)?.[1] || "";
        
        this.errorCtx.addError(
            e?.context,
            {
                text: text,
                line: line,
                column: charPositionInLine + 1, // Convert to 1-indexing
            }
        );

        console.log(this.errorCtx.getContext());
    };
}