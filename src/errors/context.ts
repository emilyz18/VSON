import _ from "lodash";
import { getContextPath } from "../parser/util";
import { RuleContext } from "antlr4ts";

interface SyntaxError {
    text: string;
    line?: number;
    column?: number;
}

type Errors = SyntaxError;

type ErrorContextObject = {
    [key: string]: Errors[] | ErrorContextObject;
}

// Mapping of context names to errors
export class ErrorContext {
    _ctx: ErrorContextObject = {};

    getContext(): ErrorContextObject {
        return this._ctx;
    }

    getErrors(ctx: RuleContext | undefined): Errors[] {
        const path = getContextPath(ctx);
        return _.get(this._ctx, path, []);
    }

    setErrors(ctx: RuleContext | undefined, values: Errors[]): void {
        const path = getContextPath(ctx);
        _.set(this._ctx, path, values);
    }

    addError(ctx: RuleContext| undefined, value: Errors): void {
        const path = getContextPath(ctx);
        const errors = _.get(this._ctx, path, []);

        if (errors.length === 0) {
            _.set(this._ctx, path, []);
        }

        _.get(this._ctx, path, []).push(value);
    }
}