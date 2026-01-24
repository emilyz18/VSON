"use strict";
const BUILTIN_TYPES = {
    string: {
        jsonSchema: { type: 'string' },
    },
    integer: {
        jsonSchema: { type: 'integer' },
    },
    number: {
        jsonSchema: { type: 'number' },
    },
    boolean: {
        jsonSchema: { type: 'boolean' },
    },
    // Shorthand types (domain knowledge)
    email: {
        jsonSchema: { type: 'string', format: 'email' },
    },
    uuid: {
        jsonSchema: { type: 'string', format: 'uuid' },
    },
    uri: {
        jsonSchema: { type: 'string', format: 'uri' },
    },
    date: {
        jsonSchema: { type: 'string', format: 'date' },
    },
    datetime: {
        jsonSchema: { type: 'string', format: 'date-time' },
    },
};
function isBuiltinType(name) { }
function getBuiltinType(name) { }
