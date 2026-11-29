// fixes that need the rest of the clause -
//  a finite verb we did not know, a separated verb-prefix, a lower-case 'noun' or 'name',
//  and an adjective that is used as an adverb - 'er fährt [langsam]'

const inflected = /(e|er|en|es|em)$/
const isLower = (term) => /^[a-zäöüß]/.test(term.text || '')
const isUpper = (term) => /^[A-ZÄÖÜ]/.test(term.text || '')
// a word like 'constructor' finds something on the object itself, that is not a tag
const toArray = (tags) => [tags].flat().filter((tag) => typeof tag === 'string')
const isNoun = (term) => term.tags.has('Noun') && !term.tags.has('Pronoun')

// verbs that link a subject to its adjective - 'sie ist [müde]', 'es wird [kalt]'
const linking = new Set([
  'sein', 'bin', 'bist', 'ist', 'sind', 'seid', 'war', 'warst', 'waren', 'wart', 'sei', 'seien', 'wäre', 'wärst', 'wären', 'gewesen',
  'werden', 'werde', 'wirst', 'wird', 'werdet', 'wurde', 'wurdest', 'wurden', 'wurdet', 'würde', 'würden', 'geworden',
  'bleiben', 'bleibe', 'bleibst', 'bleibt', 'blieb', 'blieben', 'geblieben',
  'wirken', 'wirke', 'wirkst', 'wirkt', 'wirkte', 'wirkten', 'gewirkt',
  'scheinen', 'scheine', 'scheinst', 'scheint', 'schien', 'schienen',
])
// 'haben' as the main verb says what someone has, not how - 'haben Sie ein Zimmer [frei]?'
const haben = new Set(['habe', 'hast', 'hat', 'haben', 'habt', 'hatte', 'hattest', 'hatten', 'hattet'])
const scheinen = new Set(['scheinen', 'scheine', 'scheinst', 'scheint', 'schien', 'schienen'])
// how the sun shines - 'der Mond scheint [hell]'
const brightness = new Set(['hell', 'heller', 'warm', 'wärmer', 'stark', 'stärker', 'schwach', 'grell', 'heiß', 'schön'])
// 'sie [sieht] müde [aus]'
const sehen = new Set(['sehe', 'siehst', 'sieht', 'sehen', 'seht', 'sah', 'sahst', 'sahen', 'saht'])

const toSet = (str) => new Set(str.split(' '))
const boundary = /[,;:!?–]/
const articles = toSet('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner keines dieser diese dieses diesen diesem jeder jede jedes jeden jedem')

// is this an inflected form of an adjective we know? - 'alten', 'schnelle', 'kleiner'
const isAdjectiveForm = function (str, lexicon) {
  if (!inflected.test(str)) {
    return false
  }
  const stem = str.replace(inflected, '')
  if (toArray(lexicon[stem]).includes('Adjective') || toArray(lexicon[stem + 'e']).includes('Adjective')) {
    return true
  }
  // 'dunkle' is 'dunkel', and 'teure' is 'teuer'
  const full = stem.replace(/([^aeiouäöü])([lr])$/, '$1e$2')
  return full !== stem && toArray(lexicon[full]).includes('Adjective')
}

// 'geschenkt', 'gefrühstückt', 'bestellt', 'repariert'
const participleShape = /^((.{2,}?)?ge.{2,}(en|t)|(be|ver|er|ent|zer|emp|miss).{2,}(en|t)|.{3,}iert)$/
// the words that start a relative clause - 'der Schlüssel, [den] du suchst'
const relatives = toSet('der die das den dem denen dessen deren')

// verbs that describe their object - 'ich finde das [gut]', 'sie hält das Zimmer [sauber]', 'das lässt mich [kalt]'
const describing = toSet(
  'halte hältst hält halten haltet hielt hielten gehalten lasse lässt lassen lasst ließ ließen gelassen ' +
    'nenne nennst nennt nennen nannte nannten genannt finde findest findet finden fand fanden gefunden'
)
// 'das macht mich [glücklich]' - but 'er macht das [gut]' is how he does it
const machen = toSet('mache machst macht machen machte machtest machten gemacht')
const manner = toSet(
  'gut besser schlecht schlechter schnell schneller langsam langsamer richtig falsch anders genauso ordentlich gründlich sorgfältig toll super prima einfach gern gerne oft selbst allein'
)
// 'er streicht die Wand [weiß]'
const painting = toSet(
  'streiche streichst streicht streichen strich strichen gestrichen färbe färbst färbt färben färbte färbten gefärbt ' +
    'male malst malt malen malte malten gemalt lackiere lackierst lackiert lackieren lackierte lackierten'
)
const colours = toSet('weiß schwarz rot blau grün gelb grau braun bunt rosa lila orange hell dunkel neu')
// 'wir essen gern [warm]' is about the food, not the eating
const eating = toSet('esse isst essen esst aß aßen gegessen trinke trinkst trinkt trinken trank tranken getrunken serviere servierst serviert servieren servierte servierten')
const served = toSet('warm kalt heiß roh lauwarm frisch pur kühl')
// 'sie fühlt sich [müde]'
const feeling = toSet('fühle fühlst fühlt fühlen fühlte fühltest fühlten gefühlt')
const reflexives = toSet('sich mich dich uns euch')

