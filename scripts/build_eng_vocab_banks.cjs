const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const P3_BANK = {
  bottles: [
    'Please rinse the empty water __________________ before putting them into the recycling bin.',
    'After the sports day, our class collected thirty plastic __________________ in the playground.',
    'My grandmother reuses clean glass __________________ to store homemade lemon honey.',
    'Do not throw juice __________________ into the sea because they hurt turtles and fish.',
    'Dad tied the old milk __________________ into a bag and took them to the collection point.'
  ],
  'soft drink cans': [
    'Remember to flatten empty __________________ so they take up less space in the blue bin.',
    'At the recycling station, metal __________________ are sorted separately from paper and glass.',
    'The students used recycled __________________ to make shiny pencil holders for Art class.',
    'Ben drank two colas at the party and put both __________________ into the metal bin.',
    'Never leave aluminium __________________ on the hiking trail after a picnic.'
  ],
  Christmas: [
    'Every December, families decorate tall pine trees with lights to celebrate __________________.',
    'Children hang colourful stockings by their beds on __________________ Eve hoping for presents.',
    'Our choir sings joyful carols in the shopping mall during the __________________ holidays.',
    'Grandma bakes a rich fruit cake and sends greeting cards to relatives before __________________.',
    'Santa Claus wears a red coat and delivers gifts at __________________ in winter.'
  ],
  'Mid-Autumn': [
    'During the __________________ Festival, people admire the bright round moon in the park.',
    'Every autumn, my family eats sweet lotus seed cakes to celebrate the __________________ Festival.',
    'Children love playing with glowing rabbit lanterns at the __________________ gathering.',
    'On __________________ night, we sit on the balcony eating pomelos and telling folk stories.',
    'Schools hold lantern-making competitions every September before the __________________ holiday.'
  ],
  'turn off': [
    'Please __________________ the air conditioner when nobody is inside the study room.',
    'To save electricity at home, we should __________________ the television before going to sleep.',
    'Always __________________ the tap tightly while brushing your teeth so water is not wasted.',
    'Before leaving the library, the monitor reminded us to __________________ every fan.',
    'My sister helps protect the Earth because she remembers to __________________ the lamp in the morning.'
  ],
  goldfish: [
    'Tim feeds his shiny orange __________________ a tiny pinch of flakes every morning.',
    'The pet shop keeps a dozen small __________________ swimming inside a clean glass tank.',
    'Remember to change part of the water weekly so your __________________ stays healthy.',
    'Lucy smiled as her favourite __________________ blew bubbles near the green water plant.',
    'Unlike a puppy, a quiet __________________ does not need to go for a walk in the park.'
  ],
  'pick up': [
    'After recess, two monitors stayed behind to __________________ the wrappers on the floor.',
    'Please __________________ your scattered crayons before Mum sweeps the living room.',
    'Kind volunteers visit the beach every Sunday to __________________ plastic litter from the sand.',
    'If you drop a book in the corridor, you should __________________ it straight away.',
    'Our teacher praised Leo for helping to __________________ the fallen leaves in the garden.'
  ],
  February: [
    'The shortest month of the year is __________________, which has 28 or 29 days.',
    'Chinese New Year often falls in late January or early __________________.',
    'My cousin was born on the fourteenth of __________________, right after January.',
    'In leap years, calendars show an extra twenty-ninth day in __________________.',
    'After winter break ends in January, our second school term continues through __________________.'
  ],
  hamster: [
    'My tiny brown __________________ loves running on its plastic wheel late at night.',
    'Don’t forget to put fresh sunflower seeds inside the bowl for your furry __________________.',
    'A pet __________________ stores extra food inside its soft, round cheeks.',
    'We line the bottom of our __________________’s home with clean wood shavings every week.',
    'The small __________________ curled up inside a tissue nest to take an afternoon nap.'
  ],
  parrot: [
    'The bright green __________________ at the park can copy greetings like “Hello!”',
    'Mr. Chan teaches his clever __________________ to whistle short tunes after breakfast.',
    'A colourful __________________ uses its strong curved beak to crack open hard nuts.',
    'Look at the feathers on that tropical __________________ — they are red, yellow and blue!',
    'At the zoo show, a trained __________________ flew down and perched on the keeper’s shoulder.'
  ],
  turtle: [
    'The green __________________ pulled its head safely inside its hard shell when startled.',
    'Our class watched a pet __________________ crawl slowly toward a fresh piece of lettuce.',
    'Give your water __________________ a sunny dry rock where it can rest after swimming.',
    'On the beach video, a baby sea __________________ hurried across the sand to the waves.',
    'A healthy __________________ moves gently in shallow water and enjoys leafy vegetables.'
  ],
  cage: [
    'Every Saturday morning, Amy washes the bars of her bird’s __________________ with warm water.',
    'Please close the little wire door of the __________________ so the bunny cannot hop out.',
    'Put a clean water bottle and a wooden chew toy inside the pet’s __________________.',
    'When cleaning the hamster’s __________________, place the pet safely inside a carrier box.',
    'The vet checked that the metal __________________ had plenty of fresh air and space.'
  ],
  sandwich: [
    'Mum packed a fresh egg-and-tomato __________________ inside my blue lunch box.',
    'For breakfast today, I spread peanut butter between two slices of bread to make a __________________.',
    'At the picnic mat, Zoe happily shared half of her tuna __________________ with her best friend.',
    'The café toasted a crispy cheese __________________ and served it with apple juice.',
    'Cut the ham __________________ into four neat triangles before putting it on the plate.'
  ],
  recycling: [
    'Our school places three coloured bins near the gate to encourage __________________.',
    'Sorting paper, metal and plastic at home makes community __________________ much easier.',
    'The green club painted posters about __________________ to teach younger pupils how to save Earth.',
    'Old newspapers should be tied together and sent to the __________________ centre on Friday.',
    'Teaching children the habit of __________________ helps reduce the waste sent to landfills.'
  ],
  lanterns: [
    'On the festival evening, the park glowed brightly with hundreds of paper __________________.',
    'Grandpa showed us how to fold colourful cellophane into star-shaped __________________.',
    'Happy children carried shining __________________ while strolling slowly along the harbourfront.',
    'Red silk __________________ hang outside every shop door during Lunar New Year celebrations.',
    'We switched on the tiny LED lights inside our handmade __________________ before going out.'
  ],
  mooncakes: [
    'During Mid-Autumn gatherings, families slice round sweet __________________ into small wedges.',
    'My uncle brought a tin box of snowy-skin __________________ from the bakery as a gift.',
    'Children drink hot Chinese tea so rich yolk __________________ do not taste too heavy.',
    'Traditional bakeries start selling lotus-paste __________________ weeks before the harvest moon.',
    'We shared four mini chocolate __________________ with our neighbours on the rooftop.'
  ],
  sheep: [
    'A thick white flock of __________________ grazed quietly on the grassy hillside.',
    'The farmer shears the soft wool from each __________________ once every warm spring.',
    'In the storybook, the little shepherd counted twelve __________________ returning to the barn.',
    'Our winter jumpers are knitted from warm fleece taken from healthy __________________.',
    'At the farm visit, children fed green grass to a friendly mother __________________ and her lamb.'
  ],
  strawberries: [
    'Last weekend, we picked baskets of sweet red __________________ at the organic farm.',
    'Mum sliced fresh __________________ and placed them on top of the birthday cream cake.',
    'Blending cold milk, honey and ripe __________________ makes a tasty pink smoothie.',
    'Wash the juicy __________________ carefully under running water before eating them.',
    'The baker added tiny pieces of dried __________________ to the morning yoghurt bowl.'
  ]
};

