import { VSONParser } from '../src/parser/VSONParser';
import { VSONLexer } from '../src/lexer/VSONLexer';

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    // TODO: modify this once test scaffolding is complete
    const tokens = null;
    const cst = null;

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
            { type: 'EOF', value: '<EOF>' },
        ],
    });
  });
});