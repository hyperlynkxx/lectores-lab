/* Las respuestas preescritas del companion, para los pasajes que un lector más probablemente pregunte.
   El criterio es el de «Rigor conceptual» de contestar-bloques: el concepto exacto, quién lo pensó y
   dónde se estudia, no un resumen del pasaje. Las escribió la corrida (26.12.01); para el resto de los
   pasajes, el companion usa los conceptos fijados de la capa del fragmento, y si tampoco hay, dice que
   contesta cuando esté el servidor. Lo que ve el lector, en inglés. */

export type Fuente = { concepto: string; quien: string; donde: string }
export type Preescrita = { anclas: string[]; titulo: string; respuesta: string; fuentes: Fuente[] }

export const PREESCRITAS: Preescrita[] = [
  {
    anclas: ["b04", "b04s1", "b04k1", "b03s2"],
    titulo: "What a frame is, in Goffman",
    respuesta:
      "For Goffman a frame is not an opinion about an event but the answer to a prior question: what is going on here? A primary framework makes a strip of activity intelligible at all; a keying transforms it into something else (a rehearsal, a joke, a replay). The essay's move is to ask who answers that question first when the event is new.",
    fuentes: [
      { concepto: "Frame analysis", quien: "Erving Goffman", donde: "Frame Analysis: An Essay on the Organization of Experience (1974), chapters 2 and 3" },
      { concepto: "Framing in communication", quien: "Robert Entman", donde: "\"Framing: Toward Clarification of a Fractured Paradigm\", Journal of Communication (1993)" },
    ],
  },
  {
    anclas: ["b09", "b09s1", "b09k1"],
    titulo: "Sensemaking and sensegiving",
    respuesta:
      "The pair the essay calls offloader and provider has a name in organization studies. Sensemaking is the ongoing work of building a plausible reading of what is happening; sensegiving is the attempt to shape someone else's sensemaking toward a preferred reading. The essay's provider is a sensegiver who works in real time and at the scale of a feed.",
    fuentes: [
      { concepto: "Sensegiving", quien: "Dennis Gioia and Kumar Chittipeddi", donde: "\"Sensemaking and Sensegiving in Strategic Change Initiation\", Strategic Management Journal (1991)" },
      { concepto: "Sensemaking", quien: "Karl Weick", donde: "Sensemaking in Organizations (1995)" },
    ],
  },
  {
    anclas: ["b11", "b11s1", "b11k1", "b14s3", "b14k3"],
    titulo: "Cognitive offloading, as measured",
    respuesta:
      "Cognitive offloading is the use of physical action or tools to reduce the cognitive demand of a task: writing a list, setting a reminder, searching instead of recalling. It is well measured, and its cost is specific: what is offloaded is less likely to be stored. The essay takes this result as known and asks whether the same holds for interpretation.",
    fuentes: [
      { concepto: "Cognitive offloading", quien: "Evan Risko and Sam Gilbert", donde: "\"Cognitive Offloading\", Trends in Cognitive Sciences (2016)" },
      { concepto: "The Google effect", quien: "Betsy Sparrow, Jenny Liu and Daniel Wegner", donde: "\"Google Effects on Memory\", Science (2011)" },
    ],
  },
  {
    anclas: ["b14s2", "b14k2", "b28s1", "b28k1"],
    titulo: "Deskilling: whose skill, and where it goes",
    respuesta:
      "Deskilling comes from labour process theory: Braverman described how craft knowledge was separated from the worker and moved into management and machines. The essay uses it for a capacity rather than a trade, which is closer to Vallor's moral deskilling: a practical skill that weakens when a technology removes the occasions to exercise it.",
    fuentes: [
      { concepto: "Deskilling", quien: "Harry Braverman", donde: "Labor and Monopoly Capital (1974)" },
      { concepto: "Moral deskilling", quien: "Shannon Vallor", donde: "\"Moral Deskilling and Upskilling in a New Machine Age\", Philosophy & Technology (2015)" },
    ],
  },
  {
    anclas: ["b14s1", "b14k1"],
    titulo: "Why relief is the mechanism",
    respuesta:
      "The relief the essay mentions has a measured form: the need for cognitive closure, the desire for a firm answer over continued ambiguity. People high in it seize on the first available answer and then freeze on it. Its opposite is what Keats called negative capability, staying in uncertainty without reaching after fact and reason.",
    fuentes: [
      { concepto: "Need for cognitive closure", quien: "Arie Kruglanski and Donna Webster", donde: "\"Motivated Closing of the Mind\", Psychological Review (1996)" },
      { concepto: "Negative capability", quien: "John Keats", donde: "letter to his brothers, December 1817" },
    ],
  },
  {
    anclas: ["b15", "b15s2", "b15s3", "b15k3"],
    titulo: "Depending on others is not the problem",
    respuesta:
      "Philosophy has a careful version of this point. Hardwig argued that relying on experts is rational and unavoidable: most of what anyone knows, they know only because they trust someone. The question is not whether you depend but whether you could still evaluate the source. Kant's older word for giving that up is self-incurred immaturity.",
    fuentes: [
      { concepto: "Epistemic dependence", quien: "John Hardwig", donde: "\"Epistemic Dependence\", The Journal of Philosophy (1985)" },
      { concepto: "Self-incurred immaturity", quien: "Immanuel Kant", donde: "\"An Answer to the Question: What Is Enlightenment?\" (1784)" },
    ],
  },
  {
    anclas: ["b18", "b18s2", "b18k1"],
    titulo: "Social referencing, in adults",
    respuesta:
      "Social referencing is a developmental finding: around the end of the first year, an infant facing something ambiguous looks at a caregiver's face and uses that emotional reading to decide how to respond. The essay's claim is that the reaction stream reproduces this structure in adults, with the difference that the face belongs to someone who cannot see you and will not stop.",
    fuentes: [
      { concepto: "Social referencing", quien: "Joseph Campos and Craig Stenberg", donde: "\"Perception, Appraisal and Emotion: The Onset of Social Referencing\", in Infant Social Cognition (1981)" },
      { concepto: "Two-step flow", quien: "Elihu Katz and Paul Lazarsfeld", donde: "Personal Influence (1955)" },
    ],
  },
  {
    anclas: ["b19", "b19s1", "b19s2", "b19k1", "b19k2"],
    titulo: "Is interpretation the kind of thing that can be offloaded?",
    respuesta:
      "This is the contested step. The extended mind thesis says cognitive processes can include parts of the environment when they play the role an inner process would. If that is right, interpretation can be distributed. The opposing view treats the interpretant, the effect a sign has on a mind, as something no external system can produce for you.",
    fuentes: [
      { concepto: "Extended mind", quien: "Andy Clark and David Chalmers", donde: "\"The Extended Mind\", Analysis (1998)" },
      { concepto: "Interpretant", quien: "Charles S. Peirce", donde: "Collected Papers, vol. 2, on the triadic sign" },
      { concepto: "Cognitive miser", quien: "Susan Fiske and Shelley Taylor", donde: "Social Cognition (1984)" },
    ],
  },
  {
    anclas: ["b19s4"],
    titulo: "Tailored, not general",
    respuesta:
      "The contrast with 1980s television has a literature. Negroponte imagined the Daily Me, a newspaper assembled for one reader; Sunstein argued it would erode the shared experiences a public needs; Pariser called the result a filter bubble. The essay adds a layer: tailoring not only what you see but how it is read for you.",
    fuentes: [
      { concepto: "The Daily Me", quien: "Nicholas Negroponte; Cass Sunstein", donde: "Being Digital (1995); Republic.com (2001)" },
      { concepto: "Filter bubble", quien: "Eli Pariser", donde: "The Filter Bubble (2011)" },
    ],
  },
  {
    anclas: ["b20", "b20s1", "b20s2", "b20k1"],
    titulo: "Why every event needs a new frame",
    respuesta:
      "The claim that the same phenomenon never recurs exactly is old (Heraclitus' river), and Deleuze made it a philosophy: repetition always carries difference. In learning theory the same idea has a working form: each new experience is either assimilated to an existing scheme or forces the scheme to change. The essay locates the offloading at that moment.",
    fuentes: [
      { concepto: "Assimilation and accommodation", quien: "Jean Piaget", donde: "The Origins of Intelligence in Children (1936)" },
      { concepto: "Difference and repetition", quien: "Gilles Deleuze", donde: "Difference and Repetition (1968)" },
    ],
  },
  {
    anclas: ["b20s4", "b27s3", "b27k2"],
    titulo: "The first frame anchors the rest",
    respuesta:
      "If the first reading of an event comes from someone else, later readings start from it. Anchoring is the measured version: an initial value biases the estimates that follow, even when it is known to be arbitrary. Asch found the same order effect in impressions of people: the first traits heard colour the meaning of the later ones.",
    fuentes: [
      { concepto: "Anchoring", quien: "Amos Tversky and Daniel Kahneman", donde: "\"Judgment under Uncertainty: Heuristics and Biases\", Science (1974)" },
      { concepto: "Primacy in impression formation", quien: "Solomon Asch", donde: "\"Forming Impressions of Personality\", Journal of Abnormal and Social Psychology (1946)" },
      { concepto: "Meaning perspective", quien: "Jack Mezirow", donde: "Transformative Dimensions of Adult Learning (1991)" },
    ],
  },
  {
    anclas: ["b21", "b21s1", "b21s2"],
    titulo: "Watching someone react, while you react",
    respuesta:
      "What the passage describes is a broken joint attention: two people attending to the same thing, but only one of them can see the other. Tomasello treats joint attention as the ground of shared meaning. Horton and Wohl named the one-sided version in 1956: a parasocial interaction, the illusion of a face-to-face relationship with someone who cannot respond.",
    fuentes: [
      { concepto: "Joint attention", quien: "Michael Tomasello", donde: "\"Joint Attention as Social Cognition\", in Joint Attention (1995)" },
      { concepto: "Parasocial interaction", quien: "Donald Horton and R. Richard Wohl", donde: "\"Mass Communication and Para-Social Interaction\", Psychiatry (1956)" },
    ],
  },
  {
    anclas: ["b25", "b25s1", "b24", "b24s1"],
    titulo: "The thesis, in other vocabularies",
    respuesta:
      "Two thinkers say something close. Stiegler argued that when a know-how is exteriorised into a technical system, individuals can lose it: he called it proletarianisation, extended from labour to knowledge and taste. Pfaller and Žižek described interpassivity: delegating not work but enjoyment or belief to an object or another person, who then does it for you.",
    fuentes: [
      { concepto: "Proletarianisation of knowledge", quien: "Bernard Stiegler", donde: "For a New Critique of Political Economy (2010)" },
      { concepto: "Interpassivity", quien: "Robert Pfaller; Slavoj Žižek", donde: "Pfaller, On the Pleasure Principle in Culture (2014); Žižek, \"The Interpassive Subject\" (1998)" },
    ],
  },
  {
    anclas: ["b05", "b05s1", "b05k1", "b06", "b06s3", "b06k3"],
    titulo: "The monoculture, named",
    respuesta:
      "The stable, centralised media of the past has two classic descriptions. Anderson showed how print let strangers imagine themselves as one community reading the same thing at the same time. Gerbner's cultivation research found that heavy television viewers converged on a shared picture of the world, which he called mainstreaming.",
    fuentes: [
      { concepto: "Imagined community", quien: "Benedict Anderson", donde: "Imagined Communities (1983)" },
      { concepto: "Mainstreaming", quien: "George Gerbner and colleagues", donde: "\"The Mainstreaming of America\", Journal of Communication (1980)" },
    ],
  },
  {
    anclas: ["b29", "b29s1", "b29k1", "b30", "b30s1"],
    titulo: "What a frame is supposed to answer to",
    respuesta:
      "\"Referential reality\" is the essay's least defined term, and readers push on it. Lippmann's version is useful: between people and the world stands a pseudo-environment, a picture of the world, and behaviour responds to the picture while its consequences land in the world. Baudrillard's is the radical one: the picture precedes and replaces what it pictures.",
    fuentes: [
      { concepto: "Pseudo-environment", quien: "Walter Lippmann", donde: "Public Opinion (1922), part I" },
      { concepto: "Simulacra and hyperreality", quien: "Jean Baudrillard", donde: "Simulacra and Simulation (1981)" },
    ],
  },
]

const porAncla = new Map<string, Preescrita>()
for (const p of PREESCRITAS) for (const a of p.anclas) if (!porAncla.has(a)) porAncla.set(a, p)

/* la respuesta para un ancla: la de esa oración o concepto, o la de su bloque */
export function preescritaPara(id: string): Preescrita | null {
  return porAncla.get(id) ?? porAncla.get(id.slice(0, 3)) ?? null
}
