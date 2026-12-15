/* Zauberwelt – Inhalte: Wörter, Bilder, Bereiche, Bewohner der Zauberwelt */
'use strict';

const NUM = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
const LN = { A: 'A', B: 'Be', C: 'Ze', D: 'De', E: 'E', F: 'Eff', G: 'Ge', H: 'Ha', I: 'I', J: 'Jott', K: 'Ka', L: 'Ell', M: 'Emm', N: 'Enn', O: 'O', P: 'Pe', Q: 'Ku', R: 'Ärr', S: 'Ess', T: 'Te', U: 'U', V: 'Fau', W: 'We', X: 'Ix', Y: 'Üpsilon', Z: 'Zett', 'Ä': 'Ä', 'Ö': 'Ö', 'Ü': 'Ü' };

const AREA_META = {
  zahlen: { label: 'Zahlen', ico: '1 2 3', intro: 'Zahlen!' },
  rechnen: { label: 'Rechnen', ico: '2+1', intro: 'Rechnen!' },
  buchstaben: { label: 'Buch&shy;staben & Silben', ico: 'A B C', intro: 'Buchstaben und Silben!' },
  formen: { label: 'Formen & Farben', svg: '<svg viewBox="0 0 124 40" aria-hidden="true"><polygon points="20,3 39,37 1,37" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="62" cy="20" r="17" fill="#fff"/><rect x="86" y="3" width="34" height="34" rx="5" fill="#fff"/></svg>', intro: 'Formen und Farben!' },
  raum: { label: 'Rich&shy;tungen', svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v30M5 20h30M14 11l6-6 6 6M14 29l6 6 6-6M11 14l-6 6 6 6M29 14l6 6-6 6"/></g></svg>', intro: 'Oben, unten, links und rechts!' },
  passt: { label: 'Was passt nicht?', emo: '🍎🍐🚗', intro: 'Jetzt wird geknobelt!' },
  zeit: { label: 'Zeit & Ge&shy;schich&shy;ten', four: ['🌷', '☀️', '🍂', '❄️'], intro: 'Jahreszeiten und Geschichten!' },
  gedaechtnis: { label: 'Ge&shy;dächtnis', emo: '🃏', intro: 'Gedächtnis! Pass gut auf.' },
  mix: { label: 'Über&shy;raschung', emo: '🎁', intro: 'Überraschung!' },
};

const plainLabel = a => AREA_META[a].label.replace(/&shy;/g, '');

/* ---------- Jahreszeiten und Monate (für Aufgaben und die Zauberwelt) ---------- */
const SEASONS = [
  { id: 'fruehling', n: 'Frühling', e: '🌷', say: 'Frühling! Die Blumen blühen.', fact: 'Im Frühling blühen die Blumen.',
    items: [['🌷', 'Tulpe'], ['🐣', 'Küken'], ['🐝', 'Biene'], ['🌸', 'Blüte'], ['🌱', 'Pflänzchen'], ['🐰', 'Osterhase']] },
  { id: 'sommer', n: 'Sommer', e: '☀️', say: 'Sommer! Die Sonne scheint warm.', fact: 'Im Sommer ist es warm und wir gehen baden.',
    items: [['🍦', 'Eis'], ['🏖️', 'Strand'], ['🩳', 'kurze Hose'], ['🍉', 'Melone'], ['🌻', 'Sonnenblume'], ['🍓', 'Erdbeere']] },
  { id: 'herbst', n: 'Herbst', e: '🍂', say: 'Herbst! Die bunten Blätter fallen.', fact: 'Im Herbst fallen die bunten Blätter von den Bäumen.',
    items: [['🍂', 'Laub'], ['🍁', 'Ahornblatt'], ['🎃', 'Kürbis'], ['🌰', 'Kastanie'], ['🍄', 'Pilz'], ['🪁', 'Drachen']] },
  { id: 'winter', n: 'Winter', e: '❄️', say: 'Winter! Es schneit.', fact: 'Im Winter ist es kalt und es schneit.',
    items: [['⛄', 'Schneemann'], ['🧣', 'Schal'], ['🧤', 'Handschuhe'], ['🎄', 'Weihnachtsbaum'], ['🛷', 'Schlitten'], ['⛸️', 'Schlittschuhe']] },
];
const SEASON_BY_ID = Object.fromEntries(SEASONS.map(x => [x.id, x]));
const MONTHS = [
  { n: 'Januar', e: '⛄', s: 'winter' }, { n: 'Februar', e: '🎭', s: 'winter' }, { n: 'März', e: '🌱', s: 'fruehling' },
  { n: 'April', e: '🐣', s: 'fruehling' }, { n: 'Mai', e: '🌷', s: 'fruehling' }, { n: 'Juni', e: '🍓', s: 'sommer' },
  { n: 'Juli', e: '🏖️', s: 'sommer' }, { n: 'August', e: '🍦', s: 'sommer' }, { n: 'September', e: '🍎', s: 'herbst' },
  { n: 'Oktober', e: '🎃', s: 'herbst' }, { n: 'November', e: '🏮', s: 'herbst' }, { n: 'Dezember', e: '🎄', s: 'winter' },
];
// Jahreszeit nach Kalender (Nordhalbkugel)
const seasonNow = () => MONTHS[new Date().getMonth()].s;
// Jahreszeiten-Knöpfe in der Zauberwelt: wie Lotta den Knopf nennt
const SEASON_TIP = { fruehling: 'die Blume', sommer: 'die kleine Sonne', herbst: 'das Blatt', winter: 'die Schneeflocke' };
const seasonTip = id => `Tippe oben auf ${SEASON_TIP[id]}, dann wird es ${SEASON_BY_ID[id].n}!`;
// Vornamen, die Lotta selbst sagen kann (allgemeine Liste häufiger Namen in Deutschland, Aufnahme „Name!“)
const NAMES = (
  'Mia Emilia Sofia Sophia Sophie Sofie Hannah Hanna Emma Lina Mila Ella Lea Leah Clara Klara ' +
  'Marie Lena Leni Ida Frieda Frida Anna Lia Luisa Louisa Mathilda Matilda Lilly Lilli Lili Emily ' +
  'Emilie Charlotte Lotta Lotte Leonie Amelie Johanna Nele Lara Laura Maja Maya Paula Pia Greta Ronja ' +
  'Romy Rosalie Thea Theresa Juna Alina Elisa Elena Helena Isabella Isabel Sarah Sara Valentina Victoria Viktoria ' +
  'Zoe Amira Aylin Elif Defne Zeynep Nora Liv Malia Mira Melina Mara Marlene Magdalena Antonia Josefine ' +
  'Josephine Carla Karla Carlotta Ava Luna Merle Fiona Finja Jana Julia Katharina Lisa Luise Milena Melissa ' +
  'Miriam Nina Olivia Rebekka Sina Svea Tilda Vanessa Yara Linda Jasmin Yasmin Leila Layla Annika Anni ' +
  'Alma Aurora Ayla Carolin Selin Daria Diana Edda Elina Eliana Ellen Elsa Eva Fenja Franziska Freya ' +
  'Hedda Helene Inga Jolina Kim Kira Liana Lorena Lucia Lucy Lynn Malin Marla Martha Mathea Mina ' +
  'Nala Naomi Nelly Paulina Philippa Rosa Ruby Sienna Smilla Stella Tessa Valerie Wilma Elisabeth Alessia Amina ' +
  'Fatima Mariam Ela Ada Azra Alexandra Anastasia Natalia Chiara Leonora Ilvy Ivy Hailey Jule Juli Lucie ' +
  'Malou Neele Tabea Zoey Elly Ellie Noah Ben Matteo Leon Finn Fynn Elias Paul Luca Luka ' +
  'Henry Henri Felix Emil Theo Leo Jonas Anton Liam Louis Luis Jakob Jacob Maximilian Max Oskar ' +
  'Oscar Moritz Mats Matti Milan Julian Levi David Samuel Alexander Vincent Lukas Lucas Jona Johannes Karl ' +
  'Carl Linus Hannes Mattis Mathis Tim Tom Nico Niklas Nils Philipp Simon Raphael Rafael Valentin Aaron ' +
  'Adam Ali Mohammed Yusuf Emir Elia Elian Ole Jan Lenny Lennard Lennart Leonard Lias Malte Mika ' +
  'Mio Michael Benjamin Benedikt Bruno Charlie Konstantin Constantin Daniel Dominik Erik Eric Fabian Ferdinand Florian Frederik ' +
  'Friedrich Fritz Gabriel Georg Hamza Hugo Ilias Jannik Jannis Joel Johann Jonathan Joshua Josua Julius Justus ' +
  'Kilian Kian Lars Laurin Leopold Lorenz Magnus Marlon Marvin Matthias Maxim Merlin Noel Omar Oliver Pascal ' +
  'Peter Robin Ruben Sebastian Silas Theodor Tobias Yannick Kerem Deniz Can Mert Emre Aras Arda Efe ' +
  'Yasin Yunus Ibrahim Mustafa Ahmed Hassan Amir Karim Malik Elyas Adrian August Arthur Artur Carlo Colin ' +
  'Damian Diego Enno Emilio Fiete Hendrik Henrik Jasper Jonte Kai Kalle Levin Marco Mario Milo Neo ' +
  'Nick Piet Rayan Sam Till Timo Tristan Viktor Victor Elijah Aiden Bastian Benno Hanno Jonah Lino ' +
  'Lio Luan Mattheo Thilo Tilo Vito Willi ' +
  // dazu seit Version 2.2: weitere häufige Namen von Kindern und Erwachsenen (zusammen gut 1000)
  'Emely Emelie Amalia Amelia Aurelia Cecilia Celina Celine Christina Christine Dana Denise Dilara ' +
  'Ecrin Eileen Eleni Eleonora Elin Elise Elora Emi Enna Esma Estelle Fabienne Felicitas Felicia Fine ' +
  'Flora Franka Frederike Friederike Gina Giulia Hanne Heidi Helin Henriette Henrike Hermine Ines ' +
  'Isabell Isabelle Isa Isla Jette Jolie Josy Josefa Juliana Juliane Juliette Jasmina Kaja Karina ' +
  'Katja Katrin Kiara Kimberly Lana Larissa Laila Leana Leandra Lene Leona Leyla Liah Lilian Liliana ' +
  'Lilia Linnea Livia Liya Lola Louise Luana Luzia Lya Madita Maira Malea Malina Mareike Mariella ' +
  'Marielle Marina Marit Marleen Marlen Medina Meike Melia Melanie Melek Michelle Milla Nayla Nela ' +
  'Nelia Nika Nike Noemi Noelia Nova Ophelia Pauline Penelope Rahel Rania Ricarda Rieke Rina Romina ' +
  'Ruth Sabrina Saphira Selina Seraphina Sila Sonja Stefanie Talia Tamara Tara Tina Theresia Tilly ' +
  'Tuana Valeria Vera Verena Vivian Viola Yuna Zara Zehra Amy Alicia Alice Aliya Angelina Annabell ' +
  'Annabelle Anne Annelie Annemarie Ariana Ayleen Bella Bianca Carina Caroline Carolina Cataleya Clea ' +
  'Cleo Dalia Daniela Delia Dorothea Elea Eliza Elli Enya Esther Evelyn Fee Felina Fenna Fritzi Gloria ' +
  'Hanni Helen Hira Ilka Ira Irina Jil Jill Joana Joline Josi Judith Kaya Lale Leia Lenja Lieselotte ' +
  'Lilo Line Lisbeth Liz Lou Luzie Maila Mariana Marieke Mathilde Mayla Meryem Milana Minna Mona Nadia ' +
  'Nadine Nahla Naila Nathalie Nelli Nicole Nila Nisa Noa Norah Paloma Patrizia Pina Rabea Rosie ' +
  'Sandra Sanja Saskia Selma Sena Susanna Svenja Talea Toni Una Ylvi Yasemin Anja Claudia Sabine Petra ' +
  'Andrea Susanne Monika Birgit Ute Karin Gabriele Renate Ursula Heike Kerstin Silke Simone Tanja ' +
  'Manuela Jessica Jennifer Martina Bettina Christiane Cornelia Doris Elke Gisela Ingrid Jutta Marion ' +
  'Regina Sylvia Silvia Anke Antje Britta Dagmar Ilse Inge Hildegard Margarete Brigitte Barbara ' +
  'Angelika Beate Kathrin Nadja Natascha Ramona Steffi Yvonne Annette Bärbel Carmen Eva-Maria ' +
  'Anna-Lena Anna-Maria Marie-Sophie Lea-Sophie Mia-Sophie Emma-Sophie Ella-Marie Lina-Marie ' +
  'Leni-Marie Ida-Marie Abdullah Ahmad Ahmet Alessandro Alex Amin Andreas Andrej Antonio Armin Arne ' +
  'Arian Aris Arvid Ayaz Baran Benedict Berat Bjarne Björn Bo Caspar Kaspar Cedric Chris Christian ' +
  'Christoph Clemens Collin Cornelius Darius Dario Dean Dennis Eddie Edgar Eduard Eliah Eliano Emanuel ' +
  'Enes Eren Ethan Finley Flynn Gustav Hans Harun Heinrich Henning Hennes Ian Ilyas Imran Ivan James ' +
  'Jamie Janne Jano Janosch Jarne Jaron Jason Jayden Jeremy Jesper Jim Johan Jon Joris Josef Joseph ' +
  'Juri Justin Kaan Kevin Konrad Kurt Leander Lennox Leonardo Leonhard Lian Lion Lorenzo Ludwig Mads ' +
  'Manuel Marc Marcel Marek Marius Mark Markus Martin Matthis Mattes Mehmet Michel Miran Mohamed ' +
  'Muhammad Nael Nathan Nelio Nevio Niclas Niko Nikolai Nikolas Oke Ömer Otto Pablo Patrick Pepe Phil ' +
  'Philip Rasmus Richard Robert Rocco Roman Ron Rudi Rune Ryan Salih Sami Santiago Sascha Severin ' +
  'Sinan Stefan Sven Taylan Thomas Thore Tiago Timon Tjark Tobi Tommy Torben Wilhelm Xaver Yigit Zayn ' +
  'Lasse Joscha Jesko Franz Frieder Gregor Emilian Erwin Ferdi Filip Florentin Frederic Gideon Hamid ' +
  'Hasan Hüseyin Ilja Ismail Jannes Jannick Janek Jaro Jeremias Juan Julien Kenan Kerim Kjell Leif ' +
  'Lenn Lenni Mateo Mathias Mattia Maurice Micha Mikail Milian Musa Pius Quirin Raffael Rico Riccardo ' +
  'Romeo Selim Silvan Taha Tarik Tilman Tino Titus Tjorven Umut Valentino Vitus Yakup Yannis Zeno ' +
  'Frank Jürgen Uwe Klaus Wolfgang Dieter Günter Werner Manfred Bernd Holger Ralf Rainer Jörg Dirk ' +
  'Torsten Olaf Volker Heiko Thorsten Ulrich Reinhard Helmut Horst Gerhard Norbert Lothar Detlef Rolf ' +
  'Achim Axel Carsten Christof Gerd Harald Hartmut Joachim Kai-Uwe Rüdiger Steffen Udo Walter Wilfried ' +
  'Hubert Herbert Ernst Albert Ben-Luca Paul-Luca Luca-Noah Jan-Luca Jan-Niklas Tim-Luca Alea Alia ' +
  'Amalie Annalena Bente Berit Charlotta Dina Emine Emmi Emmy Finnja Hedi Hella Ivana Jamila Janina ' +
  'Jelena Joelle Jolien Josephina Klea Lavinia Lilith Lisann Lorina Lotti Luzi Malena Merve Mette ' +
  'Milou Mirja Nell Oda Rike Samira Sanna Sarina Tonia Vivien Wiebke Yasmina Alva Anas Ari Bennet Bela ' +
  'Carlos Cem Damir Dante Davide Emin Fabio Gian Hagen Henk Jarik Jesse Keno Kimi Leano Leonas Levent ' +
  'Liano Maik Marten Matheo Okan Paolo Raik Ricardo Ruven Sandro Semih Thiago Timur Vince Yasir'
).split(' ');
// Schreibweise vereinheitlichen: Groß/klein egal, „Anna Lena“ = „Anna-Lena“, Akzente (Zoé, Chloé) zählen nicht
const nameKey = n => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0327]/g, '').normalize('NFC').replace(/\s*-\s*|\s+/g, '-');
const NAME_IDX = new Map(NAMES.map(n => [nameKey(n), n]));
const nameText = (name = S.name) => { const n = NAME_IDX.get(nameKey(name)); return n ? `${n}!` : ''; };
// Text der Lotta-Aufnahme für den Namen des Kindes, wenn Lotta ihn kennt und geladen ist
const lottaName = () => { const t = nameText(); return t && CFG.voiceMode === 'lotta' && Voice.has(t) ? t : ''; };
// Schmuck, der nur in einer Jahreszeit in der Zauberwelt steht (zum Antippen)
const WORLD_DECOS = [
  { s: 'fruehling', e: '🐣', f: 'kueken_ei', x: 2130, y: 962, size: 62, say: 'Ein Küken ist geschlüpft!' },
  { s: 'fruehling', e: '🌱', f: 'spross', x: 1460, y: 930, size: 46, say: 'Ein kleines Pflänzchen wächst.' },
  { s: 'fruehling', e: '🌼', f: 'margeriten', x: 2720, y: 968, size: 54, say: 'Schau, die ersten Blumen!' },
  { s: 'sommer', e: '⛱️', f: 'schirm', x: 3600, y: 905, size: 120, say: 'Ein Sonnenschirm am Strand!' },
  { s: 'sommer', e: '🍓', f: 'erdbeeren', x: 780, y: 962, size: 46, say: 'Erdbeeren! Lecker!' },
  { s: 'sommer', e: '🍉', f: 'melone', x: 2660, y: 976, size: 62, say: 'Eine Melone! Die ist schön saftig.' },
  { s: 'herbst', e: '🎃', f: 'kuerbis', x: 2070, y: 968, size: 80, say: 'Ein großer Kürbis!' },
  { s: 'herbst', e: '🍄', f: 'pilze', x: 790, y: 962, size: 54, say: 'Im Herbst wachsen Pilze.' },
  { s: 'herbst', e: '🌰', f: 'kastanie', x: 1460, y: 935, size: 42, say: 'Eine Kastanie!' },
  { s: 'herbst', e: '🪁', f: 'drachen', x: 2830, y: 330, size: 96, say: 'Ein Drachen! Der Wind lässt ihn fliegen.', anim: 'sway' },
  { s: 'winter', e: '⛄', f: 'schneemann', x: 2140, y: 968, size: 124, say: 'Ein Schneemann! Brrr, ist das kalt.' },
  { s: 'winter', e: '🛷', f: 'schlitten', x: 2680, y: 978, size: 74, say: 'Ein Schlitten! Wir sausen den Berg hinunter.' },
  { s: 'winter', e: '🎄', f: 'weihnachtsbaum', x: 1530, y: 875, size: 140, say: 'Ein Weihnachtsbaum mit bunten Kugeln!' },
];

