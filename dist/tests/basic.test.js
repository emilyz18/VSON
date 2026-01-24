"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("../src/index");
describe('SchemaDSL Compiler', () => {
    test('compiles basic schema', () => {
        const source = `
      schema User {
        name: string
        age?: integer
        email?: email
      }
      export User
    `;
        const result = (0, index_1.compile)(source);
        expect(result['User']).toEqual({
            $schema: 'https://json-schema.org/draft/2020-12/schema',
            type: 'object',
            properties: {
                name: { type: 'string' },
                age: { type: 'integer' },
                email: { type: 'string', format: 'email' },
            },
            required: ['name'],
        });
    });
});
