// lines that have been fixed, moved here from tests/_hmm/tagger.hmm.js by `pnpm spec:promote`
import test from 'tape'
import nlp from '../../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[tagger/spec] '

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
# at home
Ich stehe um sechs Uhr auf. {Noun,Vb,Prep,Val,Noun,Vb} # I get up at six o'clock.
Die Küche ist sauber. {Det,Noun,Vb,Adj} # The kitchen is clean.
Wir wohnen in einem kleinen Haus. {Noun,Vb,Prep,Det,Adj,Noun} # We live in a small house.
Er räumt sein Zimmer auf. {Noun,Vb,Poss,Noun,Vb} # He tidies up his room.
Das Wohnzimmer ist sehr groß. {Det,Noun,Vb,Adv,Adj} # The living room is very big.
Sie putzt das Badezimmer. {Noun,Vb,Det,Noun} # She cleans the bathroom.
Mein Bett ist bequem. {Poss,Noun,Vb,Adj} # My bed is comfortable.
Die Schlüssel liegen auf dem Tisch. {Det,Noun,Vb,Prep,Det,Noun} # The keys are on the table.
Du schließt das Fenster. {Noun,Vb,Det,Noun} # You close the window.
Wir sehen am Abend fern. {Noun,Vb,Prep,Det,Noun,Vb} # We watch television in the evening.
Ich wasche das Geschirr. {Noun,Vb,Det,Noun} # I wash the dishes.
Er macht das Licht an. {Noun,Vb,Det,Noun,Vb} # He turns on the light.
Sie gießt die Blumen. {Noun,Vb,Det,Noun} # She waters the flowers.
Der Wecker klingelt zu früh. {Det,Noun,Vb,Adv,Adv} # The alarm clock rings too early.
Die Tür ist offen. {Det,Noun,Vb,Adj} # The door is open.
Der Garten ist klein, aber schön. {Det,Noun,Vb,Adj,Conj,Adj} # The garden is small but pretty.
Ich putze mir die Zähne. {Noun,Vb,Noun,Det,Noun} # I brush my teeth.
Sie zieht sich schnell an. {Noun,Vb,Noun,Adv,Vb} # She gets dressed quickly.
Wir essen in der Küche. {Noun,Vb,Prep,Det,Noun} # We eat in the kitchen.
Der Kühlschrank ist leer. {Det,Noun,Vb,Adj} # The fridge is empty.
Die Wände sind weiß. {Det,Noun,Vb,Adj} # The walls are white.
Sie streichen die Decke. {Noun,Vb,Det,Noun} # They are painting the ceiling.
Das Sofa ist neu. {Det,Noun,Vb,Adj} # The sofa is new.
Ich sauge den Teppich. {Noun,Vb,Det,Noun} # I vacuum the carpet.
Sie macht jeden Morgen ihr Bett. {Noun,Vb,Det,Noun,Poss,Noun} # She makes her bed every morning.
Die Heizung funktioniert gut. {Det,Noun,Vb,Adv} # The heating works well.
Du machst die Lampe aus. {Noun,Vb,Det,Noun,Vb} # You turn off the lamp.
Wir mieten eine Wohnung. {Noun,Vb,Det,Noun} # We rent an apartment.
Die Treppe ist schmal. {Det,Noun,Vb,Adj} # The staircase is narrow.
Der Nachbar klopft an die Tür. {Det,Noun,Vb,Prep,Det,Noun} # The neighbour knocks on the door.
Er repariert den Wasserhahn. {Noun,Vb,Det,Noun} # He fixes the tap.
Die Katze schläft unter dem Stuhl. {Det,Noun,Vb,Prep,Det,Noun} # The cat sleeps under the chair.
Ich gehe spät ins Bett. {Noun,Vb,Adv,Prep,Det,Noun} # I go to bed late.
Die Vorhänge sind grün. {Det,Noun,Vb,Adj} # The curtains are green.
Das Haus hat einen großen Keller. {Det,Noun,Vb,Det,Adj,Noun} # The house has a big basement.
Der Hund liegt vor dem Ofen. {Det,Noun,Vb,Prep,Det,Noun} # The dog lies in front of the stove.
Sie hängt die Wäsche auf. {Noun,Vb,Det,Noun,Vb} # She hangs up the laundry.
Das Bild hängt an der Wand. {Det,Noun,Vb,Prep,Det,Noun} # The picture hangs on the wall.
Wir decken den Tisch. {Noun,Vb,Det,Noun} # We set the table.
Der Müll steht vor der Tür. {Det,Noun,Vb,Prep,Det,Noun} # The garbage is in front of the door.

# food and cooking
Ich schneide die Zwiebeln. {Noun,Vb,Det,Noun} # I chop the onions.
Sie kocht eine Suppe. {Noun,Vb,Det,Noun} # She cooks a soup.
Das Brot ist frisch. {Det,Noun,Vb,Adj} # The bread is fresh.
Wir trinken einen Orangensaft. {Noun,Vb,Det,Noun} # We drink an orange juice.
Er isst einen Apfel. {Noun,Vb,Det,Noun} # He eats an apple.
Die Suppe ist zu heiß. {Det,Noun,Vb,Adv,Adj} # The soup is too hot.
Du magst Schokolade. {Noun,Vb,Noun} # You like chocolate.
Die Tomaten sind reif. {Det,Noun,Vb,Adj} # The tomatoes are ripe.
Sie isst einen grünen Salat. {Noun,Vb,Det,Adj,Noun} # She eats a green salad.
Dieser Käse schmeckt gut. {Det,Noun,Vb,Adv} # This cheese tastes good.
Wir bestellen eine Pizza. {Noun,Vb,Det,Noun} # We order a pizza.
Der Kellner bringt die Speisekarte. {Det,Noun,Vb,Det,Noun} # The waiter brings the menu.
Ich mische Mehl und Zucker. {Noun,Vb,Noun,Conj,Noun} # I mix flour and sugar.
Der Ofen ist heiß. {Det,Noun,Vb,Adj} # The oven is hot.
Sie probieren den roten Wein. {Noun,Vb,Det,Adj,Noun} # They taste the red wine.
Das Fleisch brät langsam. {Det,Noun,Vb,Adv} # The meat roasts slowly.
Du trinkst deinen Kaffee ohne Zucker. {Noun,Vb,Poss,Noun,Prep,Noun} # You drink your coffee without sugar.
Sie kauft Obst auf dem Markt. {Noun,Vb,Noun,Prep,Det,Noun} # She buys fruit at the market.
Das Essen war lecker. {Det,Noun,Vb,Adj} # The meal was tasty.
Er schält die Kartoffeln. {Noun,Vb,Det,Noun} # He peels the potatoes.
Die Butter schmilzt in der Pfanne. {Det,Noun,Vb,Prep,Det,Noun} # The butter melts in the pan.
Ich esse lieber Fisch. {Noun,Vb,Adv,Noun} # I prefer to eat fish.
Die Bäckerin verkauft Brötchen. {Det,Noun,Vb,Noun} # The baker sells bread rolls.
Die Kinder lieben Eis. {Det,Noun,Vb,Noun} # The children love ice cream.
Sie gießt die Milch in eine Schüssel. {Noun,Vb,Det,Noun,Prep,Det,Noun} # She pours the milk into a bowl.
Der Reis ist fertig. {Det,Noun,Vb,Adj} # The rice is ready.
Wir essen um acht Uhr. {Noun,Vb,Prep,Val,Noun} # We eat at eight o'clock.
Der Koch backt einen Kuchen. {Det,Noun,Vb,Det,Noun} # The cook bakes a cake.
Er isst zu schnell. {Noun,Vb,Adv,Adv} # He eats too fast.
Ich trinke ein Glas Milch. {Noun,Vb,Det,Noun,Noun} # I drink a glass of milk.
Das Restaurant ist voll. {Det,Noun,Vb,Adj} # The restaurant is full.
Wir teilen einen Nachtisch. {Noun,Vb,Det,Noun} # We share a dessert.
Der Tee ist noch warm. {Det,Noun,Vb,Adv,Adj} # The tea is still warm.
Die Soße ist zu salzig. {Det,Noun,Vb,Adv,Adj} # The sauce is too salty.
Das Gemüse ist frisch. {Det,Noun,Vb,Adj} # The vegetables are fresh.
Meine Oma kocht jeden Sonntag. {Poss,Noun,Vb,Det,Date} # My grandma cooks every Sunday.
Wir haben großen Hunger. {Noun,Vb,Adj,Noun} # We are very hungry.
Er trinkt ein kaltes Bier. {Noun,Vb,Det,Adj,Noun} # He drinks a cold beer.
Die Wurst liegt im Kühlschrank. {Det,Noun,Vb,Prep,Det,Noun} # The sausage is in the fridge.
Sie frühstückt mit ihrer Schwester. {Noun,Vb,Prep,Poss,Noun} # She has breakfast with her sister.

# work
Ich arbeite in einem Büro. {Noun,Vb,Prep,Det,Noun} # I work in an office.
Sie schreibt eine E-Mail. {Noun,Vb,Det,Noun} # She writes an email.
Der Chef unterschreibt den Vertrag. {Det,Noun,Vb,Det,Noun} # The boss signs the contract.
Wir haben eine wichtige Besprechung. {Noun,Vb,Det,Adj,Noun} # We have an important meeting.
Die Sekretärin druckt das Dokument. {Det,Noun,Vb,Det,Noun} # The secretary prints the document.
Du schreibst einen Bericht. {Noun,Vb,Det,Noun} # You write a report.
Die Mitarbeiter kommen früh. {Det,Noun,Vb,Adv} # The employees come early.
Mein Kollege ist krank. {Poss,Noun,Vb,Adj} # My colleague is sick.
Sie sucht eine neue Stelle. {Noun,Vb,Det,Adj,Noun} # She is looking for a new job.
Die Firma stellt zehn Leute ein. {Det,Noun,Vb,Val,Noun,Vb} # The company is hiring ten people.
Ich beende das Projekt morgen. {Noun,Vb,Det,Noun,Date} # I finish the project tomorrow.
Der Kunde wartet auf eine Antwort. {Det,Noun,Vb,Prep,Det,Noun} # The customer is waiting for an answer.
Er verdient ein gutes Gehalt. {Noun,Vb,Det,Adj,Noun} # He earns a good salary.
Der Computer ist kaputt. {Det,Noun,Vb,Adj} # The computer is broken.
Sie leitet ein kleines Team. {Noun,Vb,Det,Adj,Noun} # She leads a small team.
Du machst eine Pause. {Noun,Vb,Det,Noun} # You take a break.
Der Chef spricht mit den Arbeitern. {Det,Noun,Vb,Prep,Det,Noun} # The boss talks with the workers.
Die Fabrik baut Autos. {Det,Noun,Vb,Noun} # The factory builds cars.
Sie hat am Montag einen Termin. {Noun,Vb,Prep,Det,Date,Det,Noun} # She has an appointment on Monday.
Wir arbeiten diese Woche viel. {Noun,Vb,Det,Noun,Adv} # We are working a lot this week.
Der Briefträger bringt die Post. {Det,Noun,Vb,Det,Noun} # The mail carrier brings the mail.
Die Krankenschwester pflegt die Kranken. {Det,Noun,Vb,Det,Noun} # The nurse cares for the sick.
Der Bäcker steht sehr früh auf. {Det,Noun,Vb,Adv,Adv,Vb} # The baker gets up very early.
Sie bauen ein Hochhaus. {Noun,Vb,Det,Noun} # They are building a high-rise.
Die Journalistin stellt eine Frage. {Det,Noun,Vb,Det,Noun} # The journalist asks a question.
Der Mechaniker repariert den Motor. {Det,Noun,Vb,Det,Noun} # The mechanic fixes the engine.
Ich teile mein Büro mit Julia. {Noun,Vb,Poss,Noun,Prep,Noun} # I share my office with Julia.
Der Anwalt verteidigt seinen Mandanten. {Det,Noun,Vb,Poss,Noun} # The lawyer defends his client.
Die Feuerwehr löscht das Feuer. {Det,Noun,Vb,Det,Noun} # The fire department puts out the fire.
Er verkauft Versicherungen. {Noun,Vb,Noun} # He sells insurance.
Du beginnst um neun Uhr. {Noun,Vb,Prep,Val,Noun} # You start at nine o'clock.
Die Ärztin untersucht den Patienten. {Det,Noun,Vb,Det,Noun} # The doctor examines the patient.
Der Lehrer verdient wenig. {Det,Noun,Vb,Adv} # The teacher earns little.
Meine Chefin ist sehr nett. {Poss,Noun,Vb,Adv,Adj} # My boss is very nice.
Wir brauchen einen neuen Drucker. {Noun,Vb,Det,Adj,Noun} # We need a new printer.

