import {CharStreams, CommonTokenStream} from 'antlr4ts';
import {ParserRuleContext} from 'antlr4ts';
import {TerminalNode} from 'antlr4ts/tree/TerminalNode';
import {VSONLexer} from '../lexer/VSONLexer.js';
import {
  VSONParser,
  ProgramContext,
  FielddefContext,
  TypeContext,
  MutatestatementContext,
  ToplevelifstatementContext,
  HasConditionContext,
} from './VSONParser.js';

import type {
  Program,
  FieldDeclaration,
  MutateStatement,
  Statement,
  TypeExpression,
  TopLevelIfStatement,
  ConditionExpression,
  HasCallExpression,
  NotExpression,
} from '../ast/ast.js';
import { ErrorListener } from '../errors/listener.js';
import { ErrorContext } from '../errors/context.js';
import _ from 'lodash';

export interface CSTNode {
  type: string;
  value?: string;
  children?: CSTNode[];
}

function cstFromTree(
  node: ParserRuleContext | TerminalNode,
  parser: VSONParser,
): CSTNode {
  if (node instanceof TerminalNode) {
    const token = node.symbol;
    return {
      type: token.text ?? '',
      value: token.text ?? '',
    };
  }

  const ruleName = parser.ruleNames[node.ruleIndex];
  const children: CSTNode[] = [];

  for (let i = 0; i < node.childCount; i++) {
    const child = node.getChild(i);
    if (child instanceof ParserRuleContext || child instanceof TerminalNode) {
      children.push(cstFromTree(child, parser));
    }
  }

  return {
    type: ruleName,
    children,
  };
}

function parseType(typeContext: TypeContext, errorCtx: ErrorContext): TypeExpression {
  let typeName: string;
  if (typeContext.STRING()) {
    typeName = 'string';
  } else if (typeContext.INTEGER()) {
    typeName = 'integer';
  } else if (typeContext.FLOAT()) {
    typeName = 'float';
  } else if (typeContext.BOOLEAN()) {
    typeName = 'boolean';
  } else if (typeContext.IDENTIFIER()) {
    typeName = typeContext.IDENTIFIER()!.text;
  } else {
    const error = errorCtx.getErrors(typeContext).find((e) => e.line === typeContext.start.line && e.column === typeContext.start.charPositionInLine + 1);
    throw new Error(`Unknown type in field or mutable statement: '${error?.text}' at line ${error?.line} column ${error?.column}`);
  }

  return {
    type: 'TypeExpression',
    typeName,
    isArray: typeContext.LBRACKET() !== undefined,
  };
}

