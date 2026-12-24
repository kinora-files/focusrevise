// Maths checker: real algebra (SymPy, running in Pyodide) on this PC, no internet needed.
// Checks that two answers are the same, that each line of working follows from the one before,
// and works out answers for generated questions. Runs in its own process so the app never freezes.
const path = require('path');

const wheels = process.argv[2] || path.join(__dirname, 'pywheels');
let ready = null;

const PY = String.raw`
from sympy import *
import re
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor, rationalize
from sympy.printing.str import StrPrinter
from sympy.logic.boolalg import Boolean
# Decimals are kept exact (0.1 is 1/10), or 0.1 + 0.2 would not be 0.3.
T = standard_transformations + (rationalize, implicit_multiplication_application, convert_xor)
x = Symbol('x')
# Every letter is a letter (S, N and E are not SymPy's own), except e and the function names f, g, h. log is base 10, as at school.
NS = {v: Symbol(v) for v in 'abcdijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'}
NS.update({v: Symbol(v) for v in 'alpha beta gamma delta theta phi lamda mu sigma omega'.split()})
NS.update({'e': E, 'pi': pi, 'ln': log, 'log': lambda v, base=10: log(v, base), 'sqrt': sqrt, 'exp': exp, 'abs': Abs,
      'sin': sin, 'cos': cos, 'tan': tan, 'sec': sec, 'cosec': csc, 'csc': csc, 'cot': cot,
      'asin': asin, 'acos': acos, 'atan': atan, 'arcsin': asin, 'arccos': acos, 'arctan': atan, 'sinh': sinh, 'cosh': cosh, 'tanh': tanh, 'binom': binomial})
# The only names the parser's own code may use: what a student types can never run as a program.
SAFE = {'__builtins__': {}, 'Symbol': Symbol, 'Integer': Integer, 'Float': Float, 'Rational': Rational, 'Number': Number, 'Function': Function, 'factorial': factorial, 'factorial2': factorial2}

def P(s):
    s = s.replace('[', '(').replace(']', ')')
    # "or"/"and" would run as Python and keep only one side
    if len(s) > 1000 or '__' in s or re.search(r"\b(or|and|not|in|is|if|else)\b", s) or not re.fullmatch(r"[\w\s.,+\-*/^()!<>]+", re.sub("[<>]=", "<", s)) or re.search(r"\.\s*[^\W\d]", s):
        raise ValueError('Could not read this')
    return parse_expr(s, local_dict=dict(NS), global_dict=dict(SAFE), transformations=T, evaluate=True)

class Show(StrPrinter):
    def _print_log(self, e): return 'ln(%s)' % self._print(e.args[0])
    def _print_Exp1(self, e): return 'e'
def text(e): return Show().doprint(e)

def pieces(s, words):
    # Cut at the words and at commas, but not inside brackets: log(8, 2) stays whole.
    out, depth, last = [], 0, 0
    for m in re.finditer(r'[()]|,|\b(?:%s)\b' % words, s):
        if m[0] == '(': depth += 1
        elif m[0] == ')': depth -= 1
        elif depth == 0:
            out.append(s[last:m.start()]); last = m.end()
    return out + [s[last:]]

def side(s):
    # "y = 2x + 1" -> the expression on the right when the left is just y; "2x+3 = 7" -> Eq; "= 5" (carrying on) -> 5
    s = re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', s.strip()) # 1,000
    if '±' in s:
        return side(s.replace('±', '+') + ' or ' + s.replace('±', '-'))
    # "x = 2 or x = -3" (also "x = 2, -3") -> (x - 2)(x + 3) = 0, which has the same answers
    m = re.fullmatch(r'([^<>]+)([<>]=?)([^<>]+)([<>]=?)([^<>]+)', s)
    if m and len(pieces(s, 'or|and')) == 1: # 2 < x < 5
        a, p, b, q, c = m.groups()
        return And(side(a + p + b), side(b + q + c))
    both = re.split(r'\band\b', s)
    if len(both) > 1 and len(both) == len(pieces(s, 'or|and')) and all(re.search('[<>]', p) for p in both):
        return And(*[side(p) for p in both])
    if re.search(r'\bor\b', s) and re.search(r'\band\b', s):
        return Or(*[side(p) for p in re.split(r'\bor\b', s)])
    parts = pieces(s, 'or|and')
    if len(parts) > 1 and all(re.search('[<>]', p) for p in parts):
        return Or(*[side(p) for p in parts])
    if len(parts) > 1 and '=' in parts[0] and not re.search('[<>]', s):
        left = parts[0].split('=')[0]
        eqs = [side(p if '=' in p else left + '=' + p) for p in parts]
        letters = [e.lhs for e in eqs]
        if all(v.is_Symbol for v in letters) and len(set(letters)) == len(letters) and not re.search(r'\bor\b', s):
            return Tuple(*[e.rhs for e in sorted(eqs, key=lambda e: str(e.lhs))]) # "x = 2, y = 3" is the point (2, 3)
        if len(set().union(*[e.free_symbols for e in eqs])) != 1:
            raise ValueError('Could not read this')
        return Eq(Mul(*[e.lhs - e.rhs for e in eqs]), 0, evaluate=False)
    if len(parts) > 1 and not re.search('[=<>]', s):
        return FiniteSet(*[P(p) for p in parts]) # "2, -3": two answers, in any order
    if s.startswith('='):
        s = s[1:]
    if s.count('=') == 1 and not re.search('[<>]=', s):
        l, r = s.split('=')
        return Eq(P(l), P(r), evaluate=False)
    e = P(s)
    return Tuple(*e) if isinstance(e, tuple) else e

def value(e):
    # "y = 3x" -> 3x
    return e.rhs if isinstance(e, Equality) and e.lhs.is_Symbol and e.lhs not in e.rhs.free_symbols else e

def zero(d):
    if simplify(d) == 0:
        return True
    return d.has(log) and simplify(expand_log(posify(d)[0], force=True)) == 0

def same(u, v, step=False):
    if isinstance(u, FiniteSet) and isinstance(v, FiniteSet):
        return len(u) == len(v) and all(any(same(p, q) for q in v) for p in u)
    if isinstance(u, FiniteSet) or isinstance(v, FiniteSet):
        return False
    if isinstance(u, Tuple) or isinstance(v, Tuple):
        return isinstance(u, Tuple) and isinstance(v, Tuple) and len(u) == len(v) and all(same(p, q) for p, q in zip(u, v))
    if isinstance(u, Boolean) and isinstance(v, Boolean) and not (isinstance(u, Equality) and isinstance(v, Equality)):
        return u.as_set() == v.as_set() # inequalities: the same numbers work in both
    if isinstance(u, Equality) and isinstance(v, Equality):
        d1, d2 = u.lhs - u.rhs, v.lhs - v.rhs
        z1, z2 = zero(d1), zero(d2)
        if z1 or z2:
            return z1 and z2
        fs = u.free_symbols | v.free_symbols
        if len(fs) == 1:
            s = list(fs)[0]
            # Real answers first (x^3 = 8 gives x = 2); the complex ones only when neither has a real answer.
            for dom in (S.Reals, S.Complexes):
                try:
                    A, B = solveset(u, s, dom), solveset(v, s, dom)
                except Exception:
                    break
                if A is S.EmptySet and B is S.EmptySet:
                    continue
                if A == B:
                    return True
                done = lambda w: w is S.EmptySet or isinstance(w, FiniteSet)
                if done(A) and done(B):
                    A, B = list(A), list(B)
                    return len(A) == len(B) and all(any(zero(p - q) for q in B) for p in A)
                # sin x = 1/2 then x = pi/6: one answer picked out of the endless list.
                if step and isinstance(B, FiniteSet) and not done(A) and B.is_subset(A):
                    return True
                break
        # A formula turned round ("v = u + at", then "t = (v - u)/a"): solve the first one for the letter on its own.
        if len(fs) > 1:
            for s in {e.lhs for e in (u, v) if e.lhs.is_Symbol} & u.free_symbols & v.free_symbols:
                try:
                    A, B = solve(u, s), solve(v, s)
                except Exception:
                    continue
                # In working, "u = sqrt(v^2 - 2as)" may leave the negative root out: lengths and speeds are positive.
                if A and B and all(any(zero(p - q) for p in A) for q in B) and (len(A) == len(B) or (step and s == v.lhs)):
                    return True
        r = simplify(d1 / d2)
        return bool(r.is_number and r != 0)
    if isinstance(u, Equality) or isinstance(v, Equality):
        # "x = 2" against "2": compare the value
        u2 = u.rhs if isinstance(u, Equality) and u.lhs.is_Symbol else u
        v2 = v.rhs if isinstance(v, Equality) and v.lhs.is_Symbol else v
        if isinstance(u2, Equality) or isinstance(v2, Equality):
            return False
        u, v = u2, v2
    d = simplify(u - v)
    if zero(d):
        return True
    if d.is_number:
        return bool(abs(N(d)) < 1e-9 * (max(1, abs(N(u))) if u.is_number else 1))
    return False

def check(a, b):
    u, v = side(a), side(b)
    return {'equal': bool(same(u, v)), 'a': text(u), 'b': text(v)}

def steps(lines):
    out = []
    prev = None
    for s in lines:
        try:
            cur = side(s)
            # "6 = 6" is a check, not a step: the next line still follows from the line before it. "6 = 7" is wrong.
            check = isinstance(cur, Equality) and not cur.free_symbols
            out.append({'line': s, 'ok': zero(cur.lhs - cur.rhs) if check else True if prev is None else bool(same(prev, cur, True)), 'read': text(cur)})
            if not check:
                prev = cur
        except Exception as e:
            out.append({'line': s, 'ok': None, 'error': 'Could not read this line'})
    return out

def work(op, expr, var='x'):
    s = NS.get(var, Symbol(var))
    e = side(expr)
    if op != 'solve' or str(getattr(e, 'lhs', '')) == 'y':
        e = value(e)
    if op == 'diff':
        return text(simplify(diff(e, s)))
    if op == 'integrate':
        return text(integrate(e, s))
    if op == 'solve':
        if not isinstance(e, Equality):
            e = Eq(e, 0)
        return [text(r) for r in solve(e, s)]
    if op == 'factor':
        return text(factor(e))
    if op == 'expand':
        return text(expand(e))
    if op == 'simplify':
        return text(simplify(e))
    if op == 'value':
        return text(N(e, 6))
    raise ValueError('unknown')

def antideriv(student, integrand, var='x'):
    # An integral is right if differentiating it gives the integrand (any constant is fine; "+ c" is expected).
    s = NS.get(var, Symbol(var))
    e = value(side(student))
    ok = zero(diff(e, s) - P(integrand))
    return {'equal': bool(ok), 'hasC': bool({'c', 'C'} & {str(f) for f in e.free_symbols}), 'a': text(e)}

def latex_of(expr):
    return latex(side(expr), ln_notation=True)
`;

