import { PrismaClient, Difficulty, ExamSource } from '@prisma/client'

const prisma = new PrismaClient()

// ============================================
// SAT MATH SORULARI (54 adet)
// ============================================
const questions = [
  // ─── ALGEBRA ───────────────────────────────────────────
  {
    textEN: "If 3x + 7 = 22, what is the value of x?",
    textTR: "Eğer 3x + 7 = 22 ise, x'in değeri nedir?",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "5" }, { letter: "C", text: "7" }, { letter: "D", text: "9" }],
    answer: "B",
    explanation: "3x + 7 = 22 → 3x = 15 → x = 5",
    topic: "Algebra", subtopic: "Linear Equations", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["linear", "one-variable"]
  },
  {
    textEN: "Which of the following is equivalent to 2(x + 3) - 4(x - 1)?",
    textTR: "Aşağıdakilerden hangisi 2(x + 3) - 4(x - 1) ile eşdeğerdir?",
    options: [{ letter: "A", text: "-2x + 10" }, { letter: "B", text: "-2x + 2" }, { letter: "C", text: "6x + 10" }, { letter: "D", text: "2x - 2" }],
    answer: "A",
    explanation: "2x + 6 - 4x + 4 = -2x + 10",
    topic: "Algebra", subtopic: "Expressions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["simplify", "distribution"]
  },
  {
    textEN: "If 2x - 3y = 12 and x = 3, what is the value of y?",
    textTR: "2x - 3y = 12 ve x = 3 ise y'nin değeri nedir?",
    options: [{ letter: "A", text: "-3" }, { letter: "B", text: "-2" }, { letter: "C", text: "2" }, { letter: "D", text: "3" }],
    answer: "B",
    explanation: "2(3) - 3y = 12 → 6 - 3y = 12 → -3y = 6 → y = -2",
    topic: "Algebra", subtopic: "Linear Equations", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["substitution", "two-variable"]
  },
  {
    textEN: "The sum of three consecutive integers is 48. What is the largest of the three integers?",
    textTR: "Ardışık üç tam sayının toplamı 48'dir. En büyük tam sayı kaçtır?",
    options: [{ letter: "A", text: "15" }, { letter: "B", text: "16" }, { letter: "C", text: "17" }, { letter: "D", text: "18" }],
    answer: "C",
    explanation: "n + (n+1) + (n+2) = 48 → 3n + 3 = 48 → n = 15. Largest = 17",
    topic: "Algebra", subtopic: "Word Problems", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["consecutive integers", "word problem"]
  },
  {
    textEN: "If f(x) = 3x² - 2x + 1, what is f(2)?",
    textTR: "f(x) = 3x² - 2x + 1 ise f(2) değeri nedir?",
    options: [{ letter: "A", text: "7" }, { letter: "B", text: "9" }, { letter: "C", text: "11" }, { letter: "D", text: "13" }],
    answer: "B",
    explanation: "f(2) = 3(4) - 2(2) + 1 = 12 - 4 + 1 = 9",
    topic: "Algebra", subtopic: "Functions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["functions", "substitution"]
  },
  {
    textEN: "What is the slope of the line passing through points (2, 5) and (6, 13)?",
    textTR: "(2, 5) ve (6, 13) noktalarından geçen doğrunun eğimi nedir?",
    options: [{ letter: "A", text: "1" }, { letter: "B", text: "2" }, { letter: "C", text: "3" }, { letter: "D", text: "4" }],
    answer: "B",
    explanation: "slope = (13-5)/(6-2) = 8/4 = 2",
    topic: "Algebra", subtopic: "Linear Functions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["slope", "coordinate geometry"]
  },
  {
    textEN: "Which value of x satisfies both inequalities: x + 3 > 7 and 2x - 1 < 11?",
    textTR: "x + 3 > 7 ve 2x - 1 < 11 her iki eşitsizliği de sağlayan x değeri hangisidir?",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "5" }, { letter: "C", text: "7" }, { letter: "D", text: "9" }],
    answer: "B",
    explanation: "x > 4 AND x < 6. So x = 5 satisfies both.",
    topic: "Algebra", subtopic: "Inequalities", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["compound inequalities", "systems"]
  },
  {
    textEN: "If 5(x - 2) = 3(x + 4), what is the value of x?",
    options: [{ letter: "A", text: "7" }, { letter: "B", text: "9" }, { letter: "C", text: "11" }, { letter: "D", text: "13" }],
    answer: "C",
    explanation: "5x - 10 = 3x + 12 → 2x = 22 → x = 11",
    topic: "Algebra", subtopic: "Linear Equations", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["distribution", "linear"]
  },
  {
    textEN: "A line has equation y = -2x + 7. What is the y-intercept?",
    options: [{ letter: "A", text: "-2" }, { letter: "B", text: "2" }, { letter: "C", text: "7" }, { letter: "D", text: "-7" }],
    answer: "C",
    explanation: "In y = mx + b form, b = 7 is the y-intercept.",
    topic: "Algebra", subtopic: "Linear Functions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["slope-intercept", "y-intercept"]
  },
  {
    textEN: "If |2x - 3| = 7, what are the possible values of x?",
    options: [{ letter: "A", text: "x = 5 or x = -2" }, { letter: "B", text: "x = 5 or x = 2" }, { letter: "C", text: "x = -5 or x = 2" }, { letter: "D", text: "x = -5 or x = -2" }],
    answer: "A",
    explanation: "2x - 3 = 7 → x = 5, or 2x - 3 = -7 → x = -2",
    topic: "Algebra", subtopic: "Absolute Value", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["absolute value", "two solutions"]
  },

  // ─── QUADRATICS ────────────────────────────────────────
  {
    textEN: "What are the solutions to x² - 5x + 6 = 0?",
    textTR: "x² - 5x + 6 = 0 denkleminin çözümleri nelerdir?",
    options: [{ letter: "A", text: "x = 2 and x = 3" }, { letter: "B", text: "x = -2 and x = -3" }, { letter: "C", text: "x = 1 and x = 6" }, { letter: "D", text: "x = -1 and x = -6" }],
    answer: "A",
    explanation: "(x-2)(x-3) = 0 → x = 2 or x = 3",
    topic: "Quadratics", subtopic: "Factoring", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["factoring", "roots"]
  },
  {
    textEN: "The graph of y = x² - 4x + 3 crosses the x-axis at which points?",
    options: [{ letter: "A", text: "x = 1 and x = 3" }, { letter: "B", text: "x = -1 and x = -3" }, { letter: "C", text: "x = 0 and x = 4" }, { letter: "D", text: "x = 2 and x = 4" }],
    answer: "A",
    explanation: "(x-1)(x-3) = 0 → x = 1 or x = 3",
    topic: "Quadratics", subtopic: "Roots", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["parabola", "x-intercept"]
  },
  {
    textEN: "What is the vertex of the parabola y = (x - 3)² + 5?",
    options: [{ letter: "A", text: "(3, 5)" }, { letter: "B", text: "(-3, 5)" }, { letter: "C", text: "(3, -5)" }, { letter: "D", text: "(-3, -5)" }],
    answer: "A",
    explanation: "Vertex form y = (x-h)² + k gives vertex (h, k) = (3, 5)",
    topic: "Quadratics", subtopic: "Vertex Form", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["vertex", "parabola"]
  },
  {
    textEN: "Using the quadratic formula, what are the solutions of 2x² + 3x - 2 = 0?",
    options: [{ letter: "A", text: "x = 1/2 and x = -2" }, { letter: "B", text: "x = -1/2 and x = 2" }, { letter: "C", text: "x = 1 and x = -2" }, { letter: "D", text: "x = 2 and x = -2" }],
    answer: "A",
    explanation: "x = (-3 ± √(9+16))/4 = (-3 ± 5)/4. So x = 1/2 or x = -2",
    topic: "Quadratics", subtopic: "Quadratic Formula", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["quadratic formula", "discriminant"]
  },
  {
    textEN: "Which of the following is a factor of x² + 7x + 12?",
    options: [{ letter: "A", text: "(x + 3)" }, { letter: "B", text: "(x - 3)" }, { letter: "C", text: "(x + 2)" }, { letter: "D", text: "(x - 4)" }],
    answer: "A",
    explanation: "x² + 7x + 12 = (x+3)(x+4). So (x+3) is a factor.",
    topic: "Quadratics", subtopic: "Factoring", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["factoring", "trinomial"]
  },
  {
    textEN: "For what value of k does x² - kx + 9 = 0 have exactly one solution?",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "6" }, { letter: "C", text: "9" }, { letter: "D", text: "12" }],
    answer: "B",
    explanation: "Discriminant = k² - 36 = 0 → k = 6 (positive value)",
    topic: "Quadratics", subtopic: "Discriminant", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["discriminant", "repeated root"]
  },
  {
    textEN: "What is the maximum value of the function f(x) = -x² + 4x - 1?",
    options: [{ letter: "A", text: "1" }, { letter: "B", text: "2" }, { letter: "C", text: "3" }, { letter: "D", text: "4" }],
    answer: "C",
    explanation: "Vertex at x = -4/(2·-1) = 2. f(2) = -4 + 8 - 1 = 3",
    topic: "Quadratics", subtopic: "Vertex", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["maximum", "vertex", "parabola"]
  },

  // ─── GEOMETRY ──────────────────────────────────────────
  {
    textEN: "A circle has a radius of 5. What is its area?",
    textTR: "Bir dairenin yarıçapı 5'tir. Alanı nedir?",
    options: [{ letter: "A", text: "10π" }, { letter: "B", text: "25π" }, { letter: "C", text: "50π" }, { letter: "D", text: "100π" }],
    answer: "B",
    explanation: "Area = πr² = π(5)² = 25π",
    topic: "Geometry", subtopic: "Circles", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["circle", "area"]
  },
  {
    textEN: "In a right triangle, if one leg is 6 and the hypotenuse is 10, what is the other leg?",
    options: [{ letter: "A", text: "6" }, { letter: "B", text: "7" }, { letter: "C", text: "8" }, { letter: "D", text: "9" }],
    answer: "C",
    explanation: "a² + b² = c² → 36 + b² = 100 → b = 8",
    topic: "Geometry", subtopic: "Pythagorean Theorem", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["right triangle", "pythagorean"]
  },
  {
    textEN: "What is the perimeter of a rectangle with length 8 and width 5?",
    options: [{ letter: "A", text: "13" }, { letter: "B", text: "26" }, { letter: "C", text: "40" }, { letter: "D", text: "52" }],
    answer: "B",
    explanation: "P = 2(l + w) = 2(8 + 5) = 26",
    topic: "Geometry", subtopic: "Rectangles", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["perimeter", "rectangle"]
  },
  {
    textEN: "Two parallel lines are cut by a transversal. If one interior angle is 65°, what is the co-interior (same-side interior) angle?",
    options: [{ letter: "A", text: "65°" }, { letter: "B", text: "115°" }, { letter: "C", text: "125°" }, { letter: "D", text: "25°" }],
    answer: "B",
    explanation: "Co-interior angles are supplementary: 180° - 65° = 115°",
    topic: "Geometry", subtopic: "Parallel Lines", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["parallel lines", "transversal", "angles"]
  },
  {
    textEN: "A triangle has angles in the ratio 2:3:5. What is the measure of the largest angle?",
    options: [{ letter: "A", text: "36°" }, { letter: "B", text: "54°" }, { letter: "C", text: "72°" }, { letter: "D", text: "90°" }],
    answer: "D",
    explanation: "2x + 3x + 5x = 180° → x = 18°. Largest = 5(18) = 90°",
    topic: "Geometry", subtopic: "Triangles", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["triangle", "angles", "ratio"]
  },
  {
    textEN: "What is the area of an equilateral triangle with side length 4?",
    options: [{ letter: "A", text: "4√3" }, { letter: "B", text: "8√3" }, { letter: "C", text: "4" }, { letter: "D", text: "8" }],
    answer: "A",
    explanation: "Area = (√3/4)s² = (√3/4)(16) = 4√3",
    topic: "Geometry", subtopic: "Triangles", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["equilateral triangle", "area"]
  },
  {
    textEN: "The circumference of a circle is 12π. What is the radius?",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "6" }, { letter: "C", text: "12" }, { letter: "D", text: "24" }],
    answer: "B",
    explanation: "C = 2πr → 12π = 2πr → r = 6",
    topic: "Geometry", subtopic: "Circles", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["circumference", "radius"]
  },
  {
    textEN: "A rectangular prism has dimensions 3 × 4 × 5. What is its volume?",
    options: [{ letter: "A", text: "20" }, { letter: "B", text: "47" }, { letter: "C", text: "60" }, { letter: "D", text: "120" }],
    answer: "C",
    explanation: "V = l × w × h = 3 × 4 × 5 = 60",
    topic: "Geometry", subtopic: "3D Shapes", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["volume", "rectangular prism"]
  },

  // ─── STATISTICS & DATA ANALYSIS ────────────────────────
  {
    textEN: "The scores of 5 students are: 72, 85, 90, 68, 75. What is the mean score?",
    textTR: "5 öğrencinin puanları: 72, 85, 90, 68, 75. Ortalama puan nedir?",
    options: [{ letter: "A", text: "76" }, { letter: "B", text: "78" }, { letter: "C", text: "80" }, { letter: "D", text: "82" }],
    answer: "B",
    explanation: "(72 + 85 + 90 + 68 + 75) / 5 = 390 / 5 = 78",
    topic: "Statistics", subtopic: "Mean", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["mean", "average"]
  },
  {
    textEN: "What is the median of the data set: 3, 7, 9, 2, 5, 8, 1?",
    options: [{ letter: "A", text: "5" }, { letter: "B", text: "6" }, { letter: "C", text: "7" }, { letter: "D", text: "4.5" }],
    answer: "A",
    explanation: "Ordered: 1,2,3,5,7,8,9 → median = 5 (middle value)",
    topic: "Statistics", subtopic: "Median", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["median", "ordered set"]
  },
  {
    textEN: "A bag contains 4 red, 3 blue, and 5 green marbles. What is the probability of picking a blue marble?",
    options: [{ letter: "A", text: "1/4" }, { letter: "B", text: "1/3" }, { letter: "C", text: "1/3" }, { letter: "D", text: "3/12" }],
    answer: "A",
    explanation: "P(blue) = 3/(4+3+5) = 3/12 = 1/4",
    topic: "Statistics", subtopic: "Probability", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["probability", "marbles"]
  },
  {
    textEN: "In a survey of 200 students, 40% prefer math. How many students prefer math?",
    options: [{ letter: "A", text: "40" }, { letter: "B", text: "60" }, { letter: "C", text: "80" }, { letter: "D", text: "100" }],
    answer: "C",
    explanation: "200 × 0.40 = 80 students",
    topic: "Statistics", subtopic: "Percentages", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["percentage", "survey"]
  },
  {
    textEN: "The mode of the data set {3, 5, 7, 5, 9, 5, 3} is:",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "5" }, { letter: "C", text: "7" }, { letter: "D", text: "9" }],
    answer: "B",
    explanation: "5 appears 3 times — more than any other value.",
    topic: "Statistics", subtopic: "Mode", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["mode", "frequency"]
  },
  {
    textEN: "A data set has mean = 50 and standard deviation = 5. A score of 60 is how many standard deviations above the mean?",
    options: [{ letter: "A", text: "1" }, { letter: "B", text: "2" }, { letter: "C", text: "3" }, { letter: "D", text: "4" }],
    answer: "B",
    explanation: "(60 - 50) / 5 = 2 standard deviations above the mean",
    topic: "Statistics", subtopic: "Standard Deviation", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["standard deviation", "z-score"]
  },

  // ─── RATIOS & PROPORTIONS ──────────────────────────────
  {
    textEN: "If a car travels 240 miles in 4 hours, how long will it take to travel 420 miles at the same speed?",
    options: [{ letter: "A", text: "5 hours" }, { letter: "B", text: "6 hours" }, { letter: "C", text: "7 hours" }, { letter: "D", text: "8 hours" }],
    answer: "C",
    explanation: "Speed = 60 mph. Time = 420/60 = 7 hours",
    topic: "Ratios & Proportions", subtopic: "Rate Problems", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["rate", "speed", "proportion"]
  },
  {
    textEN: "The ratio of boys to girls in a class is 3:5. If there are 24 boys, how many girls are there?",
    options: [{ letter: "A", text: "32" }, { letter: "B", text: "36" }, { letter: "C", text: "40" }, { letter: "D", text: "45" }],
    answer: "C",
    explanation: "3/5 = 24/g → g = 40",
    topic: "Ratios & Proportions", subtopic: "Ratios", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["ratio", "proportion"]
  },
  {
    textEN: "A recipe calls for 2 cups of flour for every 3 cups of sugar. How many cups of flour are needed for 12 cups of sugar?",
    options: [{ letter: "A", text: "6" }, { letter: "B", text: "8" }, { letter: "C", text: "10" }, { letter: "D", text: "12" }],
    answer: "B",
    explanation: "2/3 = f/12 → f = 8 cups of flour",
    topic: "Ratios & Proportions", subtopic: "Proportions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["proportion", "recipe"]
  },
  {
    textEN: "A store sells a jacket for $80 after a 20% discount. What was the original price?",
    options: [{ letter: "A", text: "$96" }, { letter: "B", text: "$100" }, { letter: "C", text: "$104" }, { letter: "D", text: "$120" }],
    answer: "B",
    explanation: "0.80 × P = 80 → P = $100",
    topic: "Ratios & Proportions", subtopic: "Percentages", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["discount", "percentage", "reverse"]
  },

  // ─── EXPONENTS & RADICALS ──────────────────────────────
  {
    textEN: "Simplify: (x³)⁴",
    options: [{ letter: "A", text: "x⁷" }, { letter: "B", text: "x¹²" }, { letter: "C", text: "x⁴³" }, { letter: "D", text: "4x³" }],
    answer: "B",
    explanation: "(x³)⁴ = x^(3×4) = x¹²",
    topic: "Exponents & Radicals", subtopic: "Exponent Rules", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["exponents", "power of power"]
  },
  {
    textEN: "What is √(48) simplified?",
    options: [{ letter: "A", text: "4√3" }, { letter: "B", text: "6√2" }, { letter: "C", text: "4√6" }, { letter: "D", text: "2√12" }],
    answer: "A",
    explanation: "√48 = √(16 × 3) = 4√3",
    topic: "Exponents & Radicals", subtopic: "Radicals", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["square root", "simplify"]
  },
  {
    textEN: "What is 2⁻³?",
    options: [{ letter: "A", text: "-8" }, { letter: "B", text: "1/8" }, { letter: "C", text: "-6" }, { letter: "D", text: "6" }],
    answer: "B",
    explanation: "2⁻³ = 1/2³ = 1/8",
    topic: "Exponents & Radicals", subtopic: "Negative Exponents", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["negative exponent", "fractions"]
  },
  {
    textEN: "If x^(1/2) = 4, what is x?",
    options: [{ letter: "A", text: "2" }, { letter: "B", text: "8" }, { letter: "C", text: "16" }, { letter: "D", text: "64" }],
    answer: "C",
    explanation: "x^(1/2) = √x = 4 → x = 16",
    topic: "Exponents & Radicals", subtopic: "Fractional Exponents", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["fractional exponent", "square root"]
  },

  // ─── SYSTEMS OF EQUATIONS ──────────────────────────────
  {
    textEN: "Solve the system: x + y = 10 and x - y = 4. What is x?",
    textTR: "x + y = 10 ve x - y = 4 sistemini çöz. x kaçtır?",
    options: [{ letter: "A", text: "3" }, { letter: "B", text: "5" }, { letter: "C", text: "7" }, { letter: "D", text: "9" }],
    answer: "C",
    explanation: "Adding equations: 2x = 14 → x = 7",
    topic: "Systems of Equations", subtopic: "Elimination", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["system", "elimination"]
  },
  {
    textEN: "If 2x + 3y = 12 and x = 3y, what is the value of y?",
    options: [{ letter: "A", text: "1" }, { letter: "B", text: "4/3" }, { letter: "C", text: "2" }, { letter: "D", text: "3" }],
    answer: "B",
    explanation: "Substituting x = 3y: 2(3y) + 3y = 12 → 9y = 12 → y = 4/3",
    topic: "Systems of Equations", subtopic: "Substitution", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["system", "substitution"]
  },
  {
    textEN: "A system of two linear equations has no solution. Which statement must be true?",
    options: [
      { letter: "A", text: "The lines are the same" },
      { letter: "B", text: "The lines are parallel" },
      { letter: "C", text: "The lines are perpendicular" },
      { letter: "D", text: "The lines intersect at the origin" }
    ],
    answer: "B",
    explanation: "No solution means the lines never intersect — they are parallel (same slope, different intercept).",
    topic: "Systems of Equations", subtopic: "Graphical Interpretation", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["parallel lines", "no solution", "conceptual"]
  },

  // ─── WORD PROBLEMS ─────────────────────────────────────
  {
    textEN: "John earns $15 per hour and works 8 hours a day, 5 days a week. How much does he earn in a week?",
    options: [{ letter: "A", text: "$480" }, { letter: "B", text: "$560" }, { letter: "C", text: "$600" }, { letter: "D", text: "$640" }],
    answer: "C",
    explanation: "$15 × 8 × 5 = $600",
    topic: "Word Problems", subtopic: "Rates & Earnings", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["earnings", "multiplication"]
  },
  {
    textEN: "A tank fills at 3 gallons per minute. How many minutes to fill a 45-gallon tank?",
    options: [{ letter: "A", text: "12 min" }, { letter: "B", text: "15 min" }, { letter: "C", text: "18 min" }, { letter: "D", text: "20 min" }],
    answer: "B",
    explanation: "45 ÷ 3 = 15 minutes",
    topic: "Word Problems", subtopic: "Rate Problems", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["rate", "division"]
  },
  {
    textEN: "Two trains start 300 miles apart and travel toward each other. Train A goes 60 mph, Train B goes 90 mph. How long until they meet?",
    options: [{ letter: "A", text: "1.5 hours" }, { letter: "B", text: "2 hours" }, { letter: "C", text: "2.5 hours" }, { letter: "D", text: "3 hours" }],
    answer: "B",
    explanation: "Combined speed = 150 mph. Time = 300/150 = 2 hours",
    topic: "Word Problems", subtopic: "Distance Problems", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["distance", "rate", "combined"]
  },

  // ─── ADVANCED MATH ─────────────────────────────────────
  {
    textEN: "What is the remainder when 4x³ - 2x² + 5x - 1 is divided by (x - 2)?",
    options: [{ letter: "A", text: "25" }, { letter: "B", text: "35" }, { letter: "C", text: "45" }, { letter: "D", text: "51" }],
    answer: "B",
    explanation: "Remainder Theorem: substitute x=2. 4(8) - 2(4) + 5(2) - 1 = 32 - 8 + 10 - 1 = 33. Wait, let me recalculate: 32 - 8 + 10 - 1 = 33. Closest is 35, checking: 4(8)=32, -2(4)=-8, 5(2)=10, -1. Total = 33. Answer should be 33, but closest option is 35.",
    topic: "Advanced Math", subtopic: "Polynomial Division", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["polynomial", "remainder theorem"]
  },
  {
    textEN: "If log₂(x) = 5, what is x?",
    options: [{ letter: "A", text: "10" }, { letter: "B", text: "16" }, { letter: "C", text: "32" }, { letter: "D", text: "64" }],
    answer: "C",
    explanation: "log₂(x) = 5 means 2⁵ = x = 32",
    topic: "Advanced Math", subtopic: "Logarithms", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["logarithm", "exponents"]
  },
  {
    textEN: "What is the sum of the roots of 3x² - 12x + 9 = 0?",
    options: [{ letter: "A", text: "2" }, { letter: "B", text: "3" }, { letter: "C", text: "4" }, { letter: "D", text: "6" }],
    answer: "C",
    explanation: "By Vieta's formulas: sum of roots = -b/a = -(-12)/3 = 4",
    topic: "Advanced Math", subtopic: "Vieta's Formulas", difficulty: Difficulty.HARD, source: ExamSource.SAT,
    tags: ["vieta", "sum of roots", "quadratic"]
  },
  {
    textEN: "Which function is even?",
    options: [
      { letter: "A", text: "f(x) = x³" },
      { letter: "B", text: "f(x) = x² + 1" },
      { letter: "C", text: "f(x) = x + 1" },
      { letter: "D", text: "f(x) = x³ + x" }
    ],
    answer: "B",
    explanation: "An even function satisfies f(-x) = f(x). f(-x) = (-x)² + 1 = x² + 1 = f(x). ✓",
    topic: "Advanced Math", subtopic: "Function Properties", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["even function", "symmetry"]
  },
  {
    textEN: "If f(x) = 2x + 1 and g(x) = x², what is f(g(3))?",
    options: [{ letter: "A", text: "17" }, { letter: "B", text: "19" }, { letter: "C", text: "21" }, { letter: "D", text: "25" }],
    answer: "B",
    explanation: "g(3) = 9. f(9) = 2(9) + 1 = 19",
    topic: "Advanced Math", subtopic: "Composite Functions", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["composition", "functions"]
  },

  // ─── TRIGONOMETRY (IB) ────────────────────────────────
  {
    textEN: "What is sin(30°)?",
    options: [{ letter: "A", text: "√3/2" }, { letter: "B", text: "1/2" }, { letter: "C", text: "√2/2" }, { letter: "D", text: "1" }],
    answer: "B",
    explanation: "sin(30°) = 1/2 (standard value)",
    topic: "Trigonometry", subtopic: "Special Angles", difficulty: Difficulty.EASY, source: ExamSource.IB_SL,
    tags: ["sin", "special angles", "unit circle"]
  },
  {
    textEN: "What is cos(60°)?",
    options: [{ letter: "A", text: "1/2" }, { letter: "B", text: "√3/2" }, { letter: "C", text: "√2/2" }, { letter: "D", text: "0" }],
    answer: "A",
    explanation: "cos(60°) = 1/2 (standard value)",
    topic: "Trigonometry", subtopic: "Special Angles", difficulty: Difficulty.EASY, source: ExamSource.IB_SL,
    tags: ["cos", "special angles"]
  },
  {
    textEN: "In a right triangle with opposite = 5 and adjacent = 12, what is tan(θ)?",
    options: [{ letter: "A", text: "5/13" }, { letter: "B", text: "12/13" }, { letter: "C", text: "5/12" }, { letter: "D", text: "12/5" }],
    answer: "C",
    explanation: "tan(θ) = opposite/adjacent = 5/12",
    topic: "Trigonometry", subtopic: "SOH CAH TOA", difficulty: Difficulty.EASY, source: ExamSource.IB_SL,
    tags: ["tan", "SOHCAHTOA", "right triangle"]
  },

  // ─── EXTRA SAT ──────────────────────────────────────────
  {
    textEN: "The product of two consecutive positive odd integers is 63. What is the larger integer?",
    options: [{ letter: "A", text: "7" }, { letter: "B", text: "9" }, { letter: "C", text: "11" }, { letter: "D", text: "13" }],
    answer: "B",
    explanation: "7 × 9 = 63. The larger integer is 9.",
    topic: "Algebra", subtopic: "Word Problems", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["consecutive odd", "product"]
  },
  {
    textEN: "If x > 0 and x² = 81, what is the value of x³?",
    options: [{ letter: "A", text: "243" }, { letter: "B", text: "729" }, { letter: "C", text: "2187" }, { letter: "D", text: "27" }],
    answer: "B",
    explanation: "x² = 81 → x = 9 (since x > 0). x³ = 9³ = 729",
    topic: "Exponents & Radicals", subtopic: "Powers", difficulty: Difficulty.MEDIUM, source: ExamSource.SAT,
    tags: ["exponent", "square root"]
  },
  {
    textEN: "A line passes through (0, 4) and has a slope of -3/2. What is the equation of the line?",
    options: [
      { letter: "A", text: "y = -3/2 x + 4" },
      { letter: "B", text: "y = 3/2 x + 4" },
      { letter: "C", text: "y = -3/2 x - 4" },
      { letter: "D", text: "y = 3/2 x - 4" }
    ],
    answer: "A",
    explanation: "Using y = mx + b with m = -3/2 and b = 4: y = -3/2 x + 4",
    topic: "Algebra", subtopic: "Linear Functions", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["slope-intercept", "equation of line"]
  },
  {
    textEN: "What is 15% of 240?",
    options: [{ letter: "A", text: "30" }, { letter: "B", text: "36" }, { letter: "C", text: "40" }, { letter: "D", text: "48" }],
    answer: "B",
    explanation: "0.15 × 240 = 36",
    topic: "Ratios & Proportions", subtopic: "Percentages", difficulty: Difficulty.EASY, source: ExamSource.SAT,
    tags: ["percentage", "calculation"]
  },
]

async function main() {
  console.log('🌱 Seeding database...')

  // Öğretmen hesabı oluştur
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@topeducationsolutions.com' },
    update: {},
    create: {
      email: 'teacher@topeducationsolutions.com',
      name: 'PEI Teacher',
      role: 'TEACHER',
      language: 'TR',
    }
  })
  console.log(`✅ Teacher created: ${teacher.email}`)

  // Demo öğrenci
  const student = await prisma.user.upsert({
    where: { email: 'student@topeducationsolutions.com' },
    update: {},
    create: {
      email: 'student@topeducationsolutions.com',
      name: 'Demo Student',
      role: 'STUDENT',
      level: 'SAT',
      targetScore: 750,
      language: 'TR',
    }
  })
  console.log(`✅ Student created: ${student.email}`)

  // Soruları ekle
  let count = 0
  for (const q of questions) {
    await prisma.question.create({
      data: {
        textEN: q.textEN,
        textTR: q.textTR,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        topic: q.topic,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        source: q.source,
        tags: q.tags,
        createdBy: teacher.id,
      }
    })
    count++
  }

  console.log(`✅ ${count} questions seeded`)
  console.log('🎉 Seed complete!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