const P6_BANK = {
  'part-time job': [
    'During the summer holiday, my elder brother took a __________________ at a bakery to save money.',
    'Working a weekend __________________ taught Karen how to serve customers politely and manage time.',
    'Students who apply for a __________________ at a bookshop must get permission from their parents.',
    'Tom earns extra pocket money by doing a __________________ walking dogs in his neighbourhood.',
    'Before starting her first __________________ as a library helper, Mina attended a short briefing.'
  ],
  impolite: [
    'Interrupting someone while they are speaking is considered very __________________ behaviour.',
    'It is __________________ to keep staring at your phone while your grandparents talk to you.',
    'The guide reminded visitors that pointing fingers at strangers can look __________________.',
    'Leaving the dinner table without thanking the host is thought to be __________________.',
    'Our teacher gently explained why shouting back at a classmate sounds __________________.'
  ],
  archaeologist: [
    'The patient __________________ brushed dry sand off a broken pottery vase in the desert.',
    'After years of studying ancient ruins, the __________________ discovered a royal stone gate.',
    'An __________________ examines old coins and tools to learn how people lived centuries ago.',
    'In the museum video, a young __________________ carefully mapped every tunnel beneath the temple.',
    'Our History guest speaker is a famous __________________ who worked on digs in Egypt.'
  ],
  treasures: [
    'Pirates in the adventure novel hid golden __________________ inside a secret seaside cave.',
    'The museum gallery displays priceless royal __________________ recovered from an ancient tomb.',
    'Divers searched the sunken wooden ship looking for lost silver __________________.',
    'During the exhibition, children gasped at the sparkling crowns and other historic __________________.',
    'Protecting cultural __________________ helps future generations understand their country’s heritage.'
  ],
  cotton: [
    'This lightweight summer T-shirt is woven from soft white __________________ that breathes easily.',
    'Farmers harvest fluffy bolls of __________________ from tall green fields every autumn.',
    'Babies wear pyjamas made of pure __________________ because it feels gentle against the skin.',
    'My bedsheets are stitched from smooth __________________ so I stay cool on humid nights.',
    'Before sewing the school uniforms, the factory dyed large rolls of organic __________________.'
  ],
  silk: [
    'The empress wore a shimmering robe tailored from fine golden __________________.',
    'Ancient merchants travelled thousands of miles along a trade route to sell Chinese __________________.',
    'Smooth purple __________________ scarves make thoughtful souvenirs for overseas visitors.',
    'A delicate thread produced by silkworms is spun together to weave glossy __________________.',
    'Mum gently hand-washes her favourite __________________ blouse in cool soapy water.'
  ],
  'junk food': [
    'Eating too much salty __________________ like crisps and instant noodles harms your health.',
    'The school nurse advised pupils to swap sugary __________________ for fresh apples and nuts.',
    'Doctors warn that advertising __________________ encourages teenagers to skip proper meals.',
    'Having fast-food snacks every evening fills your stomach with greasy __________________.',
    'Our PE teacher encouraged the basketball team to cut down on fizzy drinks and __________________.'
  ],
  diet: [
    'Athletes follow a balanced __________________ rich in vegetables, whole grains and protein.',
    'Drinking enough water is an essential part of a healthy daily __________________.',
    'Too much sugar in a child’s __________________ can lead to tooth decay and low energy.',
    'The nutritionist helped my uncle design a low-salt __________________ after his check-up.',
    'Eating colourful fruits every day adds important vitamins to your __________________.'
  ],
  author: [
    'The bestselling __________________ signed fifty copies of her new fantasy novel at the fair.',
    'Before becoming a full-time __________________ of children’s books, Mr. Lee taught English.',
    'Students wrote fan letters thanking the __________________ for creating such brave characters.',
    'In the back of the paperback, the __________________ explains what inspired the story.',
    'An imaginative __________________ spent two years researching marine life for her latest book.'
  ],
  mystery: [
    'Detective fans love solving every clue in a clever __________________ story before the final page.',
    'Why the old lighthouse flashed at midnight remained a puzzling __________________ for decades.',
    'Our book club chose a thrilling __________________ novel about a missing museum painting.',
    'Scientists worked hard to uncover the __________________ behind the strange deep-sea sounds.',
    'No one could explain the locked-room __________________ until the clever inspector arrived.'
  ],
  athlete: [
    'The dedicated __________________ wakes up at five o’clock daily to train on the running track.',
    'Every Olympic __________________ hopes to break a personal record in front of the crowd.',
    'After winning the silver medal, the young __________________ thanked her coach and family.',
    'A top track __________________ stretches carefully before sprinting to prevent muscle injury.',
    'The sports magazine interviewed a Paralympic __________________ who inspires millions.'
  ],
  stuntman: [
    'In the action film, a brave __________________ leaped across two moving rooftops safely.',
    'The experienced __________________ checked his cables carefully before filming the car scene.',
    'A trained __________________ replaces the lead actor whenever a scene involves dangerous falls.',
    'Movie crews applauded after the __________________ completed the high-wire jump in one take.',
    'Every professional __________________ wears hidden padding under his costume during filming.'
  ],
  architect: [
    'The creative __________________ sketched a curved glass library that lets natural sunlight in.',
    'Before builders pour concrete, the __________________ must approve every floor plan drawing.',
    'An eco-friendly __________________ designed our city’s new park bridge using recycled steel.',
    'My aunt works as an __________________ who turns tiny empty lots into cosy community homes.',
    'The prize-winning __________________ built a scale model of the stadium out of white card.'
  ],
  harness: [
    'Before climbing the tall rock wall, every camper fastened a safety __________________ tightly.',
    'The window cleaner clipped his heavy rope directly onto his strong chest __________________.',
    'Instructors double-checked each child’s waist __________________ before starting the zip-line.',
    'A reliable climbing __________________ keeps a mountaineer secure if a foot slips on ice.',
    'During stage rehearsal, the performer floated above the crowd wearing a hidden flying __________________.'
  ],
  gym: [
    'When it pours outside, our PE lessons move indoors to the spacious school __________________.',
    'My father lifts light weights at the neighbourhood __________________ every Tuesday evening.',
    'After stretching on the mats, the gymnastics team practised vaults inside the __________________.',
    'Remember to wear clean rubber-soled trainers before entering the wooden-floor __________________.',
    'New rowing machines and exercise bikes were installed inside the community __________________.'
  ],
  successful: [
    'Thanks to careful teamwork and practice, the charity funfair was extremely __________________.',
    'Even after failing twice, the determined inventor became very __________________ on her third try.',
    'Planning ahead is the key to a __________________ group presentation in front of the whole class.',
    'The young pianist felt proud after giving a __________________ concert at the town hall.',
    'Hard work and curiosity help turn big dreams into a __________________ career.'
  ],
  safari: [
    'During our family holiday in Kenya, we took a guided __________________ to spot wild elephants.',
    'Visitors on a jeep __________________ must stay seated quietly while lions walk nearby.',
    'Dad packed binoculars and a telephoto camera for our thrilling morning __________________.',
    'Going on a wildlife __________________ teaches travellers why grasslands must be protected.',
    'From the open roof of the truck, our __________________ guide pointed out three sleeping cheetahs.'
  ],
  endangered: [
    'Giant pandas and sea turtles are __________________ species that urgently need protection.',
    'Strict laws help save __________________ wildlife from illegal hunters and habitat loss.',
    'Our class raised funds for a charity that rescues __________________ rainforest birds.',
    'Pollution in the ocean puts many __________________ dolphins at serious risk.',
    'Zoos join breeding programmes so rare __________________ animals do not disappear forever.'
  ],
  responsibility: [
    'Protecting public parks and beaches is a shared __________________ for every citizen.',
    'Owning a pet brings the daily __________________ of feeding, cleaning and walking it.',
    'As class monitor, Alice takes her __________________ for collecting homework very seriously.',
    'Reducing single-use plastic is an important environmental __________________ we all share.',
    'Parents teach children that honesty and punctuality show personal __________________.'
  ],
  adventure: [
    'Camping overnight beneath the desert stars felt like an unforgettable __________________.',
    'In the storybook, two cousins set off on a sailing __________________ across the Pacific.',
    'Hiking along the misty mountain ridge turned our weekend trip into a real __________________.',
    'Leo loves reading thrilling __________________ books filled with maps and hidden islands.',
    'Moving to a new city was a challenging but exciting __________________ for the whole family.'
  ]
};

