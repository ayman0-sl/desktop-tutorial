'use strict';
/* Vocabulary: high-frequency words (A1-B1) + test/academic words (B2-C1).
   Format per line: word|emoji|French translation|example sentence */
(function () {
  const RAW = {
    A1: `apple|🍎|pomme|I eat an apple every morning.
house|🏠|maison|Their house is near the park.
water|💧|eau|Please drink more water.
book|📖|livre|This book is very interesting.
friend|🧑‍🤝‍🧑|ami(e)|My best friend lives in Paris.
family|👨‍👩‍👧|famille|I spend Sunday with my family.
school|🏫|école|The school opens at eight.
car|🚗|voiture|He drives a red car.
dog|🐶|chien|The dog is sleeping on the sofa.
cat|🐱|chat|My cat likes milk.
sun|☀️|soleil|The sun is very hot today.
rain|🌧️|pluie|Take an umbrella, it will rain.
eat|🍽️|manger|We eat dinner at seven.
drink|🥤|boire|Do you want to drink something?
sleep|😴|dormir|I sleep eight hours a night.
work|💼|travail / travailler|She goes to work by bus.
happy|😀|heureux|I am happy to see you.
sad|😢|triste|He looks sad today.
big|🐘|grand / gros|They live in a big city.
small|🐭|petit|I have a small room.
morning|🌅|matin|I study English every morning.
night|🌙|nuit|The city is beautiful at night.
food|🍲|nourriture|The food here is delicious.
money|💰|argent|I need to save money.
time|⏰|temps / heure|What time is it?
day|📅|jour|Have a nice day!
city|🏙️|ville|Casablanca is a big city.
phone|📱|téléphone|My phone is on the table.
buy|🛒|acheter|I want to buy new shoes.
read|📚|lire|I read the news every day.
write|✍️|écrire|Please write your name here.
speak|🗣️|parler|Can you speak more slowly?
listen|👂|écouter|Listen to the teacher carefully.
open|🔓|ouvrir|Can you open the window?
close|🔒|fermer|Please close the door.
hot|🔥|chaud|The soup is too hot.
cold|🥶|froid|It is cold in winter.
new|✨|nouveau|I have a new job.
old|👴|vieux / ancien|This is an old building.
walk|🚶|marcher|I walk to school.`,
    A2: `weather|🌦️|météo / temps|The weather is nice today.
journey|🛤️|voyage / trajet|The journey took three hours.
vacation|🏖️|vacances|We went to Spain on vacation.
healthy|🥗|sain / en bonne santé|Vegetables are healthy.
borrow|🤲|emprunter|Can I borrow your pen?
lend|🤝|prêter|I can lend you my book.
expensive|💎|cher|This phone is too expensive.
cheap|🏷️|bon marché|Food at the market is cheap.
neighbor|🏘️|voisin|My neighbor is very kind.
explain|🧑‍🏫|expliquer|Can you explain this word?
forget|🤔|oublier|Don't forget your keys.
remember|🧠|se souvenir|I remember my first day at school.
decide|⚖️|décider|We decided to stay home.
improve|📈|améliorer|I want to improve my English.
practice|🏋️|pratiquer / pratique|Practice makes perfect.
mistake|❌|erreur|Everyone makes mistakes.
answer|💬|réponse / répondre|I don't know the answer.
question|❓|question|Can I ask a question?
crowded|👥|bondé|The bus was very crowded.
quiet|🤫|calme / silencieux|The library is quiet.
noisy|📢|bruyant|The street is noisy at night.
invite|💌|inviter|They invited us to dinner.
arrive|🛬|arriver|The train arrives at noon.
leave|🚪|partir / quitter|I leave home at seven.
career|🧑‍💼|carrière|She wants a career in medicine.
hobby|🎨|loisir|My hobby is painting.
culture|🎭|culture|I love learning about other cultures.
library|🏛️|bibliothèque|I study at the library.
medicine|💊|médicament / médecine|Take this medicine twice a day.
hospital|🏥|hôpital|He works in a hospital.
kitchen|🍳|cuisine|My mother is in the kitchen.
village|🏡|village|My grandparents live in a village.
ticket|🎫|billet|I bought a train ticket.
luggage|🧳|bagages|My luggage is very heavy.
difficult|🧗|difficile|This exercise is difficult.
easy|👌|facile|The test was easy.
enough|✅|assez|I don't have enough time.
during|⏳|pendant|I slept during the film.
although|🔀|bien que|Although it was raining, we went out.
because|💭|parce que|I stayed home because I was sick.`,
    B1: `achieve|🏆|atteindre / réussir|She achieved her goal.
opportunity|🎟️|occasion / opportunité|This job is a great opportunity.
environment|🌍|environnement|We must protect the environment.
pollution|🏭|pollution|Air pollution is a serious problem.
develop|🌱|développer|The company developed a new app.
experience|🧭|expérience|I have experience in sales.
knowledge|📘|connaissance(s)|Reading increases your knowledge.
advantage|➕|avantage|Living in a city has many advantages.
disadvantage|➖|inconvénient|One disadvantage is the noise.
compare|🔍|comparer|Compare the two prices.
suggest|💡|suggérer|I suggest taking the train.
reduce|📉|réduire|We need to reduce waste.
increase|⬆️|augmenter|Prices increased last year.
communicate|📡|communiquer|We communicate by email.
behavior|🙋|comportement|His behavior was strange.
society|🫂|société|Technology changes society.
government|🏢|gouvernement|The government announced new rules.
technology|💻|technologie|Technology makes life easier.
benefit|🎁|bénéfice / avantage|Exercise has many benefits.
challenge|⛰️|défi|Learning a language is a challenge.
solution|🗝️|solution|We found a solution to the problem.
research|🔬|recherche|Research shows that sleep helps memory.
attitude|😎|attitude|She has a positive attitude.
confident|💪|confiant / sûr de soi|I feel confident about the test.
nervous|😬|nerveux|I was nervous before the exam.
apply|📝|postuler / appliquer|I applied for a scholarship.
afford|💳|avoir les moyens de|I can't afford a new car.
avoid|🚫|éviter|Avoid using your phone while driving.
depend|🔗|dépendre (de = on)|It depends on the weather.
influence|🌀|influence / influencer|Friends influence our choices.
recommend|👍|recommander|I recommend this book.
support|🤗|soutenir / soutien|My parents support me.
purpose|🎯|but / objectif|What is the purpose of your visit?
average|📊|moyenne / moyen|The average age is 25.
habit|🔁|habitude|Reading is a good habit.
skill|🛠️|compétence|Writing is an important skill.
graduate|🎓|obtenir son diplôme|I graduated in 2024.
however|↩️|cependant|It is cheap. However, it is slow.
therefore|🔜|donc / par conséquent|It rained; therefore, we stayed in.
meanwhile|⏱️|pendant ce temps|Meanwhile, the others waited outside.`,
    B2: `significant|❗|important / significatif|There was a significant increase.
consequence|💥|conséquence|Pollution has serious consequences.
evidence|🧾|preuve(s)|There is no evidence for this claim.
approach|🧩|approche / aborder|We need a new approach.
assess|📋|évaluer|Teachers assess students' progress.
contribute|🙌|contribuer|Everyone can contribute to the project.
emphasize|🔦|souligner|She emphasized the importance of sleep.
establish|🏗️|établir / fonder|The company was established in 1990.
factor|🔢|facteur|Cost is an important factor.
issue|⚠️|problème / question|Climate change is a global issue.
perspective|👓|point de vue|From my perspective, it is fair.
widespread|🌐|répandu|Smartphones are widespread.
crucial|🔑|crucial|Sleep is crucial for learning.
sustainable|♻️|durable|We need sustainable energy.
efficient|⚡|efficace|This car is very efficient.
decline|🔻|baisse / décliner|There was a decline in sales.
obtain|📥|obtenir|You must obtain a visa.
require|📌|exiger / nécessiter|The job requires experience.
indicate|👉|indiquer|The results indicate a problem.
despite|🛡️|malgré|Despite the rain, we played.
whereas|🆚|alors que|I like tea, whereas she likes coffee.
furthermore|⏩|de plus|Furthermore, it is cheaper.
nevertheless|🔄|pourtant / néanmoins|It was hard; nevertheless, I finished.
encourage|📣|encourager|Teachers should encourage students.
maintain|🧰|maintenir / entretenir|It is hard to maintain good habits.
precise|📐|précis|Give a precise answer.
reliable|🧱|fiable|This is a reliable source.
rapidly|🚀|rapidement|Technology is changing rapidly.
generation|👪|génération|The younger generation uses social media.
demand|📦|demande / exiger|Demand for electric cars is growing.
policy|📜|politique / règle|The new policy starts next month.
resource|⛏️|ressource|Water is a precious resource.
attempt|🎳|tentative / essayer|He passed on his first attempt.
ensure|✔️|assurer / garantir|Please ensure the door is locked.
identify|🔎|identifier|Scientists identified the cause.
outcome|🏁|résultat|The outcome was positive.
priority|🥇|priorité|Health is my top priority.
interpret|🗺️|interpréter|How do you interpret this graph?
diverse|🌈|varié / divers|The city has a diverse population.
urban|🌆|urbain|Urban areas are growing fast.`,
    C1: `ambiguous|🌫️|ambigu|The question was ambiguous.
comprehensive|🗂️|complet / exhaustif|We need a comprehensive plan.
controversial|🌶️|controversé|It is a controversial topic.
deteriorate|🥀|se détériorer|His health deteriorated quickly.
elaborate|🧵|élaborer / détaillé|Could you elaborate on that?
inevitable|⛈️|inévitable|Change is inevitable.
mitigate|🩹|atténuer|We must mitigate the risks.
paradigm|🔭|paradigme|This is a paradigm shift.
plausible|🤷|plausible|That is a plausible explanation.
prevalent|📶|répandu / courant|This disease is prevalent in the region.
scrutinize|🧐|examiner minutieusement|Journalists scrutinize the data.
substantial|🏋️‍♀️|considérable|They made a substantial profit.
undermine|🕳️|saper / affaiblir|Lies undermine trust.
advocate|✊|défendre / défenseur|She advocates for equal rights.
coherent|🧷|cohérent|Write a coherent argument.
discrepancy|↔️|écart / divergence|There is a discrepancy in the numbers.
feasible|✅|faisable|The plan is not feasible.
hinder|🚧|entraver|Noise hinders concentration.
implication|🔮|conséquence / répercussion|Consider the implications of this decision.
notion|💭|notion / idée|The notion of time is relative.
profound|🌊|profond|It had a profound effect on me.
reluctant|🙅|réticent|He was reluctant to help.
subsequent|⏭️|ultérieur / suivant|Subsequent studies confirmed it.
tendency|↗️|tendance|People have a tendency to procrastinate.
thereby|➡️|de ce fait|He saved money, thereby reducing stress.
consensus|🤝|consensus|There is no consensus on this issue.
exacerbate|🌋|aggraver|Stress can exacerbate the problem.
foster|🌿|favoriser / encourager|Schools should foster creativity.
nuance|🎨|nuance|Pay attention to the nuance.
pragmatic|🔧|pragmatique|We need a pragmatic solution.
resilient|🌵|résilient|Children are often resilient.
unprecedented|🆕|sans précédent|The crisis was unprecedented.
alleviate|💆|soulager|This medicine alleviates pain.
compelling|🧲|convaincant|She made a compelling argument.
disparity|📏|disparité|There is a disparity between rich and poor.
empirical|🧪|empirique|We need empirical evidence.
inherent|🧬|inhérent|Risk is inherent in business.
meticulous|🪡|méticuleux|He is meticulous in his work.
nonetheless|↪️|néanmoins / quand même|It was risky; nonetheless, they tried.
underlying|🪨|sous-jacent|What is the underlying cause?`
  };

  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const list = [];
  const dict = Object.create(null);
  LEVELS.forEach((lv, li) => {
    RAW[lv].split('\n').forEach((line) => {
      const p = line.trim().split('|');
      if (p.length < 4) return;
      const item = { w: p[0], e: p[1], fr: p[2], ex: p[3], l: li };
      if (dict[item.w]) return; // keep first occurrence only
      dict[item.w] = item;
      list.push(item);
    });
  });

  /* Pseudo-words for the DET "Read and Select" task (not real English words). */
  const FAKE = ('glimber trosk plondish wexile sprolt quindle flurge drimsy clopet vintrous strabble morphet glentor ' +
    'prindom shoffle blenture crudwick snorvel tralic wemble florm spindrel crantous drevish plorish thramble ' +
    'gostial mivered kretch proxel fendlish zarbous quorple slindent brunshy clastrous dworth frestion gurmish ' +
    'harnicle jostrel lumpent mardish nostrep ovelant pristal quellish rantious sorpent vexlent worbish yandle ' +
    'zestrous brimple dorpish eskent flonder hupple ivorn jentric klamber lorvish mestrive nurvent oplish ' +
    'pendrous quaster retrible sclomp trevious unvorn vintle bralish cofrent dismorp everlish').split(' ')
    .filter((w) => !dict[w]);

  window.APPDATA = window.APPDATA || {};
  window.APPDATA.VOCAB = list;
  window.APPDATA.DICT = dict;
  window.APPDATA.FAKE = FAKE;
})();