// a noun or pronoun that is not inside a prepositional phrase
const isArgument = function (clause, i) {
  const term = clause[i]
  if (!(term.tags.has('Noun') || term.tags.has('Pronoun')) || term.tags.has('Date') || term.tags.has('Possessive')) {
    return false
  }
  for (let k = i - 1; k >= 0 && k >= i - 3; k -= 1) {
    if (clause[k].tags.has('Preposition')) {
      return false
    }
    if (!(clause[k].tags.has('Determiner') || clause[k].tags.has('Adjective') || clause[k].tags.has('Possessive'))) {
      break
    }
  }
  return true
}

// does this adjective describe the subject or the object, and not the verb?
const isPredicative = function (clause, i) {
  const str = clause[i].normal
  const has = (set) => clause.some((term) => set.has(term.normal) && term.tags.has('Verb'))
  // (how you feel is 'gut' or 'besser', like how you do something)
  if (has(feeling) && clause.some((term) => reflexives.has(term.normal))) {
    return !manner.has(str)
  }
  if (has(eating) && served.has(str)) {
    return true
  }
  // the rest need the adjective at the end, after a subject and an object - 'er findet [schnell] den Weg' is neither
  const rest = clause.slice(i + 1)
  if (!rest.every((term) => term.tags.has('Verb') || term.tags.has('Particle'))) {
    return false
  }
  let count = 0
  for (let k = 0; k < i; k += 1) {
    if (isArgument(clause, k)) {
      count += 1
    }
  }
  if (count < 2) {
    return false
  }
  if (has(describing)) {
    return true
  }
  if (has(machen) && !manner.has(str)) {
    return true
  }
  return has(painting) && colours.has(str)
}

// split a sentence at its commas and conjunctions
const getClauses = function (terms) {
  const clauses = []
  let clause = []
  terms.forEach((term) => {
    if (term.tags.has('Conjunction') && clause.length > 0) {
      clauses.push(clause)
      clause = []
    }
    clause.push(term)
    if (/[,;:!?–]/.test(term.post || '')) {
      clauses.push(clause)
      clause = []
    }
  })
  if (clause.length > 0) {
    clauses.push(clause)
  }
  return clauses
}

const isVerb = (term) => term.tags.has('Verb') && !term.tags.has('Particle')
const isLinking = (term) => linking.has(term.normal)

// is this clause only a subject, a linking-verb, and its description?
const isCopular = function (clause) {
  const verbs = clause.filter(isVerb)
  if (verbs.length === 0) {
    return true
  }
  // 'sie sieht müde aus'
  const last = clause[clause.length - 1]
  if (last.normal === 'aus' && last.tags.has('Particle') && verbs.some((term) => sehen.has(term.normal))) {
    return true
  }
  // 'er [muss] ruhig sein', 'sie [ist] früh aufgestanden'
  const main = verbs.filter((term) => !term.tags.has('Modal') && !term.tags.has('Auxiliary'))
  if (main.length === 0) {
    return verbs.every(isLinking)
  }
  return main.every((term) => isLinking(term) || haben.has(term.normal))
}

// these join two main clauses, so the verb stays second
const coordinating = toSet('und oder aber denn sondern doch')

const subjects = {
  ich: /e$/,
  du: /st$/,
  er: /t$/,
  sie: /(t|en)$/,
  es: /t$/,
  man: /t$/,
  wer: /t$/,
  wir: /en$/,
  ihr: /t$/,
}

// endings of an adjective, more than of a verb - 'elegant', 'intelligent', 'lebhaft', 'wasserdicht'
const adjectiveLike = /(ant|ent|haft|echt|dicht|recht|fest|bereit|bunt|kalt|alt|hart|zart|laut|breit|weit|gut|rot|tot|satt|nett|glatt|matt|platt|fett|licht|sacht)$/

