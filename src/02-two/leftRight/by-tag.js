// rules for any word that has this tag, by the word or tag on either side of it.
// '_' is our word - '_ #Verb -> #Pronoun' means 'before a Verb, tag this as a Pronoun'
// the syntax is in ./README.md
export default {
  '#Determiner': [
    // a determiner with no noun after it is a pronoun - '[das] ist gut', '[alle] außer ihm'
    '_ (#Verb|#Preposition) -> #Pronoun',
  ],
}