const BUDDIES = [
  { id: 'einhorn', e: '🦄', fig: 'einhorn', name: 'Luna', intro: 'Ich bin Luna, das Einhorn!' },
  { id: 'meerjungfrau', e: '🧜‍♀️', fig: 'meerjungfrau', name: 'Mira', intro: 'Ich bin Mira, die Meerjungfrau!' },
  { id: 'kaetzchen', e: '🐱', fig: 'katze', name: 'Mimi', intro: 'Ich bin Mimi, das Kätzchen. Miau!' },
  { id: 'fee', e: '🧚‍♀️', fig: 'fee', name: 'Fini', intro: 'Ich bin Fini, die kleine Fee!' },
];
const buddy = () => BUDDIES.find(b => b.id === S.buddy) || BUDDIES[0];

const THINGS = [
  { e: '🐟', s: 'Fisch', p: 'Fische', g: 'm' }, { e: '🐰', s: 'Häschen', p: 'Häschen', g: 'n' },
  { e: '🦄', s: 'Einhorn', p: 'Einhörner', g: 'n' }, { e: '🐞', s: 'Marienkäfer', p: 'Marienkäfer', g: 'm' },
  { e: '🦋', s: 'Schmetterling', p: 'Schmetterlinge', g: 'm' }, { e: '🐚', s: 'Muschel', p: 'Muscheln', g: 'f' },
  { e: '🍭', s: 'Lolli', p: 'Lollis', g: 'm' }, { e: '🌸', s: 'Blume', p: 'Blumen', g: 'f' },
  { e: '🍓', s: 'Erdbeere', p: 'Erdbeeren', g: 'f' }, { e: '🐥', s: 'Küken', p: 'Küken', g: 'n' },
  { e: '🐱', s: 'Katze', p: 'Katzen', g: 'f' }, { e: '🐢', s: 'Schildkröte', p: 'Schildkröten', g: 'f' },
  { e: '🍎', s: 'Apfel', p: 'Äpfel', g: 'm' }, { e: '🐙', s: 'Krake', p: 'Kraken', g: 'm' },
  { e: '🧁', s: 'Törtchen', p: 'Törtchen', g: 'n' },
];
const ein = g => g === 'f' ? 'eine' : 'ein';
const einAkk = g => g === 'f' ? 'eine' : g === 'm' ? 'einen' : 'ein';
const amount = (n, t) => n === 1 ? `${ein(t.g)} ${t.s}` : `${NUM[n]} ${t.p}`;

