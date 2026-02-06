# Check-In 1

## Proposed DSL Description

### Brief Description

**High-Level Purpose:** A readable, language-agnostic DSL for validation that compiles to standard JSON Schema Draft 2020-12

**Target users:** Non-technical people who work with JSON (project managers, API designers)

**Enables:** Enforce constraints/rules and reuse schemas/validation macros

### Intended User-Group

- Development teams who need a reusable and portable way to define JSON validation rules, specifically for less technical staff members or anyone that uses JSON schema
- Anyone who needs to validate YAML/JSON configs and wants clear error messages

### Rich Language Features

1. **If conditionals**
2. **Functions/macros**
3. **Complex data types**

### Example Snippets

![Example 1](images/img1.jpg)
![Example 2](images/img2.jpg)
![Example 3](images/img3.jpg)

### Domain-Specific Elements

- **Underlying structure and syntax of JSON Schema**
- **Built-in macro annotations:** `@check`, `@email`, `@uuid`, `@phone` to evaluate annotated fields; allows users to define custom annotations/macros
- **Detailed error reporting:** Reports the exact JSON path and violated constraints when input data does not conform to the schema, such as `"Schema validation failed at path /age"`

## Feedback from TA

Rename discriminated unions to complex/aggregated data types.
Reduce scope by removing inheritance for now (also may have issues with multiple inheritance i.e. diamond problem, even if we add it as a bonus we may focus on single inheritance).
Implement base cases first, and then see how the other complex features fit in.
Note any planned follow-up tasks or features still to design.
Setup repo structure.
Fully decide on DSL syntax and main semantics by Friday.

### Focus on these 3 rich features first:

1. if conditionals
2. functions/macro
3. support for complex data types
   Put the inheritance feature later as bonus features.

# Check-In 2

## Planned Division of Main Responsibilities

- **Lexing and Parsing:** Angelina
- **AST Generation:** Emily, Jeffrey
- **JSON Schema Evaluation:** Kyaw
- **Ajv + CLI Validation:** Brian

## Rough Roadmap for the next few weeks

Timeline/Roadmap

- January 30 (Check-in 3):
  Before conducting the user study, we should have a “vertical slice” supporting schemas with the following constraints:
  Fields must be support 4 primitives.
  Support for required fields are required and optional fields.
  Proper JSON Schema is generated for basic language features.
- February 6 (Check-in 4):
  TBD (we decided it’s better to decide at the beginning of each week what our goals are)
- February 13 (Check in 5):
  TBD

# Check-In 3

# Language Design Mockup and User Study

## Concrete Language Design

Explain a mockup of your concrete language design (as used for your first user study), including descriptions of both the syntax and what is meant to happen. Include the example snippets you used in your user study, and their outputs.

---

### Introductory Example

First, I used the below example snippet to introduce the user to our language:

```vson
schema User {
    name: string;
    age: integer;
}
```

The corresponding JSON schema output I showed to the user is:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "integer"
    },
    "age": {
      "type": "integer"
    },
    "paid": {
      "type": "boolean"
    }
  },
  "required": ["name", "age", "paid"]
}
```

### Error Output Example

Then, I showed the user an example of the final output, if there is an error with the actual JSON, such as if it is missing the `age` field:

```json
{
  "valid": false,
  "errors": [
    {
      "path": "/age",
      "message": "must have required property 'age'"
    }
  ]
}
```

### Complex Example

Finally, I showed the user a more complex example that includes more of our features, including composition, macros, if statements, and inheritance:

```vson
schema User {
  id: string @uuid;
  email: string @email;
  permissions: @compose(Permissions);

  @optional age: int @range(0, 150)

  role: "admin" | @default "user" | "guest"

  @check {
    if role == "admin" {
      @require age >= 18
    }
  }
}

schema AffiliatedUser @extends User {
  affiliatedOrg: string
}
```

---

## Notes About Your First User Study

### What did they find easy/difficult?

**Easy:** The user found the DSL's syntax intuitive due to its similarity to database languages like the Prisma schema language. They found it easy to write and commented that anyone familiar with JSON objects would quickly feel comfortable using it.

**Difficult:** Initially, the user did not fully understand the purpose of the DSL, but it became clear after some explanation. The user also found the syntactical placement of field-level macros confusing. In the example snippet, macros such as `@uuid` and `@email` appear on the leftmost side of a field, while the `@optional` macro is placed at the very beginning of the field line.

### What did you learn from your user(s)?

The user suggested a user interface divided into three sections:

- A **left panel** for writing the DSL
- A **right panel** for entering the JSON input
- A **bottom panel** for displaying any validation errors

Additionally, we learned that we should have consistent field-level macro placement, to have the macro definitions always appear on the rightmost side.

### Is there anything you would have done differently? Can this be done for your final user study?

While the user was trying out the DSL, I noticed that they used very few macros, and those they did use were taken directly from the example snippet provided. This may indicate that it was unclear which macros are supported, leading to uncertainty about which ones to use. In the future, it would be helpful to list all supported macros in the README and review this documentation with users before asking them to write in the language.

---

## Language Design Changes

### What changes to your language design have you made so far, or are considering? How does this affect the example snippets you include here?

```
import "../output/user.json" as User // <- TA ask question -> not sure of scope

