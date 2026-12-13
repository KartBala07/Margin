/* AP Calculus BC — Units 1–5 (limits through analytical applications) */
window.CALC_UNITS = window.CALC_UNITS || [
  { key: "c1", name: "Limits & Continuity", era: "Unit 1" },
  { key: "c2", name: "Differentiation Basics", era: "Unit 2" },
  { key: "c3", name: "Composite, Implicit, Inverse", era: "Unit 3" },
  { key: "c4", name: "Contextual Applications", era: "Unit 4" },
  { key: "c5", name: "Analytical Applications", era: "Unit 5" },
  { key: "c6", name: "Integration & Accumulation", era: "Unit 6" },
  { key: "c7", name: "Differential Equations", era: "Unit 7" },
  { key: "c8", name: "Applications of Integration", era: "Unit 8" },
  { key: "c9", name: "Parametric, Polar, Vector", era: "Unit 9" },
  { key: "c10", name: "Infinite Series", era: "Unit 10" }
];

window.CALC_Q = (window.CALC_Q || []).concat([
  {
    id: "bc1-01", u: "c1",
    s: "Evaluate <span class='math'>lim(x→3) (x² − 9)/(x − 3)</span>.",
    o: ["0", "3", "6", "Does not exist"],
    a: 2,
    why: "Factor: (x−3)(x+3)/(x−3) = x+3 for x ≠ 3, so the limit is 6. The function has a removable discontinuity at x = 3.",
    tags: ["factoring", "removable discontinuity"]
  },
  {
    id: "bc1-02", u: "c1",
    s: "Evaluate <span class='math'>lim(x→0) sin(5x)/(2x)</span>.",
    o: ["0", "2/5", "5/2", "1"],
    a: 2,
    why: "Rewrite as (5/2)·sin(5x)/(5x). Since sin(u)/u → 1 as u → 0, the limit is 5/2.",
    tags: ["special limits", "trig"]
  },
  {
    id: "bc1-03", u: "c1",
    s: "For f(x) = (x² − 4)/(x − 2) at x = 2, which statement is true?",
    o: ["f is continuous at x = 2", "f has a jump discontinuity at x = 2",
        "f has a removable discontinuity at x = 2", "f has an infinite discontinuity at x = 2"],
    a: 2,
    why: "The limit exists and equals 4, but f(2) is undefined, so the discontinuity is removable — defining f(2) = 4 makes the function continuous.",
    tags: ["continuity", "discontinuity types"]
  },
  {
    id: "bc1-04", u: "c1",
    s: "Evaluate <span class='math'>lim(x→∞) (3x³ − 2x + 1)/(5x³ + 4x²)</span>.",
    o: ["0", "3/5", "∞", "1"],
    a: 1,
    why: "The numerator and denominator have the same degree, so the limit is the ratio of leading coefficients: 3/5.",
    tags: ["limits at infinity", "rational functions"]
  },
  {
    id: "bc1-05", u: "c1",
    s: "The Intermediate Value Theorem guarantees a solution to f(x) = 0 on [0, 2] when",
    o: ["f(0) and f(2) have opposite signs and f is continuous on [0, 2]",
        "f is differentiable on (0, 2)", "f(0) = f(2)", "f has a local maximum on [0, 2]"],
    a: 0,
    why: "IVT requires continuity on the closed interval and a value between f(0) and f(2). Opposite signs put 0 between them, so some c has f(c) = 0.",
    tags: ["IVT", "existence theorems"]
  },
  {
    id: "bc1-06", u: "c1",
    s: "Evaluate <span class='math'>lim(x→0) (1 − cos x)/x²</span>.",
    o: ["0", "1", "1/2", "∞"],
    a: 2,
    why: "Use 1 − cos x ≈ x²/2 near 0, or apply L'Hôpital twice: sin x/(2x) → 1/2. The limit is 1/2.",
    tags: ["L'Hôpital", "trig limits"]
  },
  {
    id: "bc1-07", u: "c1",
    s: "Which value of k makes f continuous at x = 1, given f(x) = (x² + kx − 3)/(x − 1) for x ≠ 1 and f(1) = k?",
    o: ["k = 1", "k = 2", "k = 3", "No value works"],
    a: 1,
    why: "For the two-sided limit to exist, the numerator must vanish at x = 1, so 1 + k − 3 = 0 and k = 2. The expression then factors as (x + 3)(x − 1)/(x − 1) = x + 3, giving a limit of 4.",
    tags: ["continuity", "parameters"]
  },
  {
    id: "bc1-08", u: "c1",
    s: "Evaluate <span class='math'>lim(x→−∞) (4x² + 1)/(2x − 3)</span>.",
    o: ["0", "−∞", "2", "∞"],
    a: 1,
    why: "The numerator has higher degree. Dividing by x gives (4x + 1/x)/(2 − 3/x). As x → −∞, 4x/2 → −∞, so the limit is −∞.",
    tags: ["limits at infinity", "end behavior"]
  },
  {
    id: "bc1-09", u: "c1",
    s: "A function has <span class='math'>lim(x→a⁻) f(x) = 3</span> and <span class='math'>lim(x→a⁺) f(x) = 3</span>, but f(a) = 5. At x = a the function has",
    o: ["A jump discontinuity", "A removable discontinuity", "An infinite discontinuity", "No discontinuity"],
    a: 1,
    why: "The two-sided limit exists (3) but does not equal the function value (5). That is a removable discontinuity, fixed by setting f(a) = 3.",
    tags: ["continuity", "discontinuity types"]
  },
  {
    id: "bc1-10", u: "c1",
    s: "Evaluate <span class='math'>lim(x→0⁺) x·ln x</span>.",
    o: ["0", "−1", "1", "−∞"],
    a: 0,
    why: "Rewrite as ln x/(1/x), giving −∞/∞. L'Hôpital gives (1/x)/(−1/x²) = −x → 0.",
    tags: ["L'Hôpital", "indeterminate forms"]
  },

  {
    id: "bc2-01", u: "c2",
    s: "Find <span class='math'>d/dx (x³ − 4x + 7)</span>.",
    o: ["3x² − 4", "3x² − 4x", "x² − 4", "3x³ − 4"],
    a: 0,
    why: "The power rule gives 3x² for x³, −4 for −4x, and 0 for the constant.",
    tags: ["power rule", "polynomials"]
  },
  {
    id: "bc2-02", u: "c2",
    s: "If <span class='math'>f(x) = x² sin x</span>, then <span class='math'>f′(x)</span> equals",
    o: ["2x cos x", "x² cos x + 2x sin x", "2x sin x + x² cos x", "2x sin x − x² cos x"],
    a: 1,
    why: "Product rule: u = x², v = sin x, so u′v + uv′ = 2x sin x + x² cos x.",
    tags: ["product rule"]
  },
  {
    id: "bc2-03", u: "c2",
    s: "Find <span class='math'>d/dx [ (3x + 1)/(x² + 2) ]</span>.",
    o: ["3/(2x)", "(3x² + 6 − 6x² − 2x)/(x² + 2)²", "(3 − 6x)/(x² + 2)²", "−6x/(x² + 2)²"],
    a: 1,
    why: "Quotient rule: [3(x² + 2) − (3x + 1)(2x)]/(x² + 2)² = (3x² + 6 − 6x² − 2x)/(x² + 2)². Simplifying gives (−3x² − 2x + 6)/(x² + 2)².",
    tags: ["quotient rule"]
  },
  {
    id: "bc2-04", u: "c2",
    s: "The derivative of <span class='math'>ln(3x)</span> is",
    o: ["1/(3x)", "3/x", "1/x", "ln 3 / x"],
    a: 2,
    why: "ln(3x) = ln 3 + ln x, so the derivative is 1/x. Chain rule also gives (1/(3x))·3 = 1/x.",
    tags: ["logarithms", "chain rule"]
  },
  {
    id: "bc2-05", u: "c2",
    s: "Find <span class='math'>d/dx (e^{2x} cos x)</span>.",
    o: ["e^{2x}(2 cos x − sin x)", "e^{2x}(cos x − 2 sin x)", "−2e^{2x} sin x", "2e^{2x} cos x"],
    a: 0,
    why: "Product rule with chain rule: 2e^{2x} cos x + e^{2x}(−sin x) = e^{2x}(2 cos x − sin x).",
    tags: ["product rule", "exponentials"]
  },
  {
    id: "bc2-06", u: "c2",
    s: "The slope of the tangent line to <span class='math'>y = x³ − 3x</span> at x = 2 is",
    o: ["3", "6", "9", "12"],
    a: 2,
    why: "y′ = 3x² − 3, so at x = 2 the slope is 12 − 3 = 9.",
    tags: ["tangent line"]
  },
  {
    id: "bc2-07", u: "c2",
    s: "Find <span class='math'>d/dx (tan x)</span>.",
    o: ["sec x", "sec² x", "cot x", "−csc² x"],
    a: 1,
    why: "The derivative of tan x is sec² x. (The derivative of cot x is −csc² x.)",
    tags: ["trig derivatives"]
  },
  {
    id: "bc2-08", u: "c2",
    s: "If <span class='math'>f(x) = √(x) + 1/x</span>, find f′(1).",
    o: ["−1/2", "1/2", "3/2", "−3/2"],
    a: 0,
    why: "Rewrite: x^{1/2} + x^{−1}. Then f′ = (1/2)x^{−1/2} − x^{−2}. At x = 1: 1/2 − 1 = −1/2.",
    tags: ["power rule", "evaluation"]
  },
  {
    id: "bc2-09", u: "c2",
    s: "Which expression gives the derivative of <span class='math'>x^x</span> for x > 0?",
    o: ["x·x^{x−1}", "x^x ln x", "x^x(ln x + 1)", "x^x / x"],
    a: 2,
    why: "Write x^x = e^{x ln x}; differentiating gives e^{x ln x}(ln x + 1) = x^x(ln x + 1).",
    tags: ["logarithmic differentiation"]
  },
  {
    id: "bc2-10", u: "c2",
    s: "The line tangent to <span class='math'>y = x²</span> at x = 3 has equation",
    o: ["y = 6x − 9", "y = 6x + 9", "y = 3x − 9", "y = 9x − 18"],
    a: 0,
    why: "Slope y′ = 6 at x = 3, point (3, 9). Point-slope: y − 9 = 6(x − 3) → y = 6x − 9.",
    tags: ["tangent line"]
  },
  {
    id: "bc2-11", u: "c2",
    s: "For what x is <span class='math'>f(x) = x³ − 3x²</span> increasing?",
    o: ["x < 0 only", "0 < x < 2", "x < 0 or x > 2", "All real x"],
    a: 2,
    why: "f′ = 3x² − 6x = 3x(x − 2). This is positive when x < 0 or x > 2, so f increases on (−∞, 0) and (2, ∞).",
    tags: ["increasing/decreasing", "sign chart"]
  },
  {
    id: "bc2-12", u: "c2",
    s: "If <span class='math'>f(x) = |x|</span>, which is true at x = 0?",
    o: ["f is differentiable with f′(0) = 0", "f is continuous but not differentiable",
        "f is neither continuous nor differentiable", "f is differentiable only from the right"],
    a: 1,
    why: "|x| is continuous everywhere, but the left-hand slope is −1 and the right-hand slope is +1, so the derivative does not exist at 0.",
    tags: ["differentiability", "absolute value"]
  },

  {
    id: "bc3-01", u: "c3",
    s: "If <span class='math'>y = (3x² + 1)⁵</span>, find dy/dx.",
    o: ["5(3x² + 1)⁴", "30x(3x² + 1)⁴", "6x(3x² + 1)⁴", "15x(3x² + 1)⁵"],
    a: 1,
    why: "Chain rule: 5(3x² + 1)⁴ · 6x = 30x(3x² + 1)⁴.",
    tags: ["chain rule"]
  },
  {
    id: "bc3-02", u: "c3",
    s: "Find <span class='math'>d/dx sin(x² + 1)</span>.",
    o: ["cos(x² + 1)", "2x cos(x² + 1)", "2x sin(x² + 1)", "−2x cos(x² + 1)"],
    a: 1,
    why: "The outer derivative is cos, multiplied by the inner derivative 2x.",
    tags: ["chain rule", "trig"]
  },
  {
    id: "bc3-03", u: "c3",
    s: "If <span class='math'>x² + y² = 25</span>, find dy/dx.",
    o: ["−x/y", "x/y", "−y/x", "2x + 2y"],
    a: 0,
    why: "Differentiate implicitly: 2x + 2y·y′ = 0, so y′ = −x/y.",
    tags: ["implicit differentiation"]
  },
  {
    id: "bc3-04", u: "c3",
    s: "The curve <span class='math'>x² + xy + y² = 7</span> has slope at (1, 2) equal to",
    o: ["−4/5", "−1", "−2/3", "4/5"],
    a: 0,
    why: "2x + y + x y′ + 2y y′ = 0. At (1,2): 2 + 2 + y′ + 4y′ = 0 → 5y′ = −4 → y′ = −4/5.",
    tags: ["implicit differentiation", "evaluation"]
  },
  {
    id: "bc3-05", u: "c3",
    s: "If <span class='math'>f(x) = x³ + x</span> and <span class='math'>f⁻¹</span> is its inverse, then <span class='math'>(f⁻¹)′(2)</span> equals",
    o: ["1/2", "1/4", "4", "1/13"],
    a: 1,
    why: "f(1) = 2 and f′(x) = 3x² + 1, so f′(1) = 4. Therefore (f⁻¹)′(2) = 1/4.",
    tags: ["inverse functions"]
  },
  {
    id: "bc3-06", u: "c3",
    s: "Find <span class='math'>d/dx ln(cos x)</span>.",
    o: ["tan x", "−tan x", "cot x", "−cot x"],
    a: 1,
    why: "Chain rule: (1/cos x)(−sin x) = −tan x.",
    tags: ["logarithms", "chain rule"]
  },
  {
    id: "bc3-07", u: "c3",
    s: "Find <span class='math'>d/dx arctan(3x)</span>.",
    o: ["3/(1 + 9x²)", "1/(1 + 9x²)", "3/(1 + 3x²)", "1/(1 + 3x²)"],
    a: 0,
    why: "The derivative of arctan u is u′/(1 + u²). With u = 3x, this is 3/(1 + 9x²).",
    tags: ["inverse trig", "chain rule"]
  },
  {
    id: "bc3-08", u: "c3",
    s: "If <span class='math'>y = e^{sin x}</span>, find dy/dx.",
    o: ["e^{sin x}", "cos x · e^{sin x}", "sin x · e^{cos x}", "e^{cos x}"],
    a: 1,
    why: "Chain rule: the derivative of the exponent sin x is cos x, so dy/dx = e^{sin x} cos x.",
    tags: ["exponentials", "chain rule"]
  },
  {
    id: "bc3-09", u: "c3",
    s: "A curve is defined by <span class='math'>x = t² − 1, y = t³ + 2t</span>. At t = 1, dy/dx equals",
    o: ["1/2", "5/2", "5", "2/5"],
    a: 1,
    why: "dy/dt = 3t² + 2 = 5 at t = 1; dx/dt = 2t = 2. So dy/dx = 5/2.",
    tags: ["parametric", "derivatives"]
  },
  {
    id: "bc3-10", u: "c3",
    s: "If <span class='math'>f(x) = (2x + 1)⁴</span>, then <span class='math'>f″(x)</span> equals",
    o: ["8(2x + 1)³", "48(2x + 1)²", "96(2x + 1)²", "24(2x + 1)²"],
    a: 1,
    why: "f′ = 8(2x + 1)³; differentiating again gives 8·3(2x + 1)²·2 = 48(2x + 1)².",
    tags: ["second derivative", "chain rule"]
  },
  {
    id: "bc3-11", u: "c3",
    s: "Find <span class='math'>d/dx [x² e^{−x}]</span>.",
    o: ["2x e^{−x}", "e^{−x}(2x − x²)", "e^{−x}(x² − 2x)", "−2x e^{−x}"],
    a: 1,
    why: "Product rule: 2x e^{−x} + x²(−e^{−x}) = e^{−x}(2x − x²).",
    tags: ["product rule", "exponentials"]
  },
  {
    id: "bc3-12", u: "c3",
    s: "The derivative of <span class='math'>arcsin(x/2)</span> is",
    o: ["1/√(4 − x²)", "2/√(4 − x²)", "1/√(1 − x²/4)", "2/√(1 − x²)"],
    a: 0,
    why: "d/dx arcsin u = u′/√(1 − u²). With u = x/2, u′ = 1/2, giving (1/2)/√(1 − x²/4) = 1/√(4 − x²).",
    tags: ["inverse trig"]
  },

  {
    id: "bc4-01", u: "c4",
    s: "A balloon's radius grows at 2 cm/s. When r = 5 cm, how fast is the volume increasing? (V = 4/3 πr³)",
    o: ["40π cm³/s", "100π cm³/s", "200π cm³/s", "500π/3 cm³/s"],
    a: 2,
    why: "dV/dt = 4πr²·dr/dt = 4π(25)(2) = 200π cm³/s.",
    tags: ["related rates", "spheres"]
  },
  {
    id: "bc4-02", u: "c4",
    s: "A ladder 10 ft long leans against a wall. Its base slides away at 1 ft/s. When the base is 6 ft from the wall, the top is sliding down at",
    o: ["0.5 ft/s", "0.75 ft/s", "1 ft/s", "1.33 ft/s"],
    a: 1,
    why: "x² + y² = 100; with x = 6, y = 8. 2x dx/dt + 2y dy/dt = 0 → dy/dt = −(6/8)(1) = −0.75 ft/s.",
    tags: ["related rates"]
  },
  {
    id: "bc4-03", u: "c4",
    s: "A particle moves along a line with <span class='math'>s(t) = t³ − 6t² + 9t</span>. Its acceleration at t = 2 is",
    o: ["−6", "0", "6", "12"],
    a: 1,
    why: "v(t) = 3t² − 12t + 9 and a(t) = 6t − 12, so a(2) = 0.",
    tags: ["particle motion"]
  },
  {
    id: "bc4-04", u: "c4",
    s: "For the particle in the previous question, at which times is it at rest?",
    o: ["t = 1 and t = 3", "t = 0 and t = 2", "t = 2 only", "t = 3 only"],
    a: 0,
    why: "Set v = 3(t² − 4t + 3) = 3(t − 1)(t − 3) = 0, so the particle is at rest at t = 1 and t = 3.",
    tags: ["particle motion"]
  },
  {
    id: "bc4-05", u: "c4",
    s: "Use a linear approximation to estimate <span class='math'>√(9.1)</span>.",
    o: ["3.0167", "3.05", "3.5", "3.0017"],
    a: 0,
    why: "At a = 9, f = 3 and f′ = 1/(2√9) = 1/6. So √9.1 ≈ 3 + (1/6)(0.1) ≈ 3.0167.",
    tags: ["linear approximation"]
  },
  {
    id: "bc4-06", u: "c4",
    s: "A cone's height equals twice its radius. If the radius grows at 0.5 cm/s, how fast does the volume grow when r = 3? (V = (1/3)πr²h)",
    o: ["9π cm³/s", "18π cm³/s", "27π cm³/s", "6π cm³/s"],
    a: 0,
    why: "With h = 2r, V = (1/3)πr²(2r) = (2/3)πr³, so dV/dt = 2πr²·dr/dt = 2π(9)(0.5) = 9π cm³/s.",
    tags: ["related rates", "cones"]
  },
  {
    id: "bc4-07", u: "c4",
    s: "The position of a particle is <span class='math'>s(t) = t² − 4t</span> for t ≥ 0. Its total distance traveled from t = 0 to t = 4 is",
    o: ["0", "4", "8", "16"],
    a: 2,
    why: "v = 2t − 4 is negative on (0, 2) and positive on (2, 4). Distance = |s(2) − s(0)| + |s(4) − s(2)| = 4 + 4 = 8.",
    tags: ["motion", "total distance"]
  },
  {
    id: "bc4-08", u: "c4",
    s: "If the volume of a cube grows at 12 cm³/s, how fast is the side length growing when s = 2 cm?",
    o: ["1 cm/s", "2 cm/s", "3 cm/s", "6 cm/s"],
    a: 0,
    why: "V = s³, so dV/dt = 3s² ds/dt. 12 = 3(4) ds/dt gives ds/dt = 1 cm/s.",
    tags: ["related rates"]
  },
  {
    id: "bc4-09", u: "c4",
    s: "Which statement correctly applies the Mean Value Theorem to <span class='math'>f(x) = x²</span> on [0, 4]?",
    o: ["There is a c with f′(c) = 4", "There is a c with f′(c) = 16",
        "MVT does not apply because f is not continuous", "The only possible c is 4"],
    a: 0,
    why: "Average rate = (16 − 0)/4 = 4, and f′(c) = 2c = 4 gives c = 2, which lies in (0, 4).",
    tags: ["MVT"]
  },
  {
    id: "bc4-10", u: "c4",
    s: "The rate at which a population grows is <span class='math'>P′(t) = 400e^{0.2t}</span> people per year. By how much does the population grow from t = 0 to t = 5?",
    o: ["400(e − 1)", "2000(e − 1)", "400e", "2000e"],
    a: 1,
    why: "∫₀⁵ 400e^{0.2t} dt = (400/0.2)(e^1 − 1) = 2000(e − 1).",
    tags: ["accumulation", "integrals"]
  },

  {
    id: "bc5-01", u: "c5",
    s: "For <span class='math'>f(x) = x³ − 3x</span>, which point is a local maximum?",
    o: ["x = −1", "x = 0", "x = 1", "x = 3"],
    a: 0,
    why: "f′ = 3(x² − 1) = 0 at x = ±1. f′ goes from + to − at x = −1, giving a local maximum there; x = 1 is a local minimum.",
    tags: ["extrema", "first derivative test"]
  },
  {
    id: "bc5-02", u: "c5",
    s: "The graph of f has <span class='math'>f″(x) > 0</span> on (0, 2). On that interval f is",
    o: ["Increasing", "Decreasing", "Concave up", "Concave down"],
    a: 2,
    why: "A positive second derivative means the slope is increasing, which is concavity upward. It says nothing directly about whether f is increasing or decreasing.",
    tags: ["concavity"]
  },
  {
    id: "bc5-03", u: "c5",
    s: "Find the absolute maximum of <span class='math'>f(x) = x³ − 12x</span> on [−3, 3].",
    o: ["f(−3) = 9", "f(−2) = 16", "f(2) = −16", "f(3) = −9"],
    a: 1,
    why: "Critical points at x = ±2. f(−3) = 9, f(−2) = 16, f(2) = −16, f(3) = −9. The absolute maximum is 16 at x = −2.",
    tags: ["absolute extrema", "closed interval"]
  },
  {
    id: "bc5-04", u: "c5",
    s: "At an inflection point of f, which must be true?",
    o: ["f′ = 0", "f″ changes sign", "f has a local extremum", "f is not differentiable"],
    a: 1,
    why: "An inflection point is where concavity changes, so f″ changes sign. f′ need not be zero, and the point need not be an extremum.",
    tags: ["inflection points"]
  },
  {
    id: "bc5-05", u: "c5",
    s: "A rectangle has perimeter 20. What is its maximum area?",
    o: ["16", "20", "25", "100"],
    a: 2,
    why: "With sides x and 10 − x, A = x(10 − x) = 10x − x². A′ = 10 − 2x = 0 gives x = 5, a square with area 25.",
    tags: ["optimization"]
  },
  {
    id: "bc5-06", u: "c5",
    s: "For <span class='math'>f(x) = (x − 1)² e^x</span>, the critical numbers are",
    o: ["x = 1 only", "x = −1 only", "x = −1 and x = 1", "x = 0 and x = 1"],
    a: 2,
    why: "f′ = 2(x − 1)e^x + (x − 1)²e^x = e^x(x − 1)(x + 1). Critical numbers are x = 1 and x = −1.",
    tags: ["critical numbers", "product rule"]
  },
  {
    id: "bc5-07", u: "c5",
    s: "The graph of f is concave down on an interval. Which could describe f there?",
    o: ["f′ increasing", "f′ decreasing", "f increasing at an increasing rate", "f is constant"],
    a: 1,
    why: "Concave down means f″ < 0, so the derivative f′ is decreasing. f itself may be increasing or decreasing.",
    tags: ["concavity"]
  },
  {
    id: "bc5-08", u: "c5",
    s: "If <span class='math'>f′(x) = x² − 4</span> and f(0) = 1, which is true?",
    o: ["f has a local max at x = −2", "f has a local min at x = −2",
        "f has a local max at x = 2", "f has no critical points"],
    a: 0,
    why: "f′ = (x−2)(x+2). At x = −2, f′ changes from + to −, so f has a local maximum. At x = 2 it changes from − to +, a local minimum.",
    tags: ["first derivative test"]
  },
  {
    id: "bc5-09", u: "c5",
    s: "L'Hôpital's rule applies directly to which limit?",
    o: ["lim(x→0) (sin x)/x", "lim(x→0) (x² + 1)/x", "lim(x→∞) (x + sin x)/x", "lim(x→1) (x − 1)/(x + 1)"],
    a: 0,
    why: "Only sin x/x gives the indeterminate form 0/0, and differentiating gives cos x/1 → 1. The others are not indeterminate: (x²+1)/x → ∞, (x + sin x)/x → 1 by squeezing, and (x−1)/(x+1) → 0 directly.",
    tags: ["L'Hôpital"]
  },
  {
    id: "bc5-10", u: "c5",
    s: "A cylindrical can must hold 100π cm³. To minimize surface area, the radius should satisfy",
    o: ["r = 5", "r = 10", "r = ∛50", "r = 100"],
    a: 2,
    why: "V = πr²h = 100π gives h = 100/r². Surface area S = 2πr² + 2πrh = 2πr² + 200π/r. Then S′ = 4πr − 200π/r² = 0, so 4πr³ = 200π and r³ = 50, i.e. r = ∛50 ≈ 3.68 cm.",
    tags: ["optimization", "cylinders"]
  },
  {
    id: "bc5-11", u: "c5",
    s: "The function <span class='math'>f(x) = x⁴</span> at x = 0 has",
    o: ["A local maximum", "A local minimum", "An inflection point", "A vertical asymptote"],
    a: 1,
    why: "f′ = 4x³ = 0 at x = 0 and f′ changes from − to +, so f has a local (and global) minimum at 0. f″ = 12x² = 0 there but does not change sign.",
    tags: ["extrema", "second derivative test"]
  },
  {
    id: "bc5-12", u: "c5",
    s: "If f is continuous on [a, b] and differentiable on (a, b) with f(a) = f(b), Rolle's Theorem guarantees",
    o: ["f′(c) = 0 for some c in (a, b)", "f is constant on [a, b]",
        "f has an inflection point", "f′(c) = 1 for some c"],
    a: 0,
    why: "Rolle's Theorem is the special case of MVT with equal endpoint values, guaranteeing a horizontal tangent somewhere inside the interval.",
    tags: ["Rolle's theorem"]
  }
]);
