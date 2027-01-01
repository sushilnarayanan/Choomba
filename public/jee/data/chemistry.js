/* Samjho · JEE Main 2025 Chemistry, real NTA questions.
   Each answer is checked against NTA's final answer key (question IDs in `id`).
   Same lesson step format as physics.js. Figure names start with "ch". */
const CFIGS={ch10:[785,153],ch8:[440,392],ch6d:[265,239],ch6c:[264,248],ch6b:[250,215],ch6a:[243,202],ch4d:[386,232],ch4c:[337,225],ch4b:[362,224],ch4a:[362,233],ch2:[288,205],ch1d:[209,220],ch1c:[212,223],ch1b:[224,201],ch1a:[229,201],};
const CQ=[

{id:"603421276",key:"603421936",paper:"2025-04-02_S2",qn:51,unit:"Solutions",tp:"Molarity and temperature",
 q:"'x' g of NaCl is added to water in a beaker with a lid. The temperature of the system is raised from 1°C to 25°C. Which out of the following plots, is best suited for the change in the molarity (M) of the solution with respect to temperature? [Consider the solubility of NaCl remains unchanged over the temperature range]",
 terms:[["molarity (M)","Moles per litre of solution: it changes if the volume changes."],["from 1°C to 25°C","Water is densest (smallest volume) at 4 °C."]],
 o:["Rises to a peak near 4 °C, then falls","Falls steadily","Dips near 4 °C, then rises","Rises steadily"],oi:["ch1a","ch1b","ch1c","ch1d"],a:0,why:"Moles stay fixed; molarity = n/V. Water contracts from 1 °C to 4 °C (densest at 4 °C) and expands after, so volume is smallest at 4 °C: molarity peaks near 4 °C, then falls.",
 miss:{1:["Below 4 °C water contracts, so","M first rises, then falls."],2:["Reversed: volume is least at 4 °C,","so M is greatest there."],3:["Above 4 °C water expands:","V up, so M goes down."]},
 les:[[
  "S:Molarity is moles over volume. The moles don't change, so watch the volume.",
  "#Molarity","M = n / V","n fixed","b:M ∝ 1/V",
  "S:Water is odd: it is densest at 4 degrees Celsius.",">","#Water's volume","1 → 4 °C: contracts","4 → 25 °C: expands","Smallest V at 4 °C","!M peaks near 4 °C","?",
  "S:So the graph rises a little, peaks near 4 degrees, then falls: option A."],[
  "S:Compare molality: moles per kilogram of water. Mass doesn't change with temperature.",
  "#Molality vs molarity","m = n/kg: no T change","M = n/L: changes with V","b:volume depends on T",
  "S:That's why molality is preferred for precise work.",">","#So","Water's 4 °C anomaly","!M: up, peak, down",
  "g:Lid: no water lost","S:The lid makes sure evaporation doesn't change anything."]],
 chk:{q:"Which concentration term does NOT change when a solution is heated (no evaporation)?",o:["Molality","Molarity","Normality","Grams per litre"],a:0,why:"Molality uses mass of solvent, which doesn't depend on temperature."}},

{id:"603421277",key:"603421940",paper:"2025-04-02_S2",qn:52,unit:"Atomic Structure",tp:"Orbitals",fig:"ch2",
 q:"Which of the following statements are true? (A) The subsidiary quantum number l describes the shape of the orbital occupied by the electron. (B) The figure is the boundary surface diagram of the 2pₓ orbital. (C) The + and − signs in the wave function of the 2pₓ orbital refer to charge. (D) The wave function of 2pₓ orbital is zero everywhere in the xy plane. Choose the correct answer from the options given below:",
 terms:[["subsidiary quantum number l","Azimuthal quantum number: sets the orbital's shape."],["+ and − signs in the wave function","Phase of the wave, not electric charge."]],
 o:["(A) and (B) only","(C) and (D) only","(A), (B) and (C) only","(B) and (D) only"],a:0,why:"(A) true: l gives shape. (B) true: two lobes along x. (C) false: signs are phases. (D) false: 2pₓ has its nodal plane in yz, not xy.",
 miss:{1:["Signs are phase, not charge.","2pₓ's node is the yz plane."],2:["(C) is false: + and − are","phases of ψ, not charges."],3:["(D) is false: ψ(2pₓ) = 0","on the yz plane (x = 0)."]},
 les:[[
  "S:Check each statement.",
  "#A and B","l sets shape: true","F:ch2","Lobes along x: 2pₓ, true",
  "S:Now the wave function signs and the node.",">","#C and D","Signs = phase, not charge","2pₓ node: x = 0","that's the yz plane","r:not xy → D false","!(A) and (B) only","?",
  "S:Answer: A and B only."],[
  "S:Rule: the nodal plane of a p orbital is perpendicular to its axis.",
  "#Nodal planes","pₓ: yz plane","p_y: xz plane","p_z: xy plane",
  "S:The xy plane cuts through 2pₓ's lobes, so psi is not zero there.",">","#So","!(A) and (B)",
  "g:Node ⊥ axis","S:Name the axis, then the node is the plane of the other two."]],
 chk:{q:"The nodal plane of a 2p_z orbital is the",o:["xy plane","yz plane","xz plane","no plane"],a:0,why:"The node is perpendicular to the z axis: the xy plane."}},

{id:"603421278",key:"603421944",paper:"2025-04-02_S2",qn:53,unit:"Chemical Thermodynamics",tp:"Work in expansion and compression",
 q:"Arrange the following in order of magnitude of work done by the system/on the system at constant temperature. (a) |w_reversible| for expansion in infinite stages. (b) |w_irreversible| for expansion in single stage. (c) |w_reversible| for compression in infinite stages. (d) |w_irreversible| for compression in single stage. Choose the correct answer from the options given below:",
 terms:[["infinite stages","Reversible: external pressure always equals gas pressure."],["single stage","Irreversible: external pressure fixed at the final value."]],
 o:["d > c = a > b","a > b > c > a","a > c > b > d","c = a > d > b"],a:0,why:"Reversible work is the area under the P–V curve, same size for expansion and compression (a = c). Single-stage expansion against the low final pressure gets less (b smallest). Single-stage compression at the high final pressure needs more (d largest).",
 miss:{1:["a = c: reversible work is","the same size both ways."],2:["Reversible a and c are equal;","d is the largest."],3:["Single-stage compression","needs the most work: d is top."]},
 les:[[
  "S:Picture the P–V graph. Work is the area under the pressure you push against.",
  "#Reversible","P_ext = P_gas at every step","area under the curve","b:a = c",
  "S:Single stage: the external pressure is fixed at the final value.",">","#Single stage","Expansion vs low P_final:","rectangle below curve → b < a","Compression at high P_final:","rectangle above → d > c","!d > c = a > b","?",
  "S:Answer: d greater than c equals a greater than b."],[
  "S:Reversible expansion gives out the most work; reversible compression needs the least.",
  "#Rule","Max work out: reversible","Min work in: reversible","b:irreversible always worse",
  "S:So compression in one step costs the most, expansion in one step gives the least.",">","#So","!d > c = a > b",
  "g:Draw the rectangles","S:A quick sketch settles every question like this."]],
 chk:{q:"Isothermal expansion of an ideal gas gives the most work out when done",o:["reversibly","in one stage against the final pressure","into a vacuum","in two stages"],a:0,why:"Reversible expansion follows the P–V curve, the largest area."}},

{id:"603421279",key:"603421949",paper:"2025-04-02_S2",qn:54,unit:"Chemical Thermodynamics",tp:"Gibbs energy",
 q:"Which of the following graphs correctly represents the variation of thermodynamic properties of Haber's process?",
 terms:[["Haber's process","N₂ + 3H₂ ⇌ 2NH₃: ΔH ≈ −92 kJ, ΔS ≈ −199 J/K."]],
 o:["−ΔG/T on top, then −ΔH/T","−ΔH/T on top, then −ΔG/T","−ΔH on top, ΔS/T at bottom","ΔS on top, −ΔH/T at bottom"],oi:["ch4a","ch4b","ch4c","ch4d"],a:1,why:"ΔH < 0 (≈ −100) and ΔS < 0 (≈ −200). So −ΔH/T is positive and falls with T. −ΔG/T = −ΔH/T + ΔS, which is ΔS lower than −ΔH/T and crosses zero: graph B.",
 miss:{0:["−ΔG/T = −ΔH/T + ΔS, and ΔS < 0,","so −ΔG/T lies below −ΔH/T."],2:["−ΔH is constant, not falling;","and ΔS, not ΔS/T, is ≈ −200."],3:["ΔS and ΔH are negative for","Haber's process, not positive."]},
 les:[[
  "S:Haber's process is exothermic and reduces the number of gas moles.",
  "#Signs","ΔH ≈ −92 kJ: negative","ΔS ≈ −199 J/K: negative","b:both below zero, flat",
  "S:Now divide Gibbs' equation by minus T.",">","#−ΔG/T","ΔG = ΔH − TΔS","−ΔG/T = −ΔH/T + ΔS","ΔS < 0 → below −ΔH/T","!Graph B","?",
  "S:In B, minus delta G over T sits below minus delta H over T and falls through zero."],[
  "S:Why does it cross zero? At high T, the entropy term wins and the reaction stops being spontaneous.",
  "#Crossing","−ΔH/T shrinks as T rises","ΔS stays −200","b:sum turns negative",
  "S:That's why Haber's process needs a moderate temperature.",">","#So","!B",
  "g:−ΔG/T = −ΔH/T + ΔS","S:Dividing by T turns curves into easy sums."]],
 chk:{q:"For a reaction with ΔH < 0 and ΔS < 0, the reaction is spontaneous",o:["only at low temperatures","only at high temperatures","at all temperatures","at no temperature"],a:0,why:"ΔG = ΔH − TΔS is negative only while T is small."}},

{id:"603421280",key:"603421952",paper:"2025-04-02_S2",qn:55,unit:"Equilibrium",tp:"Degree of dissociation",
 q:"Consider the following chemical equilibrium of the gas phase reaction at a constant temperature: A(g) ⇌ B(g) + C(g). If p being the total pressure, Kₚ is the pressure equilibrium constant and α is the degree of dissociation, then which of the following is true at equilibrium?",
 terms:[["degree of dissociation","Fraction of A that splits."],["A(g) ⇌ B(g) + C(g)","1 mole of gas becomes 2: more moles on the right."]],
 o:["When p increases α decreases","When p increases α increases","If p value is extremely high compared to Kₚ, α ≈ 1","If Kₚ value is extremely high compared to p, α becomes much less than unity"],a:0,why:"Kₚ = α²p/(1 − α²), so α = √(Kₚ/(Kₚ + p)). Higher p → smaller α (Le Chatelier: fewer moles on the left).",
 miss:{1:["More pressure favours fewer","moles: α goes down."],2:["p ≫ Kₚ makes α ≈ √(Kₚ/p) → 0,","not 1."],3:["Kₚ ≫ p gives α → 1,","nearly full dissociation."]},
 les:[[
  "S:Set up moles at equilibrium, starting from 1 mole of A.",
  "#Moles","A: 1 − α","B: α, C: α","Total: 1 + α",
  "S:Write Kp with partial pressures.",">","#Kp","Kₚ = α²p / (1 − α²)","α = √(Kₚ/(Kₚ + p))","p ↑ → α ↓","!α decreases","?",
  "S:Answer: when p increases, alpha decreases."],[
  "S:Le Chatelier gives the same result without algebra.",
  "#Le Chatelier","Left: 1 mol gas","Right: 2 mol gas","b:pressure ↑ → shift left",
  "S:And the extremes: p much larger than Kp means almost no dissociation.",">","#Limits","p ≫ Kₚ: α → 0","Kₚ ≫ p: α → 1","!A",
  "g:α = √(Kₚ/(Kₚ+p))","S:One formula checks all four options."]],
 chk:{q:"For PCl₅(g) ⇌ PCl₃(g) + Cl₂(g), adding an inert gas at constant volume",o:["does not change α","increases α","decreases α","doubles α"],a:0,why:"At constant volume the partial pressures are unchanged, so the equilibrium doesn't shift."}},

{id:"603421281",key:"603421956",paper:"2025-04-02_S2",qn:56,unit:"Chemical Kinetics",tp:"Energy profiles",
 q:"Reactant A converts to product D through the given mechanism (with the net evolution of heat): A → B slow, ΔH = +ve; B → C fast, ΔH = −ve; C → D fast, ΔH = −ve. Which of the following represents the above reaction mechanism?",
 terms:[["slow","The slow step has the highest energy barrier."],["net evolution of heat","D ends below A."]],
 o:["Highest first hump, D below A","Highest last hump, D below A","Highest first hump, D above A","Highest last hump, D above A"],oi:["ch6a","ch6b","ch6c","ch6d"],a:0,why:"A → B is slow and endothermic: the first hump is the tallest and B sits above A. Then two downhill steps. Net exothermic: D below A. That's graph A.",
 miss:{1:["The slow step is the first,","so the first hump is tallest."],2:["Heat is given out overall,","so D must end below A."],3:["First step is slow (tallest)","and D must be below A."]},
 les:[[
  "S:Turn each fact into a feature of the graph.",
  "#Read the mechanism","Slow step → tallest hump","A → B slow: first hump","ΔH₁ > 0: B above A",
  "S:The next two steps go downhill, and overall heat comes out.",">","#Finish","B → C, C → D: downhill","Net exothermic: D < A","!Graph A","?",
  "S:Answer: graph A."],[
  "S:The rate-determining step is the one with the largest activation energy.",
  "#Rate-determining step","largest Eₐ","sets the overall rate","b:first step here",
  "S:Check each graph for two things: which hump is tallest, and where D ends.",">","#Checklist","tallest hump first?","D below A?","!Only A fits both",
  "g:Slow = high barrier","S:Fast steps have small humps."]],
 chk:{q:"In a multi-step reaction, the rate-determining step is the one with the",o:["highest activation energy","lowest activation energy","largest ΔH","most products"],a:0,why:"The step with the biggest barrier is slowest and controls the rate."}},

{id:"603421282",key:"603421962",paper:"2025-04-02_S2",qn:57,unit:"Chemical Bonding and Molecular Structure",tp:"Hybridisation and shape",
 q:"Which among the following molecules is (a) involved in sp³d hybridization, (b) has different bond lengths and (c) has lone pair of electrons on the central atom?",
 terms:[["sp³d hybridization","5 electron pairs: trigonal bipyramidal."],["different bond lengths","Axial and equatorial bonds differ."]],
 o:["PF₅","XeF₂","SF₄","XeF₄"],a:2,why:"SF₄: 4 bonds + 1 lone pair = 5 pairs → sp³d. The lone pair sits equatorial, leaving 2 axial and 2 equatorial S–F bonds of different lengths.",
 miss:{0:["PF₅ has no lone pair","on phosphorus."],1:["XeF₂: 3 lone pairs equatorial,","two equal axial bonds."],3:["XeF₄ is sp³d² (6 pairs),","all Xe–F bonds equal."]},
 les:[[
  "S:Count electron pairs on the central atom for each.",
  "#Pairs","PF₅: 5 bp, 0 lp → sp³d","XeF₂: 2 bp, 3 lp → sp³d","SF₄: 4 bp, 1 lp → sp³d","XeF₄: 4 bp, 2 lp → sp³d²",
  "S:Now, which has unequal bonds and a lone pair?",">","#SF₄","see-saw shape","lp equatorial","2 axial + 2 equatorial","r:different lengths","!SF₄","?",
  "S:Answer: S F 4."],[
  "S:In XeF2 both bonds are axial, so they're equal. In PF5 bonds differ but there's no lone pair.",
  "#Eliminate","PF₅: no lp ✗","XeF₂: bonds equal ✗","XeF₄: sp³d² ✗",
  "S:Only one passes all three tests.",">","#So","!SF₄",
  "g:Lone pairs go equatorial","S:In trigonal bipyramids, lone pairs take equatorial seats."]],
 chk:{q:"The shape of ClF₃ (3 bond pairs, 2 lone pairs on Cl) is",o:["T-shaped","trigonal planar","pyramidal","see-saw"],a:0,why:"Two equatorial lone pairs leave a T shape."}},

{id:"603421283",key:"603421967",paper:"2025-04-02_S2",qn:58,unit:"Classification of Elements and Periodicity in Properties",tp:"Electronegativity",
 q:"Electronic configuration of four elements A, B, C and D are given below: (A) 1s²2s²2p³ (B) 1s²2s²2p⁴ (C) 1s²2s²2p⁵ (D) 1s²2s²2p². Which of the following is the correct order of increasing electronegativity (Pauling's scale)?",
 terms:[["Pauling's scale","C 2.5, N 3.0, O 3.5, F 4.0."]],
 o:["A < B < C < D","A < C < B < D","A < D < B < C","D < A < B < C"],a:3,why:"A = N, B = O, C = F, D = C. Across period 2 electronegativity rises: C < N < O < F, i.e. D < A < B < C.",
 miss:{0:["D is carbon, the least","electronegative: D < A < B < C."],1:["F (C) is the most electronegative;","carbon (D) the least."],2:["Carbon (D) is below nitrogen (A):","D < A < B < C."]},
 les:[[
  "S:Identify the elements by counting electrons.",
  "#Elements","2p² → C (D)","2p³ → N (A)","2p⁴ → O (B)","2p⁵ → F (C)",
  "S:Across a period, electronegativity increases.",">","#Order","C < N < O < F","2.5 < 3.0 < 3.5 < 4.0","!D < A < B < C","?",
  "S:Answer: D less than A less than B less than C."],[
  "S:Unlike ionisation energy, electronegativity has no N–O dip.",
  "#Don't mix up","IE: N > O (half-filled)","EN: O > N always","b:no exception here",
  "S:So the order simply follows the atomic number.",">","#So","!D < A < B < C",
  "g:EN rises across, falls down","S:Fluorine is the most electronegative element."]],
 chk:{q:"Which has the highest first ionisation energy?",o:["N","O","C","B"],a:0,why:"N's half-filled 2p³ is extra stable, so N > O."}},

{id:"603421284",key:"603421969",paper:"2025-04-02_S2",qn:59,unit:"p-Block Elements",tp:"Group 16",note:"The first line of this question was damaged in NTA's PDF and was restored.",
 q:"The nature of oxide (TeO₂) and hydride (TeH₂) formed by Te, respectively are:",
 terms:[["TeO₂","Te in +4 can drop to lower states: it's an oxidising agent."],["TeH₂","H₂Te: most acidic hydride of group 16."]],
 o:["Oxidising and basic","Oxidising and acidic","Reducing and acidic","Reducing and basic"],a:1,why:"TeO₂ (Te +4) acts as an oxidising agent. H₂Te is acidic in water (acid strength rises down the group: H₂O < H₂S < H₂Se < H₂Te).",
 miss:{0:["Group 16 hydrides are acidic;","H₂Te is the strongest of them."],2:["TeO₂ is oxidising (unlike SO₂,","which is mainly reducing)."],3:["TeO₂ oxidises, and H₂Te","is acidic, not basic."]},
 les:[[
  "S:Down group 16, the +4 state gets less stable, so the dioxides become oxidising.",
  "#Oxide","SO₂: mainly reducing","SeO₂, TeO₂: oxidising","b:TeO₂ oxidising",
  "S:Hydrides: bond strength falls down the group, so acidity rises.",">","#Hydride","H₂O < H₂S < H₂Se < H₂Te","H–Te bond weakest","r:most acidic","!Oxidising and acidic","?",
  "S:Answer: oxidising and acidic."],[
  "S:Think of the inert pair effect: heavier elements prefer lower oxidation states.",
  "#Inert pair effect","Te prefers lower states","+4 → reduced easily","b:so TeO₂ oxidises",
  "S:And H2Te gives up H+ easily.",">","#So","!Oxidising, acidic",
  "g:Acidity ↑ down the group","S:Also true for group 17 hydrides: HF < HCl < HBr < HI."]],
 chk:{q:"Among group 16 hydrides, which is the strongest reducing agent?",o:["H₂Te","H₂O","H₂S","H₂Se"],a:0,why:"The H–Te bond is weakest, so H₂Te gives up hydrogen most easily."}},

{id:"603421285",key:"603421975",paper:"2025-04-02_S2",qn:60,unit:"Co-ordination Compounds",tp:"Crystal field theory",
 q:"The d-orbital electronic configuration of the complex among [Co(en)₃]³⁺, [CoF₆]³⁻, [Mn(H₂O)₆]²⁺ and [Zn(H₂O)₆]²⁺ that has the highest CFSE is:",
 terms:[["CFSE","Crystal field stabilisation energy: −0.4Δₒ per t₂g electron, +0.6Δₒ per e_g electron."],["[Co(en)₃]³⁺","Co³⁺ d⁶ with strong-field en: low spin."]],
 o:["t₂g⁶e_g⁴","t₂g³e_g²","t₂g⁴e_g²","t₂g⁶e_g⁰"],a:3,why:"[Co(en)₃]³⁺: d⁶ low spin t₂g⁶e_g⁰, CFSE = −2.4Δₒ, the largest. [CoF₆]³⁻ is high spin t₂g⁴e_g² (−0.4Δₒ); Mn²⁺ d⁵ high spin (0); Zn²⁺ d¹⁰ (0).",
 miss:{0:["t₂g⁶e_g⁴ is Zn²⁺ d¹⁰:","CFSE = 0."],1:["t₂g³e_g² is high-spin Mn²⁺ d⁵:","CFSE = 0."],2:["t₂g⁴e_g² is [CoF₆]³⁻:","only −0.4Δₒ."]},
 les:[[
  "S:Find each metal's d count and whether the ligand is strong or weak.",
  "#Configurations","Co³⁺ d⁶ + en (strong): t₂g⁶","Co³⁺ d⁶ + F⁻ (weak): t₂g⁴e_g²","Mn²⁺ d⁵ + H₂O: t₂g³e_g²","Zn²⁺ d¹⁰: t₂g⁶e_g⁴",
  "S:Now CFSE: minus 0.4 per t2g electron, plus 0.6 per eg electron.",">","#CFSE (Δₒ)","t₂g⁶: −2.4","t₂g⁴e_g²: −0.4","t₂g³e_g²: 0","d¹⁰: 0","!t₂g⁶e_g⁰","?",
  "S:Answer: t 2 g 6, e g 0."],[
  "S:Pairing all electrons in the lower set gives the biggest gain.",
  "#Why en wins","en: strong, chelating","Δₒ > pairing energy","b:low spin",
  "S:d5 high spin and d10 always have zero CFSE.",">","#Shortcut","Half-filled or full: 0","!t₂g⁶e_g⁰",
  "g:CFSE = (−0.4x + 0.6y)Δₒ","S:x is t2g electrons, y is eg electrons."]],
 chk:{q:"The CFSE of a low-spin octahedral d⁶ complex (ignoring pairing energy) is",o:["−2.4Δₒ","−0.4Δₒ","0","−1.2Δₒ"],a:0,why:"t₂g⁶: 6 × (−0.4) = −2.4Δₒ."}},

{id:"603421286",key:"603421978",paper:"2025-04-02_S2",qn:61,unit:"Co-ordination Compounds",tp:"Valence bond theory",
 q:"The type of hybridization and the magnetic property of [MnCl₆]³⁻ are,",
 terms:[["[MnCl₆]³⁻","Mn³⁺, d⁴; Cl⁻ is a weak-field ligand."]],
 o:["sp³d², paramagnetic with two unpaired electrons.","d²sp³, paramagnetic with two unpaired electrons.","sp³d², paramagnetic with four unpaired electrons.","d²sp³, paramagnetic with four unpaired electrons."],a:2,why:"Mn³⁺ is d⁴. Cl⁻ is weak field, so no pairing: 4 unpaired electrons. Inner d orbitals are occupied, so outer 4d orbitals are used: sp³d².",
 miss:{0:["Weak-field Cl⁻ doesn't force","pairing: 4 unpaired, not 2."],1:["d²sp³ needs pairing by a","strong ligand; Cl⁻ is weak."],3:["With 4 unpaired in 3d, no 3d","is free: it's sp³d²."]},
 les:[[
  "S:Oxidation state first: x minus 6 equals minus 3.",
  "#Metal","Mn: x − 6 = −3 → +3","Mn³⁺: 3d⁴",
  "S:Chloride is a weak-field ligand, so the electrons stay unpaired.",">","#Bonding","3d: ↑ ↑ ↑ ↑ _ (4 unpaired)","no two 3d free","use 4s 4p 4d: sp³d²","!sp³d², 4 unpaired","?",
  "S:Answer: sp3d2, paramagnetic with four unpaired electrons."],[
  "S:Inner orbital d2sp3 needs two empty 3d orbitals. With d4 that only happens if a strong ligand pairs them.",
  "#Strong vs weak","CN⁻: pairs → d²sp³, 2 unpaired","Cl⁻: no pairing → sp³d²","b:4 unpaired",
  "S:Magnetic moment: root of 4 times 6, about 4.9 BM.",">","#So","μ = √24 ≈ 4.9 BM","!sp³d²",
  "g:Weak field → outer orbital","S:Halides and water usually give outer orbital complexes."]],
 chk:{q:"The number of unpaired electrons in [Mn(CN)₆]³⁻ is",o:["2","4","0","3"],a:0,why:"Strong-field CN⁻ pairs Mn³⁺ d⁴ into t₂g⁴: 2 unpaired."}},

{id:"603421287",key:"603421982",paper:"2025-04-02_S2",qn:62,unit:"Principles Related to Practical Chemistry",tp:"Salt analysis",
 q:"Formation of Na₄[Fe(CN)₅NOS], a purple coloured complex formed by addition of sodium nitroprusside in sodium carbonate extract of salt indicates the presence of:",
 terms:[["sodium nitroprusside","Na₂[Fe(CN)₅NO]: reacts with S²⁻ to give a purple colour."]],
 o:["Sulphate ion","Sodium ion","Sulphide ion","Sulphite ion"],a:2,why:"S²⁻ + [Fe(CN)₅NO]²⁻ → [Fe(CN)₅NOS]⁴⁻ (purple). It's the test for sulphide.",
 miss:{0:["Sulphate is tested with BaCl₂","(white BaSO₄), not nitroprusside."],1:["Sodium is already in the reagent;","the S in NOS comes from S²⁻."],3:["Sulphite doesn't give the purple","complex; sulphide does."]},
 les:[[
  "S:Look at the product: an extra S joins the nitrosyl group.",
  "#Reaction","[Fe(CN)₅NO]²⁻ + S²⁻","→ [Fe(CN)₅NOS]⁴⁻","b:purple/violet",
  "S:The charge goes from 2− to 4−: it gained S²⁻.",">","#So","Adds S with 2− charge","sulphide ion","!S²⁻","?",
  "S:Answer: sulphide ion."],[
  "S:The same test detects sulphur in organic compounds after Lassaigne's sodium fusion.",
  "#Lassaigne","Na + S → Na₂S","+ nitroprusside → violet","b:sulphur present",
  "S:So the purple colour always means sulphide is present.",">","#So","!Sulphide",
  "g:Charge check: 2− → 4−","S:Counting charges tells you which ion added."]],
 chk:{q:"In Lassaigne's test, a violet colour with sodium nitroprusside shows the presence of",o:["sulphur","nitrogen","chlorine","phosphorus"],a:0,why:"Sodium fusion turns S into Na₂S, which gives the violet nitroprusside complex."}},

{id:"603421288",key:"603421985",paper:"2025-04-02_S2",qn:63,unit:"Purification and Characterisation of Organic Compounds",tp:"Purification methods",
 q:"Match List - I with List - II. List-I (Purification technique): (A) Distillation (simple) (B) Fractional distillation (C) Distillation under reduced pressure (D) Steam distillation. List-II (Mixture of organic compounds): (I) Diesel + Petrol (II) Aniline + Water (III) Chloroform + Aniline (IV) Glycerol + Spent-lye. Choose the correct answer from the options given below:",
 terms:[["Fractional distillation","For liquids with close boiling points."],["Steam distillation","For steam-volatile liquids immiscible with water."]],
 o:["(A)-(II), (B)-(III), (C)-(IV), (D)-(I)","(A)-(III), (B)-(I), (C)-(IV), (D)-(II)","(A)-(III), (B)-(IV), (C)-(II), (D)-(I)","(A)-(II), (B)-(IV), (C)-(I), (D)-(III)"],a:1,why:"Simple: chloroform (61 °C) + aniline (184 °C), far apart. Fractional: petrol + diesel, close. Reduced pressure: glycerol decomposes near its bp. Steam: aniline + water.",
 miss:{0:["Aniline + water is steam","distillation, not simple."],2:["Glycerol + spent-lye needs","reduced pressure (C), not (B)."],3:["Diesel + petrol have close bp:","fractional distillation (B)."]},
 les:[[
  "S:Match each method to what it's good for.",
  "#Methods","Simple: bp far apart","Fractional: bp close","Reduced P: decomposes at bp","Steam: volatile, immiscible",
  "S:Now the mixtures.",">","#Match","CHCl₃ + aniline → A","Petrol + diesel → B","Glycerol + spent-lye → C","Aniline + water → D","!A-III, B-I, C-IV, D-II","?",
  "S:Answer: option B."],[
  "S:Glycerol is recovered from soap-making waste, spent lye. It would decompose if boiled at normal pressure.",
  "#Reduced pressure","lower P → lower bp","no decomposition","b:glycerol",
  "S:Aniline is steam volatile and doesn't mix with water, so steam carries it over.",">","#So","!Option B",
  "g:Match the problem to the fix","S:Each method solves one specific difficulty."]],
 chk:{q:"Which method is used to separate a mixture of crude oil fractions?",o:["Fractional distillation","Steam distillation","Sublimation","Crystallisation"],a:0,why:"Crude oil fractions have close boiling points."}},

{id:"603421289",key:"603421989",paper:"2025-04-02_S2",qn:64,unit:"Purification and Characterisation of Organic Compounds",tp:"Estimation of nitrogen",
 q:"In Dumas' method for estimation of nitrogen, 0.5 gram of an organic compound gave 60 mL of nitrogen collected at 300 K temperature and 715 mm Hg pressure. The percentage composition of nitrogen in the compound (Aqueous tension at 300 K = 15 mm Hg) is ______%.",
 terms:[["Aqueous tension","Water vapour pressure: subtract it to get dry N₂ pressure."]],
 o:["18.67","12.57","1.257","20.87"],a:1,why:"Dry P = 715 − 15 = 700 mm. V at STP = 60 × (700/760) × (273/300) = 50.3 mL. Mass N₂ = 28 × 50.3/22400 = 0.0629 g. % = 0.0629/0.5 × 100 = 12.57%.",
 miss:{0:["Subtract aqueous tension and","convert to STP: 12.57%."],2:["Decimal slip: 0.0629/0.5 × 100","= 12.57%."],3:["Use dry pressure 700 mm and","STP volume 50.3 mL: 12.57%."]},
 les:[[
  "S:First the dry gas pressure, then convert the volume to STP.",
  "#Dry N₂ at STP","P = 715 − 15 = 700 mm","V = 60 × 700/760 × 273/300","≈ 50.3 mL",
  "S:22,400 mL of N2 at STP weighs 28 g.",">","#Percentage","m = 28 × 50.3/22400","≈ 0.0629 g","% = 0.0629/0.5 × 100","!12.57%","?",
  "S:Answer: 12.57 percent."],[
  "S:Shortcut formula for Dumas' method.",
  "#Formula","%N = (28 × V_STP × 100)","/ (22400 × w)","= 28 × 50.3 × 100 / (22400 × 0.5)",
  "S:Same answer.",">","#So","!12.57%",
  "g:Always subtract aqueous tension","S:Gas collected over water is wet."]],
 chk:{q:"Nitrogen collected over water at 750 mm total pressure has aqueous tension 20 mm. The pressure of dry nitrogen is",o:["730 mm","770 mm","750 mm","20 mm"],a:0,why:"Dry P = 750 − 20 = 730 mm."}},

{id:"603421290",key:"603421994",paper:"2025-04-02_S2",qn:65,unit:"Some Basic Principles of Organic Chemistry",tp:"Hybridisation of carbon",
 q:"In 3,3-dimethylhex-1-en-4-yne, there are ______sp³, ______sp² and ______sp hybridised carbon atoms respectively.",
 terms:[["3,3-dimethylhex-1-en-4-yne","CH₂=CH–C(CH₃)₂–C≡C–CH₃"]],
 o:["2, 2, 4","2, 4, 2","4, 2, 2","3, 3, 2"],a:2,why:"CH₂=CH–C(CH₃)₂–C≡C–CH₃. sp²: C1, C2. sp: C4, C5. sp³: C3, two CH₃ on C3, and C6 = 4.",
 miss:{0:["Only 2 carbons are in C≡C (sp);","4 are sp³."],1:["Only the C=C carbons are sp²: 2.","sp³ count is 4."],3:["Count sp³: C3 + 2 methyls + C6","= 4."]},
 les:[[
  "S:Draw the structure from the name.",
  "#Structure","CH₂=CH–C(CH₃)₂–C≡C–CH₃","C1=C2, C4≡C5",
  "S:Single bonds only means sp3; a double bond sp2; a triple bond sp.",">","#Count","sp²: C1, C2 → 2","sp: C4, C5 → 2","sp³: C3, 2 × CH₃, C6 → 4","!4, 2, 2","?",
  "S:Answer: 4, 2, 2."],[
  "S:Check: total carbons 8, six in the chain plus two methyls.",
  "#Check","4 + 2 + 2 = 8 ✓","b:hex (6) + dimethyl (2)",
  "S:Don't forget the methyl groups.",">","#So","!4, 2, 2",
  "g:Bond type → hybridisation","S:4 single bonds sp3, one double sp2, one triple sp."]],
 chk:{q:"How many sp-hybridised carbons are in CH≡C–CH=CH₂?",o:["2","1","3","4"],a:0,why:"Only the two triple-bonded carbons are sp."}},

{id:"603421291",key:"603421996",paper:"2025-04-02_S2",qn:66,unit:"Hydrocarbons",tp:"Alkanes",
 q:"Given below are two statements: Statement (I): Neopentane forms only one monosubstituted derivative. Statement (II): Melting point of neopentane is higher than n-pentane. In the light of the above statements, choose the most appropriate answer from the options given below:",
 terms:[["Neopentane","C(CH₃)₄: all 12 H are equivalent."],["Melting point","Depends on how well molecules pack in the crystal."]],
 o:["Both Statement I and Statement II are correct","Both Statement I and Statement II are incorrect","Statement I is correct but Statement II is incorrect","Statement I is incorrect but Statement II is correct"],a:0,why:"I: all H of C(CH₃)₄ are equivalent → one monochloro product. II: the compact, symmetric molecule packs well: mp −16.6 °C vs −130 °C for n-pentane.",
 miss:{1:["Both are true: 12 equivalent H,","and symmetric packing raises mp."],2:["II is true: neopentane melts at","−16.6 °C, n-pentane at −130 °C."],3:["I is true: every H in","C(CH₃)₄ is equivalent."]},
 les:[[
  "S:Statement one: look at neopentane's hydrogens.",
  "#I: substitution","C(CH₃)₄","all 12 H equivalent","one product: true",
  "S:Statement two: symmetric molecules pack tightly in a crystal.",">","#II: melting point","neopentane: −16.6 °C","n-pentane: −130 °C","b:true","!Both correct","?",
  "S:Answer: both statements are correct."],[
  "S:Careful: boiling point goes the other way.",
  "#Boiling point","n-pentane: 36 °C","neopentane: 9.5 °C","b:branching lowers bp",
  "S:Less surface contact lowers boiling point, but better packing raises melting point.",">","#So","!Both correct",
  "g:bp: surface area; mp: packing","S:Remember the two different reasons."]],
 chk:{q:"Among the isomers of pentane, the lowest boiling point is for",o:["neopentane","n-pentane","isopentane","all equal"],a:0,why:"Neopentane is the most branched, with least surface contact."}},

{id:"603421292",key:"6034211001",paper:"2025-04-02_S2",qn:67,unit:"Organic Compounds Containing Halogens",tp:"Named reactions",
 q:"Match List - I with List - II. List-I (Reaction): (A) 2 C₆H₅–X + 2Na → (Dry Ether) C₆H₅–C₆H₅ + 2NaX (B) ArN₂⁺X⁻ → (Cu/HCl) ArCl + N₂↑ + CuX (C) C₂H₅Br + NaI → (Dry Acetone) C₂H₅I + NaBr (D) CH₃C(OH)(CH₃)CH₃ → (HCl/ZnCl₂) CH₃C(Cl)(CH₃)CH₃. List-II (Name of reaction): (I) Lucas reaction (II) Finkelstein reaction (III) Fittig reaction (IV) Gatterman reaction. Choose the correct answer from the options given below:",
 terms:[["Cu/HCl","Copper powder with HCl on a diazonium salt: Gattermann."],["HCl/ZnCl₂","Lucas reagent."]],
 o:["(A)-(IV), (B)-(III), (C)-(I), (D)-(II)","(A)-(III), (B)-(IV), (C)-(II), (D)-(I)","(A)-(III), (B)-(II), (C)-(IV), (D)-(I)","(A)-(IV), (B)-(I), (C)-(II), (D)-(III)"],a:1,why:"A: two aryl halides + Na → biphenyl: Fittig. B: diazonium + Cu/HCl: Gattermann. C: halide exchange in acetone: Finkelstein. D: alcohol + HCl/ZnCl₂: Lucas.",
 miss:{0:["Aryl + aryl with Na is Fittig (A);","Cu/HCl is Gattermann (B)."],2:["NaI in acetone swaps halogens:","Finkelstein (C-II)."],3:["Lucas reagent is HCl/ZnCl₂ (D-I);","Fittig is A."]},
 les:[[
  "S:Identify each by its reagent.",
  "#Reagents","Na, dry ether, 2 Ar–X → Fittig","Cu + HCl on ArN₂⁺ → Gattermann",
  "S:And the other two.",">","#More","NaI, acetone → Finkelstein","HCl/ZnCl₂ → Lucas","!A-III, B-IV, C-II, D-I","?",
  "S:Answer: option B."],[
  "S:Sandmeyer uses copper(I) chloride; Gattermann uses copper powder with HCl.",
  "#Don't confuse","Sandmeyer: CuCl/HCl","Gattermann: Cu/HCl","Wurtz: alkyl + alkyl","Fittig: aryl + aryl",
  "S:Finkelstein works because NaBr doesn't dissolve in acetone and drops out.",">","#So","!Option B",
  "g:Reagent = name","S:Learn named reactions by their reagents."]],
 chk:{q:"CH₃Br + 2Na + BrCH₃ in dry ether gives ethane. This is the",o:["Wurtz reaction","Fittig reaction","Finkelstein reaction","Swarts reaction"],a:0,why:"Two alkyl halides joined by sodium: Wurtz."}},

{id:"603421293",key:"6034211006",paper:"2025-04-02_S2",qn:68,unit:"Organic Compounds Containing Oxygen",tp:"Preparation of carboxylic acids",note:"The first line of this question was partly damaged in NTA's PDF and was restored.",
 q:"Consider the following reactions. From these reactions which reaction will give carboxylic acid as a major product? (A) R–C≡N → (i) H⁺/H₂O, mild condition (B) R–MgX → (i) CO₂ (ii) H₃O⁺ (C) R–C≡N → (i) SnCl₂/HCl (ii) H₃O⁺ (D) R·CH₂·OH → PCC (E) C₆H₅COCl → (i) H₂/Pd-BaSO₄ (ii) Br₂ water. Choose the correct answer from the options given below:",
 terms:[["mild condition","Partial hydrolysis of a nitrile stops at the amide."],["SnCl₂/HCl","Stephen reduction: nitrile to aldehyde."],["PCC","Mild oxidant: primary alcohol to aldehyde only."]],
 o:["A, B and E only","B, C and E only","B and E only","A and D only"],a:2,why:"A: amide. B: Grignard + CO₂ → RCOOH ✓. C: Stephen → aldehyde. D: PCC → aldehyde. E: Rosenmund gives benzaldehyde, then Br₂ water oxidises it to benzoic acid ✓.",
 miss:{0:["Mild hydrolysis of a nitrile","stops at the amide (A ✗)."],1:["Stephen reduction (C) gives an","aldehyde, not an acid."],3:["PCC stops at the aldehyde;","mild hydrolysis gives amide."]},
 les:[[
  "S:Go through each reaction's product.",
  "#Products","A: RCN, mild → RCONH₂","B: RMgX + CO₂ → RCOOH ✓","C: Stephen → RCHO",
  "S:Two more.",">","#Products","D: PCC → RCHO","E: Rosenmund → C₆H₅CHO","then Br₂ water → C₆H₅COOH ✓","!B and E only","?",
  "S:Answer: B and E only."],[
  "S:The pattern: mild reagents stop at the aldehyde.",
  "#Stop at aldehyde","PCC","SnCl₂/HCl (Stephen)","H₂/Pd-BaSO₄ (Rosenmund)",
  "S:Bromine water is an oxidant that finishes the job in E.",">","#So","!B and E",
  "g:Grignard + CO₂ → acid","S:Adds one carbon to the chain."]],
 chk:{q:"CH₃MgBr reacts with dry ice (CO₂), then dilute acid. The product is",o:["CH₃COOH","HCOOH","CH₃CHO","CH₃OH"],a:0,why:"Grignard + CO₂ gives a carboxylic acid with one more carbon."}},

{id:"603421294",key:"6034211009",paper:"2025-04-02_S2",qn:69,unit:"Organic Compounds Containing Nitrogen",tp:"Diazo coupling",
 q:"When a concentrated solution of sulphanilic acid and 1-naphthylamine is treated with nitrous acid (273 K) and acidified with acetic acid, the mass (g) of 0.1 mole of product formed is: (Given molar mass in g mol⁻¹ H: 1, C: 12, N: 14, O: 16, S: 32)",
 terms:[["sulphanilic acid","4-aminobenzenesulfonic acid: diazotised by HNO₂ at 273 K."],["1-naphthylamine","Couples with the diazonium ion at its 4-position."]],
 o:["330","33","66","343"],a:1,why:"The azo dye is HO₃S–C₆H₄–N=N–C₁₀H₆–NH₂ = C₁₆H₁₃N₃O₃S, M = 327 g/mol. 0.1 mol ≈ 32.7 ≈ 33 g.",
 miss:{0:["That's about 1 mole.","0.1 mol × 327 ≈ 33 g."],2:["One dye molecule per pair:","M = 327, so 0.1 mol ≈ 33 g."],3:["M is 327 (C₁₆H₁₃N₃O₃S);","0.1 mol ≈ 33 g."]},
 les:[[
  "S:Sulphanilic acid is diazotised, then couples with naphthylamine: an azo dye.",
  "#Product","HO₃S–C₆H₄–N=N–C₁₀H₆–NH₂","C₁₆H₁₃N₃O₃S",
  "S:Add up the molar mass.",">","#Mass","C 192 + H 13 + N 42","+ O 48 + S 32 = 327","0.1 mol → 32.7 g","!≈ 33 g","?",
  "S:Answer: 33."],[
  "S:This is the test for nitrite ions: the red azo dye.",
  "#Griess test","nitrite + sulphanilic acid","+ naphthylamine","b:red azo dye",
  "S:Diazonium ions need cold, 273 K, or they decompose.",">","#So","!33 g",
  "g:0.1 mole trap","S:Always read how many moles they ask about."]],
 chk:{q:"Benzenediazonium chloride couples with phenol in alkaline solution to give",o:["an orange azo dye (p-hydroxyazobenzene)","benzene","chlorobenzene","aniline"],a:0,why:"Coupling at the para position gives p-hydroxyazobenzene, an orange dye."}},

{id:"603421295",key:"6034211014",paper:"2025-04-02_S2",qn:70,unit:"Biomolecules",tp:"Peptides",
 q:"A tetrapeptide, \"x\" on complete hydrolysis produced glycine (Gly), alanine (Ala), valine (Val), leucine (Leu) in equimolar proportion each. The number of tetrapeptides (sequences) possible involving each of these amino acids is:",
 terms:[["equimolar proportion","Each amino acid appears once."],["sequences","Order matters: Gly-Ala differs from Ala-Gly."]],
 o:["8","16","24","32"],a:2,why:"Four different amino acids, each used once, in a chain where order matters: 4! = 24.",
 miss:{0:["Arrangements of 4 different","units: 4! = 24."],1:["16 = 4² counts repeats.","Each is used once: 4! = 24."],3:["No repeats allowed:","4 × 3 × 2 × 1 = 24."]},
 les:[[
  "S:A peptide has a direction, N-end to C-end, so order matters.",
  "#Count","4 different amino acids","each used once",
  "S:Four choices for the first position, three for the next, and so on.",">","#Sequences","4 × 3 × 2 × 1","= 4!","!24","?",
  "S:Answer: 24."],[
  "S:Check with a smaller case: Gly and Ala make 2 dipeptides, Gly-Ala and Ala-Gly.",
  "#Check","2 units → 2! = 2","3 units → 3! = 6","4 units → 4! = 24",
  "S:Same counting as arranging letters.",">","#So","!24",
  "g:Sequence ⇒ permutation","S:Direction makes Gly-Ala and Ala-Gly different."]],
 chk:{q:"How many different tripeptides can be made using glycine, alanine and valine, each exactly once?",o:["6","3","9","27"],a:0,why:"3! = 6."}},

{id:"603421296",key:"43",paper:"2025-04-02_S2",qn:71,unit:"Chemical Kinetics",tp:"First-order reactions",fig:"ch8",
 q:"For the reaction A → B the following graph was obtained. The time required (in seconds) for the concentration of A to reduce to 2.5 g L⁻¹ (if the initial concentration of A was 50 g L⁻¹) is ______. (Nearest integer) Given: log 2 = 0.3010",
 terms:[["the following graph","Read the half-life: 40 → 20 from 5 s to 15 s."],["log 2 = 0.3010","Used for t = t½ × log(50/2.5)/log 2."]],
 o:null,a:43,why:"From the graph: 40 → 20 (5 to 15 s) and 20 → 10 (15 to 25 s): t½ = 10 s, constant, so first order. t = t½ × log(20)/log 2 = 10 × 1.3010/0.3010 ≈ 43 s.",
 miss:{n:["t½ = 10 s (40→20, 20→10).","t = 10 × log 20 / log 2 ≈ 43 s."]},
 les:[[
  "S:Read two halvings from the dashed lines.",
  "#Half-life","F:ch8","40 → 20: 5 s → 15 s","20 → 10: 15 s → 25 s","b:t½ = 10 s, constant",
  "S:Constant half-life means first order.",">","#Time to 2.5","50 → 2.5: factor 20","t = t½ × log 20 / log 2","= 10 × 1.3010/0.3010","!≈ 43 s","?",
  "S:Answer: 43."],[
  "S:Or use the first-order formula with k.",
  "#Formula","k = 0.693/10 = 0.0693 s⁻¹","t = (2.303/k) log(50/2.5)","= 33.2 × 1.301 ≈ 43 s",
  "S:Same answer. 20 is between 2 to the 4 and 2 to the 5, so 4.3 half-lives makes sense.",">","#Check","16 < 20 < 32","4 < 4.32 < 5 half-lives","!43 s",
  "g:Halving ratio → first order","S:Equal halving times are the signature of first order."]],
 chk:{q:"A first-order reaction has half-life 10 s. The time for the concentration to fall to 1/8 of its initial value, in seconds, is",o:null,a:30,why:"1/8 = (1/2)³, so 3 half-lives = 30 s."}},

{id:"603421297",key:"23",paper:"2025-04-02_S2",qn:72,unit:"Redox Reactions and Electrochemistry",tp:"Molar conductivity",
 q:"0.2% (w/v) solution of NaOH is measured to have resistivity 870.0 mΩ m. The molar conductivity of the solution will be ______ × 10² mS dm² mol⁻¹. (Nearest integer)",
 terms:[["0.2% (w/v)","0.2 g per 100 mL = 2 g/L = 0.05 mol/L."],["resistivity","κ = 1/ρ."]],
 o:null,a:23,why:"c = 2/40 = 0.05 M = 50 mol/m³. κ = 1/0.870 = 1.149 S/m. Λ = κ/c = 0.02299 S m²/mol = 2299 mS dm²/mol ≈ 23 × 10².",
 miss:{n:["Λ = κ/c = 1.149/50 S m²/mol","= 2299 mS dm²/mol → 23."]},
 les:[[
  "S:Concentration first, in SI units.",
  "#Concentration","0.2 g/100 mL = 2 g/L","÷ 40 → 0.05 mol/L","= 50 mol/m³",
  "S:Conductivity is one over resistivity.",">","#Molar conductivity","κ = 1/0.870 = 1.149 S/m","Λ = κ/c = 0.0230 S m²/mol","1 S m² = 10⁵ mS dm²","!≈ 23 × 10²","?",
  "S:Answer: 23."],[
  "S:The hard part is units. Convert carefully.",
  "#Units","S → mS: × 10³","m² → dm²: × 10²","b:together × 10⁵",
  "S:0.0230 times 10 to the 5 is 2300.",">","#So","!23",
  "g:Λ = κ/c","S:Keep c in mol per cubic metre with κ in S per metre."]],
 chk:{q:"A 0.1 M solution has conductivity κ = 1.0 S m⁻¹. Its molar conductivity in S m² mol⁻¹ is",o:["0.01","10","0.1","100"],a:0,why:"c = 100 mol/m³; Λ = 1.0/100 = 0.01 S m² mol⁻¹."}},

{id:"603421298",key:"25",paper:"2025-04-02_S2",qn:73,unit:"Solutions",tp:"Elevation of boiling point",
 q:"When 1 g each of compounds AB and AB₂ are dissolved in 15 g of water separately, they increased the boiling point of water by 2.7 K and 1.5 K respectively. The atomic mass of A (in amu) is ______ × 10⁻¹ (Nearest integer) (Given: Molal boiling point elevation constant is 0.5 K kg mol⁻¹)",
 terms:[["Molal boiling point elevation constant","ΔT_b = K_b × m."]],
 o:null,a:25,why:"M = K_b × w × 1000/(ΔT × W). AB: 0.5 × 1000/(2.7 × 15) = 12.35. AB₂: 0.5 × 1000/(1.5 × 15) = 22.22. So B = 9.87 and A = 2.47 ≈ 25 × 10⁻¹.",
 miss:{n:["M(AB) = 12.35, M(AB₂) = 22.22.","B = 9.87, A = 2.47 → 25."]},
 les:[[
  "S:Find each compound's molar mass from the boiling point rise.",
  "#Molar masses","M = K_b·w·1000/(ΔT·W)","AB: 500/(2.7 × 15) = 12.35","AB₂: 500/(1.5 × 15) = 22.22",
  "S:Now two equations in A and B.",">","#Solve","A + B = 12.35","A + 2B = 22.22","B = 9.87, A = 2.47","!25 × 10⁻¹","?",
  "S:Answer: 25."],[
  "S:The bigger boiling point rise means more moles, so a lighter molecule.",
  "#Sense check","AB: 2.7 K → lighter","AB₂: 1.5 K → heavier","b:AB₂ has the extra B",
  "S:The numbers are made up, so don't expect a real element.",">","#So","!25",
  "g:ΔT_b = K_b × m","S:Molality is moles per kilogram of solvent."]],
 chk:{q:"1 g of a solute in 20 g of water raises the boiling point by 0.5 K (K_b = 0.5 K kg mol⁻¹). Its molar mass in g/mol is",o:null,a:50,why:"M = 0.5 × 1 × 1000/(0.5 × 20) = 50."}},

{id:"603421299",key:"0",paper:"2025-04-02_S2",qn:74,unit:"d- and f-Block Elements",tp:"Magnetic moment",
 q:"The spin-only magnetic moment value of Mⁿ⁺ ion formed among Ni, Zn, Mn and Cu that has the least enthalpy of atomisation is ______. (in nearest integer) Here n is equal to the number of diamagnetic complexes among K₂[NiCl₄], [Zn(H₂O)₆]Cl₂, K₃[Mn(CN)₆] and [Cu(PPh₃)₃I]",
 terms:[["least enthalpy of atomisation","Zn: its d¹⁰ electrons take no part in metallic bonding."],["diamagnetic","No unpaired electrons."]],
 o:null,a:0,why:"Zn has the least enthalpy of atomisation. Diamagnetic: [Zn(H₂O)₆]²⁺ (d¹⁰) and [Cu(PPh₃)₃I] (Cu⁺ d¹⁰) → n = 2. Zn²⁺ is d¹⁰: spin-only moment 0.",
 miss:{n:["M = Zn, n = 2 (the two d¹⁰ complexes).","Zn²⁺ is d¹⁰: μ = 0."]},
 les:[[
  "S:Which metal has the weakest metallic bonding? Zinc: its d shell is full.",
  "#Metal","Zn: 3d¹⁰ 4s²","no unpaired d for bonding","b:least ΔH_atom",
  "S:Now count the diamagnetic complexes.",">","#n","[NiCl₄]²⁻: Ni²⁺ d⁸, 2 unp","[Zn(H₂O)₆]²⁺: d¹⁰ ✓","[Mn(CN)₆]³⁻: d⁴ LS, 2 unp","[Cu(PPh₃)₃I]: Cu⁺ d¹⁰ ✓","!n = 2 → Zn²⁺ → μ = 0","?",
  "S:Answer: 0."],[
  "S:Zn two plus has ten d electrons, all paired.",
  "#Spin-only","μ = √(n(n + 2))","n_unpaired = 0","μ = 0",
  "S:The clue chain was long, but every d10 ion has zero moment.",">","#So","!0",
  "g:d¹⁰ → diamagnetic","S:Zn²⁺, Cu⁺, Cd²⁺, Ag⁺ are all colourless and diamagnetic."]],
 chk:{q:"The spin-only magnetic moment of Mn²⁺ (d⁵, high spin) is about",o:["5.92 BM","4.90 BM","3.87 BM","0 BM"],a:0,why:"5 unpaired: √35 ≈ 5.92 BM."}},

{id:"603421300",key:"184",paper:"2025-04-02_S2",qn:75,unit:"Hydrocarbons",tp:"Elimination and addition",fig:"ch10",
 q:"2-Bromopentane → (alcoholic KOH) P (major product) → (Br₂) Q. Consider the above sequence of reactions. 151 g of 2-bromopentane is made to react. Yield of major product P is 80% whereas Q is 100%. Mass of product Q obtained is ______g. (Given molar mass in g mol⁻¹ H: 1, C: 12, O: 16, Br: 80)",
 terms:[["alcoholic KOH","Elimination (Saytzeff): more substituted alkene."],["Yield of major product P is 80%","0.8 mol of alkene."]],
 o:null,a:184,why:"151 g = 1 mol C₅H₁₁Br. Saytzeff gives pent-2-ene, 0.8 mol. Br₂ adds: 2,3-dibromopentane C₅H₁₀Br₂, M = 230. 0.8 × 230 = 184 g.",
 miss:{n:["1 mol → 0.8 mol pent-2-ene","→ 0.8 × 230 = 184 g C₅H₁₀Br₂."]},
 les:[[
  "S:Moles of starting material first.",
  "#Step 1","F:ch10","C₅H₁₁Br: 60 + 11 + 80 = 151","151 g = 1 mol","Saytzeff: pent-2-ene, 80%","→ 0.8 mol P",
  "S:Bromine adds across the double bond, 100 percent.",">","#Step 2","P + Br₂ → C₅H₁₀Br₂","M = 60 + 10 + 160 = 230","0.8 × 230","!184 g","?",
  "S:Answer: 184."],[
  "S:Whichever alkene forms, the dibromide has the same molar mass.",
  "#Shortcut","Saytzeff or Hofmann:","both C₅H₁₀ → C₅H₁₀Br₂","b:mass unchanged",
  "S:So only the yield matters.",">","#So","!184 g",
  "g:Yield × moles × M","S:Multiply along the chain."]],
 chk:{q:"Dehydrobromination of 2-bromobutane with alcoholic KOH gives mainly",o:["but-2-ene","but-1-ene","butane","butan-2-ol"],a:0,why:"Saytzeff's rule: the more substituted alkene is major."}}
];
