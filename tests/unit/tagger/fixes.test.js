import test from 'tape'
import nlp from '../../_lib.js'
const here = '[fixes] '

test('verb-noun homographs', function (t) {
  let doc = nlp('Wir essen Pizza')
  t.equal(doc.match('#Verb').text(), 'essen', here + 'lowercase essen is a verb')
  doc = nlp('Das Essen ist fertig')
  t.ok(nlp('Das Essen ist fertig').match('Essen').has('#Noun'), here + 'capitalized Essen is a noun')
  t.equal(nlp('Er fragt mich').match('#Verb').text(), 'fragt', here + 'fragen is a verb')
  t.end()
})

test('function words', function (t) {
  t.ok(nlp('Das weiß ich nicht').match('nicht').has('#Negative'), here + 'nicht is negative')
  t.ok(nlp('Ich habe keine Zeit').match('keine').has('#Determiner'), here + 'keine is a determiner')
  t.ok(nlp('Ich habe keine Zeit').match('keine').has('#Negative'), here + 'keine is negative')
  t.ok(nlp('Die Sonne scheint aber es ist kalt').match('aber').has('#Conjunction'), here + 'aber is a conjunction')
  t.ok(nlp('Er bleibt obwohl es regnet').match('obwohl').has('#Conjunction'), here + 'obwohl is a conjunction')
  t.ok(nlp('Ich gehe morgen in die Schule').match('morgen').has('#Date'), here + 'morgen is a date')
  t.ok(nlp('Ich stehe jeden Morgen auf').match('Morgen').has('#Noun'), here + 'Morgen is a noun')
  t.ok(nlp('Ich sehe dieses Haus').match('dieses').has('#Determiner'), here + 'dieses is a determiner')
  t.ok(nlp('Er kommt jeden Tag').match('jeden').has('#Determiner'), here + 'jeden is a determiner')
  t.end()
})

test('possessive determiners', function (t) {
  let doc = nlp('Mein Bruder arbeitet hier')
  t.ok(doc.match('mein').has('#Determiner'), here + 'prenominal mein is a determiner')
  doc = nlp('von meinem Rücken')
  t.ok(doc.match('meinem').has('#Possessive'), here + 'meinem keeps #Possessive')
  t.ok(doc.match('meinem').has('#Determiner'), here + 'meinem is a determiner')
  t.end()
})

test('german word-order - auxiliaries', function (t) {
  let doc = nlp('Sie hat gestern ein Buch gelesen')
  t.ok(doc.match('hat').has('#Auxiliary'), here + 'hat ... participle is auxiliary')
  t.ok(doc.match('gelesen').has('#Participle'), here + 'gelesen is a participle')
  doc = nlp('Wir werden nächste Woche nach Berlin fahren')
  t.ok(doc.match('werden').has('#Auxiliary'), here + 'werden ... infinitive is future auxiliary')
  doc = nlp('Er ist nach Hause gegangen')
  t.ok(doc.match('ist').has('#Auxiliary'), here + 'ist ... participle is auxiliary')
  doc = nlp('Das Buch wird gelesen')
  t.ok(doc.match('wird').has('#Auxiliary'), here + 'wird ... participle is passive auxiliary')
  doc = nlp('Er hat sein Buch gelesen')
  t.ok(doc.match('sein').has('#Determiner'), here + 'possessive sein is not an auxiliary')
  t.end()
})

test('inflected adjective between determiner and noun', function (t) {
  let doc = nlp('das schnelle Auto')
  t.ok(doc.match('schnelle').has('#Adjective'), here + 'schnelle is an adjective')
  doc = nlp('Das las Peter')
  t.ok(doc.match('las').has('#Verb'), here + 'las stays a verb')
  doc = nlp('Die spielen Fußball')
  t.ok(doc.match('spielen').has('#Verb'), here + 'spielen stays a verb')
  t.end()
})