# school
Der Schüler öffnet sein Heft. {Det,Noun,Vb,Poss,Noun} # The pupil opens his notebook.
Die Lehrerin schreibt an die Tafel. {Det,Noun,Vb,Prep,Det,Noun} # The teacher writes on the board.
Wir lernen ein Lied. {Noun,Vb,Det,Noun} # We are learning a song.
Du machst deine Hausaufgaben. {Noun,Vb,Poss,Noun} # You do your homework.
Der Unterricht beginnt bald. {Det,Noun,Vb,Adv} # Class starts soon.
Die Schüler heben die Hand. {Det,Noun,Vb,Det,Noun} # The pupils raise their hands.
Sie studiert Medizin. {Noun,Vb,Noun} # She studies medicine.
Ich lese jeden Abend ein Kapitel. {Noun,Vb,Det,Noun,Det,Noun} # I read a chapter every evening.
Die Prüfung ist leicht. {Det,Noun,Vb,Adj} # The exam is easy.
Er vergisst immer seinen Stift. {Noun,Vb,Adv,Poss,Noun} # He always forgets his pen.
Die Bibliothek ist ruhig. {Det,Noun,Vb,Adj} # The library is quiet.
Wir wiederholen die Vokabeln. {Noun,Vb,Det,Noun} # We review the vocabulary.
Der Lehrer korrigiert die Arbeiten. {Det,Noun,Vb,Det,Noun} # The teacher marks the papers.
Du verstehst die Regel. {Noun,Vb,Det,Noun} # You understand the rule.
Die Kinder malen einen Baum. {Det,Noun,Vb,Det,Noun} # The children paint a tree.
Sie liest ein Gedicht vor. {Noun,Vb,Det,Noun,Vb} # She reads a poem aloud.
Mein Sohn lernt lesen. {Poss,Noun,Vb,Vb} # My son is learning to read.
Die Glocke läutet um zwölf Uhr. {Det,Noun,Vb,Prep,Val,Noun} # The bell rings at twelve o'clock.
Sie spielen auf dem Schulhof. {Noun,Vb,Prep,Det,Noun} # They play in the schoolyard.
Ich suche ein Wort im Wörterbuch. {Noun,Vb,Det,Noun,Prep,Det,Noun} # I look up a word in the dictionary.
Die Schule ist im August geschlossen. {Det,Noun,Vb,Prep,Det,Date,Adj} # The school is closed in August.
Meine Tochter mag Mathematik. {Poss,Noun,Vb,Noun} # My daughter likes mathematics.
Der Direktor begrüßt die Eltern. {Det,Noun,Vb,Det,Noun} # The principal greets the parents.
Wir hören eine Geschichte. {Noun,Vb,Det,Noun} # We listen to a story.
Du stellst eine gute Frage. {Noun,Vb,Det,Adj,Noun} # You ask a good question.
Die Studentin macht Notizen. {Det,Noun,Vb,Noun} # The student takes notes.
Er besteht die Prüfung. {Noun,Vb,Det,Noun} # He passes the exam.
Die Aufgabe ist lang und schwer. {Det,Noun,Vb,Adj,Conj,Adj} # The assignment is long and hard.
Die Stifte liegen im Mäppchen. {Det,Noun,Vb,Prep,Det,Noun} # The pens are in the pencil case.
Sie spricht drei Sprachen. {Noun,Vb,Val,Noun} # She speaks three languages.

# travel and transport
Wir nehmen den Zug nach Berlin. {Noun,Vb,Det,Noun,Prep,Noun} # We take the train to Berlin.
Das Flugzeug startet um zwölf Uhr. {Det,Noun,Vb,Prep,Val,Noun} # The plane takes off at twelve o'clock.
Sie kauft eine Fahrkarte. {Noun,Vb,Det,Noun} # She buys a ticket.
Der Bus hat Verspätung. {Det,Noun,Vb,Noun} # The bus is delayed.
Ich buche ein Zimmer. {Noun,Vb,Det,Noun} # I book a room.
Er fährt ein altes Auto. {Noun,Vb,Det,Adj,Noun} # He drives an old car.
Die Touristen besuchen den Dom. {Det,Noun,Vb,Det,Noun} # The tourists visit the cathedral.
Du trägst einen schweren Koffer. {Noun,Vb,Det,Adj,Noun} # You carry a heavy suitcase.
Das Schiff verlässt den Hafen. {Det,Noun,Vb,Det,Noun} # The ship leaves the harbour.
Wir überqueren die Grenze. {Noun,Vb,Det,Noun} # We cross the border.
Der Weg ist lang. {Det,Noun,Vb,Adj} # The way is long.
Sie reist oft allein. {Noun,Vb,Adv,Adv} # She often travels alone.
Die Bahn ist voll. {Det,Noun,Vb,Adj} # The train is full.
Sie mieten Fahrräder. {Noun,Vb,Noun} # They rent bicycles.
Ich suche den Bahnhof. {Noun,Vb,Det,Noun} # I am looking for the train station.
Das Hotel liegt am Strand. {Det,Noun,Vb,Prep,Det,Noun} # The hotel is on the beach.
Der Fahrer wartet vor der Tür. {Det,Noun,Vb,Prep,Det,Noun} # The driver waits in front of the door.
Wir wandern zum Dorf. {Noun,Vb,Prep,Det,Noun} # We hike to the village.
Du zeigst deinen Pass. {Noun,Vb,Poss,Noun} # You show your passport.
Der Flug dauert zwei Stunden. {Det,Noun,Vb,Val,Noun} # The flight lasts two hours.
Sie nimmt ein Taxi. {Noun,Vb,Det,Noun} # She takes a taxi.
Die Reisenden warten auf dem Bahnsteig. {Det,Noun,Vb,Prep,Det,Noun} # The travellers wait on the platform.
Er parkt sein Auto. {Noun,Vb,Poss,Noun} # He parks his car.
Die Karte ist in meiner Tasche. {Det,Noun,Vb,Prep,Poss,Noun} # The map is in my bag.
Wir fahren im Sommer nach Italien. {Noun,Vb,Prep,Det,Noun,Prep,Noun} # We are going to Italy in the summer.
Der Reiseleiter spricht Englisch. {Det,Noun,Vb,Noun} # The tour guide speaks English.
Ich besuche Wien im Juni. {Noun,Vb,Noun,Prep,Det,Date} # I am visiting Vienna in June.
Der Lastwagen blockiert die Straße. {Det,Noun,Vb,Det,Noun} # The truck is blocking the street.
Sie kommen heute Abend in Hamburg an. {Noun,Vb,Date,Noun,Prep,Noun,Vb} # They arrive in Hamburg tonight.
Sie steigt an der nächsten Haltestelle aus. {Noun,Vb,Prep,Det,Adj,Noun,Vb} # She gets off at the next stop.
Der Pilot begrüßt die Passagiere. {Det,Noun,Vb,Det,Noun} # The pilot greets the passengers.
Die Reise ist anstrengend. {Det,Noun,Vb,Adj} # The trip is exhausting.
Wir schlafen in einem Zelt. {Noun,Vb,Prep,Det,Noun} # We sleep in a tent.
Der Flughafen ist sehr modern. {Det,Noun,Vb,Adv,Adj} # The airport is very modern.
Mein Koffer ist zu schwer. {Poss,Noun,Vb,Adv,Adj} # My suitcase is too heavy.

# weather and nature
Es schneit seit heute Morgen. {Noun,Vb,Prep,Date,Noun} # It has been snowing since this morning.
Der Himmel ist blau. {Det,Noun,Vb,Adj} # The sky is blue.
Die Wolken sind grau. {Det,Noun,Vb,Adj} # The clouds are grey.
Der Wind ist kalt. {Det,Noun,Vb,Adj} # The wind is cold.
Der Regen fällt auf das Dach. {Det,Noun,Vb,Prep,Det,Noun} # The rain falls on the roof.
Heute ist das Wetter schön. {Date,Vb,Det,Noun,Adj} # The weather is nice today.
Das Gewitter kommt näher. {Det,Noun,Vb,Adv} # The thunderstorm is coming closer.
Der Mond scheint hell. {Det,Noun,Vb,Adv} # The moon shines brightly.
Die Blätter fallen im Herbst. {Det,Noun,Vb,Prep,Det,Noun} # The leaves fall in autumn.
Die Sonne geht früh auf. {Det,Noun,Vb,Adv,Vb} # The sun rises early.
Der Fluss fließt ins Meer. {Det,Noun,Vb,Prep,Det,Noun} # The river flows into the sea.
Die Berge sind hoch. {Det,Noun,Vb,Adj} # The mountains are high.
Ein Vogel fliegt über das Haus. {Det,Noun,Vb,Prep,Det,Noun} # A bird flies over the house.
Der Wald ist dunkel. {Det,Noun,Vb,Adj} # The forest is dark.
Die Sterne leuchten in der Nacht. {Det,Noun,Vb,Prep,Det,Noun} # The stars shine at night.
Im Juli ist es sehr heiß. {Prep,Det,Date,Vb,Noun,Adv,Adj} # It is very hot in July.
Die Bienen mögen Blumen. {Det,Noun,Vb,Noun} # Bees like flowers.
Der Gärtner pflanzt Rosen. {Det,Noun,Vb,Noun} # The gardener plants roses.
Das Gras ist nass. {Det,Noun,Vb,Adj} # The grass is wet.
Das Meer ist heute ruhig. {Det,Noun,Vb,Date,Adj} # The sea is calm today.
Die Kühe stehen auf der Wiese. {Det,Noun,Vb,Prep,Det,Noun} # The cows are standing in the meadow.
Ein Eichhörnchen klettert auf den Baum. {Det,Noun,Vb,Prep,Det,Noun} # A squirrel climbs up the tree.
Der Nebel verdeckt die Straße. {Det,Noun,Vb,Det,Noun} # The fog hides the road.
Der Sturm kommt morgen. {Det,Noun,Vb,Date} # The storm is coming tomorrow.
Die Fische schwimmen im Fluss. {Det,Noun,Vb,Prep,Det,Noun} # The fish swim in the river.
Der Schnee bedeckt die Felder. {Det,Noun,Vb,Det,Noun} # The snow covers the fields.
Die Bäume verlieren ihre Blätter. {Det,Noun,Vb,Poss,Noun} # The trees lose their leaves.
Der Fuchs läuft über den Weg. {Det,Noun,Vb,Prep,Det,Noun} # The fox runs across the path.
Der Winter ist hier lang. {Det,Noun,Vb,Adv,Adj} # Winter is long here.
Der Bauer füttert die Hühner. {Det,Noun,Vb,Det,Noun} # The farmer feeds the chickens.

# health and the body
Ich habe hohes Fieber. {Noun,Vb,Adj,Noun} # I have a high fever.
Der Arzt untersucht das Kind. {Det,Noun,Vb,Det,Noun} # The doctor examines the child.
Sie nimmt ihre Tabletten. {Noun,Vb,Poss,Noun} # She takes her pills.
Er hustet viel. {Noun,Vb,Adv} # He coughs a lot.
Mein Knie ist geschwollen. {Poss,Noun,Vb,Adj} # My knee is swollen.
Du musst mehr schlafen. {Noun,Vb,Adv,Vb} # You must sleep more.
Der Zahnarzt zieht einen Zahn. {Det,Noun,Vb,Det,Noun} # The dentist pulls a tooth.
Wir gehen jeden Tag spazieren. {Noun,Vb,Det,Noun,Vb} # We go for a walk every day.
Die Apotheke ist geöffnet. {Det,Noun,Vb,Adj} # The pharmacy is open.
Sie fühlt sich besser. {Noun,Vb,Noun,Adv} # She feels better.
Sein Arm ist gebrochen. {Poss,Noun,Vb,Adj} # His arm is broken.
Die Kinder sind krank. {Det,Noun,Vb,Adj} # The children are sick.
Ich trinke oft Wasser. {Noun,Vb,Adv,Noun} # I often drink water.
Der Kranke bleibt im Bett. {Det,Noun,Vb,Prep,Det,Noun} # The patient stays in bed.
Sie läuft jeden Morgen. {Noun,Vb,Det,Noun} # She runs every morning.
Meine Augen sind müde. {Poss,Noun,Vb,Adj} # My eyes are tired.
Der Chirurg operiert morgen. {Det,Noun,Vb,Date} # The surgeon operates tomorrow.
Du atmest langsam. {Noun,Vb,Adv} # You breathe slowly.
Er trägt eine runde Brille. {Noun,Vb,Det,Adj,Noun} # He wears round glasses.
Mein Rücken ist steif. {Poss,Noun,Vb,Adj} # My back is stiff.
Wir rufen einen Krankenwagen. {Noun,Vb,Det,Noun} # We call an ambulance.
Das Krankenhaus ist modern. {Det,Noun,Vb,Adj} # The hospital is modern.
Sie hat lange Haare. {Noun,Vb,Adj,Noun} # She has long hair.
Ich wasche mir die Hände. {Noun,Vb,Noun,Det,Noun} # I wash my hands.
Das Baby weint in der Nacht. {Det,Noun,Vb,Prep,Det,Noun} # The baby cries at night.

