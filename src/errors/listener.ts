import {ANTLRErrorListener, RecognitionException, Recognizer} from 'antlr4ts';
import {ErrorContext} from './context';
import _ from 'lodash';

export class ErrorListener<T> implements ANTLRErrorListener<T> {
  errorCtx: ErrorContext = new ErrorContext();

  syntaxError = (
    _recognizer: Recognizer<T, any>,
    _offendingSymbol: T | undefined,
    line: number,
    charPositionInLine: number,
    msg: string,
    e: RecognitionException | undefined,
  ): void => {
    const ctx = e?.context;
    const column = charPositionInLine + 1; // Use 1-indexing

    this.errorCtx.addError(ctx, {
      msg: msg,
      line: line,
      column: column,
    });
  };
}
