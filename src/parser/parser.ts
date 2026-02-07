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
  let typeName;
  if (typeContext.STRING()) typeName = 'string';
  else if (typeContext.INTEGER()) typeName = 'integer';
  else if (typeContext.FLOAT()) typeName = 'float';
  else if (typeContext.BOOLEAN()) typeName = 'boolean';
  else throw new Error('Unknown type in field or mutable statement');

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

  if (
    !typeContext.STRING() &&
    !typeContext.INTEGER() &&
    !typeContext.FLOAT() &&
    !typeContext.BOOLEAN()
  ) {
    throw new Error(`Unknown type for field '${fieldName}'`);
  }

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
  const schemaName = hasCond.IDENTIFIER()?.text ?? '';
  const sa = hasCond.string_argument();
  const fieldNameRaw =
    (sa?.SQ_STRING_ARGUMENT() ?? sa?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';
  const fieldName = fieldNameRaw.slice(1, -1);
  const hasCall: HasCallExpression = {
    type: 'HasCallExpression',
    schemaName,
    fieldName,
  };
  if (hasCond.NOT()) {
    return {type: 'NotExpression', argument: hasCall} as NotExpression;
  }
  return hasCall;
}

function parseTopLevelIfStatement(ifCtx: ToplevelifstatementContext): TopLevelIfStatement {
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
  const schemadeclContext = programContext.schemadecl()[0]; // TODO: handle multiple schemas

  if (!schemadeclContext) {
    return {
      type: 'Program',
      statements: [],
    };
  }

  const schemaName = schemadeclContext.IDENTIFIER()?.text ?? '';
  const fields = (schemadeclContext.fielddef() ?? []).map(parseFieldDef);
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

  // console.log('AST:', JSON.stringify(astTree, null, 2)); // TODO ezhang

  return astTree;
}

function createParser(source: string): {
  parser: VSONParser;
  tree: ProgramContext;
} {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new VSONParser(tokenStream);
  const tree = parser.program();
  return {parser, tree};
}

/**
 * Parses VSON source into an AST (Program).
 * Uses antlr4ts: CharStreams → VSONLexer → CommonTokenStream → VSONParser → buildAST.
 * This is the main entry used by the compile pipeline.
 */
export function parse(source: string): Program {
  const {tree} = createParser(source);
  return buildAST(tree);
}

/**
 * Parses source into a CST (concrete syntax tree). Used by parser tests.
 */
export function parseToCST(source: string): CSTNode {
  const {parser, tree} = createParser(source);
  return cstFromTree(tree, parser);
}
