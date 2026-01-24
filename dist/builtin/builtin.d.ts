interface BuiltinType {
    jsonSchema: object;
}
declare const BUILTIN_TYPES: Record<string, BuiltinType>;
declare function isBuiltinType(name: string): boolean;
declare function getBuiltinType(name: string): BuiltinType | undefined;
