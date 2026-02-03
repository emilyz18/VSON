interface BuiltinType {
  jsonSchema: object;
}

const BUILTIN_TYPES: Record<string, BuiltinType> = {
  string: {
    jsonSchema: {type: 'string'},
  },
  integer: {
    jsonSchema: {type: 'integer'},
  },
  float: {
    jsonSchema: {type: 'number'},
  },
  number: {
    jsonSchema: {type: 'number'},
  },
  boolean: {
    jsonSchema: {type: 'boolean'},
  },
  // Shorthand types (domain knowledge)
  // email: {
  //   jsonSchema: {type: 'string', format: 'email'},
  // },
  // uuid: {
  //   jsonSchema: {type: 'string', format: 'uuid'},
  // },
  // uri: {
  //   jsonSchema: {type: 'string', format: 'uri'},
  // },
  // date: {
  //   jsonSchema: {type: 'string', format: 'date'},
  // },
  // datetime: {
  //   jsonSchema: {type: 'string', format: 'date-time'},
  // },
};

export function isBuiltinType(name: string): boolean {
  return name in BUILTIN_TYPES;
}

export function getBuiltinType(name: string): object | undefined {
  return BUILTIN_TYPES[name]?.jsonSchema;
}