# shopping and money
Sie probiert eine schwarze Jacke an. {Noun,Vb,Det,Adj,Noun,Vb} # She tries on a black jacket.
Das Geschäft öffnet um neun Uhr. {Det,Noun,Vb,Prep,Val,Noun} # The store opens at nine o'clock.
Ich zahle mit Karte. {Noun,Vb,Prep,Noun} # I pay by card.
Diese Hose ist zu klein. {Det,Noun,Vb,Adv,Adj} # These pants are too small.
Wir kaufen ein Geschenk für Lukas. {Noun,Vb,Det,Noun,Prep,Noun} # We are buying a gift for Lukas.
Der Verkäufer ist freundlich. {Det,Noun,Vb,Adj} # The salesman is friendly.
Die Preise steigen jedes Jahr. {Det,Noun,Vb,Det,Noun} # Prices go up every year.
Du suchst ein weißes Hemd. {Noun,Vb,Det,Adj,Noun} # You are looking for a white shirt.
Er zählt sein Geld. {Noun,Vb,Poss,Noun} # He counts his money.
Die Kassiererin gibt das Wechselgeld zurück. {Det,Noun,Vb,Det,Noun,Vb} # The cashier gives back the change.
Diese Uhr kostet hundert Euro. {Det,Noun,Vb,Val,Noun} # This watch costs a hundred euros.
Ich möchte diesen grauen Mantel. {Noun,Vb,Det,Adj,Noun} # I would like this grey coat.
Der Supermarkt ist heute voll. {Det,Noun,Vb,Date,Adj} # The supermarket is full today.
Sie gibt zu viel aus. {Noun,Vb,Adv,Adv,Vb} # She spends too much.
Wir vergleichen die Preise. {Noun,Vb,Det,Noun} # We compare the prices.
Die Tasche ist sehr schwer. {Det,Noun,Vb,Adv,Adj} # The bag is very heavy.
Sie verkaufen ihr Haus. {Noun,Vb,Poss,Noun} # They are selling their house.
Die Bank schließt um zwölf Uhr. {Det,Noun,Vb,Prep,Val,Noun} # The bank closes at twelve o'clock.
Du sparst für eine Reise. {Noun,Vb,Prep,Det,Noun} # You are saving for a trip.
Der Kunde fragt nach einem Rabatt. {Det,Noun,Vb,Prep,Det,Noun} # The customer asks for a discount.
Diese Stiefel sind teuer. {Det,Noun,Vb,Adj} # These boots are expensive.
Ich trage einen warmen Pullover. {Noun,Vb,Det,Adj,Noun} # I am wearing a warm sweater.
Der Laden verkauft Schmuck. {Det,Noun,Vb,Noun} # The shop sells jewellery.
Er kauft zwei Karten. {Noun,Vb,Val,Noun} # He buys two tickets.
Der Ausverkauf beginnt morgen. {Det,Noun,Vb,Date} # The sale starts tomorrow.
Sie wählt ein langes Kleid. {Noun,Vb,Det,Adj,Noun} # She picks a long dress.
Der Buchhändler empfiehlt einen Roman. {Det,Noun,Vb,Det,Noun} # The bookseller recommends a novel.
Wir bezahlen die Miete. {Noun,Vb,Det,Noun} # We pay the rent.
Dieses Buch kostet zehn Euro. {Det,Noun,Vb,Val,Noun} # This book costs ten euros.
Die Rechnung ist hoch. {Det,Noun,Vb,Adj} # The bill is high.

# family and people
Meine Schwester hat zwei Kinder. {Poss,Noun,Vb,Val,Noun} # My sister has two children.
Mein Onkel wohnt auf dem Land. {Poss,Noun,Vb,Prep,Det,Noun} # My uncle lives in the countryside.
Meine Cousins kommen am Samstag. {Poss,Noun,Vb,Prep,Det,Date} # My cousins are coming on Saturday.
Seine Tante ist sehr lustig. {Poss,Noun,Vb,Adv,Adj} # His aunt is very funny.
Das Baby lächelt seine Mutter an. {Det,Noun,Vb,Poss,Noun,Vb} # The baby smiles at its mother.
Unsere Eltern sind stolz. {Poss,Noun,Vb,Adj} # Our parents are proud.
Dein Bruder ist jünger. {Poss,Noun,Vb,Adj} # Your brother is younger.
Sie besucht ihren Vater. {Noun,Vb,Poss,Noun} # She visits her father.
Sie heiraten im Mai. {Noun,Vb,Prep,Det,Date} # They are getting married in May.
Mein Mann kocht gut. {Poss,Noun,Vb,Adv} # My husband cooks well.
Seine Frau ist Ärztin. {Poss,Noun,Vb,Noun} # His wife is a doctor.
Die Zwillinge sind acht Jahre alt. {Det,Noun,Vb,Val,Noun,Adj} # The twins are eight years old.
Meine Nichte singt in einem Chor. {Poss,Noun,Vb,Prep,Det,Noun} # My niece sings in a choir.
Wir laden unsere Freunde ein. {Noun,Vb,Poss,Noun,Vb} # We invite our friends.
Der Junge hilft seinem Vater. {Det,Noun,Vb,Poss,Noun} # The boy helps his father.
Eure Tochter ist sehr höflich. {Poss,Noun,Vb,Adv,Adj} # Your daughter is very polite.
Ich rufe meine Mutter an. {Noun,Vb,Poss,Noun,Vb} # I call my mother.
Ihr Sohn studiert in London. {Poss,Noun,Vb,Prep,Noun} # Their son studies in London.
Anna küsst ihren Mann. {Noun,Vb,Poss,Noun} # Anna kisses her husband.
Die Nachbarn feiern ein Fest. {Det,Noun,Vb,Det,Noun} # The neighbours are having a party.
Mein Neffe ist schüchtern. {Poss,Noun,Vb,Adj} # My nephew is shy.
Sie passt heute auf die Kinder auf. {Noun,Vb,Date,Prep,Det,Noun,Vb} # She is looking after the children today.
Peter ist ein alter Freund. {Noun,Vb,Det,Adj,Noun} # Peter is an old friend.
Du kennst meine Cousine. {Noun,Vb,Poss,Noun} # You know my cousin.
Der alte Mann geht langsam. {Det,Adj,Noun,Vb,Adv} # The old man walks slowly.
Das junge Mädchen lacht viel. {Det,Adj,Noun,Vb,Adv} # The young girl laughs a lot.
Wir sind eine große Familie. {Noun,Vb,Det,Adj,Noun} # We are a big family.
Thomas besucht seine Oma jeden Sonntag. {Noun,Vb,Poss,Noun,Det,Date} # Thomas visits his grandma every Sunday.
Mein großer Bruder ist Ingenieur. {Poss,Adj,Noun,Vb,Noun} # My big brother is an engineer.
Lena und Jonas sind Freunde. {Noun,Conj,Noun,Vb,Noun} # Lena and Jonas are friends.

# around town
Das Rathaus ist heute geschlossen. {Det,Noun,Vb,Date,Adj} # The town hall is closed today.
Die Brücke ist sehr alt. {Det,Noun,Vb,Adv,Adj} # The bridge is very old.
Wir wohnen im Zentrum. {Noun,Vb,Prep,Det,Noun} # We live downtown.
Die Straße ist nachts ruhig. {Det,Noun,Vb,Adv,Adj} # The street is quiet at night.
Er überquert den Platz. {Noun,Vb,Det,Noun} # He crosses the square.
Das Kino zeigt einen italienischen Film. {Det,Noun,Vb,Det,Adj,Noun} # The cinema is showing an Italian film.
Die Geschäfte sind am Sonntag geschlossen. {Det,Noun,Vb,Prep,Det,Date,Adj} # The stores are closed on Sunday.
Sie wartet vor der Post. {Noun,Vb,Prep,Det,Noun} # She waits in front of the post office.
Im Park blühen viele Blumen. {Prep,Det,Noun,Vb,Det,Noun} # Many flowers bloom in the park.
Ich spaziere durch die Altstadt. {Noun,Vb,Prep,Det,Noun} # I stroll through the old town.
Die Polizei verhaftet einen Dieb. {Det,Noun,Vb,Det,Noun} # The police arrest a thief.
Ein Museum öffnet in unserem Viertel. {Det,Noun,Vb,Prep,Poss,Noun} # A museum is opening in our neighbourhood.
Die Gassen sind eng. {Det,Noun,Vb,Adj} # The alleys are narrow.
Das Dorf ist still. {Det,Noun,Vb,Adj} # The village is quiet.
Du wohnst in einem großen Gebäude. {Noun,Vb,Prep,Det,Adj,Noun} # You live in a big building.
Die Glocken läuten am Mittag. {Det,Noun,Vb,Prep,Det,Noun} # The bells ring at noon.
Die Burg steht auf einem Hügel. {Det,Noun,Vb,Prep,Det,Noun} # The castle stands on a hill.
Wir besuchen München im April. {Noun,Vb,Noun,Prep,Det,Date} # We are visiting Munich in April.
Der Brunnen steht auf dem Marktplatz. {Det,Noun,Vb,Prep,Det,Noun} # The fountain stands in the market square.
Sie bauen eine neue Schule. {Noun,Vb,Det,Adj,Noun} # They are building a new school.
Der Bürgermeister eröffnet das Stadion. {Det,Noun,Vb,Det,Noun} # The mayor opens the stadium.
Die Stadt ist laut. {Det,Noun,Vb,Adj} # The city is loud.
Sie arbeitet in Zürich. {Noun,Vb,Prep,Noun} # She works in Zurich.
Der Markt liegt neben dem Fluss. {Det,Noun,Vb,Prep,Det,Noun} # The market is next to the river.
Die Gehwege sind breit. {Det,Noun,Vb,Adj} # The sidewalks are wide.
Ich kenne dieses Viertel gut. {Noun,Vb,Det,Noun,Adv} # I know this neighbourhood well.
Ein Café öffnet an der Ecke. {Det,Noun,Vb,Prep,Det,Noun} # A café is opening on the corner.
Bayern ist ein schönes Bundesland. {Noun,Vb,Det,Adj,Noun} # Bavaria is a beautiful state.
Deutschland produziert viele Autos. {Noun,Vb,Det,Noun} # Germany produces many cars.
Wien ist die Hauptstadt von Österreich. {Noun,Vb,Det,Noun,Prep,Noun} # Vienna is the capital of Austria.

# leisure, sport and culture
Wir spielen Fußball. {Noun,Vb,Noun} # We play soccer.
Sie schwimmt sehr schnell. {Noun,Vb,Adv,Adv} # She swims very fast.
Er sieht ein Spiel im Fernsehen. {Noun,Vb,Det,Noun,Prep,Det,Noun} # He watches a game on television.
Ich lese die Zeitung. {Noun,Vb,Det,Noun} # I read the newspaper.
Du hörst Radio. {Noun,Vb,Noun} # You listen to the radio.
Die Kinder bauen eine Sandburg. {Det,Noun,Vb,Det,Noun} # The children build a sandcastle.
Sie malt eine Landschaft. {Noun,Vb,Det,Noun} # She paints a landscape.
Der Sänger hat eine schöne Stimme. {Det,Noun,Vb,Det,Adj,Noun} # The singer has a beautiful voice.
Er spielt Karten mit seinen Freunden. {Noun,Vb,Noun,Prep,Poss,Noun} # He plays cards with his friends.
Der Film ist langweilig. {Det,Noun,Vb,Adj} # The movie is boring.
Ich mache Fotos. {Noun,Vb,Noun} # I take photos.
Die Mannschaft gewinnt oft. {Det,Noun,Vb,Adv} # The team often wins.
Sie läuft einen Marathon. {Noun,Vb,Det,Noun} # She runs a marathon.
Das Konzert endet spät. {Det,Noun,Vb,Adv} # The concert ends late.
Du singst ein altes Lied. {Noun,Vb,Det,Adj,Noun} # You sing an old song.
Sie angeln im See. {Noun,Vb,Prep,Det,Noun} # They fish in the lake.
Wir machen einen Spaziergang. {Noun,Vb,Det,Noun} # We go for a walk.
Der Spieler schießt ein Tor. {Det,Noun,Vb,Det,Noun} # The player scores a goal.
Sie strickt einen Schal. {Noun,Vb,Det,Noun} # She knits a scarf.
Ich sammle Briefmarken. {Noun,Vb,Noun} # I collect stamps.
Der Musiker stimmt seine Gitarre. {Det,Noun,Vb,Poss,Noun} # The musician tunes his guitar.
Die Zuschauer klatschen. {Det,Noun,Vb} # The audience claps.
Er schreibt Gedichte. {Noun,Vb,Noun} # He writes poems.
Wir besuchen eine Ausstellung. {Noun,Vb,Det,Noun} # We visit an exhibition.
Das Theater ist heute Abend voll. {Det,Noun,Vb,Date,Noun,Adj} # The theatre is full tonight.
Du wirfst den Ball. {Noun,Vb,Det,Noun} # You throw the ball.
Das Pferd springt über den Zaun. {Det,Noun,Vb,Prep,Det,Noun} # The horse jumps over the fence.
Das Stück dauert drei Stunden. {Det,Noun,Vb,Val,Noun} # The play lasts three hours.
Der Maler zeigt seine Bilder. {Det,Noun,Vb,Poss,Noun} # The painter shows his pictures.
Wir fahren im Februar Ski. {Noun,Vb,Prep,Det,Date,Noun} # We go skiing in February.