// an unknown word in the verb's place, in a clause with no verb - 'sie [strickt] einen Schal', 'das Schiff [verlässt] den Hafen'
const unknownVerb = function (terms, world) {
  const lexicon = world.model.one.lexicon
  const setTag = world.methods.one.setTag
  const isGuess = (term, ending) => {
    // only a guess of ours, and never a capitalized word
    if (!term || !term.tags.has('Adjective') || !isLower(term) || lexicon.hasOwnProperty(term.normal) || term.normal.length < 4) {
      return false
    }
    return ending.test(term.normal) && !adjectiveLike.test(term.normal)
  }
  const toVerb = (term, subject) => {
    term.tags.clear()
    const tags = ['Verb', 'PresentTense']
    if (/[^s]t$/.test(term.normal) && !/^(ihr|du)$/.test(subject.normal)) {
      tags.push('ThirdPerson')
    }
    setTag([term], tags, world, false, 'unknown-verb')
  }
  getClauses(terms).forEach((clause) => {
    if (clause.some(isVerb)) {
      return
    }
    const start = terms.indexOf(clause[0])
    const afterComma = start > 0 && /,/.test(terms[start - 1].post || '')
    // the verb is second, after a pronoun or a noun-phrase
    let i = 0
    // .. or it is last, in a clause that hangs off another one - 'weil sie heute [strickt]', 'das du [meinst]'
    let isSub = false
    if (clause[0].tags.has('Conjunction')) {
      isSub = !coordinating.has(clause[0].normal)
      i += 1
    } else if (afterComma && relatives.has(clause[0].normal) && clause.length > 2) {
      isSub = true
      i += 1
    } else if (afterComma && clause[1]) {
      // .. or it is first, after the clause before it - 'weil sie arbeiten, [passt] die Oma auf'
      const subject = clause[1]
      const hasSubject = subject.tags.has('Determiner') || subject.tags.has('Possessive') || subject.tags.has('Noun')
      const want = subjects.hasOwnProperty(subject.normal) ? subjects[subject.normal] : /(t|st)$/
      if (hasSubject && isGuess(clause[0], want)) {
        toVerb(clause[0], subject)
        return
      }
    }
    const first = clause[i]
    if (!first) {
      return
    }
    let ending = /(t|st)$/
    let isPronoun = false
    if (subjects.hasOwnProperty(first.normal)) {
      isPronoun = true
      ending = subjects[first.normal]
      i += 1
    } else if (first.tags.has('QuestionWord')) {
      i += 1
    } else {
      if (first.tags.has('Determiner') || first.tags.has('Possessive')) {
        i += 1
      }
      while (clause[i] && clause[i].tags.has('Adjective') && clause[i + 1] && isNoun(clause[i + 1])) {
        i += 1
      }
      if (!clause[i] || !isNoun(clause[i])) {
        return
      }
      i += 1
    }
    let term = clause[i]
    const last = clause[clause.length - 1]
    if (isSub && last !== term && isGuess(last, ending)) {
      term = last
    }
    if (!isGuess(term, ending)) {
      return
    }
    // after a noun, a verb has something to say - 'der Mann [nett]' is no sentence, 'das Schiff [verlässt] den Hafen' is
    if (!isPronoun && !isSub && !clause[i + 1]) {
      return
    }
    toVerb(term, first)
  })
}

// a participle that we took for an adjective, with 'haben' - 'er hat ihr einen Ring [geschenkt]', 'weil sie spät [gefrühstückt] hat'
const notParticiple = toSet('bereit gesamt gerecht gescheit bekannt beliebt berühmt verrückt geeignet gewohnt begabt bestimmt erfahren verschieden zufrieden bescheiden entschieden verlegen erwachsen gesund')
const participleVerb = function (terms, world) {
  const setTag = world.methods.one.setTag
  getClauses(terms).forEach((clause) => {
    const n = clause.length
    if (n < 3) {
      return
    }
    const isHaben = (term) => haben.has(term.normal) && term.tags.has('Verb')
    let aux = clause.slice(0, -1).find(isHaben)
    let term = clause[n - 1]
    // the verbs swap, in a clause that hangs off another one
    if (isHaben(term)) {
      aux = term
      term = clause[n - 2]
    }
    if (!aux || !isLower(term) || !participleShape.test(term.normal) || notParticiple.has(term.normal)) {
      return
    }
    // 'sie hat ein Zimmer [reserviert]' is spelled like 'sie reserviert ein Zimmer'
    const isPresent = term.tags.has('PresentTense') && term.tags.has('ThirdPerson') && /t$/.test(term.normal)
    if (!term.tags.has('Adjective') && !isPresent) {
      return
    }
    // 'haben' is the only other verb
    if (clause.some((t) => t !== aux && t !== term && isVerb(t))) {
      return
    }
    term.tags.clear()
    setTag([term], ['Verb', 'Participle', 'PastTense'], world, false, 'haben-participle')
    setTag([aux], 'Auxiliary', world, false, 'haben-participle')
  })
}

