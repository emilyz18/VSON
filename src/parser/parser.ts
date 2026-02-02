import {CharStreams, CommonTokenStream} from 'antlr4ts';
import {ParserRuleContext} from 'antlr4ts';
import {TerminalNode} from 'antlr4ts/tree/TerminalNode';
import {VSONLexer} from '../lexer/VSONLexer.js';
import {
  VSONParser,
  ProgramContext,
  SchemadeclContext,
  FielddefContext,
} from './VSONParser.js';
import type {Program, FieldDeclaration, MutateStatement, Argument} from '../ast/ast.js';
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

function buildAST(programContext: ProgramContext): Program {
  const schemadeclContext = programContext.schemadecl();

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

      let typeName = 'string';
      if (typeContext.STRING()) typeName = 'string';
      else if (typeContext.INTEGER()) typeName = 'integer';
      else if (typeContext.FLOAT()) typeName = 'float';
      else if (typeContext.BOOLEAN()) typeName = 'boolean';

      return {
        type: 'FieldDeclaration',
        name: fieldName,
        fieldType: {
          type: 'TypeExpression',
          typeName,
        },
        optional: false,
      };
    },
  );

  const mutateStatementContext = programContext.mutatestatement()

  const mutateStatements: MutateStatement[] = mutateStatementContext.map((macro) => {
    const mutateStatementName = macro.mutatestatementname()?.text ?? '';
    const args: Argument[] = macro.argumentlist()?.argument().map((arg) => {
      let value = arg.text;
      if (arg.STRING_ARGUMENT()) value = value.slice(1, -1); // Strip outer quotes for string args
      return {
        type: 'Argument',
        value: value,
      }
    });

    return {
      type: 'MutateStatement',
      name: mutateStatementName,
      arguments: args,
    }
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