# feelings and descriptions
Ich bin glücklich. {Noun,Vb,Adj} # I am happy.
Sie ist heute traurig. {Noun,Vb,Date,Adj} # She is sad today.
Er ist sehr nett. {Noun,Vb,Adv,Adj} # He is very nice.
Wir sind müde. {Noun,Vb,Adj} # We are tired.
Du bist mutig. {Noun,Vb,Adj} # You are brave.
Die Kinder sind fröhlich. {Det,Noun,Vb,Adj} # The children are cheerful.
Diese Geschichte ist wahr. {Det,Noun,Vb,Adj} # This story is true.
Das Problem ist einfach. {Det,Noun,Vb,Adj} # The problem is simple.
Ihre Antwort ist klar. {Poss,Noun,Vb,Adj} # Her answer is clear.
Mein Hund ist treu. {Poss,Noun,Vb,Adj} # My dog is loyal.
Das Zimmer ist dunkel. {Det,Noun,Vb,Adj} # The room is dark.
Dieser Film ist lustig. {Det,Noun,Vb,Adj} # This movie is funny.
Sie wirkt besorgt. {Noun,Vb,Adj} # She seems worried.
Er bleibt ruhig. {Noun,Vb,Adj} # He stays calm.
Deine Idee ist ausgezeichnet. {Poss,Noun,Vb,Adj} # Your idea is excellent.
Der Tee ist bitter. {Det,Noun,Vb,Adj} # The tea is bitter.
Der Koffer ist leicht. {Det,Noun,Vb,Adj} # The suitcase is light.
Sie sind sehr reich. {Noun,Vb,Adv,Adj} # They are very rich.
Dieser Stuhl ist stabil. {Det,Noun,Vb,Adj} # This chair is sturdy.
Der Weg ist gefährlich. {Det,Noun,Vb,Adj} # The path is dangerous.
Ich bin sicher. {Noun,Vb,Adj} # I am sure.
Sie ist stolz auf ihren Sohn. {Noun,Vb,Adj,Prep,Poss,Noun} # She is proud of her son.
Das Messer ist scharf. {Det,Noun,Vb,Adj} # The knife is sharp.
Das Wasser ist kalt. {Det,Noun,Vb,Adj} # The water is cold.
Der Junge ist groß und dünn. {Det,Noun,Vb,Adj,Conj,Adj} # The boy is tall and thin.

# past
Ich habe meinen Geldbeutel verloren. {Noun,Vb,Poss,Noun,Vb} # I lost my wallet.
Sie hat ihr Auto verkauft. {Noun,Vb,Poss,Noun,Vb} # She sold her car.
Wir haben Rom besucht. {Noun,Vb,Noun,Vb} # We visited Rome.
Es hat den ganzen Tag geregnet. {Noun,Vb,Det,Adj,Noun,Vb} # It rained all day.
Du hast gut geschlafen. {Noun,Vb,Adv,Vb} # You slept well.
Sie haben im Restaurant gegessen. {Noun,Vb,Prep,Det,Noun,Vb} # They ate at the restaurant.
Sie ist heute Morgen gegangen. {Noun,Vb,Date,Noun,Vb} # She left this morning.
Wir sind an den Strand gefahren. {Noun,Vb,Prep,Det,Noun,Vb} # We drove to the beach.
Der Zug ist spät angekommen. {Det,Noun,Vb,Adv,Vb} # The train arrived late.
Ich habe einen Brief bekommen. {Noun,Vb,Det,Noun,Vb} # I received a letter.
Er hat ein Buch geschrieben. {Noun,Vb,Det,Noun,Vb} # He wrote a book.
Ihr habt einen guten Wein gewählt. {Noun,Vb,Det,Adj,Noun,Vb} # You chose a good wine.
Sie wohnte in Köln. {Noun,Vb,Prep,Noun} # She lived in Cologne.
Wir spielten auf der Straße. {Noun,Vb,Prep,Det,Noun} # We played in the street.
Gestern war es kalt. {Date,Vb,Noun,Adj} # It was cold yesterday.
Ich war gestern im Kino. {Noun,Vb,Date,Prep,Det,Noun} # I was at the cinema yesterday.
Er hatte keine Zeit. {Noun,Vb,Det,Noun} # He had no time.
Die Kinder haben laut gelacht. {Det,Noun,Vb,Adv,Vb} # The children laughed loudly.
Meine Mutter hat einen Kuchen gebacken. {Poss,Noun,Vb,Det,Noun,Vb} # My mother baked a cake.
Wir haben das Spiel gewonnen. {Noun,Vb,Det,Noun,Vb} # We won the game.
Sie hat ihre Schlüssel vergessen. {Noun,Vb,Poss,Noun,Vb} # She forgot her keys.
Der Film hat mir gefallen. {Det,Noun,Vb,Noun,Vb} # I liked the movie.
Ich habe meinen Freund getroffen. {Noun,Vb,Poss,Noun,Vb} # I met my friend.
Er ist nach Hause gegangen. {Noun,Vb,Prep,Noun,Vb} # He went home.
Sie haben ein Haus gekauft. {Noun,Vb,Det,Noun,Vb} # They bought a house.
Das Konzert war wunderbar. {Det,Noun,Vb,Adj} # The concert was wonderful.
Wir waren letzte Woche in Paris. {Noun,Vb,Adj,Noun,Prep,Noun} # We were in Paris last week.
Du hast die Tür geöffnet. {Noun,Vb,Det,Noun,Vb} # You opened the door.
Der Lehrer hat die Frage beantwortet. {Det,Noun,Vb,Det,Noun,Vb} # The teacher answered the question.
Ich habe lange gewartet. {Noun,Vb,Adv,Vb} # I waited a long time.
Sie ist früh aufgestanden. {Noun,Vb,Adv,Vb} # She got up early.
Der Hund hat den Ball gefunden. {Det,Noun,Vb,Det,Noun,Vb} # The dog found the ball.
Wir haben viel gelernt. {Noun,Vb,Adv,Vb} # We learned a lot.
Er hat seine Arbeit beendet. {Noun,Vb,Poss,Noun,Vb} # He finished his work.
Die Gäste sind schon gegangen. {Det,Noun,Vb,Adv,Vb} # The guests have already left.

# future
Ich werde morgen kommen. {Noun,Vb,Date,Vb} # I will come tomorrow.
Sie wird heute Abend anrufen. {Noun,Vb,Date,Noun,Vb} # She will call tonight.
Wir werden ein Haus kaufen. {Noun,Vb,Det,Noun,Vb} # We will buy a house.
Am Sonntag wird es schön. {Prep,Det,Date,Vb,Noun,Adj} # It will be nice on Sunday.
Du wirst deine Freunde sehen. {Noun,Vb,Poss,Noun,Vb} # You will see your friends.
Sie werden im Januar abreisen. {Noun,Vb,Prep,Det,Date,Vb} # They will leave in January.
Ich werde Milch kaufen. {Noun,Vb,Noun,Vb} # I will buy milk.
Er wird bald zurückkommen. {Noun,Vb,Adv,Vb} # He will come back soon.
Wir werden draußen essen. {Noun,Vb,Adv,Vb} # We will eat outside.
Das Wetter wird besser. {Det,Noun,Vb,Adj} # The weather is getting better.
Ich werde dir helfen. {Noun,Vb,Noun,Vb} # I will help you.
Sie wird Ärztin werden. {Noun,Vb,Noun,Vb} # She will become a doctor.
Der Zug wird pünktlich ankommen. {Det,Noun,Vb,Adv,Vb} # The train will arrive on time.
Wir werden nächstes Jahr umziehen. {Noun,Vb,Adj,Noun,Vb} # We will move next year.
Ihr werdet das Spiel gewinnen. {Noun,Vb,Det,Noun,Vb} # You will win the game.

# negation
Er isst kein Fleisch. {Noun,Vb,Det,Noun} # He does not eat meat.
Ich kenne diese Stadt nicht. {Noun,Vb,Det,Noun,Negative} # I do not know this city.
Sie arbeitet am Montag nicht. {Noun,Vb,Prep,Det,Date,Negative} # She does not work on Monday.
Wir gehen heute Abend nicht aus. {Noun,Vb,Date,Noun,Negative,Vb} # We are not going out tonight.
Du schläfst nicht genug. {Noun,Vb,Negative,Adv} # You do not sleep enough.
Sie sehen nie fern. {Noun,Vb,Adv,Vb} # They never watch television.
Das Geschäft ist nicht offen. {Det,Noun,Vb,Negative,Adj} # The store is not open.
Ich mag keinen Kaffee. {Noun,Vb,Det,Noun} # I do not like coffee.
Er hat kein Auto. {Noun,Vb,Det,Noun} # He has no car.
Das ist nicht richtig. {Noun,Vb,Negative,Adj} # That is not right.
Wir haben keine Zeit. {Noun,Vb,Det,Noun} # We have no time.
Sie versteht die Frage nicht. {Noun,Vb,Det,Noun,Negative} # She does not understand the question.
Ich bin nicht müde. {Noun,Vb,Negative,Adj} # I am not tired.
Der Bus kommt nicht. {Det,Noun,Vb,Negative} # The bus is not coming.
Du hast keine Angst. {Noun,Vb,Det,Noun} # You are not afraid.
Er raucht nicht mehr. {Noun,Vb,Negative,Adv} # He does not smoke anymore.
Die Kinder wollen nicht schlafen. {Det,Noun,Vb,Negative,Vb} # The children do not want to sleep.
Ich habe nichts gesehen. {Noun,Vb,Noun,Vb} # I saw nothing.
Niemand öffnet die Tür. {Noun,Vb,Det,Noun} # Nobody opens the door.
Sie trinkt keinen Alkohol. {Noun,Vb,Det,Noun} # She does not drink alcohol.

# questions
Wo wohnst du? {QuestionWord,Vb,Noun} # Where do you live?
Wann kommt der Zug? {QuestionWord,Vb,Det,Noun} # When does the train come?
Warum bist du traurig? {QuestionWord,Vb,Noun,Adj} # Why are you sad?
Wie geht es deiner Mutter? {QuestionWord,Vb,Noun,Poss,Noun} # How is your mother?
Wer passt auf die Kinder auf? {QuestionWord,Vb,Prep,Det,Noun,Vb} # Who is looking after the children?
Was kostet dieses Brot? {QuestionWord,Vb,Det,Noun} # How much is this bread?
Wo sind meine Schuhe? {QuestionWord,Vb,Poss,Noun} # Where are my shoes?
Magst du Musik? {Vb,Noun,Noun} # Do you like music?
Wie heißt du? {QuestionWord,Vb,Noun} # What is your name?
Woher kommst du? {QuestionWord,Vb,Noun} # Where are you from?
Wohin fährt dieser Bus? {QuestionWord,Vb,Det,Noun} # Where does this bus go?
Was machst du heute? {QuestionWord,Vb,Noun,Date} # What are you doing today?
Wie alt bist du? {QuestionWord,Adj,Vb,Noun} # How old are you?
Wer ist diese Frau? {QuestionWord,Vb,Det,Noun} # Who is this woman?
Hast du Hunger? {Vb,Noun,Noun} # Are you hungry?
Sprechen Sie Deutsch? {Vb,Noun,Noun} # Do you speak German?
Wo ist der Bahnhof? {QuestionWord,Vb,Det,Noun} # Where is the train station?
Wann beginnt der Film? {QuestionWord,Vb,Det,Noun} # When does the movie start?
Warum lachst du? {QuestionWord,Vb,Noun} # Why are you laughing?
Was isst du gern? {QuestionWord,Vb,Noun,Adv} # What do you like to eat?
Wie spät ist es? {QuestionWord,Adj,Vb,Noun} # What time is it?
Kommst du morgen? {Vb,Noun,Date} # Are you coming tomorrow?
Ist das dein Hund? {Vb,Noun,Poss,Noun} # Is that your dog?
Wer hat den Kuchen gegessen? {QuestionWord,Vb,Det,Noun,Vb} # Who ate the cake?
Wie viel kostet das? {QuestionWord,Adv,Vb,Noun} # How much does that cost?
Wo arbeitet dein Vater? {QuestionWord,Vb,Poss,Noun} # Where does your father work?
Was trinkst du? {QuestionWord,Vb,Noun} # What are you drinking?
Kannst du mir helfen? {Vb,Noun,Noun,Vb} # Can you help me?
Haben Sie ein Zimmer frei? {Vb,Noun,Det,Noun,Adj} # Do you have a room available?
Welche Farbe magst du? {QuestionWord,Noun,Vb,Noun} # Which colour do you like?