test('weiß as wissen', function (t) {
  t.ok(nlp('Das weiß ich nicht').match('weiß').has('#Verb'), here + 'weiß beside pronoun is a verb')
  t.ok(nlp('Das Kleid ist weiß').match('weiß').has('#Adjective'), here + 'weiß stays an adjective')
  t.end()
})

test('separable verb prefix', function (t) {
  let doc = nlp('Ich stehe jeden Morgen um sieben Uhr auf')
  t.ok(doc.match('auf').has('#Particle'), here + 'clause-final auf is a particle')
  doc = nlp('Er macht die Tür zu')
  t.ok(doc.match('zu').has('#Particle'), here + 'clause-final zu is a particle')
  doc = nlp('Wir gehen in die Schule')
  t.ok(doc.match('in').has('#Preposition'), here + 'in stays a preposition')
  t.end()
})

test('irregular conjugations', function (t) {
  const conj = (w) => nlp(w).verbs().conjugate()[0] || {}
  t.equal(conj('sein').pastParticiple, 'gewesen', here + 'sein → gewesen')
  t.equal(conj('sein').presentTense.first, 'bin', here + 'sein → bin')
  t.equal(conj('werden').pastParticiple, 'geworden', here + 'werden → geworden')
  t.equal(conj('haben').subjunctive2.first, 'hätte', here + 'haben → hätte')
  t.equal(conj('wissen').pastTense.first, 'wusste', here + 'wissen → wusste')
  t.equal(conj('wissen').pastParticiple, 'gewusst', here + 'wissen → gewusst')
  t.equal(conj('müssen').presentTense.first, 'muss', here + 'müssen → muss')
  t.equal(conj('müssen').pastTense.first, 'musste', here + 'müssen → musste')
  t.equal(conj('mögen').subjunctive2.first, 'möchte', here + 'mögen → möchte')
  t.equal(conj('denken').pastTense.first, 'dachte', here + 'denken → dachte')
  t.equal(conj('bringen').pastParticiple, 'gebracht', here + 'bringen → gebracht')
  t.equal(conj('lesen').pastParticiple, 'gelesen', here + 'lesen → gelesen')
  t.equal(conj('geben').pastParticiple, 'gegeben', here + 'geben → gegeben')
  t.equal(conj('Wir essen Pizza').pastParticiple, 'gegessen', here + 'essen → gegessen')
  // prefixed irregulars
  t.equal(conj('verstehen').pastParticiple, 'verstanden', here + 'verstehen → verstanden')
  t.equal(conj('aufstehen').pastParticiple, 'aufgestanden', here + 'aufstehen → aufgestanden')
  t.equal(conj('vergeben').pastParticiple, 'vergeben', here + 'vergeben → vergeben')
  t.equal(conj('erkennen').pastTense.first, 'erkannte', here + 'erkennen → erkannte')
  t.end()
})

test('modal tagging', function (t) {
  t.ok(nlp('Ich möchte einen Kaffee bestellen').match('möchte').has('#Modal'), here + 'möchte is a modal')
  t.ok(nlp('Kannst du mir helfen?').match('kannst').has('#Modal'), here + 'kannst is a modal')
  t.end()
})

test('noun api', function (t) {
  t.equal(nlp('der Hund').nouns().toPlural().text(), 'Hunde', here + 'toPlural Hund')
  t.equal(nlp('das Haus').nouns().toPlural().text(), 'Häuser', here + 'toPlural Haus (umlaut)')
  t.equal(nlp('der Mann').nouns().toPlural().text(), 'Männer', here + 'toPlural Mann (umlaut)')
  t.equal(nlp('die Hunde').nouns().toSingular().text(), 'Hund', here + 'toSingular Hunde')
  t.equal(nlp('die Männer').nouns().toSingular().text(), 'Mann', here + 'toSingular Männer')
  const obj = nlp('der Hund').nouns().conjugate()[0] || {}
  t.equal(obj.plural, 'hunde', here + 'nouns().conjugate() plural')
  t.equal(obj.singular, 'hund', here + 'nouns().conjugate() singular')
  t.ok(nlp('Die Kinder spielen').match('Kinder').has('#Plural'), here + 'Kinder tagged plural')
  t.end()
})

