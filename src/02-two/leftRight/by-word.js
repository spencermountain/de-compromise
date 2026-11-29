// rules for one word, by the word or tag on either side of it.
// '_' is our word - '_ million -> #TextValue' means 'before the word "million", tag this as a TextValue'
// the syntax is in ./README.md
export default {
  // 'mit [einer] Million Menschen' - it is the number one, not 'a'
  einer: ['_ (million|milliarde|billion|billiarde) -> #TextValue'],

  // 'am [besten]', 'am [liebsten]' - the superlative adverb, after 'an dem'
  'besten|liebsten|meisten|schnellsten|schönsten': ['dem _ -> #Adverb'],
  // '[Liebe] Grüße', '[Liebe] Anna' - a greeting, not 'lieben' - but 'Liebe deinen Nächsten!'
  liebe: ['^ _ #Noun -> #Adjective'],
  // 'als ich [jung] war' - but 'Herr Jung'
  jung: ['(#Pronoun|sehr|zu|so|noch) _ -> #Adjective'],
  // '[trotz] des Regens', '[wegen] des Wetters'
  'trotz|wegen': ['_ (#Determiner|#Possessive|#Noun) -> #Preposition'],
  // 'ein [paar] Tage'
  paar: ['ein _ -> #Determiner'],

  // '[statt] des Autos', and '[statt] zu arbeiten'
  'statt|anstatt': ['_ (#Determiner|#Possessive|#Noun) -> #Preposition', '_ zu -> #Conjunction'],
  // '[während] des Tages' - but 'während der Mann schlief'
  während: ['_ (des|eines|meines|deines|seines|ihres|unseres|dieses) -> #Preposition'],
  // 'die Musik ist [laut]' - but 'laut dem Bericht'
  laut: ['_ $ -> #Adjective', '(sehr|zu|so|ganz) _ -> #Adjective'],
  // 'es ist [schade]', '[schade] um das Geld' - not 'schaden'
  schade: ['(ist|war|wäre|wie|sehr|zu) _ -> #Adjective', '^ _ (um|dass) -> #Adjective'],
}
