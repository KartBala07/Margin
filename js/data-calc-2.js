/* AP Calculus BC — Units 6–8 (integration, differential equations, applications) */
window.CALC_Q = (window.CALC_Q || []).concat([
  {
    id: "bc6-01", u: "c6",
    s: "Evaluate <span class='math'>∫₀² (3x² + 1) dx</span>.",
    o: ["8", "9", "10", "12"],
    a: 2,
    why: "An antiderivative is x³ + x. Evaluating from 0 to 2 gives (8 + 2) − 0 = 10.",
    tags: ["definite integrals", "FTC"]
  },
  {
    id: "bc6-02", u: "c6",
    s: "If <span class='math'>F(x) = ∫₁ˣ √(t³ + 1) dt</span>, then F′(2) equals",
    o: ["3", "√9 = 3", "√7", "2√9"],
    a: 1,
    why: "By the Fundamental Theorem of Calculus, F′(x) = √(x³ + 1). At x = 2, that is √9 = 3.",
    tags: ["FTC", "accumulation"]
  },
  {
    id: "bc6-03", u: "c6",
    s: "Evaluate <span class='math'>∫ x e^{x²} dx</span>.",
    o: ["(1/2)e^{x²} + C", "e^{x²} + C", "2e^{x²} + C", "(1/2)x²e^{x²} + C"],
    a: 0,
    why: "Let u = x², du = 2x dx. Then the integral is (1/2)∫e^u du = (1/2)e^{x²} + C.",
    tags: ["u-substitution"]
  },
  {
    id: "bc6-04", u: "c6",
    s: "Evaluate <span class='math'>∫ ln x dx</span>.",
    o: ["x ln x − x + C", "1/x + C", "x ln x + C", "(ln x)²/2 + C"],
    a: 0,
    why: "Integration by parts with u = ln x, dv = dx gives x ln x − ∫1 dx = x ln x − x + C.",
    tags: ["integration by parts", "BC only"]
  },
  {
    id: "bc6-05", u: "c6",
    s: "Evaluate <span class='math'>∫₀^{π/2} sin x dx</span>.",
    o: ["0", "1/2", "1", "π/2"],
    a: 2,
    why: "The antiderivative of sin x is −cos x. Evaluating: −cos(π/2) + cos 0 = 0 + 1 = 1.",
    tags: ["definite integrals", "trig"]
  },
  {
    id: "bc6-06", u: "c6",
    s: "Using u-substitution, <span class='math'>∫ 2x(x² + 1)⁵ dx</span> equals",
    o: ["(x² + 1)⁶ + C", "(x² + 1)⁶/6 + C", "2(x² + 1)⁶ + C", "(x² + 1)⁵/5 + C"],
    a: 1,
    why: "Let u = x² + 1, du = 2x dx. Then ∫u⁵ du = u⁶/6 + C.",
    tags: ["u-substitution"]
  },
  {
    id: "bc6-07", u: "c6",
    s: "The average value of <span class='math'>f(x) = x²</span> on [0, 3] is",
    o: ["3", "9", "27", "1"],
    a: 0,
    why: "Average value = (1/3)∫₀³ x² dx = (1/3)(27/3) = 3.",
    tags: ["average value"]
  },
  {
    id: "bc6-08", u: "c6",
    s: "Evaluate <span class='math'>∫ 1/(x² + 4) dx</span>.",
    o: ["(1/2)arctan(x/2) + C", "arctan(x/2) + C", "(1/4)arctan(x/4) + C", "ln(x² + 4) + C"],
    a: 0,
    why: "Use the form ∫dx/(x² + a²) = (1/a)arctan(x/a) + C with a = 2.",
    tags: ["inverse trig integrals"]
  },
  {
    id: "bc6-09", u: "c6",
    s: "Evaluate <span class='math'>∫₁^∞ 1/x² dx</span>.",
    o: ["1", "2", "∞ (diverges)", "0"],
    a: 0,
    why: "lim(b→∞) ∫₁ᵇ x^{−2} dx = lim(−1/b + 1) = 1. The improper integral converges to 1.",
    tags: ["improper integrals", "BC only"]
  },
  {
    id: "bc6-10", u: "c6",
    s: "The integral <span class='math'>∫₁^∞ 1/x dx</span>",
    o: ["Converges to 1", "Converges to ln 2", "Diverges", "Converges to 0"],
    a: 2,
    why: "∫₁ᵇ 1/x dx = ln b, which grows without bound as b → ∞. This is the borderline p-series case p = 1.",
    tags: ["improper integrals", "p-test"]
  },
  {
    id: "bc6-11", u: "c6",
    s: "Evaluate <span class='math'>∫ (2x + 3)/(x² + 3x + 1) dx</span>.",
    o: ["ln|x² + 3x + 1| + C", "2ln|x² + 3x + 1| + C", "arctan(x² + 3x + 1) + C", "(x² + 3x + 1)² + C"],
    a: 0,
    why: "The numerator is exactly the derivative of the denominator, so the integral is ln|denominator| + C.",
    tags: ["u-substitution", "logarithms"]
  },
  {
    id: "bc6-12", u: "c6",
    s: "Evaluate <span class='math'>∫₀¹ x√(x² + 1) dx</span>.",
    o: ["(2√2 − 1)/3", "2√2/3", "(2√2)/3 − 1", "√2 − 1"],
    a: 0,
    why: "u = x² + 1, du = 2x dx; bounds 1 to 2. Integral = (1/2)·(2/3)u^{3/2} from 1 to 2 = (1/3)(2√2 − 1).",
    tags: ["u-substitution", "definite integrals"]
  },
  {
    id: "bc6-13", u: "c6",
    s: "If <span class='math'>∫₀³ f(x) dx = 7</span> and <span class='math'>∫₀³ g(x) dx = 2</span>, then <span class='math'>∫₀³ [2f(x) − 3g(x)] dx</span> equals",
    o: ["8", "11", "14", "20"],
    a: 0,
    why: "Linearity: 2(7) − 3(2) = 14 − 6 = 8.",
    tags: ["properties of integrals"]
  },
  {
    id: "bc6-14", u: "c6",
    s: "Which technique is best for <span class='math'>∫ x/(x² − 4) dx</span>?",
    o: ["u-substitution with u = x² − 4", "Integration by parts",
        "Partial fractions with repeated linear factors", "Trigonometric substitution x = 2 sec θ"],
    a: 0,
    why: "Since the numerator is half the derivative of the denominator, u = x² − 4 gives (1/2)ln|x² − 4| + C directly. Partial fractions also works but is unnecessary.",
    tags: ["technique choice"]
  },
  {
    id: "bc6-15", u: "c6",
    s: "Evaluate <span class='math'>∫₋₁¹ x³ dx</span>.",
    o: ["0", "1/2", "1/4", "2"],
    a: 0,
    why: "x³ is an odd function integrated over a symmetric interval, so the integral is 0. Directly: x⁴/4 from −1 to 1 gives 1/4 − 1/4 = 0.",
    tags: ["definite integrals", "symmetry"]
  },
  {
    id: "bc6-16", u: "c6",
    s: "The function <span class='math'>F(x) = ∫₀^{x²} cos t dt</span> has derivative",
    o: ["cos(x²)", "2x cos(x²)", "−sin(x²)", "2x cos x"],
    a: 1,
    why: "By FTC with the chain rule: F′(x) = cos(x²)·2x.",
    tags: ["FTC", "chain rule"]
  },

  {
    id: "bc7-01", u: "c7",
    s: "The general solution of <span class='math'>dy/dx = 3y</span> is",
    o: ["y = 3e^x + C", "y = Ce^{3x}", "y = Ce^{x/3}", "y = 3x + C"],
    a: 1,
    why: "Separate: dy/y = 3 dx, so ln|y| = 3x + C and y = Ce^{3x}.",
    tags: ["separation of variables"]
  },
  {
    id: "bc7-02", u: "c7",
    s: "If <span class='math'>dy/dx = x/y</span> and y(0) = 2, then y² equals",
    o: ["x² + 4", "x² + 2", "2x² + 4", "x²/2 + 4"],
    a: 0,
    why: "Separate: y dy = x dx, so y²/2 = x²/2 + C. With y(0) = 2, C = 2, giving y² = x² + 4.",
    tags: ["separation of variables", "initial value"]
  },
  {
    id: "bc7-03", u: "c7",
    s: "A population grows logistically with carrying capacity 500 and is currently 100 and growing at 4 per year. Using <span class='math'>dP/dt = kP(1 − P/500)</span>, k equals",
    o: ["0.02", "0.01", "0.05", "0.04"],
    a: 2,
    why: "Substitute: 4 = k(100)(1 − 100/500) = 80k, so k = 4/80 = 0.05.",
    tags: ["logistic growth"]
  },
  {
    id: "bc7-04", u: "c7",
    s: "Using Euler's method with step size 0.5 for <span class='math'>dy/dx = x + y</span>, y(0) = 1, the approximation of y(0.5) is",
    o: ["1.5", "2.0", "2.5", "3.0"],
    a: 0,
    why: "Slope at (0, 1) is 1, so y(0.5) ≈ 1 + 0.5(1) = 1.5.",
    tags: ["Euler's method"]
  },
  {
    id: "bc7-05", u: "c7",
    s: "For the logistic differential equation <span class='math'>dP/dt = 0.4P(1 − P/200)</span>, the population is growing fastest when P equals",
    o: ["50", "100", "150", "200"],
    a: 1,
    why: "The rate is a downward parabola in P with maximum at half the carrying capacity, P = L/2 = 100.",
    tags: ["logistic growth"]
  },
  {
    id: "bc7-06", u: "c7",
    s: "A radioactive sample decays at a rate proportional to its mass. If it loses half its mass in 10 years, the model is",
    o: ["m = m₀e^{−0.0693t}", "m = m₀e^{−0.1t}", "m = m₀e^{0.0693t}", "m = m₀ − 0.5t"],
    a: 0,
    why: "Half-life 10 means e^{−10k} = 1/2, so k = ln2/10 ≈ 0.0693.",
    tags: ["exponential decay"]
  },
  {
    id: "bc7-07", u: "c7",
    s: "The solution to <span class='math'>dy/dx = 2x</span> with y(1) = 4 is",
    o: ["y = x² + 3", "y = x² + 4", "y = 2x² + 2", "y = x² − 3"],
    a: 0,
    why: "Integrate: y = x² + C. y(1) = 4 gives 1 + C = 4, so C = 3.",
    tags: ["initial value problems"]
  },
  {
    id: "bc7-08", u: "c7",
    s: "A slope field for <span class='math'>dy/dx = x − y</span> shows segments with slope zero along which curve?",
    o: ["y = x", "y = −x", "y = x²", "y = 0"],
    a: 0,
    why: "Slope zero requires x − y = 0, i.e. y = x. Solution curves flatten where they cross that line.",
    tags: ["slope fields"]
  },
  {
    id: "bc7-09", u: "c7",
    s: "If <span class='math'>dy/dt = 0.05y</span> and y(0) = 200, then y(20) is closest to",
    o: ["400", "500", "543", "600"],
    a: 2,
    why: "y = 200e^{0.05t}; at t = 20, y = 200e^1 ≈ 543.7.",
    tags: ["exponential growth"]
  },
  {
    id: "bc7-10", u: "c7",
    s: "Which differential equation produces the logistic curve <span class='math'>y = 300/(1 + 5e^{−0.2t})</span>?",
    o: ["dy/dt = 0.2y(1 − y/300)", "dy/dt = 0.2y", "dy/dt = 5y(1 − y/300)", "dy/dt = 0.2(300 − y)"],
    a: 0,
    why: "The solution has carrying capacity 300 and growth constant 0.2, matching dy/dt = 0.2y(1 − y/300).",
    tags: ["logistic growth"]
  },

  {
    id: "bc8-01", u: "c8",
    s: "The area between <span class='math'>y = x</span> and <span class='math'>y = x²</span> from x = 0 to x = 1 is",
    o: ["1/6", "1/3", "1/2", "1"],
    a: 0,
    why: "On [0,1], x ≥ x². ∫₀¹ (x − x²) dx = 1/2 − 1/3 = 1/6.",
    tags: ["area between curves"]
  },
  {
    id: "bc8-02", u: "c8",
    s: "The volume of the solid formed by rotating <span class='math'>y = √x</span> about the x-axis from x = 0 to 4 is",
    o: ["4π", "8π", "16π", "32π"],
    a: 1,
    why: "Disk method: V = π∫₀⁴ x dx = π(8) = 8π.",
    tags: ["volume of revolution", "disk method"]
  },
  {
    id: "bc8-03", u: "c8",
    s: "Rotating the region between <span class='math'>y = x</span> and <span class='math'>y = x²</span> about the x-axis uses which integral for volume?",
    o: ["π∫₀¹ (x² − x⁴) dx", "π∫₀¹ (x − x²)² dx", "2π∫₀¹ x(x − x²) dx", "π∫₀¹ (x⁴ − x²) dx"],
    a: 0,
    why: "Washer method with outer radius x and inner radius x²: V = π∫₀¹ (x² − x⁴) dx.",
    tags: ["washer method"]
  },
  {
    id: "bc8-04", u: "c8",
    s: "The arc length of <span class='math'>y = (2/3)x^{3/2}</span> from x = 0 to 3 is",
    o: ["14/3", "16/3", "7", "8"],
    a: 0,
    why: "y′ = √x, so L = ∫₀³ √(1 + x) dx = (2/3)(1 + x)^{3/2} from 0 to 3 = (2/3)(8 − 1) = 14/3.",
    tags: ["arc length"]
  },
  {
    id: "bc8-05", u: "c8",
    s: "The volume of the solid whose cross-sections perpendicular to the x-axis are squares with side <span class='math'>√x</span>, from x = 0 to 4, is",
    o: ["4", "8", "16", "2π"],
    a: 1,
    why: "Each cross-section has area (√x)² = x, so V = ∫₀⁴ x dx = 8.",
    tags: ["cross sections"]
  },
  {
    id: "bc8-06", u: "c8",
    s: "The region bounded by <span class='math'>y = 4 − x²</span> and the x-axis is rotated about the x-axis. Its volume is",
    o: ["(256/15)π", "(512/15)π", "32π", "(64/5)π"],
    a: 1,
    why: "Bounds x = ±2. V = π∫₋₂² (4 − x²)² dx = π∫₋₂² (16 − 8x² + x⁴) dx = π(64 − 128/3 + 64/5) = 512π/15.",
    tags: ["disk method", "even functions"]
  },
  {
    id: "bc8-07", u: "c8",
    s: "The area enclosed by <span class='math'>x = y²</span> and <span class='math'>x = 4</span> is",
    o: ["32/3", "16/3", "8", "16"],
    a: 1,
    why: "Integrate with respect to y from −2 to 2: ∫₋₂² (4 − y²) dy = [4y − y³/3]₋₂² = (8 − 8/3) − (−8 + 8/3) = 16/3.",
    tags: ["area between curves", "integrating with respect to y"]
  },
  {
    id: "bc8-08", u: "c8",
    s: "A tank's cross-sectional area at height y is <span class='math'>A(y) = 4 − y</span> for 0 ≤ y ≤ 4. Its volume is",
    o: ["4", "8", "12", "16"],
    a: 1,
    why: "V = ∫₀⁴ (4 − y) dy = [4y − y²/2]₀⁴ = 16 − 8 = 8.",
    tags: ["volume by slicing"]
  },
  {
    id: "bc8-09", u: "c8",
    s: "The average value of <span class='math'>f(x) = sin x</span> on [0, π] is",
    o: ["0", "1/π", "2/π", "1"],
    a: 2,
    why: "Average = (1/π)∫₀^π sin x dx = (1/π)(2) = 2/π.",
    tags: ["average value"]
  },
  {
    id: "bc8-10", u: "c8",
    s: "Rotating the region under <span class='math'>y = 1/x</span> from x = 1 to ∞ about the x-axis produces",
    o: ["Finite volume and finite surface area", "Finite volume and infinite surface area",
        "Infinite volume and finite surface area", "Both infinite"],
    a: 1,
    why: "V = π∫₁^∞ x^{−2} dx = π, but the surface area integral involves 1/x and diverges — Gabriel's Horn.",
    tags: ["improper integrals", "surface area", "BC only"]
  },
  {
    id: "bc8-11", u: "c8",
    s: "The length of the curve <span class='math'>x = t², y = t³</span> from t = 0 to t = 1 is",
    o: ["∫₀¹ √(4t² + 9t⁴) dt", "∫₀¹ (2t + 3t²) dt", "∫₀¹ √(2t + 3t²) dt", "∫₀¹ √(4t + 9t²) dt"],
    a: 0,
    why: "For parametric curves, L = ∫√((dx/dt)² + (dy/dt)²) dt = ∫√(4t² + 9t⁴) dt.",
    tags: ["parametric arc length"]
  },
  {
    id: "bc8-12", u: "c8",
    s: "If the area under f from 0 to 5 is 20 and the area above f (negative region) from 5 to 8 is 6, then <span class='math'>∫₀⁸ f dx</span> equals",
    o: ["26", "14", "20", "−14"],
    a: 1,
    why: "The second region contributes −6, so the signed integral is 20 − 6 = 14. (Total area would be 26.)",
    tags: ["signed area", "definite integrals"]
  }
]);
