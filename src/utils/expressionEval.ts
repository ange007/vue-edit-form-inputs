/**
 * Mini expression evaluator for conditional logic: recursive-descent parser, NO eval/Function (secure, CSP-safe).
 *
 * Supported grammar:
 *   expr      := orExpr
 *   orExpr    := andExpr ('||' andExpr)*
 *   andExpr   := notExpr ('&&' notExpr)*
 *   notExpr   := '!' notExpr | comparison
 *   comparison:= primary (('===' | '!==' | '==' | '!=' | '>=' | '<=' | '>' | '<') primary)?
 *   primary   := literal | identifier | functionCall | '(' expr ')'
 *   literal   := string | number | boolean | null
 *   identifier:= name ('.' name | '[' (string|number) ']')*
 *   functionCall := name '(' (expr (',' expr)*)? ')'
 *
 * Built-in functions:
 *   contains(arr|string, val) — array .includes() or string substring
 *   in(val, arr|string)       — inverse of contains
 *   empty(v)                  — null/undefined/'' /[]/{}
 *   notEmpty(v)               — inverse of empty
 */

type Token =
  | { type: 'string'; value: string }
  | { type: 'number'; value: number }
  | { type: 'boolean'; value: boolean }
  | { type: 'null'; value?: undefined }
  | { type: 'identifier'; value: string }
  | { type: 'operator'; value: string }
  | { type: 'punct'; value: string };

class Tokenizer {
  private pos = 0;
  constructor(private src: string) {}

  tokens(): Token[] {
    const out: Token[] = [];

    while (this.pos < this.src.length) {
      const c = this.src[this.pos];

      if (/\s/.test(c)) {
        this.pos++;
        continue;
      }

      if (c === '"' || c === "'") {
        out.push(this.readString(c));
        continue;
      }

      if (/[0-9]/.test(c) || (c === '-' && /[0-9]/.test(this.src[this.pos + 1] || ''))) {
        out.push(this.readNumber());
        continue;
      }

      if (/[a-zA-Z_$]/.test(c)) {
        out.push(this.readWord());
        continue;
      }

      const three = this.src.substr(this.pos, 3);

      if (three === '===' || three === '!==') {
        out.push({ type: 'operator', value: three });
        this.pos += 3;
        continue;
      }

      const two = this.src.substr(this.pos, 2);

      if (two === '==' || two === '!=' || two === '>=' || two === '<=' || two === '&&' || two === '||') {
        out.push({ type: 'operator', value: two });
        this.pos += 2;
        continue;
      }

      if (c === '>' || c === '<' || c === '!') {
        out.push({ type: 'operator', value: c });
        this.pos++;
        continue;
      }

      if (c === '(' || c === ')' || c === ',' || c === '.' || c === '[' || c === ']') {
        out.push({ type: 'punct', value: c });
        this.pos++;
        continue;
      }

      throw new Error(`Unexpected char "${c}" at pos ${this.pos}`);
    }

    return out;
  }

  private readString(quote: string): Token {
    this.pos++;
    let value = '';

    while (this.pos < this.src.length && this.src[this.pos] !== quote) {
      if (this.src[this.pos] === '\\' && this.pos + 1 < this.src.length) {
        value += this.src[this.pos + 1];
        this.pos += 2;
      } else {
        value += this.src[this.pos];
        this.pos++;
      }
    }

    if (this.src[this.pos] !== quote) {
      throw new Error('Unterminated string literal');
    }

    this.pos++;

    return { type: 'string', value };
  }

  private readNumber(): Token {
    const start = this.pos;

    if (this.src[this.pos] === '-') {
      this.pos++;
    }

    while (this.pos < this.src.length && /[0-9.]/.test(this.src[this.pos])) {
      this.pos++;
    }

    const text = this.src.substring(start, this.pos);
    const value = Number(text);

    if (Number.isNaN(value)) {
      throw new Error(`Invalid number "${text}"`);
    }

    return { type: 'number', value };
  }

  private readWord(): Token {
    const start = this.pos;

    while (this.pos < this.src.length && /[a-zA-Z0-9_$]/.test(this.src[this.pos])) {
      this.pos++;
    }

    const word = this.src.substring(start, this.pos);

    if (word === 'true') {
      return { type: 'boolean', value: true };
    }

    if (word === 'false') {
      return { type: 'boolean', value: false };
    }

    if (word === 'null' || word === 'undefined') {
      return { type: 'null' };
    }

    return { type: 'identifier', value: word };
  }
}

const FUNCTIONS: Record<string, (...args: any[]) => any> = {
  contains(haystack: any, needle: any): boolean {
    if (Array.isArray(haystack)) {
      return haystack.includes(needle);
    }

    if (typeof haystack === 'string') {
      return haystack.includes(String(needle));
    }

    return false;
  },
  in(needle: any, haystack: any): boolean {
    return FUNCTIONS.contains(haystack, needle);
  },
  empty(v: any): boolean {
    if (v === null || v === undefined || v === '') {
      return true;
    }

    if (Array.isArray(v)) {
      return v.length === 0;
    }

    if (typeof v === 'object') {
      return Object.keys(v).length === 0;
    }

    return false;
  },
  notEmpty(v: any): boolean {
    return !FUNCTIONS.empty(v);
  }
};

