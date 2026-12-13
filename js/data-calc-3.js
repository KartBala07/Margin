/* AP Calculus BC — Units 9–10 (parametric/polar/vector, infinite series) */
window.CALC_Q = (window.CALC_Q || []).concat([
  {
    id: "bc9-01", u: "c9",
    s: "The curve <span class='math'>x = 3 cos t, y = 2 sin t</span> traces",
    o: ["A circle of radius 1", "An ellipse with semi-axes 3 and 2", "A parabola", "A line segment"],
    a: 1,
    why: "Since cos²t + sin²t = 1, (x/3)² + (y/2)² = 1 — an ellipse centered at the origin with horizontal semi-axis 3 and vertical semi-axis 2.",
    tags: ["parametric curves"]
  },
  {
    id: "bc9-02", u: "c9",
    s: "For <span class='math'>x = t², y = t³</span>, the slope dy/dx at t = 2 is",
    o: ["1", "2", "3", "6"],
    a: 2,
    why: "dy/dt = 3t² = 12, dx/dt = 2t = 4, so dy/dx = 3.",
    tags: ["parametric derivatives"]
  },
  {
    id: "bc9-03", u: "c9",
    s: "Convert the polar point <span class='math'>(r, θ) = (4, π/3)</span> to rectangular coordinates.",
    o: ["(2, 2√3)", "(2√3, 2)", "(4, 4√3)", "(−2, 2√3)"],
    a: 0,
    why: "x = 4cos(π/3) = 2 and y = 4sin(π/3) = 2√3.",
    tags: ["polar coordinates"]
  },
  {
    id: "bc9-04", u: "c9",
    s: "The area enclosed by the polar curve <span class='math'>r = 2</span> for 0 ≤ θ ≤ 2π is",
    o: ["2π", "4π", "8π", "16π"],
    a: 1,
    why: "A = ½∫₀^{2π} r² dθ = ½∫₀^{2π} 4 dθ = ½(4)(2π) = 4π, matching a circle of radius 2.",
    tags: ["polar area"]
  },
  {
    id: "bc9-05", u: "c9",
    s: "The polar curve <span class='math'>r = 1 + cos θ</span> is a",
    o: ["Limaçon with an inner loop", "Cardioid", "Rose with four petals", "Circle"],
    a: 1,
    why: "The form r = a(1 + cos θ) with a = 1 is a cardioid, a heart-shaped limaçon that passes through the pole at θ = π.",
    tags: ["polar curves"]
  },
  {
    id: "bc9-06", u: "c9",
    s: "For the polar curve <span class='math'>r = θ</span>, dy/dx at θ = π/2 is",
    o: ["−2/π", "2/π", "π/2", "−π/2"],
    a: 0,
    why: "x = θcos θ, y = θsin θ. dx/dθ = cos θ − θsin θ = −π/2 at π/2; dy/dθ = sin θ + θcos θ = 1. So dy/dx = 1/(−π/2) = −2/π.",
    tags: ["polar derivatives"]
  },
  {
    id: "bc9-07", u: "c9",
    s: "A particle's position is <span class='math'>⟨t², t³⟩</span>. Its speed at t = 1 is",
    o: ["√5", "√13", "5", "13"],
    a: 1,
    why: "Velocity = ⟨2t, 3t²⟩ = ⟨2, 3⟩ at t = 1; speed = √(4 + 9) = √13.",
    tags: ["vector motion"]
  },
  {
    id: "bc9-08", u: "c9",
    s: "The length of the polar curve <span class='math'>r = θ</span> from θ = 0 to θ = π is",
    o: ["∫₀^π √(1 + θ²) dθ", "∫₀^π θ dθ", "∫₀^π √θ dθ", "2π"],
    a: 0,
    why: "Polar arc length is L = ∫√(r² + (dr/dθ)²) dθ = ∫₀^π √(θ² + 1) dθ.",
    tags: ["polar arc length"]
  },
  {
    id: "bc9-09", u: "c9",
    s: "Which rectangular equation matches <span class='math'>r = 2 sec θ</span>?",
    o: ["x = 2", "y = 2", "x² + y² = 4", "y = 2x"],
    a: 0,
    why: "r cos θ = x, so multiplying r = 2/cos θ by cos θ gives r cos θ = 2, i.e. x = 2.",
    tags: ["polar to rectangular"]
  },
  {
    id: "bc9-10", u: "c9",
    s: "A particle moves with velocity <span class='math'>⟨3t², 4t⟩</span> and initial position ⟨0, 1⟩. Its position at t = 1 is",
    o: ["⟨1, 3⟩", "⟨3, 4⟩", "⟨1, 2⟩", "⟨3, 5⟩"],
    a: 0,
    why: "Integrate: x = t³ = 1, y = 2t² + 1 = 3 (using the initial y = 1). Position ⟨1, 3⟩.",
    tags: ["vector motion", "integration"]
  },
  {
    id: "bc9-11", u: "c9",
    s: "The slope of the tangent to <span class='math'>r = 1 + sin θ</span> at θ = 0 is",
    o: ["0", "1", "−1", "Undefined"],
    a: 1,
    why: "At θ = 0, the point is (1, 0). dy/dθ = cos θ(1 + sin θ) + sin θcos θ = 1 at 0; dx/dθ = −sin θ(1+sin θ) + cos²θ = 1. Slope = 1.",
    tags: ["polar derivatives"]
  },
  {
    id: "bc9-12", u: "c9",
    s: "The area inside one petal of <span class='math'>r = 3 cos(2θ)</span> is",
    o: ["9π/8", "9π/4", "9π/2", "3π/8"],
    a: 0,
    why: "One petal spans θ from −π/4 to π/4. A = ½∫ r² dθ = ½∫9cos²(2θ)dθ = (9/2)(π/4) = 9π/8.",
    tags: ["polar area", "roses"]
  },
  {
    id: "bc9-13", u: "c9",
    s: "For the parameric curve <span class='math'>x = t − sin t, y = 1 − cos t</span>, dy/dx equals",
    o: ["sin t/(1 − cos t)", "cos t/(1 − cos t)", "(1 − cos t)/sin t", "sin t/cos t"],
    a: 0,
    why: "dx/dt = 1 − cos t and dy/dt = sin t, so dy/dx = sin t/(1 − cos t).",
    tags: ["parametric derivatives"]
  },
  {
    id: "bc9-14", u: "c9",
    s: "Which integral gives the area swept by <span class='math'>r = θ</span> from θ = 0 to θ = 2?",
    o: ["½∫₀² θ² dθ", "∫₀² θ² dθ", "½∫₀² θ dθ", "∫₀² θ dθ"],
    a: 0,
    why: "Polar area is A = ½∫ r² dθ. With r = θ, this is ½∫₀² θ² dθ = ½(8/3) = 4/3.",
    tags: ["polar area"]
  },

  {
    id: "bc10-01", u: "c10",
    s: "The series <span class='math'>Σ 1/n²</span> from n = 1 to ∞",
    o: ["Converges to 2", "Converges to π²/6", "Diverges", "Converges to 1"],
    a: 1,
    why: "This is a p-series with p = 2 > 1, so it converges; its sum is π²/6 ≈ 1.645.",
    tags: ["p-series"]
  },
  {
    id: "bc10-02", u: "c10",
    s: "The series <span class='math'>Σ 1/n</span>",
    o: ["Converges to e", "Converges to ln 2", "Diverges", "Converges to 1"],
    a: 2,
    why: "This is the harmonic series, a p-series with p = 1. It diverges, even though its terms approach zero.",
    tags: ["harmonic series", "p-series"]
  },
  {
    id: "bc10-03", u: "c10",
    s: "Σ (2/3)ⁿ from n = 0 to ∞ equals",
    o: ["2", "3", "1/3", "6"],
    a: 1,
    why: "A geometric series with a = 1 and r = 2/3 sums to 1/(1 − 2/3) = 3.",
    tags: ["geometric series"]
  },
  {
    id: "bc10-04", u: "c10",
    s: "Determine whether <span class='math'>Σ n/(n² + 1)</span> converges.",
    o: ["Converges by the ratio test", "Converges by comparison with 1/n²",
        "Diverges by limit comparison with 1/n", "Converges absolutely"],
    a: 2,
    why: "For large n the terms behave like 1/n. Limit comparison with the divergent harmonic series gives a finite positive ratio, so the series diverges.",
    tags: ["limit comparison"]
  },
  {
    id: "bc10-05", u: "c10",
    s: "The alternating series <span class='math'>Σ (−1)ⁿ⁺¹/n</span>",
    o: ["Diverges", "Converges conditionally to ln 2",
        "Converges absolutely", "Converges to 1/2"],
    a: 1,
    why: "Terms decrease to 0, so it converges by the alternating series test. The series of absolute values is harmonic and diverges, so convergence is conditional; the sum is ln 2.",
    tags: ["alternating series", "conditional convergence"]
  },
  {
    id: "bc10-06", u: "c10",
    s: "The radius of convergence of <span class='math'>Σ xⁿ/n!</span> is",
    o: ["0", "1", "e", "∞"],
    a: 3,
    why: "The ratio test gives |x|/(n+1) → 0 for every x, so the series converges for all real x and the radius is infinite.",
    tags: ["radius of convergence", "ratio test"]
  },
  {
    id: "bc10-07", u: "c10",
    s: "The Maclaurin series for <span class='math'>cos x</span> is",
    o: ["1 − x²/2! + x⁴/4! − …", "x − x³/3! + x⁵/5! − …",
        "1 + x + x²/2! + …", "1 − x + x²/2! − …"],
    a: 0,
    why: "cos x has only even powers with alternating signs: Σ(−1)ⁿx^{2n}/(2n)!. The second option is sin x.",
    tags: ["Maclaurin series"]
  },
  {
    id: "bc10-08", u: "c10",
    s: "The Taylor series for <span class='math'>f(x) = ln x</span> centered at x = 1 begins",
    o: ["(x − 1) − (x − 1)²/2 + (x − 1)³/3 − …", "1 + (x − 1) + (x − 1)²/2 + …",
        "(x − 1) + (x − 1)²/2 + (x − 1)³/3 + …", "x − x²/2 + x³/3 − …"],
    a: 0,
    why: "Since ln x = ∫₁ˣ 1/t dt, integrating the geometric series for 1/t = 1/(1 + (t−1)) gives the alternating series in powers of (x − 1).",
    tags: ["Taylor series"]
  },
  {
    id: "bc10-09", u: "c10",
    s: "The series <span class='math'>Σ 1/n³</span>",
    o: ["Diverges", "Converges, and its sum is exactly 3/2", "Converges because p = 3 > 1", "Converges only conditionally"],
    a: 2,
    why: "p-series with p = 3 > 1 converges. Its exact sum is Apéry's constant ≈ 1.202, not 3/2.",
    tags: ["p-series"]
  },
  {
    id: "bc10-10", u: "c10",
    s: "Using the alternating series error bound, approximating <span class='math'>Σ (−1)ⁿ⁺¹/n!</span> with three terms has error at most",
    o: ["1/6", "1/24", "1/2", "1"],
    a: 1,
    why: "The error is bounded by the first omitted term. With terms 1, −1/2, +1/6, the next term is 1/24, so the error is at most 1/24.",
    tags: ["error bound", "alternating series"]
  },
  {
    id: "bc10-11", u: "c10",
    s: "Which series converges by the ratio test?",
    o: ["Σ 1/n", "Σ n!/nⁿ", "Σ 1/√n", "Σ (−1)ⁿ"],
    a: 1,
    why: "For Σn!/nⁿ, the ratio is (n+1)!/(n+1)^{n+1} · nⁿ/n! = (n/(n+1))ⁿ → 1/e < 1, so it converges.",
    tags: ["ratio test"]
  },
  {
    id: "bc10-12", u: "c10",
    s: "The interval of convergence of <span class='math'>Σ xⁿ/n</span> is",
    o: ["(−1, 1)", "[−1, 1)", "(−1, 1]", "[−1, 1]"],
    a: 1,
    why: "The radius is 1. At x = 1 the harmonic series diverges; at x = −1 the alternating harmonic series converges. So the interval is [−1, 1).",
    tags: ["interval of convergence"]
  },
  {
    id: "bc10-13", u: "c10",
    s: "The fourth-degree Taylor polynomial for <span class='math'>e^x</span> at x = 0 is",
    o: ["1 + x + x²/2 + x³/6 + x⁴/24", "1 + x + x² + x³ + x⁴",
        "x + x²/2 + x³/6 + x⁴/24", "1 − x + x²/2 − x³/6 + x⁴/24"],
    a: 0,
    why: "e^x = Σxⁿ/n!, so the degree-4 Taylor polynomial is 1 + x + x²/2! + x³/3! + x⁴/4!.",
    tags: ["Taylor polynomials"]
  },
  {
    id: "bc10-14", u: "c10",
    s: "If <span class='math'>Σ aₙ</span> converges, which must be true?",
    o: ["Σ|aₙ| converges", "lim aₙ = 0", "aₙ is decreasing", "Σ aₙ² diverges"],
    a: 1,
    why: "The nth-term test is necessary: if the terms do not approach 0, the series cannot converge. Absolute convergence is stronger and not guaranteed (e.g., alternating harmonic).",
    tags: ["convergence tests"]
  },
  {
    id: "bc10-15", u: "c10",
    s: "The series <span class='math'>Σ (n² + 1)/(n³ + 2)</span> from n = 1 to ∞",
    o: ["Converges by comparison with 1/n²", "Diverges by limit comparison with 1/n",
        "Converges by the ratio test", "Converges because its terms approach 0"],
    a: 1,
    why: "The terms behave like n²/n³ = 1/n. Limit comparison gives a finite positive limit, so the series diverges like the harmonic series.",
    tags: ["limit comparison"]
  },
  {
    id: "bc10-16", u: "c10",
    s: "Approximating <span class='math'>sin(0.2)</span> by its third-degree Maclaurin polynomial gives",
    o: ["0.2", "0.198667", "0.2 − 0.008", "0.18"],
    a: 1,
    why: "sin x ≈ x − x³/6. At x = 0.2: 0.2 − 0.008/6 ≈ 0.2 − 0.001333 = 0.198667. The error is at most 0.2⁵/120 ≈ 2.7×10⁻⁶.",
    tags: ["Taylor approximation", "error"]
  }
]);
