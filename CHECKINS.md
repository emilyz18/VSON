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

* **Lexing and Parsing:** Angelina
* **AST Generation:** Emily, Jeffrey
* **JSON Schema Evaluation:** Kyaw
* **Ajv + CLI Validation:** Brian

## Rough Roadmap for the next few weeks

Timeline/Roadmap
* January 30 (Check-in 3):
Before conducting the user study, we should have a “vertical slice” supporting schemas with the following constraints:
Fields must be support 4 primitives. 
Support for required fields are required and optional fields. 
Proper JSON Schema is generated for basic language features. 
* February 6 (Check-in 4):
TBD (we decided it’s better to decide at the beginning of each week what our goals are)
* February 13 (Check in 5):
TBD
