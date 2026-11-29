import tagImperatives from './imperative.js'
import homographVerbs from './homograph-verb.js'
import participleAdjectives from './participle-adjective.js'
import context from './context.js'

// these are run in order - each list is one sweep of the document, and a function is one step.
// all the rules in a list look at the same tags, so a rule that needs the result of another one goes in a later list.

const separablePrefixes = '(ab|an|auf|aus|bei|ein|fest|fort|her|heraus|hervor|hin|hinzu|los|mit|nach|nieder|vor|voraus|weg|weiter|zu|zurecht|zurück|zusammen|zuteil)'

// 'ja' inside a clause is a particle, not a 'yes' - 'das ist ja schön'
const jaParticle = function (doc) {
  doc.match('ja').forEach(m => {
    const before = m.before('.$')
    if (before.found && !/[,;:!.–-]/.test(before.post())) {
      m.tag('Adverb', 'ja-particle')
    }
  })
}

// greetings of two words - 'Guten Morgen!', 'Auf Wiedersehen'
const greetings = ['guten (morgen|tag|abend)', 'gute nacht', 'auf wiedersehen']
const tagGreetings = function (doc) {
  greetings.forEach(str => {
    doc.match(str).forEach(m => {
      // 'an einem guten Tag'
      if (!m.before('(#Determiner|#Preposition|#Possessive|#Pronoun)$').found) {
        m.unTag('Preposition', 'greeting').tag('Expression', 'greeting')
      }
    })
  })
}

// 'am Morgen', 'jeden Morgen' is the morning, and only 'morgen' is tomorrow
const morgenDate = function (doc) {
  doc.docs.forEach(terms => {
    terms.forEach((term, i) => {
      if (term.text !== 'Morgen' || !term.tags.has('Date')) {
        return
      }
      // at the start of a sentence it is capitalized either way - 'Morgen fahren wir'
      if (i === 0) {
        const next = terms[i + 1]
        const after = terms[i + 2]
        // 'Morgen für Morgen', 'Morgen und Abend'
        const isRepeat = next && after && next.normal === 'für' && after.normal === 'morgen'
        const isList = next && after && /^(und|oder)$/.test(next.normal) && /^[A-ZÄÖÜ]/.test(after.text) && after.tags.has('Noun') && !after.tags.has('Date')
        if (!isRepeat && !isList) {
          return
        }
      }
      term.tags.delete('Date')
      term.tags.add('Noun')
    })
  })
}

// a separable verb-prefix, at the end of the clause - 'ich stehe um sieben Uhr auf'
const separablePrefix = function (doc) {
  doc.match('#Verb * [#Preposition]$', 0).match(separablePrefixes).tag('Particle', 'separable-prefix')
}

// rules for one word, by the word or tag on either side of it - these are in ../leftRight
const leftRight = function (doc) {
  const { methods, model } = doc.world
  // each clause, between the commas
  const clauses = methods.two.quickSplit(doc.docs)
  methods.two.leftRight(clauses, model.two.leftRight, doc.world)
}

export default [
  [
    // eine as 1 or the
    { match: 'eine #Value', tag: 'TextValue', reason: 'eine-value' },
    // 6.30 Uhr
    { match: '#Value uhr', tag: 'Time', reason: 'time-Uhr' },
    // a value before a currency is money - '12,5 Euro'
    { match: '[#Value] #Currency', group: 0, tag: 'Money', reason: 'value-currency' },
    // 'welcher' at the start of a question - 'Welche Farbe magst du?', 'In welcher Stadt wohnst du?'
    { match: '^#Preposition? [(welcher|welche|welches|welchem|welchen)]', group: 0, tag: 'QuestionWord', reason: 'welche-question' },
  ],
  jaParticle,
  // 'Guten Morgen!', 'Auf Wiedersehen'
  tagGreetings,
  morgenDate,
  [
    // prenominal possessive is a determiner - 'mein Bruder', 'seine kleine Schwester'
    // 'sein' is also 'to be', and 'ihr' is also a pronoun - so these two are only possessive before a noun
    { match: '[(mein|dein|sein|ihr|unser|euer)] #Adjective? #Noun', group: 0, tag: ['Determiner', 'Possessive'], reason: 'possessive-det' },
    // a verb between a determiner and a noun is an inflected adjective - 'das schnelle Auto'
    { match: '#Determiner [(#Verb && !#Infinitive && /e[nrsm]?$/)] (#Noun && !#Pronoun)', group: 0, tag: 'Adjective', reason: 'det-adj-noun' },
  ],
  [
    { match: '[#Possessive] #Adjective? #Noun', group: 0, tag: 'Determiner', reason: 'possessive-det' },
  ],
  [
    // 'weiß' beside a pronoun is wissen, not white - 'das weiß ich'
    { match: '[weiß] #Pronoun', group: 0, tag: 'PresentTense', reason: 'weiß-pronoun' },
    { match: '#Pronoun [weiß]', group: 0, tag: 'PresentTense', reason: 'pronoun-weiß' },
  ],
  // 'das ist gut', 'mit einer Million Menschen'
  leftRight,
  [
    // modal verbs - the infinitive goes to the end of the clause:
    // dürfen (may), können (can), mögen (like), müssen (must), sollen (should), wollen (want)
    { match: '[{dürfen}] * #Infinitive', group: 0, tag: 'Modal', reason: 'dürfen-verb' },
    { match: '[{können}] * #Infinitive', group: 0, tag: 'Modal', reason: 'können-verb' },
    { match: '[{mögen}] * #Infinitive', group: 0, tag: 'Modal', reason: 'mögen-verb' },
    { match: '[{müssen}] * #Infinitive', group: 0, tag: 'Modal', reason: 'müssen-verb' },
    { match: '[{sollen}] * #Infinitive', group: 0, tag: 'Modal', reason: 'sollen-verb' },
    { match: '[{wollen}] * #Infinitive', group: 0, tag: 'Modal', reason: 'wollen-verb' },
  ],
  [
    // auxiliary + participle at the end of the clause (Satzklammer):
    // 'sie hat gestern ein Buch gelesen', 'er ist nach Hause gegangen'
    { match: '[{haben}] * #Participle', group: 0, tag: 'Auxiliary', reason: 'haben-participle' },
    { match: '[{haben}] * #Infinitive', group: 0, tag: 'Auxiliary', reason: 'haben-infinitive' },
  ],
  // 'die Tür ist geschlossen' - a participle that is a predicate adjective
  participleAdjectives,
  [
    // (the possessive 'sein' is a determiner)
    { match: '[{sein}] * #Participle', group: 0, notIf: '^#Determiner', tag: 'Auxiliary', reason: 'sein-participle' },
    // werden + participle is the passive - 'das Buch wird gelesen'
    { match: '[{werden}] * #Participle', group: 0, tag: 'Auxiliary', reason: 'werden-passive' },
  ],
  [
    // werden + infinitive is the future tense - 'wir werden nach Berlin fahren'
    { match: '[{werden}] * #Infinitive', group: 0, tag: 'Auxiliary', reason: 'werden-future' },
  ],
  // 'Geh nach Hause!', 'Gib mir das Buch.'
  tagImperatives,
  // 'er [brach] sein Versprechen', 'ich [bitte] dich'
  homographVerbs,
  // 'ich stehe um sieben Uhr auf'
  separablePrefix,
  // 'sie [strickt]', 'wir laden sie [ein]', 'er ist [klein]', 'er fährt [langsam]'
  context,
]