# imperatives
Mach die Tür zu. {Vb,Det,Noun,Vb} # Close the door.
Gib mir deine Adresse. {Vb,Noun,Poss,Noun} # Give me your address.
Komm schnell her. {Vb,Adv,Adv} # Come here quickly.
Öffne das Fenster. {Vb,Det,Noun} # Open the window.
Warte einen Moment. {Vb,Det,Noun} # Wait a moment.
Setzen Sie sich. {Vb,Noun,Noun} # Sit down.
Hör mir zu. {Vb,Noun,Vb} # Listen to me.
Iss dein Gemüse. {Vb,Poss,Noun} # Eat your vegetables.
Fahr langsam. {Vb,Adv} # Drive slowly.
Ruf mich morgen an. {Vb,Noun,Date,Vb} # Call me tomorrow.
Nimm deinen Regenschirm. {Vb,Poss,Noun} # Take your umbrella.
Zeig mir das Foto. {Vb,Noun,Det,Noun} # Show me the photo.
Bleib hier. {Vb,Adv} # Stay here.
Schreib deinen Namen. {Vb,Poss,Noun} # Write your name.
Trink deinen Tee. {Vb,Poss,Noun} # Drink your tea.
Kommen Sie herein. {Vb,Noun,Adv} # Come in.
Lies diesen Brief. {Vb,Det,Noun} # Read this letter.
Sei ruhig. {Vb,Adj} # Be quiet.
Hilf deinem Bruder. {Vb,Poss,Noun} # Help your brother.
Vergiss deine Schlüssel nicht. {Vb,Poss,Noun,Negative} # Do not forget your keys.

# ===== level 2: slightly longer sentences =====

# level 2: at home
Meine jüngere Schwester räumt jeden Samstag ihr unordentliches Zimmer auf. {Poss,Adj,Noun,Vb,Det,Date,Poss,Adj,Noun,Vb} # My younger sister tidies up her messy room every Saturday.
Der alte Staubsauger steht hinter der Tür im Flur. {Det,Adj,Noun,Vb,Prep,Det,Noun,Prep,Det,Noun} # The old vacuum cleaner stands behind the door in the hallway.
Wir haben gestern die schweren Möbel in den Keller getragen. {Noun,Vb,Date,Det,Adj,Noun,Prep,Det,Noun,Vb} # Yesterday we carried the heavy furniture into the basement.
Mein Vater repariert die kaputte Lampe über dem Esstisch. {Poss,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun} # My father is fixing the broken lamp above the dining table.
Die frisch gewaschene Wäsche hängt auf dem Balkon. {Det,Adv,Adj,Noun,Vb,Prep,Det,Noun} # The freshly washed laundry is hanging on the balcony.
Nach dem Frühstück spüle ich die schmutzigen Teller und Gläser. {Prep,Det,Noun,Vb,Noun,Det,Adj,Noun,Conj,Noun} # After breakfast I wash the dirty plates and glasses.
Unsere neue Nachbarin hat einen kleinen Hund und zwei Katzen. {Poss,Adj,Noun,Vb,Det,Adj,Noun,Conj,Val,Noun} # Our new neighbour has a small dog and two cats.
Er hat vergessen, den Müll vor die Tür zu stellen. {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Prep,Vb} # He forgot to put the rubbish outside the door.
Im Schlafzimmer steht ein breites Bett mit weichen Kissen. {Prep,Det,Noun,Vb,Det,Adj,Noun,Prep,Adj,Noun} # In the bedroom there is a wide bed with soft pillows.
Sie schließt leise die Tür, weil das Baby schläft. {Noun,Vb,Adv,Det,Noun,Conj,Det,Noun,Vb} # She closes the door quietly because the baby is sleeping.
Der Schlüssel, den du suchst, liegt in der Schublade. {Det,Noun,Noun,Noun,Vb,Vb,Prep,Det,Noun} # The key you are looking for is in the drawer.
Am Wochenende streichen wir die grauen Wände im Wohnzimmer. {Prep,Det,Noun,Vb,Noun,Det,Adj,Noun,Prep,Det,Noun} # On the weekend we are painting the grey walls in the living room.
Meine Großmutter gießt jeden Morgen die Tomaten im Garten. {Poss,Noun,Vb,Det,Noun,Det,Noun,Prep,Det,Noun} # My grandmother waters the tomatoes in the garden every morning.
Wenn es dunkel wird, zünden wir eine Kerze an. {Conj,Noun,Adj,Vb,Vb,Noun,Det,Noun,Vb} # When it gets dark, we light a candle.
Der Briefträger hat ein großes Paket für unseren Nachbarn gebracht. {Det,Noun,Vb,Det,Adj,Noun,Prep,Poss,Noun,Vb} # The mail carrier brought a big parcel for our neighbour.
Ich muss heute Abend noch die Hemden bügeln. {Noun,Vb,Date,Noun,Adv,Det,Noun,Vb} # I still have to iron the shirts tonight.
Die Heizung im Badezimmer funktioniert seit gestern nicht mehr. {Det,Noun,Prep,Det,Noun,Vb,Prep,Date,Negative,Adv} # The heating in the bathroom has not worked since yesterday.
Unser Kater schläft gern auf dem warmen Fensterbrett. {Poss,Noun,Vb,Adv,Prep,Det,Adj,Noun} # Our tomcat likes to sleep on the warm windowsill.
Sie hat die alten Zeitungen in eine große Kiste gelegt. {Noun,Vb,Det,Adj,Noun,Prep,Det,Adj,Noun,Vb} # She put the old newspapers into a big box.
Der Handwerker kommt morgen und repariert das undichte Dach. {Det,Noun,Vb,Date,Conj,Vb,Det,Adj,Noun} # The tradesman is coming tomorrow and fixing the leaky roof.
Wir stellen den neuen Schrank neben das Regal im Arbeitszimmer. {Noun,Vb,Det,Adj,Noun,Prep,Det,Noun,Prep,Det,Noun} # We put the new cupboard next to the shelf in the study.
Bevor ich ins Bett gehe, lese ich noch zehn Seiten. {Conj,Noun,Prep,Det,Noun,Vb,Vb,Noun,Adv,Val,Noun} # Before I go to bed, I read another ten pages.
Die Wohnung, die wir gemietet haben, liegt im dritten Stock. {Det,Noun,Noun,Noun,Vb,Vb,Vb,Prep,Det,Val,Noun} # The apartment we rented is on the third floor.
Mein Bruder wäscht sein Fahrrad immer sehr gründlich. {Poss,Noun,Vb,Poss,Noun,Adv,Adv,Adv} # My brother always washes his bicycle very thoroughly.

# level 2: food and cooking
Meine Mutter backt jeden Sonntag einen saftigen Apfelkuchen. {Poss,Noun,Vb,Det,Date,Det,Adj,Noun} # My mother bakes a juicy apple cake every Sunday.
Der Koch schneidet die frischen Zwiebeln in dünne Scheiben. {Det,Noun,Vb,Det,Adj,Noun,Prep,Adj,Noun} # The cook cuts the fresh onions into thin slices.
Wir haben im italienischen Restaurant eine leckere Pizza bestellt. {Noun,Vb,Prep,Det,Adj,Noun,Det,Adj,Noun,Vb} # We ordered a tasty pizza at the Italian restaurant.
Zum Frühstück esse ich meistens ein weiches Ei und Toast. {Prep,Det,Noun,Vb,Noun,Adv,Det,Adj,Noun,Conj,Noun} # For breakfast I usually eat a soft-boiled egg and toast.
Die Suppe schmeckt besser, wenn man frische Kräuter hinzufügt. {Det,Noun,Vb,Adv,Conj,Noun,Adj,Noun,Vb} # The soup tastes better when you add fresh herbs.
Er trinkt seinen Kaffee immer ohne Milch und Zucker. {Noun,Vb,Poss,Noun,Adv,Prep,Noun,Conj,Noun} # He always drinks his coffee without milk and sugar.
Die Kellnerin bringt uns zwei Gläser kaltes Wasser. {Det,Noun,Vb,Noun,Val,Noun,Adj,Noun} # The waitress brings us two glasses of cold water.
Ich habe heute Morgen frische Brötchen beim Bäcker gekauft. {Noun,Vb,Date,Noun,Adj,Noun,Prep,Det,Noun,Vb} # This morning I bought fresh rolls at the bakery.
Der Fisch, den wir gegessen haben, war sehr salzig. {Det,Noun,Noun,Noun,Vb,Vb,Vb,Adv,Adj} # The fish we ate was very salty.
Sie rührt die Soße langsam mit einem hölzernen Löffel um. {Noun,Vb,Det,Noun,Adv,Prep,Det,Adj,Noun,Vb} # She slowly stirs the sauce with a wooden spoon.
Im Sommer grillen wir oft Würstchen und Gemüse im Garten. {Prep,Det,Noun,Vb,Noun,Adv,Noun,Conj,Noun,Prep,Det,Noun} # In summer we often grill sausages and vegetables in the garden.
Das Brot von dieser Bäckerei ist besonders knusprig und frisch. {Det,Noun,Prep,Det,Noun,Vb,Adv,Adj,Conj,Adj} # The bread from this bakery is especially crusty and fresh.
Mein Onkel kocht gern scharfe Gerichte mit viel Knoblauch. {Poss,Noun,Vb,Adv,Adj,Noun,Prep,Det,Noun} # My uncle likes to cook spicy dishes with a lot of garlic.
Die Kinder wollen nach dem Essen noch ein Eis haben. {Det,Noun,Vb,Prep,Det,Noun,Adv,Det,Noun,Vb} # The children want an ice cream after the meal.
Du solltest die Nudeln nicht zu lange kochen. {Noun,Vb,Det,Noun,Negative,Adv,Adv,Vb} # You should not cook the noodles too long.
Wir brauchen noch Butter, Mehl und drei Eier für den Teig. {Noun,Vb,Adv,Noun,Noun,Conj,Val,Noun,Prep,Det,Noun} # We still need butter, flour and three eggs for the dough.
Der Tee ist noch heiß, aber der Kuchen ist schon kalt. {Det,Noun,Vb,Adv,Adj,Conj,Det,Noun,Vb,Adv,Adj} # The tea is still hot, but the cake is already cold.
Sie hat den Tisch mit einer weißen Decke gedeckt. {Noun,Vb,Det,Noun,Prep,Det,Adj,Noun,Vb} # She set the table with a white cloth.
Auf dem Markt verkauft ein Bauer reife Erdbeeren und Kirschen. {Prep,Det,Noun,Vb,Det,Noun,Adj,Noun,Conj,Noun} # At the market a farmer sells ripe strawberries and cherries.
Ich esse kein Fleisch, weil ich Vegetarier bin. {Noun,Vb,Det,Noun,Conj,Noun,Noun,Vb} # I do not eat meat because I am a vegetarian.
Der Kellner empfiehlt uns den gebratenen Lachs mit Kartoffeln. {Det,Noun,Vb,Noun,Det,Adj,Noun,Prep,Noun} # The waiter recommends the fried salmon with potatoes to us.
Nach der Arbeit kaufe ich schnell frischen Käse und Wein. {Prep,Det,Noun,Vb,Noun,Adv,Adj,Noun,Conj,Noun} # After work I quickly buy fresh cheese and wine.
Die Milch, die im Kühlschrank steht, ist leider sauer. {Det,Noun,Noun,Prep,Det,Noun,Vb,Vb,Adv,Adj} # The milk that is in the fridge is unfortunately sour.
Er schält die Kartoffeln und schneidet sie in kleine Würfel. {Noun,Vb,Det,Noun,Conj,Vb,Noun,Prep,Adj,Noun} # He peels the potatoes and cuts them into small cubes.

