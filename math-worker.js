// Maths checker: real algebra (SymPy, running in Pyodide) on this PC, no internet needed.
// Checks that two answers are the same, that each line of working follows from the one before,
// and works out answers for generated questions. Runs in its own process so the app never freezes.
const path = require('path');

const wheels = process.argv[2] || path.join(__dirname, 'pywheels');
let ready = null;

const PY = `
from sympy import *
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor
T = standard_transformations + (implicit_multiplication_application, convert_xor)
x, y, z, t, n, k, a, b, c = symbols('x y z t n k a b c')
NS = {'x': x, 'y': y, 'z': z, 't': t, 'n': n, 'k': k, 'a': a, 'b': b, 'c': c, 'e': E, 'pi': pi, 'ln': log, 'log': log,
      'sqrt': sqrt, 'sin': sin, 'cos': cos, 'tan': tan, 'sec': sec, 'cosec': csc, 'csc': csc, 'cot': cot, 'abs': Abs}

def P(s):
    return parse_expr(s, local_dict=NS, transformations=T, evaluate=True)

def side(s):
    # "y = 2x + 1" -> the expression on the right when the left is just y; "2x+3 = 7" -> Eq
    if s.count('=') == 1:
        l, r = s.split('=')
        return Eq(P(l), P(r))
    return P(s)

def same(u, v):
    if isinstance(u, Equality) and isinstance(v, Equality):
        fs = sorted((u.free_symbols | v.free_symbols), key=str)
        if len(fs) == 1:
            s = fs[0]
            try:
                return set(solveset(u, s, S.Complexes)) == set(solveset(v, s, S.Complexes))
            except Exception:
                pass
        d1, d2 = u.lhs - u.rhs, v.lhs - v.rhs
        r = simplify(d1 / d2) if d2 != 0 else None
        return r is not None and r.is_number and r != 0
    if isinstance(u, Equality) or isinstance(v, Equality):
        # "x = 2" against "2": compare the value
        u2 = u.rhs if isinstance(u, Equality) and u.lhs.is_Symbol else u
        v2 = v.rhs if isinstance(v, Equality) and v.lhs.is_Symbol else v
        if isinstance(u2, Equality) or isinstance(v2, Equality):
            return False
        u, v = u2, v2
    d = simplify(u - v)
    if d == 0:
        return True
    if d.is_number:
        return abs(N(d)) < 1e-9 * max(1, abs(N(u)))
    return False

def check(a, b):
    u, v = side(a), side(b)
    return {'equal': bool(same(u, v)), 'a': str(u), 'b': str(v)}

def steps(lines):
    out = []
    prev = None
    for s in lines:
        try:
            cur = side(s)
            out.append({'line': s, 'ok': True if prev is None else bool(same(prev, cur)), 'read': str(cur)})
            prev = cur
        except Exception as e:
            out.append({'line': s, 'ok': None, 'error': 'Could not read this line'})
    return out

def work(op, expr, var='x'):
    s = NS.get(var, Symbol(var))
    e = side(expr)
    if op == 'diff':
        return str(simplify(diff(e, s)))
    if op == 'integrate':
        return str(integrate(e, s))
    if op == 'solve':
        if not isinstance(e, Equality):
            e = Eq(e, 0)
        return [str(r) for r in solve(e, s)]
    if op == 'factor':
        return str(factor(e))
    if op == 'expand':
        return str(expand(e))
    if op == 'simplify':
        return str(simplify(e))
    if op == 'value':
        return str(N(e, 6))
    raise ValueError('unknown')

def antideriv(student, integrand, var='x'):
    # An integral is right if differentiating it gives the integrand (any constant is fine; "+ c" is expected).
    s = NS.get(var, Symbol(var))
    e = P(student)
    ok = simplify(diff(e, s) - P(integrand)) == 0
    return {'equal': bool(ok), 'hasC': 'c' in [str(f) for f in e.free_symbols], 'a': str(e)}

def latex_of(expr):
    return latex(side(expr))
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