// 'der Schlüssel, [den] du suchst, liegt hier' - the verb is at the end of a relative clause
const relative = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const prev = terms[i - 1]
    const next = terms[i + 1]
    if (!prev || !next || !relatives.has(term.normal) || !term.tags.has('Determiner')) {
      return
    }
    // 'das Haus, [in] dem wir wohnen'
    let head = prev
    if (prev.tags.has('Preposition') && terms[i - 2] && !boundary.test(prev.post || '')) {
      head = terms[i - 2]
    }
    if (!/,/.test(head.post || '') || !head.tags.has('Noun') || boundary.test(term.post || '')) {
      return
    }
    let end = i
    while (end < terms.length - 1 && !boundary.test(terms[end].post || '')) {
      end += 1
    }
    // 'das ist gut' has its verb second
    if (end < i + 2 && !next.tags.has('Verb')) {
      return
    }
    if (!isVerb(terms[end]) || next.tags.has('Verb')) {
      return
    }
    // 'es regnet, die Kinder schlafen.' is two sentences - but 'der Mann, der Kinder mag, lacht' goes on
    const goesOn = end < terms.length - 1
    if (isNoun(next) && !goesOn) {
      return
    }
    term.tags.clear()
    setTag([term], 'Pronoun', world, false, 'relative-pronoun')
  })
}

// 'bis' before a whole clause is 'until' - 'wir spielen, [bis] es dunkel wird'
const bisClause = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const prev = terms[i - 1]
    const next = terms[i + 1]
    if (term.normal !== 'bis' || !term.tags.has('Preposition') || !next) {
      return
    }
    if (prev && !/,/.test(prev.post || '')) {
      return
    }
    let end = i
    while (end < terms.length - 1 && !boundary.test(terms[end].post || '')) {
      end += 1
    }
    const hasSubject = (next.tags.has('Noun') && !next.tags.has('Date')) || next.tags.has('Determiner') || next.tags.has('Possessive')
    if (end < i + 2 || !isVerb(terms[end]) || !hasSubject) {
      return
    }
    term.tags.clear()
    setTag([term], 'Conjunction', world, false, 'bis-clause')
  })
}

// 'die Reise war lang und [anstrengend]' - a present-participle beside an adjective is one too
const coordinated = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const and = terms[i - 1]
    const before = terms[i - 2]
    if (!before || !isLower(term) || !term.tags.has('Participle') || !term.tags.has('PresentTense')) {
      return
    }
    if (/^(und|oder|aber)$/.test(and.normal) && before.tags.has('Adjective')) {
      term.tags.clear()
      setTag([term], 'Adjective', world, false, 'adj-and-participle')
    }
  })
}

// an adjective with no ending, before another adjective, says how - 'die [frisch] gewaschene Wäsche', '[hell] beleuchtet'
const beforeAdjective = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const next = terms[i + 1]
    if (!next || !term.tags.has('Adjective') || inflected.test(term.normal) || boundary.test(term.post || '')) {
      return
    }
    if (!next.tags.has('Adjective') || !isLower(next)) {
      return
    }
    // 'hell [beleuchtet]', 'wirklich [spannend]'
    let found = participleShape.test(next.normal) || /end$/.test(next.normal)
    // 'frisch [gewaschene] Wäsche'
    if (!found && inflected.test(next.normal)) {
      let k = i + 1
      while (terms[k] && terms[k].tags.has('Adjective') && !boundary.test(terms[k].post || '')) {
        k += 1
      }
      found = Boolean(terms[k]) && isNoun(terms[k]) && isUpper(terms[k])
    }
    if (found) {
      term.tags.clear()
      setTag([term], 'Adverb', world, false, 'adj-before-adj')
    }
  })
}

// an amount of something - '[viel] Geld', '[wenig] Zeit'
// - and '[mehr] Wasser', '[weniger] Zeit', '[genug] Brot', '[etwas] Milch', whatever they were tagged
const amounts = toSet('viel wenig')
const moreOrLess = toSet('mehr weniger genug etwas')
const quantifier = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const next = terms[i + 1]
    const isAmount = (amounts.has(term.normal) && term.tags.has('Adverb')) || moreOrLess.has(term.normal)
    if (!next || !isAmount || boundary.test(term.post || '')) {
      return
    }
    if (isNoun(next) && isUpper(next) && !next.tags.has('Date')) {
      term.tags.clear()
      setTag([term], 'Determiner', world, false, 'amount-noun')
      return
    }
    // 'sie ist [etwas] müde' is 'a little'
    if (term.normal === 'etwas' && term.tags.has('Pronoun') && isLower(next) && (next.tags.has('Adjective') || next.tags.has('Adverb'))) {
      term.tags.clear()
      setTag([term], 'Adverb', world, false, 'etwas-adjective')
    }
  })
}

