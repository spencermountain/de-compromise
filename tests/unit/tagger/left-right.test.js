import test from 'tape'
import nlp from '../../_lib.js'
import { compile } from '../../../src/02-two/leftRight/_lib.js'
const here = '[left-right] '
nlp.verbose(false)

// rules for one word - ./src/02-two/leftRight/by-word.js
test('by-word:', function (t) {
  const arr = [
    ['mit einer Million Menschen', '#TextValue million'],
    ['mit einer Frau', 'mit #Determiner frau'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('by-word, more:', function (t) {
  const arr = [
    ['das ist am besten', '#Adverb$'],
    ['Liebe Grüße', '^#Adjective #Noun'],
    ['Liebe Anna', '^#Adjective'],
    ['Liebe deinen Nächsten!', '^#Imperative'],
    ['ich liebe dich', 'ich #Verb'],
    ['als ich jung war', 'ich #Adjective'],
    ['trotz des Regens', '^#Preposition'],
    ['wegen des Wetters', '^#Preposition'],
    ['ein paar Tage', 'ein #Determiner tage'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// each of these fails without its rule
test('proven rules:', function (t) {
  const arr = [
    ['statt des Autos', '^#Preposition'],
    ['statt zu arbeiten', '^#Conjunction zu'],
    ['anstatt zu gehen', '^#Conjunction zu'],
    ['während des Tages', '^#Preposition'],
    ['die Musik ist laut', 'ist #Adjective'],
    ['es ist schade', 'ist #Adjective'],
    ['schade um das Geld', '^#Adjective um'],
    ['laut dem Bericht', '^#Preposition'],
    ['während er schlief', '^#Conjunction'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// rules for a tag - ./src/02-two/leftRight/by-tag.js
test('by-tag:', function (t) {
  const arr = [
    ['das ist gut', '^#Pronoun ist'],
    ['alle außer ihm', '^#Pronoun außer'],
    ['das Haus ist groß', '^#Determiner haus'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('a broken rule throws:', function (t) {
  const rule = compile({ 'foo|bar': ['^mit _ (b|#Noun)$ -> #Adverb | !#Adjective'] }).bar[0]
  t.deepEqual(rule.actions, [{ tag: 'Adverb' }, { unTag: 'Adjective' }], here + 'actions')
  t.equal(rule.start, 1, here + 'start')
  t.equal(rule.end, 1, here + 'end')
  t.throws(() => compile({ foo: ['a _ #Adverb'] }), here + 'no arrow')
  t.throws(() => compile({ foo: ['a b _ -> #Adverb'] }), here + 'two words before')
  t.throws(() => compile({ foo: ['a -> #Adverb'] }), here + 'no target')
  t.throws(() => compile({ foo: ['a _ -> Adverb'] }), here + 'no hash')
  t.end()
})

test('quickSplit:', function (t) {
  const split = str => {
    const doc = nlp(str)
    return doc.methods.two.quickSplit(doc.docs)
  }
  t.equal(split('Ich komme, wenn ich kann').length, 2, here + 'two clauses')
  // a list of adjectives is one clause
  t.equal(split('ein großes, altes Haus').length, 1, here + 'adjectives')
  t.end()
})
