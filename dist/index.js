#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.compile = compile;
const fs = __importStar(require("fs"));
const lexer_1 = require("./lexer");
const parser_1 = require("./parser");
const evaluator_1 = require("./evaluator");
const generator_1 = require("./generator");
function compile(source) {
    // 1. Tokenize
    const tokens = (0, lexer_1.tokenize)(source);
    // 2. Parse
    const parser = new parser_1.Parser(tokens);
    const ast = parser.parse();
    // 3. Evaluate
    const evaluator = new evaluator_1.Evaluator();
    const context = evaluator.evaluate(ast);
    // 4. Generate
    const generator = new generator_1.Generator();
    const output = generator.generate(context);
    return output.schemas;
}
// CLI handling
function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args[0] === '--help') {
        console.log('Usage: schemadsl compile <input.schema> [-o <output.json>]');
        process.exit(0);
    }
    if (args[0] === 'compile') {
        const inputFile = args[1];
        const outputIndex = args.indexOf('-o');
        const outputFile = outputIndex !== -1 ? args[outputIndex + 1] : 'schema.json';
        if (!inputFile) {
            console.error('Error: No input file specified');
            process.exit(1);
        }
        const source = fs.readFileSync(inputFile, 'utf-8');
        const schemas = compile(source);
        // If single schema, output just that schema; otherwise output all
        const schemaNames = Object.keys(schemas);
        const output = schemaNames.length === 1 ? schemas[schemaNames[0]] : { $defs: schemas };
        fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
        console.log(`✓ Compiled ${inputFile} → ${outputFile}`);
    }
}
main();
