import test from 'tape'
import nlp from '../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[hmm/tagger] '

// one sentence per line, with one base tag for each term, and an english translation
// - a pronoun is a Noun, and every verb form is Vb (auxiliary, modal, infinitive, participle)
// - a separated verb-particle is Vb too - 'Er ruft sie [an]'
// - 'im', 'am', 'zum', 'ins' are two terms (in + dem) - so {Prep,Det}
// - 'nicht' is Negative, but 'kein' is a Det, and 'nie', 'nichts', 'niemand' are Adv/Noun
// - 'mein', 'dein', 'sein' are Poss
// - 'heute', 'morgen', 'gestern', weekdays and months are Date
// - an adjective used as an adverb is Adv - 'Er fährt [langsam]'
// level 2 adds:
// - a relative pronoun is a Noun - 'der Mann, [der] dort steht'
// - 'zu' before an infinitive is one term, and Prep - 'den Müll vor die Tür [zu] stellen'
// - 'zur', 'vom', 'beim', 'ans', 'aufs' are two terms too - so {Prep,Det}
// - a quantifier before its noun is Det - 'viele Autos', 'alle Kinder', 'mehrere Bäume', 'viel Geld'
// - an ordinal is Val - 'im [dritten] Stock'
const spec = `
`

test('tagger:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
