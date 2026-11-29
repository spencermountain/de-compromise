// a participle after 'sein' is either the perfect tense - 'er ist [gegangen]'
// or a predicate adjective - 'die Tür ist [geschlossen]', 'die Reise ist [anstrengend]'
// only verbs of motion or change-of-state build their perfect with 'sein', so any other participle is an adjective.

// participles of the verbs that take 'sein' - a prefixed verb ends in one of these ('angekommen', 'eingeschlafen')
const seinVerbs = [
  'gewesen', 'geworden', 'geblieben', 'gegangen', 'gekommen', 'gefahren', 'geflogen', 'gelaufen', 'gerannt',
  'gefallen', 'gestiegen', 'gesunken', 'gesprungen', 'geschwommen', 'geritten', 'gekrochen', 'geschlichen',
  'geklettert', 'gewandert', 'gereist', 'verreist', 'gezogen', 'getreten', 'gestürzt', 'gestolpert', 'gerutscht',
  'geeilt', 'gehüpft', 'geflohen', 'entkommen', 'gefolgt', 'begegnet', 'gekehrt', 'gelandet', 'gestartet',
  'gestorben', 'verstorben', 'ertrunken', 'gewachsen', 'geschehen', 'passiert', 'gelungen', 'misslungen',
  'geglückt', 'geraten', 'entstanden', 'erschienen', 'verschwunden', 'gewichen', 'erwacht', 'gewacht',
  'geschlafen', 'standen', 'gestanden', 'gesessen', 'gelegen', 'explodiert', 'geplatzt', 'gescheitert',
  'geschmolzen', 'erschrocken', 'geboren', 'gedrungen', 'geflossen',
]
// the same verbs behind a prefix that takes no 'ge-' - 'vergangen', 'entlaufen', 'zerfallen'
const noGe = /^(be|ver|er|ent|zer|emp|miss)(kommen|fallen|gangen|laufen|wachsen|fahren|flogen|stiegen|sunken|zogen|blieben|standen|storben|schwunden|schienen|wichen|trunken|sprungen|ronnen)$/
const isSeinVerb = (str) => noGe.test(str) || seinVerbs.some((end) => str.endsWith(end))

// for a participle that the lexicon only knows as a verb - 'geschwollen', 'geöffnet', 'beschäftigt', 'besorgt'
const looksLikeParticiple = /^((.{2,}?)?ge.{2,}(en|t)|(be|ver|er|ent|zer|emp|miss).{2,}(en|t))$/

// verbs that link a subject to its adjective, and are never an auxiliary - 'sie wirkt besorgt'
const linking = ['{wirken}', '{scheinen}', '{bleiben}']

const participleAdjectives = function (doc) {
  const world = doc.world
  // 'ist im August [geschlossen]' - nothing but non-verbs between them
  const tagAll = function (found, isSein) {
    found.docs.forEach((terms) => {
      const term = terms[terms.length - 1]
      const str = term.normal || ''
      const isPresent = term.tags.has('Participle') && term.tags.has('PresentTense')
      if (!term.tags.has('Verb') || term.tags.has('Infinitive') || term.tags.has('Modal')) {
        return
      }
      if (!term.tags.has('Participle') && !looksLikeParticiple.test(str)) {
        return
      }
      // the perfect tense - 'ist gegangen'
      if (isSein && !isPresent && isSeinVerb(str)) {
        return
      }
      // stay inside the clause - 'er ist froh, dass sie [besucht] ..'
      if (terms.slice(0, -1).some((t) => /[,;:]/.test(t.post) || t.tags.has('Conjunction'))) {
        return
      }
      // the passive perfect - 'ist geschlossen [worden]'
      const sentence = doc.document[term.index[0]] || []
      const after = sentence[term.index[1] + 1]
      if (after && after.tags.has('Verb') && !/[,;:]/.test(term.post)) {
        return
      }
      term.tags.clear()
      world.methods.one.setTag([term], 'Adjective', world, false, 'participle-adj')
    })
  }
  // 'ist im August [geschlossen]' - nothing but non-verbs between them
  // - the possessive 'sein' has the same root as the verb, so ask for a verb
  const after = '!#Verb{0,5} (#Participle|#Verb)'
  tagAll(doc.match('{sein}').if('#Verb').growRight(after), true)
  linking.forEach((verb) => tagAll(doc.match(verb).if('#Verb').growRight(after), false))
}
export default participleAdjectives