test('adjectives that describe the subject or object', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  // reflexive, resultative and depictive adjectives are not adverbs
  has('Sie fühlt sich müde', 'müde', '#Adjective')
  has('Er streicht die Wand weiß', 'weiß', '#Adjective')
  has('Er hat die Wand weiß gestrichen', 'weiß', '#Adjective')
  has('Sie hält das Zimmer sauber', 'sauber', '#Adjective')
  has('Sie lässt die Tür offen', 'offen', '#Adjective')
  has('Der Kaffee macht mich wach', 'wach', '#Adjective')
  has('Wir essen gern warm', 'warm', '#Adjective')
  // 'finden' only describes an object that is there
  has('Ich finde das gut', 'gut', '#Adjective')
  has('Ich finde das gut', 'das', '#Pronoun')
  has('Sie findet den Film langweilig', 'langweilig', '#Adjective')
  has('Er findet schnell den Weg', 'schnell', '#Adverb')
  // how something is done is still an adverb
  has('Er macht das gut', 'gut', '#Adverb')
  has('Sie macht ihre Arbeit schnell', 'schnell', '#Adverb')
  has('Das Essen schmeckt gut', 'gut', '#Adverb')
  t.end()
})

test('inflected adjectives that look like verbs', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Ich kaufe frische Brötchen', 'frische', '#Adjective')
  has('Er fährt zu schnellen Autos', 'schnellen', '#Adjective')
  has('Er hört laute Musik', 'laute', '#Adjective')
  has('Der Arzt untersucht den kranken Jungen', 'kranken', '#Adjective')
  has('Der Arzt untersucht den kranken Jungen', 'den', '#Determiner')
  has('er hat einen alten freund', 'alten', '#Adjective')
  // the first verb of a clause is left alone
  has('Wir kaufen Brot', 'kaufen', '#Verb')
  has('Kaufen Sie Brot?', 'kaufen', '#Verb')
  t.end()
})

test('lower-case sentences', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('sie sind sehr reich', 'reich', '#Adjective')
  has('er ist klein', 'klein', '#Adjective')
  t.end()
})

test('an unknown word after a noun is not always a verb', function (t) {
  t.notOk(nlp('Der Film interessant.').has('#Verb'), here + 'interessant is not a verb')
  t.notOk(nlp('Das Kind intelligent.').has('#Verb'), here + 'intelligent is not a verb')
  t.ok(nlp('Das Schiff verlässt den Hafen').match('verlässt').has('#Verb'), here + 'verlässt is still a verb')
  t.end()
})

test('ihr - possessive, dative, or you-all', function (t) {
  const has = (str, tag) => t.ok(nlp(str).match('ihr').has(tag), here + `ihr is ${tag} in '${str}'`)
  has('Ich gebe ihr Blumen', '#Pronoun')
  has('Er schenkt ihr Schokolade', '#Pronoun')
  has('Ich gebe ihr Geld', '#Pronoun')
  has('Habt ihr Hunger?', '#Pronoun')
  has('Sie zeigt ihr Zimmer', '#Possessive')
  has('Ich sehe ihr Haus', '#Possessive')
  has('Den Kuchen isst ihr Bruder', '#Possessive')
  has('Ihr Bruder studiert Medizin', '#Possessive')
  t.end()
})

test('ein bisschen', function (t) {
  t.ok(nlp('Ich habe ein bisschen Hunger').match('bisschen').has('#Determiner'), here + 'bisschen before a noun')
  t.ok(nlp('Warte ein bisschen').match('bisschen').has('#Adverb'), here + 'bisschen alone')
  t.ok(nlp('Er ist ein bisschen müde').match('bisschen').has('#Adverb'), here + 'bisschen before an adjective')
  t.end()
})

