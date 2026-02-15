import _ from 'lodash';
import {getContextName, getContextPath} from '../parser/util';
import {RuleContext} from 'antlr4ts';
import { FuzzySearch } from './search';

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

function extract(quoted?: string, unquoted?: string, group?: string): string[] {
  if (quoted) return [quoted];
  if (unquoted) return [unquoted];

  if (group) {
    return Array.from(
      group.matchAll(/'([^']*)'|([^,'}\s]+)/g),
      m => m[1] ?? m[2]
    );
  }

  return [];
}

// Parses and returns relevant tokens from error context messages with received values first and expected values second
// Unopinionated so callers/users must decide what to do with the tokens
function getErrorTokens(msg: string): Tokens {
  // Assumes messages are one of:
  // missing 'x' | {'x', 'z', ...} at 'y' -> returns [y, [x]] or [y, [x, z, ...]]
  // mismatched input 'x' expecting 'y' | {'y', 'z', ...} -> returns [x, [y]] or [x, [y, z, ...]]
  // extraneous input 'x' expecting 'y' | {'y', 'z', ...} -> returns [x, [y]] or [x, [y, z, ...]]
  
  // const pattern = /(?:missing|mismatched input|extraneous input)\s+'([^']*)'\s+(?:at|expecting)\s+(?:'([^']*)'|([^{}\s,]+)|\{((?:\s*(?:'[^']*'|[^,'}\s]+)\s*,?)+)\})/;
  const pattern = /(missing|mismatched input|extraneous input)\s+(?:'([^']*)'|([^{}\s,]+)|\{((?:\s*(?:'[^']*'|[^,'}\s]+)\s*,?)+)\})\s+(?:at|expecting)\s+(?:'([^']*)'|([^{}\s,]+)|\{((?:\s*(?:'[^']*'|[^,'}\s]+)\s*,?)+)\})/;
  const match = msg.match(pattern);

  if (!match) {
    return ["", []];
  }

  const keyword = match[1];

  const left = extract(match[2], match[3], match[4]);
  const right = extract(match[5], match[6], match[7]);

  return keyword === "missing"
    ? [right[0] ?? "", left]
    : [left[0] ?? "", right];
}

