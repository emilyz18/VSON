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

  test('parses mutable statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }

      add(User, "name", string);
      addOptional(User, 'age', integer);
      remove(User, "name");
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
        {
          type: 'mutatestatement',
          children: [
            {
              type: 'mutatestatementname',
              children: [
                {type: 'add', value: 'add'},
              ]
            },
            {type: '(', value: '('},
            {
              type: 'argumentlist',
              children: [
                {
                  type: 'argument',
                  children: [
                    {type: 'User', value: 'User'},
                  ]
                },
                {type: ',', value: ','},
                {
                  type: 'argument',
                  children: [
                    {
                      type: 'string_argument',
                      children: [
                        {type: '"name"', value: '"name"'},
                      ]
                    },
                  ]
                },
                {type: ',', value: ','},
                {
                  type: 'argument',
                  children: [
                    {
                      type: 'type',
                      children: [{type: 'string', value: 'string'}],
                    },
                  ]
                },
              ]
            },
            {type: ')', value: ')'},
            {type: ';', value: ';'},
          ]
        },
        {
          type: 'mutatestatement',
          children: [
            {
              type: 'mutatestatementname',
              children: [
                {type: 'addOptional', value: 'addOptional'},
              ]
            },
            {type: '(', value: '('},
            {
              type: 'argumentlist',
              children: [
                {
                  type: 'argument',
                  children: [
                    {type: 'User', value: 'User'},
                  ]
                },
                {type: ',', value: ','},
                {
                  type: 'argument',
                  children: [
                    {
                      type: 'string_argument',
                      children: [
                        {type: "'age'", value: "'age'"},
                      ]
                    },
                  ]
                },
                {type: ',', value: ','},
                {
                  type: 'argument',
                  children: [
                    {type: 'type', children: [{type: 'integer', value: 'integer'}]},
                  ],
                },
              ]
            },
            {type: ')', value: ')'},
            {type: ';', value: ';'},
          ]
        },
        {
          type: 'mutatestatement',
          children: [
            {
              type: 'mutatestatementname',
              children: [
                {type: 'remove', value: 'remove'},
              ]
            },
            {type: '(', value: '('},
            {type: 'argumentlist', children: [
              {type: 'argument', children: [
                {type: 'User', value: 'User'},
              ]},
              {type: ',', value: ','},
              {type: 'argument', children: [
                {type: 'string_argument', children: [
                  {type: '"name"', value: '"name"'},
                ]},
              ]},
            ]},
            {type: ')', value: ')'},
            {type: ';', value: ';'},
          ]
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    })
  });
});
