# VSON

A DSL that compiles to [JSON Schema](https://json-schema.org/).

## Usage

```bash
pnpm install
pnpm start compile input.vson -o output.json
```

## Syntax

```
schema User {
  id: uuid
  name: string
  email: email
  age?: integer       # optional field
}
export User
```

**Supported types:** `string`, `integer`, `number`, `boolean`, `email`, `uuid`, `uri`, `date`, `datetime`

## Development

```bash
pnpm dev compile input.vson   # run with tsx
pnpm test                     # run tests
```
