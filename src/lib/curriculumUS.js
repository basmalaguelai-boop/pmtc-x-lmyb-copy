// American school system curriculum — mirrors src/lib/curriculum.js exports.
// All content is in English. Styles (SUBJECT_ICONS / SUBJECT_COLORS / SUBJECT_SOLID)
// reuse the same conventions as curriculum.js: one gradient + one emoji per subject,
// no PMTC custom icons for the new American subjects.

const both = (levels, list) => Object.fromEntries(levels.map(l => [l, list]));
const G1112 = ["Grade 11", "Grade 12"];

export const LEVELS = ["Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];

export const SUBJECTS = {
  "Grade 6": ["Math", "English", "Science", "Social Studies", "Spanish", "French", "Computer Science"],
  "Grade 7": ["Math", "English", "Science", "Social Studies", "Spanish", "French", "Computer Science"],
  "Grade 8": ["Math", "English", "Science", "Social Studies", "Spanish", "French", "Computer Science"],
  "Grade 9": ["Math", "English", "Science", "Social Studies", "AP Human Geography", "Spanish", "French", "Computer Science"],
  "Grade 10": ["Math", "English", "Science", "Social Studies", "AP World History", "AP Human Geography", "AP Psychology", "Spanish", "French", "Computer Science"],
  "Grade 11": ["Math", "English", "Science", "Social Studies", "AP US History", "AP Calculus", "AP Statistics", "AP Biology", "AP Chemistry", "AP Physics 1", "AP English Language", "AP Psychology", "AP Computer Science Principles", "Spanish", "French", "Computer Science"],
  "Grade 12": ["Math", "English", "Science", "Social Studies", "AP Calculus", "AP Statistics", "AP Biology", "AP Chemistry", "AP Physics 1", "AP Environmental Science", "AP English Language", "AP English Literature", "AP US Government", "AP Macroeconomics", "AP Microeconomics", "AP US History", "AP Psychology", "AP Computer Science A", "AP Computer Science Principles", "Spanish", "French", "Computer Science"],
};

export const CHAPTERS = {
  "Math": {
    "Grade 6": ["Ratios & Rates", "Unit Rates & Percents", "Dividing Fractions", "Multi-Digit & Decimal Operations", "Rational Numbers & the Number Line", "The Coordinate Plane", "Expressions & Exponents", "One-Variable Equations & Inequalities", "Dependent & Independent Variables", "Area, Surface Area & Volume", "Statistical Variability", "Distributions & Measures of Center"],
    "Grade 7": ["Proportional Relationships", "Percent Applications", "Operations with Rational Numbers", "Expressions & Equations", "Inequalities", "Scale Drawings", "Angles & Triangles", "Circles", "Area, Surface Area & Volume", "Random Sampling", "Comparing Populations", "Probability"],
    "Grade 8": ["Integer Exponents & Scientific Notation", "Square Roots & Cube Roots", "Irrational Numbers", "Linear Equations in One Variable", "Systems of Linear Equations", "Functions", "Linear Functions & Slope", "Transformations & Congruence", "Similarity", "The Pythagorean Theorem", "Volume of Cylinders, Cones & Spheres", "Scatter Plots & Bivariate Data"],
    "Grade 9": ["Algebra 1: Relationships Between Quantities", "Linear Equations & Inequalities", "Functions", "Linear Functions", "Systems of Equations & Inequalities", "Exponents & Exponential Functions", "Polynomials", "Factoring", "Quadratic Functions & Equations", "Radicals", "Data & Statistical Models"],
    "Grade 10": ["Geometry: Basics & Reasoning", "Proofs", "Parallel & Perpendicular Lines", "Congruent Triangles", "Relationships in Triangles", "Quadrilaterals & Polygons", "Similarity", "Right Triangles & Trigonometry", "Circles", "Area, Surface Area & Volume", "Coordinate Geometry", "Transformations", "Conditional Probability"],
    "Grade 11": ["Algebra 2: Polynomial Functions", "Rational Expressions & Equations", "Radical Functions", "Complex Numbers", "Quadratic Functions Review", "Exponential & Logarithmic Functions", "Sequences & Series", "Trigonometric Functions", "Conic Sections", "Statistics, Probability & Inference"],
    "Grade 12": ["Precalculus: Functions & Transformations", "Polynomial & Rational Functions", "Exponential & Logarithmic Functions", "Trigonometric Functions", "Trigonometric Identities & Equations", "Law of Sines, Law of Cosines & Vectors", "Complex Numbers & Polar Coordinates", "Sequences & Series", "Matrices & Systems", "Conic Sections", "Introduction to Limits"],
  },
  "AP Calculus": both(G1112, ["Unit 1: Limits and Continuity", "Unit 2: Differentiation: Definition and Fundamental Properties", "Unit 3: Differentiation: Composite, Implicit, and Inverse Functions", "Unit 4: Contextual Applications of Differentiation", "Unit 5: Analytical Applications of Differentiation", "Unit 6: Integration and Accumulation of Change", "Unit 7: Differential Equations", "Unit 8: Applications of Integration", "Unit 9: Parametric Equations, Polar Coordinates, and Vector-Valued Functions (BC)", "Unit 10: Infinite Sequences and Series (BC)"]),
  "AP Statistics": both(G1112, ["Unit 1: Exploring One-Variable Data", "Unit 2: Exploring Two-Variable Data", "Unit 3: Collecting Data", "Unit 4: Probability, Random Variables, and Probability Distributions", "Unit 5: Sampling Distributions", "Unit 6: Inference for Categorical Data: Proportions", "Unit 7: Inference for Quantitative Data: Means", "Unit 8: Inference for Categorical Data: Chi-Square", "Unit 9: Inference for Quantitative Data: Slopes"]),
  "English": {
    "Grade 6": ["Reading Literature: Theme & Plot", "Short Stories", "Poetry", "Reading Informational Text", "Narrative Writing", "Argument Writing", "Informative Writing", "Grammar & Vocabulary", "Speaking & Listening", "Novel Study: Wonder, Hatchet"],
    "Grade 7": ["Reading Literature: Theme & Character", "Short Stories", "Poetry", "Reading Informational Text", "Narrative Writing", "Argument Writing", "Informative Writing", "Grammar & Vocabulary", "Speaking & Listening", "Novel Study: The Giver, Roll of Thunder, Hear My Cry"],
    "Grade 8": ["Analyzing Literature", "Short Stories", "Poetry", "Reading Informational Text", "Narrative Writing", "Argument Writing", "Research Writing", "Grammar & Vocabulary", "Speaking & Listening", "Novel Study: The Outsiders, Animal Farm, The Diary of a Young Girl"],
    "Grade 9": ["Literary Analysis", "Drama: Romeo and Juliet", "Epic Poetry: The Odyssey", "Short Stories & Poetry", "Informational Text & Rhetoric", "Argument Writing", "Research Paper", "Grammar & Style", "Speaking & Listening", "Novel Study: Of Mice and Men"],
    "Grade 10": ["Literary Analysis", "Novel Study: To Kill a Mockingbird", "Drama: Macbeth", "Novel Study: Lord of the Flies, Night", "Rhetoric & Persuasion", "Argument Writing", "Research Paper", "Grammar & Style", "Speaking & Listening"],
    "Grade 11": ["American Literature: Early & Colonial Voices", "American Romanticism & Transcendentalism", "Drama: The Crucible", "Novel Study: The Great Gatsby", "Novel Study: The Adventures of Huckleberry Finn", "Harlem Renaissance & Their Eyes Were Watching God", "Rhetoric & Argument", "Research Writing", "SAT/ACT Reading & Writing Skills"],
    "Grade 12": ["British & World Literature: Old & Middle English (Beowulf)", "Drama: Hamlet", "Gothic & Romantic Literature: Frankenstein", "Dystopian Literature: 1984", "Modern & Contemporary World Literature", "Literary Criticism", "College Application Essay", "Research Writing", "Speaking & Presentation"],
  },
  "AP English Language": both(G1112, ["Rhetorical Situation (Reading & Writing)", "Claims and Evidence", "Reasoning and Organization", "Style", "Synthesis Essay", "Argument Essay", "Rhetorical Analysis Essay", "Multiple-Choice Strategies"]),
  "AP English Literature": { "Grade 12": ["Unit 1: Short Fiction I", "Unit 2: Poetry I", "Unit 3: Longer Fiction or Drama I", "Unit 4: Short Fiction II", "Unit 5: Poetry II", "Unit 6: Longer Fiction or Drama II", "Unit 7: Short Fiction III", "Unit 8: Poetry III", "Unit 9: Longer Fiction or Drama III"] },
  "Science": {
    "Grade 6": ["Earth's Place in the Universe", "The Solar System & Gravity", "Earth-Sun-Moon System: Seasons, Phases & Eclipses", "Plate Tectonics", "The Rock Cycle", "The Water Cycle & Weather", "Climate", "Human Impact on Earth"],
    "Grade 7": ["Cells: Structure & Function", "Body Systems", "Photosynthesis & Cellular Respiration", "Ecosystems & Energy Flow", "Cycling of Matter", "Heredity & Genes", "Natural Selection & Adaptation", "Reproduction"],
    "Grade 8": ["Structure of Matter: Atoms & Molecules", "Chemical Reactions", "Forces & Motion", "Newton's Laws", "Kinetic & Potential Energy", "Waves & Light", "Electromagnetic Forces", "Information Technologies & Signals"],
    "Grade 9": ["Biology: Biochemistry", "Cell Structure & Function", "Cell Transport", "Photosynthesis & Cellular Respiration", "The Cell Cycle", "DNA & Protein Synthesis", "Genetics & Inheritance", "Evolution", "Ecology", "Biodiversity & Human Impact"],
    "Grade 10": ["Chemistry: Matter & Measurement", "Atomic Structure", "The Periodic Table", "Chemical Bonding", "Chemical Nomenclature", "Chemical Reactions", "Stoichiometry", "Gases", "Solutions", "Thermochemistry", "Kinetics & Equilibrium", "Acids & Bases", "Nuclear Chemistry"],
    "Grade 11": ["Physics: Kinematics", "Forces & Newton's Laws", "Work, Energy & Power", "Momentum & Collisions", "Circular Motion & Gravitation", "Waves & Sound", "Light & Optics", "Electricity & Circuits", "Magnetism", "Modern Physics"],
    "Grade 12": ["Environmental Science: Ecosystems", "Earth Systems & Resources", "Energy Resources", "Water & Land Use", "Pollution & Public Health", "Climate Change", "Sustainability"],
  },
  "AP Biology": both(G1112, ["Unit 1: Chemistry of Life", "Unit 2: Cell Structure and Function", "Unit 3: Cellular Energetics", "Unit 4: Cell Communication and Cell Cycle", "Unit 5: Heredity", "Unit 6: Gene Expression and Regulation", "Unit 7: Natural Selection", "Unit 8: Ecology"]),
  "AP Chemistry": both(G1112, ["Unit 1: Atomic Structure and Properties", "Unit 2: Molecular and Ionic Compound Structure and Properties", "Unit 3: Intermolecular Forces and Properties", "Unit 4: Chemical Reactions", "Unit 5: Kinetics", "Unit 6: Thermodynamics", "Unit 7: Equilibrium", "Unit 8: Acids and Bases", "Unit 9: Applications of Thermodynamics"]),
  "AP Physics 1": both(G1112, ["Unit 1: Kinematics", "Unit 2: Force and Translational Dynamics", "Unit 3: Work, Energy, and Power", "Unit 4: Linear Momentum", "Unit 5: Torque and Rotational Dynamics", "Unit 6: Energy and Momentum of Rotating Systems", "Unit 7: Oscillations", "Unit 8: Fluids"]),
  "AP Environmental Science": { "Grade 12": ["Unit 1: The Living World: Ecosystems", "Unit 2: The Living World: Biodiversity", "Unit 3: Populations", "Unit 4: Earth Systems and Resources", "Unit 5: Land and Water Use", "Unit 6: Energy Resources and Consumption", "Unit 7: Atmospheric Pollution", "Unit 8: Aquatic and Terrestrial Pollution", "Unit 9: Global Change"] },
  "Social Studies": {
    "Grade 6": ["Geography Skills & Maps", "Early Humans", "Mesopotamia", "Ancient Egypt", "Ancient India", "Ancient China", "Ancient Greece", "Ancient Rome"],
    "Grade 7": ["Byzantine Empire", "Islamic Civilizations", "African Kingdoms: Ghana, Mali & Songhai", "Medieval Europe & Feudalism", "Asian Dynasties & Empires", "Maya, Aztec & Inca", "Renaissance & Reformation", "Age of Exploration"],
    "Grade 8": ["Colonial America", "The American Revolution", "The Constitution & the Early Republic", "Westward Expansion", "Antebellum America & Slavery", "The Civil War", "Reconstruction"],
    "Grade 9": ["Civics: Foundations of Government", "The Constitution", "The Branches of Government", "The Bill of Rights", "Elections & Political Participation", "State & Local Government", "Rights & Responsibilities of Citizens", "Economics Basics"],
    "Grade 10": ["World History: The Enlightenment & Revolutions", "The Industrial Revolution", "Imperialism", "World War I", "Totalitarianism & the Interwar Years", "World War II & the Holocaust", "The Cold War", "Decolonization", "Globalization"],
    "Grade 11": ["US History: Colonial Era & Revolution", "The Early Republic", "Civil War & Reconstruction", "The Gilded Age", "The Progressive Era", "World War I & the 1920s", "The Great Depression & New Deal", "World War II", "The Cold War", "The Civil Rights Movement", "Vietnam & the 1970s", "Modern America"],
    "Grade 12": ["Government: Foundations & the Constitution", "Federalism", "Congress", "The Presidency", "The Judiciary", "Civil Liberties & Civil Rights", "Political Parties & Elections", "Public Policy", "Economics: Scarcity & Choice", "Supply & Demand", "Market Structures", "GDP, Inflation & Unemployment", "Fiscal & Monetary Policy", "International Trade", "Personal Finance"],
  },
  "AP World History": { "Grade 10": ["Unit 1: The Global Tapestry (c. 1200-1450)", "Unit 2: Networks of Exchange (c. 1200-1450)", "Unit 3: Land-Based Empires (c. 1450-1750)", "Unit 4: Transoceanic Interconnections (c. 1450-1750)", "Unit 5: Revolutions (c. 1750-1900)", "Unit 6: Consequences of Industrialization (c. 1750-1900)", "Unit 7: Global Conflict (c. 1900-present)", "Unit 8: Cold War and Decolonization (c. 1900-present)", "Unit 9: Globalization (c. 1900-present)"] },
  "AP US History": both(G1112, ["Period 1: 1491-1607", "Period 2: 1607-1754", "Period 3: 1754-1800", "Period 4: 1800-1848", "Period 5: 1844-1877", "Period 6: 1865-1898", "Period 7: 1890-1945", "Period 8: 1945-1980", "Period 9: 1980-Present"]),
  "AP US Government": { "Grade 12": ["Unit 1: Foundations of American Democracy", "Unit 2: Interactions Among Branches of Government", "Unit 3: Civil Liberties and Civil Rights", "Unit 4: American Political Ideologies and Beliefs", "Unit 5: Political Participation"] },
  "AP Macroeconomics": { "Grade 12": ["Unit 1: Basic Economic Concepts", "Unit 2: Economic Indicators and the Business Cycle", "Unit 3: National Income and Price Determination", "Unit 4: Financial Sector", "Unit 5: Long-Run Consequences of Stabilization Policies", "Unit 6: Open Economy: International Trade and Finance"] },
  "AP Microeconomics": { "Grade 12": ["Unit 1: Basic Economic Concepts", "Unit 2: Supply and Demand", "Unit 3: Production, Cost, and the Perfect Competition Model", "Unit 4: Imperfect Competition", "Unit 5: Factor Markets", "Unit 6: Market Failure and the Role of Government"] },
  "AP Human Geography": both(["Grade 9", "Grade 10"], ["Unit 1: Thinking Geographically", "Unit 2: Population and Migration Patterns and Processes", "Unit 3: Cultural Patterns and Processes", "Unit 4: Political Patterns and Processes", "Unit 5: Agriculture and Rural Land-Use Patterns and Processes", "Unit 6: Cities and Urban Land-Use Patterns and Processes", "Unit 7: Industrial and Economic Development Patterns and Processes"]),
  "AP Psychology": both(["Grade 10", "Grade 11", "Grade 12"], ["Unit 1: Biological Bases of Behavior", "Unit 2: Cognition", "Unit 3: Development and Learning", "Unit 4: Social Psychology and Personality", "Unit 5: Mental and Physical Health"]),
  "Spanish": {
    "Grade 6": ["Greetings & Introductions", "Numbers, Colors & Days", "Family", "School Vocabulary", "Food & Drinks"],
    "Grade 7": ["Daily Routine", "Hobbies & Sports", "Weather & Seasons", "Telling Time & Dates", "Present Tense Regular Verbs", "Describing People"],
    "Grade 8": ["Spanish 1: Present Tense (-ar, -er, -ir)", "Ser vs. Estar", "Family & Home", "School & Activities", "Food & Restaurants", "Shopping & Clothing"],
    "Grade 9": ["Spanish 1-2: Stem-Changing Verbs", "Reflexive Verbs & Daily Life", "Preterite Tense", "Travel & Directions", "Health & the Body", "Culture of the Spanish-Speaking World"],
    "Grade 10": ["Spanish 2: Preterite vs. Imperfect", "Direct & Indirect Object Pronouns", "Commands", "Future & Conditional", "Celebrations & Traditions", "Technology & Media"],
    "Grade 11": ["Spanish 3: Subjunctive Mood", "Perfect Tenses", "Literature & Reading in Spanish", "Contemporary Issues", "Environment & Society", "Composition & Conversation"],
    "Grade 12": ["Spanish 4 / AP Spanish Language: Families & Communities", "Global Challenges", "Science & Technology", "Beauty & Aesthetics", "Contemporary Life", "Personal & Public Identities"],
  },
  "French": {
    "Grade 6": ["Greetings & Introductions", "Numbers, Colors & Days", "Family", "School Vocabulary", "Food & Drinks"],
    "Grade 7": ["Daily Routine", "Hobbies & Sports", "Weather & Seasons", "Telling Time & Dates", "Present Tense -er Verbs", "Describing People"],
    "Grade 8": ["French 1: Present Tense (-er, -ir, -re)", "Être & Avoir", "Family & Home", "School & Activities", "Food & Restaurants", "Shopping & Clothing"],
    "Grade 9": ["French 1-2: Irregular Verbs", "Reflexive Verbs & Daily Life", "Passé Composé", "Travel & Directions", "Health & the Body", "Francophone Cultures"],
    "Grade 10": ["French 2: Passé Composé vs. Imparfait", "Object Pronouns", "Commands", "Future & Conditional", "Celebrations & Traditions", "Technology & Media"],
    "Grade 11": ["French 3: Subjunctive Mood", "Compound Tenses", "Literature & Reading in French", "Contemporary Issues", "Environment & Society", "Composition & Conversation"],
    "Grade 12": ["French 4 / AP French Language: Families & Communities", "Global Challenges", "Science & Technology", "Beauty & Aesthetics", "Contemporary Life", "Personal & Public Identities"],
  },
  "Computer Science": {
    "Grade 6": ["Computational Thinking", "Block Coding with Scratch", "Algorithms & Sequencing", "Digital Citizenship"],
    "Grade 7": ["Loops & Conditionals", "Variables & Events", "Debugging", "Intro to Data", "Internet Basics"],
    "Grade 8": ["Intro to Programming (Python)", "Variables & Data Types", "Conditionals", "Loops", "Functions", "Lists"],
    "Grade 9": ["Intro to CS: Python Fundamentals", "Control Structures", "Functions & Modularity", "Lists & Dictionaries", "Algorithms", "Web Basics (HTML/CSS)"],
    "Grade 10": ["CS: Object-Oriented Programming", "Data Structures", "Searching & Sorting", "Recursion", "Databases & SQL", "Cybersecurity Basics"],
    "Grade 11": ["Advanced Programming Projects", "Algorithms & Complexity", "Web Development", "Data Science Basics", "Software Engineering Practices"],
    "Grade 12": ["Capstone Projects", "Machine Learning Basics", "Computer Architecture", "Networks", "Ethics of Computing"],
  },
  "AP Computer Science Principles": both(G1112, ["Big Idea 1: Creative Development", "Big Idea 2: Data", "Big Idea 3: Algorithms and Programming", "Big Idea 4: Computer Systems and Networks", "Big Idea 5: Impact of Computing"]),
  "AP Computer Science A": { "Grade 12": ["Unit 1: Using Objects and Methods", "Unit 2: Selection and Iteration", "Unit 3: Class Creation", "Unit 4: Data Collections"] },
};

// Lucide icon name per subject (string consumed by icon lookups).
export const SUBJECT_ICONS = {
  "Math": "Calculator",
  "English": "BookOpen",
  "Science": "FlaskConical",
  "Social Studies": "Globe",
  "Spanish": "Languages",
  "French": "Languages",
  "Computer Science": "Cpu",
  "AP Calculus": "Calculator",
  "AP Statistics": "TrendingUp",
  "AP Biology": "Leaf",
  "AP Chemistry": "Atom",
  "AP Physics 1": "Rocket",
  "AP Environmental Science": "Leaf",
  "AP English Language": "BookOpen",
  "AP English Literature": "BookOpen",
  "AP US History": "Landmark",
  "AP World History": "Globe",
  "AP US Government": "Scale",
  "AP Macroeconomics": "TrendingUp",
  "AP Microeconomics": "Store",
  "AP Human Geography": "MapPin",
  "AP Psychology": "Brain",
  "AP Computer Science Principles": "Cpu",
  "AP Computer Science A": "Code2",
};

// Tailwind gradient classes per subject (same convention as curriculum.js).
export const SUBJECT_COLORS = {
  "Math": "from-blue-500 to-indigo-600",
  "English": "from-rose-500 to-pink-600",
  "Science": "from-teal-500 to-cyan-600",
  "Social Studies": "from-amber-500 to-orange-600",
  "Spanish": "from-orange-500 to-red-500",
  "French": "from-sky-500 to-cyan-600",
  "Computer Science": "from-slate-500 to-gray-600",
  "AP Calculus": "from-indigo-600 to-blue-700",
  "AP Statistics": "from-teal-500 to-emerald-600",
  "AP Biology": "from-emerald-500 to-green-600",
  "AP Chemistry": "from-purple-500 to-violet-600",
  "AP Physics 1": "from-violet-500 to-fuchsia-600",
  "AP Environmental Science": "from-green-500 to-teal-600",
  "AP English Language": "from-rose-500 to-pink-600",
  "AP English Literature": "from-pink-500 to-rose-600",
  "AP US History": "from-amber-500 to-orange-600",
  "AP World History": "from-orange-500 to-amber-600",
  "AP US Government": "from-rose-500 to-red-600",
  "AP Macroeconomics": "from-emerald-500 to-green-600",
  "AP Microeconomics": "from-lime-500 to-emerald-600",
  "AP Human Geography": "from-sky-500 to-indigo-600",
  "AP Psychology": "from-fuchsia-500 to-purple-600",
  "AP Computer Science Principles": "from-indigo-500 to-violet-600",
  "AP Computer Science A": "from-violet-500 to-purple-600",
};

// Solid hex/tailwind color squares — one emoji per subject, no PMTC custom icons.
export const SUBJECT_SOLID = {
  "Math":                          { bg: "bg-blue-500",    text: "text-blue-700",    light: "bg-blue-50",    border: "border-blue-200",    emoji: "📐" },
  "English":                       { bg: "bg-rose-500",    text: "text-rose-700",    light: "bg-rose-50",    border: "border-rose-200",    emoji: "📖" },
  "Science":                        { bg: "bg-teal-500",    text: "text-teal-700",    light: "bg-teal-50",    border: "border-teal-200",    emoji: "🔬" },
  "Social Studies":                 { bg: "bg-amber-500",   text: "text-amber-700",   light: "bg-amber-50",   border: "border-amber-200",   emoji: "🌍" },
  "Spanish":                        { bg: "bg-orange-500",  text: "text-orange-700",  light: "bg-orange-50",  border: "border-orange-200",  emoji: "🇪🇸" },
  "French":                         { bg: "bg-sky-500",     text: "text-sky-700",     light: "bg-sky-50",     border: "border-sky-200",     emoji: "🇫🇷" },
  "Computer Science":               { bg: "bg-slate-500",   text: "text-slate-700",   light: "bg-slate-50",   border: "border-slate-200",   emoji: "💻" },
  "AP Calculus":                    { bg: "bg-indigo-600",  text: "text-indigo-700",  light: "bg-indigo-50",  border: "border-indigo-200",  emoji: "∫" },
  "AP Statistics":                   { bg: "bg-teal-500",    text: "text-teal-700",    light: "bg-teal-50",    border: "border-teal-200",    emoji: "📊" },
  "AP Biology":                     { bg: "bg-emerald-500", text: "text-emerald-700", light: "bg-emerald-50", border: "border-emerald-200", emoji: "🧬" },
  "AP Chemistry":                   { bg: "bg-purple-500",  text: "text-purple-700",  light: "bg-purple-50",  border: "border-purple-200",  emoji: "⚗️" },
  "AP Physics 1":                   { bg: "bg-violet-500",  text: "text-violet-700",  light: "bg-violet-50",  border: "border-violet-200",  emoji: "🚀" },
  "AP Environmental Science":        { bg: "bg-green-500",   text: "text-green-700",   light: "bg-green-50",   border: "border-green-200",   emoji: "🌱" },
  "AP English Language":            { bg: "bg-rose-500",    text: "text-rose-700",    light: "bg-rose-50",    border: "border-rose-200",    emoji: "✍️" },
  "AP English Literature":          { bg: "bg-pink-500",    text: "text-pink-700",    light: "bg-pink-50",    border: "border-pink-200",    emoji: "📚" },
  "AP US History":                  { bg: "bg-amber-500",   text: "text-amber-700",   light: "bg-amber-50",   border: "border-amber-200",   emoji: "🇺🇸" },
  "AP World History":               { bg: "bg-orange-500",  text: "text-orange-700",  light: "bg-orange-50",  border: "border-orange-200",  emoji: "🗺️" },
  "AP US Government":               { bg: "bg-rose-500",    text: "text-rose-700",    light: "bg-rose-50",    border: "border-rose-200",    emoji: "⚖️" },
  "AP Macroeconomics":              { bg: "bg-emerald-500", text: "text-emerald-700", light: "bg-emerald-50", border: "border-emerald-200", emoji: "📈" },
  "AP Microeconomics":              { bg: "bg-lime-500",    text: "text-lime-700",    light: "bg-lime-50",    border: "border-lime-200",    emoji: "🏪" },
  "AP Human Geography":             { bg: "bg-sky-500",     text: "text-sky-700",     light: "bg-sky-50",     border: "border-sky-200",     emoji: "🗺️" },
  "AP Psychology":                  { bg: "bg-fuchsia-500", text: "text-fuchsia-700", light: "bg-fuchsia-50", border: "border-fuchsia-200", emoji: "🧠" },
  "AP Computer Science Principles": { bg: "bg-indigo-500",  text: "text-indigo-700",  light: "bg-indigo-50",  border: "border-indigo-200",  emoji: "🖥️" },
  "AP Computer Science A":          { bg: "bg-violet-500",  text: "text-violet-700",  light: "bg-violet-50",  border: "border-violet-200",  emoji: "💻" },
};

// Level dot colors — same palette as curriculum.js, ordered Grade 6 → Grade 12
// (mirrors 6ème → Terminale: lime, yellow, orange, red, violet, indigo, pink).
export const LEVEL_COLORS = {
  "Grade 6":  { dot: "bg-lime-400",   label: "bg-lime-100 text-lime-700 border-lime-300" },
  "Grade 7":  { dot: "bg-yellow-400",  label: "bg-yellow-100 text-yellow-700 border-yellow-300" },
  "Grade 8":  { dot: "bg-orange-400",  label: "bg-orange-100 text-orange-700 border-orange-300" },
  "Grade 9":  { dot: "bg-red-400",     label: "bg-red-100 text-red-700 border-red-300" },
  "Grade 10": { dot: "bg-violet-400",  label: "bg-violet-100 text-violet-700 border-violet-300" },
  "Grade 11": { dot: "bg-indigo-500",  label: "bg-indigo-100 text-indigo-700 border-indigo-300" },
  "Grade 12": { dot: "bg-pink-500",    label: "bg-pink-100 text-pink-700 border-pink-300" },
};

export function getSubjectsForLevel(level) {
  return SUBJECTS[level] || [];
}

export function getChaptersForSubject(subject, level) {
  return CHAPTERS[subject]?.[level] || [];
}