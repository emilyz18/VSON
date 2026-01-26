import { CharStreams, CommonTokenStream } from 'antlr4ts';
import { ParserRuleContext } from 'antlr4ts';
import { TerminalNode } from 'antlr4ts/tree/TerminalNode';
import { VSONParser } from '../src/parser/VSONParser';
import { VSONLexer } from '../src/lexer/VSONLexer';

interface CSTNode {
  type: string;
  value?: string;
  children?: CSTNode[];
}

function parseTreeToCST(node: ParserRuleContext | TerminalNode, parser: VSONParser): CSTNode {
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
      children.push(parseTreeToCST(child, parser));
    }
  }

  return {
    type: ruleName,
    children,
  };
}

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const inputStream = CharStreams.fromString(source);
    const lexer = new VSONLexer(inputStream);
    const tokenStream = new CommonTokenStream(lexer);
    const parser = new VSONParser(tokenStream);
    const tree = parser.program();
    const cst = parseTreeToCST(tree, parser);

    expect(cst).toEqual({
        type: 'program',
        children: [
            {
                type: 'schemadecl',
                children: [
                    { type: 'schema', value: 'schema' },
                    { type: 'User', value: 'User' },
                    { type: '{', value: '{' },
                    {
                        type: 'fielddef',
                        children: [
                            { type: 'name', value: 'name' },
                            { type: ':', value: ':' },
                            {
                                type: 'type',
                                children: [{ type: 'string', value: 'string' }],
                            },
                            { type: ';', value: ';' },
                        ],
                    },
                    {
                        type: 'fielddef',
                        children: [
                            { type: 'age', value: 'age' },
                            { type: ':', value: ':' },
                            {
                                type: 'type',
                                children: [{ type: 'integer', value: 'integer' }],
                            },
                            { type: ';', value: ';' },
                        ],
                    },
                    { type: '}', value: '}' },
                ],
            },
            { type: '<EOF>', value: '<EOF>' },
        ],
    });
  });
});