test('Morgen at the start of a sentence', function (t) {
  t.ok(nlp('Morgen fahren wir nach Berlin').match('^morgen').has('#Date'), here + 'tomorrow')
  t.ok(nlp('Morgen ist Montag').match('^morgen').has('#Date'), here + 'tomorrow is monday')
  t.notOk(nlp('Morgen für Morgen geht er joggen').match('^morgen').has('#Date'), here + 'morning after morning')
  t.notOk(nlp('Morgen und Abend sind kühl').match('^morgen').has('#Date'), here + 'morning and evening')
  t.end()
})

test('relative pronouns', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Der Schlüssel, den du suchst, liegt hier', 'den', '#Pronoun')
  has('Die Wohnung, die wir gemietet haben, ist klein', 'die', '#Pronoun')
  has('Der Mann, der dort steht, ist mein Bruder', '[der] dort', '#Pronoun')
  has('Der Mann, der Kinder mag, lacht laut', '[der] kinder', '#Pronoun')
  has('Das Haus, in dem wir wohnen, ist alt', 'dem', '#Pronoun')
  // a main clause has its verb second
  has('Es regnet, die Kinder schlafen', 'die', '#Determiner')
  has('Ich kaufe Äpfel, die Birnen kauft mein Bruder', 'die', '#Determiner')
  t.end()
})

test('inflected adjectives', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Wir ziehen nächsten Monat um', 'nächsten', '#Adjective')
  has('Nächstes Jahr reisen wir nach Wien', 'nächstes', '#Adjective')
  has('Sie fragt nach einem Handy mit guter Kamera', 'guter', '#Adjective')
  has('Dunkle Wolken ziehen über die Berge', 'dunkle', '#Adjective')
  has('Frische Luft ist gesund', 'frische', '#Adjective')
  has('Es schmeckt besser, wenn man frische Kräuter nimmt', 'frische', '#Adjective')
  has('Der Koch schneidet die frischen Zwiebeln', 'die', '#Determiner')
  has('Er ärgert sich über den lauten Lärm', 'den', '#Determiner')
  // these are still verbs
  has('Ich kühle das Bier', 'kühle', '#Verb')
  has('Ich reiche dir das Salz', 'reiche', '#Verb')
  has('Er will das Zimmer kühlen', 'kühlen', '#Verb')
  t.end()
})

test('lange is long, not langen', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Wie lange dauert die Fahrt?', 'lange', '#Adverb')
  has('Du solltest die Nudeln nicht zu lange kochen', 'lange', '#Adverb')
  has('Du solltest die Nudeln nicht zu lange kochen', 'zu', '#Adverb')
  has('Meine Augen brennen, wenn ich lange am Bildschirm arbeite', 'lange', '#Adverb')
  has('Sie hat lange Haare', 'lange', '#Adjective')
  t.end()
})

test('an adjective that says how', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Die frisch gewaschene Wäsche hängt draußen', 'frisch', '#Adverb')
  has('Die Gassen sind abends hell beleuchtet', 'hell', '#Adverb')
  has('Die Gassen sind abends hell beleuchtet', 'abends', '#Adverb')
  has('Nach der Arbeit kaufe ich schnell frischen Käse', 'schnell', '#Adverb')
  has('Du solltest täglich frisches Obst essen', 'täglich', '#Adverb')
  has('Du solltest täglich frisches Obst essen', 'frisches', '#Adjective')
  has('Sie hört dabei leise Musik', 'dabei', '#Adverb')
  has('Sie möchte später Medizin studieren', 'später', '#Adverb')
  t.end()
})

