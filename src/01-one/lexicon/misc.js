// hand-set tags for core function words.
// these win over the packed lexicon and the conjugation expansion.
export default {
  // question words
  'wo': 'QuestionWord',// where
  'woher': 'QuestionWord',//where  from
  'wohin': 'QuestionWord',//where  to
  'wann': 'QuestionWord',// when
  'was': 'QuestionWord',// what
  'wer': 'QuestionWord',// who
  'wie': 'QuestionWord',// how
  'warum': 'QuestionWord',// why
  'wieso': 'QuestionWord',// how come
  'weshalb': 'QuestionWord',// for what reason
  'weswegen': 'QuestionWord',// for what reason
  'wem': 'QuestionWord',// to whom
  'wen': 'QuestionWord',// whom
  'wessen': 'QuestionWord',// whose
  'wieviel': 'QuestionWord',// how much
  'wieviele': 'QuestionWord',// how many
  'womit': 'QuestionWord',// with what
  'wofür': 'QuestionWord',// for what
  'wovon': 'QuestionWord',// of what
  'woran': 'QuestionWord',// on what
  'worauf': 'QuestionWord',// on what
  'worüber': 'QuestionWord',// about what
  'wozu': 'QuestionWord',// what for
  'wodurch': 'QuestionWord',// by what
  'wogegen': 'QuestionWord',// against what
  'wonach': 'QuestionWord',// after what
  'worin': 'QuestionWord',// in what
  'woraus': 'QuestionWord',// out of what
  // 'welcher' is a determiner here - it becomes a QuestionWord at the start of a question, in the postTagger
  'achte': 'TextOrdinal',

  // adverbs of direction and amount
  'her': 'Adverb',
  'hin': 'Adverb',
  'herein': 'Adverb',
  'heraus': 'Adverb',
  'hinein': 'Adverb',
  'hinaus': 'Adverb',
  'herum': 'Adverb',
  'zurück': 'Adverb',
  'genug': 'Adverb',
  'bisschen': 'Adverb',
  'mehr': 'Adverb',
  'weniger': 'Adverb',
  // 'darin' is 'in it', more than it is a name
  'darin': 'Adverb',
  // a weekday, like the other six - it is also in our list of masculine nouns
  'dienstag': 'WeekDay',
  // 'fern' is far-away, more than it is a name
  'fern': 'Adjective',
  // present-participles that are adjectives in their own right
  'fließend': 'Adjective',
  'dringend': 'Adjective',
  'spannend': 'Adjective',
  'wütend': 'Adjective',
  'hervorragend': 'Adjective',
  'ausreichend': 'Adjective',
  'entscheidend': 'Adjective',
  'bedeutend': 'Adjective',
  'abwesend': 'Adjective',
  'anwesend': 'Adjective',

  // negation
  'nicht': ['Adverb', 'Negative'],
  'nein': ['Negative', 'Expression'],
  'kein': ['Determiner', 'Negative'],
  'keine': ['Determiner', 'Negative'],
  'keinem': ['Determiner', 'Negative'],
  'keinen': ['Determiner', 'Negative'],
  'keiner': ['Determiner', 'Negative'],
  'keines': ['Determiner', 'Negative'],

  // demonstrative determiners
  'dieser': 'Determiner',
  'diese': 'Determiner',
  'dieses': 'Determiner',
  'diesem': 'Determiner',
  'diesen': 'Determiner',
  'jener': 'Determiner',
  'jene': 'Determiner',
  'jenes': 'Determiner',
  'jenem': 'Determiner',
  'jenen': 'Determiner',

  // quantifier determiners
  'jeder': 'Determiner',
  'jede': 'Determiner',
  'jedes': 'Determiner',
  'jedem': 'Determiner',
  'jeden': 'Determiner',
  'mancher': 'Determiner',
  'manche': 'Determiner',
  'manches': 'Determiner',
  'manchem': 'Determiner',
  'manchen': 'Determiner',
  'solcher': 'Determiner',
  'solche': 'Determiner',
  'solches': 'Determiner',
  'solchem': 'Determiner',
  'solchen': 'Determiner',
  'welcher': 'Determiner',
  'welche': 'Determiner',
  'welches': 'Determiner',
  'welchem': 'Determiner',
  'welchen': 'Determiner',
  'alle': 'Determiner',
  'allen': 'Determiner',
  'aller': 'Determiner',
  'beide': 'Determiner',
  'beiden': 'Determiner',
  'viele': 'Determiner',
  'vielen': 'Determiner',
  'vieler': 'Determiner',
  'mehrere': 'Determiner',
  'mehreren': 'Determiner',
  'wenige': 'Determiner',
  'wenigen': 'Determiner',
  'einige': 'Determiner',
  'einigen': 'Determiner',
  'einiger': 'Determiner',
  // 'the same' - 'dieselben Augen'
  'derselbe': 'Determiner',
  'dieselbe': 'Determiner',
  'dasselbe': 'Determiner',
  'denselben': 'Determiner',
  'demselben': 'Determiner',
  'derselben': 'Determiner',
  'desselben': 'Determiner',
  'dieselben': 'Determiner',

  // greetings and interjections
  'hallo': 'Expression',// hello
  'hi': 'Expression',
  'hey': 'Expression',
  'servus': 'Expression',
  'moin': 'Expression',
  'tschüss': 'Expression',// bye
  'tschüs': 'Expression',
  'tschau': 'Expression',
  'ciao': 'Expression',
  'ade': 'Expression',
  'danke': 'Expression',// thanks - 'ich danke dir' is caught by the homograph-verb pass
  'dankeschön': 'Expression',
  'bitteschön': 'Expression',
  'bitte': 'Expression',// please — far more common than 'ich bitte'
  'ja': 'Expression',// yes - mid-clause 'ja' is put back to an adverb, in the postTagger
  'jawohl': 'Expression',
  'okay': 'Expression',
  'ok': 'Expression',
  'entschuldigung': 'Expression',// sorry - 'die Entschuldigung' is caught by the titlecase pass
  'verzeihung': 'Expression',
  'ach': 'Expression',
  'oh': 'Expression',
  'aha': 'Expression',
  'hm': 'Expression',
  'naja': 'Expression',
  'tja': 'Expression',
  'oje': 'Expression',
  'aua': 'Expression',
  'autsch': 'Expression',
  'hurra': 'Expression',
  'juhu': 'Expression',
  'prost': 'Expression',
  'pfui': 'Expression',
  'igitt': 'Expression',
  'hoppla': 'Expression',
  // 'guten Morgen', 'auf Wiedersehen' are tagged in the postTagger - their nouns are titlecased

  // today, tomorrow, yesterday
  'heute': 'Date',
  'morgen': 'Date',// tomorrow — 'Morgen' (morning) is caught by the titlecase pass
  'gestern': 'Date',
  'übermorgen': 'Date',
  'vorgestern': 'Date',

  // common adverbs/particles the lexicon mis-tags
  'etwas': 'Pronoun',// something
}
