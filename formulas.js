// Formula sheets: the standard equations students need to know (or are given) for each subject.
// Each entry: [name, LaTeX]. The app wraps the LaTeX in \( \) and KaTeX draws it.
// Boards differ slightly: the page tells students to check their own board's formula sheet.
(function () {
  const F = String.raw;
  const PHYS_GCSE = [
    { h: 'Forces and motion', items: [
      ['Weight', F`W = mg`], ['Work done', F`W = Fs`], ['Speed', F`v = \frac{s}{t}`], ['Acceleration', F`a = \frac{\Delta v}{t}`],
      ['Resultant force', F`F = ma`], ['Momentum', F`p = mv`], ['Motion equation', F`v^2 - u^2 = 2as`], ['Moment', F`M = Fd`],
      ['Spring force', F`F = ke`], ['Pressure', F`p = \frac{F}{A}`], ['Pressure in a liquid', F`p = h \rho g`]] },
    { h: 'Energy', items: [
      ['Kinetic energy', F`E_k = \frac{1}{2} m v^2`], ['Gravitational potential energy', F`E_p = mgh`], ['Elastic potential energy', F`E_e = \frac{1}{2} k e^2`],
      ['Power', F`P = \frac{E}{t} = \frac{W}{t}`], ['Efficiency', F`\text{efficiency} = \frac{\text{useful output}}{\text{total input}}`],
      ['Specific heat capacity', F`\Delta E = m c \Delta \theta`], ['Specific latent heat', F`E = mL`], ['Density', F`\rho = \frac{m}{V}`]] },
    { h: 'Electricity and magnetism', items: [
      ['Charge', F`Q = It`], ['Potential difference', F`V = IR`], ['Power', F`P = VI`], ['Power (current and resistance)', F`P = I^2 R`],
      ['Energy transferred', F`E = Pt`], ['Energy and charge', F`E = QV`], ['Force on a wire', F`F = BIl`],
      ['Transformer', F`\frac{V_p}{V_s} = \frac{n_p}{n_s}`], ['Transformer power', F`V_p I_p = V_s I_s`]] },
    { h: 'Waves', items: [['Wave speed', F`v = f \lambda`], ['Period', F`T = \frac{1}{f}`]] },
  ];
  const CHEM_GCSE = [
    { h: 'Amounts of substance', items: [
      ['Moles', F`n = \frac{m}{M_r}`], ['Concentration (g/dm³)', F`\text{concentration} = \frac{\text{mass}}{\text{volume}}`],
      ['Concentration (mol/dm³)', F`c = \frac{n}{V}`], ['Gas volume at room temperature and pressure', F`V = n \times 24\ \text{dm}^3`],
      ['Percentage yield', F`\frac{\text{actual yield}}{\text{theoretical yield}} \times 100`],
      ['Atom economy', F`\frac{M_r \text{ of useful product}}{\text{total } M_r \text{ of reactants}} \times 100`]] },
    { h: 'Rates, energy and separation', items: [
      ['Mean rate of reaction', F`\text{rate} = \frac{\text{quantity used or made}}{\text{time}}`],
      ['Energy change', F`\Delta H = \text{bonds broken} - \text{bonds made}`],
      ['Rf value', F`R_f = \frac{\text{distance moved by substance}}{\text{distance moved by solvent}}`]] },
  ];
  const BIO_GCSE = [
    { h: 'Cells and maths skills', items: [
      ['Magnification', F`\text{magnification} = \frac{\text{image size}}{\text{real size}}`],
      ['Percentage change', F`\frac{\text{new} - \text{original}}{\text{original}} \times 100`],
      ['Rate', F`\text{rate} = \frac{\text{amount}}{\text{time}}`],
      ['Surface area to volume ratio', F`\text{SA} : V`]] },
    { h: 'Ecology and the body', items: [
      ['Population from quadrats', F`\frac{\text{total area}}{\text{quadrat area}} \times \text{mean number per quadrat}`],
      ['Capture–recapture', F`N = \frac{n_1 \times n_2}{m}`],
      ['Cardiac output', F`\text{cardiac output} = \text{stroke volume} \times \text{heart rate}`],
      ['Body mass index', F`\text{BMI} = \frac{\text{mass (kg)}}{\text{height (m)}^2}`]] },
  ];
  const BUSINESS = [
    { h: 'Revenue, costs and profit', items: [
      ['Revenue', F`\text{revenue} = \text{price} \times \text{quantity sold}`], ['Total costs', F`\text{TC} = \text{fixed costs} + \text{variable costs}`],
      ['Profit', F`\text{profit} = \text{revenue} - \text{total costs}`], ['Gross profit', F`\text{revenue} - \text{cost of sales}`],
      ['Gross profit margin', F`\frac{\text{gross profit}}{\text{revenue}} \times 100`], ['Net (operating) profit margin', F`\frac{\text{net profit}}{\text{revenue}} \times 100`],
      ['Average rate of return', F`\frac{\text{average annual profit}}{\text{initial investment}} \times 100`]] },
    { h: 'Break-even', items: [
      ['Contribution per unit', F`\text{price} - \text{variable cost per unit}`],
      ['Break-even output', F`\frac{\text{fixed costs}}{\text{price} - \text{variable cost per unit}}`],
      ['Margin of safety', F`\text{actual output} - \text{break-even output}`]] },
    { h: 'Ratios (A-level)', items: [
      ['Current ratio', F`\frac{\text{current assets}}{\text{current liabilities}}`],
      ['Acid test ratio', F`\frac{\text{current assets} - \text{inventories}}{\text{current liabilities}}`],
      ['ROCE', F`\frac{\text{operating profit}}{\text{capital employed}} \times 100`],
      ['Capital employed', F`\text{total equity} + \text{non-current liabilities}`],
      ['Gearing', F`\frac{\text{non-current liabilities}}{\text{capital employed}} \times 100`],
      ['Inventory turnover', F`\frac{\text{cost of sales}}{\text{average inventory}}`],
      ['Receivables days', F`\frac{\text{receivables}}{\text{revenue}} \times 365`], ['Payables days', F`\frac{\text{payables}}{\text{cost of sales}} \times 365`]] },
    { h: 'People, operations and marketing', items: [
      ['Labour turnover', F`\frac{\text{number of staff leaving}}{\text{average number employed}} \times 100`],
      ['Labour productivity', F`\frac{\text{output}}{\text{number of employees}}`],
      ['Capacity utilisation', F`\frac{\text{actual output}}{\text{maximum possible output}} \times 100`],
      ['Market share', F`\frac{\text{firm's sales}}{\text{total market sales}} \times 100`],
      ['Market growth', F`\frac{\text{change in market size}}{\text{original market size}} \times 100`],
      ['Net cash flow', F`\text{cash inflows} - \text{cash outflows}`], ['Closing balance', F`\text{opening balance} + \text{net cash flow}`]] },
  ];
  const ECON = [
    { h: 'Elasticities', items: [
      ['Price elasticity of demand', F`\text{PED} = \frac{\%\Delta Q_d}{\%\Delta P}`], ['Income elasticity of demand', F`\text{YED} = \frac{\%\Delta Q_d}{\%\Delta Y}`],
      ['Cross elasticity of demand', F`\text{XED} = \frac{\%\Delta Q_d \text{ of good A}}{\%\Delta P \text{ of good B}}`], ['Price elasticity of supply', F`\text{PES} = \frac{\%\Delta Q_s}{\%\Delta P}`],
      ['Percentage change', F`\frac{\text{new} - \text{original}}{\text{original}} \times 100`]] },
    { h: 'Firms', items: [
      ['Total revenue', F`\text{TR} = P \times Q`], ['Average revenue', F`\text{AR} = \frac{\text{TR}}{Q}`], ['Marginal revenue', F`\text{MR} = \frac{\Delta \text{TR}}{\Delta Q}`],
      ['Average total cost', F`\text{ATC} = \frac{\text{TC}}{Q}`], ['Marginal cost', F`\text{MC} = \frac{\Delta \text{TC}}{\Delta Q}`], ['Profit', F`\text{TR} - \text{TC}`],
      ['Profit maximisation', F`\text{MC} = \text{MR}`], ['Allocative efficiency', F`P = \text{MC}`], ['Productive efficiency', F`\text{output at the lowest ATC}`]] },
    { h: 'Macroeconomics', items: [
      ['Aggregate demand', F`\text{AD} = C + I + G + (X - M)`],
      ['Multiplier', F`k = \frac{1}{1 - \text{MPC}} = \frac{1}{\text{MPW}}`], ['Marginal propensity to withdraw', F`\text{MPW} = \text{MPS} + \text{MPT} + \text{MPM}`],
      ['Index number', F`\frac{\text{value}}{\text{base year value}} \times 100`], ['Real value', F`\frac{\text{nominal value}}{\text{price index}} \times 100`],
      ['Unemployment rate', F`\frac{\text{unemployed}}{\text{labour force}} \times 100`],
      ['Terms of trade', F`\frac{\text{index of export prices}}{\text{index of import prices}} \times 100`]] },
  ];
  window.FORMULAS = {
    'Maths|gcse': [
      { h: 'Number and algebra', items: [
        ['Quadratic formula', F`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`], ['Compound growth', F`A = P\left(1 + \frac{r}{100}\right)^n`],
        ['Percentage change', F`\frac{\text{change}}{\text{original}} \times 100`], ['nth term of a linear sequence', F`a + (n - 1)d`]] },
      { h: 'Shapes', items: [
        ['Area of a triangle', F`\frac{1}{2} b h`], ['Area of a triangle (trig)', F`\frac{1}{2} a b \sin C`], ['Area of a trapezium', F`\frac{1}{2}(a + b)h`],
        ['Area of a circle', F`\pi r^2`], ['Circumference', F`2 \pi r = \pi d`], ['Arc length', F`\frac{\theta}{360} \times 2 \pi r`], ['Sector area', F`\frac{\theta}{360} \times \pi r^2`],
        ['Volume of a prism', F`\text{area of cross-section} \times \text{length}`], ['Volume of a cylinder', F`\pi r^2 h`],
        ['Volume of a cone', F`\frac{1}{3} \pi r^2 h`], ['Curved surface of a cone', F`\pi r l`], ['Volume of a sphere', F`\frac{4}{3} \pi r^3`],
        ['Surface area of a sphere', F`4 \pi r^2`], ['Volume of a pyramid', F`\frac{1}{3} \times \text{base area} \times h`]] },
      { h: 'Triangles', items: [
        ['Pythagoras', F`a^2 + b^2 = c^2`], ['Sine', F`\sin \theta = \frac{\text{opp}}{\text{hyp}}`], ['Cosine', F`\cos \theta = \frac{\text{adj}}{\text{hyp}}`],
        ['Tangent', F`\tan \theta = \frac{\text{opp}}{\text{adj}}`], ['Sine rule', F`\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}`], ['Cosine rule', F`a^2 = b^2 + c^2 - 2bc \cos A`]] },
      { h: 'Graphs, rates and probability', items: [
        ['Gradient', F`m = \frac{y_2 - y_1}{x_2 - x_1}`], ['Straight line', F`y = mx + c`], ['Circle, centre the origin', F`x^2 + y^2 = r^2`],
        ['Speed', F`\text{speed} = \frac{\text{distance}}{\text{time}}`], ['Density', F`\text{density} = \frac{\text{mass}}{\text{volume}}`], ['Pressure', F`\text{pressure} = \frac{\text{force}}{\text{area}}`],
        ['Either of two events (mutually exclusive)', F`P(A \text{ or } B) = P(A) + P(B)`], ['Both of two events (independent)', F`P(A \text{ and } B) = P(A) \times P(B)`]] },
    ],
    'Maths|alevel': [
      { h: 'Algebra and sequences', items: [
        ['Discriminant', F`b^2 - 4ac`], ['Laws of logs', F`\log_a xy = \log_a x + \log_a y`], ['Log of a power', F`\log_a x^k = k \log_a x`],
        ['Binomial expansion', F`(a + b)^n = a^n + \binom{n}{1} a^{n-1} b + \binom{n}{2} a^{n-2} b^2 + \dots + b^n`],
        ['Arithmetic series', F`S_n = \frac{n}{2}[2a + (n - 1)d]`], ['Geometric term', F`u_n = a r^{n-1}`], ['Geometric series', F`S_n = \frac{a(1 - r^n)}{1 - r}`],
        ['Sum to infinity', F`S_\infty = \frac{a}{1 - r}, \ |r| < 1`]] },
      { h: 'Trigonometry (radians)', items: [
        ['Identity', F`\sin^2 \theta + \cos^2 \theta = 1`], ['Tangent', F`\tan \theta = \frac{\sin \theta}{\cos \theta}`], ['Secant identity', F`1 + \tan^2 \theta = \sec^2 \theta`],
        ['Double angle (sine)', F`\sin 2A = 2 \sin A \cos A`], ['Double angle (cosine)', F`\cos 2A = \cos^2 A - \sin^2 A = 1 - 2\sin^2 A`],
        ['Compound angle (sine)', F`\sin(A \pm B) = \sin A \cos B \pm \cos A \sin B`], ['Compound angle (cosine)', F`\cos(A \pm B) = \cos A \cos B \mp \sin A \sin B`],
        ['Arc length', F`s = r \theta`], ['Sector area', F`A = \frac{1}{2} r^2 \theta`]] },
      { h: 'Differentiation', items: [
        ['Power', F`\frac{d}{dx} x^n = n x^{n-1}`], ['Exponential', F`\frac{d}{dx} e^{kx} = k e^{kx}`], ['Log', F`\frac{d}{dx} \ln x = \frac{1}{x}`],
        ['Sine', F`\frac{d}{dx} \sin kx = k \cos kx`], ['Cosine', F`\frac{d}{dx} \cos kx = -k \sin kx`],
        ['Product rule', F`\frac{d}{dx}(uv) = u \frac{dv}{dx} + v \frac{du}{dx}`], ['Quotient rule', F`\frac{d}{dx}\left(\frac{u}{v}\right) = \frac{v \frac{du}{dx} - u \frac{dv}{dx}}{v^2}`],
        ['Chain rule', F`\frac{dy}{dx} = \frac{dy}{du} \times \frac{du}{dx}`]] },
      { h: 'Integration', items: [
        ['Power', F`\int x^n \, dx = \frac{x^{n+1}}{n + 1} + c, \ n \neq -1`], ['One over x', F`\int \frac{1}{x} \, dx = \ln |x| + c`],
        ['Exponential', F`\int e^{kx} \, dx = \frac{1}{k} e^{kx} + c`], ['By parts', F`\int u \frac{dv}{dx} \, dx = uv - \int v \frac{du}{dx} \, dx`]] },
      { h: 'Statistics and mechanics', items: [
        ['Binomial probability', F`P(X = r) = \binom{n}{r} p^r (1 - p)^{n - r}`], ['Binomial mean and variance', F`\mu = np, \ \sigma^2 = np(1 - p)`],
        ['Standard normal', F`Z = \frac{X - \mu}{\sigma}`], ['suvat', F`v = u + at`], ['suvat', F`s = ut + \frac{1}{2} a t^2`], ['suvat', F`s = \frac{1}{2}(u + v)t`],
        ['suvat', F`v^2 = u^2 + 2as`], ['suvat', F`s = vt - \frac{1}{2} a t^2`], ["Newton's second law", F`F = ma`], ['Weight', F`W = mg`],
        ['Friction', F`F \le \mu R`], ['Moment', F`\text{moment} = \text{force} \times \text{perpendicular distance}`]] },
    ],
    'Physics|gcse': PHYS_GCSE,
    'Chemistry|gcse': CHEM_GCSE,
    'Chemistry|alevel': [
      { h: 'Amounts and gases', items: [
        ['Moles', F`n = \frac{m}{M_r}`], ['Solutions', F`n = cV`], ['Ideal gas equation', F`pV = nRT`],
        ['Percentage yield', F`\frac{\text{actual yield}}{\text{theoretical yield}} \times 100`],
        ['Atom economy', F`\frac{M_r \text{ of desired product}}{\text{total } M_r \text{ of reactants}} \times 100`]] },
      { h: 'Energetics', items: [
        ['Heat energy', F`q = mc\Delta T`], ['Enthalpy change', F`\Delta H = -\frac{q}{n}`], ['Gibbs free energy', F`\Delta G = \Delta H - T \Delta S`],
        ['Cell EMF', F`E^\circ_{\text{cell}} = E^\circ_{\text{positive}} - E^\circ_{\text{negative}}`]] },
      { h: 'Equilibria and kinetics', items: [
        ['Equilibrium constant', F`K_c = \frac{[C]^c [D]^d}{[A]^a [B]^b}`], ['Partial pressure', F`p_A = \text{mole fraction of A} \times \text{total pressure}`],
        ['Rate equation', F`\text{rate} = k[A]^m [B]^n`], ['Arrhenius equation', F`k = A e^{-E_a / RT}`], ['Arrhenius (log form)', F`\ln k = \ln A - \frac{E_a}{RT}`]] },
      { h: 'Acids and bases', items: [
        ['pH', F`\text{pH} = -\log_{10} [\text{H}^+]`], ['Ionic product of water', F`K_w = [\text{H}^+][\text{OH}^-]`],
        ['Acid dissociation constant', F`K_a = \frac{[\text{H}^+][\text{A}^-]}{[\text{HA}]}`], ['pKa', F`\text{p}K_a = -\log_{10} K_a`]] },
    ],
    'Biology|gcse': BIO_GCSE,
    'Business|gcse': BUSINESS.slice(0, 2).concat(BUSINESS.slice(3)),
    'Business|alevel': BUSINESS,
    'Economics|gcse': ECON,
    'Economics|alevel': ECON,
    'Combined Science|gcse': [...BIO_GCSE, ...CHEM_GCSE, ...PHYS_GCSE],
  };
})();