// the prefix of a separable verb, at the end of its clause - 'wir laden Freunde [ein]', 'wir sehen abends [fern]'
const prefixes = new Set([
  'ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fest', 'fort', 'her', 'heraus', 'hervor', 'hin', 'hinzu', 'los', 'mit', 'nach', 'nieder',
  'vor', 'voraus', 'weg', 'weiter', 'zu', 'zurecht', 'zurück', 'zusammen', 'zuteil', 'um', 'durch', 'über', 'unter',
])
const separated = function (terms, world) {
  const setTag = world.methods.one.setTag
  getClauses(terms).forEach((clause) => {
    const last = clause[clause.length - 1]
    const str = last.normal
    const isPrefix = (prefixes.has(str) && last.tags.has('Preposition')) || (str === 'ein' && last.tags.has('Determiner')) || str === 'fern' || str === 'zurück'
    if (!isPrefix || clause.length < 2 || last.tags.has('Particle')) {
      return
    }
    // it needs a finite verb to belong to - but not 'er ist zurück'
    // - and a modal keeps the prefix on its infinitive - 'ich will dich einladen'
    const verbs = clause.slice(0, -1).filter((term) => term.tags.has('Verb') && !term.tags.has('Participle'))
    if (verbs.length === 0 || verbs.every(isLinking) || verbs.some((term) => term.tags.has('Modal'))) {
      return
    }
    last.tags.clear()
    setTag([last], 'Particle', world, false, 'separated-prefix')
  })
}

// an inflected adjective that the lexicon reads as a verb - 'ich kaufe [frische] Brötchen', 'einen [alten] Freund'
const inflectedAdjective = function (terms, world) {
  const lexicon = world.model.one.lexicon
  const setTag = world.methods.one.setTag
  // which clause is each word in
  const clauseOf = new Map()
  getClauses(terms).forEach((clause) => clause.forEach((term) => clauseOf.set(term, clause)))
  // 'den' was taken for a pronoun, before a 'verb' - '[den] kranken Jungen'
  const toArticle = (prev, term, next) => {
    if (articles.has(prev.implicit || prev.normal) && prev.tags.has('Pronoun') && next && isNoun(next) && isUpper(next) && !boundary.test(term.post || '')) {
      prev.tags.clear()
      setTag([prev], 'Determiner', world, false, 'article-adjective')
    }
  }
  terms.forEach((term, i) => {
    const prev = terms[i - 1]
    const next = terms[i + 1]
    const beforeNoun = Boolean(next) && isNoun(next) && isUpper(next) && !boundary.test(term.post || '')
    // the first word of a sentence - '[Dunkle] Wolken ziehen auf', '[Frische] Luft ist gesund'
    if (!prev) {
      if (beforeNoun && term.tags.has('Verb') && inflected.test(term.normal) && isAdjectiveForm(term.normal, lexicon)) {
        term.tags.clear()
        setTag([term], 'Adjective', world, false, 'first-adjective-noun')
      }
      return
    }
    if (!isLower(term) || !inflected.test(term.normal) || boundary.test(prev.post || '')) {
      return
    }
    const isVerbForm = term.tags.has('Verb') && !term.tags.has('Modal') && !term.tags.has('Auxiliary') && !term.tags.has('Particle')
    if (!isVerbForm || linking.has(term.normal) || haben.has(term.normal)) {
      return
    }
    const known = isAdjectiveForm(term.normal, lexicon)
    // the clause has its verb already - 'wenn man [frische] Kräuter hinzufügt', 'wie [lange] dauert es?'
    if (known && (beforeNoun || (term.tags.has('FirstPerson') && /e$/.test(term.normal)))) {
      const others = (clauseOf.get(term) || []).filter((t) => t !== term && isVerb(t))
      if (others.length > 0) {
        term.tags.clear()
        setTag([term], 'Adjective', world, false, 'adjective-not-verb')
        toArticle(prev, term, next)
        return
      }
    }
    // the second of two noun-phrases has no verb of its own - 'frische Brezeln und [süße] Kuchen'
    // - but 'ich koche und [süße] den Tee' has no noun before its 'und'
    const before = terms[i - 2]
    if (known && beforeNoun && /^(und|oder|sowie)$/.test(prev.normal) && before && isNoun(before) && !boundary.test(before.post || '')) {
      const earlier = terms.slice(0, i - 1).some((t) => isVerb(t))
      if (earlier) {
        term.tags.clear()
        setTag([term], 'Adjective', world, false, 'second-noun-phrase')
        return
      }
    }
    // 'einen [alten] freund', 'die [schnellen]'
    // (the article may be the second half of 'im' or 'zum')
    // - but 'wir müssen das [kühlen]' is still a verb
    if (known && articles.has(prev.implicit || prev.normal) && (beforeNoun || !term.tags.has('Infinitive'))) {
      term.tags.clear()
      setTag([term], 'Adjective', world, false, 'article-adjective')
      toArticle(prev, term, next)
      return
    }
    // right before a noun, in a clause that has its verb already - 'sie isst [frische] Brötchen'
    if (!next || !isNoun(next) || !isUpper(next) || boundary.test(term.post || '')) {
      return
    }
    let hasVerb = false
    for (let k = i - 1; k >= 0 && !boundary.test(terms[k].post || '') && !terms[k].tags.has('Conjunction'); k -= 1) {
      hasVerb = hasVerb || (terms[k].tags.has('Verb') && !terms[k].tags.has('Modal') && !terms[k].tags.has('Auxiliary'))
    }
    const afterModifier = prev.tags.has('Adjective') || prev.tags.has('Preposition') || prev.normal === 'zu'
    if (hasVerb || (known && afterModifier)) {
      term.tags.clear()
      setTag([term], 'Adjective', world, false, 'verb-adjective-noun')
      toArticle(prev, term, next)
    }
  })
}

