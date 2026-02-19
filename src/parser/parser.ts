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
import {ErrorListener} from '../errors/listener.js';
import {ErrorContext} from '../errors/context.js';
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

function parseType(typeContext: TypeContext): TypeExpression {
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
    typeName = ''; // Shouldn't get here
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

function parseFieldDef(fieldDef: FielddefContext): FieldDeclaration {
  const fieldName = fieldDef.FIELD()?.text ?? '';
  const typeContext = fieldDef.type();

  return {
    type: 'FieldDeclaration',
    name: fieldName,
    fieldType: parseType(typeContext),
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

function parseMutateStatement(stmt: MutatestatementContext): MutateStatement {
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
        fieldType: parseType(typeCtx),
      } as MutateStatement;
    }

    return {type: label, schemaName, fieldName} as MutateStatement;
  }

  throw new Error('Unknown mutate statement type');
}

function parseHasConditionToExpression(
  hasCond: HasConditionContext,
): ConditionExpression {
  const atoms = hasCond.hasConditionAtom();
  if (atoms.length === 1) {
    // Only one hasConditionAtom, no operator
    const schemaName = atoms[0].IDENTIFIER()?.text ?? '';
    const sa = atoms[0].string_argument();
    const fieldNameRaw =
      (sa?.SQ_STRING_ARGUMENT() ?? sa?.DQ_STRING_ARGUMENT())?.symbol?.text ??
      '';
    const fieldName = fieldNameRaw.slice(1, -1);
    const hasCall: HasCallExpression = {
      type: 'HasCallExpression',
      schemaName,
      fieldName,
    };
    if (atoms[0].NOT()) {
      return {type: 'NotExpression', argument: hasCall} as NotExpression;
    }
    return hasCall;
  } else if (atoms.length === 2) {
    // Two hasConditionAtoms, must have a single operator
    // Find the operator token (TerminalNode)
    const opNode = hasCond.children?.find((child: any) => {
      return (
        child instanceof TerminalNode &&
        (child.text === '&&' || child.text === '||')
      );
    });
    if (!opNode) {
      throw new Error(
        'Expected a single logical operator between two has conditions',
      );
    }
    const operator = opNode.text as '&&' | '||';
    const left = atoms[0];
    const right = atoms[1];
    const leftExpr = parseHasConditionToExpression({
      hasConditionAtom: () => [left],
    } as HasConditionContext);
    const rightExpr = parseHasConditionToExpression({
      hasConditionAtom: () => [right],
    } as HasConditionContext);
    return {
      type: 'LogicalExpression',
      operator,
      left: leftExpr,
      right: rightExpr,
    };
  } else {
    throw new Error(
      'Only a single logical operator between two has conditions is supported',
    );
  }
}

function parseTopLevelIfStatement(
  ifCtx: ToplevelifstatementContext,
): TopLevelIfStatement {
  const hasCond = ifCtx.hasCondition();
  const condition = parseHasConditionToExpression(hasCond);
  const trueStatements: Statement[] = ifCtx
    .statement()
    .map((stmtCtx: any) => parseStatement(stmtCtx));

  return {
    type: 'TopLevelIfStatement',
    condition,
    trueStatements,
  };
}

function parseStatement(stmtCtx: any): Statement {
  if (stmtCtx.mutatestatement()) {
    return parseMutateStatement(stmtCtx.mutatestatement());
  } else if (stmtCtx.toplevelifstatement()) {
    return parseTopLevelIfStatement(stmtCtx.toplevelifstatement());
  }
  throw new Error('Unknown statement type');
}

function buildAST(programContext: ProgramContext): Program {
  const schemaDeclarations = programContext.schemadecl().map(schemadeclCtx => {
    const schemaName = schemadeclCtx.IDENTIFIER()?.text ?? '';
    const fields = (schemadeclCtx.fielddef() ?? []).map(parseFieldDef);
    return {
      type: 'SchemaDeclaration' as const,
      name: schemaName,
      fields,
    };
  });

  if (schemaDeclarations.length === 0) {
    throw new Error(
      'vson compile error: Program cannot be empty. Declare at least one schema.',
    );
  }

  const statements: Statement[] = [];
  for (const stmt of programContext.statement()) {
    const mutCtx = stmt.mutatestatement();
    if (mutCtx) {
      statements.push(parseMutateStatement(mutCtx));
    } else {
      const ifCtx = stmt.toplevelifstatement();
      if (ifCtx) {
        statements.push(parseTopLevelIfStatement(ifCtx));
      }
    }
  }

  return {
    type: 'Program',
    statements: [...schemaDeclarations, ...statements],
  };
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

  if (errorCtx.message().length > 0) {
    // Errors in compilation
    throw new Error(errorCtx.message());
  }

  return buildAST(tree);
}

/**
 * Parses source into a CST (concrete syntax tree). Used by parser tests.
 */
export function parseToCST(source: string): CSTNode {
  const {parser, tree} = createParser(source);
  return cstFromTree(tree, parser);
}