# level 2: work
Meine Kollegin schreibt jeden Morgen viele lange Berichte. {Poss,Noun,Vb,Det,Noun,Det,Adj,Noun} # My colleague writes many long reports every morning.
Der neue Chef hat gestern alle Mitarbeiter in sein Büro gerufen. {Det,Adj,Noun,Vb,Date,Det,Noun,Prep,Poss,Noun,Vb} # Yesterday the new boss called all the employees into his office.
Ich muss diesen wichtigen Bericht bis Freitag abgeben. {Noun,Vb,Det,Adj,Noun,Prep,Date,Vb} # I have to hand in this important report by Friday.
Die Sekretärin druckt die Unterlagen für die Besprechung aus. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Vb} # The secretary prints out the documents for the meeting.
Er arbeitet seit zehn Jahren in einer großen Fabrik. {Noun,Vb,Prep,Val,Noun,Prep,Det,Adj,Noun} # He has worked in a big factory for ten years.
Die Firma sucht einen erfahrenen Ingenieur für das neue Projekt. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Adj,Noun} # The company is looking for an experienced engineer for the new project.
Mein Computer ist langsam, weil der Speicher voll ist. {Poss,Noun,Vb,Adj,Conj,Det,Noun,Adj,Vb} # My computer is slow because the memory is full.
Der Elektriker verlegt neue Kabel im ganzen Gebäude. {Det,Noun,Vb,Adj,Noun,Prep,Det,Adj,Noun} # The electrician is laying new cables in the whole building.
Sie telefoniert gerade mit einem wichtigen Kunden aus Berlin. {Noun,Vb,Adv,Prep,Det,Adj,Noun,Prep,Noun} # She is on the phone with an important customer from Berlin.
Nach der Mittagspause beginnt die lange Sitzung mit der Leitung. {Prep,Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun} # After the lunch break the long meeting with management begins.
Die Verkäuferin, die mich bedient hat, war sehr höflich. {Det,Noun,Noun,Noun,Vb,Vb,Vb,Adv,Adj} # The saleswoman who served me was very polite.
Er hat sich um eine bessere Stelle beworben. {Noun,Vb,Noun,Prep,Det,Adj,Noun,Vb} # He applied for a better position.
Unsere Abteilung wird nächsten Monat in ein größeres Büro umziehen. {Poss,Noun,Vb,Adj,Noun,Prep,Det,Adj,Noun,Vb} # Our department will move into a bigger office next month.
Der Lastwagenfahrer liefert die Ware pünktlich am frühen Morgen. {Det,Noun,Vb,Det,Noun,Adv,Prep,Det,Adj,Noun} # The truck driver delivers the goods on time in the early morning.
Ich habe heute keine Zeit, weil ich viele Termine habe. {Noun,Vb,Date,Det,Noun,Conj,Noun,Det,Noun,Vb} # I have no time today because I have many appointments.
Die Krankenschwester arbeitet oft nachts und schläft am Vormittag. {Det,Noun,Vb,Adv,Adv,Conj,Vb,Prep,Det,Noun} # The nurse often works at night and sleeps in the morning.
Der Maler hat die Fassade des alten Hauses gestrichen. {Det,Noun,Vb,Det,Noun,Det,Adj,Noun,Vb} # The painter painted the front of the old house.
Sie verdient deutlich besser als ihr älterer Bruder. {Noun,Vb,Adv,Adv,Conj,Poss,Adj,Noun} # She earns considerably more than her older brother.
Der Gärtner schneidet die hohen Hecken vor dem Rathaus. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun} # The gardener trims the tall hedges in front of the town hall.
Wenn der Kunde anruft, verbinde ich ihn mit dem Chef. {Conj,Det,Noun,Vb,Vb,Noun,Noun,Prep,Det,Noun} # When the customer calls, I put him through to the boss.
Er fährt jeden Tag mit dem Bus zur Arbeit. {Noun,Vb,Det,Noun,Prep,Det,Noun,Prep,Det,Noun} # He takes the bus to work every day.
Die Tischlerin baut einen stabilen Tisch aus dunklem Holz. {Det,Noun,Vb,Det,Adj,Noun,Prep,Adj,Noun} # The carpenter builds a sturdy table out of dark wood.
Ich hoffe, dass die Besprechung nicht zu lange dauert. {Noun,Vb,Conj,Det,Noun,Negative,Adv,Adv,Vb} # I hope that the meeting does not take too long.

# level 2: school
Die Lehrerin erklärt den Schülern eine schwierige Aufgabe an der Tafel. {Det,Noun,Vb,Det,Noun,Det,Adj,Noun,Prep,Det,Noun} # The teacher explains a difficult exercise to the pupils at the board.
Mein Sohn hat heute eine gute Note in Mathematik bekommen. {Poss,Noun,Vb,Date,Det,Adj,Noun,Prep,Noun,Vb} # My son got a good mark in mathematics today.
Die Studenten sitzen in der Bibliothek und lernen für die Prüfung. {Det,Noun,Vb,Prep,Det,Noun,Conj,Vb,Prep,Det,Noun} # The students sit in the library and study for the exam.
Er hat sein Heft und seine Stifte zu Hause vergessen. {Noun,Vb,Poss,Noun,Conj,Poss,Noun,Prep,Noun,Vb} # He forgot his notebook and his pens at home.
Wir lesen im Unterricht ein spannendes Buch über Tiere. {Noun,Vb,Prep,Det,Noun,Det,Adj,Noun,Prep,Noun} # In class we are reading an exciting book about animals.
Die Schülerin, die neben mir sitzt, kommt aus Polen. {Det,Noun,Noun,Prep,Noun,Vb,Vb,Prep,Noun} # The pupil who sits next to me comes from Poland.
Nach der großen Pause haben wir zwei Stunden Sport. {Prep,Det,Adj,Noun,Vb,Noun,Val,Noun,Noun} # After the long break we have two hours of sport.
Der Lehrer hat die Hefte eingesammelt und sorgfältig korrigiert. {Det,Noun,Vb,Det,Noun,Vb,Conj,Adv,Vb} # The teacher collected the notebooks and marked them carefully.
Ich verstehe diese Regel nicht, obwohl ich fleißig gelernt habe. {Noun,Vb,Det,Noun,Negative,Conj,Noun,Adv,Vb,Vb} # I do not understand this rule although I studied hard.
Meine Tochter möchte später an der Universität Medizin studieren. {Poss,Noun,Vb,Adv,Prep,Det,Noun,Noun,Vb} # My daughter would like to study medicine at university later.
Der Direktor begrüßt die neuen Schüler in der großen Halle. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Adj,Noun} # The principal welcomes the new pupils in the big hall.
Sie schreibt die fremden Wörter langsam in ihr Heft. {Noun,Vb,Det,Adj,Noun,Adv,Prep,Poss,Noun} # She slowly writes the foreign words into her notebook.
Wenn die Glocke läutet, laufen alle Kinder auf den Hof. {Conj,Det,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun} # When the bell rings, all the children run into the yard.
Unser Klassenzimmer hat hohe Fenster und eine grüne Tafel. {Poss,Noun,Vb,Adj,Noun,Conj,Det,Adj,Noun} # Our classroom has tall windows and a green board.
Er hat die schwere Prüfung beim zweiten Versuch bestanden. {Noun,Vb,Det,Adj,Noun,Prep,Det,Val,Noun,Vb} # He passed the hard exam on the second attempt.
Die Studentin schreibt eine lange Arbeit über die deutsche Geschichte. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Adj,Noun} # The student is writing a long paper about German history.
Wir müssen das Gedicht bis nächste Woche auswendig lernen. {Noun,Vb,Det,Noun,Prep,Adj,Noun,Adv,Vb} # We have to learn the poem by heart by next week.
Die Lehrerin lobt den Schüler, weil er aufmerksam zugehört hat. {Det,Noun,Vb,Det,Noun,Conj,Noun,Adv,Vb,Vb} # The teacher praises the pupil because he listened attentively.

# level 2: travel and transport
Wir fahren im Sommer mit dem Zug an die Nordsee. {Noun,Vb,Prep,Det,Noun,Prep,Det,Noun,Prep,Det,Noun} # In summer we take the train to the North Sea.
Das Flugzeug nach Madrid ist mit einer Stunde Verspätung gestartet. {Det,Noun,Prep,Noun,Vb,Prep,Det,Noun,Noun,Vb} # The plane to Madrid took off an hour late.
Sie hat ihren schweren Koffer am Bahnhof vergessen. {Noun,Vb,Poss,Adj,Noun,Prep,Det,Noun,Vb} # She forgot her heavy suitcase at the station.
Der freundliche Taxifahrer brachte uns schnell zum Flughafen. {Det,Adj,Noun,Vb,Noun,Adv,Prep,Det,Noun} # The friendly taxi driver took us quickly to the airport.
Ich habe ein ruhiges Zimmer mit Blick auf den See gebucht. {Noun,Vb,Det,Adj,Noun,Prep,Noun,Prep,Det,Noun,Vb} # I booked a quiet room with a view of the lake.
Die Touristen fotografieren die alte Brücke über den Fluss. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun} # The tourists photograph the old bridge over the river.
Unser Hotel liegt in einer schmalen Gasse hinter dem Dom. {Poss,Noun,Vb,Prep,Det,Adj,Noun,Prep,Det,Noun} # Our hotel is in a narrow lane behind the cathedral.
Weil der Bus ausgefallen ist, gehen wir zu Fuß. {Conj,Det,Noun,Vb,Vb,Vb,Noun,Prep,Noun} # Because the bus was cancelled, we are walking.
Er steigt an der nächsten Haltestelle aus und läuft nach Hause. {Noun,Vb,Prep,Det,Adj,Noun,Vb,Conj,Vb,Prep,Noun} # He gets off at the next stop and walks home.
Die Fähre zur Insel fährt nur zweimal am Tag. {Det,Noun,Prep,Det,Noun,Vb,Adv,Adv,Prep,Det,Noun} # The ferry to the island only runs twice a day.
Wir sind drei Stunden durch den dichten Wald gewandert. {Noun,Vb,Val,Noun,Prep,Det,Adj,Noun,Vb} # We hiked through the dense forest for three hours.
Der Zug, der aus München kommt, hält auf Gleis vier. {Det,Noun,Noun,Prep,Noun,Vb,Vb,Prep,Noun,Val} # The train that comes from Munich stops at platform four.
Sie zeigt dem Beamten ihren Ausweis und ihre Fahrkarte. {Noun,Vb,Det,Noun,Poss,Noun,Conj,Poss,Noun} # She shows the officer her ID and her ticket.
Im Urlaub schlafen wir in einem kleinen Zelt am Strand. {Prep,Det,Noun,Vb,Noun,Prep,Det,Adj,Noun,Prep,Det,Noun} # On holiday we sleep in a small tent on the beach.
Mein Auto hat auf der Autobahn plötzlich angehalten. {Poss,Noun,Vb,Prep,Det,Noun,Adv,Vb} # My car suddenly stopped on the motorway.
Die Reisenden warten geduldig in der langen Schlange am Schalter. {Det,Noun,Vb,Adv,Prep,Det,Adj,Noun,Prep,Det,Noun} # The travellers wait patiently in the long queue at the counter.
Wir mieten ein Boot und rudern über den stillen See. {Noun,Vb,Det,Noun,Conj,Vb,Prep,Det,Adj,Noun} # We rent a boat and row across the calm lake.
Der Pilot begrüßt die Fluggäste und wünscht eine angenehme Reise. {Det,Noun,Vb,Det,Noun,Conj,Vb,Det,Adj,Noun} # The pilot greets the passengers and wishes them a pleasant trip.
Ich packe warme Pullover ein, weil es in den Bergen kalt ist. {Noun,Vb,Adj,Noun,Vb,Conj,Noun,Prep,Det,Noun,Adj,Vb} # I pack warm sweaters because it is cold in the mountains.
Die Straße zum Dorf ist wegen des Schnees gesperrt. {Det,Noun,Prep,Det,Noun,Vb,Prep,Det,Noun,Adj} # The road to the village is closed because of the snow.
Er hat den letzten Zug nach Köln knapp verpasst. {Noun,Vb,Det,Adj,Noun,Prep,Noun,Adv,Vb} # He narrowly missed the last train to Cologne.
Nächstes Jahr wollen wir mit dem Wohnmobil durch Frankreich reisen. {Adj,Noun,Vb,Noun,Prep,Det,Noun,Prep,Noun,Vb} # Next year we want to travel through France in a camper van.
Das Schiff verlässt den Hafen, wenn alle Passagiere an Bord sind. {Det,Noun,Vb,Det,Noun,Conj,Det,Noun,Prep,Noun,Vb} # The ship leaves the harbour when all the passengers are on board.

# level 2: weather and nature
Der kalte Wind weht heute stark aus dem Norden. {Det,Adj,Noun,Vb,Date,Adv,Prep,Det,Noun} # The cold wind is blowing hard from the north today.
Dunkle Wolken ziehen langsam über die hohen Berge. {Adj,Noun,Vb,Adv,Prep,Det,Adj,Noun} # Dark clouds drift slowly over the high mountains.
Im Herbst fallen die bunten Blätter von den Bäumen. {Prep,Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun} # In autumn the colourful leaves fall from the trees.
Es hat die ganze Nacht geregnet, und die Wiese ist nass. {Noun,Vb,Det,Adj,Noun,Vb,Conj,Det,Noun,Vb,Adj} # It rained all night, and the meadow is wet.
Die Vögel bauen ihr Nest in dem alten Apfelbaum. {Det,Noun,Vb,Poss,Noun,Prep,Det,Adj,Noun} # The birds are building their nest in the old apple tree.
Wenn die Sonne scheint, gehen wir im Park spazieren. {Conj,Det,Noun,Vb,Vb,Noun,Prep,Det,Noun,Vb} # When the sun shines, we go for a walk in the park.
Der Schnee auf dem Dach schmilzt in der warmen Sonne. {Det,Noun,Prep,Det,Noun,Vb,Prep,Det,Adj,Noun} # The snow on the roof is melting in the warm sun.
Im Frühling blühen die ersten Blumen am Waldrand. {Prep,Det,Noun,Vb,Det,Val,Noun,Prep,Det,Noun} # In spring the first flowers bloom at the edge of the forest.
Der Bauer treibt die Kühe am Abend in den Stall. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Prep,Det,Noun} # The farmer drives the cows into the barn in the evening.
Gestern gab es ein heftiges Gewitter mit Blitz und Donner. {Date,Vb,Noun,Det,Adj,Noun,Prep,Noun,Conj,Noun} # Yesterday there was a violent storm with lightning and thunder.
Die Enten schwimmen ruhig auf dem kleinen Teich. {Det,Noun,Vb,Adv,Prep,Det,Adj,Noun} # The ducks swim calmly on the small pond.
Ein dichter Nebel liegt am Morgen über den Feldern. {Det,Adj,Noun,Vb,Prep,Det,Noun,Prep,Det,Noun} # A thick fog lies over the fields in the morning.
Der Fuchs, der im Wald lebt, jagt nachts Mäuse. {Det,Noun,Noun,Prep,Det,Noun,Vb,Vb,Adv,Noun} # The fox that lives in the forest hunts mice at night.
Morgen wird es wärmer, aber am Nachmittag regnet es. {Date,Vb,Noun,Adj,Conj,Prep,Det,Noun,Vb,Noun} # Tomorrow it will be warmer, but in the afternoon it will rain.
Die Bienen fliegen von Blüte zu Blüte und sammeln Nektar. {Det,Noun,Vb,Prep,Noun,Prep,Noun,Conj,Vb,Noun} # The bees fly from blossom to blossom and collect nectar.
Der Sturm hat mehrere Bäume im Stadtpark umgeworfen. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Vb} # The storm knocked over several trees in the city park.
Im Winter ist der See mit dickem Eis bedeckt. {Prep,Det,Noun,Vb,Det,Noun,Prep,Adj,Noun,Adj} # In winter the lake is covered with thick ice.
Am Himmel leuchten heute Nacht besonders viele Sterne. {Prep,Det,Noun,Vb,Date,Noun,Adv,Det,Noun} # Especially many stars are shining in the sky tonight.

