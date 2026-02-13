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

# Check-In 5

# VSON User Study Notes

---

## Study 1

### User Background

All users with no prior JSON Schema experience but CPSC 210 programming skills.

### Explanation of DSL to User

We had built a UI for our DSL to JSON Schema conversion in a two-windowed editor with a reference tab to help introduce users to VSON's syntax and functionality. I showed the following VSON example in the context of creating a Student schema and the respective JSON Schema compile. The example included schema declaration, mutable remove after field check inside a control flow and array as primitive type.

### Tasks

**Initial task:** The users were given the following explanation: "Imagine you are course admin at UBC, you have a system to track course data but you need to define what fields are necessary and which fields are optional for any course data. I recommend a course at least having mandatory course name and course number. It should also have an array of student numbers to define the current people in the course's waitlist."

**Mutable task + additional tasks:** Afterwards, the users were told that the schema has changed a bit. The current system assumes a waitlist as optional but sometimes, there are no waitlisted students so make the waitlist array optional. But first check if the current schema even has a "waitlist" field. Then, remove the current waitlist to replace it with an optional waitlist which is a list of student names instead of student numbers. Finally, the user was told to add a list of courses to represent a list of registered courses without manually declaring the course inside the Student schema declaration.

### Task Analysis

Considering the users' background, all of them were UBC students with differing majors. Although all of them had taken CPSC 210, meaning they had worked with JSON data before, they have not encountered defining a contract or JSON Schema for their JSON data before. The task was intentionally focused on modelling a domain the users were very familiar with such as defining course data. The task given to them also required use of mutable states, schema declaration, control flow, and finally schema composition.

### Errors Encountered

**Error 1 — Underscore in identifiers:**
One of the users was a Statistics major and they tried to declare the identifier course name and course number as `course_name` and `course_num` respectively but the underscore was not supported in our current VSON language.

```
vson compile: error: Invalid schema declaration or statement at line 2 column 10
Invalid schema declaration or statement at line 3 column 10
```

**Error 2 — Semicolon delimiter confusion:**
Users recruited that were not CS majors used languages that did not use ";" as delimiter so they made some errors with semi-colons. But it was not bad enough to make the user stuck. Also, our current error handling is a bit vague or one-off line number about the misplaced semi-colon and was not very helpful in guiding the user aside from the exact line number of the error occurrence or bad statement syntax.

**Error 3 — Schema composition type in `add()`:**
Users were also confused if using `Course[]` was legal in our VSON language since we had not implemented that feature just yet. But our current error message was good and helpful in reporting to the user that Course is not currently supported as a type inside `add()` yet which was pretty good.

**Silent failure — Missing identifiers:**
For missing identifiers, our error handlers don't catch it and fails silent.

### Evaluation

Overall, all the users understood the task easily since they were familiar with course registrations and also easily changed the waitlist from required array of integers to optional array of string. They were also able to easily add Course's schema declaration inside a Student schema and said that it was intuitive to have `Course[]` and use it inside Student as type for the array. However, they were unsure why we support `if( has(smth) ) {}` to check the field of a schema since we can already see the schema itself declared above. I told them it was to eventually support allowing edits of schema without explicit declaration if the users imported a JSON Schema into our program. When asked if it might be helpful, they said that sounded like a more realistic and good feature for our VSON language.

Using our previous user study, we decided to implement feedback for better user experience and that made it a lot easier for users to experiment and learn VSON language instead of trying to use terminal-based commands to compile the files. We expect good error messages particularly for our future feature of Schema compositions. The biggest and most important changes we should make is to allow for underscore in our field identifiers since that is a very common way of field declaration that we did not account for. Overall, our language design is simple enough to understand and use for simple use cases especially if sample code and respective JSON Schema was shown in reference. This was even more accessible due to our two-windowed editing view.

### Next Steps

- Error handling
  - Missing semicolons
  - Mutable state (should mostly be done but double check for some edge cases)
  - Conditionals
  - Composition
- We still need to implement Schema composition for VSON. We decided after the user study to only "export" the first declared schema as `schema.json` in the output and ignore all the other schema declared unless they are used inside the first schema as composition feature.
  - Update reference guide in our UI to reflect this

---

## Study 2

### Pre-task: User Learns About the Language

- User is confused about the keyword `schema` and its meaning but quickly grasped the concept after comparing the output of a JSON with the VSON.
- Remarked on why `optional` was optional rather than being the default.