const FEEDERS = [
  { a: '🐰', who: 'dem Häschen', Who: 'Das Häschen', f: '🥕', sg: 'Möhre', pl: 'Möhren', g: 'f' },
  { a: '🐵', who: 'dem Äffchen', Who: 'Das Äffchen', f: '🍌', sg: 'Banane', pl: 'Bananen', g: 'f' },
  { a: '🐿️', who: 'dem Eichhörnchen', Who: 'Das Eichhörnchen', f: '🌰', sg: 'Nuss', pl: 'Nüsse', g: 'f' },
  { a: '🦄', who: 'dem Einhorn', Who: 'Das Einhorn', f: '🍎', sg: 'Apfel', pl: 'Äpfel', g: 'm' },
  { a: '🐱', who: 'dem Kätzchen', Who: 'Das Kätzchen', f: '🐟', sg: 'Fisch', pl: 'Fische', g: 'm' },
  { a: '🐻', who: 'dem Bärchen', Who: 'Das Bärchen', f: '🍯', sg: 'Honigtopf', pl: 'Honigtöpfe', g: 'm' },
];
// Wegnehmen: wer geht wie weg
const LEAVERS = [
  { e: '🐦', p: 'Vögel', v: 'fly' }, { e: '🦋', p: 'Schmetterlinge', v: 'fly' }, { e: '🎈', p: 'Luftballons', v: 'fly' },
  { e: '🐟', p: 'Fische', v: 'swim' }, { e: '🐸', p: 'Frösche', v: 'hop' },
];
const LEAVE_VERB = { fly: ['fliegt weg', 'fliegen weg'], swim: ['schwimmt weg', 'schwimmen weg'], hop: ['hüpft weg', 'hüpfen weg'] };

