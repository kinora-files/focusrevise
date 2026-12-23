// A-level Maths, chapter by chapter: what exam questions on each chapter look like (told to the AI when the student picks it),
// and two ORIGINAL questions per chapter that work offline. Written for this app, not copied from any paper or book.
// Chapter codes: P1.7 = Pure Year 1 Ch 7, S2.3 = Stats & Mech Year 2 Ch 3.
(function (root) {
  const r = String.raw;
  const NOTES = {
    'P1.1': 'index laws with negative and fractional powers, writing everything as a power of one base, surds, rationalising a denominator with two terms, factorising quadratics and x(quadratic) only. Not: factor theorem, completing the square, logarithms.',
    'P1.2': 'completing the square and what it says about the turning point, the formula, the discriminant (equal, no, two real roots) with an unknown constant, hidden quadratics such as x^4 or 2^(2x), quadratic models. Not: solving a quadratic inequality.',
    'P1.3': 'one linear and one quadratic simultaneous equation, linear and quadratic inequalities, set notation, regions, a discriminant that leads to an inequality in k.',
    'P1.4': 'sketching cubics, quartics and k/x with intercepts and asymptotes labelled, number of intersections from a sketch, f(x + a), f(x) + a, f(ax), af(x) and what happens to a named point.',
    'P1.5': 'gradient, equation in the form ax + by + c = 0 with integers, parallel and perpendicular lines, where lines meet, length, area of a triangle made by lines and axes, linear models with the meaning of the gradient.',
    'P1.6': 'centre and radius by completing the square, equation from a diameter, tangent perpendicular to the radius, chords and perpendicular bisectors, line and circle meeting (discriminant), angle in a semicircle.',
    'P1.7': 'simplifying algebraic fractions, dividing a cubic, factor theorem with an unknown constant, factorising a cubic fully, proof by deduction and exhaustion, disproof by counter-example.',
    'P1.8': 'first terms of (a + bx)^n for a positive whole number n, an unknown constant found from a coefficient, multiplying by a bracket, a small x for an estimate. Not: negative or fractional powers.',
    'P1.9': 'sine rule (with the ambiguous case), cosine rule, area with ab sin C, bearings, sketching and transforming the sin, cos and tan graphs, all in degrees.',
    'P1.10': 'sin^2 + cos^2 = 1 and tan = sin/cos only, turning an equation into a quadratic in sin or cos, equations in (2x + 30) with every solution in a given interval in degrees. Not: radians, sec, double angles.',
    'P1.11': 'two-dimensional vectors: i and j form, magnitude, direction, unit vectors, position vectors, parallel vectors, ratios along a line, proving points lie on a line. Not: three dimensions.',
    'P1.12': 'first principles, powers of x (rewrite roots and fractions first), tangents and normals, increasing and decreasing, stationary points and their nature, gradient function sketches, a maximum or minimum in a real situation. Not: chain, product or quotient rule, ln, e or sin.',
    'P1.13': 'powers of x only, finding f(x) from f\'(x) and a point, definite integrals, area under a curve, below the axis, and between a curve and a line. Not: substitution, parts, 1/x, e or sin.',
    'P1.14': 'graphs of a^x and e^x, laws of logs, solving a^x = b and log equations (reject impossible answers), growth and decay models with the meaning of the constants, straight-line graphs of log y.',
    'P2.1': 'proof by contradiction, algebraic fractions, partial fractions with two or three linear factors or a repeated factor, improper fractions by division.',
    'P2.2': 'modulus graphs, equations and inequalities, domain and range, composite and inverse functions, combined transformations.',
    'P2.3': 'arithmetic and geometric sequences and series, sum to infinity, sigma notation, recurrence relations and periodic sequences, models such as savings, the least n that needs logs.',
    'P2.4': '(1 + bx)^n and (a + bx)^n for negative or fractional n, the values of x it is valid for, using partial fractions first, an estimate from a small x.',
    'P2.5': 'arc length, sector and segment area, small angle approximations, trig equations with exact answers in radians.',
    'P2.6': 'sec, cosec and cot, 1 + tan^2 = sec^2 and 1 + cot^2 = cosec^2, proving identities, equations that become a quadratic, arcsin, arccos and arctan with domains.',
    'P2.7': 'addition and double angle formulae, R cos(x - a) form with its maximum and when it happens, solving equations, proving identities, models of tides or wheels.',
    'P2.8': 'changing to a Cartesian equation, with domain and range, sketching, where the curve meets a line or the axes, models such as a path. Not: gradients or areas.',
    'P2.9': 'chain, product and quotient rules, sin, cos, tan, e and ln, parametric and implicit differentiation, concave, convex and points of inflection, connected rates of change.',
    'P2.10': 'change of sign (and when it fails), rearranging to x = g(x) and iterating, staircase and cobweb diagrams, Newton-Raphson (and why it can fail), proving accuracy to a number of decimal places.',
    'P2.11': 'standard integrals, reverse chain rule, trig identities first, substitution, by parts, partial fractions, areas with parametric curves, trapezium rule (over or under estimate), separable differential equations with a model.',
    'P2.12': 'three-dimensional vectors: distance, magnitude, unit vectors, position vectors, showing a triangle is isosceles or right-angled by lengths, angles with the cosine rule, comparing coefficients.',
    'S1.1': 'census or sample, sampling frame and units, simple random, systematic, stratified, quota and opportunity sampling: how to do them in this context, one advantage or disadvantage, types of data.',
    'S1.2': 'mean and standard deviation from sums or a table, estimates and linear interpolation from grouped data, coding, the effect of adding or correcting a value.',
    'S1.3': 'outliers by a stated rule, box plots, cumulative frequency, histograms with frequency density or bar sizes in cm, comparing two sets with a location and a spread in context.',
    'S1.4': 'describing correlation in context, what the gradient and intercept of a regression line mean, using it only inside the data range and only for y from x, correlation is not cause.',
    'S1.5': 'Venn diagrams with unknown probabilities, mutually exclusive and independent events (test by multiplying), tree diagrams with and without replacement. Not: conditional probability notation.',
    'S1.6': 'discrete probability distributions with an unknown k, binomial conditions in context, P(X = x), P(X <= x) and ranges.',
    'S1.7': 'binomial hypothesis tests: H0 and H1 in p, one and two tails, critical region, actual significance level, a conclusion in context that is not too certain.',
    'S1.8': 'what words such as light, smooth, inextensible, particle and rod assume, units, vector quantities in i and j, limits of a simple model.',
    'S1.9': 'displacement-time and velocity-time graphs, suvat equations, vertical motion under gravity with g = 9.8, two moving objects, one limit of the model. Answers to 2 or 3 significant figures.',
    'S1.10': 'force diagrams, F = ma in one line or with i and j, lifts, a car and trailer, connected particles over a smooth pulley, what happens after one hits the ground. Not: slopes or friction coefficients.',
    'S1.11': 'displacement, velocity and acceleration as functions of time, differentiating or integrating polynomials, at rest, greatest speed, total distance when the direction changes.',
    'S2.1': 'exponential models made linear with logs, the product moment correlation coefficient, tests with H0: rho = 0 using a critical value that is given.',
    'S2.2': 'set notation, P(A | B), two-way tables, Venn and tree diagrams with conditional probabilities, testing independence.',
    'S2.3': 'P(X < a) and ranges, inverse normal, standardising to find an unknown mean or standard deviation, approximating a binomial with a continuity correction, tests for a mean with a sample.',
    'S2.4': 'moments of forces on a rod, uniform and non-uniform, two supports, reactions, the point of tilting.',
    'S2.5': 'resolving, forces at an angle, smooth and rough inclined planes, F <= mu R, finding mu, acceleration along a slope.',
    'S2.6': 'horizontal launch, launch at an angle, time of flight, range, greatest height, speed and direction at an instant, the path equation, one limit of the model.',
    'S2.7': 'a particle in equilibrium under forces at angles, statics on rough planes, ladders and rods against walls (moments and resolving), connected particles on slopes.',
    'S2.8': 'constant acceleration with i and j vectors, projectiles in vectors, position, velocity and acceleration as vector functions of time by calculus.',
  };
  // Where real students lose marks on each chapter, from the examiners' reports (2023-2025), in our own words.
  const LOST = {
    'P1.1': 'only rationalising part of the denominator; writing 8x^(-1/2) as 1/(8 root x); giving a surd answer from a calculator with no rationalising step.',
    'P1.2': 'no concluding sentence after the discriminant; keeping an answer the question rules out; a sign slip when completing the square with a negative x^2.',
    'P1.3': 'choosing the region between the critical values when it is outside; not turning the inequality round when dividing by a negative; "and" where "or" is needed; set notation without the union sign.',
    'P1.4': 'forgetting to scale by a constant found from one more point on the curve; giving an expression when an equation was asked; moving f(x - 2) to the left.',
    'P1.5': 'leaving the equation in the wrong form; saying what the gradient is but not what it means in the context with units.',
    'P1.6': 'the signs of the centre; leaving the radius squared or not simplified; showing a point is inside without comparing the distance with the radius and saying so; saying that two circles do not meet with no comparison of the distance with the sum of the radii.',
    'P1.7': 'no final statement such as "so there is only one real root"; checking only some of the cases in a proof by exhaustion; no conclusion at the end of a proof; dividing an inequality in a proof without saying that the number is positive.',
    'P1.8': 'not raising the number in front of x to the power; missing brackets round (bx)^2; stopping before the coefficient asked for.',
    'P1.9': 'using sin in the cosine rule; missing the second angle; rounding too early.',
    'P1.10': 'missing solutions in the interval; dividing by sin x or cos x and losing solutions; not changing the interval for 2x or x + 30; using tan = sin / cos and then losing the solutions of sin x = 0.',
    'P1.11': 'adding vectors that should be subtracted; missing one of two possible positions of a point; no diagram.',
    'P1.12': "leaving out the limit or the \"f'(x) =\" in first principles; a stray + c; not saying which way the inequality goes for decreasing; giving x but not y.",
    'P1.13': 'no + c; not showing the limits put in; ignoring an area below the axis.',
    'P1.14': 'log(a + b) treated as log a + log b; keeping an answer that makes a log of a negative number; not writing out the full model at the end; no units (£1500, not 1500); rejecting a root because it is negative; test it in each log of the question.',
    'P2.1': 'missing the constant or linear part of an improper fraction; mixing up quotient and remainder; a contradiction that is never stated.',
    'P2.2': 'not rejecting the extra solution of a modulus equation; confusing f inverse with f dashed or with 1/f; doing combined transformations in the wrong order.',
    'P2.3': 'using the wrong common difference sign; keeping a second value of n that makes no sense in the context; (n - 1)d without brackets; using n for the power when it is n - 1; a multiplier of 0.03 in place of 1.03; rounding the year down.',
    'P2.4': 'not taking the constant out of the bracket first; missing brackets round a negative term; no range of validity; taking out 8 when it should be 8^(1/3).',
    'P2.5': 'calculator in degrees; cos 3x approximated as 1 - 3x^2/2 with no brackets; forgetting to subtract the triangle; thinking "x is small" means the answer is 0.',
    'P2.6': 'skipping a line in a proof; using theta when the equation has 2 theta; losing a solution when square rooting.',
    'P2.7': 'using the wrong quadrant for alpha; not using the result just proved in the "hence" part; only one of the two solutions; a time left as a decimal when a time of day is asked.',
    'P2.8': 'using a value of t outside the given range; giving the equation with no domain; limits in x used in an integral in t.',
    'P2.9': 'dividing dx/dt by dy/dt the wrong way up; no product rule; differentiating e^(4x^2) without multiplying by 8x; using the x coordinate as t.',
    'P2.10': 'a change of sign with no mention that the function is continuous; not writing the numbers substituted into Newton-Raphson; stopping the iteration too soon; wrong number of decimal places.',
    'P2.11': 'no constant of integration, so the model cannot be found; signs in integration by parts; not multiplying by 1/k when the bracket is (a - kx); time left in hours when minutes were asked; the 1/a missing from the integral of 1/(ax + b).',
    'P2.12': 'stating "isosceles" without saying which two sides are equal; no final conclusion; missing the second possible position of a point; using only the direction of a line and not its point.',
    'S1.1': 'confusing stratified with quota; an advantage that is not about this context; no random step in the method; "tr" or "n/a" in the large data set not explained.',
    'S1.2': 'giving the variance for the standard deviation; using a rounded mean in the next step; dividing by the number of classes and not the total frequency.',
    'S1.3': 'comparing only averages; no context; frequency read straight from the height of a histogram bar; an outlier found without checking the other end values.',
    'S1.4': 'an interpretation with no units or context (say how much y changes for each extra 1 of x); saying "non-linear" with no reason from the diagram; units not changed before using the line (60 cm, not 0.6 m).',
    'S1.5': 'leaving out a case for "at least"; adding along branches; saying "they do not affect each other" in place of "independent".',
    'S1.6': 'P(X > 3) worked out as 1 - P(X <= 2); not saying which distribution is used; answers cut off and not rounded to 3 significant figures; the last value of a "stop after 4 goes" variable worked out like the others.',
    'S1.7': 'finding P(X = 8) in place of P(X >= 8); comparing with 5% in each tail of a two-tailed test; leaving out one tail or X = 0; no conclusion in context, or one that is too certain; hypotheses about a number of people and not a proportion p.',
    'S1.8': 'criticising something that is not part of the model; saying a particle has no mass.',
    'S1.9': 'giving a fraction or 4 figures after using g = 9.8; wrong units for acceleration; a sign chosen halfway through; the speed just before hitting the ground taken as 0.',
    'S1.10': 'using mass in place of weight; subtracting a resistance that should be added; no direction shown on the diagram; adding the sizes of two forces and not their components.',
    'S1.11': 'using suvat when acceleration is not constant; no constant when integrating; giving velocity when speed was asked.',
    'S2.1': 'H0 written about r in place of rho; comparing r with the significance level; a conclusion that contradicts itself.',
    'S2.2': 'swapping P(A | B) and P(B | A); using P(A) x P(B) without knowing they are independent.',
    'S2.3': 'a missing minus sign on the z value below the mean; z values with fewer than 4 decimal places; a continuity correction where none is needed; variance used for the standard deviation; testing with the sample mean in place of the H0 mean.',
    'S2.4': 'leaving out the weight of the rod; missing distances; not saying which point moments are taken about.',
    'S2.5': 'sin and cos swapped; R taken as mg on a slope; saying "forces balance" when the question asks what happens (it stays at rest); the old acceleration kept after the string goes slack.',
    'S2.6': 'not splitting the velocity into components; upwards and downwards signs mixed; assuming the time to the top is half the flight when it lands lower; vague limits of the model.',
    'S2.7': 'a reaction drawn vertically when it should be at right angles to the rod; missing the weight; sin and cos swapped in moments.',
    'S2.8': 'giving a velocity when speed was asked; losing i and j; a bearing found from the wrong angle.',
  };
  // [chapter, stars, question, mark scheme (one line = 1 mark), model answer, graph the answer needs]
  const sketch = (title, x, y, fn, points) => ({ title, x_label: 'x', y_label: 'y', x, y, numbers: true, lines: [{ label: title, fn }], points });
  const Q = [
    ['P1.1', 2, r`(a) Write \(\sqrt{48} + \frac{6}{\sqrt{3}}\) in the form \(k\sqrt{3}\), where \(k\) is an integer to be found. [2]
(b) Show that \(\frac{5 + \sqrt{3}}{4 - \sqrt{3}} = \frac{23 + 9\sqrt{3}}{13}\). [3]`,
      [r`M1 for \(\sqrt{48} = 4\sqrt{3}\) or \(\frac{6}{\sqrt{3}} = 2\sqrt{3}\) (1)`, r`A1 for \(6\sqrt{3}\) (1)`, r`M1 for multiplying top and bottom by \(4 + \sqrt{3}\) (1)`, r`A1 for denominator \(16 - 3 = 13\) (1)`, r`A1 for \(20 + 5\sqrt{3} + 4\sqrt{3} + 3\) leading to the given answer (1)`],
      r`(a) \(\sqrt{48} = 4\sqrt{3}\) and \(\frac{6}{\sqrt{3}} = 2\sqrt{3}\), so the total is \(6\sqrt{3}\).
(b) Multiply top and bottom by \(4 + \sqrt{3}\). Top: \((5 + \sqrt{3})(4 + \sqrt{3}) = 20 + 5\sqrt{3} + 4\sqrt{3} + 3 = 23 + 9\sqrt{3}\). Bottom: \(16 - 3 = 13\).`],
    ['P1.1', 3, r`(a) Simplify \(\frac{(8x^6)^{\frac{2}{3}}}{2x}\). [2]
(b) Given that \(\frac{9^y}{3^{1 - y}} = \sqrt{27}\), find the exact value of \(y\). [4]`,
      [r`M1 for \((8x^6)^{\frac{2}{3}} = 4x^4\) (1)`, r`A1 for \(2x^3\) (1)`, r`M1 for \(9^y = 3^{2y}\) (1)`, r`A1 for the left side as \(3^{3y - 1}\) (1)`, r`M1 for \(\sqrt{27} = 3^{\frac{3}{2}}\) and equating powers (1)`, r`A1 for \(y = \frac{5}{6}\) (1)`],
      r`(a) \((8x^6)^{\frac{2}{3}} = 4x^4\), and \(4x^4 \div 2x = 2x^3\).
(b) \(3^{2y - (1 - y)} = 3^{3y - 1}\) and \(\sqrt{27} = 3^{\frac{3}{2}}\). So \(3y - 1 = \frac{3}{2}\), which gives \(y = \frac{5}{6}\).`],
    ['P1.2', 2, r`\(f(x) = 2x^2 - 12x + 11\)
(a) Write \(f(x)\) in the form \(a(x + b)^2 + c\), where \(a\), \(b\) and \(c\) are integers to be found. [3]
(b) Write down the coordinates of the minimum point of the curve \(y = f(x)\). [1]
(c) Find the exact solutions of \(f(x) = 0\). [2]`,
      [r`B1 for \(a = 2\) (1)`, r`M1 for \(2(x - 3)^2 + \ldots\) (1)`, r`A1 for \(2(x - 3)^2 - 7\) (1)`, r`B1 for \((3, -7)\) (ft) (1)`, r`M1 for \((x - 3)^2 = \frac{7}{2}\), or the formula (1)`, r`A1 for \(x = 3 \pm \frac{\sqrt{14}}{2}\), or equivalent (1)`],
      r`(a) \(2(x^2 - 6x) + 11 = 2(x - 3)^2 - 18 + 11 = 2(x - 3)^2 - 7\).
(b) \((3, -7)\).
(c) \((x - 3)^2 = \frac{7}{2}\), so \(x = 3 \pm \sqrt{\frac{7}{2}} = 3 \pm \frac{\sqrt{14}}{2}\).`],
    ['P1.2', 3, r`The equation \(x^2 + 2kx + 3k + 10 = 0\), where \(k\) is a constant, has equal roots.
(a) Find the possible values of \(k\). [4]
(b) For the positive value of \(k\), solve the equation. [2]`,
      [r`M1 for using \(b^2 - 4ac = 0\) (1)`, r`A1 for \(4k^2 - 4(3k + 10) = 0\) (1)`, r`M1 for solving \(k^2 - 3k - 10 = 0\) (1)`, r`A1 for \(k = 5\) and \(k = -2\) (1)`, r`M1 for \(x^2 + 10x + 25 = 0\) (1)`, r`A1 for \(x = -5\) (1)`],
      r`(a) Equal roots: \((2k)^2 - 4(3k + 10) = 0\), so \(k^2 - 3k - 10 = 0\) and \((k - 5)(k + 2) = 0\). \(k = 5\) or \(k = -2\).
(b) With \(k = 5\): \(x^2 + 10x + 25 = (x + 5)^2 = 0\), so \(x = -5\).`],
    ['P1.3', 2, r`Solve the simultaneous equations
\(y = 2x - 3\)
\(x^2 + xy = 6\)
You must show all stages of your working. [6]`,
      [r`M1 for substituting \(y = 2x - 3\) into the second equation (1)`, r`A1 for \(3x^2 - 3x - 6 = 0\) (1)`, r`M1 for solving their quadratic (1)`, r`A1 for \(x = 2\) and \(x = -1\) (1)`, r`M1 for substituting to find a value of \(y\) (1)`, r`A1 for \(x = 2, y = 1\) and \(x = -1, y = -5\), paired correctly (1)`],
      r`\(x^2 + x(2x - 3) = 6\), so \(3x^2 - 3x - 6 = 0\) and \(x^2 - x - 2 = 0\). \((x - 2)(x + 1) = 0\), so \(x = 2\) or \(x = -1\).
When \(x = 2\), \(y = 1\). When \(x = -1\), \(y = -5\).`],
    ['P1.3', 3, r`Find the set of values of \(x\) for which
(a) \(4x - 3 > 2x + 1\) [2]
(b) \(2x^2 - 5x - 12 \leq 0\) [4]
(c) both \(4x - 3 > 2x + 1\) and \(2x^2 - 5x - 12 \leq 0\). [1]`,
      [r`M1 for \(2x > 4\) (1)`, r`A1 for \(x > 2\) (1)`, r`M1 for \((2x + 3)(x - 4)\), or the formula (1)`, r`A1 for critical values \(-\frac{3}{2}\) and \(4\) (1)`, r`M1 for choosing the inside region (1)`, r`A1 for \(-\frac{3}{2} \leq x \leq 4\) (1)`, r`B1 for \(2 < x \leq 4\) (ft) (1)`],
      r`(a) \(2x > 4\), so \(x > 2\).
(b) \((2x + 3)(x - 4) \leq 0\). The critical values are \(-\frac{3}{2}\) and \(4\). The curve is below the axis between them: \(-\frac{3}{2} \leq x \leq 4\).
(c) \(2 < x \leq 4\).`],
    ['P1.4', 2, r`(a) Sketch the curve with equation \(y = x(x - 3)^2\). Show the coordinates of the points where the curve meets the axes. [3]
(b) Hence, on a separate set of axes, sketch the curve with equation \(y = (x + 2)(x - 1)^2\). Show the coordinates of the points where the curve meets the axes. [3]`,
      [r`B1 for a positive cubic shape (1)`, r`B1 for passing through \((0, 0)\) (1)`, r`B1 for touching the x-axis at \((3, 0)\) (1)`, r`M1 for their curve moved 2 units to the left (1)`, r`A1 for \((-2, 0)\) crossing and \((1, 0)\) touching (1)`, r`A1 for \((0, 2)\) (1)`],
      r`(a) A positive cubic that crosses the x-axis at \((0, 0)\) and touches it at \((3, 0)\).
(b) Replacing \(x\) with \(x + 2\) moves the curve 2 units left. It crosses at \((-2, 0)\), touches at \((1, 0)\) and meets the y-axis at \((0, 2)\).`, sketch('y = x(x - 3)^2', [-1, 5], [-5, 8], 'x*(x-3)^2', [{ x: 0, y: 0, label: '(0, 0)' }, { x: 3, y: 0, label: '(3, 0)' }])],
    ['P1.4', 2, r`The curve \(y = f(x)\) has a minimum point at \((4, -6)\). Write down the coordinates of the minimum point of the curve with equation
(a) \(y = f(x) + 2\) [1]
(b) \(y = f(x + 3)\) [1]
(c) \(y = f(2x)\) [1]
(d) \(y = \frac{1}{2}f(x)\) [1]
(e) The curve \(y = f(x) + k\), where \(k\) is a constant, touches the x-axis at its minimum point. Write down the value of \(k\). [1]`,
      [r`B1 for \((4, -4)\) (1)`, r`B1 for \((1, -6)\) (1)`, r`B1 for \((2, -6)\) (1)`, r`B1 for \((4, -3)\) (1)`, r`B1 for \(k = 6\) (1)`],
      r`(a) \((4, -4)\): up 2.
(b) \((1, -6)\): left 3.
(c) \((2, -6)\): x-coordinates halved.
(d) \((4, -3)\): y-coordinates halved.
(e) The minimum must move up 6, so \(k = 6\).`],
    ['P1.5', 2, r`The points \(A\) and \(B\) have coordinates \((-2, 5)\) and \((4, -3)\).
(a) Find an equation of the line \(AB\), giving your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers. [3]
(b) Find the length of \(AB\). [2]
(c) Find an equation of the line through \(B\) that is perpendicular to \(AB\). [2]`,
      [r`M1 for gradient \(\frac{-3 - 5}{4 + 2} = -\frac{4}{3}\) (1)`, r`M1 for using a point and their gradient (1)`, r`A1 for \(4x + 3y - 7 = 0\), or any integer multiple (1)`, r`M1 for \(\sqrt{6^2 + 8^2}\) (1)`, r`A1 for 10 (1)`, r`M1 for perpendicular gradient \(\frac{3}{4}\) (ft) (1)`, r`A1 for \(y + 3 = \frac{3}{4}(x - 4)\), or equivalent (1)`],
      r`(a) Gradient \(= \frac{-8}{6} = -\frac{4}{3}\). \(y - 5 = -\frac{4}{3}(x + 2)\), so \(3y - 15 = -4x - 8\) and \(4x + 3y - 7 = 0\).
(b) \(\sqrt{6^2 + 8^2} = 10\).
(c) Perpendicular gradient \(\frac{3}{4}\): \(y + 3 = \frac{3}{4}(x - 4)\), which is \(y = \frac{3}{4}x - 6\).`],
    ['P1.5', 3, r`The line \(l_1\) has equation \(y = 2x + 8\). The line \(l_2\) is perpendicular to \(l_1\) and passes through the point \((6, 1)\).
(a) Find an equation of \(l_2\). [3]
The lines \(l_1\) and \(l_2\) meet at the point \(P\).
(b) Find the coordinates of \(P\). [2]
The line \(l_1\) crosses the x-axis at \(A\) and the line \(l_2\) crosses the x-axis at \(B\).
(c) Find the area of triangle \(ABP\). [3]`,
      [r`B1 for gradient \(-\frac{1}{2}\) (1)`, r`M1 for using \((6, 1)\) with their gradient (1)`, r`A1 for \(y = -\frac{1}{2}x + 4\), or equivalent (1)`, r`M1 for solving \(2x + 8 = -\frac{1}{2}x + 4\) (1)`, r`A1 for \(\left(-\frac{8}{5}, \frac{24}{5}\right)\) (1)`, r`B1 for \(A(-4, 0)\) and \(B(8, 0)\) (1)`, r`M1 for \(\frac{1}{2} \times 12 \times \frac{24}{5}\) (ft) (1)`, r`A1 for \(\frac{144}{5}\) or 28.8 (1)`],
      r`(a) Gradient \(-\frac{1}{2}\): \(y - 1 = -\frac{1}{2}(x - 6)\), so \(y = -\frac{1}{2}x + 4\).
(b) \(2x + 8 = -\frac{1}{2}x + 4\) gives \(\frac{5}{2}x = -4\), so \(x = -\frac{8}{5}\) and \(y = \frac{24}{5}\).
(c) \(A\) is \((-4, 0)\) and \(B\) is \((8, 0)\), so \(AB = 12\). Area \(= \frac{1}{2} \times 12 \times \frac{24}{5} = \frac{144}{5}\).`],
    ['P1.6', 2, r`The circle \(C\) has equation \(x^2 + y^2 - 8x + 6y - 11 = 0\).
(a) Find the coordinates of the centre of \(C\) and the radius of \(C\). [3]
The line with equation \(x = k\), where \(k\) is a constant, is a tangent to \(C\).
(b) Find the possible values of \(k\). [2]
(c) Determine whether the origin lies inside or outside \(C\). [1]`,
      [r`M1 for \((x - 4)^2\) and \((y + 3)^2\) (1)`, r`A1 for centre \((4, -3)\) (1)`, r`A1 for radius 6 (1)`, r`M1 for \(4 \pm 6\) (ft) (1)`, r`A1 for \(k = 10\) and \(k = -2\) (1)`, r`B1 for distance \(5 < 6\), so inside (1)`],
      r`(a) \((x - 4)^2 + (y + 3)^2 = 11 + 16 + 9 = 36\). Centre \((4, -3)\), radius 6.
(b) A vertical tangent is 6 away from the centre: \(k = 4 + 6 = 10\) or \(k = 4 - 6 = -2\).
(c) The distance from \((0, 0)\) to the centre is \(\sqrt{16 + 9} = 5\), which is less than 6, so the origin is inside.`],
    ['P1.6', 3, r`The points \(A(-1, 2)\) and \(B(7, 8)\) are the ends of a diameter of the circle \(C\).
(a) Find an equation of \(C\). [3]
(b) Show that the point \(D(6, 9)\) lies on \(C\). [1]
(c) Find an equation of the tangent to \(C\) at \(D\), giving your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers. [4]`,
      [r`B1 for centre \((3, 5)\) (1)`, r`M1 for \(r^2 = 4^2 + 3^2\) (1)`, r`A1 for \((x - 3)^2 + (y - 5)^2 = 25\) (1)`, r`B1 for \(3^2 + 4^2 = 25\) with a conclusion (1)`, r`M1 for gradient of the radius \(\frac{9 - 5}{6 - 3} = \frac{4}{3}\) (1)`, r`M1 for perpendicular gradient \(-\frac{3}{4}\) (ft) (1)`, r`M1 for a line through \((6, 9)\) with their gradient (1)`, r`A1 for \(3x + 4y - 54 = 0\), or any integer multiple (1)`],
      r`(a) The centre is the midpoint \((3, 5)\). \(r^2 = (7 - 3)^2 + (8 - 5)^2 = 25\). \((x - 3)^2 + (y - 5)^2 = 25\).
(b) \((6 - 3)^2 + (9 - 5)^2 = 9 + 16 = 25\), so \(D\) is on \(C\).
(c) The radius to \(D\) has gradient \(\frac{4}{3}\), so the tangent has gradient \(-\frac{3}{4}\). \(y - 9 = -\frac{3}{4}(x - 6)\), so \(3x + 4y - 54 = 0\).`],
    ['P1.7', 2, r`\(f(x) = 2x^3 - 3x^2 - 11x + 6\)
(a) Use the factor theorem to show that \((x - 3)\) is a factor of \(f(x)\). [2]
(b) Factorise \(f(x)\) completely. [4]
(c) Hence write down all the solutions of \(f(x) = 0\). [1]`,
      [r`M1 for finding \(f(3)\) (1)`, r`A1 for \(54 - 27 - 33 + 6 = 0\) and a conclusion (1)`, r`M1 for dividing by \((x - 3)\) (1)`, r`A1 for \(2x^2 + 3x - 2\) (1)`, r`M1 for factorising their quadratic (1)`, r`A1 for \((x - 3)(2x - 1)(x + 2)\) (1)`, r`B1 for \(x = 3, \frac{1}{2}, -2\) (ft) (1)`],
      r`(a) \(f(3) = 54 - 27 - 33 + 6 = 0\), so \((x - 3)\) is a factor.
(b) \(f(x) = (x - 3)(2x^2 + 3x - 2) = (x - 3)(2x - 1)(x + 2)\).
(c) \(x = 3\), \(x = \frac{1}{2}\) or \(x = -2\).`],
    ['P1.7', 3, r`(a) Prove that the difference between the squares of any two consecutive odd numbers is a multiple of 8. [3]
(b) A student claims that \(n^2 + n + 11\) is a prime number for every positive integer \(n\). Show that the student is wrong. [2]`,
      [r`M1 for \(2n + 1\) and \(2n - 1\), or two other consecutive odd numbers in algebra (1)`, r`M1 for squaring and subtracting (1)`, r`A1 for \(8n\) with the conclusion that it is a multiple of 8 (1)`, r`M1 for testing a value such as \(n = 10\) (1)`, r`A1 for \(121 = 11 \times 11\), not prime, so the claim is false (1)`],
      r`(a) Let the numbers be \(2n - 1\) and \(2n + 1\). \((2n + 1)^2 - (2n - 1)^2 = (4n^2 + 4n + 1) - (4n^2 - 4n + 1) = 8n\). This is a multiple of 8 because \(n\) is an integer.
(b) When \(n = 10\), \(n^2 + n + 11 = 121 = 11 \times 11\). This is not prime, so the claim is false.`],
    ['P1.8', 2, r`(a) Find the first 4 terms, in ascending powers of \(x\), of the binomial expansion of \(\left(2 - \frac{x}{4}\right)^8\), giving each term in its simplest form. [4]
(b) Use your expansion with a suitable value of \(x\) to find an approximation for \(1.975^8\), giving your answer to 2 decimal places. [3]`,
      [r`B1 for 256 (1)`, r`M1 for a correct binomial coefficient with the matching powers in any later term (1)`, r`A1 for \(-256x\) (1)`, r`A1 for \(+ 112x^2 - 28x^3\) (1)`, r`B1 for \(x = 0.1\) (1)`, r`M1 for substituting their \(x\) into their expansion (1)`, r`A1 for 231.49 (1)`],
      r`(a) \(2^8 + 8(2^7)\left(-\frac{x}{4}\right) + 28(2^6)\left(-\frac{x}{4}\right)^2 + 56(2^5)\left(-\frac{x}{4}\right)^3 = 256 - 256x + 112x^2 - 28x^3\).
(b) \(2 - \frac{x}{4} = 1.975\) gives \(x = 0.1\). \(256 - 25.6 + 1.12 - 0.028 = 231.492\), so 231.49.`],
    ['P1.8', 3, r`In the binomial expansion of \((1 + kx)^6\), where \(k\) is a positive constant, the coefficient of \(x^2\) is 60.
(a) Find the value of \(k\). [3]
(b) Using this value of \(k\), find the coefficient of \(x^3\) in the expansion of \((3 - x)(1 + kx)^6\). [3]`,
      [r`M1 for \(15k^2\) (1)`, r`M1 for \(15k^2 = 60\) (1)`, r`A1 for \(k = 2\) only (1)`, r`B1 for the \(x^3\) term \(160x^3\) (1)`, r`M1 for \(3 \times 160 - 60\) (ft) (1)`, r`A1 for 420 (1)`],
      r`(a) \(\binom{6}{2}k^2 = 15k^2 = 60\), so \(k^2 = 4\) and \(k = 2\) as \(k\) is positive.
(b) The \(x^3\) term of \((1 + 2x)^6\) is \(20 \times 8x^3 = 160x^3\) and the \(x^2\) term is \(60x^2\). The coefficient is \(3 \times 160 - 1 \times 60 = 420\).`],
    ['P1.9', 2, r`In triangle \(ABC\), \(AB = 7\) cm, \(AC = 9\) cm and angle \(BAC = 52^\circ\).
(a) Find the length of \(BC\), giving your answer to 3 significant figures. [3]
(b) Find the area of triangle \(ABC\), giving your answer to 3 significant figures. [2]`,
      [r`M1 for \(BC^2 = 7^2 + 9^2 - 2(7)(9)\cos 52^\circ\) (1)`, r`A1 for \(BC^2 = 52.4\ldots\) (1)`, r`A1 for 7.24 cm (1)`, r`M1 for \(\frac{1}{2}(7)(9)\sin 52^\circ\) (1)`, r`A1 for 24.8 cm² (1)`],
      r`(a) \(BC^2 = 49 + 81 - 126\cos 52^\circ = 52.43\), so \(BC = 7.24\) cm.
(b) Area \(= \frac{1}{2}(7)(9)\sin 52^\circ = 24.8\) cm².`],
    ['P1.9', 4, r`In triangle \(PQR\), \(PQ = 12\) cm, \(QR = 8\) cm and angle \(QPR = 35^\circ\).
(a) Find the two possible sizes of angle \(PRQ\), giving your answers to 1 decimal place. [4]
(b) Given that angle \(PRQ\) is obtuse, find the area of triangle \(PQR\), giving your answer to 3 significant figures. [3]`,
      [r`M1 for \(\frac{\sin PRQ}{12} = \frac{\sin 35^\circ}{8}\) (1)`, r`A1 for \(\sin PRQ = 0.860\ldots\) (1)`, r`A1 for \(59.4^\circ\) (1)`, r`A1 for \(120.6^\circ\) (1)`, r`M1 for angle \(PQR = 180^\circ - 35^\circ - 120.6^\circ\) (1)`, r`M1 for \(\frac{1}{2}(12)(8)\sin 24.4^\circ\) (ft) (1)`, r`A1 for 19.8 cm² (1)`],
      r`(a) \(\sin PRQ = \frac{12\sin 35^\circ}{8} = 0.8604\). So angle \(PRQ = 59.4^\circ\) or \(180^\circ - 59.4^\circ = 120.6^\circ\).
(b) Angle \(PQR = 180^\circ - 35^\circ - 120.6^\circ = 24.4^\circ\). Area \(= \frac{1}{2}(12)(8)\sin 24.4^\circ = 19.8\) cm².`],
    ['P1.10', 3, r`(a) Show that the equation \(5\sin\theta = 1 + 2\cos^2\theta\) can be written as \(2\sin^2\theta + 5\sin\theta - 3 = 0\). [2]
(b) Hence solve, for \(0 \leq \theta < 360^\circ\), the equation \(5\sin\theta = 1 + 2\cos^2\theta\). [4]`,
      [r`M1 for using \(\cos^2\theta = 1 - \sin^2\theta\) (1)`, r`A1 for reaching the given equation with no errors (1)`, r`M1 for \((2\sin\theta - 1)(\sin\theta + 3) = 0\) (1)`, r`A1 for \(\sin\theta = \frac{1}{2}\), rejecting \(-3\) (1)`, r`A1 for \(30^\circ\) (1)`, r`A1 for \(150^\circ\) and no others (1)`],
      r`(a) \(5\sin\theta = 1 + 2(1 - \sin^2\theta) = 3 - 2\sin^2\theta\), so \(2\sin^2\theta + 5\sin\theta - 3 = 0\).
(b) \((2\sin\theta - 1)(\sin\theta + 3) = 0\). \(\sin\theta = -3\) is impossible, so \(\sin\theta = \frac{1}{2}\) and \(\theta = 30^\circ\) or \(150^\circ\).`],
    ['P1.10', 3, r`(a) Solve, for \(0 \leq x < 180^\circ\), the equation \(\sin(2x + 30^\circ) = 0.4\), giving your answers to 1 decimal place. [4]
(b) Prove that \(\tan\theta + \frac{1}{\tan\theta} \equiv \frac{1}{\sin\theta\cos\theta}\). [3]`,
      [r`B1 for \(23.6^\circ\) (1)`, r`M1 for \(2x + 30^\circ = 156.4^\circ\) or \(383.6^\circ\) (1)`, r`A1 for \(63.2^\circ\) (1)`, r`A1 for \(176.8^\circ\) and no others (1)`, r`M1 for using \(\tan\theta = \frac{\sin\theta}{\cos\theta}\) (1)`, r`M1 for a common denominator \(\sin\theta\cos\theta\) (1)`, r`A1 for using \(\sin^2\theta + \cos^2\theta = 1\) to finish (1)`],
      r`(a) \(\sin^{-1}0.4 = 23.58^\circ\). \(2x + 30^\circ\) lies between \(30^\circ\) and \(390^\circ\), so it is \(156.42^\circ\) or \(383.58^\circ\). \(x = 63.2^\circ\) or \(x = 176.8^\circ\).
(b) \(\frac{\sin\theta}{\cos\theta} + \frac{\cos\theta}{\sin\theta} = \frac{\sin^2\theta + \cos^2\theta}{\sin\theta\cos\theta} = \frac{1}{\sin\theta\cos\theta}\).`],
    ['P1.11', 2, r`Given that \(\mathbf{a} = 3\mathbf{i} - 4\mathbf{j}\) and \(\mathbf{b} = -\mathbf{i} + 2\mathbf{j}\),
(a) find \(|\mathbf{a}|\) [1]
(b) write down a unit vector in the direction of \(\mathbf{a}\) [1]
(c) find the angle that \(\mathbf{a}\) makes with \(\mathbf{i}\), giving your answer to 1 decimal place [2]
(d) find the value of the constant \(k\) for which \(\mathbf{a} + k\mathbf{b}\) is parallel to \(\mathbf{i}\). [2]`,
      [r`B1 for 5 (1)`, r`B1 for \(\frac{1}{5}(3\mathbf{i} - 4\mathbf{j})\) (1)`, r`M1 for \(\tan^{-1}\frac{4}{3}\) (1)`, r`A1 for \(53.1^\circ\) (below \(\mathbf{i}\)) (1)`, r`M1 for \(-4 + 2k = 0\) (1)`, r`A1 for \(k = 2\) (1)`],
      r`(a) \(\sqrt{9 + 16} = 5\).
(b) \(\frac{3}{5}\mathbf{i} - \frac{4}{5}\mathbf{j}\).
(c) \(\tan^{-1}\frac{4}{3} = 53.1^\circ\), below the direction of \(\mathbf{i}\).
(d) \(\mathbf{a} + k\mathbf{b} = (3 - k)\mathbf{i} + (-4 + 2k)\mathbf{j}\). The \(\mathbf{j}\) part must be 0, so \(k = 2\).`],
    ['P1.11', 4, r`In triangle \(OAB\), \(\overrightarrow{OA} = \mathbf{a}\) and \(\overrightarrow{OB} = \mathbf{b}\). The point \(P\) lies on \(AB\) such that \(AP : PB = 2 : 1\). The point \(M\) is the midpoint of \(OA\). The lines \(OP\) and \(BM\) intersect at the point \(X\).
(a) Find \(\overrightarrow{OP}\) in terms of \(\mathbf{a}\) and \(\mathbf{b}\). [2]
(b) Show that \(\overrightarrow{OX} = \frac{1}{4}\mathbf{a} + \frac{1}{2}\mathbf{b}\). [4]
(c) Hence write down the ratio \(OX : XP\). [1]`,
      [r`M1 for \(\mathbf{a} + \frac{2}{3}(\mathbf{b} - \mathbf{a})\) (1)`, r`A1 for \(\frac{1}{3}\mathbf{a} + \frac{2}{3}\mathbf{b}\) (1)`, r`M1 for \(\overrightarrow{OX} = \lambda\left(\frac{1}{3}\mathbf{a} + \frac{2}{3}\mathbf{b}\right)\) (1)`, r`M1 for \(\overrightarrow{OX} = \mathbf{b} + t\left(\frac{1}{2}\mathbf{a} - \mathbf{b}\right)\) (1)`, r`M1 for comparing coefficients and solving (1)`, r`A1 for \(\lambda = \frac{3}{4}\) leading to the given answer (1)`, r`B1 for 3 : 1 (1)`],
      r`(a) \(\overrightarrow{OP} = \mathbf{a} + \frac{2}{3}(\mathbf{b} - \mathbf{a}) = \frac{1}{3}\mathbf{a} + \frac{2}{3}\mathbf{b}\).
(b) \(X\) is on \(OP\), so \(\overrightarrow{OX} = \frac{\lambda}{3}\mathbf{a} + \frac{2\lambda}{3}\mathbf{b}\). \(X\) is on \(BM\), so \(\overrightarrow{OX} = \mathbf{b} + t\left(\frac{1}{2}\mathbf{a} - \mathbf{b}\right) = \frac{t}{2}\mathbf{a} + (1 - t)\mathbf{b}\). Comparing: \(\frac{\lambda}{3} = \frac{t}{2}\) and \(\frac{2\lambda}{3} = 1 - t\). So \(t = \frac{2\lambda}{3}\), \(\frac{4\lambda}{3} = 1\) and \(\lambda = \frac{3}{4}\). This gives \(\overrightarrow{OX} = \frac{1}{4}\mathbf{a} + \frac{1}{2}\mathbf{b}\).
(c) \(OX = \frac{3}{4}OP\), so \(OX : XP = 3 : 1\).`],
    ['P1.12', 2, r`The curve \(C\) has equation \(y = 2x^3 - 9x^2 + 12x - 4\).
(a) Find \(\frac{dy}{dx}\). [2]
(b) Find the coordinates of the stationary points of \(C\). [4]
(c) Use \(\frac{d^2y}{dx^2}\) to determine the nature of each stationary point. [2]`,
      [r`M1 for reducing a power by 1 (1)`, r`A1 for \(6x^2 - 18x + 12\) (1)`, r`M1 for setting \(\frac{dy}{dx} = 0\) (1)`, r`A1 for \(x = 1\) and \(x = 2\) (1)`, r`M1 for substituting into \(y\) (1)`, r`A1 for \((1, 1)\) and \((2, 0)\) (1)`, r`M1 for \(12x - 18\) used with their \(x\) values (1)`, r`A1 for \(-6 < 0\): maximum at \((1, 1)\), and \(6 > 0\): minimum at \((2, 0)\) (1)`],
      r`(a) \(\frac{dy}{dx} = 6x^2 - 18x + 12\).
(b) \(6(x - 1)(x - 2) = 0\), so \(x = 1\) or \(x = 2\). When \(x = 1\), \(y = 1\). When \(x = 2\), \(y = 0\). The points are \((1, 1)\) and \((2, 0)\).
(c) \(\frac{d^2y}{dx^2} = 12x - 18\). At \(x = 1\) it is \(-6\), so \((1, 1)\) is a maximum. At \(x = 2\) it is \(6\), so \((2, 0)\) is a minimum.`],
    ['P1.12', 4, r`An open storage tank is made from thin metal sheet. The tank has a square horizontal base of side \(x\) metres and vertical sides. The volume of the tank is 4000 m³.
(a) Show that the area of metal, \(A\) m², is given by \(A = x^2 + \frac{16000}{x}\). [3]
(b) Use calculus to find the value of \(x\) for which \(A\) is a minimum. [3]
(c) Prove that this value of \(x\) gives a minimum. [2]
(d) Find the minimum area of metal needed. [1]`,
      [r`B1 for height \(h = \frac{4000}{x^2}\) (1)`, r`M1 for \(A = x^2 + 4xh\) (1)`, r`A1 for substituting to reach the given result (1)`, r`M1 for \(\frac{dA}{dx} = 2x - \frac{16000}{x^2}\) (1)`, r`M1 for setting it equal to 0 to get \(x^3 = 8000\) (1)`, r`A1 for \(x = 20\) (1)`, r`M1 for \(\frac{d^2A}{dx^2} = 2 + \frac{32000}{x^3}\) (1)`, r`A1 for 6, which is positive, so a minimum (1)`, r`B1 for 1200 m² (1)`],
      r`(a) \(x^2h = 4000\), so \(h = \frac{4000}{x^2}\). The base and four sides give \(A = x^2 + 4xh = x^2 + \frac{16000}{x}\).
(b) \(\frac{dA}{dx} = 2x - \frac{16000}{x^2} = 0\), so \(x^3 = 8000\) and \(x = 20\).
(c) \(\frac{d^2A}{dx^2} = 2 + \frac{32000}{x^3}\). At \(x = 20\) this is \(6 > 0\), so it is a minimum.
(d) \(A = 400 + 800 = 1200\) m².`],
    ['P1.13', 2, r`(a) Find \(\int \left(6x^2 - \frac{4}{x^2} + 3\sqrt{x}\right) dx\), giving each term in its simplest form. [4]
(b) The curve \(y = f(x)\) passes through the point \((2, 5)\). Given that \(f'(x) = 3x^2 - 4x + 1\), find \(f(x)\). [4]`,
      [r`M1 for increasing a power by 1 (1)`, r`A1 for \(2x^3\) (1)`, r`A1 for \(+ \frac{4}{x}\) (1)`, r`A1 for \(+ 2x^{\frac{3}{2}} + c\) (1)`, r`M1 for integrating \(f'(x)\) (1)`, r`A1 for \(x^3 - 2x^2 + x + c\) (1)`, r`M1 for substituting \(x = 2\), \(y = 5\) (1)`, r`A1 for \(f(x) = x^3 - 2x^2 + x + 3\) (1)`],
      r`(a) \(2x^3 + \frac{4}{x} + 2x^{\frac{3}{2}} + c\).
(b) \(f(x) = x^3 - 2x^2 + x + c\). At \((2, 5)\): \(8 - 8 + 2 + c = 5\), so \(c = 3\). \(f(x) = x^3 - 2x^2 + x + 3\).`],
    ['P1.13', 3, r`The curve \(C\) has equation \(y = x^2 - 4x + 5\) and the line \(l\) has equation \(y = x + 1\).
(a) Find the coordinates of the points where \(C\) and \(l\) intersect. [4]
(b) Use integration to find the exact area of the finite region bounded by \(C\) and \(l\). [5]`,
      [r`M1 for \(x^2 - 4x + 5 = x + 1\) (1)`, r`M1 for solving \(x^2 - 5x + 4 = 0\) (1)`, r`A1 for \(x = 1\) and \(x = 4\) (1)`, r`A1 for \((1, 2)\) and \((4, 5)\) (1)`, r`M1 for line minus curve, \(-x^2 + 5x - 4\) (1)`, r`M1 for integrating (1)`, r`A1 for \(-\frac{x^3}{3} + \frac{5x^2}{2} - 4x\) (1)`, r`M1 for using their limits 1 and 4 (1)`, r`A1 for \(\frac{9}{2}\) (1)`],
      r`(a) \(x^2 - 5x + 4 = 0\), so \((x - 1)(x - 4) = 0\). The points are \((1, 2)\) and \((4, 5)\).
(b) Area \(= \int_1^4 (-x^2 + 5x - 4)\,dx = \left[-\frac{x^3}{3} + \frac{5x^2}{2} - 4x\right]_1^4 = \frac{8}{3} - \left(-\frac{11}{6}\right) = \frac{9}{2}\).`, null, { title: 'Curve C and line l', x_label: 'x', y_label: 'y', x: [-1, 6], y: [0, 9], numbers: true, lines: [{ label: 'C', fn: 'x^2-4*x+5' }, { label: 'l', fn: 'x+1' }], points: [] }],
    ['P1.14', 2, r`(a) Solve \(5^{2x - 1} = 40\), giving your answer to 3 significant figures. [3]
(b) Solve \(2\log_3 x - \log_3(x - 2) = 2\). [4]`,
      [r`M1 for taking logs of both sides (1)`, r`M1 for \(2x - 1 = \frac{\log 40}{\log 5}\) (1)`, r`A1 for 1.65 (1)`, r`M1 for \(2\log_3 x = \log_3 x^2\) (1)`, r`M1 for \(\frac{x^2}{x - 2} = 3^2\) (1)`, r`A1 for \(x^2 - 9x + 18 = 0\) (1)`, r`A1 for \(x = 3\) and \(x = 6\) (1)`],
      r`(a) \(2x - 1 = \frac{\log 40}{\log 5} = 2.292\), so \(x = 1.65\).
(b) \(\log_3\frac{x^2}{x - 2} = 2\), so \(x^2 = 9(x - 2)\). \(x^2 - 9x + 18 = 0\) gives \(x = 3\) or \(x = 6\). Both are greater than 2, so both are valid.`],
    ['P1.14', 4, r`A cup of soup is left to cool in a kitchen. Its temperature, \(T\,^\circ\)C, at time \(t\) minutes is modelled by \(T = 20 + Ae^{-kt}\), where \(A\) and \(k\) are positive constants. The initial temperature of the soup is 85 °C.
(a) Find the value of \(A\). [1]
After 10 minutes the temperature is 60 °C.
(b) Show that \(k = \frac{1}{10}\ln\frac{13}{8}\). [3]
(c) Find the time taken for the soup to cool to 40 °C, giving your answer to the nearest minute. [3]
(d) Explain what the number 20 represents in this model. [1]`,
      [r`B1 for \(A = 65\) (1)`, r`M1 for \(60 = 20 + 65e^{-10k}\) (1)`, r`M1 for \(e^{-10k} = \frac{40}{65}\) and taking logs (1)`, r`A1 for reaching the given value of \(k\) (1)`, r`M1 for \(20 = 65e^{-kt}\) (1)`, r`M1 for \(t = \frac{\ln 3.25}{k}\) (1)`, r`A1 for 24 minutes (1)`, r`B1 for the temperature of the kitchen, or the value the soup's temperature approaches in the long run (1)`],
      r`(a) \(85 = 20 + A\), so \(A = 65\).
(b) \(40 = 65e^{-10k}\), so \(e^{10k} = \frac{65}{40} = \frac{13}{8}\) and \(k = \frac{1}{10}\ln\frac{13}{8}\).
(c) \(20 = 65e^{-kt}\), so \(e^{kt} = 3.25\) and \(t = \frac{\ln 3.25}{0.04855} = 24.3\). About 24 minutes.
(d) It is the temperature of the kitchen: the soup cools towards 20 °C.`],
    ['P2.1', 3, r`(a) Express \(\frac{5x + 7}{(x + 1)(x + 3)}\) in partial fractions. [3]
(b) Given that \(\frac{3x^2 - 2x + 2}{x(x - 1)^2} \equiv \frac{A}{x} + \frac{B}{x - 1} + \frac{C}{(x - 1)^2}\), find the values of the constants \(A\), \(B\) and \(C\). [4]`,
      [r`M1 for \(5x + 7 \equiv A(x + 3) + B(x + 1)\) (1)`, r`A1 for one correct constant (1)`, r`A1 for \(\frac{1}{x + 1} + \frac{4}{x + 3}\) (1)`, r`M1 for \(3x^2 - 2x + 2 \equiv A(x - 1)^2 + Bx(x - 1) + Cx\) (1)`, r`A1 for \(A = 2\) (1)`, r`A1 for \(C = 3\) (1)`, r`A1 for \(B = 1\) (1)`],
      r`(a) \(5x + 7 \equiv A(x + 3) + B(x + 1)\). \(x = -1\): \(2 = 2A\), so \(A = 1\). \(x = -3\): \(-8 = -2B\), so \(B = 4\). The answer is \(\frac{1}{x + 1} + \frac{4}{x + 3}\).
(b) \(x = 0\): \(A = 2\). \(x = 1\): \(C = 3\). Comparing \(x^2\): \(A + B = 3\), so \(B = 1\).`],
    ['P2.1', 4, r`(a) Prove by contradiction that there are no integers \(a\) and \(b\) such that \(15a + 35b = 4\). [3]
(b) Prove by contradiction that \(\sqrt{5}\) is irrational. You may use the fact that if \(n^2\) is a multiple of 5 then \(n\) is a multiple of 5. [5]`,
      [r`B1 for assuming that such integers exist (1)`, r`M1 for \(5(3a + 7b) = 4\), so \(3a + 7b = \frac{4}{5}\) (1)`, r`A1 for: \(3a + 7b\) is an integer but \(\frac{4}{5}\) is not, a contradiction, with a conclusion (1)`, r`B1 for assuming \(\sqrt{5} = \frac{p}{q}\) with \(p\) and \(q\) integers with no common factor (1)`, r`M1 for \(p^2 = 5q^2\), so \(p\) is a multiple of 5 (1)`, r`M1 for writing \(p = 5m\) and getting \(q^2 = 5m^2\) (1)`, r`A1 for \(q\) is a multiple of 5 (1)`, r`A1 for: 5 is a common factor of \(p\) and \(q\), a contradiction, so \(\sqrt{5}\) is irrational (1)`],
      r`(a) Assume there are integers \(a\) and \(b\) with \(15a + 35b = 4\). Then \(5(3a + 7b) = 4\), so \(3a + 7b = \frac{4}{5}\). But \(3a + 7b\) is an integer. This is a contradiction, so no such integers exist.
(b) Assume \(\sqrt{5} = \frac{p}{q}\), where \(p\) and \(q\) are integers with no common factor. Then \(p^2 = 5q^2\), so \(p^2\) and therefore \(p\) is a multiple of 5. Let \(p = 5m\). Then \(25m^2 = 5q^2\), so \(q^2 = 5m^2\) and \(q\) is also a multiple of 5. So 5 is a common factor of \(p\) and \(q\), a contradiction. Therefore \(\sqrt{5}\) is irrational.`],
    ['P2.2', 3, r`The functions \(f\) and \(g\) are defined by
\(f(x) = \frac{2x + 1}{x - 3}\), \(x > 3\)
\(g(x) = x^2 + 4\), \(x \in \mathbb{R}\)
(a) Find \(f^{-1}(x)\) and state its domain. [4]
(b) Find the value of \(fg(1)\). [2]
(c) State the range of \(g\). [1]`,
      [r`M1 for \(y(x - 3) = 2x + 1\) (1)`, r`M1 for collecting the terms in \(x\) and factorising (1)`, r`A1 for \(f^{-1}(x) = \frac{3x + 1}{x - 2}\) (1)`, r`B1 for \(x > 2\) (1)`, r`M1 for \(g(1) = 5\) put into \(f\) (1)`, r`A1 for \(\frac{11}{2}\) (1)`, r`B1 for \(g(x) \geq 4\) (1)`],
      r`(a) \(y(x - 3) = 2x + 1\), so \(x(y - 2) = 3y + 1\) and \(x = \frac{3y + 1}{y - 2}\). \(f^{-1}(x) = \frac{3x + 1}{x - 2}\). The range of \(f\) is \(f(x) > 2\), so the domain is \(x > 2\).
(b) \(g(1) = 5\) and \(f(5) = \frac{11}{2}\).
(c) \(g(x) \geq 4\).`],
    ['P2.2', 3, r`(a) Sketch the graph of \(y = |2x - 5|\), showing the coordinates of the points where the graph meets the axes. [2]
(b) Solve \(|2x - 5| = x + 1\). [3]
(c) Hence find the set of values of \(x\) for which \(|2x - 5| < x + 1\). [1]`,
      [r`B1 for a V shape with its vertex on the positive x-axis (1)`, r`B1 for \(\left(\frac{5}{2}, 0\right)\) and \((0, 5)\) (1)`, r`B1 for \(x = 6\) (1)`, r`M1 for \(-(2x - 5) = x + 1\) (1)`, r`A1 for \(x = \frac{4}{3}\) (1)`, r`B1 for \(\frac{4}{3} < x < 6\) (ft) (1)`],
      r`(a) A V shape touching the x-axis at \(\left(\frac{5}{2}, 0\right)\) and meeting the y-axis at \((0, 5)\).
(b) \(2x - 5 = x + 1\) gives \(x = 6\). \(-2x + 5 = x + 1\) gives \(x = \frac{4}{3}\).
(c) The V is below the line between these values: \(\frac{4}{3} < x < 6\).`, sketch('y = |2x - 5|', [-1, 7], [0, 9], 'abs(2*x-5)', [{ x: 2.5, y: 0, label: '(2.5, 0)' }, { x: 0, y: 5, label: '(0, 5)' }])],
    ['P2.3', 2, r`The 3rd term of an arithmetic series is 11 and the 8th term is 31.
(a) Find the first term and the common difference. [3]
(b) Find the smallest number of terms for which the sum of the series is greater than 1000. [4]`,
      [r`M1 for \(a + 2d = 11\) and \(a + 7d = 31\) (1)`, r`A1 for \(d = 4\) (1)`, r`A1 for \(a = 3\) (1)`, r`M1 for \(\frac{n}{2}(6 + 4(n - 1))\) (ft) (1)`, r`A1 for \(2n^2 + n > 1000\) (1)`, r`M1 for solving, or testing \(n = 22\) and \(n = 23\) (1)`, r`A1 for 23 (1)`],
      r`(a) \(5d = 20\), so \(d = 4\) and \(a = 11 - 8 = 3\).
(b) \(S_n = \frac{n}{2}(6 + 4(n - 1)) = 2n^2 + n\). \(S_{22} = 990\) and \(S_{23} = 1081\), so 23 terms are needed.`],
    ['P2.3', 4, r`The second term of a geometric series is 18 and the sum to infinity of the series is 96. The common ratio is \(r\).
(a) Show that \(16r^2 - 16r + 3 = 0\). [3]
(b) Find the two possible values of \(r\). [1]
Given that \(r > \frac{1}{2}\),
(c) find the smallest value of \(n\) for which the sum of the first \(n\) terms is greater than 95. [4]`,
      [r`B1 for \(ar = 18\) and \(\frac{a}{1 - r} = 96\) (1)`, r`M1 for eliminating \(a\): \(96r(1 - r) = 18\) (1)`, r`A1 for reaching the given equation (1)`, r`B1 for \(r = \frac{1}{4}\) and \(r = \frac{3}{4}\) (1)`, r`M1 for \(96\left(1 - 0.75^n\right) > 95\) (1)`, r`A1 for \(0.75^n < \frac{1}{96}\) (1)`, r`M1 for using logs (1)`, r`A1 for \(n = 16\) (1)`],
      r`(a) \(a = 96(1 - r)\) and \(ar = 18\), so \(96r(1 - r) = 18\). Dividing by 6 and rearranging: \(16r^2 - 16r + 3 = 0\).
(b) \((4r - 1)(4r - 3) = 0\), so \(r = \frac{1}{4}\) or \(r = \frac{3}{4}\).
(c) \(96(1 - 0.75^n) > 95\), so \(0.75^n < \frac{1}{96}\). \(n > \frac{\log 96}{\log\frac{4}{3}} = 15.87\), so \(n = 16\).`],
    ['P2.4', 2, r`(a) Find the binomial expansion of \((1 + 4x)^{\frac{1}{2}}\) in ascending powers of \(x\), up to and including the term in \(x^3\). Simplify each term. [4]
(b) State the set of values of \(x\) for which the expansion is valid. [1]
(c) Use your expansion with \(x = 0.01\) to find an approximation for \(\sqrt{1.04}\), giving your answer to 6 decimal places. [2]`,
      [r`B1 for \(1 + 2x\) (1)`, r`M1 for \(\frac{\frac{1}{2}\left(-\frac{1}{2}\right)}{2}(4x)^2\) or the matching \(x^3\) term (1)`, r`A1 for \(-2x^2\) (1)`, r`A1 for \(+ 4x^3\) (1)`, r`B1 for \(|x| < \frac{1}{4}\) (1)`, r`M1 for substituting \(x = 0.01\) (1)`, r`A1 for 1.019804 (1)`],
      r`(a) \(1 + \frac{1}{2}(4x) + \frac{\frac{1}{2}(-\frac{1}{2})}{2}(4x)^2 + \frac{\frac{1}{2}(-\frac{1}{2})(-\frac{3}{2})}{6}(4x)^3 = 1 + 2x - 2x^2 + 4x^3\).
(b) \(|4x| < 1\), so \(|x| < \frac{1}{4}\).
(c) \(1 + 0.02 - 0.0002 + 0.000004 = 1.019804\).`],
    ['P2.4', 4, r`(a) Show that the binomial expansion of \((4 + 3x)^{-\frac{1}{2}}\), in ascending powers of \(x\) up to and including the term in \(x^2\), is \(\frac{1}{2} - \frac{3}{16}x + \frac{27}{256}x^2\). [4]
(b) State the set of values of \(x\) for which the expansion is valid. [1]
(c) Find the coefficient of \(x^2\) in the expansion of \(\frac{8 - x}{\sqrt{4 + 3x}}\). [3]`,
      [r`B1 for taking out the factor \(4^{-\frac{1}{2}} = \frac{1}{2}\) (1)`, r`M1 for expanding \(\left(1 + \frac{3x}{4}\right)^{-\frac{1}{2}}\) (1)`, r`A1 for \(1 - \frac{3}{8}x + \frac{27}{128}x^2\) (1)`, r`A1 for multiplying by \(\frac{1}{2}\) to reach the given answer (1)`, r`B1 for \(|x| < \frac{4}{3}\) (1)`, r`M1 for \(8 \times \frac{27}{256}\) or \(-1 \times -\frac{3}{16}\) (1)`, r`M1 for adding both products (1)`, r`A1 for \(\frac{33}{32}\) (1)`],
      r`(a) \((4 + 3x)^{-\frac{1}{2}} = \frac{1}{2}\left(1 + \frac{3x}{4}\right)^{-\frac{1}{2}} = \frac{1}{2}\left(1 - \frac{3}{8}x + \frac{3}{8} \times \frac{9}{16}x^2\right) = \frac{1}{2} - \frac{3}{16}x + \frac{27}{256}x^2\).
(b) \(\left|\frac{3x}{4}\right| < 1\), so \(|x| < \frac{4}{3}\).
(c) \(8 \times \frac{27}{256} + (-1)\left(-\frac{3}{16}\right) = \frac{27}{32} + \frac{6}{32} = \frac{33}{32}\).`],
    ['P2.5', 2, r`The sector \(OAB\) of a circle with centre \(O\) has radius \(9\) cm and angle \(AOB = 0.8\) radians.
(a) Find the perimeter of the sector. [2]
(b) Find the area of the sector. [2]
(c) Find the area of the segment bounded by the chord \(AB\) and the arc \(AB\), giving your answer to 3 significant figures. [2]`,
      [r`M1 for arc length \(9 \times 0.8 = 7.2\) (1)`, r`A1 for 25.2 cm (1)`, r`M1 for \(\frac{1}{2}(9)^2(0.8)\) (1)`, r`A1 for 32.4 cm² (1)`, r`M1 for subtracting \(\frac{1}{2}(9)^2\sin 0.8\) (1)`, r`A1 for 3.35 cm² (1)`],
      r`(a) The arc is \(9 \times 0.8 = 7.2\). Perimeter \(= 7.2 + 9 + 9 = 25.2\) cm.
(b) \(\frac{1}{2}(9)^2(0.8) = 32.4\) cm².
(c) Triangle area \(= \frac{1}{2}(9)^2\sin 0.8 = 29.05\). Segment \(= 32.4 - 29.05 = 3.35\) cm².`],
    ['P2.5', 3, r`(a) Show that, when \(\theta\) is small and measured in radians, \(\frac{1 - \cos 4\theta}{2\theta\sin 3\theta} \approx \frac{4}{3}\). [3]
(b) Solve, for \(0 \leq x < 2\pi\), the equation \(2\cos\left(x - \frac{\pi}{6}\right) = 1\), giving your answers in terms of \(\pi\). [3]`,
      [r`M1 for \(\cos 4\theta \approx 1 - \frac{(4\theta)^2}{2}\) (1)`, r`M1 for \(\sin 3\theta \approx 3\theta\) (1)`, r`A1 for \(\frac{8\theta^2}{6\theta^2} = \frac{4}{3}\) (1)`, r`M1 for \(x - \frac{\pi}{6} = \frac{\pi}{3}\) (1)`, r`A1 for \(x = \frac{\pi}{2}\) (1)`, r`A1 for \(x = \frac{11\pi}{6}\) and no others (1)`],
      r`(a) \(1 - \cos 4\theta \approx \frac{16\theta^2}{2} = 8\theta^2\) and \(2\theta\sin 3\theta \approx 6\theta^2\). So the fraction is about \(\frac{8\theta^2}{6\theta^2} = \frac{4}{3}\).
(b) \(\cos\left(x - \frac{\pi}{6}\right) = \frac{1}{2}\), so \(x - \frac{\pi}{6} = \frac{\pi}{3}\) or \(\frac{5\pi}{3}\). \(x = \frac{\pi}{2}\) or \(x = \frac{11\pi}{6}\).`],
    ['P2.6', 2, r`(a) State the range of the function \(f(x) = \arccos x\), \(-1 \leq x \leq 1\). [1]
(b) Find the exact value of \(\arcsin\frac{1}{2} + \arctan(-\sqrt{3})\), giving your answer in radians. [2]
(c) Given that \(\operatorname{cosec}\theta = \frac{5}{3}\) and that \(\theta\) is obtuse, find the exact value of \(\cot\theta\). [3]`,
      [r`B1 for \(0 \leq f(x) \leq \pi\) (1)`, r`M1 for \(\frac{\pi}{6}\) or \(-\frac{\pi}{3}\) (1)`, r`A1 for \(-\frac{\pi}{6}\) (1)`, r`M1 for using \(1 + \cot^2\theta = \operatorname{cosec}^2\theta\), or a 3, 4, 5 triangle (1)`, r`A1 for \(\cot^2\theta = \frac{16}{9}\) (1)`, r`A1 for \(-\frac{4}{3}\), negative as \(\theta\) is obtuse (1)`],
      r`(a) \(0 \leq f(x) \leq \pi\).
(b) \(\frac{\pi}{6} - \frac{\pi}{3} = -\frac{\pi}{6}\).
(c) \(\cot^2\theta = \frac{25}{9} - 1 = \frac{16}{9}\). When \(\theta\) is obtuse \(\cot\theta\) is negative, so \(\cot\theta = -\frac{4}{3}\).`],
    ['P2.6', 4, r`(a) Prove that \((1 - \cos\theta)(1 + \sec\theta) \equiv \sin\theta\tan\theta\). [3]
(b) Solve, for \(0 \leq x \leq 2\pi\), the equation \(2\tan^2 x + \sec x = 1\), giving your answers to 3 significant figures where they are not exact. [5]`,
      [r`M1 for expanding to \(\sec\theta - \cos\theta\) (1)`, r`M1 for \(\frac{1 - \cos^2\theta}{\cos\theta}\) (1)`, r`A1 for \(\frac{\sin^2\theta}{\cos\theta} = \sin\theta\tan\theta\) (1)`, r`M1 for using \(\tan^2 x = \sec^2 x - 1\) (1)`, r`A1 for \(2\sec^2 x + \sec x - 3 = 0\) (1)`, r`M1 for solving to get \(\sec x = 1\) or \(\sec x = -\frac{3}{2}\) (1)`, r`A1 for \(x = 0\) and \(x = 2\pi\) (1)`, r`A1 for 2.30 and 3.98 (1)`],
      r`(a) \(1 + \sec\theta - \cos\theta - 1 = \sec\theta - \cos\theta = \frac{1 - \cos^2\theta}{\cos\theta} = \frac{\sin^2\theta}{\cos\theta} = \sin\theta\tan\theta\).
(b) \(2(\sec^2 x - 1) + \sec x = 1\), so \(2\sec^2 x + \sec x - 3 = 0\) and \((2\sec x + 3)(\sec x - 1) = 0\). \(\sec x = 1\) gives \(x = 0\) or \(2\pi\). \(\cos x = -\frac{2}{3}\) gives \(x = 2.30\) or \(3.98\).`],
    ['P2.7', 3, r`(a) Prove that \(\frac{\sin 2x}{1 + \cos 2x} \equiv \tan x\), where \(\cos x \neq 0\). [3]
(b) Solve, for \(0 \leq \theta < 360^\circ\), the equation \(\cos 2\theta + 3\sin\theta = 2\). [5]`,
      [r`M1 for \(\sin 2x = 2\sin x\cos x\) (1)`, r`M1 for \(1 + \cos 2x = 2\cos^2 x\) (1)`, r`A1 for cancelling to \(\tan x\) (1)`, r`M1 for \(\cos 2\theta = 1 - 2\sin^2\theta\) (1)`, r`A1 for \(2\sin^2\theta - 3\sin\theta + 1 = 0\) (1)`, r`M1 for \(\sin\theta = \frac{1}{2}\) or \(\sin\theta = 1\) (1)`, r`A1 for \(30^\circ\) and \(150^\circ\) (1)`, r`A1 for \(90^\circ\) and no others (1)`],
      r`(a) \(\frac{2\sin x\cos x}{1 + 2\cos^2 x - 1} = \frac{2\sin x\cos x}{2\cos^2 x} = \tan x\).
(b) \(1 - 2\sin^2\theta + 3\sin\theta = 2\), so \(2\sin^2\theta - 3\sin\theta + 1 = 0\) and \((2\sin\theta - 1)(\sin\theta - 1) = 0\). \(\theta = 30^\circ\), \(90^\circ\) or \(150^\circ\).`],
    ['P2.7', 4, r`(a) Express \(5\cos\theta + 12\sin\theta\) in the form \(R\cos(\theta - \alpha)\), where \(R > 0\) and \(0 < \alpha < 90^\circ\). Give the value of \(\alpha\) to 2 decimal places. [3]
(b) Write down the maximum value of \(5\cos\theta + 12\sin\theta\) and the smallest positive value of \(\theta\) at which it occurs. [2]
(c) Solve, for \(0 \leq \theta < 360^\circ\), the equation \(5\cos\theta + 12\sin\theta = 6\), giving your answers to 1 decimal place. [4]`,
      [r`B1 for \(R = 13\) (1)`, r`M1 for \(\tan\alpha = \frac{12}{5}\) (1)`, r`A1 for \(\alpha = 67.38^\circ\) (1)`, r`B1 for 13 (ft) (1)`, r`B1 for \(67.4^\circ\) (ft) (1)`, r`M1 for \(\cos(\theta - 67.38^\circ) = \frac{6}{13}\) (1)`, r`A1 for \(\pm 62.5^\circ\) (1)`, r`A1 for \(129.9^\circ\) (1)`, r`A1 for \(4.9^\circ\) and no others (1)`],
      r`(a) \(R = \sqrt{25 + 144} = 13\) and \(\tan\alpha = \frac{12}{5}\), so \(\alpha = 67.38^\circ\). \(13\cos(\theta - 67.38^\circ)\).
(b) The maximum is 13, when \(\theta = 67.4^\circ\).
(c) \(\cos(\theta - 67.38^\circ) = \frac{6}{13}\), so \(\theta - 67.38^\circ = \pm 62.51^\circ\). \(\theta = 129.9^\circ\) or \(4.9^\circ\).`],
    ['P2.8', 2, r`The curve \(C\) has parametric equations \(x = 2t - 1\), \(y = t^2 + 3\), \(t \in \mathbb{R}\).
(a) Find a Cartesian equation of \(C\) in the form \(y = f(x)\). [2]
The line \(l\) has equation \(y = x + 7\).
(b) Find the coordinates of the points where \(l\) meets \(C\). [4]`,
      [r`M1 for \(t = \frac{x + 1}{2}\) (1)`, r`A1 for \(y = \frac{(x + 1)^2}{4} + 3\) (1)`, r`M1 for \(t^2 + 3 = 2t - 1 + 7\) (1)`, r`A1 for \(t^2 - 2t - 3 = 0\) (1)`, r`A1 for \(t = 3\) and \(t = -1\), or \(x = 5\) and \(x = -3\) (1)`, r`A1 for \((5, 12)\) and \((-3, 4)\) (1)`],
      r`(a) \(t = \frac{x + 1}{2}\), so \(y = \frac{(x + 1)^2}{4} + 3\).
(b) \(t^2 + 3 = 2t + 6\), so \(t^2 - 2t - 3 = 0\) and \((t - 3)(t + 1) = 0\). \(t = 3\) gives \((5, 12)\) and \(t = -1\) gives \((-3, 4)\).`],
    ['P2.8', 3, r`The curve \(C\) has parametric equations \(x = 1 + 3\cos t\), \(y = 3\sin t - 2\), \(0 \leq t \leq \pi\).
(a) Show that all points on \(C\) satisfy \((x - 1)^2 + (y + 2)^2 = 9\). [3]
(b) Find the exact length of \(C\). [2]
(c) Find the exact x-coordinates of the points where \(C\) crosses the x-axis. [3]`,
      [r`M1 for \(\cos t = \frac{x - 1}{3}\) and \(\sin t = \frac{y + 2}{3}\) (1)`, r`M1 for using \(\sin^2 t + \cos^2 t = 1\) (1)`, r`A1 for reaching the given equation (1)`, r`M1 for recognising a semicircle of radius 3 (1)`, r`A1 for \(3\pi\) (1)`, r`M1 for \(y = 0\), so \(\sin t = \frac{2}{3}\) or \((x - 1)^2 = 5\) (1)`, r`A1 for \(1 + \sqrt{5}\) (1)`, r`A1 for \(1 - \sqrt{5}\) (1)`],
      r`(a) \(\cos t = \frac{x - 1}{3}\) and \(\sin t = \frac{y + 2}{3}\). \(\sin^2 t + \cos^2 t = 1\) gives \((x - 1)^2 + (y + 2)^2 = 9\).
(b) \(0 \leq t \leq \pi\) is half of a circle of radius 3, so the length is \(3\pi\).
(c) \(y = 0\) gives \((x - 1)^2 = 9 - 4 = 5\), so \(x = 1 \pm \sqrt{5}\). Here \(\sin t = \frac{2}{3} > 0\), so both points are on \(C\).`],
    ['P2.9', 3, r`The curve \(C\) has equation \(y = x^2e^{3x}\).
(a) Show that \(\frac{dy}{dx} = xe^{3x}(3x + 2)\). [3]
(b) Hence find the exact coordinates of the stationary points of \(C\). [4]`,
      [r`M1 for using the product rule (1)`, r`A1 for \(2xe^{3x} + 3x^2e^{3x}\) (1)`, r`A1 for factorising to the given answer (1)`, r`M1 for setting \(\frac{dy}{dx} = 0\) (1)`, r`A1 for \(x = 0\) and \(x = -\frac{2}{3}\) (1)`, r`A1 for \((0, 0)\) (1)`, r`A1 for \(\left(-\frac{2}{3}, \frac{4}{9}e^{-2}\right)\) (1)`],
      r`(a) \(\frac{dy}{dx} = 2x \times e^{3x} + x^2 \times 3e^{3x} = xe^{3x}(2 + 3x)\).
(b) \(e^{3x}\) is never 0, so \(x = 0\) or \(x = -\frac{2}{3}\). The points are \((0, 0)\) and \(\left(-\frac{2}{3}, \frac{4}{9}e^{-2}\right)\).`],
    ['P2.9', 4, r`The curve \(C\) has equation \(x^2 + xy + y^2 = 7\). The point \(P(1, 2)\) lies on \(C\).
(a) Find \(\frac{dy}{dx}\) in terms of \(x\) and \(y\). [4]
(b) Find an equation of the normal to \(C\) at \(P\), giving your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers. [3]`,
      [r`M1 for differentiating \(y^2\) to \(2y\frac{dy}{dx}\) (1)`, r`M1 for the product rule on \(xy\): \(y + x\frac{dy}{dx}\) (1)`, r`A1 for \(2x + y + x\frac{dy}{dx} + 2y\frac{dy}{dx} = 0\) (1)`, r`A1 for \(\frac{dy}{dx} = -\frac{2x + y}{x + 2y}\) (1)`, r`M1 for the gradient \(-\frac{4}{5}\) at \(P\) (ft) (1)`, r`M1 for a line through \(P\) with gradient \(\frac{5}{4}\) (ft) (1)`, r`A1 for \(5x - 4y + 3 = 0\), or any integer multiple (1)`],
      r`(a) \(2x + y + x\frac{dy}{dx} + 2y\frac{dy}{dx} = 0\), so \(\frac{dy}{dx} = -\frac{2x + y}{x + 2y}\).
(b) At \((1, 2)\) the gradient is \(-\frac{4}{5}\), so the normal has gradient \(\frac{5}{4}\). \(y - 2 = \frac{5}{4}(x - 1)\), so \(5x - 4y + 3 = 0\).`],
    ['P2.10', 2, r`\(f(x) = x^3 + 2x - 7\)
(a) Show that the equation \(f(x) = 0\) has a root \(\alpha\) between \(x = 1.5\) and \(x = 1.6\). [2]
(b) Show that the equation \(f(x) = 0\) can be written as \(x = \sqrt[3]{7 - 2x}\). [1]
(c) Use the iteration \(x_{n+1} = \sqrt[3]{7 - 2x_n}\) with \(x_0 = 1.5\) to find \(x_1\), \(x_2\) and \(x_3\), giving your answers to 3 decimal places. [3]`,
      [r`M1 for \(f(1.5) = -0.625\) and \(f(1.6) = 0.296\) (1)`, r`A1 for a change of sign and \(f\) is continuous, so there is a root (1)`, r`B1 for \(x^3 = 7 - 2x\), then the cube root (1)`, r`M1 for substituting \(x_0 = 1.5\) (1)`, r`A1 for \(x_1 = 1.587\) (1)`, r`A1 for \(x_2 = 1.564\) and \(x_3 = 1.570\) (1)`],
      r`(a) \(f(1.5) = -0.625\) and \(f(1.6) = 0.296\). The sign changes and \(f\) is continuous, so there is a root between 1.5 and 1.6.
(b) \(x^3 = 7 - 2x\), so \(x = \sqrt[3]{7 - 2x}\).
(c) \(x_1 = \sqrt[3]{4} = 1.587\), \(x_2 = 1.564\), \(x_3 = 1.570\).`],
    ['P2.10', 3, r`\(f(x) = \ln x + x^2 - 3\), \(x > 0\)
The equation \(f(x) = 0\) has a single root \(\alpha\).
(a) Find \(f'(x)\). [1]
(b) Taking 1.6 as a first approximation to \(\alpha\), use the Newton-Raphson method once to find a second approximation to \(\alpha\), giving your answer to 3 decimal places. [3]
(c) Show that your answer to part (b) is the value of \(\alpha\) correct to 3 decimal places. [2]`,
      [r`B1 for \(\frac{1}{x} + 2x\) (1)`, r`M1 for \(1.6 - \frac{f(1.6)}{f'(1.6)}\) (1)`, r`A1 for \(f(1.6) = 0.0300\) and \(f'(1.6) = 3.825\) (1)`, r`A1 for 1.592 (1)`, r`M1 for finding \(f(1.5915)\) and \(f(1.5925)\) (1)`, r`A1 for one negative and one positive value, \(f\) continuous, so \(\alpha = 1.592\) to 3 decimal places (1)`],
      r`(a) \(f'(x) = \frac{1}{x} + 2x\).
(b) \(f(1.6) = 0.0300\) and \(f'(1.6) = 3.825\). \(1.6 - \frac{0.0300}{3.825} = 1.592\).
(c) \(f(1.5915) = -0.0024\) and \(f(1.5925) = 0.0014\). The sign changes and \(f\) is continuous, so \(1.5915 < \alpha < 1.5925\) and \(\alpha = 1.592\) to 3 decimal places.`],
    ['P2.11', 3, r`(a) Find \(\int x\cos 2x\,dx\). [3]
(b) Use the substitution \(u = 2x^2 + 1\) to find the exact value of \(\int_0^2 \frac{x}{\sqrt{2x^2 + 1}}\,dx\). [4]`,
      [r`M1 for integration by parts the right way round (1)`, r`A1 for \(\frac{1}{2}x\sin 2x - \int \frac{1}{2}\sin 2x\,dx\) (1)`, r`A1 for \(\frac{1}{2}x\sin 2x + \frac{1}{4}\cos 2x + c\) (1)`, r`M1 for \(\frac{du}{dx} = 4x\) (1)`, r`A1 for \(\frac{1}{4}\int u^{-\frac{1}{2}}\,du\) (1)`, r`M1 for \(\frac{1}{2}u^{\frac{1}{2}}\) with limits 1 and 9 (1)`, r`A1 for 1 (1)`],
      r`(a) \(\frac{1}{2}x\sin 2x - \int \frac{1}{2}\sin 2x\,dx = \frac{1}{2}x\sin 2x + \frac{1}{4}\cos 2x + c\).
(b) \(du = 4x\,dx\). When \(x = 0\), \(u = 1\). When \(x = 2\), \(u = 9\). \(\frac{1}{4}\int_1^9 u^{-\frac{1}{2}}\,du = \frac{1}{2}\left[u^{\frac{1}{2}}\right]_1^9 = \frac{1}{2}(3 - 1) = 1\).`],
    ['P2.11', 4, r`Water leaks from a tank. At time \(t\) minutes the depth of water, \(h\) cm, satisfies the differential equation \(\frac{dh}{dt} = -\frac{1}{5}\sqrt{h}\). The initial depth is 9 cm.
(a) Solve the differential equation to show that \(h = \left(3 - \frac{t}{10}\right)^2\). [5]
(b) Find the time taken for the tank to empty. [2]
(c) Explain why the solution in part (a) should not be used for larger values of \(t\). [1]`,
      [r`M1 for separating the variables: \(\int h^{-\frac{1}{2}}\,dh = \int -\frac{1}{5}\,dt\) (1)`, r`A1 for \(2h^{\frac{1}{2}}\) (1)`, r`A1 for \(-\frac{1}{5}t + c\) (1)`, r`M1 for using \(h = 9\) when \(t = 0\) to get \(c = 6\) (1)`, r`A1 for \(\sqrt{h} = 3 - \frac{t}{10}\) and the given answer (1)`, r`M1 for \(3 - \frac{t}{10} = 0\) (1)`, r`A1 for 30 minutes (1)`, r`B1 for: the formula gives a depth that rises again after 30 minutes, but the tank is empty (1)`],
      r`(a) \(\int h^{-\frac{1}{2}}\,dh = \int -\frac{1}{5}\,dt\), so \(2\sqrt{h} = -\frac{1}{5}t + c\). At \(t = 0\), \(h = 9\), so \(c = 6\). \(\sqrt{h} = 3 - \frac{t}{10}\), so \(h = \left(3 - \frac{t}{10}\right)^2\).
(b) \(h = 0\) when \(t = 30\), so 30 minutes.
(c) After \(t = 30\) the formula gives a depth that increases, but the tank is empty.`],
    ['P2.12', 2, r`The points \(A\) and \(B\) have position vectors \(2\mathbf{i} - \mathbf{j} + 4\mathbf{k}\) and \(5\mathbf{i} + 3\mathbf{j} - 8\mathbf{k}\) respectively, relative to a fixed origin \(O\).
(a) Find \(\overrightarrow{AB}\). [1]
(b) Find \(|\overrightarrow{AB}|\). [2]
(c) Find a unit vector in the direction of \(\overrightarrow{AB}\). [1]
The point \(D\) is such that \(\overrightarrow{AB} = \overrightarrow{BD}\).
(d) Find the position vector of \(D\). [2]`,
      [r`B1 for \(3\mathbf{i} + 4\mathbf{j} - 12\mathbf{k}\) (1)`, r`M1 for \(\sqrt{3^2 + 4^2 + 12^2}\) (1)`, r`A1 for 13 (1)`, r`B1 for \(\frac{1}{13}(3\mathbf{i} + 4\mathbf{j} - 12\mathbf{k})\) (ft) (1)`, r`M1 for \(\overrightarrow{OB} + \overrightarrow{AB}\) (1)`, r`A1 for \(8\mathbf{i} + 7\mathbf{j} - 20\mathbf{k}\) (1)`],
      r`(a) \(3\mathbf{i} + 4\mathbf{j} - 12\mathbf{k}\).
(b) \(\sqrt{9 + 16 + 144} = 13\).
(c) \(\frac{1}{13}(3\mathbf{i} + 4\mathbf{j} - 12\mathbf{k})\).
(d) \(\overrightarrow{OD} = \overrightarrow{OB} + \overrightarrow{AB} = 8\mathbf{i} + 7\mathbf{j} - 20\mathbf{k}\).`],
    ['P2.12', 3, r`The points \(A(1, 2, 3)\), \(B(3, 5, 9)\) and \(C(4, -4, 5)\) are the vertices of a triangle.
(a) Show that triangle \(ABC\) is isosceles. [3]
(b) Show that angle \(BAC\) is \(90^\circ\). [3]
(c) Find the area of triangle \(ABC\). [1]`,
      [r`M1 for finding two of the vectors \(\overrightarrow{AB}\), \(\overrightarrow{AC}\), \(\overrightarrow{BC}\) (1)`, r`M1 for finding a length (1)`, r`A1 for \(AB = AC = 7\) and a conclusion (1)`, r`M1 for \(BC^2 = 1 + 81 + 16 = 98\) (1)`, r`M1 for comparing \(AB^2 + AC^2\) with \(BC^2\) (1)`, r`A1 for \(49 + 49 = 98\), so the angle is \(90^\circ\) (1)`, r`B1 for \(\frac{49}{2}\) (1)`],
      r`(a) \(\overrightarrow{AB} = (2, 3, 6)\), length \(\sqrt{4 + 9 + 36} = 7\). \(\overrightarrow{AC} = (3, -6, 2)\), length \(\sqrt{9 + 36 + 4} = 7\). Two sides are equal, so the triangle is isosceles.
(b) \(\overrightarrow{BC} = (1, -9, -4)\), so \(BC^2 = 1 + 81 + 16 = 98\). \(AB^2 + AC^2 = 49 + 49 = 98 = BC^2\), so by Pythagoras' theorem the angle at \(A\) is \(90^\circ\).
(c) \(\frac{1}{2} \times 7 \times 7 = \frac{49}{2}\).`],
    ['S1.1', 2, r`A gym has 480 members: 200 are under 30 years old, 180 are from 30 to 50 years old and 100 are over 50 years old. The manager wants to ask a sample of 48 members about opening times.
(a) The manager takes a stratified sample by age group. Find the number of members to choose from each group. [2]
(b) Describe how the manager could take a systematic sample of 48 members instead. [3]
(c) Another idea is to ask the first 48 members who arrive on Monday morning. Give one disadvantage of this method. [1]`,
      [r`M1 for \(\frac{48}{480} \times 200\), or any correct group (1)`, r`A1 for 20, 18 and 10 (1)`, r`B1 for numbering an ordered list of members from 1 to 480 (1)`, r`B1 for choosing a random start from 1 to 10 (1)`, r`B1 for then taking every 10th member (1)`, r`B1 for: not representative, for example people who work on Monday mornings are left out (1)`],
      r`(a) The sampling fraction is \(\frac{48}{480} = \frac{1}{10}\), so 20 under 30, 18 from 30 to 50 and 10 over 50.
(b) Number the list of members from 1 to 480. \(480 \div 48 = 10\), so choose a random number from 1 to 10 as the start. Then take every 10th member after that.
(c) It is likely to be biased: members who only come in the evening have no chance of being asked.`],
    ['S1.1', 2, r`A bakery makes 900 loaves in one day. The owner wants to find out how many days a loaf stays fresh.
(a) Explain why the owner should not use a census. [1]
(b) Suggest a suitable sampling frame for the owner to use. [1]
(c) Describe how to take a simple random sample of 30 loaves. [2]
(d) State whether the number of days a loaf stays fresh, recorded as a whole number, is a discrete or a continuous variable. [1]`,
      [r`B1 for: testing a loaf destroys it, so none would be left to sell (1)`, r`B1 for a list of all the loaves made that day, for example by batch or label number (1)`, r`B1 for giving each loaf a different number from 1 to 900 (1)`, r`B1 for using a random number generator to pick 30 different numbers, and testing those loaves (1)`, r`B1 for discrete (1)`],
      r`(a) Each loaf is kept until it is stale, so a census would leave none to sell.
(b) A numbered list of all 900 loaves made that day.
(c) Number the loaves from 1 to 900. Use a random number generator to choose 30 different numbers, ignoring repeats, and test the loaves with those numbers.
(d) Discrete.`],
    ['S1.2', 2, r`The times, \(x\) minutes, taken by 12 students to finish a puzzle are summarised by \(\sum x = 360\) and \(\sum x^2 = 11400\).
(a) Find the mean and the standard deviation of the times, giving the standard deviation to 3 significant figures. [3]
The times are coded using \(y = \frac{x - 10}{5}\).
(b) Find the mean and the standard deviation of \(y\). [2]
(c) Another student takes exactly 30 minutes. Without further calculation, explain what happens to the standard deviation when this time is included. [2]`,
      [r`B1 for mean 30 (1)`, r`M1 for \(\sqrt{\frac{11400}{12} - 30^2}\) (1)`, r`A1 for 7.07 (1)`, r`B1 for mean 4 (1)`, r`B1 for standard deviation 1.41 (ft) (1)`, r`B1 for it decreases (1)`, r`B1 for: the new time equals the mean, so the times are less spread out on average (1)`],
      r`(a) Mean \(= \frac{360}{12} = 30\). Variance \(= 950 - 900 = 50\), so the standard deviation is 7.07.
(b) Mean \(= \frac{30 - 10}{5} = 4\). Standard deviation \(= \frac{7.07}{5} = 1.41\).
(c) It decreases. The new time is equal to the mean, so it adds nothing to the spread but there is one more value.`],
    ['S1.2', 3, r`The table shows the time, \(t\) minutes, that 50 customers spent in a shop.
\(0 \leq t < 10\): 6 customers
\(10 \leq t < 20\): 14 customers
\(20 \leq t < 30\): 18 customers
\(30 \leq t < 50\): 12 customers
(a) Estimate the mean time. [2]
(b) Estimate the standard deviation of the times, giving your answer to 3 significant figures. [2]
(c) Use linear interpolation to estimate the median time, giving your answer to 3 significant figures. [2]
(d) Explain why your answers are only estimates. [1]`,
      [r`M1 for using midpoints 5, 15, 25 and 40 (1)`, r`A1 for 23.4 minutes (1)`, r`M1 for \(\sqrt{\frac{33750}{50} - 23.4^2}\) (1)`, r`A1 for 11.3 (accept 11.4 from dividing by 49) (1)`, r`M1 for \(20 + \frac{25 - 20}{18} \times 10\) (1)`, r`A1 for 22.8 minutes (accept 23.1 from using 25.5) (1)`, r`B1 for: the exact times inside each group are not known (1)`],
      r`(a) \(\frac{6(5) + 14(15) + 18(25) + 12(40)}{50} = \frac{1170}{50} = 23.4\) minutes.
(b) \(\sum ft^2 = 150 + 3150 + 11250 + 19200 = 33750\). \(\sqrt{675 - 547.56} = 11.3\) minutes.
(c) The 25th value is in the 20 to 30 group, 5 values in: \(20 + \frac{5}{18} \times 10 = 22.8\) minutes.
(d) The data are grouped, so the exact times are not known.`],
    ['S1.3', 2, r`The marks of class A in a test have lower quartile 32, median 41 and upper quartile 48. The lowest mark is 5 and the highest mark is 70. An outlier is a value more than \(1.5\) times the interquartile range below the lower quartile or above the upper quartile.
(a) Show that there is exactly one outlier among the lowest and highest marks. [3]
The marks of class B in the same test have median 45 and interquartile range 10.
(b) Compare the marks of the two classes. [2]`,
      [r`M1 for interquartile range 16 and \(1.5 \times 16 = 24\) (1)`, r`A1 for limits 8 and 72 (1)`, r`A1 for: \(5 < 8\) is an outlier and \(70 < 72\) is not (1)`, r`B1 for: class B did better on average, as its median is higher (45 against 41) (1)`, r`B1 for: class B's marks were more consistent, as its interquartile range is smaller (10 against 16) (1)`],
      r`(a) The interquartile range is \(48 - 32 = 16\) and \(1.5 \times 16 = 24\). The limits are \(32 - 24 = 8\) and \(48 + 24 = 72\). 5 is below 8, so it is an outlier. 70 is below 72, so it is not.
(b) Class B has a higher median (45 against 41), so it did better on average. Class B has a smaller interquartile range (10 against 16), so its marks were more consistent.`],
    ['S1.3', 3, r`A histogram shows the lengths, \(l\) cm, of some leaves. The bar for the class \(10 \leq l < 15\) is 2 cm wide and 6 cm high and represents 20 leaves. The class \(15 \leq l < 25\) contains 30 leaves.
(a) Find the width and the height of the bar for the class \(15 \leq l < 25\). [3]
(b) Estimate the number of leaves with lengths between 13 cm and 20 cm. [2]`,
      [r`B1 for width 4 cm (1)`, r`M1 for area \(12\) cm² for 20 leaves, so \(18\) cm² for 30 leaves (1)`, r`A1 for height 4.5 cm (1)`, r`M1 for \(\frac{2}{5} \times 20 + \frac{5}{10} \times 30\) (1)`, r`A1 for 23 (1)`],
      r`(a) 5 units of length are 2 cm wide, so 10 units are 4 cm wide. 20 leaves have area \(2 \times 6 = 12\) cm², so 30 leaves have area \(18\) cm². The height is \(18 \div 4 = 4.5\) cm.
(b) \(\frac{2}{5} \times 20 + \frac{5}{10} \times 30 = 8 + 15 = 23\) leaves.`],
    ['S1.4', 2, r`A café records the midday temperature, \(x\,^\circ\)C, and the number of hot drinks sold, \(y\), on 20 days. The temperatures were between 2 °C and 18 °C. The equation of the regression line of \(y\) on \(x\) is \(y = 142 - 4.6x\).
(a) State the type of correlation between temperature and the number of hot drinks sold. [1]
(b) Give an interpretation of the value 4.6 in this equation. [1]
(c) Estimate the number of hot drinks sold on a day when the midday temperature is 12 °C. [1]
(d) Explain why the equation should not be used for a day when the temperature is 30 °C. [1]
(e) The manager wants to estimate the temperature on a day when 100 hot drinks were sold. Explain why this regression line should not be used. [1]`,
      [r`B1 for negative (1)`, r`B1 for: for each 1 °C rise in temperature, about 4.6 fewer hot drinks are sold (1)`, r`B1 for 87 (accept 86.8) (1)`, r`B1 for: 30 °C is outside the range of the data (extrapolation) (1)`, r`B1 for: this line is for estimating \(y\) from \(x\), not \(x\) from \(y\) (1)`],
      r`(a) Negative correlation.
(b) For every 1 °C rise in temperature, the café sells about 4.6 fewer hot drinks.
(c) \(142 - 4.6 \times 12 = 86.8\), so about 87.
(d) 30 °C is outside the range 2 °C to 18 °C, so this is extrapolation and is not reliable.
(e) It is the regression line of \(y\) on \(x\), so it should only be used to estimate \(y\) from \(x\).`],
    ['S1.4', 2, r`For 10 towns, the mean broadband speed, \(s\) Mb/s, and the mean house price, \(p\) thousand pounds, are recorded. The equation of the regression line of \(p\) on \(s\) is \(p = 85 + 2.3s\).
(a) Give an interpretation of the value 2.3 in this equation. [1]
(b) In one of the towns \(s = 40\) and \(p = 165\). Compare the mean house price in this town with the value given by the regression line. [2]
(c) A student says, "Faster broadband makes house prices go up." Comment on this statement. [2]`,
      [r`B1 for: each extra 1 Mb/s goes with a mean house price about £2300 higher (1)`, r`M1 for \(85 + 2.3 \times 40 = 177\) (1)`, r`A1 for: the actual price is £12 000 lower than the line gives (1)`, r`B1 for: correlation does not show that one causes the other (1)`, r`B1 for a sensible third factor, for example both are higher in large or wealthy towns (1)`],
      r`(a) For each extra 1 Mb/s of speed, the mean house price is about £2300 higher.
(b) The line gives \(85 + 2.3 \times 40 = 177\), which is £177 000. The town's mean price of £165 000 is £12 000 lower.
(c) The statement may be wrong. Correlation does not prove that one thing causes the other. Another factor could affect both, for example large towns may have faster broadband and higher prices.`],
    ['S1.5', 2, r`The events \(A\) and \(B\) are such that \(P(A) = 0.45\), \(P(B) = 0.3\) and \(P(A \cup B) = 0.6\).
(a) Find \(P(A \cap B)\). [2]
(b) Find the probability that only \(A\) occurs. [1]
(c) Find the probability that neither \(A\) nor \(B\) occurs. [1]
(d) Determine whether \(A\) and \(B\) are independent. [2]`,
      [r`M1 for \(0.45 + 0.3 - 0.6\) (1)`, r`A1 for 0.15 (1)`, r`B1 for 0.3 (ft) (1)`, r`B1 for 0.4 (1)`, r`M1 for \(0.45 \times 0.3 = 0.135\) (1)`, r`A1 for \(0.135 \neq 0.15\), so not independent (1)`],
      r`(a) \(0.45 + 0.3 - 0.6 = 0.15\).
(b) \(0.45 - 0.15 = 0.3\).
(c) \(1 - 0.6 = 0.4\).
(d) \(P(A) \times P(B) = 0.45 \times 0.3 = 0.135\). This is not equal to 0.15, so \(A\) and \(B\) are not independent.`],
    ['S1.5', 4, r`A bag contains 5 red counters and 3 blue counters. Two counters are taken at random from the bag without replacement.
(a) Find the probability that the two counters are the same colour. [3]
A different bag contains \(n\) counters, of which 4 are green. Two counters are taken at random from this bag without replacement. The probability that both counters are green is \(\frac{1}{11}\).
(b) Find the value of \(n\). [4]`,
      [r`M1 for \(\frac{5}{8} \times \frac{4}{7}\) or \(\frac{3}{8} \times \frac{2}{7}\) (1)`, r`M1 for adding both products (1)`, r`A1 for \(\frac{13}{28}\), or equivalent (1)`, r`M1 for \(\frac{4}{n} \times \frac{3}{n - 1} = \frac{1}{11}\) (1)`, r`A1 for \(n^2 - n - 132 = 0\) (1)`, r`M1 for solving their quadratic (1)`, r`A1 for \(n = 12\), rejecting \(-11\) (1)`],
      r`(a) \(\frac{5}{8} \times \frac{4}{7} + \frac{3}{8} \times \frac{2}{7} = \frac{20 + 6}{56} = \frac{13}{28}\).
(b) \(\frac{4}{n} \times \frac{3}{n - 1} = \frac{1}{11}\), so \(n(n - 1) = 132\). \(n^2 - n - 132 = 0\) gives \((n - 12)(n + 11) = 0\), so \(n = 12\).`],
    ['S1.6', 2, r`The random variable \(X \sim B(20, 0.35)\).
(a) Find \(P(X = 7)\). [1]
(b) Find \(P(X \leq 5)\). [1]
(c) Find \(P(4 < X \leq 9)\). [2]
(d) A spinner lands on red with probability 0.35. It is spun 20 times. State two assumptions needed for the number of reds to be modelled by \(B(20, 0.35)\). [2]`,
      [r`B1 for 0.1844 (1)`, r`B1 for 0.2454 (1)`, r`M1 for \(P(X \leq 9) - P(X \leq 4)\) (1)`, r`A1 for 0.7600 (accept 0.760) (1)`, r`B1 for: the spins are independent (1)`, r`B1 for: the probability of red is the same for every spin (1)`],
      r`(a) \(P(X = 7) = 0.1844\).
(b) \(P(X \leq 5) = 0.2454\).
(c) \(P(X \leq 9) - P(X \leq 4) = 0.8782 - 0.1182 = 0.7600\).
(d) The result of each spin does not affect the others, and the probability of red stays at 0.35 for every spin.`],
    ['S1.6', 3, r`The discrete random variable \(X\) has probability function \(P(X = x) = kx\) for \(x = 2, 3, 5\), where \(k\) is a constant, and \(P(X = x) = 0\) otherwise.
(a) Show that \(k = \frac{1}{10}\). [2]
(b) Find \(P(X > 2)\). [1]
Two independent observations of \(X\) are made.
(c) Find the probability that the sum of the two observations is 7. [3]`,
      [r`M1 for \(2k + 3k + 5k = 1\) (1)`, r`A1 for \(k = \frac{1}{10}\) (1)`, r`B1 for \(\frac{4}{5}\) (1)`, r`M1 for recognising 2 and 5 only (1)`, r`M1 for \(2 \times \frac{1}{5} \times \frac{1}{2}\) (1)`, r`A1 for \(\frac{1}{5}\) (1)`],
      r`(a) The probabilities add to 1: \(2k + 3k + 5k = 10k = 1\), so \(k = \frac{1}{10}\).
(b) \(\frac{3}{10} + \frac{5}{10} = \frac{4}{5}\).
(c) A sum of 7 needs 2 then 5, or 5 then 2: \(2 \times \frac{2}{10} \times \frac{5}{10} = \frac{1}{5}\).`],
    ['S1.7', 3, r`A company claims that 30% of its customers use the company's app. A manager thinks the true proportion is lower. In a random sample of 25 customers, 3 use the app.
Stating your hypotheses clearly, test the manager's belief at the 5% level of significance. [5]`,
      [r`B1 for \(H_0: p = 0.3\) and \(H_1: p < 0.3\) (1)`, r`M1 for using \(X \sim B(25, 0.3)\) (1)`, r`A1 for \(P(X \leq 3) = 0.0332\) (1)`, r`M1 for comparing with 0.05 and rejecting \(H_0\) (1)`, r`A1 for: there is evidence that the proportion of customers who use the app is lower than 30% (1)`],
      r`\(H_0: p = 0.3\), \(H_1: p < 0.3\). Under \(H_0\), \(X \sim B(25, 0.3)\).
\(P(X \leq 3) = 0.0332\). This is less than 0.05, so reject \(H_0\). There is evidence at the 5% level that fewer than 30% of customers use the app.`],
    ['S1.7', 4, r`A seed company says that 40% of its seeds grow into plants with white flowers. A gardener grows 30 plants to test, at the 5% level of significance, whether the proportion is different from 40%.
(a) Find the critical region for this test. The probability in each tail should be as close as possible to 2.5%. [4]
(b) Find the actual significance level of the test. [1]
The gardener finds that 17 of the plants have white flowers.
(c) Comment on the company's statement. [2]`,
      [r`M1 for using \(X \sim B(30, 0.4)\) (1)`, r`A1 for \(P(X \leq 6) = 0.0172\) or \(P(X \geq 18) = 0.0212\) (1)`, r`A1 for \(X \leq 6\) (1)`, r`A1 for \(X \geq 18\) (1)`, r`B1 for 0.0384 or 3.84% (1)`, r`M1 for: 17 is not in the critical region (1)`, r`A1 for: there is not enough evidence that the proportion is different from 40% (1)`],
      r`(a) \(X \sim B(30, 0.4)\). \(P(X \leq 6) = 0.0172\) and \(P(X \leq 7) = 0.0435\), so the lower tail is \(X \leq 6\). \(P(X \geq 18) = 0.0212\) and \(P(X \geq 17) = 0.0481\), so the upper tail is \(X \geq 18\).
(b) \(0.0172 + 0.0212 = 0.0384\).
(c) 17 is not in the critical region, so do not reject \(H_0\). There is not enough evidence that the company's statement is wrong.`],
    ['S1.8', 2, r`A golf ball is hit from level ground. The height, \(h\) metres, of the ball when it has travelled a horizontal distance of \(x\) metres is modelled by \(h = 0.6x - 0.01x^2\).
(a) Find the horizontal distance the ball travels before it hits the ground. [2]
(b) Find the greatest height of the ball. [2]
(c) The ball is modelled as a particle. State one effect that this model ignores. [1]`,
      [r`M1 for \(0.6x - 0.01x^2 = 0\) (1)`, r`A1 for 60 m (1)`, r`M1 for using \(x = 30\), or completing the square (1)`, r`A1 for 9 m (1)`, r`B1 for air resistance, or the spin or size of the ball (1)`],
      r`(a) \(x(0.6 - 0.01x) = 0\), so \(x = 60\) m.
(b) The path is symmetrical, so the greatest height is at \(x = 30\): \(18 - 9 = 9\) m.
(c) Air resistance is ignored.`],
    ['S1.8', 2, r`The unit vectors \(\mathbf{i}\) and \(\mathbf{j}\) are directed due east and due north respectively. A boat moves with constant velocity \((5\mathbf{i} - 12\mathbf{j})\) m s⁻¹.
(a) Find the speed of the boat. [1]
(b) Write this speed in km h⁻¹. [1]
(c) Find the bearing on which the boat is moving, to the nearest degree. [2]
The boat pulls a water skier using a rope. The rope is modelled as light and inextensible.
(d) Explain what the words "light" and "inextensible" mean in this model. [2]`,
      [r`B1 for 13 m s⁻¹ (1)`, r`B1 for 46.8 km h⁻¹ (ft) (1)`, r`M1 for \(\tan^{-1}\frac{12}{5}\) or \(\tan^{-1}\frac{5}{12}\) (1)`, r`A1 for \(157^\circ\) (1)`, r`B1 for light: the rope has no mass (1)`, r`B1 for inextensible: the rope does not stretch, so the boat and skier have the same speed along the rope (1)`],
      r`(a) \(\sqrt{5^2 + 12^2} = 13\) m s⁻¹.
(b) \(13 \times 3.6 = 46.8\) km h⁻¹.
(c) The boat moves \(\tan^{-1}\frac{12}{5} = 67.4^\circ\) south of east, so the bearing is \(90^\circ + 67.4^\circ = 157^\circ\).
(d) Light means the mass of the rope is ignored. Inextensible means the rope does not stretch.`],
    ['S1.9', 2, r`A train starts from rest at station \(A\). It accelerates uniformly for 40 s until its speed is 20 m s⁻¹. It moves at this speed for \(T\) seconds. It then decelerates uniformly for 25 s and comes to rest at station \(B\). The distance from \(A\) to \(B\) is 2050 m.
(a) Find the acceleration of the train. [1]
(b) Find the value of \(T\). [3]
(c) Find the average speed of the train for the whole journey, giving your answer to 3 significant figures. [2]`,
      [r`B1 for 0.5 m s⁻² (1)`, r`M1 for using the area under a speed-time graph (1)`, r`A1 for \(400 + 20T + 250 = 2050\) (1)`, r`A1 for \(T = 70\) (1)`, r`M1 for \(\frac{2050}{40 + 70 + 25}\) (ft) (1)`, r`A1 for 15.2 m s⁻¹ (1)`],
      r`(a) \(\frac{20}{40} = 0.5\) m s⁻².
(b) The distance is the area under the speed-time graph: \(\frac{1}{2}(40)(20) + 20T + \frac{1}{2}(25)(20) = 2050\). So \(20T = 1400\) and \(T = 70\).
(c) The total time is 135 s. \(\frac{2050}{135} = 15.2\) m s⁻¹.`],
    ['S1.9', 3, r`A ball is projected vertically upwards with speed 14.7 m s⁻¹ from a point 19.6 m above horizontal ground. The ball is modelled as a particle moving freely under gravity, with \(g = 9.8\) m s⁻².
(a) Find the greatest height of the ball above the ground, giving your answer to 3 significant figures. [3]
(b) Find the time from when the ball is projected to when it hits the ground. [3]
(c) State one way the model could be made more realistic. [1]`,
      [r`M1 for \(0 = 14.7^2 - 2(9.8)s\) (1)`, r`A1 for \(s = 11.025\) (1)`, r`A1 for 30.6 m (1)`, r`M1 for \(-19.6 = 14.7t - 4.9t^2\) (1)`, r`M1 for solving \(t^2 - 3t - 4 = 0\) (1)`, r`A1 for 4 s, rejecting \(-1\) (1)`, r`B1 for including air resistance (1)`],
      r`(a) \(v^2 = u^2 + 2as\): \(0 = 14.7^2 - 19.6s\), so \(s = 11.025\). The height above the ground is \(19.6 + 11.025 = 30.6\) m.
(b) \(s = ut + \frac{1}{2}at^2\): \(-19.6 = 14.7t - 4.9t^2\), so \(t^2 - 3t - 4 = 0\) and \((t - 4)(t + 1) = 0\). \(t = 4\) s.
(c) Include air resistance.`],
    ['S1.10', 3, r`A car of mass 1200 kg pulls a trailer of mass 400 kg along a straight horizontal road using a light rigid tow bar. The resistance to the motion of the car is 500 N and the resistance to the motion of the trailer is 200 N. The driving force of the car's engine is 2300 N.
(a) Find the acceleration of the car. [3]
(b) Find the tension in the tow bar. [2]
(c) State how you have used the fact that the tow bar is rigid. [1]`,
      [r`M1 for \(F = ma\) for the whole system (1)`, r`A1 for \(2300 - 500 - 200 = 1600a\) (1)`, r`A1 for 1 m s⁻² (1)`, r`M1 for \(T - 200 = 400a\) (ft) (1)`, r`A1 for 600 N (1)`, r`B1 for: the car and the trailer have the same acceleration (1)`],
      r`(a) For the car and trailer together: \(2300 - 700 = 1600a\), so \(a = 1\) m s⁻².
(b) For the trailer: \(T - 200 = 400 \times 1\), so \(T = 600\) N.
(c) The car and the trailer have the same acceleration.`],
    ['S1.10', 4, r`Two particles \(P\) and \(Q\), of mass 3 kg and 5 kg respectively, are attached to the ends of a light inextensible string that passes over a small smooth fixed pulley. The system is released from rest with the string taut and \(Q\) at a height of 0.9 m above horizontal ground. Take \(g = 9.8\) m s⁻².
(a) Find the acceleration of \(Q\) and the tension in the string while \(Q\) is moving. [4]
When \(Q\) hits the ground it does not rebound. In the motion that follows, \(P\) does not reach the pulley.
(b) Find the greatest height of \(P\) above its starting position. [4]`,
      [r`M1 for an equation of motion for one particle (1)`, r`A1 for \(5g - T = 5a\) and \(T - 3g = 3a\) (1)`, r`A1 for \(a = 2.45\) m s⁻² (1)`, r`A1 for \(T = 36.8\) N (accept 37) (1)`, r`M1 for \(v^2 = 2(2.45)(0.9) = 4.41\) (1)`, r`M1 for \(0 = v^2 - 2(9.8)s\) after the string goes slack (1)`, r`A1 for \(s = 0.225\) (1)`, r`A1 for 1.13 m (accept 1.1) (1)`],
      r`(a) \(5g - T = 5a\) and \(T - 3g = 3a\). Adding: \(2g = 8a\), so \(a = 2.45\) m s⁻². \(T = 3(9.8 + 2.45) = 36.75\) N, which is 36.8 N to 3 significant figures.
(b) When \(Q\) hits the ground, \(v^2 = 2 \times 2.45 \times 0.9 = 4.41\). \(P\) then moves freely under gravity: \(0 = 4.41 - 19.6s\), so \(s = 0.225\). The greatest height is \(0.9 + 0.225 = 1.125\) m, which is 1.13 m to 3 significant figures.`],
    ['S1.11', 2, r`A particle \(P\) moves in a straight line. At time \(t\) seconds, \(t \geq 0\), its displacement from a fixed point \(O\) is \(s\) metres, where \(s = 2t^3 - 15t^2 + 24t\).
(a) Find the times when \(P\) is at rest. [3]
(b) Find the speed of \(P\) at the instant when its acceleration is zero. [3]`,
      [r`M1 for \(v = 6t^2 - 30t + 24\) (1)`, r`M1 for setting \(v = 0\) (1)`, r`A1 for \(t = 1\) and \(t = 4\) (1)`, r`M1 for \(a = 12t - 30 = 0\) (1)`, r`A1 for \(t = 2.5\) (1)`, r`A1 for 13.5 m s⁻¹ (positive, as it is a speed) (1)`],
      r`(a) \(v = 6t^2 - 30t + 24 = 6(t - 1)(t - 4)\), so \(P\) is at rest at \(t = 1\) and \(t = 4\).
(b) \(a = 12t - 30 = 0\) when \(t = 2.5\). \(v = 6(2.5)^2 - 30(2.5) + 24 = -13.5\), so the speed is 13.5 m s⁻¹.`],
    ['S1.11', 3, r`A particle moves in a straight line. At time \(t\) seconds, \(t \geq 0\), its velocity is \(v\) m s⁻¹, where \(v = 3t^2 - 12t + 9\).
(a) Find the acceleration of the particle when \(t = 4\). [2]
(b) Find the times when the particle is at rest. [2]
(c) Find the total distance travelled by the particle in the first 3 seconds. [4]`,
      [r`M1 for differentiating to get \(6t - 12\) (1)`, r`A1 for 12 m s⁻² (1)`, r`M1 for \(3t^2 - 12t + 9 = 0\) (1)`, r`A1 for \(t = 1\) and \(t = 3\) (1)`, r`M1 for integrating to get \(t^3 - 6t^2 + 9t\) (1)`, r`M1 for splitting the motion at \(t = 1\) (1)`, r`A1 for 4 m forwards and 4 m back (1)`, r`A1 for 8 m (1)`],
      r`(a) \(a = 6t - 12\). When \(t = 4\), \(a = 12\) m s⁻².
(b) \(3(t - 1)(t - 3) = 0\), so \(t = 1\) and \(t = 3\).
(c) \(s = t^3 - 6t^2 + 9t\). \(s(0) = 0\), \(s(1) = 4\) and \(s(3) = 0\). The particle moves 4 m forwards and then 4 m back, so the total distance is 8 m.`],
    ['S2.1', 3, r`The number of views, \(y\), of a video \(x\) days after it is posted is modelled by \(y = ab^x\), where \(a\) and \(b\) are constants. The data are coded using \(X = x\) and \(Y = \log_{10} y\). The regression line of \(Y\) on \(X\) is \(Y = 2.6 + 0.05X\).
(a) Find the values of \(a\) and \(b\), giving your answers to 3 significant figures. [3]
(b) Give an interpretation of the value of \(b\). [1]
(c) Use the regression line to estimate the number of views 8 days after the video is posted. [2]`,
      [r`M1 for \(\log_{10} y = \log_{10} a + x\log_{10} b\) (1)`, r`A1 for \(a = 398\) (1)`, r`A1 for \(b = 1.12\) (1)`, r`B1 for: the number of views is multiplied by about 1.12 each day, a rise of 12% (1)`, r`M1 for \(Y = 2.6 + 0.05 \times 8 = 3\) (1)`, r`A1 for 1000 (1)`],
      r`(a) \(\log_{10} y = \log_{10} a + x\log_{10} b\). \(a = 10^{2.6} = 398\) and \(b = 10^{0.05} = 1.12\).
(b) The number of views goes up by about 12% each day.
(c) \(Y = 2.6 + 0.4 = 3\), so \(y = 10^3 = 1000\) views.`],
    ['S2.1', 3, r`A teacher records the number of hours of revision and the test mark for a random sample of 10 students. The product moment correlation coefficient for these data is \(r = 0.62\).
(a) Stating your hypotheses clearly, test at the 5% level of significance whether there is a positive correlation between hours of revision and test mark. The critical value for this test is 0.5494. [3]
(b) A second test, at the 1% level of significance, looks for any correlation, positive or negative. The critical values for this test are \(\pm 0.7646\). State the conclusion of this test, giving a reason. [2]`,
      [r`B1 for \(H_0: \rho = 0\) and \(H_1: \rho > 0\) (1)`, r`M1 for comparing \(0.62 > 0.5494\) and rejecting \(H_0\) (1)`, r`A1 for: there is evidence of a positive correlation between hours of revision and test mark (1)`, r`M1 for \(0.62 < 0.7646\), so do not reject \(H_0\) (1)`, r`A1 for: there is not enough evidence of a correlation at the 1% level (1)`],
      r`(a) \(H_0: \rho = 0\), \(H_1: \rho > 0\). \(0.62 > 0.5494\), so reject \(H_0\). There is evidence at the 5% level of a positive correlation between hours of revision and test mark.
(b) \(0.62 < 0.7646\), so do not reject \(H_0\). There is not enough evidence of a correlation at the 1% level.`],
    ['S2.2', 3, r`The events \(A\) and \(B\) are such that \(P(A) = 0.5\), \(P(B) = 0.4\) and \(P(A \mid B) = 0.3\). Find
(a) \(P(A \cap B)\) [1]
(b) \(P(B \mid A)\) [1]
(c) \(P(A \cup B)\) [1]
(d) \(P(A' \mid B')\), giving your answer as a fraction. [2]
(e) Give a reason why \(A\) and \(B\) are not independent. [1]`,
      [r`B1 for 0.12 (1)`, r`B1 for 0.24 (ft) (1)`, r`B1 for 0.78 (ft) (1)`, r`M1 for \(\frac{1 - 0.78}{1 - 0.4}\) (ft) (1)`, r`A1 for \(\frac{11}{30}\) (1)`, r`B1 for \(P(A \mid B) \neq P(A)\), or \(0.5 \times 0.4 \neq 0.12\) (1)`],
      r`(a) \(0.3 \times 0.4 = 0.12\).
(b) \(\frac{0.12}{0.5} = 0.24\).
(c) \(0.5 + 0.4 - 0.12 = 0.78\).
(d) \(\frac{P(A' \cap B')}{P(B')} = \frac{0.22}{0.6} = \frac{11}{30}\).
(e) \(P(A \mid B) = 0.3\) but \(P(A) = 0.5\), so the events are not independent.`],
    ['S2.2', 3, r`In a factory, 4% of the phone screens made are faulty. Every screen is tested by a machine. When a screen is faulty, the machine rejects it with probability 0.95. When a screen is not faulty, the machine rejects it with probability 0.02. A screen is chosen at random.
(a) Find the probability that the machine rejects the screen. [3]
(b) Given that the machine rejects the screen, find the probability that it is faulty, giving your answer to 3 significant figures. [2]
(c) Use your answer to part (b) to comment on the machine. [1]`,
      [r`M1 for \(0.04 \times 0.95\) or \(0.96 \times 0.02\) (1)`, r`M1 for adding both products (1)`, r`A1 for 0.0572 (1)`, r`M1 for \(\frac{0.04 \times 0.95}{0.0572}\) (ft) (1)`, r`A1 for 0.664 (1)`, r`B1 for: about a third of the rejected screens are not faulty, so good screens are wasted (1)`],
      r`(a) \(0.04 \times 0.95 + 0.96 \times 0.02 = 0.038 + 0.0192 = 0.0572\).
(b) \(\frac{0.038}{0.0572} = 0.664\).
(c) About one in three of the rejected screens has nothing wrong with it, so rejected screens should be checked again.`],
    ['S2.3', 3, r`The masses, \(X\) grams, of bags of rice are modelled by \(X \sim N(250, 6^2)\).
(a) Find \(P(X < 240)\). [1]
(b) Find \(P(245 < X < 258)\). [1]
(c) Find the mass that is exceeded by 10% of the bags, giving your answer to 1 decimal place. [2]
(d) Five bags are chosen at random. Find the probability that exactly one of them has a mass less than 240 g. [2]`,
      [r`B1 for 0.0478 (1)`, r`B1 for 0.706 (accept 0.7065) (1)`, r`M1 for \(P(X < w) = 0.9\), or \(250 + 1.2816 \times 6\) (1)`, r`A1 for 257.7 g (1)`, r`M1 for \(5 \times 0.0478 \times (1 - 0.0478)^4\) (ft) (1)`, r`A1 for 0.196 (accept 0.197) (1)`],
      r`(a) \(P(X < 240) = 0.0478\).
(b) \(P(245 < X < 258) = 0.7065\).
(c) \(P(X < w) = 0.9\) gives \(w = 250 + 1.2816 \times 6 = 257.7\) g.
(d) The number of light bags is \(B(5, 0.0478)\). \(5 \times 0.0478 \times 0.9522^4 = 0.196\).`],
    ['S2.3', 4, r`The time, \(T\) minutes, that a bus journey takes is normally distributed with mean \(\mu\) and standard deviation \(\sigma\). 10% of journeys take less than 20 minutes and 5% of journeys take more than 35 minutes.
Find the value of \(\mu\) and the value of \(\sigma\), giving your answers to 3 significant figures. [5]`,
      [r`B1 for z-values \(-1.2816\) and \(1.6449\) (1)`, r`M1 for \(\frac{20 - \mu}{\sigma} = -1.2816\) or \(\frac{35 - \mu}{\sigma} = 1.6449\) (1)`, r`M1 for solving two equations at the same time (1)`, r`A1 for \(\sigma = 5.13\) (1)`, r`A1 for \(\mu = 26.6\) (1)`],
      r`\(20 = \mu - 1.2816\sigma\) and \(35 = \mu + 1.6449\sigma\). Subtracting: \(15 = 2.9265\sigma\), so \(\sigma = 5.13\). \(\mu = 20 + 1.2816 \times 5.1256 = 26.6\).`],
    ['S2.4', 2, r`A uniform beam \(AB\) has length 4 m and weight 60 N. The beam rests horizontally in equilibrium on two supports, one at \(A\) and the other at the point \(C\), where \(AC = 3\) m.
(a) Find the magnitude of the reaction at \(C\) and the magnitude of the reaction at \(A\). [4]
A load of weight \(W\) newtons is now placed on the beam at \(B\). The beam is on the point of tilting about \(C\).
(b) Find the value of \(W\). [2]`,
      [r`M1 for taking moments about \(A\) (1)`, r`A1 for \(3R_C = 60 \times 2\) (1)`, r`A1 for 40 N at \(C\) (1)`, r`B1 for 20 N at \(A\) (ft) (1)`, r`M1 for the reaction at \(A\) is 0 and moments about \(C\): \(60 \times 1 = W \times 1\) (1)`, r`A1 for 60 (1)`],
      r`(a) The weight acts at the middle, 2 m from \(A\). Moments about \(A\): \(3R_C = 60 \times 2\), so \(R_C = 40\) N. Resolving vertically: \(R_A = 60 - 40 = 20\) N.
(b) On the point of tilting, \(R_A = 0\). Moments about \(C\): \(60 \times 1 = W \times 1\), so \(W = 60\).`],
    ['S2.4', 4, r`A non-uniform plank \(AB\) has length 6 m and mass 24 kg. The plank rests horizontally in equilibrium on supports at \(C\) and \(D\), where \(AC = 1\) m and \(AD = 4.5\) m. The magnitude of the reaction at \(D\) is twice the magnitude of the reaction at \(C\).
(a) Find, in terms of \(g\), the magnitude of the reaction at \(C\). [2]
(b) Find the distance of the centre of mass of the plank from \(A\). [3]
(c) State how you have used the fact that the plank is modelled as a rod. [1]`,
      [r`M1 for \(R + 2R = 24g\) (1)`, r`A1 for \(8g\) N (1)`, r`M1 for taking moments about \(A\), or any other point (1)`, r`A1 for \(8g \times 1 + 16g \times 4.5 = 24g \times d\) (1)`, r`A1 for \(\frac{10}{3}\) m (accept 3.33 m) (1)`, r`B1 for: the plank does not bend, or its width is ignored (1)`],
      r`(a) Resolving vertically: \(R + 2R = 24g\), so \(R = 8g\) N.
(b) Moments about \(A\): \(8g \times 1 + 16g \times 4.5 = 24g \times d\). \(80 = 24d\), so \(d = \frac{10}{3}\) m.
(c) The plank stays straight and does not bend.`],
    ['S2.5', 3, r`A block of mass 5 kg is pulled along a rough horizontal floor by a rope. The tension in the rope is 30 N and the rope makes an angle of \(20^\circ\) above the horizontal. The coefficient of friction between the block and the floor is 0.3. The block is modelled as a particle and \(g = 9.8\) m s⁻².
(a) Find the magnitude of the normal reaction between the block and the floor, giving your answer to 3 significant figures. [3]
(b) Find the acceleration of the block, giving your answer to 2 significant figures. [4]`,
      [r`M1 for resolving vertically (1)`, r`A1 for \(R + 30\sin 20^\circ = 5g\) (1)`, r`A1 for 38.7 N (1)`, r`M1 for \(F = 0.3R\) (ft) (1)`, r`M1 for resolving horizontally with \(F = ma\) (1)`, r`A1 for \(30\cos 20^\circ - 0.3R = 5a\) (1)`, r`A1 for 3.3 m s⁻² (1)`],
      r`(a) \(R = 5(9.8) - 30\sin 20^\circ = 49 - 10.26 = 38.7\) N.
(b) Friction \(= 0.3 \times 38.74 = 11.62\) N. \(30\cos 20^\circ - 11.62 = 5a\), so \(28.19 - 11.62 = 5a\) and \(a = 3.3\) m s⁻².`],
    ['S2.5', 4, r`A parcel of mass 2 kg is released from rest on a rough plane inclined at \(30^\circ\) to the horizontal. The parcel slides 3 m down a line of greatest slope of the plane in 1.5 s. The parcel is modelled as a particle and \(g = 9.8\) m s⁻².
(a) Find the acceleration of the parcel, giving your answer to 3 significant figures. [2]
(b) Find the coefficient of friction between the parcel and the plane, giving your answer to 2 significant figures. [5]`,
      [r`M1 for \(3 = \frac{1}{2}a(1.5)^2\) (1)`, r`A1 for 2.67 m s⁻² (1)`, r`B1 for \(R = 2g\cos 30^\circ\) (1)`, r`M1 for \(F = ma\) down the plane (1)`, r`A1 for \(2g\sin 30^\circ - F = 2a\) (1)`, r`M1 for \(F = \mu R\) (1)`, r`A1 for 0.26 (1)`],
      r`(a) \(s = \frac{1}{2}at^2\): \(3 = \frac{1}{2}a(2.25)\), so \(a = 2.67\) m s⁻².
(b) \(R = 2(9.8)\cos 30^\circ = 16.97\) N. Down the plane: \(2(9.8)\sin 30^\circ - F = 2(2.667)\), so \(F = 9.8 - 5.333 = 4.467\) N. \(\mu = \frac{4.467}{16.97} = 0.26\).`],
    ['S2.6', 3, r`A particle is projected from a point on horizontal ground with speed 28 m s⁻¹ at an angle of \(30^\circ\) above the horizontal. The particle moves freely under gravity and \(g = 9.8\) m s⁻².
(a) Find the greatest height of the particle above the ground. [2]
(b) Find the time of flight, giving your answer to 3 significant figures. [3]
(c) Find the horizontal range, giving your answer to 3 significant figures. [2]`,
      [r`M1 for \(0 = (28\sin 30^\circ)^2 - 2(9.8)h\) (1)`, r`A1 for 10 m (1)`, r`M1 for vertical motion with displacement 0 (1)`, r`A1 for \(0 = 14t - 4.9t^2\) (1)`, r`A1 for 2.86 s (1)`, r`M1 for \(28\cos 30^\circ \times t\) (ft) (1)`, r`A1 for 69.3 m (1)`],
      r`(a) The vertical speed is \(28\sin 30^\circ = 14\). \(0 = 14^2 - 19.6h\), so \(h = 10\) m.
(b) \(0 = 14t - 4.9t^2\), so \(t = \frac{14}{4.9} = 2.86\) s.
(c) \(28\cos 30^\circ \times 2.857 = 69.3\) m.`],
    ['S2.6', 3, r`A stone is thrown horizontally with speed 15 m s⁻¹ from the top of a vertical cliff. The top of the cliff is 19.6 m above the sea. The stone is modelled as a particle moving freely under gravity, with \(g = 9.8\) m s⁻².
(a) Show that the stone hits the sea 2 seconds after it is thrown. [2]
(b) Find the horizontal distance the stone travels before it hits the sea. [1]
(c) Find the speed and the direction of motion of the stone as it hits the sea. [4]`,
      [r`M1 for \(19.6 = \frac{1}{2}(9.8)t^2\) (1)`, r`A1 for \(t^2 = 4\), so \(t = 2\) (1)`, r`B1 for 30 m (1)`, r`M1 for vertical speed \(9.8 \times 2 = 19.6\) (1)`, r`M1 for \(\sqrt{15^2 + 19.6^2}\) (1)`, r`A1 for 24.7 m s⁻¹ (accept 25) (1)`, r`A1 for \(52.6^\circ\) below the horizontal (accept \(53^\circ\)) (1)`],
      r`(a) \(19.6 = 4.9t^2\), so \(t^2 = 4\) and \(t = 2\).
(b) \(15 \times 2 = 30\) m.
(c) The vertical speed is \(9.8 \times 2 = 19.6\). The speed is \(\sqrt{15^2 + 19.6^2} = 24.7\) m s⁻¹, at \(\tan^{-1}\frac{19.6}{15} = 52.6^\circ\) below the horizontal.`],
    ['S2.7', 3, r`A particle of mass 4 kg hangs in equilibrium from two light inextensible strings. The strings make angles of \(30^\circ\) and \(60^\circ\) with the horizontal, on opposite sides of the particle. The tensions in the strings are \(S\) newtons and \(T\) newtons respectively. Take \(g = 9.8\) m s⁻².
(a) By resolving horizontally, show that \(T = S\sqrt{3}\). [2]
(b) Find the value of \(S\) and the value of \(T\), giving your answers to 3 significant figures. [4]`,
      [r`M1 for \(S\cos 30^\circ = T\cos 60^\circ\) (1)`, r`A1 for reaching \(T = S\sqrt{3}\) (1)`, r`M1 for resolving vertically (1)`, r`A1 for \(S\sin 30^\circ + T\sin 60^\circ = 4g\) (1)`, r`A1 for \(S = 19.6\) (1)`, r`A1 for \(T = 33.9\) (1)`],
      r`(a) \(S\cos 30^\circ = T\cos 60^\circ\), so \(S \times \frac{\sqrt{3}}{2} = T \times \frac{1}{2}\) and \(T = S\sqrt{3}\).
(b) \(S\sin 30^\circ + T\sin 60^\circ = 4(9.8)\). Using \(T = S\sqrt{3}\): \(\frac{1}{2}S + \frac{3}{2}S = 39.2\), so \(S = 19.6\) and \(T = 19.6\sqrt{3} = 33.9\).`],
    ['S2.7', 4, r`A uniform ladder \(AB\) of weight 200 N rests in limiting equilibrium with its end \(A\) on rough horizontal ground and its end \(B\) against a smooth vertical wall. The ladder makes an angle \(\alpha\) with the ground, where \(\tan\alpha = 2\).
(a) Find the magnitude of the force that the wall exerts on the ladder. [4]
(b) Find the coefficient of friction between the ladder and the ground. [3]
(c) State how you have used the fact that the ladder is uniform. [1]`,
      [r`M1 for taking moments about \(A\) (1)`, r`A1 for \(200 \times \frac{l}{2}\cos\alpha\) (1)`, r`A1 for \(N \times l\sin\alpha\) (1)`, r`A1 for \(N = 50\) N (1)`, r`B1 for reaction from the ground 200 N (1)`, r`M1 for friction \(= 50\) N and \(F = \mu R\) (1)`, r`A1 for \(\mu = \frac{1}{4}\) (1)`, r`B1 for: the weight acts at the midpoint of the ladder (1)`],
      r`(a) Let the ladder have length \(l\). Moments about \(A\): \(N \times l\sin\alpha = 200 \times \frac{l}{2}\cos\alpha\), so \(N = \frac{100}{\tan\alpha} = 50\) N.
(b) Vertically, \(R = 200\) N. Horizontally, friction \(= N = 50\) N. In limiting equilibrium \(50 = 200\mu\), so \(\mu = \frac{1}{4}\).
(c) The weight acts at the midpoint of the ladder.`],
    ['S2.8', 3, r`At time \(t\) seconds, \(t \geq 0\), a particle \(P\) has position vector \(\mathbf{r}\) metres, where \(\mathbf{r} = (2t^2 - t)\mathbf{i} + (t^3 - 4t)\mathbf{j}\).
(a) Find the velocity of \(P\) at time \(t\). [2]
(b) Find the speed of \(P\) when \(t = 2\), giving your answer to 3 significant figures. [2]
(c) Find the acceleration of \(P\) when \(t = 2\). [2]`,
      [r`M1 for differentiating \(\mathbf{r}\) (1)`, r`A1 for \((4t - 1)\mathbf{i} + (3t^2 - 4)\mathbf{j}\) (1)`, r`M1 for \(\sqrt{7^2 + 8^2}\) (ft) (1)`, r`A1 for 10.6 m s⁻¹ (1)`, r`M1 for differentiating their velocity (1)`, r`A1 for \((4\mathbf{i} + 12\mathbf{j})\) m s⁻² (1)`],
      r`(a) \(\mathbf{v} = (4t - 1)\mathbf{i} + (3t^2 - 4)\mathbf{j}\).
(b) At \(t = 2\), \(\mathbf{v} = 7\mathbf{i} + 8\mathbf{j}\). The speed is \(\sqrt{49 + 64} = 10.6\) m s⁻¹.
(c) \(\mathbf{a} = 4\mathbf{i} + 6t\mathbf{j}\). At \(t = 2\), \(\mathbf{a} = 4\mathbf{i} + 12\mathbf{j}\) m s⁻².`],
    ['S2.8', 3, r`A particle moves with constant acceleration \((\mathbf{i} + 2\mathbf{j})\) m s⁻². At time \(t = 0\) it passes through the origin \(O\) with velocity \((2\mathbf{i} - 3\mathbf{j})\) m s⁻¹.
(a) Find the speed of the particle when \(t = 4\), giving your answer to 3 significant figures. [3]
(b) Find the position vector of the particle when \(t = 4\). [2]
(c) Find the time when the particle is moving parallel to \(\mathbf{i}\). [2]`,
      [r`M1 for \(\mathbf{v} = \mathbf{u} + \mathbf{a}t\) (1)`, r`A1 for \(6\mathbf{i} + 5\mathbf{j}\) (1)`, r`A1 for 7.81 m s⁻¹ (1)`, r`M1 for \(\mathbf{r} = \mathbf{u}t + \frac{1}{2}\mathbf{a}t^2\) (1)`, r`A1 for \((16\mathbf{i} + 4\mathbf{j})\) m (1)`, r`M1 for \(-3 + 2t = 0\) (1)`, r`A1 for 1.5 s (1)`],
      r`(a) \(\mathbf{v} = (2 + 4)\mathbf{i} + (-3 + 8)\mathbf{j} = 6\mathbf{i} + 5\mathbf{j}\). The speed is \(\sqrt{61} = 7.81\) m s⁻¹.
(b) \(\mathbf{r} = 4(2\mathbf{i} - 3\mathbf{j}) + 8(\mathbf{i} + 2\mathbf{j}) = 16\mathbf{i} + 4\mathbf{j}\).
(c) The \(\mathbf{j}\) part of the velocity is 0: \(-3 + 2t = 0\), so \(t = 1.5\) s.`],
    ['P1.1', 3, r`(a) Given that \(2^x = p\), write \(8^{x + 1}\) in terms of \(p\). [2]
(b) Solve the equation \(x\sqrt{12} = x\sqrt{3} + 9\). Give your answer in the form \(k\sqrt{3}\), where \(k\) is an integer. You must show all stages of your working. [3]`,
      [r`M1 for \(8^{x + 1} = 2^{3x + 3}\) (1)`, r`A1 for \(8p^3\) (1)`, r`M1 for \(\sqrt{12} = 2\sqrt{3}\) and collecting the \(x\) terms: \(x\sqrt{3} = 9\) (1)`, r`M1 for showing the rationalising step: \(\frac{9}{\sqrt{3}} \times \frac{\sqrt{3}}{\sqrt{3}}\) (1)`, r`A1 for \(x = 3\sqrt{3}\) (1)`],
      r`(a) \(8^{x + 1} = 2^{3(x + 1)} = 2^{3x} \times 2^3 = 8p^3\).
(b) \(\sqrt{12} = 2\sqrt{3}\), so \(2x\sqrt{3} - x\sqrt{3} = 9\) and \(x\sqrt{3} = 9\). Then \(x = \frac{9}{\sqrt{3}} = \frac{9\sqrt{3}}{3} = 3\sqrt{3}\). The rationalising step must be shown.`],
    ['P1.2', 3, r`A ball is thrown upwards. Its height, \(h\) metres, after \(t\) seconds is modelled by \(h = 2 + 12t - 4t^2\).
(a) Write \(h\) in the form \(A - B(t - C)^2\), where \(A\), \(B\) and \(C\) are constants to be found. [3]
(b) Write down the greatest height of the ball. [1]
(c) Find the time at which the ball hits the ground, giving your answer to 3 significant figures. [3]`,
      [r`M1 for taking out \(-4\): \(-4(t^2 - 3t)\) (1)`, r`M1 for \(-4(t - 1.5)^2 + 9\) (1)`, r`A1 for \(11 - 4(t - 1.5)^2\) (1)`, r`B1 for 11 m (1)`, r`M1 for setting \(h = 0\) (1)`, r`M1 for solving: \(t = 1.5 \pm \sqrt{2.75}\) (1)`, r`A1 for \(3.16\) s, with the negative time rejected (1)`],
      r`(a) \(h = -4(t^2 - 3t) + 2 = -4[(t - 1.5)^2 - 2.25] + 2 = 11 - 4(t - 1.5)^2\).
(b) The bracket is never negative, so the greatest height is 11 m.
(c) \(4(t - 1.5)^2 = 11\), so \(t = 1.5 \pm \sqrt{2.75}\). This gives 3.16 or \(-0.158\). Time can't be negative, so \(t = 3.16\) s.`],
    ['P1.3', 4, r`The line \(y = kx - 2\), where \(k\) is a constant, does not meet the curve \(y = x^2 + 3x + 2\).
(a) Show that \(k^2 - 6k - 7 < 0\). [4]
(b) Hence find the set of possible values of \(k\). [2]`,
      [r`M1 for putting the two equal: \(x^2 + 3x + 2 = kx - 2\) (1)`, r`A1 for \(x^2 + (3 - k)x + 4 = 0\) (1)`, r`M1 for using "no real roots": \((3 - k)^2 - 16 < 0\) (1)`, r`A1 for expanding to \(k^2 - 6k - 7 < 0\) with no errors (1)`, r`M1 for the critical values \(-1\) and \(7\) (1)`, r`A1 for \(-1 < k < 7\) (1)`],
      r`(a) Where they meet, \(x^2 + 3x + 2 = kx - 2\), so \(x^2 + (3 - k)x + 4 = 0\). There are no real roots, so the discriminant is negative: \((3 - k)^2 - 4(1)(4) < 0\). This gives \(9 - 6k + k^2 - 16 < 0\), so \(k^2 - 6k - 7 < 0\).
(b) \((k - 7)(k + 1) < 0\), so the critical values are \(-1\) and 7. A positive quadratic is below zero between them: \(-1 < k < 7\).`],
    ['P1.4', 3, r`The curve \(C\) has equation \(y = f(x)\), where \(f(x) = a(x + 1)(x - 2)^2\) and \(a\) is a constant. \(C\) meets the y-axis at \((0, 12)\).
(a) Find the value of \(a\). [2]
(b) Write down the coordinates of the points where \(C\) meets the x-axis. [2]
(c) Hence write down the coordinates of the points where the curve \(y = f(x + 2)\) meets the x-axis. [1]
(d) State the number of real solutions of \(f(x) = 12\), given that the maximum point of \(C\) is at \((0, 12)\). [1]`,
      [r`M1 for putting in \(x = 0\): \(a(1)(4) = 12\) (1)`, r`A1 for \(a = 3\) (1)`, r`B1 for \((-1, 0)\) (1)`, r`B1 for \((2, 0)\) (1)`, r`B1 for \((-3, 0)\) and \((0, 0)\) (1)`, r`B1 for 2 solutions (1)`],
      r`(a) At \(x = 0\): \(a \times 1 \times (-2)^2 = 4a = 12\), so \(a = 3\).
(b) \(C\) crosses the x-axis at \((-1, 0)\) and touches it at \((2, 0)\).
(c) \(f(x + 2)\) moves the curve 2 units to the LEFT, so the points are \((-3, 0)\) and \((0, 0)\).
(d) The line \(y = 12\) touches the curve at the maximum point and cuts it once more on the right, so there are 2 solutions.`],
    ['P1.5', 2, r`The charge, \(C\) %, left in a phone battery after \(t\) hours of use is modelled by a straight line. After 1.5 hours the charge is 84%. After 4 hours it is 64%.
(a) Find an equation for \(C\) in terms of \(t\). [3]
(b) Interpret the two numbers in your equation. [2]
(c) Use the model to find when the battery will be empty. [1]
(d) Give one reason why the model may not be accurate. [1]`,
      [r`M1 for the gradient: \(\frac{64 - 84}{4 - 1.5}\) (1)`, r`A1 for \(-8\) (1)`, r`A1 for \(C = 96 - 8t\) (1)`, r`B1 for: the charge falls by 8 percentage points each hour (1)`, r`B1 for: the charge was 96% at the start (1)`, r`B1 for \(t = 12\) hours (1)`, r`B1 for a reason in context, e.g. the phone is not used at a steady rate (1)`],
      r`(a) The gradient is \(\frac{64 - 84}{4 - 1.5} = -8\). Then \(84 = c - 8 \times 1.5\), so \(c = 96\) and \(C = 96 - 8t\).
(b) The charge falls by 8 percentage points each hour. The charge was 96% when use began.
(c) \(96 - 8t = 0\), so \(t = 12\) hours.
(d) The phone may be used more in some hours than in others, for example for video, so the charge won't fall at a steady rate.`],
    ['P1.6', 4, r`The circle \(C_1\) has equation \(x^2 + y^2 - 4x + 2y - 20 = 0\).
(a) Find the centre and the radius of \(C_1\). [3]
The circle \(C_2\) has centre \((11, 11)\) and radius 9.
(b) Show that \(C_1\) and \(C_2\) do not meet. [3]
(c) Find the shortest distance between the two circles. [1]`,
      [r`M1 for completing the square: \((x - 2)^2 + (y + 1)^2 = 25\) (1)`, r`A1 for the centre \((2, -1)\) (1)`, r`A1 for the radius 5 (1)`, r`M1 for the distance between centres: \(\sqrt{9^2 + 12^2}\) (1)`, r`A1 for 15 (1)`, r`A1 for \(5 + 9 = 14 < 15\) and a conclusion that the circles do not meet (1)`, r`B1 for 1 (1)`],
      r`(a) \((x - 2)^2 - 4 + (y + 1)^2 - 1 - 20 = 0\), so \((x - 2)^2 + (y + 1)^2 = 25\). The centre is \((2, -1)\) and the radius is 5.
(b) The distance between the centres is \(\sqrt{(11 - 2)^2 + (11 + 1)^2} = \sqrt{225} = 15\). The two radii add up to 14. As \(15 > 14\), the circles do not meet. A sketch alone is not enough.
(c) \(15 - 14 = 1\).`],
    ['P1.7', 4, r`\(f(x) = 2x^3 + kx^2 + 5x - 3\), where \(k\) is a constant. \((2x - 1)\) is a factor of \(f(x)\).
(a) Show that \(k = 1\). [2]
(b) Write \(f(x)\) in the form \((2x - 1)(x^2 + bx + c)\). [2]
(c) Hence show that the equation \(f(x) = 0\) has exactly one real root. [3]`,
      [r`M1 for \(f\left(\frac{1}{2}\right) = 0\) (1)`, r`A1 for \(\frac{1}{4} + \frac{k}{4} + \frac{5}{2} - 3 = 0\) leading to \(k = 1\) (1)`, r`M1 for dividing or comparing coefficients (1)`, r`A1 for \((2x - 1)(x^2 + x + 3)\) (1)`, r`M1 for the discriminant \(1^2 - 4(1)(3)\) (1)`, r`A1 for \(-11 < 0\), so \(x^2 + x + 3 = 0\) has no real roots (1)`, r`A1 for the conclusion: the only real root is \(x = \frac{1}{2}\) (1)`],
      r`(a) \((2x - 1)\) is a factor, so \(f\left(\frac{1}{2}\right) = 0\): \(\frac{2}{8} + \frac{k}{4} + \frac{5}{2} - 3 = 0\). This gives \(\frac{k}{4} = \frac{1}{4}\), so \(k = 1\).
(b) \(f(x) = (2x - 1)(x^2 + x + 3)\).
(c) For \(x^2 + x + 3 = 0\) the discriminant is \(1 - 12 = -11\). This is less than 0, so there are no real roots here. The only real root of \(f(x) = 0\) comes from \(2x - 1 = 0\), which is \(x = \frac{1}{2}\).`],
    ['P1.8', 3, r`(a) Find the first 3 terms, in ascending powers of \(x\), of the binomial expansion of \((2 - 3x)^5\). Simplify each term. [4]
(b) Hence find the coefficient of \(x^2\) in the expansion of \((1 + 4x)(2 - 3x)^5\). [2]`,
      [r`M1 for the right pattern of powers and binomial coefficients (1)`, r`A1 for \(32\) (1)`, r`A1 for \(-240x\) (1)`, r`A1 for \(720x^2\) (1)`, r`M1 for adding two products: \(1 \times 720 + 4 \times (-240)\) (1)`, r`A1 for \(-240\) (1)`],
      r`(a) \(2^5 + 5(2^4)(-3x) + 10(2^3)(-3x)^2 = 32 - 240x + 720x^2\).
(b) Two products give \(x^2\): \(1 \times 720x^2\) and \(4x \times (-240x)\). The coefficient is \(720 - 960 = -240\).`],
    ['P1.9', 3, r`In triangle \(ABC\), \(AB = 10\) cm, \(AC = 7\) cm and the area is 28 cm². Angle \(BAC\) is obtuse.
(a) Find the size of angle \(BAC\), giving your answer to 1 decimal place. [3]
(b) Find the length of \(BC\), giving your answer to 3 significant figures. [2]`,
      [r`M1 for \(\frac{1}{2} \times 10 \times 7 \times \sin A = 28\) (1)`, r`A1 for \(\sin A = 0.8\) (1)`, r`A1 for \(126.9^\circ\) (1)`, r`M1 for \(BC^2 = 10^2 + 7^2 - 2(10)(7)\cos A\) (1)`, r`A1 for \(15.3\) cm (1)`],
      r`(a) \(35\sin A = 28\), so \(\sin A = 0.8\). A calculator gives \(53.1^\circ\), but \(A\) is obtuse, so \(A = 180^\circ - 53.1^\circ = 126.9^\circ\).
(b) \(\cos A = -0.6\) because \(A\) is obtuse. \(BC^2 = 100 + 49 - 140(-0.6) = 233\), so \(BC = 15.3\) cm.`],
    ['P1.10', 3, r`(a) Solve, for \(0 \leq x < 360^\circ\), the equation \(2\sin x\cos x = \sin x\). [4]
(b) A student divides both sides of the equation by \(\sin x\) and solves \(2\cos x = 1\). Explain what is wrong with this method. [1]`,
      [r`M1 for \(\sin x(2\cos x - 1) = 0\) (1)`, r`A1 for \(x = 0\) and \(180^\circ\) (1)`, r`M1 for \(\cos x = \frac{1}{2}\) (1)`, r`A1 for \(60^\circ\) and \(300^\circ\), with no others (1)`, r`B1 for: \(\sin x\) can be 0, so the solutions \(0\) and \(180^\circ\) are lost (1)`],
      r`(a) \(2\sin x\cos x - \sin x = 0\), so \(\sin x(2\cos x - 1) = 0\). If \(\sin x = 0\), then \(x = 0\) or \(180^\circ\). If \(\cos x = \frac{1}{2}\), then \(x = 60^\circ\) or \(300^\circ\).
(b) \(\sin x\) can be zero, and we can't divide by zero. The method loses the solutions \(x = 0\) and \(x = 180^\circ\).`],
    ['P1.11', 3, r`The points \(A\), \(B\) and \(C\) have position vectors \(\mathbf{i} + 2\mathbf{j}\), \(5\mathbf{i} - \mathbf{j}\) and \(5\mathbf{i} + 4\mathbf{j}\). \(ABCD\) is a parallelogram.
(a) Find the position vector of \(D\). [2]
(b) Show that \(ABCD\) is a rhombus. [3]
(c) Find the area of \(ABCD\). [2]`,
      [r`M1 for \(\overrightarrow{AD} = \overrightarrow{BC} = 5\mathbf{j}\) (1)`, r`A1 for \(\mathbf{i} + 7\mathbf{j}\) (1)`, r`M1 for \(\overrightarrow{AB} = 4\mathbf{i} - 3\mathbf{j}\) and its length (1)`, r`A1 for \(|\overrightarrow{AB}| = 5\) and \(|\overrightarrow{BC}| = 5\) (1)`, r`A1 for the conclusion: a parallelogram with two next-door sides equal is a rhombus (1)`, r`M1 for a full method, e.g. base \(BC = 5\) and height 4 (1)`, r`A1 for 20 (1)`],
      r`(a) \(\overrightarrow{BC} = 5\mathbf{j}\), and \(\overrightarrow{AD}\) is the same vector. \(D\) is \(\mathbf{i} + 2\mathbf{j} + 5\mathbf{j} = \mathbf{i} + 7\mathbf{j}\).
(b) \(\overrightarrow{AB} = 4\mathbf{i} - 3\mathbf{j}\), so \(AB = \sqrt{16 + 9} = 5\). \(BC = 5\) too. A parallelogram with two next-door sides equal has all four sides equal, so it is a rhombus.
(c) \(BC\) is vertical with length 5. \(A\) is 4 units to the left of it. The area is \(5 \times 4 = 20\).`],
    ['P1.12', 3, r`\(f(x) = x^2 - 5x\)
(a) Prove, from first principles, that \(f'(x) = 2x - 5\). [3]
(b) Find an equation of the normal to the curve \(y = f(x)\) at the point where \(x = 4\). Give your answer in the form \(ax + by + c = 0\), where \(a\), \(b\) and \(c\) are integers. [4]`,
      [r`M1 for \(\frac{(x + h)^2 - 5(x + h) - (x^2 - 5x)}{h}\) (1)`, r`A1 for \(\frac{2xh + h^2 - 5h}{h} = 2x + h - 5\) (1)`, r`A1 for the limit as \(h \to 0\), written out, giving \(f'(x) = 2x - 5\) (1)`, r`B1 for the point \((4, -4)\) (1)`, r`M1 for the gradient 3 and the normal gradient \(-\frac{1}{3}\) (1)`, r`M1 for \(y + 4 = -\frac{1}{3}(x - 4)\) (1)`, r`A1 for \(x + 3y + 8 = 0\) (1)`],
      r`(a) \(f'(x) = \lim_{h \to 0}\frac{(x + h)^2 - 5(x + h) - (x^2 - 5x)}{h} = \lim_{h \to 0}\frac{2xh + h^2 - 5h}{h} = \lim_{h \to 0}(2x + h - 5) = 2x - 5\).
(b) At \(x = 4\), \(y = -4\) and the gradient is \(3\). The normal has gradient \(-\frac{1}{3}\): \(y + 4 = -\frac{1}{3}(x - 4)\). Multiply by 3: \(x + 3y + 8 = 0\).`],
    ['P1.13', 4, r`The curve \(C\) has equation \(y = x(x - 4)\).
(a) Explain why \(\int_0^5 x(x - 4)\,dx\) does not give the total area between \(C\), the x-axis and the line \(x = 5\), for \(0 \leq x \leq 5\). [1]
(b) Use integration to find the exact value of this total area. [5]`,
      [r`B1 for: part of the curve is below the x-axis (from 0 to 4), and that part of the integral is negative (1)`, r`M1 for \(\frac{x^3}{3} - 2x^2\) (1)`, r`M1 for using the limits 0 and 4 (1)`, r`A1 for \(-\frac{32}{3}\), so an area of \(\frac{32}{3}\) (1)`, r`A1 for \(\frac{7}{3}\) from the limits 4 and 5 (1)`, r`A1 for 13 (1)`],
      r`(a) Between \(x = 0\) and \(x = 4\) the curve is below the x-axis. That part of the integral is negative, so it takes away from the part above the axis.
(b) \(\int (x^2 - 4x)\,dx = \frac{x^3}{3} - 2x^2\). From 0 to 4: \(\frac{64}{3} - 32 = -\frac{32}{3}\), an area of \(\frac{32}{3}\). From 4 to 5: \(\left(\frac{125}{3} - 50\right) - \left(-\frac{32}{3}\right) = \frac{7}{3}\). The total is \(\frac{32}{3} + \frac{7}{3} = 13\).`],
    ['P1.14', 3, r`(a) Solve \(\log_2(x + 3) + \log_2(x - 4) = 3\). [4]
(b) The number of bacteria, \(N\), after \(t\) hours is modelled by \(N = ab^t\), where \(a\) and \(b\) are constants. When \(t = 3\), \(N = 500\). When \(t = 6\), \(N = 4000\). Find a complete equation for the model. [4]`,
      [r`M1 for one log: \(\log_2[(x + 3)(x - 4)] = 3\) (1)`, r`M1 for \((x + 3)(x - 4) = 8\) (1)`, r`A1 for \(x = 5\) and \(x = -4\) (1)`, r`A1 for \(x = 5\) only, because \(\log_2(x - 4)\) needs \(x > 4\) (1)`, r`M1 for dividing: \(b^3 = \frac{4000}{500} = 8\) (1)`, r`A1 for \(b = 2\) (1)`, r`M1 for \(a = \frac{500}{2^3}\) (1)`, r`A1 for \(N = 62.5 \times 2^t\) (1)`],
      r`(a) \(\log_2[(x + 3)(x - 4)] = 3\), so \(x^2 - x - 12 = 8\) and \(x^2 - x - 20 = 0\). Then \(x = 5\) or \(x = -4\). \(\log_2(x - 4)\) only exists for \(x > 4\), so \(x = 5\).
(b) \(ab^3 = 500\) and \(ab^6 = 4000\). Divide: \(b^3 = 8\), so \(b = 2\). Then \(a = 500 \div 8 = 62.5\). The model is \(N = 62.5 \times 2^t\).`],
    ['P2.1', 4, r`(a) Given that \(\frac{2x^2 + 9x + 11}{(x + 1)(x + 3)} \equiv A + \frac{B}{x + 1} + \frac{C}{x + 3}\), find the values of \(A\), \(B\) and \(C\). [4]
(b) Prove by contradiction that there is no largest odd number. [3]`,
      [r`B1 for \(A = 2\) (1)`, r`M1 for \(2x^2 + 9x + 11 \equiv A(x + 1)(x + 3) + B(x + 3) + C(x + 1)\) (1)`, r`A1 for \(B = 2\) (1)`, r`A1 for \(C = -1\) (1)`, r`M1 for assuming the opposite: there is a largest odd number, \(n\) (1)`, r`M1 for \(n + 2\), which is odd and larger than \(n\) (1)`, r`A1 for stating the contradiction and the conclusion (1)`],
      r`(a) The top and bottom have the same degree, so \(A = \frac{2}{1} = 2\). Put \(x = -1\): \(2 - 9 + 11 = 4 = 2B\), so \(B = 2\). Put \(x = -3\): \(18 - 27 + 11 = 2 = -2C\), so \(C = -1\).
(b) Assume that there is a largest odd number, \(n\). Then \(n + 2\) is also odd, and it is larger than \(n\). This contradicts the assumption that \(n\) is the largest. So there is no largest odd number.`],
    ['P2.2', 3, r`\(f(x) = 10 - 2|x - 3|\), \(x \in \mathbb{R}\)
(a) State the range of \(f\). [1]
(b) Solve \(f(x) = x + 1\). [4]
(c) The equation \(f(x) = k\) has two distinct roots. Write down the set of possible values of \(k\). [1]`,
      [r`B1 for \(f(x) \leq 10\) (1)`, r`M1 for \(10 - 2(x - 3) = x + 1\) (1)`, r`A1 for \(x = 5\) (1)`, r`M1 for \(10 + 2(x - 3) = x + 1\) (1)`, r`A1 for \(x = -3\) (1)`, r`B1 for \(k < 10\) (1)`],
      r`(a) \(|x - 3|\) is never negative, so \(f(x) \leq 10\).
(b) If \(x \geq 3\): \(10 - 2x + 6 = x + 1\), so \(x = 5\). If \(x < 3\): \(10 + 2x - 6 = x + 1\), so \(x = -3\). Both fit their condition, so both are solutions.
(c) The graph is an upside-down V with its highest point at \((3, 10)\). A horizontal line cuts it twice when it is below that point: \(k < 10\).`],
    ['P2.3', 3, r`Mia starts a job with a salary of £24 000 in year 1. Her salary goes up by 3% each year.
(a) Find her salary in year 5, to the nearest pound. [2]
(b) Find the first year in which her salary is more than £35 000. [3]
(c) Find the total that she earns in the first 10 years, to the nearest thousand pounds. [2]`,
      [r`M1 for \(24000 \times 1.03^4\) (1)`, r`A1 for £27 012 (1)`, r`M1 for \(24000 \times 1.03^{n - 1} > 35000\) (1)`, r`M1 for using logs: \(n - 1 > \frac{\log\left(\frac{35}{24}\right)}{\log 1.03} = 12.76...\) (1)`, r`A1 for year 14 (1)`, r`M1 for \(\frac{24000(1.03^{10} - 1)}{1.03 - 1}\) (1)`, r`A1 for £275 000 (1)`],
      r`(a) Year 5 is 4 increases after year 1: \(24000 \times 1.03^4 = 27012\), so £27 012.
(b) \(24000 \times 1.03^{n - 1} > 35000\), so \(n - 1 > \frac{\log\left(\frac{35}{24}\right)}{\log 1.03} = 12.76...\) and \(n > 13.76...\). The first year is year 14.
(c) \(S_{10} = \frac{24000(1.03^{10} - 1)}{0.03} = 275133\), so about £275 000.`],
    ['P2.4', 4, r`(a) Show that the first three terms, in ascending powers of \(x\), of the binomial expansion of \((8 - 3x)^{\frac{1}{3}}\) are \(2 - \frac{1}{4}x - \frac{1}{32}x^2\). [4]
(b) State the set of values of \(x\) for which the expansion is valid. [1]
(c) Use \(x = \frac{1}{3}\) in the expansion to find an estimate for \(\sqrt[3]{7}\), giving your answer to 4 decimal places. [2]`,
      [r`B1 for \(8^{\frac{1}{3}} = 2\) taken out: \(2\left(1 - \frac{3x}{8}\right)^{\frac{1}{3}}\) (1)`, r`M1 for \(1 + \frac{1}{3}\left(-\frac{3x}{8}\right) + \frac{\frac{1}{3}\left(-\frac{2}{3}\right)}{2}\left(-\frac{3x}{8}\right)^2\) (1)`, r`A1 for \(1 - \frac{x}{8} - \frac{x^2}{64}\) (1)`, r`A1 for multiplying by 2 to reach the given answer (1)`, r`B1 for \(|x| < \frac{8}{3}\) (1)`, r`M1 for putting in \(x = \frac{1}{3}\): \(2 - \frac{1}{12} - \frac{1}{288}\) (1)`, r`A1 for 1.9132 (1)`],
      r`(a) \((8 - 3x)^{\frac{1}{3}} = 2\left(1 - \frac{3x}{8}\right)^{\frac{1}{3}} = 2\left[1 + \frac{1}{3}\left(-\frac{3x}{8}\right) + \frac{\frac{1}{3}\left(-\frac{2}{3}\right)}{2}\left(\frac{9x^2}{64}\right)\right] = 2\left[1 - \frac{x}{8} - \frac{x^2}{64}\right] = 2 - \frac{1}{4}x - \frac{1}{32}x^2\).
(b) \(\left|\frac{3x}{8}\right| < 1\), so \(|x| < \frac{8}{3}\).
(c) When \(x = \frac{1}{3}\), \(8 - 3x = 7\). The estimate is \(2 - \frac{1}{12} - \frac{1}{288} = 1.9132\).`],
    ['P2.5', 4, r`A sector of a circle has radius \(r\) cm and angle \(\theta\) radians. The perimeter of the sector is 20 cm.
(a) Show that the area of the sector is \(A = 10r - r^2\). [3]
(b) Find the greatest possible area. [3]
(c) Find the value of \(\theta\) that gives this area. [1]`,
      [r`B1 for the perimeter: \(2r + r\theta = 20\) (1)`, r`M1 for \(A = \frac{1}{2}r^2\theta = \frac{1}{2}r(20 - 2r)\) (1)`, r`A1 for \(A = 10r - r^2\) with no errors (1)`, r`M1 for \(\frac{dA}{dr} = 10 - 2r = 0\), or for completing the square (1)`, r`A1 for \(r = 5\) (1)`, r`A1 for 25 cm² (1)`, r`B1 for \(\theta = 2\) (1)`],
      r`(a) The perimeter is two radii and the arc: \(2r + r\theta = 20\), so \(r\theta = 20 - 2r\). Then \(A = \frac{1}{2}r^2\theta = \frac{1}{2}r(20 - 2r) = 10r - r^2\).
(b) \(\frac{dA}{dr} = 10 - 2r = 0\), so \(r = 5\). \(\frac{d^2A}{dr^2} = -2\), so this is a maximum. \(A = 50 - 25 = 25\) cm².
(c) \(5\theta = 20 - 10\), so \(\theta = 2\) radians.`],
    ['P2.6', 4, r`(a) Show that the equation \(2\cot^2 x - 5\operatorname{cosec} x + 4 = 0\) can be written as \(2\operatorname{cosec}^2 x - 5\operatorname{cosec} x + 2 = 0\). [2]
(b) Hence solve, for \(0 < x < 360^\circ\), \(x \neq 180^\circ\), the equation \(2\cot^2 x - 5\operatorname{cosec} x + 4 = 0\). [4]`,
      [r`M1 for using \(\cot^2 x = \operatorname{cosec}^2 x - 1\) (1)`, r`A1 for reaching the given equation with no errors (1)`, r`M1 for \((2\operatorname{cosec} x - 1)(\operatorname{cosec} x - 2) = 0\) (1)`, r`B1 for rejecting \(\operatorname{cosec} x = \frac{1}{2}\) with a reason (1)`, r`M1 for \(\sin x = \frac{1}{2}\) (1)`, r`A1 for \(30^\circ\) and \(150^\circ\) only (1)`],
      r`(a) \(\cot^2 x = \operatorname{cosec}^2 x - 1\), so \(2(\operatorname{cosec}^2 x - 1) - 5\operatorname{cosec} x + 4 = 0\). This is \(2\operatorname{cosec}^2 x - 5\operatorname{cosec} x + 2 = 0\).
(b) \((2\operatorname{cosec} x - 1)(\operatorname{cosec} x - 2) = 0\). If \(\operatorname{cosec} x = \frac{1}{2}\), then \(\sin x = 2\), which is impossible. If \(\operatorname{cosec} x = 2\), then \(\sin x = \frac{1}{2}\), so \(x = 30^\circ\) or \(150^\circ\).`],
    ['P2.7', 4, r`The depth of water in a harbour, \(D\) metres, \(t\) hours after midnight, is modelled by \(D = 6 + 2\cos(30t)^\circ - 1.5\sin(30t)^\circ\).
(a) Write \(2\cos\theta^\circ - 1.5\sin\theta^\circ\) in the form \(R\cos(\theta + \alpha)^\circ\), where \(R > 0\) and \(0 < \alpha < 90\). Give \(\alpha\) to 2 decimal places. [3]
(b) Write down the greatest depth of the water. [1]
(c) Find the time of day when the water first reaches this depth, to the nearest minute. [3]`,
      [r`B1 for \(R = 2.5\) (1)`, r`M1 for \(\tan\alpha = \frac{1.5}{2}\) (1)`, r`A1 for \(\alpha = 36.87\) (1)`, r`B1 for 8.5 m (1)`, r`M1 for \(30t + 36.87 = 360\) (1)`, r`A1 for \(t = 10.77\) (1)`, r`A1 for 10:46 am (1)`],
      r`(a) \(R = \sqrt{2^2 + 1.5^2} = 2.5\). \(\tan\alpha = \frac{1.5}{2}\), so \(\alpha = 36.87\). This gives \(2.5\cos(\theta + 36.87)^\circ\).
(b) The greatest value of cos is 1, so the greatest depth is \(6 + 2.5 = 8.5\) m.
(c) The cos is 1 when \(30t + 36.87 = 360\) (0 would give a negative time). So \(t = 10.77\) hours. \(0.77 \times 60 = 46\), so the time is 10:46 am. Give a time of day, not a number of hours.`],
    ['P2.8', 4, r`The curve \(C\) has parametric equations \(x = 2\sin t\), \(y = \cos 2t\), \(0 \leq t \leq \frac{\pi}{2}\).
(a) Show that a Cartesian equation of \(C\) is \(y = 1 - \frac{x^2}{2}\). [3]
(b) State the values of \(x\) for which this equation gives \(C\). [1]
(c) State the range of values of \(y\) on \(C\). [1]`,
      [r`M1 for \(\cos 2t = 1 - 2\sin^2 t\) (1)`, r`M1 for \(\sin t = \frac{x}{2}\) (1)`, r`A1 for \(y = 1 - 2\left(\frac{x}{2}\right)^2 = 1 - \frac{x^2}{2}\) (1)`, r`B1 for \(0 \leq x \leq 2\) (1)`, r`B1 for \(-1 \leq y \leq 1\) (1)`],
      r`(a) \(y = \cos 2t = 1 - 2\sin^2 t\). As \(\sin t = \frac{x}{2}\), \(y = 1 - 2 \times \frac{x^2}{4} = 1 - \frac{x^2}{2}\).
(b) From \(t = 0\) to \(\frac{\pi}{2}\), \(\sin t\) goes from 0 to 1, so \(0 \leq x \leq 2\). It is only part of the parabola.
(c) \(2t\) goes from 0 to \(\pi\), so \(\cos 2t\) goes from 1 to \(-1\): \(-1 \leq y \leq 1\).`],
    ['P2.9', 4, r`(a) Oil spreads on water in the shape of a circle. The area of the circle grows at a steady rate of 12 m² per minute. Find the rate at which the radius is growing when the radius is 3 m. Give your answer to 3 significant figures. [4]
(b) The curve \(C\) has equation \(y = \frac{\ln x}{x^2}\), \(x > 0\). Find the exact coordinates of the stationary point of \(C\). [5]`,
      [r`B1 for \(\frac{dA}{dr} = 2\pi r\) (1)`, r`M1 for the chain rule: \(\frac{dr}{dt} = \frac{dr}{dA} \times \frac{dA}{dt}\) (1)`, r`M1 for \(\frac{12}{2\pi \times 3}\) (1)`, r`A1 for 0.637 metres per minute, with units (1)`, r`M1 for the quotient rule (1)`, r`A1 for \(\frac{dy}{dx} = \frac{x - 2x\ln x}{x^4}\) (1)`, r`M1 for \(1 - 2\ln x = 0\) (1)`, r`A1 for \(x = e^{\frac{1}{2}}\) (1)`, r`A1 for \(y = \frac{1}{2e}\) (1)`],
      r`(a) \(A = \pi r^2\), so \(\frac{dA}{dr} = 2\pi r\). \(\frac{dr}{dt} = \frac{dA}{dt} \div \frac{dA}{dr} = \frac{12}{2\pi \times 3} = 0.637\) metres per minute.
(b) \(\frac{dy}{dx} = \frac{x^2 \times \frac{1}{x} - 2x\ln x}{x^4} = \frac{1 - 2\ln x}{x^3}\). This is 0 when \(\ln x = \frac{1}{2}\), so \(x = e^{\frac{1}{2}}\). Then \(y = \frac{\frac{1}{2}}{e} = \frac{1}{2e}\). The point is \(\left(e^{\frac{1}{2}}, \frac{1}{2e}\right)\).`],
    ['P2.10', 3, r`The equation \(x = 2 + e^{-x}\) has one root, \(\alpha\).
(a) Use the iteration \(x_{n+1} = 2 + e^{-x_n}\) with \(x_0 = 2\) to find \(x_1\), \(x_2\) and \(x_3\), giving each to 4 decimal places. [3]
(b) By considering a change of sign of \(f(x) = x - 2 - e^{-x}\) in a suitable interval, prove that \(\alpha = 2.120\) to 3 decimal places. [3]`,
      [r`M1 for \(x_1 = 2 + e^{-2}\) (1)`, r`A1 for \(x_1 = 2.1353\) (1)`, r`A1 for \(x_2 = 2.1182\) and \(x_3 = 2.1202\) (1)`, r`M1 for choosing the interval from 2.1195 to 2.1205 (1)`, r`A1 for \(f(2.1195) = -0.0006\) and \(f(2.1205) = 0.0005\) (1)`, r`A1 for the full reason: the sign changes and \(f\) is continuous, so \(2.1195 < \alpha < 2.1205\) and \(\alpha = 2.120\) (1)`],
      r`(a) \(x_1 = 2 + e^{-2} = 2.1353\), \(x_2 = 2.1182\) and \(x_3 = 2.1202\).
(b) \(f(2.1195) = -0.0006\) and \(f(2.1205) = 0.0005\). The sign changes and \(f\) is continuous, so the root is between 2.1195 and 2.1205. Every number in this interval rounds to 2.120, so \(\alpha = 2.120\) to 3 decimal places.`],
    ['P2.11', 4, r`(a) Show that \(\int_1^e x^2\ln x\,dx = \frac{2e^3 + 1}{9}\). [4]
(b) Given that \(\frac{x + 7}{(x + 1)(x + 3)} \equiv \frac{3}{x + 1} - \frac{2}{x + 3}\), show that \(\int_0^1 \frac{x + 7}{(x + 1)(x + 3)}\,dx = \ln\frac{9}{2}\). [4]`,
      [r`M1 for parts with \(u = \ln x\) and \(\frac{dv}{dx} = x^2\) (1)`, r`A1 for \(\frac{x^3}{3}\ln x - \int \frac{x^2}{3}\,dx\) (1)`, r`M1 for \(\frac{x^3}{3}\ln x - \frac{x^3}{9}\) and using the limits (1)`, r`A1 for \(\frac{e^3}{3} - \frac{e^3}{9} + \frac{1}{9}\) leading to the given answer (1)`, r`M1 for \(3\ln|x + 1| - 2\ln|x + 3|\) (1)`, r`M1 for the limits: \((3\ln 2 - 2\ln 4) - (0 - 2\ln 3)\) (1)`, r`M1 for using the laws of logs to make one log (1)`, r`A1 for \(\ln\frac{8 \times 9}{16} = \ln\frac{9}{2}\) (1)`],
      r`(a) Let \(u = \ln x\) and \(\frac{dv}{dx} = x^2\). The integral is \(\left[\frac{x^3}{3}\ln x\right]_1^e - \int_1^e \frac{x^2}{3}\,dx = \frac{e^3}{3} - \left[\frac{x^3}{9}\right]_1^e = \frac{e^3}{3} - \frac{e^3}{9} + \frac{1}{9} = \frac{2e^3 + 1}{9}\).
(b) \(\left[3\ln|x + 1| - 2\ln|x + 3|\right]_0^1 = (3\ln 2 - 2\ln 4) - (3\ln 1 - 2\ln 3) = \ln 8 - \ln 16 + \ln 9 = \ln\frac{9}{2}\).`],
    ['P2.12', 4, r`Relative to a fixed origin, \(A\) is the point \((2, -1, 3)\) and \(B\) is the point \((6, 3, 5)\).
(a) Find a unit vector in the direction of \(\overrightarrow{AB}\). [3]
(b) \(ABC\) is a straight line, with \(AB : BC = 2 : 1\). Find the coordinates of \(C\). [2]
(c) The point \(P\) has coordinates \((p, 1, 1)\), and \(AP = 3\). Find the two possible values of \(p\). [2]`,
      [r`M1 for \(\overrightarrow{AB} = 4\mathbf{i} + 4\mathbf{j} + 2\mathbf{k}\) (1)`, r`M1 for \(|\overrightarrow{AB}| = \sqrt{16 + 16 + 4} = 6\) (1)`, r`A1 for \(\frac{1}{3}(2\mathbf{i} + 2\mathbf{j} + \mathbf{k})\) (1)`, r`M1 for \(\overrightarrow{BC} = \frac{1}{2}\overrightarrow{AB}\) (1)`, r`A1 for \((8, 5, 6)\) (1)`, r`M1 for \((p - 2)^2 + 2^2 + (-2)^2 = 9\) (1)`, r`A1 for \(p = 1\) and \(p = 3\) (1)`],
      r`(a) \(\overrightarrow{AB} = 4\mathbf{i} + 4\mathbf{j} + 2\mathbf{k}\) and its length is \(\sqrt{36} = 6\). The unit vector is \(\frac{1}{6}(4\mathbf{i} + 4\mathbf{j} + 2\mathbf{k}) = \frac{1}{3}(2\mathbf{i} + 2\mathbf{j} + \mathbf{k})\).
(b) \(\overrightarrow{BC}\) is half of \(\overrightarrow{AB}\): \(2\mathbf{i} + 2\mathbf{j} + \mathbf{k}\). Add it to \(B\): \(C\) is \((8, 5, 6)\).
(c) \((p - 2)^2 + 4 + 4 = 9\), so \((p - 2)^2 = 1\). Then \(p = 1\) or \(p = 3\).`],
    ['S1.1', 2, r`Priya uses the large data set to study the daily total rainfall at one UK weather station from May to October. She takes the data for every 6th day, starting from a day chosen at random from the first six.
(a) Name this sampling method. [1]
(b) Some of the values are "tr". Explain what this means, and what Priya should do before she finds the mean. [2]
(c) Explain why her sample may have fewer values than she planned. [1]
(d) Give a reason why her results can't be used to describe the rainfall in the UK for the whole year. [1]`,
      [r`B1 for systematic sampling (1)`, r`B1 for: a trace, meaning less than 0.05 mm of rain (1)`, r`B1 for: change each "tr" to a number, such as 0 (or 0.025), before finding the mean (1)`, r`B1 for: some days may have no data, shown as "n/a" (1)`, r`B1 for: only May to October is covered, or only one place is used (1)`],
      r`(a) Systematic sampling: she takes values at a regular interval from a random start.
(b) "tr" means a trace of rain, less than 0.05 mm. It isn't a number, so she should change it to a number such as 0 before she finds the mean.
(c) Some days have no reading ("n/a"), so those values are missing.
(d) The data only cover May to October, so they leave out the winter. One station is also not typical of the whole UK.`],
    ['S1.2', 3, r`(a) A group of 12 students has a mean mark of 64. Another group of 18 students has a mean mark of 59. Find the mean mark of all 30 students. [2]
(b) The marks, \(x\), in another class of 25 students are coded using \(y = \frac{x - 50}{5}\). The coded data have mean 2.4 and standard deviation 1.6. Find the mean and the standard deviation of \(x\). [3]
(c) A new student joins the class in part (b) and scores exactly the mean mark. Explain what happens to the standard deviation. [2]`,
      [r`M1 for \(\frac{12 \times 64 + 18 \times 59}{30}\) (1)`, r`A1 for 61 (1)`, r`M1 for \(\bar{x} = 5 \times 2.4 + 50\) (1)`, r`A1 for a mean of 62 (1)`, r`B1 for a standard deviation of \(5 \times 1.6 = 8\) (1)`, r`B1 for: it decreases (1)`, r`B1 for: the new mark adds nothing to the total spread from the mean, but the spread is now shared between more people (1)`],
      r`(a) \(\frac{768 + 1062}{30} = 61\). Don't just take the mean of 64 and 59, because the groups have different sizes.
(b) \(\bar{x} = 5 \times 2.4 + 50 = 62\). Taking away 50 doesn't change the spread, so the standard deviation is \(5 \times 1.6 = 8\).
(c) The mean stays the same. The new mark is at the mean, so it adds nothing to the sum of the squared differences. That sum is now divided by 26 and not 25, so the standard deviation goes down.`],
    ['S1.3', 3, r`The masses, in kg, of the dogs at a shelter have lower quartile 24, median 29 and upper quartile 36. The three lightest dogs have masses 3, 8 and 13. The heaviest dog has mass 52. An outlier is a value more than \(1.5\) times the interquartile range below the lower quartile or above the upper quartile.
(a) Show that there is only one outlier. [4]
(b) A box plot is drawn for these data. State the values at the ends of the two whiskers. [1]
(c) Describe the skewness of the masses between the quartiles. Give figures to support your answer. [2]`,
      [r`M1 for the interquartile range: \(36 - 24 = 12\) (1)`, r`A1 for the lower limit \(24 - 18 = 6\) (1)`, r`A1 for the upper limit \(36 + 18 = 54\) (1)`, r`A1 for: 3 is below 6, but 8 is above 6 and 52 is below 54, so 3 is the only outlier (1)`, r`B1 for 8 and 52 (1)`, r`M1 for \(36 - 29 = 7\) and \(29 - 24 = 5\) (1)`, r`A1 for positive skew (1)`],
      r`(a) The interquartile range is 12, and \(1.5 \times 12 = 18\). The limits are \(24 - 18 = 6\) and \(36 + 18 = 54\). 3 is below 6, so it is an outlier. 8 is above 6 and 52 is below 54, so these are not. 3 is the only outlier.
(b) The whiskers end at 8 and 52. The outlier, 3, is marked with a cross.
(c) \(Q_3 - Q_2 = 7\) and \(Q_2 - Q_1 = 5\). As \(7 > 5\), the skew is positive.`],
    ['S1.4', 3, r`The height, \(h\) m, and the girth (distance round the trunk), \(g\) cm, of some trees are recorded. The girths are from 20 cm to 80 cm. The equation of the regression line of \(h\) on \(g\) is \(h = 1.8 + 0.15g\).
(a) Interpret the value 0.15 in this context. [1]
(b) Estimate the height of a tree with a girth of 0.6 m. [2]
(c) Comment on using the line for a tree with a girth of 2 m. [1]
(d) A student uses the line to estimate the girth of a tree of height 9 m. Explain why this is not suitable. [1]`,
      [r`B1 for: the height goes up by 0.15 m for each extra 1 cm of girth (1)`, r`M1 for changing 0.6 m to 60 cm (1)`, r`A1 for 10.8 m (1)`, r`B1 for: 200 cm is outside the data (20 to 80 cm), so this is extrapolation and is not reliable (1)`, r`B1 for: a regression line of \(h\) on \(g\) should only be used to estimate \(h\) from \(g\) (1)`],
      r`(a) For each extra 1 cm of girth, the height goes up by 0.15 m on average.
(b) The line uses centimetres, and 0.6 m is 60 cm. \(h = 1.8 + 0.15 \times 60 = 10.8\) m.
(c) 2 m is 200 cm. This is far outside the data, so it is extrapolation and the estimate is not reliable.
(d) The line is for \(h\) on \(g\). It should be used to estimate the height from the girth, not the girth from the height.`],
    ['S1.5', 3, r`In a group of 40 people, 22 drink tea, 18 drink coffee and 9 drink both.
(a) Find the probability that a person chosen at random drinks neither. [2]
(b) Determine whether drinking tea and drinking coffee are independent in this group. [3]
(c) Two people are chosen at random from the group. Find the probability that they both drink neither. [2]`,
      [r`M1 for \(40 - (22 + 18 - 9)\) (1)`, r`A1 for \(\frac{9}{40}\) (1)`, r`M1 for \(P(T) \times P(C) = 0.55 \times 0.45\) (1)`, r`A1 for \(0.2475\) and \(P(T \cap C) = 0.225\) (1)`, r`A1 for: these are not equal, so they are not independent (1)`, r`M1 for \(\frac{9}{40} \times \frac{8}{39}\) (1)`, r`A1 for \(\frac{3}{65}\) (1)`],
      r`(a) \(22 + 18 - 9 = 31\) people drink at least one, so 9 drink neither. The probability is \(\frac{9}{40}\).
(b) \(P(T) \times P(C) = \frac{22}{40} \times \frac{18}{40} = 0.2475\). \(P(T \cap C) = \frac{9}{40} = 0.225\). These are not equal, so drinking tea and drinking coffee are not independent.
(c) The second person is chosen from the 39 who are left: \(\frac{9}{40} \times \frac{8}{39} = \frac{3}{65}\).`],
    ['S1.6', 4, r`A spinner lands on red with probability 0.2. Sam spins it until it lands on red, or until he has spun it 4 times. The random variable \(S\) is the number of times that he spins it.
(a) Find \(P(S = 3)\). [2]
(b) Explain why \(P(S = 4) = 0.8^3\). [1]
(c) Write out the probability distribution of \(S\) as a table or list. [2]
(d) Find \(P(S \geq 3)\). [1]`,
      [r`M1 for \(0.8^2 \times 0.2\) (1)`, r`A1 for 0.128 (1)`, r`B1 for: he makes a 4th spin whenever the first 3 are not red, and he stops then, whatever it lands on (1)`, r`B1 for \(P(S = 1) = 0.2\) and \(P(S = 2) = 0.16\) (1)`, r`B1 for \(P(S = 3) = 0.128\) and \(P(S = 4) = 0.512\) (1)`, r`B1 for 0.64 (1)`],
      r`(a) Not red, not red, then red: \(0.8 \times 0.8 \times 0.2 = 0.128\).
(b) He spins a 4th time whenever the first 3 spins are not red. He then stops, red or not. So \(P(S = 4) = 0.8^3 = 0.512\).
(c) \(P(S = 1) = 0.2\), \(P(S = 2) = 0.16\), \(P(S = 3) = 0.128\) and \(P(S = 4) = 0.512\). They add up to 1.
(d) \(0.128 + 0.512 = 0.64\).`],
    ['S1.7', 3, r`A shop says that 25% of its customers pay in cash. The owner thinks that the proportion is higher. In a random sample of 20 customers, 9 pay in cash.
(a) Stating your hypotheses clearly, test the owner's belief at the 5% level of significance. [5]
(b) Given that the critical region for this test is \(X \geq 9\), write down the actual significance level of the test. [1]`,
      [r`B1 for \(H_0: p = 0.25\) and \(H_1: p > 0.25\) (1)`, r`M1 for \(X \sim B(20, 0.25)\) and finding \(P(X \geq 9)\) (1)`, r`A1 for 0.0409 (1)`, r`M1 for comparing with 0.05 and rejecting \(H_0\) (1)`, r`A1 for a conclusion in context: there is evidence that the proportion of customers who pay in cash is higher than 25% (1)`, r`B1 for 4.09% (1)`],
      r`(a) Let \(p\) be the proportion of customers who pay in cash. \(H_0: p = 0.25\), \(H_1: p > 0.25\). If \(H_0\) is true, \(X \sim B(20, 0.25)\). \(P(X \geq 9) = 1 - P(X \leq 8) = 1 - 0.9591 = 0.0409\). This is less than 0.05, so reject \(H_0\). There is evidence that the proportion of customers who pay in cash is higher than 25%.
(b) It is \(P(X \geq 9) = 0.0409\), which is 4.09%.`],
    ['S1.8', 2, r`A parachutist falls straight down at a constant 6 m s⁻¹ when there is no wind. A wind then blows horizontally at 9 km h⁻¹. The parachutist is modelled as a particle.
(a) State what it means to model the parachutist as a particle. [1]
(b) Show that the speed of the wind is 2.5 m s⁻¹. [1]
(c) Find the speed of the parachutist in the wind. [2]
(d) Find the angle that the path makes with the vertical, to 1 decimal place. [2]`,
      [r`B1 for: the size (or shape) is ignored, and the mass acts at one point (1)`, r`B1 for \(9 \times 1000 \div 3600 = 2.5\) (1)`, r`M1 for \(\sqrt{6^2 + 2.5^2}\) (1)`, r`A1 for 6.5 m s⁻¹ (1)`, r`M1 for \(\tan\theta = \frac{2.5}{6}\) (1)`, r`A1 for \(22.6^\circ\) (1)`],
      r`(a) The size of the parachutist is ignored, and all the mass acts at one point.
(b) \(9\) km h⁻¹ \(= \frac{9 \times 1000}{3600} = 2.5\) m s⁻¹.
(c) The two velocities are at right angles, so the speed is \(\sqrt{6^2 + 2.5^2} = 6.5\) m s⁻¹.
(d) \(\tan\theta = \frac{2.5}{6}\), so \(\theta = 22.6^\circ\).`],
    ['S1.9', 3, r`A box is dropped from rest from a hovering helicopter. It falls freely for 2 s. Its parachute then opens, and it slows down at a constant 1.4 m s⁻² for 8 s until it hits the ground. Use \(g = 9.8\) m s⁻².
(a) Find the speed of the box when the parachute opens. [1]
(b) Find the speed of the box when it hits the ground. [2]
(c) Find the height of the helicopter above the ground. [3]`,
      [r`B1 for \(9.8 \times 2 = 19.6\) m s⁻¹ (1)`, r`M1 for \(v = 19.6 - 1.4 \times 8\) (1)`, r`A1 for 8.4 m s⁻¹ (1)`, r`M1 for \(\frac{1}{2} \times 2 \times 19.6 = 19.6\) (1)`, r`M1 for \(\frac{19.6 + 8.4}{2} \times 8 = 112\) (1)`, r`A1 for 132 m or 130 m (1)`],
      r`(a) \(v = 0 + 9.8 \times 2 = 19.6\) m s⁻¹.
(b) It slows down, so the acceleration is negative: \(v = 19.6 - 1.4 \times 8 = 8.4\) m s⁻¹.
(c) Free fall: \(\frac{1}{2} \times 2 \times 19.6 = 19.6\) m. With the parachute: \(\frac{19.6 + 8.4}{2} \times 8 = 112\) m. The total is 131.6 m. We used \(g = 9.8\), so give 132 m or 130 m.`],
    ['S1.10', 4, r`A particle of mass 2 kg is acted on by two forces only, \((3\mathbf{i} - 2\mathbf{j})\) N and \((c\mathbf{i} + 5\mathbf{j})\) N, where \(c\) is a positive constant. The acceleration of the particle has magnitude 2.5 m s⁻².
(a) Show that \(c = 1\). [5]
(b) Find the angle between the acceleration and the vector \(\mathbf{i}\), to 1 decimal place. [2]`,
      [r`M1 for adding the forces: \((3 + c)\mathbf{i} + 3\mathbf{j}\) (1)`, r`M1 for the size of the total force: \(2 \times 2.5 = 5\) (1)`, r`M1 for \((3 + c)^2 + 3^2 = 5^2\) (1)`, r`A1 for \(3 + c = \pm 4\) (1)`, r`A1 for \(c = 1\), with \(c = -7\) rejected because \(c\) is positive (1)`, r`M1 for \(\tan\theta = \frac{3}{4}\) (1)`, r`A1 for \(36.9^\circ\) (1)`],
      r`(a) The total force is \((3 + c)\mathbf{i} + 3\mathbf{j}\). Its size is \(ma = 2 \times 2.5 = 5\) N. So \((3 + c)^2 + 9 = 25\) and \(3 + c = \pm 4\). This gives \(c = 1\) or \(c = -7\). As \(c\) is positive, \(c = 1\).
(b) The total force is \(4\mathbf{i} + 3\mathbf{j}\), and the acceleration is in the same direction. \(\tan\theta = \frac{3}{4}\), so \(\theta = 36.9^\circ\).`],
    ['S1.11', 4, r`A particle moves in a straight line. At time \(t\) seconds its velocity is \(v\) m s⁻¹, where \(v = t^2 - 8t + 7\), \(0 \leq t \leq 8\).
(a) Find the times when the particle is at rest. [2]
(b) Find the greatest speed of the particle. [3]
(c) Find the distance that it travels between the two times in part (a). [3]`,
      [r`M1 for \(t^2 - 8t + 7 = 0\) (1)`, r`A1 for \(t = 1\) and \(t = 7\) (1)`, r`M1 for \(\frac{dv}{dt} = 2t - 8 = 0\), so \(t = 4\) (1)`, r`A1 for \(v = -9\) (1)`, r`A1 for a greatest speed of 9 m s⁻¹, after checking that the speed is 7 at both ends (1)`, r`M1 for \(\frac{t^3}{3} - 4t^2 + 7t\) (1)`, r`M1 for using the limits 1 and 7 (1)`, r`A1 for 36 m (1)`],
      r`(a) \((t - 1)(t - 7) = 0\), so \(t = 1\) and \(t = 7\).
(b) \(\frac{dv}{dt} = 2t - 8 = 0\) when \(t = 4\), and then \(v = 16 - 32 + 7 = -9\). At \(t = 0\) and \(t = 8\), \(v = 7\). Speed has no sign, so the greatest speed is 9 m s⁻¹.
(c) \(\left[\frac{t^3}{3} - 4t^2 + 7t\right]_1^7 = -\frac{98}{3} - \frac{10}{3} = -36\). The particle moves backwards all the way, so the distance is 36 m.`],
    ['S2.1', 4, r`The mass, \(m\) kg, and the length, \(x\) m, of some fish are modelled by \(m = kx^n\), where \(k\) and \(n\) are constants. The regression line of \(\log_{10} m\) on \(\log_{10} x\) is \(\log_{10} m = 0.6 + 2.9\log_{10} x\).
(a) Find the value of \(n\) and the value of \(k\), giving \(k\) to 3 significant figures. [3]
(b) Use the model to estimate the mass of a fish of length 0.5 m. [2]
(c) The product moment correlation coefficient between \(\log_{10} x\) and \(\log_{10} m\) is 0.98. Explain what this tells you about the model. [1]`,
      [r`M1 for \(\log_{10} m = \log_{10} k + n\log_{10} x\) (1)`, r`A1 for \(n = 2.9\) (1)`, r`A1 for \(k = 10^{0.6} = 3.98\) (1)`, r`M1 for \(3.98 \times 0.5^{2.9}\) (1)`, r`A1 for 0.533 or 0.53 kg (1)`, r`B1 for: 0.98 is close to 1, so the logs are close to a straight line and the model is suitable (1)`],
      r`(a) Taking logs, \(\log_{10} m = \log_{10} k + n\log_{10} x\). So \(n = 2.9\) and \(k = 10^{0.6} = 3.98\).
(b) \(m = 3.98 \times 0.5^{2.9} = 0.533\) kg.
(c) 0.98 is close to 1, so the points for the logs lie close to a straight line. This means that \(m = kx^n\) is a suitable model.`],
    ['S2.2', 4, r`The events \(C\) and \(S\) are independent, with \(P(C) = 0.6\) and \(P(S) = 0.3\).
(a) Find \(P(C \cap S)\). [1]
(b) Find the probability that exactly one of \(C\) and \(S\) occurs. [2]
(c) Given that exactly one of them occurs, find the probability that it is \(C\). [2]`,
      [r`B1 for \(0.18\) (1)`, r`M1 for \(0.6 \times 0.7 + 0.4 \times 0.3\) (1)`, r`A1 for 0.54 (1)`, r`M1 for \(\frac{0.42}{0.54}\) (1)`, r`A1 for \(\frac{7}{9}\) (1)`],
      r`(a) They are independent, so \(P(C \cap S) = 0.6 \times 0.3 = 0.18\).
(b) \(C\) but not \(S\): \(0.6 \times 0.7 = 0.42\). \(S\) but not \(C\): \(0.4 \times 0.3 = 0.12\). The total is 0.54.
(c) \(\frac{0.42}{0.54} = \frac{7}{9}\). Divide by the probability of what you are told has happened.`],
    ['S2.3', 4, r`(a) 30% of the people who buy a ticket online also buy insurance. In a random sample of 200 people who buy a ticket online, use a normal approximation to find the probability that at least 70 buy insurance. [5]
(b) A machine fills bags with sugar. The mass in a bag is normally distributed with standard deviation 8 g. The mean should be 500 g. A random sample of 16 bags has a mean mass of 496 g. Stating your hypotheses clearly, test at the 5% level of significance whether the mean mass is less than 500 g. [4]`,
      [r`B1 for a mean of 60 (1)`, r`B1 for a variance of \(200 \times 0.3 \times 0.7 = 42\) (1)`, r`M1 for the continuity correction: \(P(Y > 69.5)\) (1)`, r`M1 for \(z = \frac{69.5 - 60}{\sqrt{42}} = 1.466\) (1)`, r`A1 for 0.0713 (1)`, r`B1 for \(H_0: \mu = 500\) and \(H_1: \mu < 500\) (1)`, r`M1 for using \(\bar{X} \sim N\left(500, \frac{8^2}{16}\right)\) (1)`, r`A1 for \(P(\bar{X} < 496) = 0.0228\) (1)`, r`A1 for: \(0.0228 < 0.05\), so reject \(H_0\); there is evidence that the mean mass is less than 500 g (1)`],
      r`(a) \(X \sim B(200, 0.3)\) is close to \(Y \sim N(60, 42)\). \(P(X \geq 70) \approx P(Y > 69.5) = P\left(Z > \frac{9.5}{\sqrt{42}}\right) = P(Z > 1.466) = 0.0713\).
(b) \(H_0: \mu = 500\), \(H_1: \mu < 500\). If \(H_0\) is true, \(\bar{X} \sim N(500, 2^2)\). \(P(\bar{X} < 496) = P(Z < -2) = 0.0228\). This is less than 0.05, so reject \(H_0\). There is evidence that the mean mass of sugar in a bag is less than 500 g.`],
    ['S2.4', 3, r`A uniform plank \(AB\) has length 5 m and mass 30 kg. It rests horizontally on supports at \(A\) and at \(C\), where \(AC = 4\) m. A child of mass \(m\) kg stands on the plank at \(B\), and the plank is on the point of tilting about \(C\).
(a) State the size of the reaction at \(A\), giving a reason. [1]
(b) Find the value of \(m\). [3]
(c) Find the reaction at \(C\), using \(g = 9.8\) m s⁻². [2]
(d) State how you have used the fact that the plank is uniform. [1]`,
      [r`B1 for: 0, because the plank is about to lift off the support at \(A\) (1)`, r`M1 for taking moments about \(C\) (1)`, r`A1 for \(30g \times 1.5 = mg \times 1\) (1)`, r`A1 for \(m = 45\) (1)`, r`M1 for \(R_C = 30g + 45g\) (1)`, r`A1 for 735 N or 740 N (1)`, r`B1 for: the weight of the plank acts at its midpoint, 2.5 m from \(A\) (1)`],
      r`(a) The reaction at \(A\) is 0, because the plank is about to lift off that support.
(b) The weight of the plank acts 2.5 m from \(A\), which is 1.5 m from \(C\). \(B\) is 1 m from \(C\). Moments about \(C\): \(30g \times 1.5 = mg \times 1\), so \(m = 45\).
(c) \(R_C = 30g + 45g = 75 \times 9.8 = 735\) N.
(d) The weight of the plank acts at its midpoint.`],
    ['S2.5', 5, r`A block \(P\) of mass 4 kg is on a rough horizontal table. A light inextensible string joins \(P\) to a ball \(Q\) of mass 3 kg. The string passes over a small smooth pulley at the edge of the table, and \(Q\) hangs freely 1.4 m above the floor. The coefficient of friction between \(P\) and the table is 0.25. The system is released from rest. Use \(g = 9.8\) m s⁻².
(a) Find the acceleration of \(Q\) as it falls. [4]
(b) Find the tension in the string. [2]
(c) \(Q\) hits the floor and does not bounce. \(P\) does not reach the pulley. Find the further distance that \(P\) moves before it stops. [4]`,
      [r`B1 for friction \(0.25 \times 4g = g\) (1)`, r`M1 for \(3g - T = 3a\) (1)`, r`M1 for \(T - g = 4a\) (1)`, r`A1 for \(a = 2.8\) m s⁻² (1)`, r`M1 for putting \(a\) into one of the equations (1)`, r`A1 for 21 N (1)`, r`M1 for \(v^2 = 2 \times 2.8 \times 1.4 = 7.84\) (1)`, r`M1 for a new acceleration once the string is slack: \(-0.25g = -2.45\) (1)`, r`M1 for \(0 = 7.84 - 2 \times 2.45 \times s\) (1)`, r`A1 for 1.6 m (1)`],
      r`(a) \(R = 4g\), so friction is \(0.25 \times 4g = g\). For \(Q\): \(3g - T = 3a\). For \(P\): \(T - g = 4a\). Add them: \(2g = 7a\), so \(a = 2.8\) m s⁻².
(b) \(T = 3g - 3a = 29.4 - 8.4 = 21\) N.
(c) When \(Q\) hits the floor, \(v^2 = 2 \times 2.8 \times 1.4 = 7.84\). The string is now slack, so only friction acts on \(P\): \(-g = 4a\) and \(a = -2.45\). Then \(0 = 7.84 - 4.9s\), so \(s = 1.6\) m.`],
    ['S2.6', 4, r`A ball is hit from a point 15 m above horizontal ground. Its initial speed is 20 m s⁻¹ at \(30^\circ\) above the horizontal. The ball is modelled as a particle moving freely under gravity, with \(g = 9.8\) m s⁻².
(a) Find the time that the ball takes to reach the ground. [4]
(b) Find the horizontal distance that the ball travels. [2]
(c) Give one limitation of the model that could affect your answers. [1]`,
      [r`B1 for the upward speed \(20\sin 30^\circ = 10\) (1)`, r`M1 for \(-15 = 10t - 4.9t^2\), with the signs right (1)`, r`M1 for solving the quadratic (1)`, r`A1 for 3.05 s or 3.0 s (1)`, r`M1 for \(20\cos 30^\circ \times t\) (1)`, r`A1 for 52.8 m or 53 m (1)`, r`B1 for a clear limitation, e.g. it ignores air resistance (1)`],
      r`(a) Take up as positive. The upward speed is \(20\sin 30^\circ = 10\) and the ball ends 15 m lower: \(-15 = 10t - 4.9t^2\). So \(4.9t^2 - 10t - 15 = 0\) and \(t = \frac{10 + \sqrt{394}}{9.8} = 3.05\) s.
(b) \(20\cos 30^\circ \times 3.046 = 52.8\) m. Use the full time, not a rounded one.
(c) The model ignores air resistance, which would slow the ball down.`],
    ['S2.7', 4, r`A particle of mass 3 kg is on a rough plane inclined at \(25^\circ\) to the horizontal. The coefficient of friction is 0.3. A force of \(P\) newtons acts up the plane, parallel to a line of greatest slope. The particle is on the point of moving up the plane. Use \(g = 9.8\) m s⁻².
(a) Find the value of \(P\), to 3 significant figures. [5]
(b) The force \(P\) is now removed. Determine whether the particle slides down the plane. [3]`,
      [r`M1 for \(R = 3g\cos 25^\circ\) (1)`, r`A1 for \(R = 26.6...\) (1)`, r`M1 for friction \(0.3R\) acting down the plane (1)`, r`M1 for \(P = 3g\sin 25^\circ + 0.3R\) (1)`, r`A1 for 20.4 (1)`, r`B1 for the weight down the plane: \(3g\sin 25^\circ = 12.4\) N (1)`, r`M1 for comparing it with the greatest friction, 7.99 N (1)`, r`A1 for: \(12.4 > 7.99\), so it slides (1)`],
      r`(a) \(R = 3 \times 9.8 \times \cos 25^\circ = 26.65\). The particle is about to move up, so friction acts down the plane: \(0.3 \times 26.65 = 7.99\). \(P = 3g\sin 25^\circ + 7.99 = 12.43 + 7.99 = 20.4\).
(b) The weight pulls it down the plane with 12.4 N. Friction can be at most 7.99 N. As \(12.4 > 7.99\), the particle slides down.`],
    ['S2.8', 4, r`A particle \(P\) starts at the origin \(O\) with velocity \((-12\mathbf{i} + 8\mathbf{j})\) m s⁻¹. At time \(t\) seconds its acceleration is \((6t\mathbf{i} - 4\mathbf{j})\) m s⁻².
(a) Find the velocity of \(P\) at time \(t\). [3]
(b) Show that \(P\) comes to rest, and find when. [2]
(c) Find the distance of \(P\) from \(O\) at this time, to 3 significant figures. [4]`,
      [r`M1 for integrating the acceleration (1)`, r`M1 for using the initial velocity to find the constant (1)`, r`A1 for \(\mathbf{v} = (3t^2 - 12)\mathbf{i} + (8 - 4t)\mathbf{j}\) (1)`, r`M1 for making both parts equal to 0 (1)`, r`A1 for \(t = 2\) from both, so \(P\) is at rest then (1)`, r`M1 for integrating the velocity (1)`, r`A1 for \((t^3 - 12t)\mathbf{i} + (8t - 2t^2)\mathbf{j}\) (1)`, r`M1 for \(-16\mathbf{i} + 8\mathbf{j}\) and Pythagoras (1)`, r`A1 for 17.9 m (1)`],
      r`(a) \(\mathbf{v} = 3t^2\mathbf{i} - 4t\mathbf{j} + \mathbf{c}\). At \(t = 0\), \(\mathbf{v} = -12\mathbf{i} + 8\mathbf{j}\), so \(\mathbf{v} = (3t^2 - 12)\mathbf{i} + (8 - 4t)\mathbf{j}\).
(b) \(8 - 4t = 0\) gives \(t = 2\). At \(t = 2\), \(3t^2 - 12 = 0\) as well. Both parts are 0 at the same time, so \(P\) is at rest when \(t = 2\).
(c) \(\mathbf{r} = (t^3 - 12t)\mathbf{i} + (8t - 2t^2)\mathbf{j}\), with no constant because \(P\) starts at \(O\). At \(t = 2\), \(\mathbf{r} = -16\mathbf{i} + 8\mathbf{j}\). The distance is \(\sqrt{256 + 64} = 17.9\) m.`],
  ];
  // One multiple-choice question per chapter: [chapter, stars, question, options (the right one first: the app shuffles them), why].
  // Each wrong option is the result of a common mistake.
  const MC = [
    ['P1.1', 2, r`Which expression is equal to \(\left(\frac{27}{8}\right)^{-\frac{2}{3}}\)?`, [r`\(\frac{4}{9}\)`, r`\(\frac{9}{4}\)`, r`\(-\frac{9}{4}\)`, r`\(\frac{2}{3}\)`], r`The cube root is \(\frac{3}{2}\), squared it is \(\frac{9}{4}\), and the negative power turns it over: \(\frac{4}{9}\). A negative power never makes the answer negative.`],
    ['P1.2', 2, r`The equation \(3x^2 - 4x + k = 0\) has no real roots. Which statement about \(k\) is true?`, [r`\(k > \frac{4}{3}\)`, r`\(k < \frac{4}{3}\)`, r`\(k > \frac{3}{4}\)`, r`\(k = \frac{4}{3}\)`], r`No real roots means \(b^2 - 4ac < 0\): \(16 - 12k < 0\), so \(k > \frac{4}{3}\). Using \(> 0\) by mistake gives \(k < \frac{4}{3}\).`],
    ['P1.3', 2, r`Which is the solution of \(x^2 - 2x - 8 > 0\)?`, [r`\(x < -2\) or \(x > 4\)`, r`\(-2 < x < 4\)`, r`\(x < -4\) or \(x > 2\)`, r`\(x > 4\) only`], r`\((x - 4)(x + 2) > 0\). The curve is above the x-axis outside the roots \(-2\) and \(4\). The inside region is for \(< 0\).`],
    ['P1.4', 2, r`The curve \(y = f(x)\) passes through \((6, 4)\). Which point must lie on the curve \(y = f(3x) - 1\)?`, [r`\((2, 3)\)`, r`\((18, 3)\)`, r`\((2, 5)\)`, r`\((6, 11)\)`], r`\(f(3x)\) divides x-coordinates by 3, so 6 becomes 2. Taking away 1 moves the point down, so 4 becomes 3: \((2, 3)\).`],
    ['P1.5', 2, r`Which line is perpendicular to \(2x + 3y = 6\)?`, [r`\(y = \frac{3}{2}x + 1\)`, r`\(y = -\frac{2}{3}x + 1\)`, r`\(y = \frac{2}{3}x + 1\)`, r`\(y = -\frac{3}{2}x + 1\)`], r`The line has gradient \(-\frac{2}{3}\). The perpendicular gradient is \(\frac{3}{2}\), so \(y = \frac{3}{2}x + 1\): turn the fraction over and change the sign.`],
    ['P1.6', 2, r`A circle has centre \((2, -1)\) and passes through \((5, 3)\). What is its equation?`, [r`\((x - 2)^2 + (y + 1)^2 = 25\)`, r`\((x + 2)^2 + (y - 1)^2 = 25\)`, r`\((x - 2)^2 + (y + 1)^2 = 5\)`, r`\((x - 2)^2 + (y + 1)^2 = 13\)`], r`\(r^2 = 3^2 + 4^2 = 25\), and centre \((2, -1)\) gives \((x - 2)^2 + (y + 1)^2 = 25\). The right side is \(r^2\), not \(r\).`],
    ['P1.7', 2, r`\((x + 2)\) is a factor of \(x^3 + ax^2 - 5x - 6\). What is the value of \(a\)?`, [r`\(1\)`, r`\(2\)`, r`\(-1\)`, r`\(\frac{9}{2}\)`], r`Put \(x = -2\): \(-8 + 4a + 10 - 6 = 0\), so \(4a = 4\) and \(a = 1\). Use \(-2\), not \(2\), for the factor \((x + 2)\).`],
    ['P1.8', 2, r`What is the coefficient of \(x^3\) in the expansion of \((1 - 2x)^7\)?`, [r`\(-280\)`, r`\(280\)`, r`\(-70\)`, r`\(-35\)`], r`\(\binom{7}{3}(-2)^3 = 35 \times (-8) = -280\). The \(-2\) must be cubed as well.`],
    ['P1.9', 2, r`A triangle has sides of 5 cm, 6 cm and 7 cm. What is the cosine of its largest angle?`, [r`\(\frac{1}{5}\)`, r`\(\frac{5}{7}\)`, r`\(\frac{19}{35}\)`, r`\(-\frac{1}{5}\)`], r`The largest angle is opposite the 7 cm side: \(\frac{5^2 + 6^2 - 7^2}{2 \times 5 \times 6} = \frac{12}{60} = \frac{1}{5}\).`],
    ['P1.10', 2, r`How many solutions does \(\sin 2x = 0.3\) have for \(0 \leq x < 360^\circ\)?`, [r`\(4\)`, r`\(2\)`, r`\(1\)`, r`\(8\)`], r`\(2x\) goes from \(0^\circ\) to \(720^\circ\), which is two full cycles, with 2 solutions in each: \(4\).`],
    ['P1.11', 2, r`\(\overrightarrow{OA} = 2\mathbf{i} + 5\mathbf{j}\) and \(\overrightarrow{OB} = 7\mathbf{i} - 7\mathbf{j}\). What is \(|\overrightarrow{AB}|\)?`, [r`\(13\)`, r`\(\sqrt{85}\)`, r`\(17\)`, r`\(\sqrt{29}\)`], r`\(\overrightarrow{AB} = 5\mathbf{i} - 12\mathbf{j}\), so the length is \(\sqrt{25 + 144} = 13\). Adding the vectors, not subtracting, gives \(\sqrt{85}\).`],
    ['P1.12', 2, r`For which values of \(x\) is \(f(x) = x^3 - 12x\) a decreasing function?`, [r`\(-2 < x < 2\)`, r`\(x < -2\) or \(x > 2\)`, r`\(x < 0\)`, r`\(-4 < x < 4\)`], r`\(f'(x) = 3x^2 - 12 < 0\) gives \(x^2 < 4\), so \(-2 < x < 2\). Outside this the function is increasing.`],
    ['P1.13', 2, r`What is \(\int \left(\frac{6}{x^3} + 4x\right) dx\)?`, [r`\(-\frac{3}{x^2} + 2x^2 + c\)`, r`\(-\frac{18}{x^4} + 4 + c\)`, r`\(\frac{3}{x^2} + 2x^2 + c\)`, r`\(-\frac{3}{2x^4} + 2x^2 + c\)`], r`\(6x^{-3}\) becomes \(\frac{6x^{-2}}{-2} = -\frac{3}{x^2}\), and \(4x\) becomes \(2x^2\). Add 1 to \(-3\) to get \(-2\), not \(-4\).`],
    ['P1.14', 2, r`Which expression is equal to \(2\log_a 6 - \log_a 4\)?`, [r`\(\log_a 9\)`, r`\(\log_a 32\)`, r`\(\log_a 3\)`, r`\(\log_a 8\)`], r`\(2\log_a 6 = \log_a 36\), and \(\log_a 36 - \log_a 4 = \log_a\frac{36}{4} = \log_a 9\). Taking away logs means divide.`],
    ['P2.1', 3, r`A student wants to prove by contradiction: "If \(n^2\) is even, then \(n\) is even", where \(n\) is an integer. What should the student assume first?`, [r`There is an integer \(n\) with \(n^2\) even and \(n\) odd`, r`There is an integer \(n\) with \(n^2\) odd and \(n\) even`, r`For every integer \(n\), \(n^2\) is odd`, r`For every even \(n\), \(n^2\) is even`], r`Assume the statement is false: \(n^2\) is even but \(n\) is not even, so \(n\) is odd. Then \(n^2\) works out to be odd, a contradiction.`],
    ['P2.2', 2, r`\(f(x) = 3x - 1\) and \(g(x) = x^2\). What is \(gf(2)\)?`, [r`\(25\)`, r`\(11\)`, r`\(20\)`, r`\(9\)`], r`Do \(f\) first: \(f(2) = 5\), then \(g(5) = 25\). Doing \(g\) first gives \(fg(2) = 11\).`],
    ['P2.3', 2, r`What is the value of \(\sum_{n=1}^{\infty} 12\left(\frac{1}{4}\right)^n\)?`, [r`\(4\)`, r`\(16\)`, r`\(3\)`, r`\(12\)`], r`The first term, at \(n = 1\), is \(3\). The sum is \(\frac{3}{1 - \frac{1}{4}} = 4\). Using 12 as the first term gives \(16\).`],
    ['P2.4', 2, r`For which values of \(x\) is the binomial expansion of \((3 - 2x)^{-1}\) valid?`, [r`\(|x| < \frac{3}{2}\)`, r`\(|x| < \frac{2}{3}\)`, r`\(|x| < \frac{1}{2}\)`, r`\(|x| < 1\)`], r`Write it as \(3^{-1}\left(1 - \frac{2x}{3}\right)^{-1}\). It needs \(\left|\frac{2x}{3}\right| < 1\), so \(|x| < \frac{3}{2}\).`],
    ['P2.5', 2, r`A sector has radius 6 cm and area 27 cm². What is the length of its arc?`, [r`\(9\) cm`, r`\(4.5\) cm`, r`\(1.5\) cm`, r`\(21\) cm`], r`\(\frac{1}{2} \times 36\theta = 27\), so \(\theta = 1.5\) radians. The arc is \(6 \times 1.5 = 9\) cm. 21 cm is the perimeter.`],
    ['P2.6', 2, r`Which expression is equal to \(\frac{\sec\theta}{\operatorname{cosec}\theta}\)?`, [r`\(\tan\theta\)`, r`\(\cot\theta\)`, r`\(\sin\theta\cos\theta\)`, r`\(\cos\theta\)`], r`\(\frac{1}{\cos\theta} \div \frac{1}{\sin\theta} = \frac{\sin\theta}{\cos\theta} = \tan\theta\).`],
    ['P2.7', 3, r`\(\cos A = \frac{3}{4}\). What is the value of \(\cos 2A\)?`, [r`\(\frac{1}{8}\)`, r`\(\frac{3}{2}\)`, r`\(-\frac{1}{8}\)`, r`\(\frac{9}{16}\)`], r`\(\cos 2A = 2\cos^2 A - 1 = 2 \times \frac{9}{16} - 1 = \frac{1}{8}\). It is not \(2\cos A\).`],
    ['P2.8', 2, r`A curve has parametric equations \(x = 3t\), \(y = \frac{6}{t}\), \(t \neq 0\). What is its Cartesian equation?`, [r`\(xy = 18\)`, r`\(xy = 2\)`, r`\(y = 2x\)`, r`\(xy = 9\)`], r`\(t = \frac{x}{3}\), so \(y = 6 \div \frac{x}{3} = \frac{18}{x}\) and \(xy = 18\).`],
    ['P2.9', 2, r`What is \(\frac{dy}{dx}\) when \(y = \ln(x^2 + 1)\)?`, [r`\(\frac{2x}{x^2 + 1}\)`, r`\(\frac{1}{x^2 + 1}\)`, r`\(\frac{1}{2x}\)`, r`\(2x\ln(x^2 + 1)\)`], r`Chain rule: 1 over the bracket, times the derivative of the bracket, \(2x\). This gives \(\frac{2x}{x^2 + 1}\).`],
    ['P2.10', 3, r`\(f(x) = \frac{1}{x - 2}\). \(f(1)\) is negative and \(f(3)\) is positive. Why does this not show that \(f(x) = 0\) has a root between 1 and 3?`, [r`\(f\) is not continuous between 1 and 3`, r`The interval is too wide`, r`There are two roots in the interval`, r`\(f'(x)\) is never 0`], r`The graph has an asymptote at \(x = 2\), so it jumps from negative to positive without crossing the axis. The change of sign rule needs a continuous function.`],
    ['P2.11', 3, r`The trapezium rule is used to estimate \(\int_1^3 e^x\,dx\). Which statement is true?`, [r`It is an overestimate, because the curve is convex`, r`It is an underestimate, because the curve is convex`, r`It is an overestimate, because the curve is increasing`, r`It is exact, because the curve has no turning points`], r`\(\frac{d^2y}{dx^2} = e^x > 0\), so the curve is convex. The tops of the trapezia lie above it, so the estimate is too big. Being increasing is not the reason.`],
    ['P2.12', 2, r`The points \(P(1, -2, 4)\) and \(Q(3, 1, k)\) are 7 units apart. Which is a possible value of \(k\)?`, [r`\(10\)`, r`\(6\)`, r`\(8\)`, r`\(2\)`], r`\(2^2 + 3^2 + (k - 4)^2 = 49\), so \((k - 4)^2 = 36\) and \(k = 10\) or \(k = -2\).`],
    ['S1.1', 2, r`A researcher stands outside a shop and asks people until she has 30 men and 30 women. Which sampling method is this?`, ['Quota sampling', 'Stratified sampling', 'Systematic sampling', 'Simple random sampling'], 'She fills a fixed number in each group with whoever is there, so it is quota sampling. Stratified sampling chooses people at random from a list of each group.'],
    ['S1.2', 2, r`Data are coded using \(y = 2x + 3\). The standard deviation of \(x\) is 5. What is the standard deviation of \(y\)?`, [r`\(10\)`, r`\(13\)`, r`\(5\)`, r`\(20\)`], r`Multiplying by 2 doubles the spread: \(2 \times 5 = 10\). Adding 3 moves every value by the same amount, so it does not change the spread.`],
    ['S1.3', 2, r`In a histogram, the class \(20 \leq x < 30\) has frequency 25 and the class \(30 \leq x < 50\) has frequency 40. Which statement is true?`, [r`The bar for \(20 \leq x < 30\) is taller`, r`The bar for \(30 \leq x < 50\) is taller`, 'The two bars have the same height', 'The two bars have the same area'], r`Height is frequency density: \(25 \div 10 = 2.5\) and \(40 \div 20 = 2\). The bar for 20 to 30 is taller, even though its frequency is lower.`],
    ['S1.4', 2, r`The regression line of a plant's height, \(h\) cm, on its age, \(w\) weeks, is \(h = 4 + 1.5w\) for ages from 2 to 10 weeks. Which use of the line is most reliable?`, ['Estimating the height at 6 weeks', 'Estimating the height at 30 weeks', 'Estimating the age of a plant that is 13 cm tall', 'Estimating the height of the seed at 0 weeks'], 'Only 6 weeks is inside the data range and finds height from age. 30 and 0 weeks are outside the range, and this line should not be used to find age from height.'],
    ['S1.5', 2, r`\(A\) and \(B\) are independent, with \(P(A) = 0.4\) and \(P(B) = 0.5\). What is \(P(A \cup B)\)?`, [r`\(0.7\)`, r`\(0.9\)`, r`\(0.2\)`, r`\(0.3\)`], r`\(P(A \cap B) = 0.4 \times 0.5 = 0.2\), so \(P(A \cup B) = 0.4 + 0.5 - 0.2 = 0.7\). 0.9 forgets to take away the overlap.`],
    ['S1.6', 2, r`\(X \sim B(12, 0.4)\). Which expression is equal to \(P(X \geq 5)\)?`, [r`\(1 - P(X \leq 4)\)`, r`\(1 - P(X \leq 5)\)`, r`\(P(X \leq 5)\)`, r`\(1 - P(X = 5)\)`], r`"5 or more" is everything except "4 or fewer", so it is \(1 - P(X \leq 4)\).`],
    ['S1.7', 2, r`In a hypothesis test at the 5% level, the critical region is \(X \geq 9\), and the observed value is 8. Which conclusion is correct?`, [r`Do not reject \(H_0\): there is not enough evidence for \(H_1\)`, r`Reject \(H_0\): there is evidence for \(H_1\)`, r`Accept \(H_0\): it has been proved true`, r`Reject \(H_1\): it has been proved false`], r`8 is not in the critical region, so do not reject \(H_0\). A test never proves that a hypothesis is true or false.`],
    ['S1.8', 1, 'Two particles are joined by a string that passes over a pulley. Which modelling word tells you that the tension is the same on both sides of the pulley?', ['The pulley is smooth', 'The string is inextensible', 'The particles have no size', 'The string is taut'], 'A smooth pulley has no friction, so the tension is the same on both sides. An inextensible string means the two particles have the same acceleration.'],
    ['S1.9', 2, r`A stone is dropped from rest and falls 40 m to the ground. Taking \(g = 9.8\) m s⁻², what is its speed when it hits the ground?`, [r`\(28\) m s⁻¹`, r`\(19.8\) m s⁻¹`, r`\(784\) m s⁻¹`, r`\(392\) m s⁻¹`], r`\(v^2 = 2 \times 9.8 \times 40 = 784\), so \(v = 28\) m s⁻¹. Do not forget the square root.`],
    ['S1.10', 2, r`A person of mass 60 kg stands in a lift that accelerates upwards at 1.2 m s⁻². Taking \(g = 9.8\) m s⁻², what is the force of the floor on the person?`, [r`\(660\) N`, r`\(588\) N`, r`\(516\) N`, r`\(72\) N`], r`\(R - 60 \times 9.8 = 60 \times 1.2\), so \(R = 588 + 72 = 660\) N. 516 N would be for a downward acceleration.`],
    ['S1.11', 2, r`A particle has velocity \(v = 6t - t^2\) m s⁻¹ for \(0 \leq t \leq 6\). What is its greatest speed?`, [r`\(9\) m s⁻¹`, r`\(3\) m s⁻¹`, r`\(6\) m s⁻¹`, r`\(36\) m s⁻¹`], r`The acceleration \(6 - 2t\) is 0 at \(t = 3\). Then \(v = 18 - 9 = 9\) m s⁻¹. 3 is the time, not the speed.`],
    ['S2.1', 2, r`A test uses \(H_0: \rho = 0\) and \(H_1: \rho < 0\). The critical value from the table is 0.4409 and \(r = -0.52\). Which conclusion is correct?`, [r`Reject \(H_0\), because \(-0.52 < -0.4409\)`, r`Do not reject \(H_0\), because \(-0.52 < 0.4409\)`, r`Reject \(H_0\), because \(\rho = -0.52\)`, r`Do not reject \(H_0\), because \(r\) is negative`], r`For \(H_1: \rho < 0\) the critical region is \(r < -0.4409\). \(-0.52\) is in it, so reject \(H_0\). \(r\) is the value from the sample, not \(\rho\).`],
    ['S2.2', 2, r`In a class of 30, 18 study French, 12 study Spanish and 5 study both. A student who studies Spanish is chosen at random. What is the probability that this student also studies French?`, [r`\(\frac{5}{12}\)`, r`\(\frac{5}{18}\)`, r`\(\frac{1}{6}\)`, r`\(\frac{3}{5}\)`], r`Only the 12 who study Spanish count, and 5 of them study French: \(\frac{5}{12}\). \(\frac{5}{30} = \frac{1}{6}\) is for the whole class.`],
    ['S2.3', 2, r`\(X \sim N(80, 25)\). Which is equal to \(P(X > 90)\)?`, [r`\(P(Z > 2)\)`, r`\(P(Z > 0.4)\)`, r`\(P(Z < 2)\)`, r`\(P(Z > 10)\)`], r`The variance is 25, so the standard deviation is 5. \(z = \frac{90 - 80}{5} = 2\), so it is \(P(Z > 2)\). Dividing by 25 gives 0.4, a common mistake.`],
    ['S2.4', 2, r`A uniform rod \(AB\) of length 6 m and weight 40 N is held horizontal by a support at \(A\) and a vertical rope at \(B\). A weight of 30 N hangs 2 m from \(A\). What is the tension in the rope?`, [r`\(30\) N`, r`\(40\) N`, r`\(35\) N`, r`\(70\) N`], r`Moments about \(A\): \(6T = 40 \times 3 + 30 \times 2 = 180\), so \(T = 30\) N. The support at \(A\) takes the other 40 N.`],
    ['S2.5', 2, r`A block rests on a rough plane inclined at angle \(\theta\) to the horizontal, on the point of sliding down. What is the coefficient of friction?`, [r`\(\tan\theta\)`, r`\(\sin\theta\)`, r`\(\cos\theta\)`, r`\(\frac{1}{\tan\theta}\)`], r`\(F = mg\sin\theta\) and \(R = mg\cos\theta\). On the point of sliding \(F = \mu R\), so \(\mu = \frac{\sin\theta}{\cos\theta} = \tan\theta\).`],
    ['S2.6', 2, r`A ball is thrown at an angle above the horizontal and moves freely under gravity. Which statement is true at its highest point?`, ['Its velocity is horizontal and its acceleration is downwards', 'Its velocity and its acceleration are both zero', 'Its velocity is zero and its acceleration is downwards', 'Its velocity is horizontal and its acceleration is zero'], 'Only the vertical part of the velocity is zero at the top. The horizontal part stays the same all the time, and gravity always acts downwards.'],
    ['S2.7', 3, r`A 10 N weight is held at rest on a smooth plane inclined at \(30^\circ\) by a horizontal force \(P\) newtons. What is the value of \(P\)?`, [r`\(\frac{10}{\sqrt{3}}\)`, r`\(5\)`, r`\(5\sqrt{3}\)`, r`\(10\sqrt{3}\)`], r`Along the plane: \(P\cos 30^\circ = 10\sin 30^\circ\), so \(P = 10\tan 30^\circ = \frac{10}{\sqrt{3}}\). 5 is the force needed along the plane, not horizontally.`],
    ['S2.8', 2, r`A particle has velocity \(\mathbf{v} = (2t\mathbf{i} - 3t^2\mathbf{j})\) m s⁻¹. It is at the origin when \(t = 0\). What is its position vector when \(t = 2\)?`, [r`\((4\mathbf{i} - 8\mathbf{j})\) m`, r`\((4\mathbf{i} - 12\mathbf{j})\) m`, r`\((2\mathbf{i} - 12\mathbf{j})\) m`, r`\((8\mathbf{i} - 24\mathbf{j})\) m`], r`Integrate: \(\mathbf{r} = t^2\mathbf{i} - t^3\mathbf{j}\). At \(t = 2\) this is \(4\mathbf{i} - 8\mathbf{j}\). \(4\mathbf{i} - 12\mathbf{j}\) is the velocity.`],
    // A second set, one more per chapter.
    ['P1.1', 2, r`Which expression is equal to \(\frac{6}{3 - \sqrt{3}}\)?`, [r`\(3 + \sqrt{3}\)`, r`\(3 - \sqrt{3}\)`, r`\(2 - 2\sqrt{3}\)`, r`\(18 + 6\sqrt{3}\)`], r`Multiply top and bottom by \(3 + \sqrt{3}\). The bottom becomes \(9 - 3 = 6\), so the 6s cancel and \(3 + \sqrt{3}\) is left.`],
    ['P1.2', 2, r`What is the minimum point of the curve \(y = 2x^2 - 12x + 7\)?`, [r`\((3, -11)\)`, r`\((3, -2)\)`, r`\((-3, -11)\)`, r`\((6, 7)\)`], r`\(y = 2(x - 3)^2 - 18 + 7 = 2(x - 3)^2 - 11\). Remember to multiply the \(-9\) by 2: without this you get \((3, -2)\).`],
    ['P1.3', 2, r`At which points does the line \(y = x + 1\) meet the curve \(y = 7 - x^2\)?`, [r`\((2, 3)\) and \((-3, -2)\)`, r`\((3, 4)\) and \((-2, -1)\)`, r`\((2, 3)\) only`, r`\((1, 2)\) and \((-6, -5)\)`], r`\(x + 1 = 7 - x^2\) gives \(x^2 + x - 6 = 0\), so \((x - 2)(x + 3) = 0\). Put \(x = 2\) and \(x = -3\) into the line for the y-values.`],
    ['P1.4', 3, r`How many real solutions does the equation \(x(x - 2)^2 = \frac{1}{x}\) have?`, [r`\(3\)`, r`\(2\)`, r`\(4\)`, r`\(1\)`], r`Multiply by \(x\): \(x^2(x - 2)^2 = 1\), so \(x(x - 2) = 1\) or \(-1\). The first has 2 roots. The second is \((x - 1)^2 = 0\), with 1 root. That makes 3.`],
    ['P1.5', 2, r`A line passes through \((-1, 4)\) and \((3, -4)\). Where does it cross the y-axis?`, [r`\((0, 2)\)`, r`\((0, 6)\)`, r`\((0, -2)\)`, r`\((1, 0)\)`], r`The gradient is \(\frac{-4 - 4}{3 - (-1)} = -2\). From \((-1, 4)\), go 1 right and 2 down to reach \((0, 2)\). \((1, 0)\) is where it crosses the x-axis.`],
    ['P1.6', 2, r`A circle has equation \(x^2 + y^2 - 6x + 4y - 12 = 0\). What are its centre and radius?`, [r`Centre \((3, -2)\), radius \(5\)`, r`Centre \((-3, 2)\), radius \(5\)`, r`Centre \((3, -2)\), radius \(25\)`, r`Centre \((3, -2)\), radius \(\sqrt{12}\)`], r`Complete the square: \((x - 3)^2 - 9 + (y + 2)^2 - 4 - 12 = 0\), so \((x - 3)^2 + (y + 2)^2 = 25\). The radius is \(\sqrt{25} = 5\).`],
    ['P1.7', 2, r`A student says: "\(n^2 + n + 11\) is prime for every positive integer \(n\)." Which value of \(n\) proves that this is false?`, [r`\(10\)`, r`\(1\)`, r`\(3\)`, r`\(5\)`], r`\(10^2 + 10 + 11 = 121 = 11^2\), which is not prime. The others give 13, 23 and 41, which are all prime. One counter-example is enough.`],
    ['P1.8', 2, r`What is the coefficient of \(x^2\) in the expansion of \((2 + x)^5\)?`, [r`\(80\)`, r`\(40\)`, r`\(10\)`, r`\(20\)`], r`\(\binom{5}{2} \times 2^3 = 10 \times 8 = 80\). The powers of 2 and \(x\) must add up to 5, so the 2 is cubed, not squared.`],
    ['P1.9', 1, r`Two sides of a triangle are 8 cm and 5 cm, and the angle between them is \(30^\circ\). What is its area?`, [r`\(10\) cm²`, r`\(20\) cm²`, r`\(10\sqrt{3}\) cm²`, r`\(40\) cm²`], r`Area \(= \frac{1}{2}ab\sin C = \frac{1}{2} \times 8 \times 5 \times \frac{1}{2} = 10\). Using cos gives \(10\sqrt{3}\).`],
    ['P1.10', 2, r`\(3\sin x = 2\cos x\). What is the value of \(\tan x\)?`, [r`\(\frac{2}{3}\)`, r`\(\frac{3}{2}\)`, r`\(6\)`, r`\(-\frac{2}{3}\)`], r`Divide both sides by \(\cos x\): \(3\tan x = 2\), so \(\tan x = \frac{2}{3}\).`],
    ['P1.11', 2, r`Which is a unit vector in the direction of \(6\mathbf{i} - 8\mathbf{j}\)?`, [r`\(\frac{3}{5}\mathbf{i} - \frac{4}{5}\mathbf{j}\)`, r`\(\frac{4}{5}\mathbf{i} - \frac{3}{5}\mathbf{j}\)`, r`\(3\mathbf{i} - 4\mathbf{j}\)`, r`\(\mathbf{i} - \mathbf{j}\)`], r`The length is \(\sqrt{36 + 64} = 10\). Divide by it: \(0.6\mathbf{i} - 0.8\mathbf{j}\), which has length 1.`],
    ['P1.12', 2, r`What is the equation of the tangent to \(y = x^3 - 4x\) at the point where \(x = 2\)?`, [r`\(y = 8x - 16\)`, r`\(y = 8x\)`, r`\(y = 12x - 24\)`, r`\(y = -\frac{1}{8}x + \frac{1}{4}\)`], r`\(\frac{dy}{dx} = 3x^2 - 4 = 8\) at \(x = 2\), and \(y = 0\) there. So \(y = 8(x - 2)\). The gradient \(-\frac{1}{8}\) is for the normal.`],
    ['P1.13', 2, r`What is the area between the curve \(y = x(3 - x)\) and the x-axis?`, [r`\(4.5\)`, r`\(9\)`, r`\(13.5\)`, r`\(2.25\)`], r`The curve meets the axis at 0 and 3. \(\int_0^3 (3x - x^2)\,dx = \left[\frac{3x^2}{2} - \frac{x^3}{3}\right]_0^3 = 13.5 - 9 = 4.5\).`],
    ['P1.14', 2, r`What is the exact solution of \(e^{2x} = 9\)?`, [r`\(\ln 3\)`, r`\(\ln 4.5\)`, r`\(\ln 81\)`, r`\(2\ln 9\)`], r`\(2x = \ln 9\), so \(x = \frac{1}{2}\ln 9 = \ln 9^{1/2} = \ln 3\). Half of \(\ln 9\) is not \(\ln 4.5\).`],
    ['P2.1', 2, r`Which is \(\frac{5x + 1}{(x - 1)(x + 2)}\) in partial fractions?`, [r`\(\frac{2}{x - 1} + \frac{3}{x + 2}\)`, r`\(\frac{3}{x - 1} + \frac{2}{x + 2}\)`, r`\(\frac{2}{x - 1} - \frac{3}{x + 2}\)`, r`\(\frac{6}{x - 1} + \frac{9}{x + 2}\)`], r`\(5x + 1 = A(x + 2) + B(x - 1)\). At \(x = 1\): \(6 = 3A\), so \(A = 2\). At \(x = -2\): \(-9 = -3B\), so \(B = 3\).`],
    ['P2.2', 2, r`What is the solution of \(|2x - 3| < 5\)?`, [r`\(-1 < x < 4\)`, r`\(-4 < x < 1\)`, r`\(x < -1\) or \(x > 4\)`, r`\(x < 4\)`], r`\(-5 < 2x - 3 < 5\), so \(-2 < 2x < 8\) and \(-1 < x < 4\). The two outside parts are the answer to \(|2x - 3| > 5\).`],
    ['P2.3', 2, r`An arithmetic series has first term 7 and common difference 4. What is the sum of its first 20 terms?`, [r`\(900\)`, r`\(940\)`, r`\(83\)`, r`\(1800\)`], r`\(S_{20} = \frac{20}{2}(2 \times 7 + 19 \times 4) = 10 \times 90 = 900\). Use \(n - 1 = 19\), not 20. 83 is the 20th term.`],
    ['P2.4', 2, r`What is the coefficient of \(x^2\) in the expansion of \((1 + 4x)^{\frac{1}{2}}\)?`, [r`\(-2\)`, r`\(2\)`, r`\(-4\)`, r`\(-\frac{1}{8}\)`], r`\(\frac{\frac{1}{2} \times \left(-\frac{1}{2}\right)}{2} \times 4^2 = -\frac{1}{8} \times 16 = -2\). Square the 4 as well, and divide by \(2!\).`],
    ['P2.5', 3, r`When \(\theta\) is small, what is the approximate value of \(\frac{1 - \cos 4\theta}{\theta\sin\theta}\)?`, [r`\(8\)`, r`\(16\)`, r`\(4\)`, r`\(2\)`], r`\(\cos 4\theta \approx 1 - \frac{(4\theta)^2}{2} = 1 - 8\theta^2\) and \(\sin\theta \approx \theta\). So the fraction is about \(\frac{8\theta^2}{\theta^2} = 8\).`],
    ['P2.6', 3, r`\(\sec^2 x = 3 + \tan x\). What are the possible values of \(\tan x\)?`, [r`\(2\) and \(-1\)`, r`\(-2\) and \(1\)`, r`\(3\) and \(-1\)`, r`\(2\) only`], r`Use \(\sec^2 x = 1 + \tan^2 x\). Then \(\tan^2 x - \tan x - 2 = 0\), so \((\tan x - 2)(\tan x + 1) = 0\). Both values are possible, because \(\tan x\) can be any number.`],
    ['P2.7', 2, r`What is the greatest value of \(5\sin\theta + 12\cos\theta + 3\)?`, [r`\(16\)`, r`\(20\)`, r`\(13\)`, r`\(10\)`], r`\(R = \sqrt{5^2 + 12^2} = 13\), so the first two terms have a greatest value of 13. Add 3 to get 16. They can't reach 5 and 12 at the same angle, so it is not 20.`],
    ['P2.8', 2, r`A curve has parametric equations \(x = 4\cos t\), \(y = 4\sin t + 2\), for \(0 \leq t \leq \pi\). What is the range of \(y\)?`, [r`\(2 \leq y \leq 6\)`, r`\(-2 \leq y \leq 6\)`, r`\(-4 \leq y \leq 4\)`, r`\(0 \leq y \leq 4\)`], r`From \(0\) to \(\pi\), \(\sin t\) goes from 0 up to 1 and back to 0. So \(y\) goes from 2 to 6. \(-2\) would need \(\sin t = -1\), which is outside this interval.`],
    ['P2.9', 2, r`What is \(\frac{dy}{dx}\) when \(y = x^2e^{3x}\)?`, [r`\(xe^{3x}(2 + 3x)\)`, r`\(xe^{3x}(2 + x)\)`, r`\(6xe^{3x}\)`, r`\(2xe^{3x}\)`], r`Product rule: \(2xe^{3x} + x^2 \times 3e^{3x}\). Take out \(xe^{3x}\). \(6xe^{3x}\) comes from multiplying the two derivatives, which is wrong.`],
    ['P2.10', 2, r`The Newton-Raphson method is used on \(f(x) = x^3 - 10\) with \(x_0 = 2\). What is \(x_1\)?`, [r`\(\frac{13}{6}\)`, r`\(\frac{11}{6}\)`, r`\(\frac{5}{2}\)`, r`\(\frac{8}{3}\)`], r`\(f(2) = -2\) and \(f'(2) = 3 \times 2^2 = 12\). So \(x_1 = 2 - \frac{-2}{12} = 2 + \frac{1}{6} = \frac{13}{6}\). Watch the two minus signs.`],
    ['P2.11', 3, r`What is the exact value of \(\int_0^1 xe^x\,dx\)?`, [r`\(1\)`, r`\(e\)`, r`\(e - 1\)`, r`\(2e - 1\)`], r`By parts: \(\left[xe^x\right]_0^1 - \int_0^1 e^x\,dx = e - (e - 1) = 1\). \(2e - 1\) comes from adding the second part.`],
    ['P2.12', 1, r`Which vector is parallel to \(2\mathbf{i} - 3\mathbf{j} + \mathbf{k}\)?`, [r`\(-4\mathbf{i} + 6\mathbf{j} - 2\mathbf{k}\)`, r`\(4\mathbf{i} - 6\mathbf{j} - 2\mathbf{k}\)`, r`\(-4\mathbf{i} - 6\mathbf{j} - 2\mathbf{k}\)`, r`\(4\mathbf{i} + 6\mathbf{j} + 2\mathbf{k}\)`], r`Parallel vectors are multiples of each other. \(-2(2\mathbf{i} - 3\mathbf{j} + \mathbf{k}) = -4\mathbf{i} + 6\mathbf{j} - 2\mathbf{k}\). Every part must have the same multiplier.`],
    ['S1.1', 2, r`A club has 800 members on a numbered list. A systematic sample of 40 is needed. How should it be taken?`, ['Pick a random start from 1 to 20, then every 20th', 'Pick a random start from 1 to 40, then every 40th', 'Pick 40 different random numbers from 1 to 800', 'Pick the first 40 members who come to the club'], r`\(800 \div 40 = 20\), so take every 20th member, with a random start in the first 20. Picking 40 random numbers is a simple random sample.`],
    ['S1.2', 2, r`A set of data has \(Q_1 = 20\) and \(Q_3 = 32\). A value is an outlier if it is more than \(1.5 \times \text{IQR}\) above \(Q_3\). Above which value is a point an outlier?`, [r`\(50\)`, r`\(44\)`, r`\(48\)`, r`\(38\)`], r`IQR \(= 32 - 20 = 12\), and \(32 + 1.5 \times 12 = 50\). 48 is \(1.5 \times 32\), which does not use the IQR.`],
    ['S1.3', 2, r`Times for bus A have median 12 minutes and IQR 4 minutes. Times for bus B have median 15 minutes and IQR 9 minutes. Which comparison is correct?`, ['B is slower on average and its times vary more', 'B is slower on average and its times vary less', 'A is slower on average and its times vary more', 'A is slower on average and its times vary less'], r`The median compares the averages: 15 is more than 12. The IQR compares the spread: 9 is more than 4. In an exam, always say what each one means in context.`],
    ['S1.4', 2, r`For 30 towns, the number of ice creams sold and the number of cases of sunburn have \(r = 0.94\). Which conclusion is correct?`, ['They rise together, but neither has to cause the other', 'Selling more ice creams causes more cases of sunburn', 'More cases of sunburn cause higher sales of ice cream', 'They are not related, as neither causes the other'], r`A strong correlation does not prove a cause. Here a third variable, hot weather, is likely to raise both.`],
    ['S1.5', 2, r`\(A\) and \(B\) are mutually exclusive, with \(P(A) = 0.3\) and \(P(B) = 0.45\). What is the probability that neither happens?`, [r`\(0.25\)`, r`\(0.385\)`, r`\(0.75\)`, r`\(0.865\)`], r`Mutually exclusive means that \(P(A \cup B) = 0.3 + 0.45 = 0.75\), so neither has probability \(0.25\). \(0.7 \times 0.55 = 0.385\) would be for independent events.`],
    ['S1.6', 2, r`\(P(X = x) = kx\) for \(x = 1, 2, 3, 4\). What is \(P(X \geq 3)\)?`, [r`\(\frac{7}{10}\)`, r`\(\frac{3}{10}\)`, r`\(\frac{2}{5}\)`, r`\(\frac{1}{2}\)`], r`The probabilities add up to 1: \(k(1 + 2 + 3 + 4) = 1\), so \(k = \frac{1}{10}\). Then \(P(X \geq 3) = \frac{3}{10} + \frac{4}{10} = \frac{7}{10}\).`],
    ['S1.7', 3, r`A test at the 5% level uses \(X \sim B(20, 0.3)\) with \(H_0: p = 0.3\) and \(H_1: p \neq 0.3\). The observed value is 2, and \(P(X \leq 2) = 0.0355\). Which conclusion is correct?`, [r`Do not reject \(H_0\), as \(0.0355 > 0.025\)`, r`Reject \(H_0\), as \(0.0355 < 0.05\)`, r`Do not reject \(H_0\), as \(0.0355 < 0.05\)`, r`Reject \(H_0\), as \(0.0355 > 0.025\)`], r`\(H_1\) has \(\neq\), so the test has two tails with 2.5% in each. \(0.0355\) is more than \(0.025\), so the result is not significant.`],
    ['S1.8', 1, 'A golf ball is modelled as a particle. What does this let you ignore?', ['Its size and its spin', 'Its mass and its weight', 'Its speed and its direction', 'Its weight and its speed'], 'A particle has mass but no size, so it can\'t spin. Its weight still acts on it.'],
    ['S1.9', 2, r`A car speeds up from 12 m s⁻¹ to 20 m s⁻¹ while it travels 64 m. What is its acceleration, if it is constant?`, [r`\(2\) m s⁻²`, r`\(4\) m s⁻²`, r`\(0.5\) m s⁻²`, r`\(0.125\) m s⁻²`], r`\(v^2 = u^2 + 2as\): \(400 = 144 + 128a\), so \(a = \frac{256}{128} = 2\). Leaving out the 2 in \(2as\) gives 4.`],
    ['S1.10', 2, r`Blocks of 3 kg and 2 kg are joined by a light string on a smooth table. A horizontal force of 20 N pulls the 3 kg block away from the other. What is the tension in the string?`, [r`\(8\) N`, r`\(12\) N`, r`\(20\) N`, r`\(10\) N`], r`For both blocks: \(20 = 5a\), so \(a = 4\). Only the string pulls the 2 kg block, so \(T = 2 \times 4 = 8\).`],
    ['S1.11', 2, r`A particle has acceleration \(a = 6t\) m s⁻². Its velocity is 2 m s⁻¹ when \(t = 0\). How far does it travel from \(t = 0\) to \(t = 2\)?`, [r`\(12\) m`, r`\(8\) m`, r`\(14\) m`, r`\(28\) m`], r`\(v = 3t^2 + 2\), then \(s = \left[t^3 + 2t\right]_0^2 = 12\). Leaving out the 2 gives 8. The velocity at \(t = 2\) is 14.`],
    ['S2.1', 3, r`A graph of \(\log_{10} y\) against \(x\) is a straight line with gradient 0.2 and intercept 1 on the vertical axis. Which equation links \(x\) and \(y\)?`, [r`\(y = 10 \times 10^{0.2x}\)`, r`\(y = 1 \times 10^{0.2x}\)`, r`\(y = 10x^{0.2}\)`, r`\(y = 0.2x + 1\)`], r`\(\log_{10} y = 0.2x + 1\), so \(y = 10^{0.2x + 1} = 10 \times 10^{0.2x}\). A graph of \(\log y\) against \(\log x\) would give \(y = ax^n\).`],
    ['S2.2', 3, r`\(P(A) = 0.5\), \(P(B|A) = 0.6\) and \(P(B|A') = 0.2\). What is \(P(A|B)\)?`, [r`\(0.75\)`, r`\(0.6\)`, r`\(0.3\)`, r`\(0.4\)`], r`\(P(A \cap B) = 0.5 \times 0.6 = 0.3\) and \(P(B) = 0.3 + 0.5 \times 0.2 = 0.4\). So \(P(A|B) = \frac{0.3}{0.4} = 0.75\).`],
    ['S2.3', 3, r`\(X \sim N(\mu, 4^2)\) and \(P(X < 10) = 0.1587\). What is the value of \(\mu\)?`, [r`\(14\)`, r`\(6\)`, r`\(26\)`, r`\(11\)`], r`\(P(Z < -1) = 0.1587\), so \(\frac{10 - \mu}{4} = -1\) and \(\mu = 14\). The probability is less than half, so the mean must be above 10.`],
    ['S2.4', 3, r`A uniform plank \(AB\) of length 6 m and weight 100 N rests on supports at \(A\) and \(C\), where \(AC = 4\) m. What is the greatest weight that can be put at \(B\) before the plank tilts?`, [r`\(50\) N`, r`\(100\) N`, r`\(150\) N`, r`\(200\) N`], r`On the point of tilting about \(C\), the force at \(A\) is 0. The plank's weight acts 1 m from \(C\) and \(B\) is 2 m from \(C\): \(100 \times 1 = 2W\), so \(W = 50\).`],
    ['S2.5', 3, r`A 5 kg box rests on a rough horizontal floor with \(\mu = 0.4\). A horizontal force of 15 N pushes it. Taking \(g = 9.8\) m s⁻², what is the friction force?`, [r`\(15\) N`, r`\(19.6\) N`, r`\(4.6\) N`, r`\(49\) N`], r`The largest possible friction is \(0.4 \times 5 \times 9.8 = 19.6\) N. The push is only 15 N, so the box stays still and friction equals the push: 15 N.`],
    ['S2.6', 2, r`A ball is hit at 20 m s⁻¹ at \(30^\circ\) above horizontal ground. Taking \(g = 9.8\) m s⁻², how long does it take to reach its highest point, to 3 significant figures?`, [r`\(1.02\) s`, r`\(2.04\) s`, r`\(1.77\) s`, r`\(0.510\) s`], r`The upward speed is \(20\sin 30^\circ = 10\). At the top it is 0, so \(t = \frac{10}{9.8} = 1.02\) s. The whole flight takes twice as long: 2.04 s.`],
    ['S2.7', 3, r`A block slides down a rough plane inclined at \(30^\circ\), with \(\mu = 0.2\). Taking \(g = 9.8\) m s⁻², what is its acceleration, to 3 significant figures?`, [r`\(3.20\) m s⁻²`, r`\(4.90\) m s⁻²`, r`\(6.60\) m s⁻²`, r`\(2.94\) m s⁻²`], r`\(mg\sin 30^\circ - 0.2mg\cos 30^\circ = ma\), so \(a = 9.8(0.5 - 0.1732) = 3.20\). Friction acts up the plane, so take it away. 4.90 leaves it out.`],
    ['S2.8', 2, r`A particle has initial velocity \((4\mathbf{i} - \mathbf{j})\) m s⁻¹ and constant acceleration \((-\mathbf{i} + 2\mathbf{j})\) m s⁻². What is its speed when \(t = 2\)?`, [r`\(\sqrt{13}\) m s⁻¹`, r`\(5\) m s⁻¹`, r`\(\sqrt{17}\) m s⁻¹`, r`\(3\sqrt{5}\) m s⁻¹`], r`\(\mathbf{v} = \mathbf{u} + \mathbf{a}t = 2\mathbf{i} + 3\mathbf{j}\). The speed is \(\sqrt{2^2 + 3^2} = \sqrt{13}\). Do not just add 2 and 3.`],
    ['P1.1', 2, r`What is the value of \((3\sqrt{2})^2 - (\sqrt{2})^4\)?`, [r`\(14\)`, r`\(2\)`, r`\(10\)`, r`\(32\)`], r`\((3\sqrt{2})^2 = 9 \times 2 = 18\) and \((\sqrt{2})^4 = 4\), so the value is \(18 - 4 = 14\). Square the 3 as well: \(3 \times 2 = 6\) is the usual slip and gives 2.`],
    ['P1.2', 3, r`What are the real solutions of \(x^4 - 5x^2 - 36 = 0\)?`, [r`\(x = \pm 3\)`, r`\(x = 9\) and \(x = -4\)`, r`\(x = \pm 3\) and \(x = \pm 2\)`, r`\(x = 3\) only`], r`Let \(u = x^2\): \((u - 9)(u + 4) = 0\). \(x^2 = 9\) gives \(\pm 3\). \(x^2 = -4\) has no real solutions.`],
    ['P1.3', 1, r`What is the solution of \(3 - 2x < 11\)?`, [r`\(x > -4\)`, r`\(x < -4\)`, r`\(x > 4\)`, r`\(x < 4\)`], r`\(-2x < 8\). Dividing by a negative number turns the sign round: \(x > -4\).`],
    ['P1.4', 2, r`The curve \(y = f(x)\) is moved 3 units to the right and 2 units down. What is the new equation?`, [r`\(y = f(x - 3) - 2\)`, r`\(y = f(x + 3) - 2\)`, r`\(y = f(x - 2) + 3\)`, r`\(y = f(x - 3) + 2\)`], r`A move to the right goes inside the bracket with the opposite sign: \(x - 3\). A move down takes 2 off the whole function.`],
    ['P1.5', 1, r`Which line is parallel to \(y = 3x + 7\) and passes through \((2, 1)\)?`, [r`\(y = 3x - 5\)`, r`\(y = 3x + 1\)`, r`\(y = -\frac{1}{3}x + \frac{5}{3}\)`, r`\(y = 3x - 1\)`], r`Parallel lines have the same gradient, 3. \(1 = 3 \times 2 + c\), so \(c = -5\).`],
    ['P1.6', 3, r`What is the equation of the tangent to the circle \(x^2 + y^2 = 25\) at the point \((4, 3)\)?`, [r`\(4x + 3y = 25\)`, r`\(3x - 4y = 0\)`, r`\(3x + 4y = 24\)`, r`\(4x - 3y = 7\)`], r`The radius to \((4, 3)\) has gradient \(\frac{3}{4}\), so the tangent has gradient \(-\frac{4}{3}\): \(y - 3 = -\frac{4}{3}(x - 4)\), which is \(4x + 3y = 25\).`],
    ['P1.7', 2, r`A student says: "If \(a > b\), then \(a^2 > b^2\)." Which values disprove this?`, [r`\(a = 1\), \(b = -3\)`, r`\(a = 3\), \(b = 1\)`, r`\(a = -3\), \(b = 1\)`, r`\(a = 0.5\), \(b = 0.2\)`], r`\(1 > -3\), but \(1^2 = 1\) is less than \((-3)^2 = 9\). \(a = -3\), \(b = 1\) does not work, because then \(a\) is not greater than \(b\).`],
    ['P1.8', 2, r`What is the coefficient of \(x^2\) in the expansion of \(\left(1 + \frac{x}{2}\right)^8\)?`, [r`\(7\)`, r`\(14\)`, r`\(28\)`, r`\(4\)`], r`\(28 \times \left(\frac{1}{2}\right)^2 = 7\). Remember to square the \(\frac{1}{2}\) as well as the \(x\).`],
    ['P1.9', 2, r`For \(0 \leq x \leq 360^\circ\), at which value of \(x\) does \(y = 3\sin 2x\) first reach its maximum?`, [r`\(45^\circ\)`, r`\(90^\circ\)`, r`\(180^\circ\)`, r`\(30^\circ\)`], r`\(\sin\) is greatest at \(90^\circ\), so \(2x = 90^\circ\) and \(x = 45^\circ\). The 3 changes the height, not the place.`],
    ['P1.10', 2, r`Which expression is equal to \(\frac{1 - \cos^2 x}{\sin x\cos x}\)?`, [r`\(\tan x\)`, r`\(\frac{1}{\tan x}\)`, r`\(\sin x\)`, r`\(1\)`], r`\(1 - \cos^2 x = \sin^2 x\), so the fraction is \(\frac{\sin^2 x}{\sin x\cos x} = \frac{\sin x}{\cos x} = \tan x\).`],
    ['P1.11', 2, r`The vectors \(4\mathbf{i} - 6\mathbf{j}\) and \(k\mathbf{i} + 9\mathbf{j}\) are parallel. What is the value of \(k\)?`, [r`\(-6\)`, r`\(6\)`, r`\(13.5\)`, r`\(-11\)`], r`\(9 = -1.5 \times (-6)\), so the multiplier is \(-1.5\) and \(k = -1.5 \times 4 = -6\).`],
    ['P1.12', 2, r`What is \(\frac{dy}{dx}\) when \(y = \frac{x^3 + 2}{x^2}\)?`, [r`\(1 - \frac{4}{x^3}\)`, r`\(\frac{3x}{2}\)`, r`\(1 + \frac{4}{x^3}\)`, r`\(1 - \frac{4}{x}\)`], r`Divide first: \(y = x + 2x^{-2}\). Then \(\frac{dy}{dx} = 1 - 4x^{-3}\). Don't differentiate the top and the bottom separately.`],
    ['P1.13', 2, r`What is the value of \(\int_1^4 \frac{1}{\sqrt{x}}\,dx\)?`, [r`\(2\)`, r`\(1\)`, r`\(-\frac{1}{2}\)`, r`\(4\)`], r`\(\int x^{-\frac{1}{2}}\,dx = 2x^{\frac{1}{2}}\). So the value is \(2(2) - 2(1) = 2\).`],
    ['P1.14', 2, r`What is the value of \(\ln(e^3\sqrt{e})\)?`, [r`\(3.5\)`, r`\(1.5\)`, r`\(3\)`, r`\(6\)`], r`\(e^3 \times e^{0.5} = e^{3.5}\), and \(\ln e^{3.5} = 3.5\). Add the powers; don't multiply them.`],
    ['P2.1', 2, r`You want to prove by contradiction that there is no largest even number. What do you assume first?`, ['There is a largest even number', 'There is no largest even number', 'There is a largest odd number', 'All even numbers are positive'], r`Always start by assuming the opposite of what you want to prove. Then \(n + 2\) gives the contradiction.`],
    ['P2.2', 1, r`\(f(x) = 2x + 3\). What is \(f^{-1}(11)\)?`, [r`\(4\)`, r`\(25\)`, r`\(\frac{1}{25}\)`, r`\(7\)`], r`Solve \(2x + 3 = 11\), so \(x = 4\). \(f^{-1}\) means the inverse function, not \(\frac{1}{f(x)}\).`],
    ['P2.3', 1, r`A sequence has \(u_1 = 3\) and \(u_{n+1} = 2u_n - 1\). What is \(u_4\)?`, [r`\(17\)`, r`\(9\)`, r`\(33\)`, r`\(24\)`], r`\(u_2 = 5\), \(u_3 = 9\), \(u_4 = 17\). Count carefully: \(u_1\) is the first term.`],
    ['P2.4', 2, r`What are the first three terms in the expansion of \((1 + x)^{-2}\)?`, [r`\(1 - 2x + 3x^2\)`, r`\(1 - 2x + x^2\)`, r`\(1 + 2x + 3x^2\)`, r`\(1 - 2x - 3x^2\)`], r`\(\frac{(-2)(-3)}{2} = 3\), and the coefficient of \(x\) is \(-2\).`],
    ['P2.5', 2, r`What are the solutions of \(\tan x = 1\) for \(0 \leq x \leq 2\pi\)?`, [r`\(\frac{\pi}{4}\) and \(\frac{5\pi}{4}\)`, r`\(\frac{\pi}{4}\) and \(\frac{3\pi}{4}\)`, r`\(\frac{\pi}{4}\) only`, r`\(\frac{\pi}{4}\) and \(\frac{7\pi}{4}\)`], r`\(\tan\) repeats every \(\pi\), so add \(\pi\) to the first answer: \(\frac{\pi}{4} + \pi = \frac{5\pi}{4}\).`],
    ['P2.6', 3, r`What is the domain of \(y = \arcsin 2x\)?`, [r`\(-\frac{1}{2} \leq x \leq \frac{1}{2}\)`, r`\(-1 \leq x \leq 1\)`, r`\(-2 \leq x \leq 2\)`, r`\(-\frac{\pi}{2} \leq x \leq \frac{\pi}{2}\)`], r`The input of arcsin must be from \(-1\) to 1. So \(-1 \leq 2x \leq 1\). The last option is the RANGE of arcsin.`],
    ['P2.7', 3, r`What is the exact value of \(\sin 75^\circ\)?`, [r`\(\frac{\sqrt{6} + \sqrt{2}}{4}\)`, r`\(\frac{\sqrt{6} - \sqrt{2}}{4}\)`, r`\(\frac{1 + \sqrt{2}}{2}\)`, r`\(\frac{\sqrt{3} + 1}{4}\)`], r`\(\sin(45^\circ + 30^\circ) = \frac{\sqrt{2}}{2} \times \frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2} \times \frac{1}{2} = \frac{\sqrt{6} + \sqrt{2}}{4}\). You can't just add \(\sin 45^\circ\) and \(\sin 30^\circ\).`],
    ['P2.8', 2, r`A curve has parametric equations \(x = t + 1\), \(y = t^2 - 4\). Where does it cross the x-axis?`, [r`\((3, 0)\) and \((-1, 0)\)`, r`\((2, 0)\) and \((-2, 0)\)`, r`\((1, 0)\) only`, r`\((3, 0)\) only`], r`\(y = 0\) when \(t = \pm 2\). These are values of \(t\), not \(x\). Put them into \(x = t + 1\): \(x = 3\) or \(x = -1\).`],
    ['P2.9', 2, r`What is \(\frac{dy}{dx}\) when \(y = \sin^3 x\)?`, [r`\(3\sin^2 x\cos x\)`, r`\(3\sin^2 x\)`, r`\(\cos^3 x\)`, r`\(3\cos^2 x\)`], r`\(\sin^3 x\) means \((\sin x)^3\). The chain rule gives \(3(\sin x)^2 \times \cos x\).`],
    ['P2.10', 3, r`The iteration \(x_{n+1} = g(x_n)\) starts close to a root, where \(g'(x) = -0.4\). What happens?`, ['It gets closer to the root, from both sides in turn', 'It gets closer to the root, from one side only', 'It moves away from the root, from both sides in turn', 'It stays at the same distance from the root'], r`The size of the gradient is below 1, so it converges. The gradient is negative, so the diagram is a cobweb, which jumps from side to side. A positive gradient gives a staircase.`],
    ['P2.11', 2, r`What is \(\int \frac{1}{3x + 2}\,dx\)?`, [r`\(\frac{1}{3}\ln|3x + 2| + c\)`, r`\(3\ln|3x + 2| + c\)`, r`\(\ln|3x + 2| + c\)`, r`\(-\frac{1}{(3x + 2)^2} + c\)`], r`Differentiating \(\ln|3x + 2|\) gives \(\frac{3}{3x + 2}\), so multiply by \(\frac{1}{3}\).`],
    ['P2.12', 1, r`\(A\) is \((1, 4, -2)\) and \(B\) is \((5, 0, 6)\). What is the midpoint of \(AB\)?`, [r`\((3, 2, 2)\)`, r`\((2, -2, 4)\)`, r`\((6, 4, 4)\)`, r`\((3, 2, 4)\)`], r`Add the coordinates and halve them. \((2, -2, 4)\) is half of \(\overrightarrow{AB}\), not the midpoint.`],
    ['S1.1', 1, r`In the large data set, a daily rainfall is given as "tr". What does this mean?`, ['Less than 0.05 mm of rain fell', 'No rain fell at all', 'The reading was not taken', 'The total was too large to measure'], r`"tr" is a trace. Treat it as 0 in calculations. A reading that was not taken is shown as "n/a".`],
    ['S1.2', 2, r`For 20 values, \(\sum x = 120\) and \(\sum x^2 = 800\). What is the standard deviation?`, [r`\(2\)`, r`\(4\)`, r`\(34\)`, r`\(6\)`], r`Variance: \(\frac{800}{20} - 6^2 = 40 - 36 = 4\). The standard deviation is \(\sqrt{4} = 2\). Don't stop at the variance.`],
    ['S1.3', 1, r`One very large value is added by mistake to a set of 50 values. Which measure will change the least?`, ['The interquartile range', 'The range', 'The standard deviation', 'The mean'], r`The interquartile range only uses the middle half of the data. The other three all use the extreme value.`],
    ['S1.4', 1, r`A regression line is found from values of \(x\) between 10 and 50. It is used to estimate \(y\) at \(x = 70\). Why may the estimate be poor?`, ['It is extrapolation', 'It is interpolation', 'The gradient is not zero', 'The line does not pass through the origin'], r`70 is outside the data, and we don't know that the pattern goes on. Interpolation is inside the data and is more reliable.`],
    ['S1.5', 3, r`\(A\) and \(B\) are mutually exclusive, and both have a probability greater than 0. Which statement must be true?`, [r`\(A\) and \(B\) are not independent`, r`\(A\) and \(B\) are independent`, r`\(P(A) + P(B) = 1\)`, r`\(P(A \cap B) = P(A) \times P(B)\)`], r`\(P(A \cap B) = 0\), but \(P(A) \times P(B)\) is more than 0. They are not equal, so the events are not independent.`],
    ['S1.6', 2, r`Which of these can NOT be modelled by a binomial distribution?`, ['Hearts in 5 cards dealt without replacement', 'Sixes in 10 rolls of a fair dice', 'Heads in 20 throws of a biased coin', 'Faulty parts in 8, if each has probability 0.02'], r`The 5 cards are dealt without replacement, so the probability of a heart changes from card to card. A binomial needs the same probability each time. A biased coin is fine.`],
    ['S1.7', 2, r`In the past, 20% of customers left a review. A manager tests whether this proportion has CHANGED. Which hypotheses are right?`, [r`\(H_0: p = 0.2\), \(H_1: p \neq 0.2\)`, r`\(H_0: p = 0.2\), \(H_1: p > 0.2\)`, r`\(H_0: p \neq 0.2\), \(H_1: p = 0.2\)`, r`\(H_0: p = 0.2\), \(H_1: p < 0.2\)`], r`"Changed" could be up or down, so the test is two-tailed. \(H_0\) always has the equals sign.`],
    ['S1.8', 1, r`What is 90 km h⁻¹ in m s⁻¹?`, [r`\(25\)`, r`\(324\)`, r`\(15\)`, r`\(1.5\)`], r`\(90 \times 1000 \div 3600 = 25\). To go from km h⁻¹ to m s⁻¹, divide by 3.6.`],
    ['S1.9', 2, r`A ball is thrown straight up at 19.6 m s⁻¹. Taking \(g = 9.8\) m s⁻², how long does it take to come back to the hand?`, [r`\(4\) s`, r`\(2\) s`, r`\(1\) s`, r`\(8\) s`], r`It takes \(19.6 \div 9.8 = 2\) s to reach the top, and the same time to come down: 4 s in total.`],
    ['S1.10', 1, r`A 5 kg box is pushed along a floor with a force of 30 N. The resistance is 10 N. What is its acceleration?`, [r`\(4\) m s⁻²`, r`\(6\) m s⁻²`, r`\(8\) m s⁻²`, r`\(100\) m s⁻²`], r`Use the resultant force: \(30 - 10 = 5a\), so \(a = 4\). 6 forgets the resistance.`],
    ['S1.11', 2, r`A particle has displacement \(s = t^3 - 3t^2\) metres. What is its acceleration when \(t = 2\)?`, [r`\(6\) m s⁻²`, r`\(0\) m s⁻²`, r`\(-4\) m s⁻²`, r`\(12\) m s⁻²`], r`Differentiate twice: \(v = 3t^2 - 6t\) and \(a = 6t - 6 = 6\). At \(t = 2\) the velocity is 0, but the acceleration is not.`],
    ['S2.1', 1, r`What does a product moment correlation coefficient of \(-0.9\) tell you?`, ['The points lie close to a line with a negative gradient', 'The gradient of the line is −0.9', 'The variables have almost no linear link', 'A rise in one variable causes a fall in the other'], r`\(r\) measures how close the points are to a straight line. It is not the gradient, and it does not prove a cause.`],
    ['S2.2', 1, r`\(P(A) = 0.4\) and \(P(A \cap B) = 0.1\). What is \(P(B | A)\)?`, [r`\(0.25\)`, r`\(0.04\)`, r`\(0.4\)`, r`\(0.3\)`], r`\(P(B | A) = \frac{P(A \cap B)}{P(A)} = \frac{0.1}{0.4} = 0.25\).`],
    ['S2.3', 1, r`Test scores are modelled by \(X \sim N(100, 15^2)\). About what percentage of scores are between 70 and 130?`, [r`\(95\%\)`, r`\(68\%\)`, r`\(99.7\%\)`, r`\(50\%\)`], r`70 and 130 are 2 standard deviations from the mean. About 68% are within 1, 95% within 2 and 99.7% within 3.`],
    ['S2.4', 1, r`A uniform seesaw is held at its centre. A 30 kg child sits 2 m from the centre. How far from the centre must a 40 kg child sit to balance it?`, [r`\(1.5\) m`, r`\(2.7\) m`, r`\(2\) m`, r`\(1\) m`], r`Moments: \(30g \times 2 = 40g \times d\), so \(d = 1.5\) m. The heavier child sits closer.`],
    ['S2.5', 3, r`A box of weight \(W\) on rough horizontal ground is pulled by a rope with tension \(T\) at an angle \(\theta\) ABOVE the horizontal. What is the normal reaction?`, [r`\(W - T\sin\theta\)`, r`\(W\)`, r`\(W + T\sin\theta\)`, r`\(W - T\cos\theta\)`], r`The rope lifts the box a little, so the ground pushes back with less than the weight. This also makes the friction smaller.`],
    ['S2.6', 3, r`A ball is hit from level ground at \(30^\circ\) above the horizontal and lands a distance \(d\) away. At which other angle, with the same speed, would it land at the same distance?`, [r`\(60^\circ\)`, r`\(45^\circ\)`, r`\(15^\circ\)`, r`\(75^\circ\)`], r`The range is \(\frac{u^2\sin 2\alpha}{g}\), and \(\sin 60^\circ = \sin 120^\circ\). \(45^\circ\) gives the greatest range.`],
    ['S2.7', 2, r`A block of weight \(W\) is held at rest on a smooth plane inclined at \(35^\circ\) by a string parallel to the plane. What is the tension?`, [r`\(W\sin 35^\circ\)`, r`\(W\cos 35^\circ\)`, r`\(W\tan 35^\circ\)`, r`\(W\)`], r`The part of the weight that acts down the plane is \(W\sin 35^\circ\). \(W\cos 35^\circ\) is the normal reaction.`],
    ['S2.8', 2, r`A particle has position vector \(\mathbf{r} = t^2\mathbf{i} + 4t\mathbf{j}\) metres. What is its speed when \(t = 1.5\)?`, [r`\(5\) m s⁻¹`, r`\(7\) m s⁻¹`, r`\(3\) m s⁻¹`, r`\(25\) m s⁻¹`], r`\(\mathbf{v} = 2t\mathbf{i} + 4\mathbf{j} = 3\mathbf{i} + 4\mathbf{j}\). The speed is \(\sqrt{9 + 16} = 5\). Don't just add 3 and 4.`],
  ];
  const book = () => (typeof module !== 'undefined' && module.exports ? require('./logic2.js') : root.Logic2).BOOK;
  const chapter = code => { const [, b, y, c] = code.match(/^([PS])(\d)\.(\d+)$/); return book().find(x => x.group.startsWith(b === 'P' ? 'Pure' : 'Stats') && x.y === +y && x.c === +c); };
  // The note for a chapter label, or ''.
  const note = (label, from = NOTES) => { const k = Object.keys(from).find(k => chapter(k).label === label); return k ? from[k] : ''; };
  const lost = label => note(label, LOST);
  // Ready for the question bank: same shape as an AI question.
  let made; // built once; callers get copies, as marks and drafts are written on them
  const questions = () => (made ||= Q.map(([code, stars, question, mark_scheme, model_answer, answer_graph, graph], i) => {
    const c = chapter(code);
    return { id: 'mb' + i, subject: 'Maths', level: 'alevel', topic: c.label, chapters: [c.label], stars, marks: mark_scheme.length, type: 'calc', question, mark_scheme, model_answer,
      answer_graph: answer_graph || null, graph: graph || null, case_study: '', source: 'bank' };
  })).map(q => ({ ...q }));
  let madeMc;
  const mcqs = () => (madeMc ||= MC.map(([code, stars, question, options, why], i) => {
    const c = chapter(code);
    return { id: 'mbm' + i, subject: 'Maths', level: 'alevel', topic: c.label, chapters: [c.label], stars, data: '', graph: null, question, options, answer: 0, why, source: 'bank' };
  })).map(q => ({ ...q }));
  const api = { NOTES, LOST, note, lost, questions, mcqs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MathsBook = api;
})(typeof window !== 'undefined' ? window : globalThis);