function buildPoolDoc(grade, id, titleDesc, wordMap) {
  const words = Object.keys(wordMap);
  const items = [];
  words.forEach((word, wIdx) => {
    const prompts = wordMap[word];
    if (!Array.isArray(prompts) || prompts.length < 5) {
      throw new Error(`${grade} "${word}" has fewer than 5 prompts`);
    }
    const slug = word.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    prompts.forEach((prompt, pIdx) => {
      if (!prompt.includes('__________________')) {
        throw new Error(`${grade} "${word}" prompt #${pIdx + 1} missing underline blank`);
      }
      // Anti-spoiler check: answer word must not appear verbatim inside prompt
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'i');
      if (re.test(prompt.replace(/_{4,}/g, ' '))) {
        throw new Error(`${grade} "${word}" prompt #${pIdx + 1} LEAKS answer: ${prompt}`);
      }
      items.push({
        question_id: `${grade.toUpperCase()}-V-${String(wIdx + 1).padStart(2, '0')}-${slug}-R${pIdx + 1}`,
        target_word: word,
        prompt,
        answer: word,
        marks: 2,
        strict_scoring: true,
        used: false
      });
    });
  });

  return {
    schemaVersion: '1.0',
    id,
    grade,
    subject: 'English',
    title: '小學模擬練習卷',
    description: titleDesc,
    hide_school_name: true,
    strict_scoring: true,
    no_word_bank: true,
    replenish_threshold: 0.8,
    prompts_per_word_target: 5,
    total_words: words.length,
    total_items: items.length,
    target_words: words,
    items
  };
}

const p3Doc = buildPoolDoc('P3', 'BANK-P3_ENG-VOCAB-POOL', 'P.3 English Exam Vocabulary List (不供詞填充・18詞×5句=90題)', P3_BANK);
const p6Doc = buildPoolDoc('P6', 'BANK-P6_ENG-VOCAB-POOL', 'P.6 English Units 1–5 Vocabulary (不供詞填充・20詞×5句=100題)', P6_BANK);

fs.writeFileSync(path.join(ROOT, 'data/approved/p3_eng_vocab_bank.json'), JSON.stringify(p3Doc, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(ROOT, 'data/approved/p6_eng_vocab_bank.json'), JSON.stringify(p6Doc, null, 2) + '\n', 'utf8');
console.log(`✅ Built P3 vocab bank: ${p3Doc.total_words} words × 5 = ${p3Doc.total_items} items`);
console.log(`✅ Built P6 vocab bank: ${p6Doc.total_words} words × 5 = ${p6Doc.total_items} items`);
