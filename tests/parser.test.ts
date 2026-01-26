import { parse } from '../src/parser/parser';
import { tokenize } from '../src/lexer/lexer';

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;
    const tokens = tokenize(source);
    const cst = parse(tokens);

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