function extractMutateFields(
  ctx: {
    IDENTIFIER(): TerminalNode | undefined;
    string_argument():
      | {
          SQ_STRING_ARGUMENT(): TerminalNode | undefined;
          DQ_STRING_ARGUMENT(): TerminalNode | undefined;
        }
      | undefined;
  },
  label: string,
): {schemaName: string; fieldName: string} {
  const schemaName = ctx.IDENTIFIER()?.text;
  const sa = ctx.string_argument();
  const fieldNameRaw =
    (sa?.SQ_STRING_ARGUMENT() ?? sa?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';

  if (!schemaName) throw new Error(`${label} is missing schema name`);
  if (!fieldNameRaw) throw new Error(`${label} is missing field name`);

  return {schemaName, fieldName: fieldNameRaw.slice(1, -1)};
}

function parseFieldDef(fieldDef: FielddefContext, errorCtx: ErrorContext): FieldDeclaration {
  const fieldName = fieldDef.FIELD()?.text ?? '';
  const typeContext = fieldDef.type();
  const hasKnownType = typeContext.STRING() ||
                      typeContext.INTEGER() ||
                      typeContext.FLOAT() ||
                      typeContext.BOOLEAN() ||
                      typeContext.IDENTIFIER()?.text !== undefined;

  if (!hasKnownType) {
    throw new Error(`Unknown type for field '${fieldName}'`);
  }

  return {
    type: 'FieldDeclaration',
    name: fieldName,
    fieldType: parseType(typeContext, errorCtx),
    optional: fieldDef.OPTIONAL() ? true : false,
  };
}

// To add a new mutate variant, add an entry here and a matching AST type.
// Previous parseMutateStatement is hard to maintain. -ping Kyaw if anything break
const mutateHandlers: {
  label: string;
  getCtx: (s: MutatestatementContext) => any;
  hasType: boolean;
}[] = [
  {label: 'MutateAdd', getCtx: s => s.mutateAdd(), hasType: true},
  {
    label: 'MutateAddOptional',
    getCtx: s => s.mutateAddOptional(),
    hasType: true,
  },
  {label: 'MutateRemove', getCtx: s => s.mutateRemove(), hasType: false},
];

function parseMutateStatement(stmt: MutatestatementContext, errorCtx: ErrorContext): MutateStatement {
  for (const {label, getCtx, hasType} of mutateHandlers) {
    const ctx = getCtx(stmt);
    if (!ctx) continue;

    const {schemaName, fieldName} = extractMutateFields(ctx, label);

    if (hasType) {
      const typeCtx = ctx.type();
      if (!typeCtx) throw new Error(`${label} is missing field type`);
      return {
        type: label,
        schemaName,
        fieldName,
        fieldType: parseType(typeCtx, errorCtx),
      } as MutateStatement;
    }

    return {type: label, schemaName, fieldName} as MutateStatement;
  }

  throw new Error('Unknown mutate statement type');
}


/**
 * Recursively converts ANTLR parse tree contexts for conditional expressions
 * (hasCondition, orCondition, andCondition, notCondition, hasConditionAtom) into
 * AST nodes. Grammar is enforcing precedence that is defined by user parenthesis,
 * so just need to follow the structure of the parse tree.
 */
function parseHasConditionToExpression(
  ctx: any // ANTLR parse tree context. Represents a node in the parse tree generated by the grammar
): ConditionExpression {
  if (!ctx) {
    throw new Error('Condition context is undefined (likely missing or invalid condition in if statement)');
  }

  // Recursively handle each context type by name. Refer to VSONParser to understand the structure of these contexts and their children.
  switch (ctx.constructor?.name) {
    case 'HasConditionContext':
      // Entry point: hasCondition -> orCondition
      // Always a single child (orCondition), so recurse into it
      return parseHasConditionToExpression(ctx.children[0]);
    case 'OrConditionContext': {
      // Handles logical OR: orCondition -> andCondition (OR andCondition)*
      // Collect all AndConditionContext children
      const children = ctx.children.filter((c: any) => c.constructor?.name === 'AndConditionContext');
      if (children.length === 1) {
        // Only one AND child, so recurse
        return parseHasConditionToExpression(children[0]);
      }
      // Build left-associative LogicalExpression tree for multiple AND children
      let expr = parseHasConditionToExpression(children[0]);
      for (let i = 1; i < children.length; i++) {
        expr = {
          type: 'LogicalExpression',
          operator: '||',
          left: expr,
          right: parseHasConditionToExpression(children[i]),
        };
      }
      return expr;
    }
    case 'AndConditionContext': {
      // Handles logical AND: andCondition -> notCondition (AND notCondition)*
      // Collect all NotConditionContext children
      const children = ctx.children.filter((c: any) => c.constructor?.name === 'NotConditionContext');
      if (children.length === 1) {
        // Only one NOT child, so recurse
        return parseHasConditionToExpression(children[0]);
      }
      // Build left-associative LogicalExpression tree for multiple NOT children
      let expr = parseHasConditionToExpression(children[0]);
      for (let i = 1; i < children.length; i++) {
        expr = {
          type: 'LogicalExpression',
          operator: '&&',
          left: expr,
          right: parseHasConditionToExpression(children[i]),
        };
      }
      return expr;
    }
    case 'NotConditionContext': {
      // Handles logical NOT: notCondition -> NOT notCondition | hasConditionAtom
      if (ctx.children.length === 2 && ctx.children[0].constructor?.name === 'TerminalNodeImpl') {
        // First child is NOT token, second is notCondition
        return {
          type: 'NotExpression',
          argument: parseHasConditionToExpression(ctx.children[1]), // parse the notCondition child
        };
      } else {
        // Otherwise, it's a hasConditionAtom
        return parseHasConditionToExpression(ctx.children[0]);
      }
    }
    case 'HasConditionAtomContext': {
      // Handles has(...) call or parenthesized condition
      const children = ctx.children;
      if (
        children.length >= 6 && // left side of | in hasConditionAtom in parser
        children[0].constructor?.name === 'TerminalNode' &&
        children[0].symbol?.type === 22 // HAS token
      ) {
        // Extract schema name and field name from children
        const schemaName = children[2]?.symbol?.text ?? '';
        const sa = children[4]; // string_argument context
        let fieldNameRaw = '';
        // Get field name from string_argument child
        if (sa.children && sa.children.length > 0) {
          fieldNameRaw = sa.children[0]?.symbol?.text ?? '';
        } else if (sa.symbol) {
          fieldNameRaw = sa.symbol?.text ?? '';
        }
        const fieldName = fieldNameRaw.slice(1, -1);
        // recursion stops, returns ast node for has() call
        return {
          type: 'HasCallExpression',
          schemaName,
          fieldName,
        };
      } else if (
        children.length === 3 && // right side of | in hasConditionAtom in parser
        children[0].constructor?.name === 'TerminalNode' &&
        children[0].symbol?.type === 3 // LPAREN token
      ) {
        // Parenthesized condition: LPAREN hasCondition RPAREN
        return parseHasConditionToExpression(children[1]);
      }
      break;
    }
    default:
      break;
  }
  // If context type is unknown (should not happen if grammar is correct)
  throw new Error('Unknown condition expression');
}

function parseTopLevelIfStatement(ifCtx: ToplevelifstatementContext, errorCtx: ErrorContext): TopLevelIfStatement {
  const hasCond = ifCtx.hasCondition();
  const condition = parseHasConditionToExpression(hasCond);
  const trueStatements: Statement[] = ifCtx
    .statement()
    .map((stmtCtx: any) => parseStatement(stmtCtx, errorCtx));

  return {
    type: 'TopLevelIfStatement',
    condition,
    trueStatements,
  };
}

function parseStatement(stmtCtx: any, errorCtx: ErrorContext): Statement {
  if (stmtCtx.mutatestatement()) {
    return parseMutateStatement(stmtCtx.mutatestatement(), errorCtx);
  } else if (stmtCtx.toplevelifstatement()) {
    return parseTopLevelIfStatement(stmtCtx.toplevelifstatement(), errorCtx); // allowing for nested ifs
  }
  throw new Error('Unknown statement type');
}

function buildAST(programContext: ProgramContext, errorCtx: ErrorContext): Program {
  const genericErrors = errorCtx.getErrors(programContext);

  if (genericErrors.length > 0) {
    // Generic syntax errors
    // Assume it is either an schema declaration or statement error
    let errorMsg = "";

    // Special case: empty program
    if (genericErrors.find((error) => error.text === '<EOF>')) {
      throw new Error("Program cannot be empty");
    }

    genericErrors.forEach((error) => {
      errorMsg = `${errorMsg}Invalid schema declaration or statement at line ${error?.line} column ${error?.column}\n`;
    });

    throw new Error(errorMsg);
  }

  const schemadeclContext = programContext.schemadecl()[0]; // TODO: handle multiple schemas

  if (!schemadeclContext) {
    return {
      type: 'Program',
      statements: [],
    };
  }

  const schemaName = schemadeclContext.IDENTIFIER()?.text ?? '';
  const fields = (schemadeclContext.fielddef() ?? []).map(fieldDef => parseFieldDef(fieldDef, errorCtx));
  const statements: Statement[] = [];
  for (const stmt of programContext.statement()) {
    const mutCtx = stmt.mutatestatement();
    if (mutCtx) {
      statements.push(parseMutateStatement(mutCtx, errorCtx));
    } else {
      const ifCtx = stmt.toplevelifstatement();
      if (ifCtx) {
        statements.push(parseTopLevelIfStatement(ifCtx, errorCtx));
      }
    }
  }

  const astTree: Program = {
    type: 'Program',
    statements: [
      {
        type: 'SchemaDeclaration',
        name: schemaName,
        fields,
      },
      ...statements,
    ],
  };
  
  return astTree;
}

function createParser(source: string): {
  parser: VSONParser;
  tree: ProgramContext;
  errorCtx: ErrorContext;
} {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);

  // Inject custom error handlers
  lexer.removeErrorListeners();
  const lexerErrorListener = new ErrorListener();
  lexer.addErrorListener(lexerErrorListener);

  const tokenStream = new CommonTokenStream(lexer);
  const parser = new VSONParser(tokenStream);

  parser.removeErrorListeners();
  const parserErrorListener = new ErrorListener();
  parser.addErrorListener(parserErrorListener);

  const tree = parser.program();

  return {parser, tree, errorCtx: parserErrorListener.errorCtx};
}

/**
 * Parses VSON source into an AST (Program).
 * Uses antlr4ts: CharStreams → VSONLexer → CommonTokenStream → VSONParser → buildAST.
 * This is the main entry used by the compile pipeline.
 */
export function parse(source: string): Program {
  const {tree, errorCtx} = createParser(source);
  return buildAST(tree, errorCtx);
}

/**
 * Parses source into a CST (concrete syntax tree). Used by parser tests.
 */
export function parseToCST(source: string): CSTNode {
  const {parser, tree} = createParser(source);
  return cstFromTree(tree, parser);
}
