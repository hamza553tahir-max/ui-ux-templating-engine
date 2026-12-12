import { getPath } from './utils.js';

/**
 * Evaluates a small, safe condition language used for conditional sections.
 * No `eval`: only paths, literals, `!`, comparison operators, `&&` and `||`.
 *
 *   "data.showPricing"
 *   "!data.hideBanner"
 *   "data.plan == 'pro'"
 *   "data.items.length > 0 && data.enabled"
 */
export function evaluateCondition(expression, scope) {
  if (expression == null || expression === '') return true;
  if (typeof expression === 'boolean') return expression;
  const src = String(expression).trim();
  if (src.includes('||')) return src.split('||').some((part) => evaluateCondition(part, scope));
  if (src.includes('&&')) return src.split('&&').every((part) => evaluateCondition(part, scope));

  const cmp = src.match(/^(.+?)\s*(===|!==|==|!=|>=|<=|>|<)\s*(.+)$/);
  if (cmp) {
    const left = operand(cmp[1], scope);
    const right = operand(cmp[3], scope);
    switch (cmp[2]) {
      case '==':
      case '===':
        return left === right;
      case '!=':
      case '!==':
        return left !== right;
      case '>':
        return left > right;
      case '<':
        return left < right;
      case '>=':
        return left >= right;
      case '<=':
        return left <= right;
      default:
        return false;
    }
  }
  if (src.startsWith('!')) return !evaluateCondition(src.slice(1), scope);
  return Boolean(operand(src, scope));
}

function operand(raw, scope) {
  const token = raw.trim();
  if (/^(['"]).*\1$/.test(token)) return token.slice(1, -1);
  if (/^-?\d+(\.\d+)?$/.test(token)) return Number(token);
  if (token === 'true') return true;
  if (token === 'false') return false;
  if (token === 'null') return null;
  if (token.startsWith('!')) return !operand(token.slice(1), scope);
  return getPath(scope, token);
}
