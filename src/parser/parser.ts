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
} from './VSONParser.js';
import type {Program, FieldDeclaration, MutateStatement, MutateAdd, MutateAddOptional, MutateRemove, TypeExpression} from '../ast/ast.js';
import type {Token} from '../lexer/lexer.js';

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
  let typeName = 'string';
  if (typeContext.STRING()) typeName = 'string';
  else if (typeContext.INTEGER()) typeName = 'integer';
  else if (typeContext.FLOAT()) typeName = 'float';
  else if (typeContext.BOOLEAN()) typeName = 'boolean';

  return {
    type: 'TypeExpression',
    typeName,
  };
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
  const fieldDefs = schemadeclContext.fielddef() ?? [];

  const fields: FieldDeclaration[] = fieldDefs.map(
    (fieldDef: FielddefContext) => {
      const fieldName = fieldDef.FIELD()?.text ?? '';
      const typeContext = fieldDef.type();

    if (!typeContext.STRING() && !typeContext.INTEGER() && !typeContext.FLOAT() && !typeContext.BOOLEAN()) {
      throw new Error(`Unknown type for field '${fieldName}'`);
    }

      return {
        type: 'FieldDeclaration',
        name: fieldName,
        fieldType: parseType(typeContext),
        optional: fieldDef.OPTIONAL() ? true : false,
      };
    },
  );

  const mutateStatements: MutateStatement[] = programContext.mutatestatement().map((stmt: MutatestatementContext) => {
    const addCtx = stmt.mutateAdd();
    const addOptionalCtx = stmt.mutateAddOptional();
    const removeCtx = stmt.mutateRemove();

    if (addCtx) {
      const schemaName = addCtx.IDENTIFIER()?.text;
      const sa = addCtx.string_argument();
      const fieldNameRaw = (sa?.SQ_STRING_ARGUMENT() ?? sa?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';
      const typeCtx = addCtx.type();

      if (!schemaName) throw new Error('MutateAdd is missing schema name');
      if (!fieldNameRaw) throw new Error('MutateAdd is missing field name');
      if (!typeCtx) throw new Error('MutateAdd is missing field type');

      return {
        type: 'MutateAdd',
        schemaName,
        fieldName: fieldNameRaw.slice(1, -1),
        fieldType: parseType(typeCtx),
      } as MutateAdd;
    }

    if (addOptionalCtx) {
      const schemaName = addOptionalCtx.IDENTIFIER()?.text;
      const saOpt = addOptionalCtx.string_argument();
      const fieldNameRaw = (saOpt?.SQ_STRING_ARGUMENT() ?? saOpt?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';
      const typeCtx = addOptionalCtx.type();

      if (!schemaName) throw new Error('MutateAddOptional is missing schema name');
      if (!fieldNameRaw) throw new Error('MutateAddOptional is missing field name');
      if (!typeCtx) throw new Error('MutateAddOptional is missing field type');

      return {
        type: 'MutateAddOptional',
        schemaName,
        fieldName: fieldNameRaw.slice(1, -1),
        fieldType: parseType(typeCtx),
      } as MutateAddOptional;
    }

    if (removeCtx) {
      const schemaName = removeCtx.IDENTIFIER()?.text;
      const saRem = removeCtx.string_argument();
      const fieldNameRaw = (saRem?.SQ_STRING_ARGUMENT() ?? saRem?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';

      if (!schemaName) throw new Error('MutateRemove is missing schema name');
      if (!fieldNameRaw) throw new Error('MutateRemove is missing field name');

      return {
        type: 'MutateRemove',
        schemaName,
        fieldName: fieldNameRaw.slice(1, -1),
      } as MutateRemove;
    }

    throw new Error('Unknown mutate statement type');
  });

  return {
    type: 'Program',
    statements: [
      {
        type: 'SchemaDeclaration',
        name: schemaName,
        fields,
      },
      ...mutateStatements
    ],
  };
}

/**
 * Parses VSON source into an AST (Program).
 * Uses antlr4ts: CharStreams → VSONLexer → CommonTokenStream → VSONParser → buildAST.
 * This is the main entry used by the compile pipeline.
 */
export function parse(source: string): Program {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new VSONParser(tokenStream);
  const tree = parser.program();
  return buildAST(tree);
}

/**
 * Parses source into a CST (concrete syntax tree). Used by parser tests.
 */
export function parseToCST(source: string): CSTNode {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new VSONParser(tokenStream);
  const tree = parser.program();
  return cstFromTree(tree, parser);
}

/**
 * Parser class: builds an AST from tokens.
 * Re-lexes from joined token values; prefer parse(source) when you have raw source.
 */
export class Parser {
  private tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Program {
    const source = this.tokens.map(t => t.value).join(' ');
    return parse(source);
  }
}