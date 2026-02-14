import _ from 'lodash';
import {getContextName, getContextPath} from '../parser/util';
import {RuleContext} from 'antlr4ts';

type Tokens = [string, string[]];

interface SyntaxError {
  msg: string; // The raw ANTLR error message
  line: number;
  column: number;
}

type Errors = SyntaxError;

type ErrorContextObject = {
  [key: string]: Errors[] | ErrorContextObject;
};

// Parses and returns relevant tokens from error context messages
// Unopinionated so callers/users must decide what to do with the tokens
function getErrorTokens(msg: string): Tokens {
  // Assumes messages are one of:
  // missing 'x' at 'y' -> returns [x, [y]]
  // mismatched input 'x' expecting 'y' | {'y', 'z', ...} -> returns [x, [y]] or [x, [y, z, ...]]
  // extraneous input 'x' expecting 'y' | {'y', 'z', ...} -> returns [x, [y]] or [x, [y, z, ...]]
  
  const pattern = /(?:missing|mismatched input|extraneous input)\s+'([^']*)'\s+(?:at|expecting)\s+(?:'([^']*)'|([^{}\s,]+)|\{((?:\s*(?:'[^']*'|[^,'}\s]+)\s*,?)+)\})/;
  const match = msg.match(pattern);

  if (!match) {
    return ["", []];
  }

  // single quoted token
  if (match[2]) return [match[1], [match[2]]];

  // single unquoted token
  if (match[3]) return [match[1], [match[3]]];

  // multiple tokens inside { ... }
  if (match[4]) {
    const tokens = Array.from(
      match[4].matchAll(/'([^']*)'|([^,'}\s]+)/g),
      m => m[1] ?? m[2]
    );
    return [match[1], tokens];
  }

  return ["", []];
}

export function formatErrorMessage(ctx: RuleContext | undefined, msg: string, line: number, column: number): string {
  const prefix = `line ${line} column ${column}: `;
  const ctxName = getContextName(ctx);
  const tokens = getErrorTokens(msg);

  console.log(tokens);
  console.log(ctxName)

  switch (ctxName) {
    case "ProgramContext": {
      // Handles missing brackets, parentheses, semicolons, colons
      let expected = "";
      let received = "";

      if (tokens?.[0] === "}" || tokens[1].includes("}")) {
        // Special case: missing closing bracket '}' is expected
        expected = `'}'`;
        received = `''`;
      } else {
        expected = `'${tokens?.[0]}'`;
        received = tokens?.[1].map(s => `'${s}'`).join(", ");
      }

      return prefix + `missing ${expected} before ${received}`;
    }
    case "TypeContext": {
      // Handles unknown field types
      let expected = "";
      let received = "";
      let message = "";

      if (tokens?.[0] === ",") {
        // Special case: too many arguments/misordered arguments for 'add', 'addOptional'
        message = `too many arguments`;
      } else {
        expected = [...tokens?.[1].filter(s => s !== "IDENTIFIER").map(s => `'${s}'`), "schema reference type"].join(", ");
        received = `'${tokens?.[0]}'`;
        message = `got unknown type ${received}, expected ${expected}`;
      }

      return prefix + message;
    }
    case "FielddefContext": {
      // Handles semicolons on non-terminal fields or mistyped @optional macro on fields
      const expected = [`';'`, `@optional`].join(", or did you forget ")
      const received = `'${tokens?.[0]}'`;

      return prefix + `got ${received}, expected ${expected}?`;
    }
    case "ToplevelifstatementContext": {
      // Handles mistyped 'has' statements
      const expected = tokens?.[1].map(s => `'${s}'`).join(", ");
      const received = `'${tokens?.[0]}'`;

      return prefix + `got ${received}, expected ${expected}`;
    }
    case "HasConditionContext": {
      // Handles mistyped logical operators
      const expected = tokens?.[1].filter(s => s === "&&" || s === "||").map(s => `'${s}'`).join(", ");

      return prefix + `expected ${expected}`;
    }
    case "HasConditionAtomContext": {
      let expected = "";
      let received = "";
      let message = "";

      if (tokens?.[1].includes("has")) {
        expected = tokens?.[1].filter(s => s === "has").map(s => `'${s}'`).join(", ");
        received = `'${tokens?.[0]}'`;
        message = `got ${received}, did you mean ${expected}?`;
      } else if (tokens?.[0] === ",") {
        // Special case: too many arguments for 'has'
        message = `too many arguments`;
      } else {
        // Special case: misordered arguments for 'has'
        received = `'${tokens?.[0]}'`;
        message = `got ${received}, expected schema reference type`;
      }

      return prefix + message;
    }
    case "String_argumentContext": {
      // Handles misordered arguments for 'has/mutate' statements (expected string argument)
      const received = `'${tokens?.[0]}'`;
      
      return prefix + `got ${received}, expected argument of type 'string'`;
    }
    case "MutateAddContext": {
      // Handles misordered arguments for 'add' statements (expected schema type)
      const received = `'${tokens?.[0]}'`;

      return prefix + `got ${received}, expected schema reference type`;
    }
    case "MutateAddOptionalContext": {
      // Handles misordered arguments for 'addOptional' statements (expected schema type)
      const received = `'${tokens?.[0]}'`;

      return prefix + `got ${received}, expected schema reference type`;
    }
    case "MutateRemoveContext": {
      // Handles invalid arguments for 'remove' statements (too many arguments)
      return prefix + `too many arguments`;
    }
    default:
      return "";
  }

  return "";
}

// Mapping of context names to errors
export class ErrorContext {
  _ctx: ErrorContextObject = {};
  _msg: string = ""; // The accumulated error message

  _appendMessage(msg: string): string {
    this._msg = this._msg + msg + '\n';
    return this._msg;
  }

  context(): ErrorContextObject {
    return this._ctx;
  }

  message(): string {
    return this._msg;
  }

  errors(ctx: RuleContext | undefined): Errors[] {
    if (ctx === undefined) {
        return [];
    }

    const path = getContextPath(ctx);
    return _.get(this._ctx, path, []);
  }

  setErrors(ctx: RuleContext | undefined, errors: Errors[]): void {
    errors.forEach(error => {
      this._appendMessage(formatErrorMessage(ctx, error.msg, error.line, error.column));
    });

    const path = getContextPath(ctx);
    _.set(this._ctx, path, errors);
  }

  addError(ctx: RuleContext | undefined, error: Errors): void {
    this._appendMessage(formatErrorMessage(ctx, error.msg, error.line, error.column));

    const path = getContextPath(ctx);
    const errors = _.get(this._ctx, path, []);

    if (errors.length === 0) {
      _.set(this._ctx, path, []);
    }

    _.get(this._ctx, path, []).push(error);
  }
}
