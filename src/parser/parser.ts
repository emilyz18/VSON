import {CharStreams, CommonTokenStream} from 'antlr4ts';
import {ParserRuleContext} from 'antlr4ts';
import {TerminalNode} from 'antlr4ts/tree/TerminalNode';
import {VSONLexer} from '../lexer/VSONLexer.js';
import {
  VSONParser,
  ProgramContext,
  FielddefContext,
  TypeContext,
  StatementContext,
} from './VSONParser.js';
import type {
  Program,
  FieldDeclaration,
  MutateStatement,
  MutateAdd,
  MutateAddOptional,
  MutateRemove,
  TypeExpression,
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
  };
}

function extractMutateFields(ctx: {
  IDENTIFIER(): TerminalNode | undefined;
  string_argument(): {
    SQ_STRING_ARGUMENT(): TerminalNode | undefined;
    DQ_STRING_ARGUMENT(): TerminalNode | undefined;
  } | undefined;
}, label: string): {schemaName: string; fieldName: string} {
  const schemaName = ctx.IDENTIFIER()?.text;
  const sa = ctx.string_argument();
  const fieldNameRaw =
    (sa?.SQ_STRING_ARGUMENT() ?? sa?.DQ_STRING_ARGUMENT())?.symbol?.text ?? '';

  if (!schemaName) throw new Error(`${label} is missing schema name`);
  if (!fieldNameRaw) throw new Error(`${label} is missing field name`);

  return {schemaName, fieldName: fieldNameRaw.slice(1, -1)};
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
    },
  );

  const mutateStatements: MutateStatement[] = programContext
    .statement()
    .filter((stmt: StatementContext) => stmt.mutatestatement() !== undefined)
    .map((stmt: StatementContext) => {
      const mutateCtx = stmt.mutatestatement();
      const addCtx = mutateCtx?.mutateAdd();
      const addOptionalCtx = mutateCtx?.mutateAddOptional();
      const removeCtx = mutateCtx?.mutateRemove();

      if (addCtx) {
        const {schemaName, fieldName} = extractMutateFields(addCtx, 'MutateAdd');
        const typeCtx = addCtx.type();
        if (!typeCtx) throw new Error('MutateAdd is missing field type');

        return {
          type: 'MutateAdd',
          schemaName,
          fieldName,
          fieldType: parseType(typeCtx),
        } as MutateAdd;
      }

      if (addOptionalCtx) {
        const {schemaName, fieldName} = extractMutateFields(addOptionalCtx, 'MutateAddOptional');
        const typeCtx = addOptionalCtx.type();
        if (!typeCtx) throw new Error('MutateAddOptional is missing field type');

        return {
          type: 'MutateAddOptional',
          schemaName,
          fieldName,
          fieldType: parseType(typeCtx),
        } as MutateAddOptional;
      }

      if (removeCtx) {
        const {schemaName, fieldName} = extractMutateFields(removeCtx, 'MutateRemove');

        return {
          type: 'MutateRemove',
          schemaName,
          fieldName,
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
      ...mutateStatements,
    ],
  };
}

function createParser(source: string): {parser: VSONParser; tree: ProgramContext} {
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