// 'ein [bisschen] Hunger' counts the noun, and 'warte ein [bisschen]' is an adverb
const bisschen = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const next = terms[i + 1]
    if (term.normal !== 'bisschen' || isUpper(term)) {
      return
    }
    const hasNoun = next && isNoun(next) && !boundary.test(term.post || '')
    term.tags.clear()
    setTag([term], hasNoun ? 'Determiner' : 'Adverb', world, false, 'ein-bisschen')
  })
}

// german nouns and names are capitalized - so a lower-case one, in a properly-written sentence, is something else
const degree = toSet('sehr zu so ganz ziemlich recht total echt wirklich besonders etwas kaum extrem unglaublich relativ')
const lowerCase = function (terms, world) {
  const lexicon = world.model.one.lexicon
  const setTag = world.methods.one.setTag
  if (!terms[0]) {
    return
  }
  // a sentence typed without its capitals gives us less to go on
  const strict = isUpper(terms[0])
  const toAdjective = (term, reason) => {
    term.tags.clear()
    setTag([term], 'Adjective', world, false, reason)
  }
  // 'sie sind sehr [reich]' - the last word, after a linking-verb and its adverbs
  const isPredicate = (i) => {
    const next = terms[i + 1]
    const isLast = !next || boundary.test(terms[i].post || '') || next.tags.has('Conjunction')
    if (!isLast) {
      return false
    }
    let k = i - 1
    while (k > 0 && (terms[k].tags.has('Adverb') || terms[k].tags.has('Negative')) && !boundary.test(terms[k - 1].post || '')) {
      k -= 1
    }
    return k < i && isVerb(terms[k]) && isLinking(terms[k]) && !boundary.test(terms[k].post || '')
  }
  terms.forEach((term, i) => {
    if (i === 0 || !isLower(term)) {
      return
    }
    const prev = terms[i - 1]
    const next = terms[i + 1]
    const sameClause = !boundary.test(prev.post || '')
    // 'der Garten ist [klein]' is not Frau Klein
    if (term.tags.has('Person') || term.tags.has('ProperNoun')) {
      // 'das ist anna' may be a name, but 'der garten ist klein' is not a surname
      if (strict || (term.tags.has('LastName') && !term.tags.has('FirstName') && isPredicate(i))) {
        toAdjective(term, 'lowercase-name')
      }
      return
    }
    if (!strict) {
      // 'sie sind sehr [reich]' - but 'er ist lehrer' is still a noun
      if (isNoun(term) && !term.tags.has('Date') && !term.tags.has('Value') && degree.has(prev.normal) && sameClause && isPredicate(i)) {
        toAdjective(term, 'lowercase-predicate')
      }
      return
    }
    // 'sie hat [lange] Haare', 'ich habe [lange] gewartet' is not 'ich lange'
    if (term.tags.has('Verb') && term.tags.has('FirstPerson') && /e$/.test(term.normal) && sameClause && prev.tags.has('Verb')) {
      if (toArray(lexicon[term.normal.replace(/e$/, '')]).includes('Adjective')) {
        toAdjective(term, 'verb-verb-adj')
      }
      return
    }
    // 'laut' with nothing to be 'according to' - 'die Stadt ist [laut]', 'sie haben [laut] gelacht'
    if (term.normal === 'laut' && term.tags.has('Preposition')) {
      if (!next || boundary.test(term.post || '') || !(next.tags.has('Determiner') || next.tags.has('Noun') || next.tags.has('Adjective') || next.tags.has('Value'))) {
        toAdjective(term, 'laut-adj')
      }
      return
    }
    if (!isNoun(term) || term.tags.has('Date') || term.tags.has('Value')) {
      return
    }
    // 'ein [alter] Freund', 'einen [grünen] Salat'
    const before = prev.tags.has('Determiner') || prev.tags.has('Possessive') || prev.tags.has('Adjective') || prev.tags.has('Preposition')
    if (before && sameClause && next && isNoun(next) && isUpper(next) && inflected.test(term.normal) && term.normal !== 'bisschen') {
      toAdjective(term, 'lowercase-prenominal')
      return
    }
    // 'sie sind sehr [reich]'
    if (isPredicate(i)) {
      toAdjective(term, 'lowercase-predicate')
    }
  })
}