class Parser {
  private pos = 0;
  constructor(
    private tokens: Token[],
    private data: Record<string, any>
  ) {}

  parse(): any {
    const result = this.parseOr();

    if (this.pos < this.tokens.length) {
      throw new Error(`Unexpected token at position ${this.pos}: ${JSON.stringify(this.tokens[this.pos])}`);
    }

    return result;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }
  private consume(): Token {
    return this.tokens[this.pos++];
  }

  private parseOr(): any {
    let left = this.parseAnd();

    while (this.peek()?.type === 'operator' && this.peek()?.value === '||') {
      this.consume();
      const right = this.parseAnd();

      left = !!left || !!right;
    }

    return left;
  }

  private parseAnd(): any {
    let left = this.parseNot();

    while (this.peek()?.type === 'operator' && this.peek()?.value === '&&') {
      this.consume();
      const right = this.parseNot();

      left = !!left && !!right;
    }

    return left;
  }

  private parseNot(): any {
    if (this.peek()?.type === 'operator' && this.peek()?.value === '!') {
      this.consume();

      return !this.parseNot();
    }

    return this.parseComparison();
  }

  private parseComparison(): any {
    const left = this.parsePrimary();
    const op = this.peek();

    if (op?.type === 'operator' && ['===', '!==', '==', '!=', '>', '<', '>=', '<='].includes(op.value)) {
      this.consume();
      const right = this.parsePrimary();

      switch (op.value) {
        case '===':
          return left === right;
        case '!==':
          return left !== right;
        case '==':
          // eslint-disable-next-line eqeqeq -- the expression language's own loose equality
          return left == right;
        case '!=':
          // eslint-disable-next-line eqeqeq -- the expression language's own loose inequality
          return left != right;
        case '>':
          return Number(left) > Number(right);
        case '<':
          return Number(left) < Number(right);
        case '>=':
          return Number(left) >= Number(right);
        case '<=':
          return Number(left) <= Number(right);
      }
    }

    return left;
  }

  private parsePrimary(): any {
    const tok = this.consume();

    if (!tok) {
      throw new Error('Unexpected end of expression');
    }

    if (tok.type === 'string' || tok.type === 'number' || tok.type === 'boolean') {
      return tok.value;
    }

    if (tok.type === 'null') {
      return null;
    }

    if (tok.type === 'punct' && tok.value === '(') {
      const v = this.parseOr();
      const close = this.consume();

      if (!close || close.type !== 'punct' || close.value !== ')') {
        throw new Error('Expected ")"');
      }

      return v;
    }

    if (tok.type === 'identifier') {
      if (this.peek()?.type === 'punct' && this.peek()?.value === '(') {
        return this.parseFunctionCall(tok.value);
      }

      return this.resolveIdentifier(tok.value);
    }

    throw new Error(`Unexpected token: ${JSON.stringify(tok)}`);
  }

  private parseFunctionCall(name: string): any {
    this.consume();
    const args: any[] = [];

    if (this.peek()?.type !== 'punct' || this.peek()?.value !== ')') {
      args.push(this.parseOr());
      while (this.peek()?.type === 'punct' && this.peek()?.value === ',') {
        this.consume();
        args.push(this.parseOr());
      }
    }

    const close = this.consume();

    if (!close || close.type !== 'punct' || close.value !== ')') {
      throw new Error('Expected ")" in function call');
    }

    const fn = FUNCTIONS[name];

    if (!fn) {
      throw new Error(`Unknown function "${name}"`);
    }

    return fn(...args);
  }

  private resolveIdentifier(name: string): any {
    let value: any = this.data[name];

    while (true) {
      const next = this.peek();

      if (next?.type === 'punct' && next.value === '.') {
        this.consume();
        const prop = this.consume();

        if (!prop || prop.type !== 'identifier') {
          throw new Error('Expected identifier after "."');
        }

        value = value == null ? undefined : value[prop.value];
      } else if (next?.type === 'punct' && next.value === '[') {
        this.consume();
        const key = this.parseOr();
        const close = this.consume();

        if (!close || close.type !== 'punct' || close.value !== ']') {
          throw new Error('Expected "]"');
        }

        value = value == null ? undefined : value[key];
      } else {
        break;
      }
    }

    return value;
  }
}

/** Evaluates against form data to a boolean; a malformed expression returns false (safe default). */
export function evaluateExpression(expr: string, data: Record<string, any>): boolean {
  if (!expr || typeof expr !== 'string') {
    return false;
  }

  try {
    const tokens = new Tokenizer(expr).tokens();

    if (tokens.length === 0) {
      return false;
    }

    const result = new Parser(tokens, data || {}).parse();

    return !!result;
  } catch (err) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[expressionEval] Failed to evaluate expression:', expr, err);
    }

    return false;
  }
}

/**
 * Whether an expression is well-formed: null when it parses, the parser message when it does not.
 * It parses against empty data and never warns, so a schema validator can ask without noise.
 */
export function checkExpression(expr: string): string | null {
  try {
    const tokens = new Tokenizer(expr).tokens();

    if (tokens.length === 0) {
      return 'the expression is empty';
    }

    new Parser(tokens, {}).parse();

    return null;
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

/** Type-guard: detect string expression vs object rule format. */
export function isExpression(value: any): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
