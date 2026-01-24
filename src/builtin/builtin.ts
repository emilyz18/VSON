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
  number: {
    jsonSchema: {type: 'number'},
  },
  boolean: {
    jsonSchema: {type: 'boolean'},
  },
  // Shorthand types (domain knowledge)
  email: {
    jsonSchema: {type: 'string', format: 'email'},
  },
  uuid: {
    jsonSchema: {type: 'string', format: 'uuid'},
  },
  uri: {
    jsonSchema: {type: 'string', format: 'uri'},
  },
  date: {
    jsonSchema: {type: 'string', format: 'date'},
  },
  datetime: {
    jsonSchema: {type: 'string', format: 'date-time'},
  },
};

function isBuiltinType(name: string): boolean {
  // TODO: FIX THIS
  return true;
}
function getBuiltinType(name: string): BuiltinType | undefined {
  return undefined;
}
