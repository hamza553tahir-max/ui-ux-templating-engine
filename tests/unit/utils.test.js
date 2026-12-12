import { deepMerge, getPath, setPath, interpolate, slugify, escapeHtml, deepClone } from '../../src/engine/utils.js';
import { evaluateCondition } from '../../src/engine/expressions.js';

describe('utils', () => {
  it('deepMerge merges nested objects without mutating inputs', () => {
    const a = { x: { y: 1, z: 2 }, list: [1] };
    const out = deepMerge(a, { x: { z: 3 }, list: [2] });
    expect(out).toEqual({ x: { y: 1, z: 3 }, list: [2] });
    expect(a.x.z).toBe(2);
  });

  it('getPath / setPath handle dotted paths immutably', () => {
    const obj = { a: { b: { c: 1 } } };
    expect(getPath(obj, 'a.b.c')).toBe(1);
    expect(getPath(obj, 'a.missing.c')).toBeUndefined();
    const next = setPath(obj, 'a.b.d', 2);
    expect(next.a.b).toEqual({ c: 1, d: 2 });
    expect(obj.a.b.d).toBeUndefined();
  });

  it('interpolates {{ data.x }} placeholders', () => {
    expect(interpolate('Hello {{ data.name }}!', { data: { name: 'Ada' } })).toBe('Hello Ada!');
    expect(interpolate('Missing {{ data.nope }}.', { data: {} })).toBe('Missing .');
    expect(interpolate(42, {})).toBe(42);
  });

  it('slugify and escapeHtml', () => {
    expect(slugify('  Hello, World! Ça va ')).toMatch(/^hello-world-c?a-va$/);
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });

  it('deepClone produces an independent copy', () => {
    const a = { n: [{ v: 1 }] };
    const b = deepClone(a);
    b.n[0].v = 2;
    expect(a.n[0].v).toBe(1);
  });
});

describe('condition expressions', () => {
  const scope = { data: { user: { loggedIn: true, plan: 'pro' }, count: 3, empty: '' } };
  it.each([
    ['data.user.loggedIn', true],
    ['!data.user.loggedIn', false],
    ["data.user.plan == 'pro'", true],
    ["data.user.plan != 'pro'", false],
    ['data.count > 2', true],
    ['data.count >= 4', false],
    ["data.count > 2 && data.user.plan == 'pro'", true],
    ['data.empty || data.count < 1', false],
    ['', true],
  ])('%s → %s', (expr, expected) => {
    expect(evaluateCondition(expr, scope)).toBe(expected);
  });

  it('never executes arbitrary code', () => {
    globalThis.__pwned = false;
    evaluateCondition('globalThis.__pwned = true', scope);
    evaluateCondition('(() => { globalThis.__pwned = true })()', scope);
    expect(globalThis.__pwned).toBe(false);
  });
});