// 'das' with no noun to point at is a pronoun - 'ist [das] dein Hund?', 'wie viel kostet [das]?'
const demonstratives = new Set(['das', 'dies', 'dieses'])
const pronouns = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    if (!demonstratives.has(term.normal) || !term.tags.has('Determiner')) {
      return
    }
    const next = terms[i + 1]
    const isLast = !next || /[,;:!?–]/.test(term.post || '')
    let isPronoun = isLast || next.tags.has('Determiner') || next.tags.has('Possessive')
    // 'ich finde das [gut]', 'ich mag das nicht so gern' - but not 'ich nehme das alte'
    if (!isPronoun && !(next.tags.has('Adjective') && inflected.test(next.normal))) {
      let k = i + 1
      const describes = (t) => t.tags.has('Adjective') || t.tags.has('Adverb') || t.tags.has('Negative')
      while (terms[k] && describes(terms[k]) && !boundary.test(terms[k - 1].post || '')) {
        k += 1
      }
      const end = terms[k]
      const stops = !end || boundary.test(terms[k - 1].post || '') || end.tags.has('Verb') || end.tags.has('Conjunction') || end.tags.has('Preposition')
      isPronoun = k > i + 1 && stops
    }
    if (isPronoun) {
      term.tags.clear()
      setTag([term], 'Pronoun', world, false, 'das-pronoun')
    }
  })
}

// 'ich gebe [ihr] Blumen' - the noun is the thing given, so 'ihr' is who gets it
const giving = new Set([
  'gebe', 'gibst', 'gibt', 'geben', 'gebt', 'gab', 'gaben', 'schenke', 'schenkst', 'schenkt', 'schenken', 'schenkte', 'schenkten',
  'zeige', 'zeigst', 'zeigt', 'zeigen', 'zeigte', 'zeigten', 'bringe', 'bringst', 'bringt', 'bringen', 'brachte', 'brachten',
  'schicke', 'schickst', 'schickt', 'schicken', 'schickte', 'schickten', 'kaufe', 'kaufst', 'kauft', 'kaufen', 'kaufte', 'kauften',
  'leihe', 'leihst', 'leiht', 'leihen', 'lieh', 'liehen', 'erzähle', 'erzählst', 'erzählt', 'erzählen', 'erzählte', 'erzählten',
  'schreibe', 'schreibst', 'schreibt', 'schreiben', 'schrieb', 'schrieben',
])
// verbs that hand something over, so there is someone to get it
const transfer = /^(geb|gib|gab|schenk|bring|brach|schick|kauf|leih|lieh)/
const yourVerb = toSet('habt seid wollt könnt müsst dürft sollt wisst mögt werdet wart hattet')
const objectStart = toSet('den dem einen einem diesen diesem')
const dativeIhr = function (terms, world) {
  const setTag = world.methods.one.setTag
  const toPronoun = (term) => {
    term.tags.clear()
    setTag([term], 'Pronoun', world, false, 'dative-ihr')
  }
  terms.forEach((term, i) => {
    const prev = terms[i - 1]
    const next = terms[i + 1]
    if (term.normal !== 'ihr' || !term.tags.has('Possessive') || !prev || !next || !isNoun(next)) {
      return
    }
    // a verb that can only be about 'you all' - 'habt [ihr] Hunger?'
    if (yourVerb.has(prev.normal) || (prev.tags.has('SecondPersonPlural') && !prev.tags.has('ThirdPerson') && !prev.tags.has('Imperative'))) {
      toPronoun(term)
      return
    }
    // 'ihr' is never possessive before a plural or a feminine noun - that is 'ihre Blumen', 'ihre Katze'
    if (next.tags.has('Plural') || next.tags.has('FemaleNoun')) {
      toPronoun(term)
      return
    }
    // the subject is already there, so the noun is an object - 'ich gebe [ihr] Blumen'
    const subject = terms[i - 2]
    if (!prev.tags.has('Verb') || !subject || !(subject.tags.has('Noun') || subject.tags.has('Pronoun'))) {
      return
    }
    // 'den Kuchen isst ihr Bruder'
    let start = i - 2
    while (start > 0 && !boundary.test(terms[start - 1].post || '')) {
      start -= 1
    }
    if (objectStart.has(terms[start].normal)) {
      return
    }
    // a masculine object would be 'ihren Kuchen'
    if (next.tags.has('MaleNoun')) {
      toPronoun(term)
      return
    }
    // a neuter noun could be either - 'sie zeigt ihr Zimmer', 'ich gebe ihr Geld'
    const isEnd = !terms[i + 2] || boundary.test(next.post || '')
    if (next.tags.has('NeuterNoun')) {
      if (transfer.test(prev.normal) && isEnd && subject.normal !== 'sie') {
        toPronoun(term)
      }
      return
    }
    // not 'ich gebe ihr Buch zurück'
    if (giving.has(prev.normal) && isEnd) {
      toPronoun(term)
    }
  })
}

