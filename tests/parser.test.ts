import {parseToCST} from '../src/parser/parser.js';

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'string', value: 'string'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'integer', value: 'integer'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses schema with nested schema', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      schema Manager {
        user: User;
      }
    `;

    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef', 
              children: [
                {type: 'name', value: 'name'}, {type: ':', value: ':'}, {type: 'type', children: [{type: 'string', value: 'string'}], }, {type: ';', value: ';'}, 
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'}, {type: ':', value: ':'}, {type: 'type', children: [{type: 'integer', value: 'integer'}], }, {type: ';', value: ';'}
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'Manager', value: 'Manager'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'user', value: 'user'}, {type: ':', value: ':'}, {type: 'type', children: [{type: 'User', value: 'User'}], }, {type: ';', value: ';'}
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });
});