async function load() {
  if (ready) return ready;
  ready = (async () => {
    const { loadPyodide } = require('pyodide');
    const py = await loadPyodide({ packageCacheDir: wheels });
    await py.loadPackage(['mpmath', 'sympy']);
    py.runPython(PY);
    return py;
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

const call = async (fn, ...args) => {
  const py = await load();
  const f = py.globals.get(fn);
  try {
    const r = f(...args.map(a => (typeof a === 'object' ? py.toPy(a) : a)));
    const out = r?.toJs ? r.toJs({ dict_converter: Object.fromEntries }) : r;
    r?.destroy?.();
    return out;
  } finally { f.destroy(); }
};

const ops = {
  warm: () => load().then(() => true),
  check: ({ a, b }) => call('check', String(a), String(b)),
  steps: ({ lines }) => call('steps', (lines || []).map(String).slice(0, 40)),
  work: ({ op, expr, v }) => call('work', String(op), String(expr), String(v || 'x')),
  latex: ({ expr }) => call('latex_of', String(expr)),
  antideriv: ({ a, b, v }) => call('antideriv', String(a), String(b), String(v || 'x')),
};

process.parentPort.on('message', async ({ data }) => {
  const { id, op, args } = data || {};
  try { process.parentPort.postMessage({ id, ok: true, data: await ops[op](args || {}) }); }
  catch (e) { process.parentPort.postMessage({ id, ok: false, error: String(e?.message || e).split('\n').filter(Boolean).pop().slice(0, 200) }); }
});