test('participles and unknown verbs at the end of a clause', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Er hat seiner Frau einen Ring geschenkt', 'geschenkt', '#Participle')
  has('Sie hat keinen Hunger, weil sie spät gefrühstückt hat', 'gefrühstückt', '#Participle')
  has('Sie hat ein Zimmer reserviert', 'reserviert', '#Participle')
  has('Das Geschäft, das du meinst, hat geschlossen', 'meinst', '#Verb')
  has('Weil meine Eltern arbeiten, passt die Oma auf uns auf', 'passt', '#Verb')
  // not a participle
  has('Er hat das Essen bereit', 'bereit', '#Adjective')
  has('Sie ist bekannt und beliebt', 'beliebt', '#Adjective')
  has('Er hat Hunger und bestellt eine Pizza', 'bestellt', '#PresentTense')
  t.end()
})

test('small words, by their clause', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Sie rührt die Soße mit einem Löffel um', 'um', '#Particle')
  has('Die Sonne geht unter', 'unter', '#Particle')
  has('Wir gehen durch den Park', 'durch', '#Preposition')
  has('Wir spielen, bis es dunkel wird', 'bis', '#Conjunction')
  has('Wir warten bis morgen', 'bis', '#Preposition')
  has('Sie tanzt zweimal pro Woche', 'pro', '#Preposition')
  has('Die Reise war lang und anstrengend', 'anstrengend', '#Adjective')
  has('Sie hat dieselben Augen', 'dieselben', '#Determiner')
  has('Er spielt jeden Dienstag Tennis', 'dienstag', '#Date')
  t.end()
})

test('amounts and ordinals', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Er kocht mit viel Knoblauch', 'viel', '#Determiner')
  has('Ich habe wenig Zeit', 'wenig', '#Determiner')
  has('Er arbeitet viel', 'viel', '#Adverb')
  has('Das ist viel besser', 'viel', '#Adverb')
  has('Die Wohnung liegt im dritten Stock', 'dritten', '#Ordinal')
  has('Sie fährt mit dem ersten Zug', 'ersten', '#Ordinal')
  has('Wir achten auf die Kinder', 'achten', '#Verb')
  t.equal(nlp('im dritten Stock').numbers().toNumber().all().text(), 'im 3. Stock', here + 'dritten → 3.')
  t.end()
})

test('an article inside a contraction', function (t) {
  const doc = nlp('Wir schwimmen im kühlen Fluss')
  t.ok(doc.match('kühlen').has('#Adjective'), here + 'kühlen is an adjective after im')
  t.notOk(doc.has('#Pronoun #Adjective'), here + 'the article in im is not a pronoun')
  t.end()
})

test('more and less of something', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Ich soll mehr Wasser trinken', 'mehr', '#Determiner')
  has('Er hat weniger Zeit', 'weniger', '#Determiner')
  has('Wir haben genug Brot', 'genug', '#Determiner')
  has('Ich brauche etwas Zeit', 'etwas', '#Determiner')
  has('Du musst mehr schlafen', 'mehr', '#Adverb')
  has('Das kostet weniger', 'weniger', '#Adverb')
  has('Du schläfst nicht genug', 'genug', '#Adverb')
  has('Sie ist etwas müde', 'etwas', '#Adverb')
  has('Ich habe etwas gesehen', 'etwas', '#Pronoun')
  t.end()
})

test('the second of two noun-phrases', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Der Bäcker verkauft frische Brezeln und süße Kuchen', 'süße', '#Adjective')
  has('Er trinkt Kaffee und süße Milch', 'süße', '#Adjective')
  has('Ich koche und süße den Tee', 'süße', '#Verb')
  t.end()
})

test('a command from a word we do not know', function (t) {
  const has = (str, word, tag) => t.ok(nlp(str).match(word).has(tag), here + `'${word}' is ${tag} in '${str}'`)
  has('Zeig mir das Foto.', 'zeig', '#Verb')
  has('Bring mir den Schlüssel.', 'bring', '#Verb')
  has('Liebe Grüße aus Berlin.', 'liebe', '#Adjective')
  has('Statt des Autos nehme ich das Rad.', 'statt', '#Preposition')
  t.end()
})