# level 2: health and the body
Der Arzt untersucht den kranken Jungen gründlich im Behandlungszimmer. {Det,Noun,Vb,Det,Adj,Noun,Adv,Prep,Det,Noun} # The doctor examines the sick boy thoroughly in the treatment room.
Ich habe seit drei Tagen starke Kopfschmerzen und Fieber. {Noun,Vb,Prep,Val,Noun,Adj,Noun,Conj,Noun} # I have had a bad headache and a fever for three days.
Sie muss diese Tabletten zweimal täglich nach dem Essen nehmen. {Noun,Vb,Det,Noun,Adv,Adv,Prep,Det,Noun,Vb} # She has to take these tablets twice a day after meals.
Mein Großvater geht jeden Morgen eine halbe Stunde spazieren. {Poss,Noun,Vb,Det,Noun,Det,Adj,Noun,Vb} # My grandfather goes for a half-hour walk every morning.
Der Zahnarzt hat mir einen kaputten Zahn gezogen. {Det,Noun,Vb,Noun,Det,Adj,Noun,Vb} # The dentist pulled out one of my bad teeth.
Weil er sich erkältet hat, bleibt er heute im Bett. {Conj,Noun,Noun,Vb,Vb,Vb,Noun,Date,Prep,Det,Noun} # Because he has caught a cold, he is staying in bed today.
Die Krankenschwester verbindet die Wunde an seinem linken Arm. {Det,Noun,Vb,Det,Noun,Prep,Poss,Adj,Noun} # The nurse bandages the wound on his left arm.
Du solltest täglich frisches Obst essen und viel Wasser trinken. {Noun,Vb,Adv,Adj,Noun,Vb,Conj,Det,Noun,Vb} # You should eat fresh fruit daily and drink a lot of water.
Nach dem Unfall musste sie zwei Wochen im Krankenhaus bleiben. {Prep,Det,Noun,Vb,Noun,Val,Noun,Prep,Det,Noun,Vb} # After the accident she had to stay in hospital for two weeks.
Der Patient, der im Wartezimmer sitzt, hustet sehr stark. {Det,Noun,Noun,Prep,Det,Noun,Vb,Vb,Adv,Adv} # The patient who is sitting in the waiting room is coughing badly.
Meine Augen brennen, wenn ich lange am Bildschirm arbeite. {Poss,Noun,Vb,Conj,Noun,Adv,Prep,Det,Noun,Vb} # My eyes burn when I work at the screen for a long time.
Er treibt regelmäßig Sport und ernährt sich gesund. {Noun,Vb,Adv,Noun,Conj,Vb,Noun,Adv} # He exercises regularly and eats healthily.
Die Ärztin hat mir eine Salbe gegen den Ausschlag verschrieben. {Det,Noun,Vb,Noun,Det,Noun,Prep,Det,Noun,Vb} # The doctor prescribed me an ointment for the rash.
Sie fühlt sich nach dem langen Schlaf viel besser. {Noun,Vb,Noun,Prep,Det,Adj,Noun,Adv,Adv} # She feels much better after the long sleep.
Ich habe mir beim Fußball das Knie verletzt. {Noun,Vb,Noun,Prep,Det,Noun,Det,Noun,Vb} # I hurt my knee playing football.
Das Kind hat hohes Fieber und will nichts essen. {Det,Noun,Vb,Adj,Noun,Conj,Vb,Noun,Vb} # The child has a high fever and does not want to eat anything.
Der Rettungswagen kam nach zehn Minuten zum Unfallort. {Det,Noun,Vb,Prep,Val,Noun,Prep,Det,Noun} # The ambulance reached the scene of the accident after ten minutes.
Frische Luft und ruhiger Schlaf sind gut für die Gesundheit. {Adj,Noun,Conj,Adj,Noun,Vb,Adj,Prep,Det,Noun} # Fresh air and restful sleep are good for your health.

# level 2: shopping and money
Sie probiert im Kaufhaus einen warmen Wintermantel an. {Noun,Vb,Prep,Det,Noun,Det,Adj,Noun,Vb} # She tries on a warm winter coat in the department store.
Der Verkäufer zeigt uns verschiedene Schuhe aus weichem Leder. {Det,Noun,Vb,Noun,Adj,Noun,Prep,Adj,Noun} # The salesman shows us various shoes made of soft leather.
Ich habe im Supermarkt Gemüse, Reis und Öl eingekauft. {Noun,Vb,Prep,Det,Noun,Noun,Noun,Conj,Noun,Vb} # I bought vegetables, rice and oil at the supermarket.
Diese blaue Jacke ist teurer als die schwarze Hose. {Det,Adj,Noun,Vb,Adj,Conj,Det,Adj,Noun} # This blue jacket is more expensive than the black trousers.
Der Laden an der Ecke verkauft frisches Obst und Zeitungen. {Det,Noun,Prep,Det,Noun,Vb,Adj,Noun,Conj,Noun} # The shop on the corner sells fresh fruit and newspapers.
Er hat seiner Frau einen silbernen Ring zum Geburtstag geschenkt. {Noun,Vb,Poss,Noun,Det,Adj,Noun,Prep,Det,Noun,Vb} # He gave his wife a silver ring for her birthday.
Weil das Kleid zu eng war, hat sie es umgetauscht. {Conj,Det,Noun,Adv,Adj,Vb,Vb,Noun,Noun,Vb} # Because the dress was too tight, she exchanged it.
Die Preise für Brot und Milch sind stark gestiegen. {Det,Noun,Prep,Noun,Conj,Noun,Vb,Adv,Vb} # The prices of bread and milk have risen sharply.
Meine Mutter sucht ein passendes Geschenk für ihre Freundin. {Poss,Noun,Vb,Det,Adj,Noun,Prep,Poss,Noun} # My mother is looking for a suitable gift for her friend.
Im Schaufenster hängen bunte Tücher und elegante Hüte. {Prep,Det,Noun,Vb,Adj,Noun,Conj,Adj,Noun} # Colourful scarves and elegant hats hang in the shop window.
Ich spare seit einem Jahr für ein neues Motorrad. {Noun,Vb,Prep,Det,Noun,Prep,Det,Adj,Noun} # I have been saving for a new motorbike for a year.
Die Kundin fragt nach einem günstigen Handy mit guter Kamera. {Det,Noun,Vb,Prep,Det,Adj,Noun,Prep,Adj,Noun} # The customer asks about a cheap mobile phone with a good camera.
Der Händler packt die Gläser vorsichtig in eine Schachtel. {Det,Noun,Vb,Det,Noun,Adv,Prep,Det,Noun} # The dealer carefully packs the glasses into a box.
Wir haben die alten Möbel verkauft und einen Teppich gekauft. {Noun,Vb,Det,Adj,Noun,Vb,Conj,Det,Noun,Vb} # We sold the old furniture and bought a carpet.
Das Geschäft, das du meinst, hat leider schon geschlossen. {Det,Noun,Noun,Noun,Vb,Vb,Adv,Adv,Vb} # The store you mean has unfortunately already closed.
Sie gibt jeden Monat zu viel Geld für Kleidung aus. {Noun,Vb,Det,Noun,Adv,Det,Noun,Prep,Noun,Vb} # She spends too much money on clothes every month.
Der Junge kauft von seinem Taschengeld ein spannendes Buch. {Det,Noun,Vb,Prep,Poss,Noun,Det,Adj,Noun} # The boy buys an exciting book with his pocket money.
Diese Handschuhe passen gut zu deinem grauen Schal. {Det,Noun,Vb,Adv,Prep,Poss,Adj,Noun} # These gloves go well with your grey scarf.

# level 2: family and people
Mein älterer Bruder wohnt mit seiner Familie in Hamburg. {Poss,Adj,Noun,Vb,Prep,Poss,Noun,Prep,Noun} # My older brother lives with his family in Hamburg.
Unsere Großeltern besuchen uns jeden Sonntag zum Mittagessen. {Poss,Noun,Vb,Noun,Det,Date,Prep,Det,Noun} # Our grandparents visit us for lunch every Sunday.
Die kleine Tochter meiner Schwester lernt gerade laufen. {Det,Adj,Noun,Poss,Noun,Vb,Adv,Vb} # My sister's little daughter is just learning to walk.
Mein Onkel und meine Tante haben letztes Jahr geheiratet. {Poss,Noun,Conj,Poss,Noun,Vb,Adj,Noun,Vb} # My uncle and my aunt got married last year.
Sie ist ihrer Mutter sehr ähnlich und hat dieselben Augen. {Noun,Vb,Poss,Noun,Adv,Adj,Conj,Vb,Det,Noun} # She is a lot like her mother and has the same eyes.
Der Vater liest den Kindern abends eine lange Geschichte vor. {Det,Noun,Vb,Det,Noun,Adv,Det,Adj,Noun,Vb} # In the evening the father reads the children a long story.
Meine Cousine hat einen netten Mann aus Österreich kennengelernt. {Poss,Noun,Vb,Det,Adj,Noun,Prep,Noun,Vb} # My cousin met a nice man from Austria.
Weil meine Eltern arbeiten, passt die Oma auf uns auf. {Conj,Poss,Noun,Vb,Vb,Det,Noun,Prep,Noun,Vb} # Because my parents work, grandma looks after us.
Die Zwillinge feiern ihren zehnten Geburtstag mit vielen Freunden. {Det,Noun,Vb,Poss,Val,Noun,Prep,Det,Noun} # The twins celebrate their tenth birthday with many friends.
Unser Sohn ist größer als sein Vater geworden. {Poss,Noun,Vb,Adj,Conj,Poss,Noun,Vb} # Our son has grown taller than his father.
Der Mann, der dort steht, ist der Bruder meiner Frau. {Det,Noun,Noun,Adv,Vb,Vb,Det,Noun,Poss,Noun} # The man standing over there is my wife's brother.
Meine Nichte schickt mir oft lustige Fotos von ihrem Hund. {Poss,Noun,Vb,Noun,Adv,Adj,Noun,Prep,Poss,Noun} # My niece often sends me funny photos of her dog.
Die ganze Familie trifft sich an Weihnachten bei den Großeltern. {Det,Adj,Noun,Vb,Noun,Prep,Noun,Prep,Det,Noun} # The whole family meets at the grandparents' place at Christmas.
Sein Neffe studiert in Wien und kommt selten nach Hause. {Poss,Noun,Vb,Prep,Noun,Conj,Vb,Adv,Prep,Noun} # His nephew studies in Vienna and rarely comes home.
Die Eltern sind stolz, weil ihre Tochter den Preis gewonnen hat. {Det,Noun,Vb,Adj,Conj,Poss,Noun,Det,Noun,Vb,Vb} # The parents are proud because their daughter won the prize.
Mein Schwager hilft uns am Samstag beim Umzug. {Poss,Noun,Vb,Noun,Prep,Det,Date,Prep,Det,Noun} # My brother-in-law is helping us with the move on Saturday.
Ihr jüngster Sohn spielt Geige und singt im Chor. {Poss,Adj,Noun,Vb,Noun,Conj,Vb,Prep,Det,Noun} # Her youngest son plays the violin and sings in the choir.
Als ich klein war, wohnten wir bei meinen Großeltern. {Conj,Noun,Adj,Vb,Vb,Noun,Prep,Poss,Noun} # When I was little, we lived with my grandparents.