export function formatErrorMessage(ctx: RuleContext | undefined, search: FuzzySearch, msg: string, line: number, column: number): string {
  const prefix = `line ${line} column ${column}: `;
  const ctxName = getContextName(ctx);
  const tokens = getErrorTokens(msg);
  
  switch (ctxName) {
    case "ProgramContext": {
      // Handles missing brackets, parentheses, semicolons, colons
      if (tokens?.[0] === ";" && ["string", "integer", "float", "boolean", "IDENTIFIER"].some(s => tokens[1].includes(s))) {
        // Special case: missing field type in schema declaration
        // This must be first
        const received = `'${tokens?.[0]}'`;

        return prefix + `got ${received}, expected field type`;
      } else if ([";", ":", "(", ")", "{"].includes(tokens?.[0]) || [";", ":", "(", ")", "{"].some(s => tokens?.[1].includes(s))) {
        // ";", ":", "(", ")", "{" are always expected, but may be in different locations
        // Find expected and set received to be the other part
        const expectedToken = [";", ":", "(", ")", "{"].find(p =>
          tokens?.[0] === p ||
          tokens?.[1]?.some(t => t.includes(p))
        ) ?? undefined;

        const receivedToken =
          expectedToken == undefined
            ? undefined
            : tokens[0] === expectedToken
              ? tokens[1]
              : tokens[0];
        
        const expected = `'${expectedToken}'`;
        const received = Array.isArray(receivedToken) ? receivedToken.map(s => `'${s}'`).join(", ") : `'${receivedToken}'`;

        return prefix + `missing ${expected} before ${received}`;
      } else if ((tokens?.[0] === "}" || tokens[1].includes("}"))) {
        // Special case: missing closing bracket '}'
        // This should be after all the other punctuation characters
        const expected = `'}'`;
        const received = `'${tokens?.[0]}'`;

        return prefix + `missing ${expected} before ${received}`;
      } else if (["schema", "if"].some(s => tokens[1].includes(s))) {
        // Special case: invalid reserved words e.g. schema, if
        const allExpected = tokens?.[1].filter(s => s !== "<EOF>");
        const received = `'${tokens?.[0]}'`;

        // Find closest word to received
        search.set(allExpected);
        const bestExpected = search.search(received)[0];

        if (bestExpected === undefined) {
          return prefix + `got ${received}`;
        }

        return prefix + `got ${received}, did you mean '${bestExpected}'?`;
      } else {
        return prefix + msg;
      }
    }
    case "SchemadeclContext": {
      if (tokens?.[1].includes("FIELD")) {
        // Special case: missing field name in schema declaration
        const expected = [...tokens?.[1].filter(s => s !== "FIELD").map(s => `'${s}'`), "field name"].join(", ");
        const received = `'${tokens?.[0]}'`;

        return prefix + `got ${received}, expected ${expected}`;
      } else if (tokens?.[1].includes("IDENTIFIER")) {
        // Special case: invalid schema name (e.g. uncapitalized)
        const received = `'${tokens?.[0]}'`;

        return prefix + `got ${received}, schema reference type must start with a capital letter and consist of letters only`;
      } else {
        return prefix + msg;
      }
      
    }
    case "TypeContext": {
      // Handles unknown field types
      if (tokens?.[0] === ",") {
        // Special case: too many arguments/misordered arguments for 'add', 'addOptional'
        return prefix + `too many arguments`;
      } else {
        const expected = [...tokens?.[1].filter(s => s !== "IDENTIFIER").map(s => `'${s}'`), "schema reference type"].join(", ");
        const received = `'${tokens?.[0]}'`;

        return prefix + `got unknown type ${received}, expected ${expected}`;
      }
    }
    case "FielddefContext": {
      // Handles semicolons on non-terminal fields or mistyped @optional macro on fields
      const expected = tokens?.[1].map(s => `'${s}'`).join(", ");
      const received = `'${tokens?.[0]}'`;

      return prefix + `got ${received}, expected ${expected}`;
    }
    case "ToplevelifstatementContext": {
      // Handles mistyped 'has' statements
      const allExpected = tokens?.[1];
      const received = `'${tokens?.[0]}'`;

      // Find closest word to received
      search.set(allExpected);
      const bestExpected = search.search(received)[0];

      if (bestExpected === undefined) {
        return prefix + `got ${received}`;
      }

      return prefix + `got ${received}, did you mean ${bestExpected}?`;
    }
    case "HasConditionContext": {
      // Handles mistyped logical operators
      const expected = tokens?.[1].filter(s => s === "&&" || s === "||").map(s => `'${s}'`).join(", ");
      return prefix + `expected ${expected}`;
    }
    case "HasConditionAtomContext": {
      if (tokens?.[1].includes("has")) {
        const expected = tokens?.[1].filter(s => s === "has").map(s => `'${s}'`).join(", ");
        const received = `'${tokens?.[0]}'`;

        return prefix + `got ${received}, did you mean ${expected}?`;
      } else if (tokens?.[0] === ",") {
        // Special case: too many arguments for 'has'
        return prefix + `too many arguments`;
      } else {
        // Special case: misordered arguments for 'has'
        const received = `'${tokens?.[0]}'`;
        return prefix + `got ${received}, expected schema reference type`;
      }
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
      return prefix + msg;
  }
}

// Mapping of context names to errors
export class ErrorContext {
  _ctx: ErrorContextObject = {};
  _msg: string = ""; // The accumulated error message

  _search: FuzzySearch = new FuzzySearch();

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
      this._appendMessage(formatErrorMessage(ctx, this._search, error.msg, error.line, error.column));
    });

    const path = getContextPath(ctx);
    _.set(this._ctx, path, errors);
  }

  addError(ctx: RuleContext | undefined, error: Errors): void {
    this._appendMessage(formatErrorMessage(ctx, this._search, error.msg, error.line, error.column));

    const path = getContextPath(ctx);
    const errors = _.get(this._ctx, path, []);

    if (errors.length === 0) {
      _.set(this._ctx, path, []);
    }

    _.get(this._ctx, path, []).push(error);
  }
}