// 'zu' before a description is 'too' - 'zu heiß', 'zu früh', 'zu viel'
const quantity = new Set(['viel', 'viele', 'wenig', 'wenige', 'sehr', 'oft', 'lange'])
const tooMuch = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    const next = terms[i + 1]
    if (term.normal !== 'zu' || !term.tags.has('Preposition') || !next || /[,;:!?–]/.test(term.post || '')) {
      return
    }
    if (!next.tags.has('Adjective') && !next.tags.has('Adverb')) {
      return
    }
    // 'zu großen Teilen'
    const after = terms[i + 2]
    const hasNoun = after && isNoun(after) && !/[,;:!?–]/.test(next.post || '')
    if (hasNoun && !quantity.has(next.normal)) {
      return
    }
    term.tags.clear()
    setTag([term], 'Adverb', world, false, 'zu-too')
  })
}

// an adjective that describes how something is done, not what something is like - 'das Fleisch brät [langsam]'
const adverbial = function (terms, world) {
  const setTag = world.methods.one.setTag
  getClauses(terms).forEach((clause) => {
    const verbs = clause.filter(isVerb)
    if (verbs.length === 0) {
      return
    }
    const copular = isCopular(clause)
    const isShine = verbs.some((term) => scheinen.has(term.normal))
    clause.forEach((term, i) => {
      if (!term.tags.has('Adjective')) {
        return
      }
      if (copular && !(isShine && brightness.has(term.normal))) {
        return
      }
      // 'sie fühlt sich [müde]', 'ich finde das [gut]'
      if (!copular && isPredicative(clause, i)) {
        return
      }
      // 'der [alte]', 'das [Gute]'
      const prev = clause[i - 1]
      if (prev && (prev.tags.has('Determiner') || prev.tags.has('Possessive'))) {
        return
      }
      // 'sie hat [lange] Haare', 'ein [schöner] alter Baum'
      let k = i + 1
      while (clause[k] && clause[k].tags.has('Adjective')) {
        k += 1
      }
      if (clause[k] && isNoun(clause[k]) && inflected.test(term.normal)) {
        return
      }
      term.tags.clear()
      setTag([term], 'Adverb', world, false, 'adverbial-adj')
    })
  })
}

const context = function (doc) {
  const world = doc.world
  doc.docs.forEach((terms) => {
    unknownVerb(terms, world)
    participleVerb(terms, world)
    bisClause(terms, world)
    separated(terms, world)
    inflectedAdjective(terms, world)
    bisschen(terms, world)
    lowerCase(terms, world)
    relative(terms, world)
    pronouns(terms, world)
    dativeIhr(terms, world)
    tooMuch(terms, world)
    quantifier(terms, world)
    coordinated(terms, world)
    beforeAdjective(terms, world)
    adverbial(terms, world)
  })
}
export default context