### Task 1: Compile a Schema Containing All Types (Primitives and Arrays)

- User completed this task quickly with no issues, only pausing to double check that they had obtained all the types available in the language.

### Task 2: Modify Schema Using Mutable State Operations

- User made their first error, writing the first operation inside the schema. They were able to correctly identify and fix the issue on their first try by reading the error message and double checking the reference.
  - User asked why mutable operations were constrained to the outside of the schema declaration.
- User made a second error, was caught off guard on why fieldnames had to be encapsulated by quotations.
  - They identified this error quickly and fixed it.
- The rest of the operations went smoothly.

### Task 3: Combine Mutable State Operations and Conditionals (Nested If Blocks and Logical Expressions)

- User was happy to find that spacing was not an issue with our language.
- User completed the task with no issues.

**Task 3 Code:**

```
schema User {
  name: string;
  age: integer;
  ssn: number;
  toBeRemoved: boolean @optional;
}
```

### Task 4: Troubleshoot a Simple VSON with an Error

- User was quickly able to interpret the error as an incorrect type.

### Task 5: Troubleshoot a More Complicated VSON with Multiple Errors

- User had trouble finding the first error. Looked through the inside of the if expression instead of looking at the error in the first line.
- User quickly found the swapped fieldname and type, found the errors helpful.
- User spent a bit of time trying to find the typo. Line number would be helpful.

**Task 5 Code:**

```
schema User {
  name: string;
  age: integer;
  toBeRemoved: boolean @optional;
}

if (has(User, "name") | has(User, "missingField")) {
  add(User, "requiredField", boolean);
  if (!has(User, "missingField")) {
    addOptional(User, "missingField", integer);
  }
  addOptional(User, string, "optionalField");
  remove(Usre, "toBeRemoved");
  if (has(User, "toBeRemoved")) {
    add(User, "shouldNotExist", boolean);
  }
}
```

### Post-Study Comments

- Errors could be more consistent (line numbers not always there).

# Check-In 5

## Status of User Study

Both user studies have been completed. Overall, the studies went smoothly — users were able to pick up VSON's syntax and complete tasks with minimal guidance, especially with the UI and reference tab we built based on feedback from the first user study.

### Key Findings

- **Schema field name flexibility:** Users expected support for underscores and other common identifier patterns (e.g., `course_name`), which our language did not yet handle. This is a high-priority fix.
- **Error handling clarity:** Error messages were inconsistent — some lacked line numbers, some were vague about the actual issue (e.g., missing semicolons), and silent failures occurred for missing identifiers. Users found errors more difficult to resolve when line numbers were absent.
- **Overall usability:** Despite the above issues, users found the DSL intuitive, particularly those familiar with JSON or database schema languages. The two-windowed UI with the reference tab significantly improved the onboarding experience compared to terminal-based compilation.

### Key Feedback

- Error messages need consistent line/column numbers across all error types.
- Underscore support in field identifiers is essential.
- Users questioned why mutable operations live outside schema declarations — the import use case needs to be communicated more clearly in documentation.
- The composition feature (`Course[]` as a type inside another schema) was intuitive to users once demonstrated.

## Design, Implementation, and Test Changes

- After the user study, we decided to only **export the first declared schema** as `schema.json` in the output. All other declared schemas are ignored unless they are referenced inside the first schema via composition.
- The reference guide in our UI will be updated to reflect this behavior.

## Plans for Final Video

### Draft Structure

1. **Introduction** — Introduce VSON and our UI, walking through writing a DSL file to AJV validation (briefly show the JSON validation panel).
2. **Rich Language Features** — Demonstrate the three rich language features: mutable state, conditionals, and composition.
3. **Improvements from User Study 1** — Highlight changes such as the added UI and reference page.
4. **Improvements from User Study 2** — Cover error handling improvements and field name flexibility.

### Responsibilities

- Kyaw will be recording the video.
- Remaining responsibilities TBD among team members.

## Planned Timeline for Remaining Days

### Error Handling

- Implement consistent error messages with correct line/column numbers across all components:
  - Mutable state (mostly done — verify edge cases)
  - Conditionals
  - Composition

### Schema Composition

- Implement schema composition for VSON (final rich language feature).
- Update the UI reference guide to document composition behavior and the single-export rule.