# level 2: around town
Die alte Kirche steht mitten auf dem großen Marktplatz. {Det,Adj,Noun,Vb,Adv,Prep,Det,Adj,Noun} # The old church stands in the middle of the big market square.
Vor dem Rathaus parken viele Autos und einige Fahrräder. {Prep,Det,Noun,Vb,Det,Noun,Conj,Det,Noun} # Many cars and a few bicycles are parked in front of the town hall.
Die Stadt baut eine neue Brücke über den breiten Fluss. {Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Adj,Noun} # The city is building a new bridge over the wide river.
Wir treffen uns um acht Uhr vor dem Kino. {Noun,Vb,Noun,Prep,Val,Noun,Prep,Det,Noun} # We are meeting at eight o'clock in front of the cinema.
Der Polizist regelt den Verkehr an der belebten Kreuzung. {Det,Noun,Vb,Det,Noun,Prep,Det,Adj,Noun} # The policeman directs the traffic at the busy intersection.
In unserer Straße gibt es eine Apotheke und zwei Bäckereien. {Prep,Poss,Noun,Vb,Noun,Det,Noun,Conj,Val,Noun} # On our street there is a pharmacy and two bakeries.
Das Museum, das wir besucht haben, zeigt moderne Kunst. {Det,Noun,Noun,Noun,Vb,Vb,Vb,Adj,Noun} # The museum we visited shows modern art.
Die Straßenbahn fährt alle zehn Minuten ins Zentrum. {Det,Noun,Vb,Det,Val,Noun,Prep,Det,Noun} # The tram goes downtown every ten minutes.
Am Abend sitzen viele junge Leute am Ufer des Flusses. {Prep,Det,Noun,Vb,Det,Adj,Noun,Prep,Det,Noun,Det,Noun} # In the evening many young people sit on the bank of the river.
Der Bürgermeister eröffnet morgen den neuen Spielplatz im Stadtpark. {Det,Noun,Vb,Date,Det,Adj,Noun,Prep,Det,Noun} # Tomorrow the mayor opens the new playground in the city park.
Die Feuerwehr löschte den Brand in dem leeren Lagerhaus. {Det,Noun,Vb,Det,Noun,Prep,Det,Adj,Noun} # The fire brigade put out the fire in the empty warehouse.
Unsere Wohnung liegt ruhig, obwohl der Bahnhof nah ist. {Poss,Noun,Vb,Adv,Conj,Det,Noun,Adj,Vb} # Our apartment is in a quiet spot although the station is close.
Auf dem Wochenmarkt verkaufen die Bauern Honig und Käse. {Prep,Det,Noun,Vb,Det,Noun,Noun,Conj,Noun} # At the weekly market the farmers sell honey and cheese.
Die Post befindet sich gegenüber der kleinen Buchhandlung. {Det,Noun,Vb,Noun,Prep,Det,Adj,Noun} # The post office is opposite the small bookshop.
Er wohnt in einem ruhigen Vorort im Süden der Stadt. {Noun,Vb,Prep,Det,Adj,Noun,Prep,Det,Noun,Det,Noun} # He lives in a quiet suburb in the south of the city.
Das Schloss auf dem Hügel ist im Sommer für Besucher geöffnet. {Det,Noun,Prep,Det,Noun,Vb,Prep,Det,Noun,Prep,Noun,Adj} # The castle on the hill is open to visitors in summer.
Wenn es regnet, nehmen wir lieber den Bus. {Conj,Noun,Vb,Vb,Noun,Adv,Det,Noun} # When it rains, we prefer to take the bus.
Die engen Gassen der Altstadt sind abends hell beleuchtet. {Det,Adj,Noun,Det,Noun,Vb,Adv,Adv,Adj} # The narrow lanes of the old town are brightly lit in the evening.
Neben der Schule wurde ein modernes Schwimmbad gebaut. {Prep,Det,Noun,Vb,Det,Adj,Noun,Vb} # A modern swimming pool was built next to the school.

# level 2: leisure, sport and culture
Mein Freund spielt jeden Dienstag Tennis mit seinem Kollegen. {Poss,Noun,Vb,Det,Date,Noun,Prep,Poss,Noun} # My friend plays tennis with his colleague every Tuesday.
Wir haben gestern Abend einen spannenden Krimi im Fernsehen gesehen. {Noun,Vb,Date,Noun,Det,Adj,Noun,Prep,Det,Noun,Vb} # Last night we watched an exciting crime drama on television.
Sie liest gern dicke Romane und hört dabei leise Musik. {Noun,Vb,Adv,Adj,Noun,Conj,Vb,Adv,Adj,Noun} # She likes reading thick novels and listens to quiet music while doing so.
Die Mannschaft hat das wichtige Spiel knapp verloren. {Det,Noun,Vb,Det,Adj,Noun,Adv,Vb} # The team narrowly lost the important game.
Am Samstag gehen wir mit Freunden ins Theater. {Prep,Det,Date,Vb,Noun,Prep,Noun,Prep,Det,Noun} # On Saturday we are going to the theatre with friends.
Er sammelt seit seiner Kindheit alte Münzen und Briefmarken. {Noun,Vb,Prep,Poss,Noun,Adj,Noun,Conj,Noun} # He has collected old coins and stamps since his childhood.
Die Kinder spielen im Garten Verstecken, bis es dunkel wird. {Det,Noun,Vb,Prep,Det,Noun,Noun,Conj,Noun,Adj,Vb} # The children play hide-and-seek in the garden until it gets dark.
Meine Schwester malt wunderschöne Landschaften mit Ölfarben. {Poss,Noun,Vb,Adj,Noun,Prep,Noun} # My sister paints beautiful landscapes in oils.
Wir wandern im Urlaub jeden Tag auf einen anderen Gipfel. {Noun,Vb,Prep,Det,Noun,Det,Noun,Prep,Det,Adj,Noun} # On holiday we hike up a different peak every day.
Der Sänger, der gestern aufgetreten ist, hat eine tiefe Stimme. {Det,Noun,Noun,Date,Vb,Vb,Vb,Det,Adj,Noun} # The singer who performed yesterday has a deep voice.
Ich möchte dieses Jahr endlich Klavier spielen lernen. {Noun,Vb,Det,Noun,Adv,Noun,Vb,Vb} # This year I finally want to learn to play the piano.
Die Zuschauer klatschen laut, als der Künstler die Bühne betritt. {Det,Noun,Vb,Adv,Conj,Det,Noun,Det,Noun,Vb} # The audience claps loudly as the artist walks onto the stage.
Mein Vater angelt am Wochenende gern an einem stillen Fluss. {Poss,Noun,Vb,Prep,Det,Noun,Adv,Prep,Det,Adj,Noun} # On weekends my father likes to fish at a quiet river.
Sie tanzt zweimal pro Woche in einer kleinen Tanzschule. {Noun,Vb,Adv,Prep,Noun,Prep,Det,Adj,Noun} # She dances twice a week at a small dance school.
Wir haben im Zoo Löwen, Affen und Giraffen gesehen. {Noun,Vb,Prep,Det,Noun,Noun,Noun,Conj,Noun,Vb} # At the zoo we saw lions, monkeys and giraffes.
Der Junge baut mit seinem Großvater ein Vogelhaus aus Holz. {Det,Noun,Vb,Prep,Poss,Noun,Det,Noun,Prep,Noun} # The boy builds a wooden birdhouse with his grandfather.
Nach dem Training duschen die Spieler und gehen nach Hause. {Prep,Det,Noun,Vb,Det,Noun,Conj,Vb,Prep,Noun} # After training the players shower and go home.
Die Band spielt heute Abend auf dem Fest im Dorf. {Det,Noun,Vb,Date,Noun,Prep,Det,Noun,Prep,Det,Noun} # The band is playing tonight at the festival in the village.
Er schwimmt jeden Morgen zwanzig Bahnen im Hallenbad. {Noun,Vb,Det,Noun,Val,Noun,Prep,Det,Noun} # He swims twenty lengths in the indoor pool every morning.

# level 2: feelings and descriptions
Sie ist traurig, weil ihre beste Freundin weggezogen ist. {Noun,Vb,Adj,Conj,Poss,Adj,Noun,Vb,Vb} # She is sad because her best friend has moved away.
Der kleine Junge hat Angst vor dem großen Hund. {Det,Adj,Noun,Vb,Noun,Prep,Det,Adj,Noun} # The little boy is afraid of the big dog.
Ich freue mich sehr auf die langen Ferien im August. {Noun,Vb,Noun,Adv,Prep,Det,Adj,Noun,Prep,Det,Date} # I am really looking forward to the long holidays in August.
Unsere Lehrerin ist streng, aber immer gerecht und geduldig. {Poss,Noun,Vb,Adj,Conj,Adv,Adj,Conj,Adj} # Our teacher is strict but always fair and patient.
Er war sehr nervös, bevor er die Rede hielt. {Noun,Vb,Adv,Adj,Conj,Noun,Det,Noun,Vb} # He was very nervous before he gave the speech.
Die Nachricht hat meine Eltern sehr überrascht. {Det,Noun,Vb,Poss,Noun,Adv,Vb} # The news surprised my parents a lot.
Meine Tante ist eine fröhliche und großzügige Frau. {Poss,Noun,Vb,Det,Adj,Conj,Adj,Noun} # My aunt is a cheerful and generous woman.
Wir sind müde, denn die Reise war lang und anstrengend. {Noun,Vb,Adj,Conj,Det,Noun,Vb,Adj,Conj,Adj} # We are tired, for the trip was long and exhausting.
Das neue Sofa ist viel bequemer als der alte Sessel. {Det,Adj,Noun,Vb,Adv,Adj,Conj,Det,Adj,Noun} # The new sofa is much more comfortable than the old armchair.
Er ärgert sich über den lauten Lärm auf der Straße. {Noun,Vb,Noun,Prep,Det,Adj,Noun,Prep,Det,Noun} # He is annoyed about the loud noise in the street.
Die Kinder waren glücklich, als sie den Schnee sahen. {Det,Noun,Vb,Adj,Conj,Noun,Det,Noun,Vb} # The children were happy when they saw the snow.
Ihr Zimmer ist klein, aber hell und gemütlich. {Poss,Noun,Vb,Adj,Conj,Adj,Conj,Adj} # Her room is small but bright and cosy.
Ich bin sicher, dass er die Wahrheit gesagt hat. {Noun,Vb,Adj,Conj,Noun,Det,Noun,Vb,Vb} # I am sure that he told the truth.
Der Hund wirkt ängstlich, wenn fremde Leute kommen. {Det,Noun,Vb,Adj,Conj,Adj,Noun,Vb} # The dog seems anxious when strangers come.

# level 2: questions, future and negation
Wo hast du deinen neuen Regenschirm gekauft? {QuestionWord,Vb,Noun,Poss,Adj,Noun,Vb} # Where did you buy your new umbrella?
Warum kommt der Zug heute schon wieder zu spät? {QuestionWord,Vb,Det,Noun,Date,Adv,Adv,Adv,Adv} # Why is the train late yet again today?
Wann beginnt das Konzert in der alten Kirche? {QuestionWord,Vb,Det,Noun,Prep,Det,Adj,Noun} # When does the concert in the old church begin?
Wer hat den letzten Keks aus der Dose genommen? {QuestionWord,Vb,Det,Adj,Noun,Prep,Det,Noun,Vb} # Who took the last biscuit out of the tin?
Wie lange dauert die Fahrt mit dem Auto nach Wien? {QuestionWord,Adv,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun} # How long does the drive to Vienna take?
Was möchtest du heute Abend zum Essen kochen? {QuestionWord,Vb,Noun,Date,Noun,Prep,Det,Noun,Vb} # What would you like to cook for dinner tonight?
Welchen Film möchtest du am Wochenende sehen? {QuestionWord,Noun,Vb,Noun,Prep,Det,Noun,Vb} # Which film would you like to see on the weekend?
Wir werden nächsten Sommer ein kleines Haus am Meer mieten. {Noun,Vb,Adj,Noun,Det,Adj,Noun,Prep,Det,Noun,Vb} # Next summer we will rent a small house by the sea.
Sie wird morgen früh mit dem ersten Zug abreisen. {Noun,Vb,Date,Adv,Prep,Det,Val,Noun,Vb} # She will leave early tomorrow on the first train.
Ich werde dich anrufen, sobald ich angekommen bin. {Noun,Vb,Noun,Vb,Conj,Noun,Vb,Vb} # I will call you as soon as I have arrived.
Er hat seine Hausaufgaben noch nicht gemacht. {Noun,Vb,Poss,Noun,Adv,Negative,Vb} # He has not done his homework yet.
Wir konnten wegen des starken Regens nicht draußen spielen. {Noun,Vb,Prep,Det,Adj,Noun,Negative,Adv,Vb} # We could not play outside because of the heavy rain.
Sie hat keinen Hunger, weil sie spät gefrühstückt hat. {Noun,Vb,Det,Noun,Conj,Noun,Adv,Vb,Vb} # She is not hungry because she had a late breakfast.
Bring bitte die leeren Flaschen in den Keller. {Vb,Expr,Det,Adj,Noun,Prep,Det,Noun} # Please take the empty bottles to the basement.
`

test('tagger-spec:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
