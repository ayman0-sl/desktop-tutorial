'use strict';
/* Learning content: sentences (shadowing / dictation), DET-style prompts, reading texts and graded stories.
   Level index: 0=A1 1=A2 2=B1 3=B2 4=C1 */
(function () {
  const D = (window.APPDATA = window.APPDATA || {});

  D.SENTENCES = [
    // A1
    { l: 0, t: 'I drink coffee every morning.', fr: 'Je bois du café tous les matins.' },
    { l: 0, t: 'My sister lives in a big city.', fr: 'Ma sœur vit dans une grande ville.' },
    { l: 0, t: 'We go to the beach on Sunday.', fr: 'Nous allons à la plage le dimanche.' },
    { l: 0, t: 'The bus is late again today.', fr: "Le bus est encore en retard aujourd'hui." },
    { l: 0, t: 'Can you help me, please?', fr: "Peux-tu m'aider, s'il te plaît ?" },
    { l: 0, t: 'I like reading books at night.', fr: "J'aime lire des livres le soir." },
    { l: 0, t: 'It is very cold this morning.', fr: 'Il fait très froid ce matin.' },
    { l: 0, t: 'Where is the train station?', fr: 'Où est la gare ?' },
    { l: 0, t: 'My phone is on the kitchen table.', fr: 'Mon téléphone est sur la table de la cuisine.' },
    { l: 0, t: 'She is my best friend.', fr: "C'est ma meilleure amie." },
    // A2
    { l: 1, t: "I'm going to visit my grandparents next weekend.", fr: 'Je vais rendre visite à mes grands-parents le week-end prochain.' },
    { l: 1, t: 'Could you tell me how to get to the library?', fr: 'Pourriez-vous me dire comment aller à la bibliothèque ?' },
    { l: 1, t: 'We had a great time at the party last night.', fr: 'Nous nous sommes bien amusés à la fête hier soir.' },
    { l: 1, t: 'I usually study English for one hour after work.', fr: "J'étudie généralement l'anglais une heure après le travail." },
    { l: 1, t: 'The weather was so bad that we stayed at home.', fr: 'Il faisait si mauvais que nous sommes restés à la maison.' },
    { l: 1, t: "He forgot his keys, so he couldn't open the door.", fr: "Il a oublié ses clés, donc il n'a pas pu ouvrir la porte." },
    { l: 1, t: 'I would like a cup of tea with milk, please.', fr: "Je voudrais une tasse de thé au lait, s'il vous plaît." },
    { l: 1, t: 'My favorite hobby is taking photos of nature.', fr: 'Mon loisir préféré est de prendre des photos de la nature.' },
    { l: 1, t: 'The museum is closed on Mondays.', fr: 'Le musée est fermé le lundi.' },
    { l: 1, t: 'Have you ever been to another country?', fr: 'Es-tu déjà allé dans un autre pays ?' },
    // B1
    { l: 2, t: "I've been learning English for two years, and I can see real progress.", fr: "J'apprends l'anglais depuis deux ans et je vois de vrais progrès." },
    { l: 2, t: 'If I had more free time, I would travel around the world.', fr: "Si j'avais plus de temps libre, je voyagerais autour du monde." },
    { l: 2, t: 'One advantage of living in a big city is the number of opportunities.', fr: "Un avantage de vivre dans une grande ville est le nombre d'opportunités." },
    { l: 2, t: 'I think technology has changed the way we communicate.', fr: 'Je pense que la technologie a changé notre façon de communiquer.' },
    { l: 2, t: 'Although the test was difficult, I managed to finish on time.', fr: "Même si le test était difficile, j'ai réussi à finir à temps." },
    { l: 2, t: 'She suggested that we should meet earlier to avoid the traffic.', fr: 'Elle a suggéré de nous retrouver plus tôt pour éviter les embouteillages.' },
    { l: 2, t: 'Reading every day is one of the best habits you can develop.', fr: "Lire chaque jour est l'une des meilleures habitudes que tu puisses développer." },
    { l: 2, t: 'In my opinion, students should learn practical skills at school.', fr: "À mon avis, les élèves devraient apprendre des compétences pratiques à l'école." },
    { l: 2, t: 'The more you practice, the more confident you become.', fr: 'Plus tu pratiques, plus tu deviens confiant.' },
    { l: 2, t: 'We decided to take the train because it was cheaper and faster.', fr: 'Nous avons décidé de prendre le train parce que c’était moins cher et plus rapide.' },
    // B2
    { l: 3, t: 'Research suggests that regular sleep plays a crucial role in memory.', fr: 'La recherche suggère qu’un sommeil régulier joue un rôle crucial dans la mémoire.' },
    { l: 3, t: 'Despite the rising costs, many families still choose to live in urban areas.', fr: 'Malgré la hausse des coûts, beaucoup de familles choisissent encore de vivre en ville.' },
    { l: 3, t: 'Governments should encourage the use of sustainable energy sources.', fr: "Les gouvernements devraient encourager l'utilisation de sources d'énergie durables." },
    { l: 3, t: 'It is widely believed that social media has a significant influence on young people.', fr: 'On pense généralement que les réseaux sociaux ont une influence importante sur les jeunes.' },
    { l: 3, t: 'Remote work allows employees to keep a better balance between work and life.', fr: "Le télétravail permet aux employés d'avoir un meilleur équilibre entre travail et vie privée." },
    { l: 3, t: 'The results indicate that the new approach is far more efficient.', fr: 'Les résultats indiquent que la nouvelle approche est bien plus efficace.' },
    { l: 3, t: 'Whereas some people prefer to study alone, others learn better in groups.', fr: "Alors que certains préfèrent étudier seuls, d'autres apprennent mieux en groupe." },
    { l: 3, t: 'Online courses have become widespread over the last decade.', fr: 'Les cours en ligne se sont répandus au cours de la dernière décennie.' },
    { l: 3, t: 'To ensure success, it is essential to set clear priorities.', fr: 'Pour assurer la réussite, il est essentiel de fixer des priorités claires.' },
    { l: 3, t: 'The main issue is not the cost, but the lack of reliable information.', fr: "Le problème principal n'est pas le coût, mais le manque d'informations fiables." },
    // C1
    { l: 4, t: 'Critics argue that the policy may unintentionally undermine public trust.', fr: 'Les critiques affirment que cette politique pourrait involontairement saper la confiance du public.' },
    { l: 4, t: 'There is a growing consensus that early education fosters lifelong curiosity.', fr: "Il existe un consensus croissant selon lequel l'éducation précoce favorise une curiosité durable." },
    { l: 4, t: 'The discrepancy between the two reports raises serious questions about the data.', fr: "L'écart entre les deux rapports soulève de sérieuses questions sur les données." },
    { l: 4, t: 'Nonetheless, the proposal remains feasible if adequate funding is secured.', fr: 'Néanmoins, la proposition reste faisable si un financement suffisant est obtenu.' },
    { l: 4, t: 'Unprecedented changes in technology have profound implications for the labor market.', fr: 'Des changements technologiques sans précédent ont des conséquences profondes sur le marché du travail.' },
    { l: 4, t: 'Such measures could mitigate the effects of climate change, thereby protecting vulnerable communities.', fr: 'De telles mesures pourraient atténuer les effets du changement climatique, protégeant ainsi les communautés vulnérables.' },
    { l: 4, t: 'Several studies suggest that bilingual children develop strong problem-solving skills.', fr: 'Plusieurs études suggèrent que les enfants bilingues développent de solides capacités de résolution de problèmes.' },
    { l: 4, t: 'Her argument was compelling, although several points remained somewhat ambiguous.', fr: 'Son argument était convaincant, même si plusieurs points restaient quelque peu ambigus.' }
  ];

  /* "Photos" are emoji scenes (work offline, no copyright issue). */
  D.PHOTOS = [
    { scene: '👨‍👩‍👧‍👦 🍽️ 🏠 🕯️', title: 'Family dinner', fr: 'Dîner en famille', words: ['gather around', 'share a meal', 'cozy', 'relaxed'], model: 'A family is having dinner together at home. The parents and their two children are sitting around a table, and everyone looks happy and relaxed.' },
    { scene: '🏖️ ⛱️ 🌊 ☀️ 🧒 🏐', title: 'At the beach', fr: 'À la plage', words: ['sunny', 'waves', 'umbrella', 'enjoy the sunshine'], model: 'It is a sunny day at the beach. A child is playing with a ball near the water, while people relax under colorful umbrellas.' },
    { scene: '🏙️ 🚗 🚕 🚌 🚦 👥', title: 'Busy city street', fr: 'Rue animée', words: ['traffic jam', 'crowded', 'rush hour', 'pedestrians'], model: 'This picture shows a busy street in a big city. There is heavy traffic with cars, taxis and a bus, and many pedestrians are waiting at the traffic lights.' },
    { scene: '👩‍🏫 📚 🧑‍🎓 ✏️ 🏫', title: 'In the classroom', fr: 'En classe', words: ['take notes', 'explain', 'pay attention', 'lesson'], model: 'A teacher is explaining a lesson to her students in a classroom. The students are taking notes and paying attention carefully.' },
    { scene: '🧑‍🍳 🍝 🔪 🥕 🍅', title: 'Cooking', fr: 'En cuisine', words: ['chef', 'ingredients', 'chop vegetables', 'recipe'], model: 'A chef is preparing a pasta dish in a kitchen. He is chopping fresh vegetables such as carrots and tomatoes and following a recipe.' },
    { scene: '⛰️ 🥾 🎒 🌲 ☁️', title: 'Hiking', fr: 'Randonnée', words: ['hike', 'backpack', 'trail', 'breathtaking view'], model: 'Someone is hiking in the mountains with a backpack and strong boots. The trail goes through a forest, and the view looks breathtaking.' },
    { scene: '🏟️ ⚽ 🏃‍♂️ 🏃‍♀️ 👏', title: 'Football match', fr: 'Match de foot', words: ['stadium', 'players', 'cheer', 'score a goal'], model: 'Players are running after the ball during a football match in a large stadium. The crowd is cheering and clapping loudly.' },
    { scene: '🛒 🍎 🥖 🧀 👵 💳', title: 'Supermarket', fr: 'Supermarché', words: ['groceries', 'shopping cart', 'pay by card', 'checkout'], model: 'An elderly woman is doing her grocery shopping. Her cart is full of fruit, bread and cheese, and she is going to pay by card at the checkout.' },
    { scene: '💻 ☕ 🧑‍💻 📊 🪴', title: 'Working on a laptop', fr: 'Travail sur ordinateur', words: ['focus', 'deadline', 'office', 'charts'], model: 'A young man is working on his laptop with a cup of coffee next to him. He is looking at some charts and seems focused on his work.' },
    { scene: '🌧️ ☂️ 🚶‍♀️ 🚶 🏙️', title: 'Rainy day', fr: 'Jour de pluie', words: ['pouring rain', 'umbrella', 'wet', 'hurry'], model: 'It is raining heavily in the city. People are walking quickly with their umbrellas because they do not want to get wet.' },
    { scene: '🏥 👩‍⚕️ 🩺 🧑‍🦽', title: 'At the hospital', fr: "À l'hôpital", words: ['doctor', 'patient', 'examine', 'wheelchair'], model: 'A doctor is taking care of a patient in a hospital. The patient is sitting in a wheelchair, and the doctor is examining him with a stethoscope.' },
    { scene: '✈️ 🧳 🛂 👨‍👩‍👧', title: 'At the airport', fr: "À l'aéroport", words: ['passport control', 'luggage', 'boarding', 'flight'], model: 'A family is waiting at the airport with their luggage. They are going through passport control before boarding their flight.' }
  ];

  /* Prompts for "Read then Write", "Writing sample" and "Read then Speak". */
  D.PROMPTS = [
    { l: 1, q: 'Describe a person who has influenced your life. Who is this person and why are they important to you?', fr: 'Décris une personne qui a influencé ta vie. Qui est-ce et pourquoi est-elle importante pour toi ?',
      model: 'The person who has influenced my life the most is my mother. She is a teacher, and she has always encouraged me to work hard and to be curious. For example, when I was a child, she read books with me every night, which is why I love reading today. She also taught me to stay calm when things are difficult. Thanks to her, I am more confident and patient, and I hope I can support other people the way she supported me.' },
    { l: 1, q: 'Do you prefer living in a city or in the countryside? Explain your reasons.', fr: 'Préfères-tu vivre en ville ou à la campagne ? Explique tes raisons.',
      model: 'I prefer living in a city for two main reasons. First, cities offer more opportunities for work and education. There are universities, companies and many services close to home. Second, city life is exciting because there are always new events, restaurants and people to meet. However, I understand that the countryside is quieter and healthier. Nevertheless, at this stage of my life, the advantages of a city are more important to me.' },
    { l: 2, q: 'Some people think students should wear uniforms at school. Do you agree or disagree? Why?', fr: "Certains pensent que les élèves devraient porter un uniforme. Es-tu d'accord ? Pourquoi ?",
      model: 'I agree that students should wear uniforms at school. Firstly, uniforms reduce the pressure to follow fashion, so students from poorer families do not feel different. Secondly, they save time in the morning because students do not have to choose clothes. Finally, uniforms create a sense of belonging to the school community. Although some people say uniforms limit self-expression, I believe students can express themselves through their ideas and activities instead.' },
    { l: 1, q: 'Describe your favorite holiday or celebration. What do people do on that day?', fr: 'Décris ta fête préférée. Que font les gens ce jour-là ?',
      model: 'My favorite celebration is Eid. On that day, families wake up early, wear new clothes and go to pray together. After that, we visit relatives and neighbors, and children receive small gifts or money. The most special part for me is the big family meal, when everyone shares traditional dishes. Eid is important to me because it brings people together and reminds us to be generous and grateful.' },
    { l: 2, q: 'What are the advantages and disadvantages of studying online?', fr: "Quels sont les avantages et les inconvénients d'étudier en ligne ?",
      model: 'Studying online has clear advantages. It is flexible, so students can learn at their own pace and from any place. It is also often cheaper because there is no need to travel or pay for accommodation. On the other hand, online learning requires a lot of self-discipline, and some students feel isolated without classmates. In my opinion, online study works best when it is combined with regular contact with teachers and other learners.' },
    { l: 1, q: 'Talk about a skill you would like to learn. Why is it important to you?', fr: "Parle d'une compétence que tu aimerais apprendre. Pourquoi est-elle importante pour toi ?",
      model: 'I would like to learn how to code. Nowadays, technology is part of almost every job, and programming skills are in high demand. If I could code, I would be able to build my own apps and websites and solve real problems. Moreover, learning to code improves logical thinking. I plan to start with free online courses and practice a little every day.' },
    { l: 3, q: 'Should governments spend more money on public transport or on building new roads? Explain your opinion.', fr: 'Les gouvernements devraient-ils investir plus dans les transports publics ou dans les routes ? Explique.',
      model: 'In my view, governments should invest more in public transport than in new roads. Building more roads often leads to more cars, which increases traffic and pollution in the long term. By contrast, efficient buses, trams and trains can move many people at a low cost and reduce emissions. Furthermore, public transport is essential for people who cannot afford a car. That said, roads still need maintenance, especially in rural areas where public transport is limited.' },
    { l: 2, q: 'Describe a difficult challenge you faced and explain how you overcame it.', fr: "Décris un défi difficile que tu as rencontré et comment tu l'as surmonté.",
      model: 'One of the biggest challenges I faced was moving to a new city for my studies. At first, I felt lonely and I did not know anyone. To overcome this, I joined a sports club and a study group at my university. Little by little, I made new friends and became more independent. This experience taught me that stepping out of my comfort zone helps me grow.' },
    { l: 3, q: 'Is technology making people more or less social? Give examples to support your answer.', fr: 'La technologie rend-elle les gens plus ou moins sociables ? Donne des exemples.',
      model: 'Technology has made people more connected but not always more social. On the one hand, apps allow us to talk to friends and family who live far away, and online communities help people with the same interests meet each other. On the other hand, many people spend so much time on their phones that they ignore the people around them, for instance during family meals. Therefore, I believe technology is a useful tool, but we need to use it with balance.' },
    { l: 2, q: 'Why do you want to study abroad? Explain your goals.', fr: "Pourquoi veux-tu étudier à l'étranger ? Explique tes objectifs.",
      model: 'I want to study abroad because I believe it will open many doors for my future. First, I would like to receive a high-quality education in my field and learn from experienced professors. Second, living in another country will improve my English and help me understand different cultures. Finally, an international degree will make me more competitive on the job market. My long-term goal is to use these skills to contribute to my country.' }
  ];

  /* Short texts for the C-test task ("Read and Complete"). */
  D.CTEXTS = [
    { l: 0, text: 'Tom is a student. He is twenty years old and he lives with his parents. Every day, Tom goes to school by bus. After school, he plays football with his friends in the park. At night, he reads a book and goes to bed early.' },
    { l: 1, text: 'My name is Sara and I live in a small town near the sea. Every morning, I walk to work because my office is very close to my house. In the evening, I like to cook dinner with my brother. On weekends, we often visit our parents and eat lunch together in their garden.' },
    { l: 1, text: 'Learning a new language takes time and patience. Many students feel nervous when they speak, but making mistakes is a normal part of learning. The best way to improve is to practice a little every day. Listening to music, watching films and talking with friends can help you remember new words quickly.' },
    { l: 2, text: 'Public libraries are still very important in modern society. Although many people read online, libraries offer free access to books, computers and quiet places to study. They also organize events for children and adults, such as reading clubs and language classes. For many families, the library is a place to learn and meet other people.' },
    { l: 2, text: 'Exercise is good for both the body and the mind. Doctors recommend at least thirty minutes of physical activity every day. Walking, swimming and cycling are simple activities that most people can do. Regular exercise can reduce stress, improve sleep and help people feel more confident in their daily lives.' },
    { l: 3, text: 'Electric cars are becoming more popular around the world. Supporters say that they reduce air pollution in cities and lower the cost of fuel. However, critics point out that producing batteries requires a large amount of energy and rare materials. To make electric transport truly sustainable, governments must invest in clean electricity and better recycling systems.' },
    { l: 3, text: 'Working from home has changed the daily routine of millions of employees. Many workers enjoy the flexibility and the time saved on travel. On the other hand, some people feel isolated and find it difficult to separate their professional and personal lives. Companies are now looking for a balance between office work and remote work.' },
    { l: 4, text: 'The rapid growth of artificial intelligence has raised profound questions about the future of work. While some economists predict that automation will eliminate many routine jobs, others argue that new technologies have historically created more opportunities than they destroyed. The outcome will largely depend on how effectively societies invest in education and help workers acquire new skills.' },
    { l: 4, text: 'Urban green spaces provide benefits that extend far beyond their aesthetic value. Parks and trees help regulate temperatures, absorb rainwater and improve air quality. Moreover, studies consistently show that access to nature can reduce stress and encourage physical activity. Consequently, many city planners now consider green spaces an essential part of public health policy.' }
  ];

  /* Interactive reading passages. a = index of the correct option. */
  D.READINGS = [
    { l: 1, title: 'A New Hobby', text: 'Last year, Maria decided to start running. At first, she could only run for five minutes without stopping. She felt tired and wanted to give up. However, her friend Leo encouraged her to keep going. They started running together three times a week in the park near their homes. After six months, Maria was able to run ten kilometers. Today, running is her favorite hobby, and she is preparing for her first race.',
      qs: [
        { q: 'At the beginning, Maria could run for...', o: ['five minutes', 'ten kilometers', 'one hour', 'six months'], a: 0 },
        { q: 'Who helped Maria continue?', o: ['Her teacher', 'Her friend Leo', 'Her mother', 'A coach'], a: 1 },
        { q: 'How often did they run together?', o: ['Every day', 'Once a week', 'Three times a week', 'On weekends only'], a: 2 },
        { q: 'Choose the best title for the passage.', o: ['A Difficult Race', 'Never Give Up', 'The Park Near My Home', 'Why Running Is Boring'], a: 1 }
      ] },
    { l: 2, title: 'The Power of Sleep', text: 'Many students believe that staying up late to study is the best way to prepare for an exam. However, scientists have found that sleep plays an essential role in learning. While we sleep, the brain organizes the information we learned during the day and stores it in long-term memory. Students who sleep less than six hours often have more difficulty concentrating and remembering facts. For this reason, experts recommend a regular sleep schedule, especially before important tests.',
      qs: [
        { q: 'According to the passage, what happens while we sleep?', o: ['The brain stops working', 'The brain organizes and stores information', 'We forget what we learned', 'We learn new words'], a: 1 },
        { q: 'In the passage, the word "essential" is closest in meaning to...', o: ['optional', 'very important', 'dangerous', 'surprising'], a: 1 },
        { q: 'What do experts recommend?', o: ['Studying all night', 'Sleeping only before tests', 'A regular sleep schedule', 'Drinking coffee'], a: 2 },
        { q: 'What is the main idea of the passage?', o: ['Exams are too difficult', 'Sleep is important for learning', 'Students should study more', 'Scientists sleep a lot'], a: 1 }
      ] },
    { l: 3, title: 'Cities and Heat', text: 'As global temperatures rise, cities are becoming significantly hotter than the surrounding countryside. This phenomenon, known as the urban heat island effect, occurs because buildings and roads absorb heat during the day and release it slowly at night. Dark surfaces such as asphalt are particularly problematic. To address this issue, some cities are planting more trees, creating green roofs and painting surfaces in lighter colors that reflect sunlight. These measures not only reduce temperatures but also improve air quality and residents’ wellbeing.',
      qs: [
        { q: 'Why are cities hotter than the countryside?', o: ['Because there are more people', 'Because buildings and roads absorb and release heat', 'Because the sun is stronger in cities', 'Because of the wind'], a: 1 },
        { q: 'The word "problematic" is closest in meaning to...', o: ['helpful', 'causing difficulties', 'expensive', 'beautiful'], a: 1 },
        { q: 'Which measure is NOT mentioned in the passage?', o: ['Planting trees', 'Green roofs', 'Lighter-colored surfaces', 'Building more roads'], a: 3 },
        { q: 'What is the purpose of the passage?', o: ['To explain a problem and possible solutions', 'To criticize farmers', 'To sell green roofs', 'To describe the history of cities'], a: 0 }
      ] },
    { l: 4, title: 'The Paradox of Choice', text: 'Conventional wisdom holds that more options lead to greater satisfaction. Yet a growing body of research suggests the opposite may be true. When consumers face an overwhelming number of alternatives, they often experience anxiety, postpone decisions, or feel less satisfied with what they ultimately choose, since they can easily imagine that another option would have been better. Psychologists refer to this as the paradox of choice. Its implications extend beyond shopping, influencing how organizations design everything from retirement plans to online services.',
      qs: [
        { q: 'What does "conventional wisdom" refer to?', o: ['A scientific law', 'A commonly accepted belief', 'A rare opinion', 'A marketing strategy'], a: 1 },
        { q: 'According to the passage, too many options can lead people to...', o: ['make faster decisions', 'feel more satisfied', 'delay decisions and feel less satisfied', 'stop shopping completely'], a: 2 },
        { q: 'Why might people feel less satisfied with their choice?', o: ['The products are of poor quality', 'They imagine another option would have been better', 'They paid too much', 'They had no options'], a: 1 },
        { q: 'The author suggests that the paradox of choice...', o: ['only affects shopping', 'has wider implications', 'has been disproved', 'is a myth'], a: 1 }
      ] }
  ];

  /* Graded stories (comprehensible input). gloss: extra word translations. */
  D.STORIES = [
    { id: 'morning', l: 0, e: '🌅☕🚌', title: "Ali's Morning", fr: "Le matin d'Ali",
      text: 'Ali wakes up at seven o’clock. He opens the window and looks at the sun. Then he drinks a cup of tea and eats some bread with honey. He takes his bag and walks to the bus stop. The bus is full of people, but Ali is happy. He listens to English songs on his phone. At eight o’clock, he arrives at school and says hello to his friends.',
      gloss: { wakes: 'se réveille', window: 'fenêtre', cup: 'tasse', honey: 'miel', bag: 'sac', stop: 'arrêt', full: 'plein', songs: 'chansons', arrives: 'arrive' },
      qs: [
        { q: 'What does Ali drink?', o: ['Coffee', 'Tea', 'Milk', 'Juice'], a: 1 },
        { q: 'How does Ali go to school?', o: ['By car', 'On foot only', 'By bus', 'By bike'], a: 2 },
        { q: 'What does he listen to?', o: ['The radio', 'English songs', 'A podcast', 'Nothing'], a: 1 }
      ] },
    { id: 'market', l: 1, e: '🧺🍅🍊', title: 'A Trip to the Market', fr: 'Une visite au marché',
      text: 'Every Saturday, Lina goes to the market with her grandmother. The market is crowded and noisy, but they love it. First, they buy fresh tomatoes and oranges from a friendly farmer. Then, they stop at a small shop that sells spices. The smell is wonderful. Lina’s grandmother explains which spices she uses for her famous soup. Before they leave, they always drink mint tea together. For Lina, Saturday is the best day of the week.',
      gloss: { fresh: 'frais', farmer: 'agriculteur', spices: 'épices', smell: 'odeur', wonderful: 'merveilleux', famous: 'célèbre', soup: 'soupe', mint: 'menthe', grandmother: 'grand-mère', sells: 'vend' },
      qs: [
        { q: 'Who goes to the market with Lina?', o: ['Her mother', 'Her grandmother', 'Her friend', 'Her teacher'], a: 1 },
        { q: 'What do they buy first?', o: ['Spices', 'Tea', 'Tomatoes and oranges', 'Bread'], a: 2 },
        { q: 'What do they do before they leave?', o: ['Drink mint tea', 'Buy shoes', 'Cook soup', 'Take the bus'], a: 0 }
      ] },
    { id: 'phone', l: 1, e: '📱❓🚕', title: 'The Lost Phone', fr: 'Le téléphone perdu',
      text: 'Yesterday, Omar took a taxi to the airport. When he arrived, he looked in his pocket and his phone was not there. He felt very nervous because all his tickets were on it. He ran back outside, but the taxi was gone. Then a woman tapped him on the shoulder. She was holding his phone. The driver had found it on the seat and given it to her at the entrance. Omar thanked her many times and caught his flight just in time.',
      gloss: { pocket: 'poche', ran: 'a couru', gone: 'parti', tapped: 'a tapoté', shoulder: 'épaule', holding: 'tenait', driver: 'chauffeur', seat: 'siège', entrance: 'entrée', thanked: 'a remercié', caught: 'a attrapé', flight: 'vol' },
      qs: [
        { q: 'Why was Omar nervous?', o: ['He was late', 'His tickets were on his lost phone', 'He did not like flying', 'The taxi was expensive'], a: 1 },
        { q: 'Where did the driver find the phone?', o: ['On the seat', 'In the street', 'At the airport', 'In his bag'], a: 0 },
        { q: 'Did Omar catch his flight?', o: ['No, he missed it', 'Yes, just in time', 'He took another flight', 'The text does not say'], a: 1 }
      ] },
    { id: 'cook', l: 2, e: '🧑‍🍳📹🥘', title: 'Learning to Cook', fr: 'Apprendre à cuisiner',
      text: 'When Nadia moved to a new city for university, she realized she had never cooked a real meal. At first, she ate fast food almost every day, but she soon felt tired and spent too much money. She decided to learn how to cook by watching short videos online. She started with simple recipes, like omelets and pasta. She made many mistakes, and once she even burned the rice. However, she kept practicing. After a few months, she was confident enough to invite her classmates to dinner. Everyone loved her food, and now her friends ask her for advice.',
      gloss: { realized: "s'est rendu compte", meal: 'repas', recipes: 'recettes', burned: 'a brûlé', classmates: 'camarades de classe', advice: 'conseils', omelets: 'omelettes', kept: 'a continué' },
      qs: [
        { q: 'Why did Nadia decide to learn to cook?', o: ['Her mother asked her', 'She felt tired and spent too much money', 'She wanted to become a chef', 'Her university required it'], a: 1 },
        { q: 'How did she learn?', o: ['In a cooking school', 'From her roommate', 'By watching short videos online', 'From a book'], a: 2 },
        { q: 'What shows that she improved?', o: ['She burned the rice', 'She invited her classmates and they loved her food', 'She ate fast food', 'She moved to a new city'], a: 1 }
      ] },
    { id: 'interview', l: 2, e: '👔🤝📄', title: 'The Job Interview', fr: "L'entretien d'embauche",
      text: 'Karim had his first job interview at a technology company. The night before, he researched the company and prepared answers to common questions. He also practiced speaking in front of a mirror. On the day of the interview, he arrived fifteen minutes early. The manager asked him about his experience and his biggest weakness. Karim answered honestly and gave clear examples. At the end, he asked a question about the team. One week later, he received an email: he got the job.',
      gloss: { researched: 'a fait des recherches sur', mirror: 'miroir', manager: 'responsable', weakness: 'faiblesse', honestly: 'honnêtement', received: 'a reçu', common: 'courantes', early: 'en avance' },
      qs: [
        { q: 'How did Karim prepare?', o: ['He did nothing', 'He researched the company and practiced', 'He called the manager', 'He read a novel'], a: 1 },
        { q: 'When did he arrive?', o: ['Late', 'Exactly on time', 'Fifteen minutes early', 'One hour early'], a: 2 },
        { q: 'What was the result?', o: ['He got the job', 'He was rejected', 'He had a second interview', 'The text does not say'], a: 0 }
      ] },
    { id: 'future-cities', l: 3, e: '🏙️🌳🚲', title: 'Cities of the Future', fr: 'Les villes du futur',
      text: 'By 2050, nearly seven out of ten people are expected to live in cities. This rapid growth creates serious challenges, including traffic, pollution and a shortage of affordable housing. To respond, urban planners are designing cities around people rather than cars. Some cities have created wide bicycle lanes and pedestrian zones, while others are converting empty offices into apartments. Technology also plays a role: sensors can measure air quality and adjust traffic lights to reduce congestion. Despite these efforts, experts warn that sustainable cities require long-term investment and the participation of residents.',
      gloss: { expected: 'prévu', shortage: 'pénurie', affordable: 'abordable', housing: 'logement', planners: 'urbanistes', lanes: 'voies', converting: 'transformant', sensors: 'capteurs', congestion: 'embouteillages', warn: 'avertissent', residents: 'habitants' },
      qs: [
        { q: 'What challenge is NOT mentioned?', o: ['Traffic', 'Pollution', 'Affordable housing', 'Unemployment'], a: 3 },
        { q: 'What can sensors do according to the text?', o: ['Build apartments', 'Measure air quality and adjust traffic lights', 'Replace planners', 'Create bicycle lanes'], a: 1 },
        { q: 'What do experts say sustainable cities need?', o: ['More cars', 'Long-term investment and resident participation', 'Fewer sensors', 'Smaller populations'], a: 1 }
      ] },
    { id: 'sleep', l: 3, e: '😴🧠📚', title: 'Why We Sleep', fr: 'Pourquoi nous dormons',
      text: 'For a long time, sleep was considered a passive state in which the body simply rested. Today, researchers know that the brain is remarkably active at night. During deep sleep, it strengthens the connections formed during the day, which helps us remember new information. During dream sleep, it appears to process emotions. A lack of sleep, by contrast, affects concentration, mood and even the immune system. Students preparing for exams should therefore treat sleep not as a waste of time, but as an essential part of studying.',
      gloss: { considered: 'considéré', passive: 'passif', rested: 'se reposait', remarkably: 'remarquablement', strengthens: 'renforce', dream: 'rêve', process: 'traiter', mood: 'humeur', immune: 'immunitaire', waste: 'perte' },
      qs: [
        { q: 'What does the brain do during deep sleep?', o: ['It stops working', 'It strengthens connections formed during the day', 'It creates new emotions', 'It forgets information'], a: 1 },
        { q: 'Which is NOT an effect of a lack of sleep?', o: ['Poor concentration', 'Bad mood', 'Weaker immune system', 'Better memory'], a: 3 },
        { q: 'What is the advice for students?', o: ['Sleep is a waste of time', 'Sleep is part of studying', 'Study all night', 'Sleep only on weekends'], a: 1 }
      ] },
    { id: 'choice', l: 4, e: '🛍️🤯⚖️', title: 'Too Many Choices', fr: 'Trop de choix',
      text: 'Imagine walking into a supermarket that offers forty varieties of jam. Intuitively, such abundance seems beneficial. Yet in a well-known experiment, shoppers presented with a large display were considerably less likely to make a purchase than those offered only a handful of options. Researchers concluded that excessive choice can be paralyzing: comparing countless alternatives demands mental effort, and the fear of choosing poorly increases. This insight has influenced fields as diverse as marketing, public policy and software design, where simplicity is increasingly regarded as a competitive advantage.',
      gloss: { varieties: 'variétés', intuitively: 'intuitivement', abundance: 'abondance', beneficial: 'bénéfique', display: 'présentoir', purchase: 'achat', handful: 'poignée', paralyzing: 'paralysant', countless: 'innombrables', insight: 'découverte / idée', regarded: 'considéré' },
      qs: [
        { q: 'What happened in the experiment?', o: ['More choice led to more purchases', 'Fewer options led to more purchases', 'Nobody bought jam', 'Shoppers preferred expensive jam'], a: 1 },
        { q: 'Why can excessive choice be paralyzing?', o: ['Products are too expensive', 'Comparing demands effort and increases fear of choosing poorly', 'Shops are too big', 'People dislike jam'], a: 1 },
        { q: 'The word "insight" is closest in meaning to...', o: ['mistake', 'understanding', 'product', 'rule'], a: 1 }
      ] }
  ];

  /* Learning-science tips shown on the home screen. */
  D.TIPS = [
    { en: 'Spaced repetition: review words just before you forget them. Do your due cards every day.', fr: 'Répétition espacée : révise les mots juste avant de les oublier. Fais tes cartes dues chaque jour.' },
    { en: 'Active recall beats re-reading. Try to produce the answer before you look.', fr: 'Le rappel actif est plus efficace que relire. Essaie de trouver la réponse avant de regarder.' },
    { en: 'Shadowing: listen and repeat immediately, copying rhythm and intonation.', fr: "Shadowing : écoute et répète immédiatement, en copiant le rythme et l'intonation." },
    { en: 'Comprehensible input: read and listen to texts that are just a little above your level.', fr: 'Input compréhensible : lis et écoute des textes juste un peu au-dessus de ton niveau.' },
    { en: 'Interleaving: mix different task types in one session. It feels harder but you learn more.', fr: 'Pratique entrelacée : mélange les types d’exercices. C’est plus dur mais tu retiens mieux.' },
    { en: 'For DET writing: answer, give 2 reasons, add an example, conclude. Use connectors.', fr: 'Pour l’écrit du DET : réponds, donne 2 raisons, un exemple, une conclusion. Utilise des connecteurs.' },
    { en: 'For DET speaking: keep talking for the full time. Fluency matters more than perfection.', fr: "Pour l'oral du DET : parle pendant tout le temps. La fluidité compte plus que la perfection." },
    { en: 'Sleep consolidates memory. A short review before bed is very effective.', fr: 'Le sommeil consolide la mémoire. Une courte révision avant de dormir est très efficace.' }
  ];
})();
