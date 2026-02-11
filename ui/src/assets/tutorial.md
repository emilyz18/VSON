## Types

### Scalars
- `string`
- `integer`
- `boolean`

### Arrays

Any built-in type may be used as an array by appending `[]`.

Examples:

- `string[]`
- `integer[]`

## Fields
Fields are **required by default**.  

### Optional Fields
To make a field optional, add `@optional` to the field declaration.

#### Example
```
schema User {
  name: string;
  age: integer @optional;
}
```

## Mutable State Operations

Mutable operations allow post-declaration schema modification.  
They execute sequentially after the schema declaration.

### Syntax

| Operation     | Syntax                                        | Description                                  |
| ------------- | --------------------------------------------- | -------------------------------------------- |
| `add`         | `add(SchemaName, "fieldName", type);`         | Adds a required field to an existing schema  |
| `addOptional` | `addOptional(SchemaName, "fieldName", type);` | Adds an optional field to an existing schema |
| `remove`      | `remove(SchemaName, "fieldName");`            | Removes a field from an existing schema      |

**Types** in mutable operations may be scalars (`string`, `integer`, `boolean`) or arrays (`string[]`, `integer[]`, etc).

### Example
```
schema User {
  name: string;
}

add(User, "age", integer);
```
## Conditionals

Conditional blocks allow mutations to be applied only when certain conditions are met.

Nested if blocks are supported.

### Syntax
```
if (has(SchemaName, "fieldName")) {
  // mutable operations
}
```
### Example

```
schema User {
  name: string;
  age: integer;
}

if (has(User, "name")) {
  add(User, "requiredField", string);
}

```