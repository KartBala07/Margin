/* Sample Canvas snapshot used until a real sync happens. Dates are relative to today. */
(function () {
  const DAY = 86400000;
  const at = (days, hour = 15) => {
    const d = new Date(Date.now() + days * DAY);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  window.DEMO_CANVAS = {
    base: "https://djusd.instructure.com",
    profile: { name: "" },
    courses: [
      { id: 101, name: "AP U.S. History (P1)", course_code: "APUSH P1", teacher: "Ms. Alvarez", score: 88.4, letter: "B+", assignments: 42 },
      { id: 102, name: "AP Calculus BC (P2)", course_code: "CALC BC P2", teacher: "Mr. Chen", score: 82.1, letter: "B−", assignments: 37 },
      { id: 103, name: "English Language (P3)", course_code: "ENG P3", teacher: "Ms. Patel", score: 91.7, letter: "A−", assignments: 28 },
      { id: 104, name: "Physics (P4)", course_code: "PHYS P4", teacher: "Mr. Okafor", score: 85.3, letter: "B", assignments: 31 },
    ],
    assignments: [
      { id: 2001, course_id: 101, name: "Unit 7 DBQ — Cold War Containment", due_at: at(2, 23), points: 100, score: 84, submitted: true, type: "assignment" },
      { id: 2002, course_id: 101, name: "Ch. 38 Reading Quiz", due_at: at(4, 9), points: 20, score: null, submitted: false, type: "quiz" },
      { id: 2003, course_id: 101, name: "APUSH Final Exam", due_at: at(9, 8), points: 150, score: null, submitted: false, type: "final" },
      { id: 2004, course_id: 101, name: "Period 8 SAQ Practice", due_at: at(6, 23), points: 30, score: null, submitted: false, type: "assignment" },
      { id: 2005, course_id: 101, name: "Reconstruction LEQ", due_at: at(-6, 23), points: 100, score: 71, submitted: true, type: "assignment" },

      { id: 2101, course_id: 102, name: "Series Convergence Problem Set", due_at: at(1, 23), points: 25, score: null, submitted: false, type: "assignment" },
      { id: 2102, course_id: 102, name: "Taylor Polynomials Quiz", due_at: at(3, 10), points: 30, score: 18, submitted: true, type: "quiz" },
      { id: 2103, course_id: 102, name: "Calc BC Final Exam", due_at: at(10, 8), points: 120, score: null, submitted: false, type: "final" },
      { id: 2104, course_id: 102, name: "Polar Area & Arc Length HW", due_at: at(5, 23), points: 20, score: null, submitted: false, type: "assignment" },
      { id: 2105, course_id: 102, name: "Integration by Parts Quiz", due_at: at(-4, 10), points: 30, score: 19, submitted: true, type: "quiz" },

      { id: 2201, course_id: 103, name: "Rhetorical Analysis Essay", due_at: at(7, 23), points: 100, score: 92, submitted: true, type: "assignment" },
      { id: 2301, course_id: 104, name: "Momentum Lab Report", due_at: at(8, 23), points: 50, score: null, submitted: false, type: "assignment" }
    ],
    quizzes: [
      { course_id: 101, title: "Ch. 38 Reading Quiz", due_at: at(4, 9) },
      { course_id: 102, title: "Taylor Polynomials Quiz", due_at: at(3, 10) }
    ],
    announcements: [
      { course_id: 101, title: "Final exam study guide posted", posted_at: at(-2, 16), body: "The study guide for the final is in Files. Focus on Periods 6–9: Gilded Age politics, Progressivism, the New Deal, Cold War containment, and civil rights. DBQ will use a Cold War stimulus set." },
      { course_id: 102, title: "BC-only topics on the final", posted_at: at(-1, 11), body: "Remember the final includes series, polar, and parametric — about 40% of the exam. Bring your formula sheet; no calculator on the Taylor error section." },
      { course_id: 104, title: "Lab groups for Friday", posted_at: at(-3, 9), body: "Check the group list before class. Bring your data tables." }
    ],
    materials: [
      {
        id: 3001, course_id: 101, title: "Final Study Guide — Periods 6–9", kind: "file", url: "#", updated_at: at(-2, 16),
        text: "Period 6 (1865–1898): industrialization, vertical and horizontal integration, Social Darwinism, Gospel of Wealth, labor unrest (Haymarket, Homestead, Pullman), Populism and the Omaha Platform, Jim Crow and Plessy v. Ferguson, Dawes Act and assimilation. Period 7 (1890–1945): Progressivism and muckrakers, Federal Reserve Act, WWI neutrality and entry, Espionage and Sedition Acts, Schenck v. United States, Versailles and the League fight, 1920s consumer culture, Harlem Renaissance, Great Depression causes, New Deal programs and coalition, WWII mobilization, Japanese internment, Double V. Period 8 (1945–1980): containment and Kennan, Truman Doctrine, Marshall Plan, NATO, Korean War, McCarthyism, Brown v. Board, Montgomery, Little Rock, Civil Rights Act 1964, Voting Rights Act 1965, Great Society, Cuban Missile Crisis, Vietnam and Tet, détente, Watergate, stagflation, feminism, immigration reform 1965. Period 9 (1980–present): Reaganomics, end of the Cold War, NAFTA, 9/11 and the War on Terror, 2008 financial crisis, ACA, polarization."
      },
      {
        id: 3002, course_id: 101, title: "How to write the DBQ", kind: "page", url: "#", updated_at: at(-9, 12),
        text: "Thesis must take a defensible position and address all parts of the prompt. Use at least six documents, and explain how at least three show sourcing (author, purpose, audience, or context). Outside evidence should extend the argument beyond the documents. Contextualization: situate the argument in a broader historical process in two to three sentences."
      },
      {
        id: 3003, course_id: 102, title: "Unit 10 — Series cheat sheet", kind: "file", url: "#", updated_at: at(-1, 11),
        text: "Geometric: converges if |r| < 1, sum a/(1−r). p-series: converges if p > 1. Integral test: positive, continuous, decreasing. Comparison and limit comparison. Ratio test: L < 1 converges absolutely, L > 1 diverges, L = 1 fails. Alternating series: terms decrease to zero; error bounded by first omitted term. Absolute vs conditional convergence. Power series: radius from ratio test, then check endpoints. Taylor: f(a) + f′(a)(x−a) + f″(a)(x−a)²/2! + …; Lagrange error |Rₙ| ≤ M|x−a|^{n+1}/(n+1)!."
      },
      {
        id: 3004, course_id: 102, title: "Polar and parametric review", kind: "page", url: "#", updated_at: at(-5, 10),
        text: "Parametric slope dy/dx = (dy/dt)/(dx/dt). Arc length ∫√((dx/dt)² + (dy/dt)²) dt. Polar area ½∫r² dθ. Polar arc length ∫√(r² + (dr/dθ)²) dθ. Convert with x = r cos θ, y = r sin θ. Common curves: r = a(1 + cos θ) cardioid; r = a cos(nθ) rose with n or 2n petals; r = a + b cos θ limaçon, inner loop when a < b."
      }
    ]
  };
})();
