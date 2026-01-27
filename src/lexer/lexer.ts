import { CharStreams } from 'antlr4ts';
import { Token as AntlrToken } from 'antlr4ts';
import { VSONLexer } from './VSONLexer.js';

export interface Token {
  type: string;
  value: string;
}

/**
 * Tokenizes a VSON source string into an array of tokens.
 * Uses the ANTLR-generated VSONLexer (antlr4ts).
 */
export function tokenize(source: string): Token[] {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);
  const allTokens = lexer.getAllTokens();

  return allTokens
    .filter((t) => t.channel === 0 && t.type !== AntlrToken.EOF)
    .map((t) => ({
      type: lexer.vocabulary.getSymbolicName(t.type) ?? t.text ?? '',
      value: t.text ?? '',
    }));
}