// Anlaut-Wörter: nur Bilder, die Kinder eindeutig benennen
const WORDS = {
  A: [['Apfel', '🍎'], ['Affe', '🐒'], ['Ameise', '🐜'], ['Ananas', '🍍'], ['Anker', '⚓']],
  B: [['Banane', '🍌'], ['Baum', '🌳'], ['Biene', '🐝'], ['Bär', '🐻'], ['Blume', '🌸'], ['Brot', '🍞']],
  D: [['Delfin', '🐬'], ['Dino', '🦕'], ['Drache', '🐉']],
  E: [['Elefant', '🐘'], ['Ente', '🦆'], ['Erdbeere', '🍓']],
  F: [['Fisch', '🐟'], ['Frosch', '🐸'], ['Fuchs', '🦊'], ['Fee', '🧚'], ['Flugzeug', '✈️']],
  G: [['Gurke', '🥒'], ['Geschenk', '🎁'], ['Gespenst', '👻'], ['Glocke', '🔔'], ['Gitarre', '🎸']],
  H: [['Hase', '🐰'], ['Hund', '🐶'], ['Haus', '🏠'], ['Herz', '❤️'], ['Hut', '🎩'], ['Huhn', '🐔']],
  I: [['Igel', '🦔'], ['Insel', '🏝️']],
  J: [['Jacke', '🧥'], ['Jojo', '🪀']],
  K: [['Katze', '🐱'], ['Kuh', '🐮'], ['Krone', '👑'], ['Käse', '🧀'], ['Kerze', '🕯️']],
  L: [['Löwe', '🦁'], ['Lama', '🦙'], ['Lolli', '🍭'], ['Löffel', '🥄']],
  M: [['Maus', '🐭'], ['Mond', '🌙'], ['Muschel', '🐚'], ['Milch', '🥛'], ['Meerjungfrau', '🧜‍♀️']],
  N: [['Nase', '👃'], ['Nashorn', '🦏']],
  O: [['Ohr', '👂'], ['Oma', '👵'], ['Opa', '👴'], ['Otter', '🦦']],
  P: [['Pinguin', '🐧'], ['Pilz', '🍄'], ['Panda', '🐼'], ['Pizza', '🍕'], ['Papagei', '🦜']],
  R: [['Regenbogen', '🌈'], ['Rose', '🌹'], ['Rakete', '🚀'], ['Ring', '💍'], ['Roller', '🛴']],
  S: [['Sonne', '☀️'], ['Socke', '🧦'], ['Salat', '🥗']],
  T: [['Tiger', '🐯'], ['Tomate', '🍅'], ['Teddy', '🧸'], ['Trommel', '🥁']],
  U: [['Ufo', '🛸'], ['Uhr', '⌚']],
  W: [['Wal', '🐳'], ['Wolke', '☁️'], ['Wolf', '🐺'], ['Würfel', '🎲']],
  Z: [['Zebra', '🦓'], ['Zitrone', '🍋'], ['Zahn', '🦷'], ['Zelt', '⛺'], ['Zauberer', '🧙']],
};
const RHYMES = [
  [['Maus', '🐭'], ['Haus', '🏠']], [['Hase', '🐰'], ['Nase', '👃']], [['Kuh', '🐮'], ['Schuh', '👟']],
  [['Hund', '🐶'], ['Mund', '👄']], [['Rose', '🌹'], ['Hose', '👖']], [['Brot', '🍞'], ['Boot', '⛵']],
  [['Katze', '🐱'], ['Tatze', '🐾']], [['Schnee', '❄️'], ['Tee', '🍵']], [['Wal', '🐳'], ['Schal', '🧣']],
  [['Glocke', '🔔'], ['Socke', '🧦']], [['Zahn', '🦷'], ['Hahn', '🐓']], [['Bein', '🦵'], ['Schwein', '🐷']],
];
const LSETS = ['AEIOUMLSTH', 'AEIOUMLSTHBDFKNPRWZ', 'AEIOUMLSTHBDFKNPRWZGJ', 'AEIOUMLSTHBDFKNPRWZGJ', 'AEIOUMLSTHBDFKNPRWZGJ'];
const SIMILAR = { E: 'F', F: 'E', M: 'N', N: 'M', W: 'M', O: 'Q', P: 'B', B: 'P', R: 'P', D: 'O', I: 'L', L: 'I', T: 'I', U: 'V', H: 'N', K: 'X', Z: 'N', G: 'C', A: 'H', S: 'Z', J: 'I' };
const letterSet = lvl => LSETS[clamp(lvl, 1, 5) - 1].split('');

