Proposed DSL main features:
* Purpose: A readable, language-agnostic DSL for validation that compiles to standard JSON Schema Draft 2020-12
* Target users: non-technical people who work with JSON (project managers, API designers)
* Enables: enforce constraints/rules and reuses schemas/validation macros

### Feedback from TA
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