// Should we support syntax highlighting? -> is this feasible?
schema User {
  name: integer;
  age: integer @optional;
}

// 1. Mutable State
  addOptional(User, "fieldName", string);
  add(User, "fieldName", string);
  remove(User, "fieldName");

// 2. Conditionals + Composition
  schema User {
    name: integer;
    age: integer @optional;
  }

  schema Manager {
    role: User;
    role: Manager; // Not allowed
  }

  if ( !has(User, "fieldName") ) {
    add(User, "fieldName", string); // --> validation check for key with same value
    add(User, "fieldName", Manager);   // Add an object key with all of Manager's fields addded
  }

  // We might support if else or if elseif else conditional if time allows

```

### Any changes to your project timeline/plan that you need to make?

We confirmed our three rich language features being:

1. **Mutable state** — e.g., `add(User, "fieldName", string)`, `remove(User, "fieldName", string)`
2. **Conditionals** — single `if` for now, e.g., `if has(User, "fieldname")`
3. **Composition** — e.g., `schema User { affiliated: Person }` (we decided not to allow schemas to reference themselves as it would be quite challenging)

---

## Testing

### Are there new tests you can write now, based on your current project status? How can your snippets be made into unit tests, and for which component(s)?

Currently, we have unit tests for a basic example snippet (the first example snippet that we showed to the user) across components such as parser, lexer, AST, and evaluate.

We were able to figure out that because of the visitor pattern we implemented, we can create `ASTNode`s like `SchemaDeclaration` or `MutateAdd` then unit test it instead of having to parse the `.vson` file every time. This way we can test each module independently.

### What about planned error handling in your components? Tests for these?

Right now, we have tests ensuring that:

- Empty VSON files throw an error
- Any non-supported field types (non-primitive types so far) also throw an error

The error messages are mainly for missing tokens or unsupported tokens right now and don't give more high-level helpful comments.

# CPSC 410 - Checkin 4

## Status of Implementation

### Component-wise Progress

#### If Statement

- Design completed
- Waiting for implementation
- AST format and grammar ready

#### Last Rich Feature

- Awaiting confirmation on whether design meets rich feature requirements
- Need to confirm if **import** qualifies as a rich feature to support mutable states without explicit schema declarations

### Test Status

#### Passing Tests

- **All 32 current tests are passing** ✓

#### Tests Still Needed

- Error handling tests for syntactical errors in the DSL
- Tests for remaining rich features:
  - Conditionals
  - Composition

---

## Plans for Final User Study

### Major Differences from Previous Study

1. **Language Feature Changes**

   - Changed one rich language feature to include **mutable state**
   - Removed inheritance
   - Incorporated feedback on `@optional` placement in field definitions

2. **Potential UI Integration**

   - Previous users suggested having a UI
   - If UI implementation completes, next user study will use UI instead of code editor

3. **Improved Documentation Process**

   - Previous observation: need to carefully review DSL documentation with users before having them write in the language
   - Will implement this approach in final user study

4. **User Selection**
   - Must find suitable users **different from the first study**

---

## Planned Timeline for Remaining Days

### Overview of Tasks

- [ ] Conditionals
- [ ] Composition
- [ ] Guards against duplicate field names
- [ ] UI for validation (requested from first user study)

### Integration/End-to-End Testing Plans

- Add end-to-end tests ensuring errors in schema definitions are properly output
  - Example: `{path: "User/name", msg: "Invalid field name"}`
  - **Issue:** Currently ANTLR just logs tokenization errors to console

### Error Handling Improvements

- Plan helpful error messages based on `EvaluationContext`
- Ensure smooth error handling for common pitfalls:
  - Incorrect fields
  - Referencing undefined schemas
- Piggyback off ANTLR's tokenization errors by outputting line/column
- Suggest corrections for typos (e.g., "did you mean `add`?")

### Bug-Fixing Time

- Schedule dedicated time for bug fixes

---

## TA Feedback

### Composition Design

- ✓ Confirmed composition design plan works for last rich feature
- **Requirement:** Must not rely on JSON Schema's `$ref`

### Error Listener Implementation

- Need to investigate ANTLR's `ErrorListener` for proper error message passing
- Resource: [ANTLR ErrorListener API](https://www.antlr.org/api/Java/org/antlr/v4/runtime/ANTLRErrorListener.html)

### End-to-End Testing

- ✓ Confirmed: **No need** to test output JSON Schema using validation library like Ajv