const COLORS = [
  { n: 'rot', c: '#ef4444' }, { n: 'blau', c: '#3b82f6' }, { n: 'gelb', c: '#facc15', light: true }, { n: 'grün', c: '#22c55e' },
  { n: 'lila', c: '#a855f7', fix: true }, { n: 'orange', c: '#fb923c', fix: true, light: true }, { n: 'rosa', c: '#f9a8d4', fix: true, light: true },
  { n: 'braun', c: '#92400e' }, { n: 'schwarz', c: '#1f2937' },
];
const COLOR_COUNT = [4, 7, 9, 9, 9];
const adj = c => c.fix ? c.n : c.n + 'e';
const colorTag = (c, word) => `<span class="cw" style="background:${c.c};color:${c.light ? '#3b2f00' : '#fff'}">${word}</span>`;

const STAR = (() => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = -Math.PI / 2 + i * Math.PI / 5; p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (54 + r * Math.sin(a)).toFixed(1)); } return p.join(' '); })();
const SHAPES = {
  kreis: { n: 'Kreis', pl: 'Kreise', g: 'm', c: 0, d: '<circle cx="50" cy="50" r="42"/>', fact: 'Ein Kreis ist ganz rund.' },
  dreieck: { n: 'Dreieck', pl: 'Dreiecke', g: 'n', c: 3, d: '<polygon points="50,9 93,87 7,87"/>', fact: 'Ein Dreieck hat drei Ecken.' },
  quadrat: { n: 'Quadrat', pl: 'Quadrate', g: 'n', c: 4, d: '<rect x="11" y="11" width="78" height="78" rx="5"/>', fact: 'Ein Quadrat hat vier gleich lange Seiten.' },
  stern: { n: 'Stern', pl: 'Sterne', g: 'm', c: -1, d: `<polygon points="${STAR}"/>`, fact: 'Der Stern hat fünf Zacken.' },
  herz: { n: 'Herz', pl: 'Herzen', g: 'n', c: -1, d: '<path d="M50 88 C 22 68 5 50 13 30 C 20 13 42 12 50 29 C 58 12 80 13 87 30 C 95 50 78 68 50 88 Z"/>', fact: '' },
  rechteck: { n: 'Rechteck', pl: 'Rechtecke', g: 'n', c: 4, d: '<rect x="4" y="25" width="92" height="50" rx="5"/>', fact: 'Ein Rechteck hat zwei lange und zwei kurze Seiten.' },
  oval: { n: 'Oval', pl: 'Ovale', g: 'n', c: 0, d: '<ellipse cx="50" cy="50" rx="46" ry="29"/>', fact: 'Ein Oval sieht aus wie ein Ei.' },
  raute: { n: 'Raute', pl: 'Rauten', g: 'f', c: 4, d: '<polygon points="50,4 88,50 50,96 12,50"/>', fact: 'Eine Raute hat vier Ecken.' },
  sechseck: { n: 'Sechseck', pl: 'Sechsecke', g: 'n', c: 6, d: '<polygon points="95,50 72.5,89 27.5,89 5,50 27.5,11 72.5,11"/>', fact: 'Ein Sechseck hat sechs Ecken.' },
};
const SHAPESETS = [
  ['kreis', 'dreieck', 'quadrat', 'stern', 'herz'],
  ['kreis', 'dreieck', 'quadrat', 'stern', 'herz', 'rechteck', 'oval'],
  ['kreis', 'dreieck', 'quadrat', 'stern', 'herz', 'rechteck', 'oval', 'raute'],
  ['kreis', 'dreieck', 'quadrat', 'stern', 'herz', 'rechteck', 'oval', 'raute', 'sechseck'],
  ['kreis', 'dreieck', 'quadrat', 'stern', 'herz', 'rechteck', 'oval', 'raute', 'sechseck'],
];
const ART = { m: 'der', f: 'die', n: 'das' };
const shapeSVG = (k, c) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" stroke="rgba(0,0,0,.14)" stroke-width="3" stroke-linejoin="round">${SHAPES[k].d}</g></svg>`;
const BALLOON_COLORS = ['#f87171', '#60a5fa', '#facc15', '#4ade80', '#c084fc', '#fb923c'];
function balloonSVG(color, label = '') {
  return `<svg viewBox="0 0 100 150" aria-hidden="true">
    <path d="M50 106 C 50 118, 41 124, 50 134 S 56 145, 50 150" stroke="#94a3b8" stroke-width="2.4" fill="none"/>
    <ellipse cx="50" cy="52" rx="42" ry="48" fill="${color}"/>
    <polygon points="43,100 57,100 50,109" fill="${color}"/>
    <ellipse cx="33" cy="31" rx="8" ry="15" fill="#fff" opacity=".45" transform="rotate(-20 33 31)"/>
    ${label ? `<text x="50" y="69" text-anchor="middle" font-size="46" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.22)" stroke-width="1.6">${label}</text>` : ''}
  </svg>`;
}
// Würfelaugen (Positionen in %)
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
const dieHTML = (n, cls = '') => `<div class="die ${cls}">${PIPS[n].map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join('')}</div>`;

const PAT_EMOJI = ['🐱', '🐶', '🐰', '🦄', '🐟', '🍓', '🌸', '⭐', '🍎', '🐞', '🦋', '🐥', '🍌', '🌙'];
const CATS = {
  meer: { after: 'Die anderen sind alle Meerestiere.', e: ['🐟', '🐠', '🐬', '🐳', '🐙', '🦀', '🐡'] },
  hof: { after: 'Die anderen sind alle Bauernhoftiere.', e: ['🐮', '🐷', '🐔', '🐴', '🐑', '🐐'] },
  wald: { after: 'Die anderen sind alle Waldtiere.', e: ['🦊', '🦔', '🦌', '🐿️', '🦉'] },
  obst: { after: 'Die anderen sind alle Obstsorten.', e: ['🍎', '🍌', '🍐', '🍇', '🍓', '🍒', '🍊', '🍉', '🍑'] },
  gemuese: { after: 'Die anderen sind alle Gemüsesorten.', e: ['🥕', '🥦', '🌽', '🥒', '🍆', '🥔'] },
  blumen: { after: 'Die anderen sind alle Blumen.', e: ['🌷', '🌸', '🌻', '🌹', '🌼'] },
  fahr: { after: 'Die anderen sind alle Fahrzeuge.', e: ['🚗', '🚌', '🚂', '🚲', '🚀', '🚁', '⛵', '🚜'] },
  kleid: { after: 'Die anderen sind alle Kleidungsstücke.', e: ['👗', '👕', '🧦', '👒', '🧢', '🧥', '👖'] },
  suess: { after: 'Die anderen sind alle Süßigkeiten.', e: ['🍭', '🍬', '🍫', '🍩', '🍪', '🧁'] },
  musik: { after: 'Die anderen sind alle Musikinstrumente.', e: ['🎸', '🥁', '🎺', '🎻', '🎹'] },
};
const CLOSE = [['obst', 'gemuese'], ['hof', 'wald'], ['obst', 'suess'], ['meer', 'wald']];

// Schatten: ähnliche Umrisse liegen in derselben Gruppe
const SHADOW_GROUPS = [
  ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐭', '🐨'],
  ['🐘', '🦒', '🐪', '🦕', '🐎', '🐄', '🐖', '🐓', '🦆', '🐢', '🐌', '🦀', '🐙', '🐳', '🐬', '🦋'],
  ['🚗', '🚲', '✈️', '🚀', '⛵', '🏠', '🎈', '☂️', '🔑', '✂️', '🎸', '👟', '🎩', '👑', '🍄', '🌵', '🍎', '🍌', '🍐', '🍇'],
];
const MEMO_EASY = ['🐶', '🦄', '🍎', '🚗', '⭐', '🎈', '🌸', '🐟', '🍦', '⚽', '🐞', '🌙'];
const MEMO_HARD = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵'];
const KIM_ITEMS = ['🍎', '🚗', '🎈', '⭐', '🐶', '🌸', '⚽', '🍦', '🦄', '🐟', '🎁', '🌙', '🐞', '🍓', '🏠', '🚀', '🧸', '🍌'];
const SIMON_PADS = [{ e: '🐸', c: '#86efac' }, { e: '🐥', c: '#fde68a' }, { e: '🐙', c: '#f9a8d4' }, { e: '🐳', c: '#93c5fd' }];

/* ================= Zauberwelt ================= */
// Die Welt ist 4800 × 1000 Einheiten groß: links Wald mit Teich, in der Mitte das Einhorntal, rechts Strand und Meer.
const WW = 4800, WH = 1000;
const REGIONS = [
  { id: 'wald', e: '🌲', x: 0, w: 1600 },
  { id: 'tal', e: '🏰', x: 1600, w: 1600 },
  { id: 'meer', e: '🌊', x: 3200, w: 1600 },
];
const HAB = {
  wald: { x0: 80, x1: 1560, y0: 820, y1: 975 },
  teichufer: { x0: 860, x1: 1290, y0: 795, y1: 820 },
  teich: { x0: 930, x1: 1200, y0: 772, y1: 778 },
  tal: { x0: 1650, x1: 3120, y0: 740, y1: 975 },
  strand: { x0: 3200, x1: 3700, y0: 790, y1: 975 },
  meer: { x0: 3980, x1: 4740, y0: 690, y1: 950 },
  wasser: { x0: 3800, x1: 4760, y0: 622, y1: 626 },
  himmelwald: { x0: 150, x1: 1550, y0: 130, y1: 430 },
  himmeltal: { x0: 1650, x1: 3150, y0: 130, y1: 430 },
  himmelmeer: { x0: 3250, x1: 4700, y0: 130, y1: 430 },
  himmel: { x0: 200, x1: 4600, y0: 120, y1: 400 },
  wiese: { x0: 1650, x1: 3120, y0: 560, y1: 860 },
};
// beh: walk, hop, crawl, fly, flutter, float, swim, jump, surface, static, perch
const WORLD = [
  { id: 'tulpe', e: '🌷', n: 'Eine Tulpe', the: 'die Tulpe', msg: 'Eine Tulpe wächst jetzt in deiner Zauberwelt!', say: 'Eine Tulpe. Sie duftet so gut!', beh: 'static', x: 1900, y: 905, size: 70, anim: 'sway' },
  { id: 'hase', e: '🐰', n: 'Ein Häschen', the: 'das Häschen', msg: 'Ein Häschen hüpft jetzt durch deine Zauberwelt!', say: 'Hopp, hopp! Ein Häschen.', beh: 'hop', hab: 'tal', size: 90, face: 'F' },
  { id: 'fisch', e: '🐠', n: 'Ein bunter Fisch', the: 'der bunte Fisch', msg: 'Ein bunter Fisch schwimmt jetzt im Meer!', say: 'Blubb, blubb! Ein Fisch.', beh: 'swim', hab: 'meer', size: 80, speed: 80 },
  { id: 'baum', e: '🌳', n: 'Ein Baum', the: 'der Baum', msg: 'Ein großer Baum wächst jetzt im Wald!', say: 'Der Baum rauscht im Wind.', beh: 'static', x: 320, y: 760, size: 330 },
  { id: 'schmetterling', e: '🦋', n: 'Ein Schmetterling', the: 'der Schmetterling', msg: 'Ein Schmetterling flattert jetzt durch deine Zauberwelt!', say: 'Ein Schmetterling. Flatter, flatter!', beh: 'flutter', hab: 'wiese', size: 60, face: 'F' },
  { id: 'einhorn', e: '🦄', n: 'Ein Einhorn', the: 'das Einhorn', msg: 'Ein Einhorn wohnt jetzt in deiner Zauberwelt!', say: 'Ein Einhorn! Es glitzert so schön.', beh: 'walk', hab: 'tal', size: 150, speed: 70, sparkle: true },
  { id: 'regenbogen', special: 'rainbow', e: '🌈', n: 'Ein Regenbogen', the: 'der Regenbogen', msg: 'Ein Regenbogen leuchtet jetzt über deiner Zauberwelt!', say: 'Ein Regenbogen!' },
  { id: 'delfin', e: '🐬', n: 'Ein Delfin', the: 'der Delfin', msg: 'Ein Delfin springt jetzt im Meer!', say: 'Ein Delfin! Hui!', beh: 'jump', hab: 'meer', size: 125, speed: 110 },
  { id: 'pilz', e: '🍄', n: 'Ein Zauberpilz', the: 'der Zauberpilz', msg: 'Ein Zauberpilz wächst jetzt im Wald!', say: 'Ein Zauberpilz. Schau, wie er wächst!', beh: 'static', x: 520, y: 900, size: 75, anim: 'sway' },
  { id: 'katze', e: '🐈', n: 'Ein Kätzchen', the: 'das Kätzchen', msg: 'Ein Kätzchen wohnt jetzt in deiner Zauberwelt!', say: 'Miau! Ein Kätzchen.', beh: 'walk', hab: 'tal', size: 95, speed: 55 },
  { id: 'fee', e: '🧚', n: 'Eine Fee', the: 'die Fee', msg: 'Eine kleine Fee zaubert jetzt in deiner Zauberwelt!', say: 'Eine Fee! Sie kann zaubern.', beh: 'fly', hab: 'himmeltal', size: 95, face: 'F', sparkle: true },
  { id: 'meerjungfrau', e: '🧜‍♀️', n: 'Eine Meerjungfrau', the: 'die Meerjungfrau', msg: 'Eine Meerjungfrau schwimmt jetzt im Meer!', say: 'Eine Meerjungfrau! Sie winkt dir zu.', beh: 'swim', hab: 'meer', size: 125, speed: 55, face: 'F' },
  { id: 'sonnenblume', e: '🌻', n: 'Eine Sonnenblume', the: 'die Sonnenblume', msg: 'Eine Sonnenblume wächst jetzt in deiner Zauberwelt!', say: 'Eine Sonnenblume. Sie ist so groß!', beh: 'static', x: 1760, y: 880, size: 115, anim: 'sway' },
  { id: 'pferd', e: '🐎', n: 'Ein Pferd', the: 'das Pferd', msg: 'Ein Pferd galoppiert jetzt durch deine Zauberwelt!', say: 'Ein Pferd! Es galoppiert ganz schnell.', beh: 'walk', hab: 'tal', size: 150, speed: 130 },
  { id: 'schloss', e: '🏰', n: 'Ein Zauberschloss', the: 'das Zauberschloss', msg: 'Ein Zauberschloss steht jetzt auf dem Hügel!', say: 'Im Schloss wird ein Fest gefeiert!', beh: 'static', x: 2400, y: 528, size: 280 },
  { id: 'schildkroete', e: '🐢', n: 'Eine Schildkröte', the: 'die Schildkröte', msg: 'Eine Schildkröte krabbelt jetzt am Strand!', say: 'Eine Schildkröte. Sie ist ganz langsam.', beh: 'crawl', hab: 'strand', size: 80, speed: 16 },
  { id: 'vogel', e: '🐦', n: 'Ein Vogel', the: 'der Vogel', msg: 'Ein Vogel fliegt jetzt durch deine Zauberwelt!', say: 'Piep, piep! Ein Vogel.', beh: 'fly', hab: 'himmel', size: 60, speed: 150 },
  { id: 'hund', e: '🐕', n: 'Ein Hündchen', the: 'das Hündchen', msg: 'Ein Hündchen spielt jetzt in deiner Zauberwelt!', say: 'Wau, wau! Ein Hündchen.', beh: 'walk', hab: 'tal', size: 100, speed: 95 },
  { id: 'muschel', e: '🐚', n: 'Eine Muschel', the: 'die Muschel', msg: 'Eine Muschel liegt jetzt am Strand!', say: 'Eine Muschel. Darin rauscht das Meer.', beh: 'static', x: 3330, y: 945, size: 55 },
  { id: 'igel', e: '🦔', n: 'Ein Igel', the: 'der Igel', msg: 'Ein Igel schnuppert jetzt durch den Wald!', say: 'Ein Igel. Er hat viele Stacheln.', beh: 'crawl', hab: 'wald', size: 70, speed: 22 },
  { id: 'krake', e: '🐙', n: 'Ein Krake', the: 'der Krake', msg: 'Ein Krake winkt jetzt aus dem Meer!', say: 'Ein Krake. Er hat acht Arme.', beh: 'swim', hab: 'meer', size: 105, speed: 30, face: 'F' },
  { id: 'marienkaefer', e: '🐞', n: 'Ein Marienkäfer', the: 'der Marienkäfer', msg: 'Ein Marienkäfer krabbelt jetzt durch deine Zauberwelt!', say: 'Ein Marienkäfer. Er bringt Glück.', beh: 'crawl', hab: 'tal', size: 42, speed: 14, face: 'F' },
  { id: 'kueken', e: '🐥', n: 'Ein Küken', the: 'das Küken', msg: 'Ein Küken piepst jetzt in deiner Zauberwelt!', say: 'Piep, piep! Ein Küken.', beh: 'hop', hab: 'tal', size: 60, face: 'F' },
  { id: 'schwan', e: '🦢', n: 'Ein Schwan', the: 'der Schwan', msg: 'Ein Schwan schwimmt jetzt auf dem Teich!', say: 'Ein Schwan. Er ist ganz weiß.', beh: 'surface', hab: 'teich', size: 90, speed: 20 },
  { id: 'wal', e: '🐳', n: 'Ein Wal', the: 'der Wal', msg: 'Ein Wal schwimmt jetzt im Meer!', say: 'Ein großer Wal! Er spritzt Wasser.', beh: 'swim', hab: 'meer', size: 210, speed: 35, spout: true },
  { id: 'eule', e: '🦉', n: 'Eine Eule', the: 'die Eule', msg: 'Eine Eule sitzt jetzt im Baum!', say: 'Huhu! Eine Eule.', beh: 'perch', x: 410, y: 592, size: 72, face: 'F' },
  { id: 'fuchs', e: '🦊', n: 'Ein Fuchs', the: 'der Fuchs', msg: 'Ein Fuchs schleicht jetzt durch den Wald!', say: 'Ein Fuchs. Er ist schlau.', beh: 'walk', hab: 'wald', size: 90, speed: 60, face: 'F' },
  { id: 'bluete', e: '🌸', n: 'Eine Blüte', the: 'die Blüte', msg: 'Eine Blüte blüht jetzt in deiner Zauberwelt!', say: 'Eine Blüte. Wie schön sie ist!', beh: 'static', x: 2960, y: 950, size: 62, anim: 'sway' },
  { id: 'glitzer', e: '✨', n: 'Zauberglitzer', the: 'der Zauberglitzer', msg: 'Zauberglitzer funkelt jetzt am Himmel!', say: 'Zauberglitzer! Es funkelt.', beh: 'float', hab: 'himmelmeer', size: 75, face: 'F', anim: 'twinkle' },
  { id: 'ballon', e: '🎈', n: 'Ein Luftballon', the: 'der Luftballon', msg: 'Ein Luftballon schwebt jetzt am Himmel!', say: 'Ein Luftballon. Er schwebt ganz hoch.', beh: 'float', hab: 'himmeltal', size: 85, face: 'F' },
  { id: 'reh', e: '🦌', n: 'Ein Reh', the: 'das Reh', msg: 'Ein Reh besucht jetzt den Wald!', say: 'Ein Reh. Es ist ganz scheu.', beh: 'walk', hab: 'wald', size: 135, speed: 70 },
  { id: 'krabbe', e: '🦀', n: 'Eine Krabbe', the: 'die Krabbe', msg: 'Eine Krabbe krabbelt jetzt am Strand!', say: 'Eine Krabbe. Sie läuft seitwärts.', beh: 'crawl', hab: 'strand', size: 62, speed: 40, face: 'F' },
  // neu in Version 2
  { id: 'frosch', e: '🐸', n: 'Ein Frosch', the: 'der Frosch', msg: 'Ein Frosch quakt jetzt am Teich!', say: 'Quak, quak! Ein Frosch.', beh: 'hop', hab: 'teichufer', size: 70, face: 'F' },
  { id: 'eichhoernchen', e: '🐿️', n: 'Ein Eichhörnchen', the: 'das Eichhörnchen', msg: 'Ein Eichhörnchen flitzt jetzt durch den Wald!', say: 'Ein Eichhörnchen. Es sammelt Nüsse.', beh: 'hop', hab: 'wald', size: 72 },
  { id: 'palme', e: '🌴', n: 'Eine Palme', the: 'die Palme', msg: 'Eine Palme wächst jetzt am Strand!', say: 'Eine Palme. Hier ist es warm.', beh: 'static', x: 3440, y: 790, size: 250, anim: 'sway-slow' },
  { id: 'segelboot', e: '⛵', n: 'Ein Segelboot', the: 'das Segelboot', msg: 'Ein Segelboot segelt jetzt auf dem Meer!', say: 'Ein Segelboot. Der Wind bläst in das Segel.', beh: 'surface', hab: 'wasser', size: 135, speed: 30, face: 'F' },
  { id: 'drache', e: '🐉', n: 'Ein kleiner Drache', the: 'der kleine Drache', msg: 'Ein kleiner Drache fliegt jetzt über deine Zauberwelt!', say: 'Ein kleiner Drache. Er ist ganz lieb.', beh: 'fly', hab: 'himmel', size: 165, speed: 70 },
  { id: 'biene', e: '🐝', n: 'Eine Biene', the: 'die Biene', msg: 'Eine Biene summt jetzt über die Wiese!', say: 'Summ, summ! Eine Biene.', beh: 'flutter', hab: 'wiese', size: 46 },
  { id: 'tanne', e: '🌲', n: 'Eine Tanne', the: 'die Tanne', msg: 'Eine Tanne wächst jetzt im Wald!', say: 'Eine Tanne. Sie ist immer grün.', beh: 'static', x: 690, y: 770, size: 290, anim: 'sway-slow' },
  { id: 'kugelfisch', e: '🐡', n: 'Ein Kugelfisch', the: 'der Kugelfisch', msg: 'Ein Kugelfisch schwimmt jetzt im Meer!', say: 'Ein Kugelfisch. Er macht sich ganz rund.', beh: 'swim', hab: 'meer', size: 78, speed: 45 },
  { id: 'ente', e: '🦆', n: 'Eine Ente', the: 'die Ente', msg: 'Eine Ente schwimmt jetzt auf dem Teich!', say: 'Quak! Eine Ente.', beh: 'surface', hab: 'teich', size: 72, speed: 28 },
  { id: 'schnecke', e: '🐌', n: 'Eine Schnecke', the: 'die Schnecke', msg: 'Eine Schnecke kriecht jetzt durch den Wald!', say: 'Eine Schnecke. Sie trägt ihr Haus.', beh: 'crawl', hab: 'wald', size: 52, speed: 8 },
  { id: 'schaf', e: '🐑', n: 'Ein Schaf', the: 'das Schaf', msg: 'Ein Schaf grast jetzt im Tal!', say: 'Mäh! Ein Schaf.', beh: 'walk', hab: 'tal', size: 105, speed: 35 },
  { id: 'otter', e: '🦦', n: 'Ein Otter', the: 'der Otter', msg: 'Ein Otter spielt jetzt im Meer!', say: 'Ein Otter. Er spielt so gern.', beh: 'swim', hab: 'meer', size: 95, speed: 70 },
  { id: 'insel', e: '🏝️', n: 'Eine Insel', the: 'die Insel', msg: 'Eine kleine Insel liegt jetzt im Meer!', say: 'Eine kleine Insel. Da möchte ich hin!', beh: 'static', x: 4470, y: 660, size: 220 },
  { id: 'pfau', e: '🦚', n: 'Ein Pfau', the: 'der Pfau', msg: 'Ein Pfau zeigt jetzt seine bunten Federn!', say: 'Ein Pfau. Schau, die bunten Federn!', beh: 'walk', hab: 'tal', size: 125, speed: 30, face: 'F' },
  { id: 'flamingo', e: '🦩', n: 'Ein Flamingo', the: 'der Flamingo', msg: 'Ein Flamingo steht jetzt am Strand!', say: 'Ein Flamingo. Er steht auf einem Bein.', beh: 'walk', hab: 'strand', size: 130, speed: 25 },
  { id: 'papagei', e: '🦜', n: 'Ein Papagei', the: 'der Papagei', msg: 'Ein Papagei fliegt jetzt durch den Wald!', say: 'Ein Papagei. Er ist so bunt!', beh: 'fly', hab: 'himmelwald', size: 66, speed: 130 },
];
const WORLD_BY_ID = Object.fromEntries(WORLD.map(w => [w.id, w]));
const BONUS = [
  { e: '🌼', f: 'margerite', n: 'Eine Blume', msg: 'Noch eine Blume wächst in deiner Zauberwelt!' },
  { e: '🌷', f: 'tulpe', n: 'Eine Tulpe', msg: 'Noch eine Tulpe wächst in deiner Zauberwelt!' },
  { e: '🌺', f: 'zauberbluete', n: 'Eine Zauberblüte', msg: 'Eine Zauberblüte wächst in deiner Zauberwelt!' },
  { e: '🍀', f: 'klee', n: 'Ein Glücksklee', msg: 'Ein Glücksklee wächst in deiner Zauberwelt!' },
  { e: '🌸', f: 'bluete', n: 'Eine Blüte', msg: 'Noch eine Blüte blüht in deiner Zauberwelt!' },
];
const worldDef = w => typeof w === 'string' ? WORLD_BY_ID[w] : w;

/* ================= Sätze ================= */
const PRAISE = ['Super!', 'Toll gemacht!', 'Ja, richtig!', 'Klasse!', 'Wunderbar!', 'Prima!', 'Ja, genau!', 'Spitze!', 'Juhu, richtig!', 'Das hast du toll gemacht!', 'Wow, super!', 'Ganz genau!'];
const PRAISE_NAME = ['Super gemacht,', 'Toll,', 'Klasse,', 'Prima,'];
const WRONG = ['Oh, das war es noch nicht. Probier es nochmal!', 'Fast! Versuch es noch einmal.', 'Nicht ganz. Du schaffst das!', 'Schau nochmal genau hin!'];
// wenn es innerhalb einer Runde eine Stufe schwerer wird
const HARDER = ['Jetzt wird es ein bisschen schwerer!', 'Das kannst du schon. Jetzt wird es kniffliger!'];
const HOME_TALK = [
  () => ['Hallo!', 'Was möchtest du spielen?'],
  () => ['Tippe auf ein Spiel, dann wächst deine Zauberwelt!'],
  () => ['Ich freue mich, dass du da bist!'],
  () => ['Du kannst die Tiere in deiner Zauberwelt antippen!'],
  () => ['Wische nach links und rechts. Da gibt es noch mehr zu entdecken!'],
  () => ['Tippe mal auf die Sonne!'],
  () => ['Tippe auf eine Wolke, dann regnet es!'],
  () => [buddy().intro],
  () => [seasonTip(pick(SEASONS.filter(x => x.id !== (typeof World === 'object' && World.season)).map(x => x.id)))],
];
const WORLD_LINES = {
  night: 'Gute Nacht, Zauberwelt!', day: 'Guten Morgen, Zauberwelt!', rain: 'Es regnet!', bloom: 'Schau mal, jetzt wachsen Blumen!',
  rainbowTemp: 'Ein Regenbogen!', huntStart: 'Suchspiel!', huntFound: 'Gefunden! Super!', huntWrong: 'Das ist es nicht. Such weiter!',
  huntHelp: 'Ich zeige es dir!', huntNone: 'Spiel erst ein bisschen, dann gibt es hier Tiere zu suchen.', swipe: 'Wische nach links und rechts, um alles zu sehen.',
  empty: 'Das ist deine Zauberwelt. Sie ist noch ganz leer.', emptyMore: 'Wenn du spielst, wächst hier etwas Schönes!',
  firefly: 'Glühwürmchen leuchten im Wald.', sleep: 'Psst, es schläft.',
  shooting: 'Eine Sternschnuppe! Wünsch dir was!',
  winterSleep: 'Psst! Es hält Winterschlaf.', snow: 'Es schneit!', snowman: 'Schau mal, ein Schneemann!', mushrooms: 'Schau mal, jetzt wachsen Pilze!',
};
