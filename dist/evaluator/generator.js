"use strict";
class Generator {
    generate(context) {
        const output = { schemas: {} };
        for (const schemaName of context.exports) {
            const schemaState = context.schemas[schemaName];
            output.schemas[schemaName] = this.generateSchema(schemaState);
        }
        return output;
    }
    generateSchema(state) {
        return {
            $schema: 'https://json-schema.org/draft/2020-12/schema',
            type: 'object',
            properties: state.properties,
            required: state.required.length > 0 ? state.required : undefined,
        };
    }
}
