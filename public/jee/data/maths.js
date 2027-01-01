/* Samjho · JEE Main 2025 Mathematics, real NTA questions.
   Each answer is checked against NTA's final answer key (question IDs in `id`).
   Same lesson step format as physics.js. Figure names start with "m". */
const MFIGS={m1_6:[215,130],};
const MQ=[

{id:"603421226",key:"603421766",paper:"2025-04-02_S2",qn:1,unit:"Sets, Relations and Functions",tp:"Domain",note:"Option D was partly damaged in NTA's PDF and was restored as 30.",
 q:"If the domain of the function f(x) = 1/√(10 + 3x − x²) + 1/√(x + |x|) is (a, b), then (1 + a)² + b² is equal to:",
 terms:[["1/√(10 + 3x − x²)","Needs 10 + 3x − x² > 0."],["1/√(x + |x|)","x + |x| > 0 only when x > 0."]],
 o:["26","25","29","30"],a:0,why:"10 + 3x − x² > 0 ⇔ (x − 5)(x + 2) < 0 ⇔ −2 < x < 5. x + |x| > 0 ⇔ x > 0. Domain (0, 5): a = 0, b = 5. (1 + 0)² + 5² = 26.",
 miss:{1:["a = 0, not −1: (1 + 0)² + 25","= 26."],2:["Intersect with x > 0:","domain (0, 5), answer 26."],3:["b = 5 and a = 0:","1 + 25 = 26."]},
 les:[[
  "S:Each square root in a denominator must be strictly positive.",
  "#First term","10 + 3x − x² > 0","(x − 5)(x + 2) < 0","−2 < x < 5",
  "S:The second term: x plus mod x.",">","#Second term","x ≤ 0: x + |x| = 0 ✗","x > 0: 2x > 0 ✓","domain (0, 5)","!(1)² + 5² = 26","?",
  "S:Answer: 26."],[
  "S:Picture x + |x|: zero for all negative x, then 2x.",
  "#x + |x|","negative x: 0","positive x: 2x","b:need x > 0",
  "S:Intersect (−2, 5) with (0, ∞).",">","#So","(0, 5)","!26",
  "g:Denominator root: > 0","S:Not ≥ 0."]],
 chk:{q:"The domain of f(x) = 1/√(4 − x²) is",o:["(−2, 2)","[−2, 2]","(0, 2)","ℝ"],a:0,why:"4 − x² > 0 strictly, since it's in a denominator."}},

{id:"603421227",key:"603421770",paper:"2025-04-02_S2",qn:2,unit:"Sets, Relations and Functions",tp:"Relations",
 q:"Let A = {1, 2, 3, ..., 100} and R be a relation on A such that R = {(a, b) : a = 2b + 1}. Let (a₁, a₂), (a₂, a₃), (a₃, a₄), ..., (aₖ, aₖ₊₁) be a sequence of k elements of R such that the second entry of an ordered pair is equal to the first entry of the next ordered pair. Then the largest integer k, for which such a sequence exists, is equal to:",
 terms:[["a = 2b + 1","Each step back roughly doubles: aᵢ = 2aᵢ₊₁ + 1."]],
 o:["5","6","7","8"],a:0,why:"Build the chain from the smallest end: aₖ₊₁ = 1 → 3 → 7 → 15 → 31 → 63 → 127 (too big). So 1, 3, 7, 15, 31, 63: six numbers, five pairs. k = 5.",
 miss:{1:["6 numbers make only 5 pairs:","k = 5."],2:["The next term 127 exceeds 100.","Chain: 63, 31, 15, 7, 3, 1."],3:["127 is outside A.","Longest chain gives k = 5."]},
 les:[[
  "S:Each pair needs a = 2b + 1. Start from the smallest possible last term.",
  "#Build chain","b = 1 → a = 3","b = 3 → a = 7","7 → 15 → 31 → 63","63 → 127 ✗ (> 100)",
  "S:Count the pairs, not the numbers.",">","#Count","63, 31, 15, 7, 3, 1","6 numbers","5 links","!k = 5","?",
  "S:Answer: 5."],[
  "S:Notice the pattern: 2 to the n minus 1.",
  "#Pattern","1, 3, 7, 15, 31, 63","= 2ⁿ − 1","b:2⁶ − 1 = 63 ≤ 100",
  "S:Starting from 1 gives the longest chain, since it grows slowest.",">","#So","!5",
  "g:k pairs need k + 1 numbers","S:Fencepost counting."]],
 chk:{q:"In A = {1, ..., 20} with R = {(a, b): a = 2b}, the longest chain (a₁, a₂), (a₂, a₃), ... has how many pairs?",o:null,a:4,why:"16, 8, 4, 2, 1: five numbers, four pairs."}},

{id:"603421228",key:"603421775",paper:"2025-04-02_S2",qn:3,unit:"Matrices and Determinants",tp:"Matrix polynomials",
 q:"Let A be a 3×3 real matrix such that A²(A − 2I) − 4(A − I) = O, where I and O are the identity and null matrices, respectively. If A⁵ = αA² + βA + γI, where α, β, and γ are real constants, then α + β + γ is equal to:",
 terms:[["A²(A − 2I) − 4(A − I) = O","Gives A³ in terms of A², A and I."]],
 o:["4","12","20","76"],a:1,why:"A³ = 2A² + 4A − 4I. A⁴ = A·A³ = 2A³ + 4A² − 4A = 8A² + 4A − 8I. A⁵ = 8A³ + 4A² − 8A = 20A² + 24A − 32I. α + β + γ = 20 + 24 − 32 = 12.",
 miss:{0:["Keep reducing A³ each time.","A⁵ = 20A² + 24A − 32I → 12."],2:["α alone is 20; add β = 24","and γ = −32: total 12."],3:["γ is −32, not +32.","20 + 24 − 32 = 12."]},
 les:[[
  "S:Expand the given equation to get A cubed.",
  "#A³","A³ − 2A² − 4A + 4I = O","A³ = 2A² + 4A − 4I",
  "S:Multiply by A, and replace A cubed each time.",">","#Step up","A⁴ = 2A³ + 4A² − 4A","= 8A² + 4A − 8I","A⁵ = 8A³ + 4A² − 8A","= 20A² + 24A − 32I","!α + β + γ = 12","?",
  "S:Answer: 12."],[
  "S:Shortcut: α + β + γ is A5's value if A were the number 1.",
  "#Trick","put A = 1: 1 − 2 − 4 + 4 = −1 ≠ 0","b:1 isn't a root, so careful",
  "S:So just do the reduction. Keep only A², A and I each time.",">","#So","!12",
  "g:Reduce powers with the given cubic","S:Like a remainder theorem."]],
 chk:{q:"If A² = A + I, then A³ equals",o:["2A + I","A + 2I","A + I","2A + 2I"],a:0,why:"A³ = A² + A = (A + I) + A = 2A + I."}},

{id:"603421229",key:"603421780",paper:"2025-04-02_S2",qn:4,unit:"Matrices and Determinants",tp:"System of equations",note:"The first line (If the system of equations) was damaged in NTA's PDF.",
 q:"If the system of equations 2x + λy + 3z = 5, 3x + 2y − z = 7, 4x + 5y + μz = 9 has infinitely many solutions, then (λ² + μ²) is equal to:",
 terms:[["infinitely many solutions","Coefficient determinant = 0 and the equations consistent (all Cramer determinants 0)."]],
 o:["18","22","26","30"],a:2,why:"Setting the determinant and D_x to zero gives (λ, μ) = (−1, −5) or (−6, −5/2). Checking consistency, only (−1, −5) gives rank 2 for both matrices (infinite solutions). λ² + μ² = 1 + 25 = 26.",
 miss:{0:["Check consistency: only λ = −1,","μ = −5 works → 26."],1:["Solve D = 0 and Dₓ = 0, then","check: (−1, −5) → 26."],3:["λ² + μ² = 1 + 25 = 26","for the consistent pair."]},
 les:[[
  "S:Infinite solutions need a zero determinant and no contradiction.",
  "#Conditions","D = 0","Dₓ = D_y = D_z = 0",
  "S:Solving D = 0 and Dx = 0 gives two candidate pairs. Test both.",">","#Test","(−6, −5/2): inconsistent ✗","(−1, −5): ranks 2, 2 ✓","λ² + μ² = 1 + 25","!26","?",
  "S:Answer: 26."],[
  "S:A quick check: with λ = −1, μ = −5, is equation 3 a combination of 1 and 2?",
  "#Check","2·(eq2) − (eq1) …","a(2, −1, 3) + b(3, 2, −1)","= (4, 5, −5) with a = −1, b = 2","RHS: −5 + 14 = 9 ✓",
  "S:So the third equation adds nothing new: infinitely many solutions.",">","#So","!26",
  "g:Always test consistency","S:D = 0 alone allows no solution too."]],
 chk:{q:"If a system of 3 linear equations has D = 0 but Dₓ ≠ 0, it has",o:["no solution","infinitely many solutions","a unique solution","exactly two solutions"],a:0,why:"D = 0 with a nonzero Cramer determinant means inconsistency."}},

{id:"603421230",key:"603421782",paper:"2025-04-02_S2",qn:5,unit:"Sequence and Series",tp:"Arithmetic progression",note:"Option B was partly damaged in NTA's PDF and was restored as 6.",
 q:"The number of terms of an A.P. is even; the sum of all the odd terms is 24, the sum of all the even terms is 30 and the last term exceeds the first by 21/2. Then the number of terms which are integers in the A.P. is:",
 terms:[["sum of all the even terms is 30","Even sum − odd sum = n·d, with 2n terms."]],
 o:["4","6","8","10"],a:0,why:"With 2n terms: even sum − odd sum = nd = 6, and (2n − 1)d = 21/2. So 12 − d = 10.5 → d = 3/2, n = 4 (8 terms). Odd terms: 4a + 12d = 24 → a = 3/2. Terms: 1.5, 3, 4.5, …, 12. Integers: 3, 6, 9, 12 → 4.",
 miss:{1:["Terms are 1.5, 3, 4.5, …, 12:","only every second one is whole."],2:["There are 8 terms, but only","4 are integers."],3:["8 terms total; integers are","3, 6, 9, 12."]},
 les:[[
  "S:Pair each odd term with the next even term: each pair differs by d.",
  "#Key facts","even − odd = nd = 6","last − first = (2n − 1)d = 10.5","→ d = 1.5, n = 4",
  "S:Now the first term.",">","#Terms","4a + 12d = 24 → a = 1.5","1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12","integers: 3, 6, 9, 12","!4","?",
  "S:Answer: 4."],[
  "S:Check the sums: odd terms 1.5 + 4.5 + 7.5 + 10.5 = 24; even 3 + 6 + 9 + 12 = 30.",
  "#Check","odd: 24 ✓","even: 30 ✓","12 − 1.5 = 10.5 ✓",
  "S:Always verify with the actual terms.",">","#So","!4",
  "g:Even sum − odd sum = nd","S:For 2n terms."]],
 chk:{q:"An A.P. has 10 terms. The sum of even-placed terms minus the sum of odd-placed terms is 15. The common difference is",o:null,a:3,why:"5 pairs, each differing by d: 5d = 15."}},

{id:"603421231",key:"603421788",paper:"2025-04-02_S2",qn:6,unit:"Permutations and Combinations",tp:"Arrangements with conditions",fig:"m1_6",
 q:"The number of ways, in which the letters A, B, C, D, E can be placed in the 8 boxes of the figure (rows of 3, 3 and 2 boxes) so that no row remains empty and at most one letter can be placed in a box, is:",
 terms:[["no row remains empty","Subtract box choices that miss a row."]],
 o:["840","5880","5760","960"],a:2,why:"Choose 5 of 8 boxes: C(8,5) = 56. Remove choices missing a row: missing the 2-box row: C(6,5) = 6; missing a 3-box row: C(5,5) = 1 each. 56 − 8 = 48. Arrange letters: 48 × 5! = 5760.",
 miss:{0:["840 ignores the 'no row empty'","count; use 48 × 120."],1:["Subtract all 8 bad choices:","48 × 120 = 5760."],3:["Count box choices: 56 − 8 = 48,","then × 5! = 5760."]},
 les:[[
  "S:First choose which 5 boxes get letters.",
  "#Choose boxes","F:m1_6","all: C(8,5) = 56","miss 2-box row: C(6,5) = 6","miss a 3-box row: 1 each (×2)",
  "S:Then arrange the 5 letters.",">","#Count","56 − 8 = 48","× 5! = 48 × 120","!5760","?",
  "S:Answer: 5760."],[
  "S:Complementary counting: total minus the bad cases.",
  "#Idea","easier to count 'a row empty'","rows: 3, 3, 2 boxes","b:two rows can't both be empty",
  "S:With 5 letters you need at least 2 rows anyway.",">","#So","!5760",
  "g:Choose, then arrange","S:C(n, r) × r!"]],
 chk:{q:"In how many ways can 3 different letters be placed in 5 boxes, at most one per box?",o:null,a:60,why:"C(5,3) × 3! = 60 (or 5 × 4 × 3)."}},

{id:"603421232",key:"603421792",paper:"2025-04-02_S2",qn:7,unit:"Binomial Theorem and its Simple Applications",tp:"Binomial sums",
 q:"If Σ_{r=0}^{10} ((10^(r+1) − 1)/10^r) · ¹¹C_(r+1) = (α¹¹ − 11¹¹)/10¹⁰, then α is equal to:",
 terms:[["¹¹C_(r+1)","Let k = r + 1 from 1 to 11."]],
 o:["11","15","20","24"],a:2,why:"(10^k − 1)/10^(k−1) = 10 − 10^(1−k). Sum over k = 1..11 of ¹¹Cₖ: 10(2¹¹ − 1) − 10Σ¹¹Cₖ(1/10)^k = 10(2¹¹ − 1) − 10((11/10)¹¹ − 1) = 10·2¹¹ − 11¹¹/10¹⁰ = (20¹¹ − 11¹¹)/10¹⁰. So α = 20.",
 miss:{0:["11¹¹ is the subtracted part;","the first part gives 20¹¹."],1:["10·2¹¹ = 20¹¹/10¹⁰:","α = 20."],3:["Combine 10 × 2¹¹ over 10¹⁰:","(20¹¹)/10¹⁰, α = 20."]},
 les:[[
  "S:Put k = r + 1 and split the fraction.",
  "#Split","(10ᵏ − 1)/10^(k−1)","= 10 − 10·(1/10)ᵏ",
  "S:Sum each part with the binomial theorem.",">","#Sum","10 Σ ¹¹Cₖ = 10(2¹¹ − 1)","10 Σ ¹¹Cₖ(0.1)ᵏ = 10((1.1)¹¹ − 1)","difference: 10·2¹¹ − 11¹¹/10¹⁰","!α = 20","?",
  "S:Answer: 20."],[
  "S:Write 10 times 2 to the 11 over 10 to the 10: that's 20 to the 11 over 10 to the 10.",
  "#Combine","10·2¹¹ = 10¹¹·2¹¹/10¹⁰","= 20¹¹/10¹⁰","b:α = 20",
  "S:The minus 1 terms cancel between the two sums.",">","#So","!20",
  "g:Σ ⁿCₖ xᵏ = (1 + x)ⁿ − 1","S:When k starts at 1."]],
 chk:{q:"Σ_{k=0}^{n} ⁿCₖ 2ᵏ equals",o:["3ⁿ","2ⁿ","4ⁿ","n·2ⁿ"],a:0,why:"(1 + 2)ⁿ = 3ⁿ."}},

{id:"603421233",key:"603421795",paper:"2025-04-02_S2",qn:8,unit:"Statistics and Probability",tp:"Mean and variance",
 q:"If the mean and the variance of 6, 4, a, 8, b, 12, 10, 13 are 9 and 9.25 respectively, then a + b + ab is equal to:",
 terms:[["variance","Σx²/n − (mean)²."]],
 o:["100","103","105","106"],a:1,why:"8 values, mean 9: 53 + a + b = 72 → a + b = 19. Σx²/8 − 81 = 9.25 → Σx² = 722 → a² + b² = 722 − 529 = 193. ab = (19² − 193)/2 = 84. a + b + ab = 103.",
 miss:{0:["a + b = 19 and ab = 84:","19 + 84 = 103."],2:["Σx² = 8 × 90.25 = 722,","so a² + b² = 193."],3:["Count 8 values, not 7:","a + b = 19, ab = 84."]},
 les:[[
  "S:There are 8 values. Use the mean first.",
  "#Mean","sum = 8 × 9 = 72","known: 53","a + b = 19",
  "S:Then the variance.",">","#Variance","Σx² = 8(9.25 + 81) = 722","known squares: 529","a² + b² = 193","ab = (361 − 193)/2 = 84","!19 + 84 = 103","?",
  "S:Answer: 103."],[
  "S:a and b are actually 7 and 12: 7 + 12 = 19, 49 + 144 = 193.",
  "#Check","a, b = 7, 12","19 + 84 = 103 ✓",
  "S:Counting the values correctly is the key step.",">","#So","!103",
  "g:σ² = Σx²/n − x̄²","S:Then (a + b)² − 2ab."]],
 chk:{q:"The variance of 2, 4, 6 is",o:["8/3","4","2","16/3"],a:0,why:"Mean 4; Σx²/3 = 56/3; 56/3 − 16 = 8/3."}},

{id:"603421234",key:"603421800",paper:"2025-04-02_S2",qn:9,unit:"Statistics and Probability",tp:"Bayes' theorem",note:"Option A was partly damaged in NTA's PDF and was restored as 5.",
 q:"Given three identical bags each containing 10 balls, whose colours are as follows: Bag I: 3 red, 2 blue, 5 green; Bag II: 4 red, 3 blue, 3 green; Bag III: 5 red, 1 blue, 4 green. A person chooses a bag at random and takes out a ball. If the ball is Red, the probability that it is from bag I is p and if the ball is Green, the probability that it is from bag III is q, then the value of (1/p + 1/q) is:",
 terms:[["chooses a bag at random","Each bag 1/3; each has 10 balls, so counts work directly."]],
 o:["5","6","7","9"],a:2,why:"Equal bags, equal sizes: P(bag | colour) = (count in bag)/(total of that colour). Red: 3/(3 + 4 + 5) = 1/4 = p. Green: 4/(5 + 3 + 4) = 1/3 = q. 1/p + 1/q = 4 + 3 = 7.",
 miss:{0:["p = 3/12, q = 4/12:","1/p + 1/q = 4 + 3 = 7."],1:["Green total is 12, so q = 1/3,","giving 4 + 3 = 7."],3:["p = 1/4 (not 1/6):","4 + 3 = 7."]},
 les:[[
  "S:Bayes with equal priors and equal bag sizes simplifies to counting.",
  "#Red","red balls: 3 + 4 + 5 = 12","from bag I: 3","p = 3/12 = 1/4",
  "S:Same for green and bag III.",">","#Green","green: 5 + 3 + 4 = 12","from bag III: 4","q = 4/12 = 1/3","!4 + 3 = 7","?",
  "S:Answer: 7."],[
  "S:Full Bayes: (1/3)(3/10) over (1/3)(12/10). The thirds and tenths cancel.",
  "#Full form","P(I|R) = (1/3·3/10)/(1/3·12/10)","= 3/12",
  "S:That's why pooling the balls works here.",">","#So","!7",
  "g:Equal priors + equal sizes","S:→ simple counting."]],
 chk:{q:"Two bags: A has 2 red, 3 blue; B has 4 red, 1 blue. A bag is chosen at random and a red ball drawn. P(it came from A) is",o:["1/3","2/5","1/2","2/3"],a:0,why:"2/(2 + 4) = 1/3 (equal bags and sizes)."}},

{id:"603421235",key:"603421805",paper:"2025-04-02_S2",qn:10,unit:"Co-ordinate Geometry",tp:"Straight lines",note:"Option D was partly damaged in NTA's PDF and was restored as 97.",
 q:"Let the area of the triangle formed by a straight line L: x + by + c = 0 with co-ordinate axes be 48 square units. If the perpendicular drawn from the origin to the line L makes an angle of 45° with the positive x-axis, then the value of b² + c² is:",
 terms:[["perpendicular drawn from the origin","The normal direction (1, b) makes 45° with x-axis: b = 1."]],
 o:["83","90","93","97"],a:3,why:"The normal (1, b) at 45° means b = 1: line x + y + c = 0. Intercepts are both −c, so area = c²/2 = 48 → c² = 96. b² + c² = 1 + 96 = 97.",
 miss:{0:["b = 1 and c² = 96:","1 + 96 = 97."],1:["Area c²/2 = 48 gives c² = 96,","so 97."],2:["b² is 1, not −3:","1 + 96 = 97."]},
 les:[[
  "S:The perpendicular from the origin points along the normal vector (1, b).",
  "#Normal","direction (1, b)","45° → b = 1","line: x + y + c = 0",
  "S:Intercepts on both axes are minus c.",">","#Area","½ · c · c = 48","c² = 96","b² + c² = 97","!97","?",
  "S:Answer: 97."],[
  "S:Normal form: x cos 45° + y sin 45° = p. Multiply by root 2: x + y = p√2.",
  "#Normal form","x cos α + y sin α = p","α = 45°","b:coefficients equal",
  "S:So b must equal the x coefficient, 1.",">","#So","!97",
  "g:Normal ⟂ line","S:Coefficients give the normal."]],
 chk:{q:"The line x + y = 6 makes a triangle with the axes of area",o:["18","36","12","6"],a:0,why:"Intercepts 6 and 6: ½ × 6 × 6 = 18."}},

{id:"603421236",key:"603421807",paper:"2025-04-02_S2",qn:11,unit:"Co-ordinate Geometry",tp:"Parabola",
 q:"Let the point P of the focal chord PQ of the parabola y² = 16x be (1, −4). If the focus of the parabola divides the chord PQ in the ratio m : n, gcd(m, n) = 1, then m² + n² is equal to:",
 terms:[["focal chord","Parameters satisfy t₁t₂ = −1."]],
 o:["10","17","26","37"],a:1,why:"a = 4. P(1, −4) = (at², 2at) with t = −1/2. Other end t₂ = 2: Q(16, 16). Focal distances: PS = a(1 + t₁²) = 5, SQ = a(1 + t₂²) = 20. Ratio 1 : 4 → m² + n² = 17.",
 miss:{0:["Ratio is 1 : 4 (5 : 20), not 1 : 3.","1 + 16 = 17."],2:["PS = 5, SQ = 20: 1 : 4,","so 17."],3:["Use focal distance a(1 + t²):","5 and 20 → 17."]},
 les:[[
  "S:Find P's parameter on y² = 16x, where a = 4.",
  "#P","(4t², 8t) = (1, −4)","t₁ = −1/2",
  "S:For a focal chord, t1 t2 = −1.",">","#Q and ratio","t₂ = 2 → Q(16, 16)","PS = 4(1 + 1/4) = 5","SQ = 4(1 + 4) = 20","!1 : 4 → 17","?",
  "S:Answer: 17."],[
  "S:Focal distance of a point on y² = 4ax is x + a.",
  "#Shortcut","PS = 1 + 4 = 5","SQ = 16 + 4 = 20","b:same ratio",
  "S:Distance to focus equals distance to directrix.",">","#So","!17",
  "g:Focal chord: t₁t₂ = −1","S:Focal distance: x + a."]],
 chk:{q:"For y² = 8x, the focal distance of the point (2, 4) is",o:["4","2","6","8"],a:0,why:"a = 2: x + a = 2 + 2 = 4."}},

{id:"603421237",key:"603421811",paper:"2025-04-02_S2",qn:12,unit:"Co-ordinate Geometry",tp:"Ellipse",
 q:"If the length of the minor axis of an ellipse is equal to one fourth of the distance between the foci, then the eccentricity of the ellipse is:",
 terms:[["minor axis","Length 2b; foci are 2ae apart."]],
 o:["3/√19","4/√17","√5/7","√3/16"],a:1,why:"2b = ¼(2ae) → b = ae/4. b² = a²(1 − e²) = a²e²/16 → 1 − e² = e²/16 → e² = 16/17 → e = 4/√17.",
 miss:{0:["From 1 − e² = e²/16:","e² = 16/17."],2:["Set b = ae/4 in b² = a²(1 − e²):","e = 4/√17."],3:["e² = 16/17, so e = 4/√17","(close to 1: flat ellipse)."]},
 les:[[
  "S:Translate the words.",
  "#Given","2b = ¼ × 2ae","b = ae/4",
  "S:Use b² = a²(1 − e²).",">","#Solve","a²e²/16 = a²(1 − e²)","e²/16 = 1 − e²","17e²/16 = 1","!e = 4/√17","?",
  "S:Answer: 4 over root 17."],[
  "S:A tiny minor axis means a very flat ellipse, so e should be close to 1.",
  "#Sense check","4/√17 ≈ 0.97","b:flat ellipse ✓",
  "S:Always sanity-check eccentricity between 0 and 1.",">","#So","!4/√17",
  "g:b² = a²(1 − e²)","S:Ellipse identity."]],
 chk:{q:"An ellipse has a = 5, b = 3. Its eccentricity is",o:["4/5","3/5","3/4","1/5"],a:0,why:"e² = 1 − 9/25 = 16/25."}},

{id:"603421238",key:"603421814",paper:"2025-04-02_S2",qn:13,unit:"Trigonometry",tp:"Trigonometric equations",
 q:"If θ ∈ [−7π/6, 4π/3], then the number of solutions of √3 cosec²θ − 2(√3 − 1)cosecθ − 4 = 0, is equal to:",
 terms:[["cosec²θ","Quadratic in u = cosec θ."]],
 o:["6","7","8","10"],a:0,why:"√3u² − 2(√3 − 1)u − 4 = 0 gives u = 2 or u = −2/√3. So sin θ = 1/2 or sin θ = −√3/2. In [−7π/6, 4π/3]: sin θ = 1/2 at π/6, 5π/6, −7π/6; sin θ = −√3/2 at −π/3, −2π/3, 4π/3. Total 6.",
 miss:{1:["Count carefully in [−7π/6, 4π/3]:","three for each value, 6."],2:["Only 3 solutions for each sine","value in this interval."],3:["The interval is 2.5π long:","6 solutions in all."]},
 les:[[
  "S:Let u = cosec θ and solve the quadratic.",
  "#Quadratic","√3u² − 2(√3 − 1)u − 4 = 0","u = 2 or u = −2/√3","sin θ = 1/2 or −√3/2",
  "S:List the angles in the interval, ends included.",">","#Count","1/2: −7π/6, π/6, 5π/6","−√3/2: −2π/3, −π/3, 4π/3","!6","?",
  "S:Answer: 6."],[
  "S:Both endpoints happen to be solutions, so check them.",
  "#Endpoints","sin(−7π/6) = 1/2 ✓","sin(4π/3) = −√3/2 ✓","b:both count",
  "S:Closed interval means endpoints are included.",">","#So","!6",
  "g:Check endpoints","S:Closed brackets include them."]],
 chk:{q:"How many solutions does sin θ = 1/2 have in [0, 2π]?",o:null,a:2,why:"π/6 and 5π/6."}},

{id:"603421239",key:"603421821",paper:"2025-04-02_S2",qn:14,unit:"Three Dimensional Geometry",tp:"Image of a point in a line",
 q:"If the image of the point P(1, 0, 3) in the line joining the points A(4, 7, 1) and B(3, 5, 3) is Q(α, β, γ), then α + β + γ is equal to:",
 terms:[["image of the point","Reflect through the foot of the perpendicular F: Q = 2F − P."]],
 o:["13","47/3","18","46/3"],a:3,why:"Line: (4, 7, 1) + t(−1, −2, 2). Foot F: (F − P)·d = 0 → t = 7/3, F = (5/3, 7/3, 17/3). Q = 2F − P = (7/3, 14/3, 25/3). Sum = 46/3.",
 miss:{0:["Q = 2F − P with F at t = 7/3:","sum 46/3."],1:["Recheck: Q = (7/3, 14/3, 25/3),","sum 46/3."],2:["Use the foot F, then double:","46/3, not 18."]},
 les:[[
  "S:Parametrise the line and find the foot of the perpendicular.",
  "#Foot","r = (4 − t, 7 − 2t, 1 + 2t)","(r − P)·(−1, −2, 2) = 0","t = 7/3 → F(5/3, 7/3, 17/3)",
  "S:The image is as far beyond F as P is before it.",">","#Image","Q = 2F − P","= (7/3, 14/3, 25/3)","!Sum = 46/3","?",
  "S:Answer: 46 over 3."],[
  "S:Shortcut for the sum: 2 × (sum of F) − (sum of P).",
  "#Shortcut","sum F = 29/3","sum P = 4","2(29/3) − 4 = 46/3",
  "S:Same answer with less writing.",">","#So","!46/3",
  "g:Image = 2·foot − point","S:Midpoint property."]],
 chk:{q:"The image of (2, 3) in the x-axis is",o:["(2, −3)","(−2, 3)","(−2, −3)","(3, 2)"],a:0,why:"Foot (2, 0), image 2F − P = (2, −3)."}},

{id:"603421240",key:"603421825",paper:"2025-04-02_S2",qn:15,unit:"Three Dimensional Geometry",tp:"Shortest distance",
 q:"The line L₁ is parallel to the vector a = −3î + 2ĵ + 4k̂ and passes through the point (7, 6, 2) and the line L₂ is parallel to the vector b = 2î + ĵ + 3k̂ and passes through the point (5, 3, 4). The shortest distance between the lines L₁ and L₂ is:",
 terms:[["shortest distance","|(p₂ − p₁)·(a × b)| / |a × b|."]],
 o:["21/√38","21/√57","23/√57","23/√38"],a:3,why:"a × b = (2, 17, −7), |a × b| = √342 = 3√38. p₂ − p₁ = (−2, −3, 2). Dot = −4 − 51 − 14 = −69. Distance = 69/(3√38) = 23/√38.",
 miss:{0:["Dot product is −69, so","69/(3√38) = 23/√38."],1:["|a × b| = √342 = 3√38,","not √57 multiples."],2:["|(2, 17, −7)| = 3√38:","23/√38."]},
 les:[[
  "S:Skew lines: project the joining vector onto the common normal.",
  "#Normal","a × b = (2, 17, −7)","|a × b| = √342 = 3√38",
  "S:Joining vector and dot product.",">","#Distance","p₂ − p₁ = (−2, −3, 2)","dot = −4 − 51 − 14 = −69","69/(3√38)","!23/√38","?",
  "S:Answer: 23 over root 38."],[
  "S:Check the cross product: (2·3 − 4·1, 4·2 − (−3)·3, −3·1 − 2·2) = (2, 17, −7).",
  "#Cross product","i: 6 − 4 = 2","j: 8 + 9 = 17","k: −3 − 4 = −7",
  "S:Sign errors in the j component are common.",">","#So","!23/√38",
  "g:d = |(Δp)·(a×b)|/|a×b|","S:Skew lines formula."]],
 chk:{q:"Two lines are parallel. Their shortest distance uses",o:["|Δp × b|/|b|","|Δp · b|/|b|","|a × b|","0 always"],a:0,why:"For parallel lines, d = |(p₂ − p₁) × b|/|b|."}},

{id:"603421241",key:"603421828",paper:"2025-04-02_S2",qn:16,unit:"Vector Algebra",tp:"Vector equations",
 q:"Let a = 2î − 3ĵ + k̂, b = 3î + 2ĵ + 5k̂ and a vector c be such that (a − c) × b = −18î − 3ĵ + 12k̂ and a·c = 3. If b × c = d, then |a·d| is equal to:",
 terms:[["(a − c) × b","= a × b − c × b; solve for c."]],
 o:["9","12","15","18"],a:2,why:"a × b = (−17, −7, 13). So c × b = a × b − (−18, −3, 12) = (1, −4, 1), i.e. b × c = (−1, 4, −1) = d. a·d = −2 − 12 − 1 = −15, |a·d| = 15. (Indeed c = (2, 1, 2) satisfies a·c = 3.)",
 miss:{0:["d = b × c = (−1, 4, −1):","a·d = −15 → 15."],1:["Recompute a × b = (−17, −7, 13),","then d = (−1, 4, −1)."],3:["|a·d| = |−2 − 12 − 1| = 15."]},
 les:[[
  "S:Expand the cross product.",
  "#Expand","(a − c) × b = a × b − c × b","a × b = (−17, −7, 13)","c × b = (1, −4, 1)",
  "S:d is b cross c, the negative of c cross b.",">","#d","d = (−1, 4, −1)","a·d = −2 − 12 − 1","= −15","!15","?",
  "S:Answer: 15."],[
  "S:We never needed c itself, only b × c.",
  "#Shortcut","a·(b × c) = [a b c]","b:scalar triple product",
  "S:Check: c = (2, 1, 2) gives a·c = 4 − 3 + 2 = 3 ✓.",">","#So","!15",
  "g:b × c = −(c × b)","S:Order matters."]],
 chk:{q:"If u × v = w, then v × u equals",o:["−w","w","0","2w"],a:0,why:"The cross product is anti-commutative."}},

{id:"603421242",key:"603421830",paper:"2025-04-02_S2",qn:17,unit:"Limit, Continuity and Differentiability",tp:"Limits with series",
 q:"If lim_(x→0) (cos(2x) + a cos(4x) − b)/x⁴ is finite, then (a + b) is equal to:",
 terms:[["is finite","Constant and x² terms of the numerator must vanish."]],
 o:["1/2","0","3/4","−1"],a:0,why:"cos 2x = 1 − 2x² + (2/3)x⁴ − …, cos 4x = 1 − 8x² + (32/3)x⁴ − …. x² term: −2 − 8a = 0 → a = −1/4. Constant: 1 + a − b = 0 → b = 3/4. a + b = 1/2.",
 miss:{1:["a = −1/4, b = 3/4:","sum 1/2."],2:["3/4 is b alone; add a = −1/4","to get 1/2."],3:["Kill x⁰ and x² terms:","a = −1/4, b = 3/4 → 1/2."]},
 les:[[
  "S:Expand both cosines up to x to the 4.",
  "#Series","cos 2x = 1 − 2x² + ⅔x⁴","cos 4x = 1 − 8x² + (32/3)x⁴",
  "S:For a finite limit, lower powers must cancel.",">","#Conditions","x²: −2 − 8a = 0 → a = −¼","x⁰: 1 + a − b = 0 → b = ¾","!a + b = ½","?",
  "S:Answer: one half."],[
  "S:The limit itself is the x to the 4 coefficient.",
  "#Bonus","⅔ + a(32/3)","= ⅔ − 8/3 = −2","b:finite ✓",
  "S:Series expansions make these limits mechanical.",">","#So","!½",
  "g:cos x = 1 − x²/2 + x⁴/24","S:Replace x by kx."]],
 chk:{q:"lim_(x→0) (1 − cos x)/x² equals",o:["1/2","1","0","2"],a:0,why:"1 − cos x ≈ x²/2."}},

{id:"603421243",key:"603421835",paper:"2025-04-02_S2",qn:18,unit:"Integral Calculus",tp:"Definite integrals",
 q:"4∫₀¹ (1/(√(3 + x²) + √(1 + x²))) dx − 3 logₑ(√3) is equal to:",
 terms:[["1/(√(3 + x²) + √(1 + x²))","Rationalise: (√(3 + x²) − √(1 + x²))/2."]],
 o:["2 + √2 − logₑ(1 + √2)","2 − √2 − logₑ(1 + √2)","2 + √2 + logₑ(1 + √2)","2 − √2 + logₑ(1 + √2)"],a:1,why:"Rationalise: integrand = (√(3 + x²) − √(1 + x²))/2. So 4∫ = 2[∫√(3 + x²) − ∫√(1 + x²)] over [0, 1]. Using ∫√(a² + x²) dx = (x/2)√(a² + x²) + (a²/2)ln(x + √(a² + x²)), this gives 2 − √2 + 3 ln√3 − ln(1 + √2). Subtracting 3 ln√3 leaves 2 − √2 − ln(1 + √2).",
 miss:{0:["√(1 + x²) term gives −√2,","not +√2."],2:["The ln(1 + √2) comes from the","subtracted integral: it's minus."],3:["ln(1 + √2) enters with a","minus sign."]},
 les:[[
  "S:Rationalise the denominator: the difference of squares is 2.",
  "#Rationalise","(3 + x²) − (1 + x²) = 2","integrand = (√(3+x²) − √(1+x²))/2",
  "S:Use the standard integral of root of a squared plus x squared.",">","#Evaluate","∫₀¹√(3+x²) = 1 + (3/2)ln√3","∫₀¹√(1+x²) = √2/2 + ½ln(1+√2)","× 2 and subtract","!2 − √2 − ln(1 + √2)","?",
  "S:Answer: B."],[
  "S:Numerically the answer is about −0.296: check each option.",
  "#Numbers","2 − 1.414 − 0.881 ≈ −0.296 ✓","b:only B matches",
  "S:A quick numeric check catches sign slips.",">","#So","!B",
  "g:∫√(a²+x²) dx","S:= (x/2)√(a²+x²) + (a²/2)ln(x + √(a²+x²))."]],
 chk:{q:"∫ dx/√(1 + x²) equals",o:["ln(x + √(1 + x²)) + C","tan⁻¹x + C","sin⁻¹x + C","√(1 + x²) + C"],a:0,why:"Standard integral (sinh⁻¹x)."}},

{id:"603421244",key:"603421840",paper:"2025-04-02_S2",qn:19,unit:"Integral Calculus",tp:"King's property",note:"Option C was partly damaged in NTA's PDF and was restored as 24.",
 q:"Let (a, b) be the point of intersection of the curve x² = 2y and the straight line y − 2x − 6 = 0 in the second quadrant. Then the integral I = ∫ₐᵇ 9x²/(1 + 5ˣ) dx is equal to:",
 terms:[["second quadrant","x < 0, y > 0: the point (−2, 2)."],["9x²/(1 + 5ˣ)","Pair with x → −x: the 5ˣ disappears."]],
 o:["18","21","24","27"],a:2,why:"x² = 2(2x + 6) → x = 6 or −2; second quadrant: (−2, 2), so a = −2, b = 2. For symmetric limits, ∫ f(x)/(1 + 5ˣ) = ∫₀² f(x) when f is even: ∫₀² 9x² dx = 24.",
 miss:{0:["I = ∫₀² 9x² dx = 3x³|₀² = 24."],1:["Limits are −2 to 2; the 5ˣ","cancels → 24."],3:["∫₀² 9x² dx = 24, not 27."]},
 les:[[
  "S:Find the point first.",
  "#Point","x² = 2(2x + 6)","x² − 4x − 12 = 0 → x = −2, 6","2nd quadrant: (−2, 2)",
  "S:Integral from −2 to 2. Add I to itself with x replaced by −x.",">","#Trick","9x²/(1 + 5ˣ) + 9x²·5ˣ/(1 + 5ˣ) = 9x²","2I = ∫₋₂² 9x² = 48","!I = 24","?",
  "S:Answer: 24."],[
  "S:General rule: for even f, integral of f over (1 + a to the x) from −k to k equals integral of f from 0 to k.",
  "#Rule","∫₋ₖᵏ f/(1 + aˣ) = ∫₀ᵏ f","(f even)",
  "S:Here that's 3x cubed from 0 to 2.",">","#So","!24",
  "g:x → −x turns 1/(1+aˣ) into aˣ/(1+aˣ)","S:They add to 1."]],
 chk:{q:"∫₋₁¹ x²/(1 + eˣ) dx equals",o:["1/3","2/3","0","1"],a:0,why:"= ∫₀¹ x² dx = 1/3."}},

{id:"603421245",key:"603421845",paper:"2025-04-02_S2",qn:20,unit:"Differential Equations",tp:"Integral equations",
 q:"Let f: [1, ∞) → [2, ∞) be a differentiable function. If 10∫₁ˣ f(t)dt = 5xf(x) − x⁵ − 9 for all x ≥ 1, then the value of f(3) is:",
 terms:[["10∫₁ˣ f(t)dt","Differentiate both sides to get a differential equation."]],
 o:["18","22","26","32"],a:3,why:"Differentiate: 10f = 5f + 5xf′ − 5x⁴ → xf′ − f = x⁴ → (f/x)′ = x². So f/x = x³/3 + C. At x = 1: 0 = 5f(1) − 10 → f(1) = 2 → C = 5/3. f(3) = 3(9 + 5/3) = 32.",
 miss:{0:["f(x) = x⁴/3 + 5x/3:","f(3) = 27 + 5 = 32."],1:["Find C from f(1) = 2: C = 5/3,","f(3) = 32."],2:["f(3) = 3 × (9 + 5/3) = 32."]},
 les:[[
  "S:Differentiate the integral equation.",
  "#Differentiate","10f = 5f + 5xf′ − 5x⁴","xf′ − f = x⁴","(f/x)′ = x²",
  "S:Integrate and use x = 1.",">","#Solve","f/x = x³/3 + C","x = 1: f(1) = 2 → C = 5/3","f(3) = 3(9 + 5/3)","!32","?",
  "S:Answer: 32."],[
  "S:At x = 1 the integral is zero: that gives the starting value for free.",
  "#Initial value","10·0 = 5f(1) − 1 − 9","f(1) = 2",
  "S:Check the range: f(1) = 2 fits [2, ∞).",">","#So","!32",
  "g:(f/x)′ = (xf′ − f)/x²","S:Quotient rule in reverse."]],
 chk:{q:"If ∫₀ˣ f(t) dt = x³, then f(x) equals",o:["3x²","x³","x²","3x"],a:0,why:"Differentiate: f(x) = 3x²."}},

{id:"603421246",key:"7",paper:"2025-04-02_S2",qn:21,unit:"Complex Numbers and Quadratic Equations",tp:"Location of roots",
 q:"If the set of all a ∈ ℝ − {1}, for which the roots of the equation (1 − a)x² + 2(a − 3)x + 9 = 0 are positive is (−∞, −α] ∪ [β, γ), then 2α + β + γ is equal to ______.",
 terms:[["roots of the equation","Both positive: D ≥ 0, sum > 0, product > 0."]],
 o:null,a:7,why:"D/4 = (a − 3)² − 9(1 − a) = a² + 3a ≥ 0 → a ≤ −3 or a ≥ 0. Product 9/(1 − a) > 0 → a < 1. Sum 2(3 − a)/(1 − a) > 0, true for a < 1. So a ∈ (−∞, −3] ∪ [0, 1): α = 3, β = 0, γ = 1 → 2α + β + γ = 7.",
 miss:{n:["a ∈ (−∞, −3] ∪ [0, 1):","α = 3, β = 0, γ = 1 → 7."]},
 les:[[
  "S:Both roots positive needs three conditions.",
  "#D ≥ 0","(a − 3)² − 9(1 − a) ≥ 0","a² + 3a ≥ 0","a ≤ −3 or a ≥ 0",
  "S:Product and sum.",">","#Signs","product 9/(1 − a) > 0 → a < 1","sum 2(3 − a)/(1 − a) > 0 ✓","(−∞, −3] ∪ [0, 1)","!2(3) + 0 + 1 = 7","?",
  "S:Answer: 7."],[
  "S:At a = 0: x² − 6x + 9 = 0, a double root 3, positive. So 0 is included.",
  "#Check","a = 0: (x − 3)² ✓","a = −3: 4x² − 12x + 9 ✓","b:endpoints included",
  "S:Both roots equal 3/2 at a = −3: positive.",">","#So","!7",
  "g:Positive roots: D ≥ 0, S > 0, P > 0","S:All three."]],
 chk:{q:"For x² − 5x + k = 0 to have two positive real roots, k must satisfy",o:["0 < k ≤ 25/4","k > 25/4","k < 0","k ≤ 0"],a:0,why:"Product k > 0, D = 25 − 4k ≥ 0."}},

{id:"603421247",key:"441",paper:"2025-04-02_S2",qn:22,unit:"Sequence and Series",tp:"Telescoping series",
 q:"If the sum of the first 10 terms of the series 4·1/(1 + 4·1⁴) + 4·2/(1 + 4·2⁴) + 4·3/(1 + 4·3⁴) + ..... is m/n, where gcd(m, n) = 1, then m + n is equal to ______.",
 terms:[["4·2/(1 + 4·2⁴)","General term 4r/(1 + 4r⁴); 1 + 4r⁴ = (2r² − 2r + 1)(2r² + 2r + 1)."]],
 o:null,a:441,why:"4r/(1 + 4r⁴) = 1/(2r² − 2r + 1) − 1/(2r² + 2r + 1). Since 2(r+1)² − 2(r+1) + 1 = 2r² + 2r + 1, it telescopes: sum = 1 − 1/(2·100 + 20 + 1) = 1 − 1/221 = 220/221. m + n = 441.",
 miss:{n:["Telescopes to 1 − 1/221 = 220/221.","m + n = 441."]},
 les:[[
  "S:Factor the denominator.",
  "#Factor","1 + 4r⁴ = (2r² + 1)² − (2r)²","= (2r² − 2r + 1)(2r² + 2r + 1)",
  "S:Split into a difference; it telescopes.",">","#Telescope","4r/(1+4r⁴) = 1/(2r²−2r+1) − 1/(2r²+2r+1)","sum = 1 − 1/221","= 220/221","!441","?",
  "S:Answer: 441."],[
  "S:The difference of the two denominators is exactly 4r, which is why the numerator matches.",
  "#Why it splits","(2r²+2r+1) − (2r²−2r+1) = 4r","b:numerator ✓",
  "S:The last denominator at r = 10 is 221.",">","#So","!441",
  "g:a⁴ + 4b⁴ factorises","S:Sophie Germain identity."]],
 chk:{q:"Σ_{r=1}^{n} 1/(r(r + 1)) equals",o:["n/(n + 1)","1/(n + 1)","n","1 − 1/n"],a:0,why:"Telescopes: 1 − 1/(n + 1)."}},

{id:"603421248",key:"3",paper:"2025-04-02_S2",qn:23,unit:"Trigonometry",tp:"Inverse trigonometric functions",
 q:"If y = cos(π/3 + cos⁻¹(x/2)), then (x − y)² + 3y² is equal to ______.",
 terms:[["cos⁻¹(x/2)","Let θ = cos⁻¹(x/2): cos θ = x/2, sin θ = √(4 − x²)/2."]],
 o:null,a:3,why:"y = cos(π/3)cos θ − sin(π/3)sin θ = x/4 − (√3/4)√(4 − x²). So x − 4y = √3√(4 − x²); square: x² − 8xy + 16y² = 12 − 3x² → 4x² − 8xy + 16y² = 12 → x² − 2xy + 4y² = 3 = (x − y)² + 3y².",
 miss:{n:["x − 4y = √3·√(4 − x²); square:","x² − 2xy + 4y² = 3."]},
 les:[[
  "S:Expand the cosine of a sum.",
  "#Expand","θ = cos⁻¹(x/2)","y = ½·(x/2) − (√3/2)·√(4−x²)/2","4y = x − √3√(4 − x²)",
  "S:Isolate the root and square.",">","#Square","(x − 4y)² = 3(4 − x²)","4x² − 8xy + 16y² = 12","x² − 2xy + 4y² = 3","!(x − y)² + 3y² = 3","?",
  "S:Answer: 3."],[
  "S:Check with x = 2: θ = 0, y = cos(π/3) = 1/2.",
  "#Check","(2 − ½)² + 3·¼","= 9/4 + 3/4 = 3 ✓",
  "S:A quick value confirms the identity.",">","#So","!3",
  "g:Test a convenient x","S:Identities must hold for all x."]],
 chk:{q:"sin(cos⁻¹(3/5)) equals",o:["4/5","3/5","5/4","3/4"],a:0,why:"cos θ = 3/5, so sin θ = 4/5 (θ in [0, π])."}},

{id:"603421249",key:"3",paper:"2025-04-02_S2",qn:24,unit:"Co-ordinate Geometry",tp:"Area of triangle",
 q:"Let A(4, −2), B(1, 1) and C(9, −3) be the vertices of a triangle ABC. Then the maximum area of the parallelogram AFDE, formed with vertices D, E and F on the sides BC, CA and AB of the triangle ABC respectively, is ______.",
 terms:[["maximum area of the parallelogram","Half the triangle's area (when D is the midpoint of BC)."]],
 o:null,a:3,why:"Area of ABC = ½|(1 − 4)(−3 + 2) − (9 − 4)(1 + 2)| = ½|3 − 15| = 6. A parallelogram with a vertex at A and the opposite vertex on BC has area at most half the triangle: 3.",
 miss:{n:["Triangle area 6; the inscribed","parallelogram at A is at most half: 3."]},
 les:[[
  "S:Triangle area with the determinant formula.",
  "#Area","AB = (−3, 3), AC = (5, −1)","½|(−3)(−1) − (3)(5)|","= ½|3 − 15| = 6",
  "S:If D divides BC in ratio t, the parallelogram's area is 2t(1 − t) times the triangle's.",">","#Maximise","2t(1 − t) ≤ ½","at t = ½ (midpoint)","max = 6/2","!3","?",
  "S:Answer: 3."],[
  "S:Picture it: with D the midpoint, E and F are midpoints too, and the parallelogram is half the triangle.",
  "#Midpoints","D, E, F midpoints","AFDE covers half","b:two corner triangles are ¼ each",
  "S:The rest is two small triangles, each a quarter.",">","#So","!3",
  "g:2t(1 − t) max ½","S:At t = ½."]],
 chk:{q:"The area of the triangle with vertices (0, 0), (4, 0), (0, 3) is",o:null,a:6,why:"½ × 4 × 3 = 6."}},

{id:"603421250",key:"21",paper:"2025-04-02_S2",qn:25,unit:"Differential Equations",tp:"Linear differential equations",
 q:"Let y = y(x) be the solution of the differential equation dy/dx + 2y sec²x = 2sec²x + 3tan x·sec²x such that y(0) = 5/4. Then 12(y(π/4) − e⁻²) is equal to ______.",
 terms:[["2y sec²x","Integrating factor e^(∫2sec²x dx) = e^(2tan x)."]],
 o:null,a:21,why:"IF = e^(2tan x). With u = tan x: y·e^(2u) = ∫(2 + 3u)e^(2u) du = e^(2u)(¼ + 3u/2) + C. So y = ¼ + (3/2)tan x + Ce^(−2tan x). y(0) = 5/4 → C = 1. y(π/4) = ¼ + 3/2 + e⁻² → 12(7/4) = 21.",
 miss:{n:["y = ¼ + (3/2)tan x + e^(−2tan x).","12(¼ + 3/2) = 21."]},
 les:[[
  "S:Linear first-order: find the integrating factor.",
  "#IF","P = 2sec²x","IF = e^(2tan x)",
  "S:Substitute u = tan x to integrate.",">","#Solve","∫(2 + 3u)e^(2u) du","= e^(2u)(¼ + 3u/2)","y = ¼ + 3u/2 + Ce^(−2u)","C = 1 from y(0)","!12 × 7/4 = 21","?",
  "S:Answer: 21."],[
  "S:At π/4, tan x = 1: y = 1/4 + 3/2 + e to the minus 2.",
  "#Evaluate","y(π/4) = 7/4 + e⁻²","minus e⁻² leaves 7/4","b:× 12 = 21",
  "S:The question subtracts e to the minus 2 on purpose.",">","#So","!21",
  "g:IF = e^(∫P dx)","S:Then y·IF = ∫Q·IF dx."]],
 chk:{q:"The integrating factor of dy/dx + y = x is",o:["eˣ","e⁻ˣ","x","1/x"],a:0,why:"e^(∫1 dx) = eˣ."}}
];
