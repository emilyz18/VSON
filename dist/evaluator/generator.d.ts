interface GeneratorOutput {
    schemas: Record<string, object>;
}
declare class Generator {
    generate(context: EvaluationContext): GeneratorOutput;
    private generateSchema;
}
