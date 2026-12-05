/* SCU Whole Health — content.
   Everything a non-developer may want to edit lives here: areas, practices,
   skills, quotes, meditation scripts, questionnaires, care links and the
   research brief. Keep wording plain, warm and evidence-careful. */

const WH_CONTENT = {

  /* The eight self-care areas of the Circle of Health, clockwise from the top
     (matches the SCU "What is Whole Health?" brochure). */
  areas: [
    { id: 'mind', name: 'Power of the Mind', short: 'Mind', color: '#2F8FC4', dark: '#5FB4E6',
      desc: "Your thoughts can help you heal and cope, or add to stress.",
      prompt: "How well can you calm and focus your mind?",
      explain: "Your thoughts can help you heal and cope, or add to stress.",
      examples: "Paced breathing, Pause, Notice, Choose, guided imagery, yoga and gratitude can all buffer the impact of stress.",
      anchors: ["My thoughts often work against me", "My mind helps me cope"] },
    { id: 'body', name: 'Moving the Body', short: 'Body', color: '#5A8A5E', dark: '#86B98A',
      desc: "Your relationship with your body, and moving in ways you enjoy: walking, dancing, gardening, stretching.",
      prompt: "How is your relationship with movement?",
      explain: "Your relationship with your body, and moving in ways you enjoy: walking, dancing, gardening, stretching.",
      examples: "Movement can take many forms. What matters most is finding ways you enjoy and can keep doing.",
      anchors: ["Movement feels like a chore", "I move in ways I enjoy"] },
    { id: 'surroundings', name: 'Surroundings', short: 'Surroundings', color: '#3A8A88', dark: '#6FC0BD',
      desc: "Where you live, work and play. Do your spaces fuel you or drain you?",
      prompt: "How well do your spaces support you?",
      explain: "Where you live, work and play. Do your spaces fuel you or drain you?",
      examples: "Changes within your control, like organizing, decluttering, or adding a plant or artwork, can lift your mood.",
      anchors: ["My spaces drain me", "My spaces fuel me"] },
    { id: 'relationships', name: 'Relationships', short: 'Relationships', color: '#BF6A75', dark: '#E596A0',
      desc: "Family, friends, coworkers, and pets too. Do they fuel you or drain you?",
      prompt: "How connected and supported do you feel?",
      explain: "Family, friends, coworkers, and pets too. Do they fuel you or drain you?",
      examples: "Spending more time in relationships that fuel you, and less in those that drain you, can make a big difference.",
      anchors: ["Mostly draining", "Mostly fueling"] },
    { id: 'food', name: 'Food & Drink', short: 'Food', color: '#C28C2C', dark: '#E8B95E',
      desc: "Your relationship with food and drink, and whether it nourishes you.",
      prompt: "How well do food and drink nourish you?",
      explain: "Your relationship with food and drink, and whether it nourishes you.",
      examples: "Think about how food and drink affect your energy and mood, and whether you get to slow down and enjoy them.",
      anchors: ["Eating feels rushed or stressful", "Food and drink nourish me"] },
    { id: 'rest', name: 'Rest & Recharge', short: 'Rest', color: '#5A6DAF', dark: '#8E9EDB',
      desc: "Sleep, plus the ways you restore your body and spirit through the day.",
      prompt: "How rested and recharged do you feel?",
      explain: "Sleep, plus the ways you restore your body and spirit through the day.",
      examples: "Good sleep matters, and so do short breaks and small moments of something you enjoy.",
      anchors: ["Running on empty", "Rested and restored"] },
    { id: 'skills', name: 'Skills & Abilities', short: 'Skills', color: '#97704A', dark: '#C9A07A',
      desc: "How you spend your time at work, home and play, and whether it fits what you enjoy and value.",
      prompt: "How well does the way you spend your time fit what matters to you?",
      explain: "How you spend your time at work, home and play, and whether it fits what you enjoy and value.",
      examples: "Aligning your work and personal activities with what matters to you, or what brings you joy, can change how you feel.",
      anchors: ["My time feels out of step", "My time fits what matters"] },
    { id: 'spirit', name: 'Spirituality', short: 'Spirit', color: '#8474B3', dark: '#B3A6DE',
      desc: "Connection to something larger than yourself: faith, nature, art, music, or whatever is yours.",
      prompt: "How connected do you feel to something larger than yourself?",
      explain: "Connection to something larger than yourself: faith, nature, art, music, or whatever is yours.",
      examples: "For some people this is faith or a religious community. For others it is nature, music, art or poetry.",
      anchors: ["Disconnected", "Connected to something larger"] }
  ],

  ratingLabels: { 1: 'Struggling', 2: 'Not great', 3: 'Okay', 4: 'Good', 5: 'Thriving' },

  whyChips: [
    'Time with family', 'Work that matters', 'Staying independent', 'Adventure and travel',
    'Peace of mind', 'Serving my community', 'Creating and learning', 'Faith and spirit'
  ],

  mapPrompts: [
    { id: 'mission', label: 'What really matters to you in your life?' },
    { id: 'joy', label: 'What brings you joy and a sense of meaning?' },
    { id: 'aspiration', label: 'What would you like your health to let you do?' }
  ],

  moods: [
    { v: 1, label: 'Struggling' }, { v: 2, label: 'Low' }, { v: 3, label: 'Okay' },
    { v: 4, label: 'Good' }, { v: 5, label: 'Great' }
  ],
  stress: [
    { v: 0, label: 'Calm' }, { v: 1, label: 'A little' }, { v: 2, label: 'Some' },
    { v: 3, label: 'A lot' }, { v: 4, label: 'Overwhelmed' }
  ],

  /* Practice library: small daily habits, four per area. */
  practices: [
    { id: 'walk10', area: 'body', name: 'Walk for 10 minutes' },
    { id: 'deskreset', area: 'body', name: 'Two-minute desk reset' },
    { id: 'stretchbed', area: 'body', name: 'Stretch before bed' },
    { id: 'stairs', area: 'body', name: 'Take the stairs' },
    { id: 'outside', area: 'surroundings', name: 'Step outside for fresh air' },
    { id: 'surface', area: 'surroundings', name: 'Clear one surface' },
    { id: 'green', area: 'surroundings', name: 'Two minutes looking at green' },
    { id: 'tidy5', area: 'surroundings', name: 'Tidy for five minutes' },
    { id: 'appreciate', area: 'relationships', name: 'Text someone I appreciate' },
    { id: 'phonefree', area: 'relationships', name: 'Phone-free meal with someone' },
    { id: 'askreally', area: 'relationships', name: 'Ask someone how they really are' },
    { id: 'thankyou', area: 'relationships', name: 'Say a specific thank-you' },
    { id: 'warmwater', area: 'food', name: 'Warm water on waking' },
    { id: 'veg', area: 'food', name: 'Vegetables with lunch' },
    { id: 'noscreens', area: 'food', name: 'One meal without screens' },
    { id: 'water2', area: 'food', name: 'Refill my water bottle twice' },
    { id: 'lightslow', area: 'rest', name: 'Lights low an hour before bed' },
    { id: 'screensdown', area: 'rest', name: 'Screens down 30 minutes before sleep' },
    { id: 'pause10', area: 'rest', name: 'A 10-minute midday pause' },
    { id: 'samewake', area: 'rest', name: 'Same wake-up time' },
    { id: 'learn10', area: 'skills', name: 'Learn something for 10 minutes' },
    { id: 'strength', area: 'skills', name: 'Use a strength on purpose' },
    { id: 'craft', area: 'skills', name: 'Practice a craft or instrument' },
    { id: 'read10', area: 'skills', name: 'Read 10 pages' },
    { id: 'stillness', area: 'spirit', name: 'One minute of stillness' },
    { id: 'beauty', area: 'spirit', name: 'Notice something beautiful' },
    { id: 'whyread', area: 'spirit', name: 'Reread my why' },
    { id: 'prayer', area: 'spirit', name: 'Prayer, meditation or time in nature' },
    { id: 'boxbreath', area: 'mind', name: 'One minute of box breathing' },
    { id: 'namefeel', area: 'mind', name: 'Name the feeling' },
    { id: 'threegood', area: 'mind', name: 'Write three good things' },
    { id: 'meditate10', area: 'mind', name: 'A 10-minute meditation' }
  ],

  /* Two-minute skills (Equip). "rooted" names the tradition or discipline,
     several of which SCU teaches. Claims are deliberately modest. */
  skills: [
    { id: 'desk-reset', area: 'body', minutes: 2, title: 'The two-minute desk reset',
      rooted: 'Physical therapy and chiropractic',
      steps: [
        'Stand up and plant your feet about hip-width apart.',
        'Roll your shoulders up, back and down five times.',
        'Gently tuck your chin, as if making a double chin. Hold for three breaths, three times.',
        'Reach both arms overhead, then lean gently to each side.',
        'Finish with ten slow heel raises, holding a counter if you need balance.'
      ],
      why: 'Long stretches of sitting stiffen joints and slow circulation. Short, frequent movement breaks keep muscles and joints moving and can make long days more comfortable.',
      caution: 'Move within a comfortable range. Stop if anything causes sharp pain, numbness or dizziness.' },
    { id: 'walk-notice', area: 'body', minutes: 10, title: 'Walk and notice',
      rooted: 'Mind–body movement',
      steps: [
        'Head outside or to a hallway, anywhere you can walk for ten minutes.',
        'Walk at an easy, comfortable pace.',
        'For the first few minutes, notice your feet meeting the ground.',
        'Then widen your attention: three things you can see, two you can hear, one you can feel on your skin.',
        'End by noticing how your body feels compared with when you started.'
      ],
      why: 'Walking is one of the simplest ways to move more. Adding attention turns it into a reset for your mind as well as your body.' },
    { id: 'clear-surface', area: 'surroundings', minutes: 3, title: 'Reset one surface',
      rooted: 'Healing environments',
      steps: [
        'Pick one surface you see every day: a desk, counter or nightstand.',
        'Set a timer for three minutes.',
        'Clear what doesn’t belong there and wipe it down.',
        'Add one thing that makes you glad, like a plant, a photo or a candle.'
      ],
      why: 'Our surroundings shape how we feel. A small, visible bit of order can lower background stress and make a space feel like yours again.' },
    { id: 'green-minute', area: 'surroundings', minutes: 2, title: 'Take a green minute',
      rooted: 'Healing environments',
      steps: [
        'Find a window, a tree, a plant or a patch of sky.',
        'Look at it softly for a full minute, with no phone.',
        'Notice colors, movement and light.',
        'Take one slow breath before you return to what you were doing.'
      ],
      why: 'Time in nature, and even views of it, is linked with lower stress and better mood. Brief contact can help tired attention recover.' },
    { id: 'appreciation-text', area: 'relationships', minutes: 2, title: 'Send an appreciation text',
      rooted: 'Social connection',
      steps: [
        'Think of someone who made your life better, recently or long ago.',
        'Write a short message naming one specific thing they did.',
        'Tell them how it affected you.',
        'Send it. No reply needed.'
      ],
      why: 'Expressing gratitude strengthens relationships, and people who send these messages tend to underestimate how much they mean to the person who receives them.' },
    { id: 'listen-fully', area: 'relationships', minutes: 5, title: 'Listen like it matters',
      rooted: 'Social connection',
      steps: [
        'Choose one conversation today and put your phone out of sight.',
        'Ask an open question, like “How are you, really?”',
        'Listen without planning your reply.',
        'Reflect back what you heard before you share your own view.'
      ],
      why: 'Feeling heard is a foundation of connection. Careful listening helps the other person and deepens the relationship for both of you.' },
    { id: 'first-bites', area: 'food', minutes: 3, title: 'Taste the first three bites',
      rooted: 'Mindful eating',
      steps: [
        'At your next meal, pause before you start.',
        'Look at your food: colors, textures, steam.',
        'Take the first three bites slowly, setting your fork down between them.',
        'Notice taste and texture, then continue eating as you normally would.'
      ],
      why: 'Slowing down helps you notice flavor, fullness and satisfaction, cues that are easy to miss when eating on autopilot.' },
    { id: 'warm-water', area: 'food', minutes: 2, title: 'Warm water morning',
      rooted: 'Ayurveda (dinacharya, the daily routine)',
      steps: [
        'Before coffee or screens, warm a cup of water to a comfortable temperature.',
        'Sip it slowly while sitting down.',
        'Use the minute to set one intention for your day.'
      ],
      why: 'In Ayurveda, the daily routine begins with simple, grounding rituals. A warm cup of water is a gentle way to hydrate and start the day on purpose.' },
    { id: 'wind-down', area: 'rest', minutes: 10, title: 'Evening wind-down',
      rooted: 'Ayurveda and sleep health',
      steps: [
        'About an hour before bed, dim the lights in your home.',
        'Put screens away 30 minutes before sleep, or switch them to night mode.',
        'Do something calm: stretch, read, take a warm shower or sip caffeine-free tea.',
        'Aim for a similar bedtime and wake time each day, even on weekends.'
      ],
      why: 'Consistent sleep timing and a calm, dim evening help your body clock prepare for sleep. Ayurveda places the same emphasis on regular evening rhythms.' },
    { id: 'self-abhyanga', area: 'rest', minutes: 5, title: 'Five-minute self-massage (abhyanga)',
      rooted: 'Ayurveda',
      steps: [
        'Warm a few teaspoons of plain sesame, sunflower or coconut oil until comfortably warm. Test it on your wrist first.',
        'Sit somewhere warm and massage your scalp with your fingertips.',
        'Use long strokes on your arms and legs and circular strokes over your joints.',
        'Move slowly and gently, and let your breath slow down with your hands.',
        'Rest for a few minutes before a warm shower.'
      ],
      why: 'Abhyanga is the traditional Ayurvedic oil massage. A small pilot study found that a single session lowered reported stress and heart rate, which is part of why SCU is studying massage for calm.',
      caution: 'Skip broken, irritated or infected skin, and patch-test new oils. Oil makes floors and tubs slippery, so step carefully. If you are pregnant or managing a health condition, check with your clinician first.' },
    { id: 'name-feeling', area: 'mind', minutes: 2, title: 'Name the feeling',
      rooted: 'Psychology',
      steps: [
        'Pause and notice what you are feeling right now.',
        'Find the most precise word you can. Not just “bad,” but frustrated, lonely, worried or disappointed.',
        'Say it silently or out loud: “I’m noticing I feel worried.”',
        'Take one slow breath and notice whether the feeling shifts, even a little.'
      ],
      why: 'Putting feelings into words, called affect labeling, has been shown in brain-imaging research to quiet the brain’s alarm response, which can make strong emotions easier to handle.' },
    { id: 'calm-points', area: 'mind', minutes: 3, title: 'Acupressure for calm',
      rooted: 'Acupuncture and Chinese medicine',
      steps: [
        'Sit comfortably and take a slow breath.',
        'Find the point between your eyebrows (Yintang). Press gently with a fingertip for one minute while breathing slowly.',
        'Turn one palm up. Measure three finger-widths from your wrist crease toward your elbow, between the two tendons (Neiguan, PC6).',
        'Press with firm, comfortable pressure for one minute, then switch wrists.'
      ],
      why: 'Acupressure uses acupuncture points without needles. Small studies suggest it may ease anxiety, especially before medical procedures. The evidence is still growing.',
      caution: 'Use gentle pressure and avoid injured or irritated skin.' },
    { id: 'three-good', area: 'mind', minutes: 5, title: 'Three good things',
      rooted: 'Positive psychology',
      steps: [
        'Tonight, write down three things that went well today. Small is fine.',
        'For each one, write why it happened.',
        'Notice what role you, or other people, played.'
      ],
      why: 'In a well-known study, people who did this nightly for one week reported more happiness and fewer depressive symptoms for months afterward.' },
    { id: 'awe-walk', area: 'spirit', minutes: 15, title: 'Take an awe walk',
      rooted: 'Nature and contemplative practice',
      steps: [
        'Walk somewhere with a view, trees, water or an interesting street.',
        'Look for things that feel vast, beautiful or surprising: a big sky, an old tree, a tiny detail.',
        'Let yourself feel small for a moment, in a good way.',
        'Before heading home, name one thing you are grateful for.'
      ],
      why: 'Awe, the feeling of being in the presence of something vast, can shift attention away from everyday worries. In one study, older adults who took weekly awe walks reported more positive emotions.' },
    { id: 'stillness', area: 'spirit', minutes: 1, title: 'A minute of stillness',
      rooted: 'Contemplative traditions',
      steps: [
        'Sit or stand comfortably. Close your eyes or soften your gaze.',
        'For one minute, rest in silence, prayer or simply listening.',
        'When your mind wanders, return to your breath or to a word that matters to you.',
        'End by recalling what you want your health for.'
      ],
      why: 'Across many traditions, short moments of stillness, prayer or contemplation help people reconnect with what gives life meaning.' },
    { id: 'use-strength', area: 'skills', minutes: 5, title: 'Use a strength on purpose',
      rooted: 'Positive psychology',
      steps: [
        'Name one of your strengths: patience, humor, curiosity, organization or kindness.',
        'Choose one new way to use it today.',
        'Notice how it feels to lead with what you do well.'
      ],
      why: 'Using your strengths in new ways is linked with greater well-being and engagement.' },
    { id: 'learn-small', area: 'skills', minutes: 10, title: 'Learn one small thing',
      rooted: 'Lifelong learning',
      steps: [
        'Pick a topic you are curious about.',
        'Spend ten minutes with a short article, video or practice session.',
        'Share one thing you learned with someone.'
      ],
      why: 'Learning keeps the mind active and builds confidence, and teaching what you learned helps it stick.' },
    {"id": "self-compassion", "area": "mind", "minutes": 3, "title": "A self-compassion break", "rooted": "Mindful self-compassion", "steps": ["Think of something that feels hard right now, and notice where you feel it in your body.", "Name it kindly: “This is a moment of struggle.”", "Remember you are not alone: “Everyone struggles sometimes.”", "Place a hand on your heart and offer yourself the words you would give a good friend, like “May I be kind to myself.”"], "why": "Self-compassion means treating yourself with the kindness you would offer a friend. A meta-analysis of 27 randomized trials found self-compassion practices reduced stress, anxiety and depression, with moderate effects.", "sources": [{"label": "Ferrari et al., Mindfulness, 2019", "url": "https://doi.org/10.1007/s12671-019-01134-6"}]},
    {"id": "pmr", "area": "rest", "minutes": 8, "title": "Progressive muscle relaxation", "rooted": "Behavioral medicine", "steps": ["Sit or lie down comfortably and take a slow breath.", "Starting with your feet, gently tense the muscles for about five seconds, then release for about ten.", "Notice the difference between tension and release.", "Move upward: calves, thighs, hands, arms, shoulders and face.", "Finish with three slow breaths, letting your whole body feel heavy and loose."], "why": "Tensing and then releasing each muscle group lowers physical arousal. A 2024 review of 46 studies covering more than 3,400 adults found progressive muscle relaxation reduced stress, anxiety and depression.", "caution": "Tense gently, never to the point of pain, and skip any area that is injured.", "sources": [{"label": "Muhammad Khir et al., Psychology Research and Behavior Management, 2024", "url": "https://doi.org/10.2147/PRBM.S437277"}]},
    {"id": "meal-walk", "area": "food", "minutes": 10, "title": "A short walk after meals", "rooted": "Exercise science", "steps": ["After your biggest meal of the day, plan a short, easy walk.", "Start within about 30 minutes of finishing your meal.", "Walk at a relaxed, conversational pace for 2 to 15 minutes.", "If you can’t get outside, walk around your home or office, or march in place."], "why": "Light movement soon after eating helps your muscles use glucose. A meta-analysis found light walking breaks lowered blood sugar and insulin after meals compared with sitting, and a later review found walking after a meal works better than walking before it.", "caution": "If you take medication that lowers blood sugar, check with your clinician about timing.", "sources": [{"label": "Buffey et al., Sports Medicine, 2022", "url": "https://doi.org/10.1007/s40279-022-01649-4"}, {"label": "Engeroff et al., Sports Medicine, 2023", "url": "https://doi.org/10.1007/s40279-022-01808-7"}]},
    {"id": "gratitude-letter", "area": "relationships", "minutes": 15, "title": "Write a gratitude letter", "rooted": "Positive psychology", "steps": ["Think of someone whose kindness made a real difference to you, and whom you have never properly thanked.", "Write them a short letter describing what they did and how it affected your life.", "If you can, deliver it in person or read it aloud on a call. Sending it works too."], "why": "In a well-known randomized study, people who wrote and delivered a gratitude letter reported a boost in happiness and fewer depressive symptoms that lasted about a month.", "sources": [{"label": "Seligman et al., American Psychologist, 2005", "url": "https://doi.org/10.1037/0003-066X.60.5.410"}]},
    {"id": "if-then", "area": "skills", "minutes": 3, "title": "Make an if-then plan", "rooted": "Behavioral science", "steps": ["Pick one small step you want to turn into a habit.", "Choose a cue that already happens every day, like pouring your morning coffee or closing your laptop.", "Write it as: “If [cue], then I will [small step].”", "Say it to yourself once, then let the cue do the remembering."], "why": "Linking a new action to a specific situation, called an implementation intention, makes follow-through more likely. A meta-analysis of 94 studies found a medium-to-large effect on reaching goals.", "sources": [{"label": "Gollwitzer & Sheeran, Advances in Experimental Social Psychology, 2006", "url": "https://doi.org/10.1016/S0065-2601(06)38002-1"}]}
  ],

  /* Daily words. Public-domain translations and pre-1929 sources, plus a few
     original lines written for this app. */
  quotes: [
    { text: 'The part can never be well unless the whole is well.', by: 'Plato', src: 'Charmides, trans. Benjamin Jowett' },
    { text: 'Health is the greatest of gifts, contentedness the best riches.', by: 'The Dhammapada', src: 'verse 204, trans. F. Max Müller' },
    { text: 'The journey of a thousand li commences with a single step.', by: 'Tao Te Ching', src: 'chapter 64, trans. James Legge' },
    { text: 'Such as are thy habitual thoughts, such also will be the character of thy mind; for the soul is dyed by the thoughts.', by: 'Marcus Aurelius', src: 'Meditations, trans. George Long' },
    { text: 'Nothing, Lucilius, is ours, except time.', by: 'Seneca', src: 'Letters, trans. Richard M. Gummere' },
    { text: 'Heaven is under our feet as well as over our heads.', by: 'Henry David Thoreau', src: 'Walden' },
    { text: 'In the woods, we return to reason and faith.', by: 'Ralph Waldo Emerson', src: 'Nature' },
    { text: 'The first wealth is health.', by: 'Ralph Waldo Emerson', src: 'The Conduct of Life' },
    { text: 'I loafe and invite my soul.', by: 'Walt Whitman', src: 'Song of Myself' },
    { text: 'Work is love made visible.', by: 'Kahlil Gibran', src: 'The Prophet' },
    { text: 'To every thing there is a season, and a time to every purpose under the heaven.', by: 'Ecclesiastes 3:1', src: 'King James Version' },
    { text: 'All that we are is the result of what we have thought.', by: 'The Dhammapada', src: 'verse 1, trans. F. Max Müller' },
    { text: 'We need the tonic of wildness.', by: 'Henry David Thoreau', src: 'Walden' },
    { text: 'And forget not that the earth delights to feel your bare feet and the winds long to play with your hair.', by: 'Kahlil Gibran', src: 'The Prophet' },
    { text: 'He who knows other men is discerning; he who knows himself is intelligent.', by: 'Tao Te Ching', src: 'chapter 33, trans. James Legge' },
    { text: 'While we are postponing, life speeds by.', by: 'Seneca', src: 'Letters, trans. Richard M. Gummere' },
    { text: 'People say the effect is only on the mind. It is no such thing. The effect is on the body, too.', by: 'Florence Nightingale', src: 'Notes on Nursing' },
    { text: 'Your daily life is your temple and your religion.', by: 'Kahlil Gibran', src: 'The Prophet' },
    { text: 'In every walk with nature one receives far more than he seeks.', by: 'John Muir', src: 'Steep Trails' },
    { text: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life.', by: 'Henry David Thoreau', src: 'Walden' },
    { text: 'Health is not the goal. It is what lets you live toward what matters.', by: 'SCU Whole Health', src: '' },
    { text: 'Small, repeated care beats rare, heroic effort.', by: 'SCU Whole Health', src: '' },
    { text: 'Notice first. Then choose.', by: 'SCU Whole Health', src: '' },
    { text: 'Rest is not a reward. It is part of the work of being well.', by: 'SCU Whole Health', src: '' },
    { text: 'Ayurveda describes a healthy person as one whose body is in balance and whose mind, senses and spirit are content.', by: 'Sushruta Samhita', src: 'Sutrasthana 15, paraphrased' }
  ],

  reflectionPrompts: [
    'What gave you a sense of meaning today?',
    'Who made your day a little better?',
    'What did your body need today?',
    'What are you grateful for right now?',
    'When did you feel most like yourself today?',
    'What would you like to let go of tonight?',
    'What small thing went well today?',
    "What drained you today, and what fueled you?",
    "What did you do today that your future self will thank you for?",
    "Where did you notice beauty today?",
    "What would you like more of tomorrow?",
    "Who could use a kind word from you this week?",
    "What helped you feel calm today, even for a moment?",
    "What are you learning about yourself lately?",
    "What do you need right now that you haven’t asked for?",
    "What made you laugh or smile today?"
  ],
  deeperQuestions: [
    "What about that matters to you?",
    "What did you notice in your body as you wrote that?",
    "What would you like more of?",
    "What does this tell you about what you value?"
  ],

  /* Guided meditations: [seconds from start, line]. Scripts are original,
     trauma-sensitive (eyes-open option, user in charge) and inclusive. */
  meditations: [
    { id: 'arrive', area: 'mind', minutes: 5, title: 'Arrive', desc: 'Settle your body and breath. A good first practice.',
      lines: [
        [0, 'Welcome. Find a position that feels comfortable: sitting, lying down or standing.'],
        [13, 'You can close your eyes, or let your gaze rest softly on the floor. Whatever feels right.'],
        [28, 'Notice where your body is supported: the chair, the floor, the ground beneath you.'],
        [46, 'Let that support hold you. There is nothing you need to do right now.'],
        [64, 'Bring your attention to your breath. You don’t need to change it. Just notice it.'],
        [86, 'Feel the air coming in, and going out.'],
        [108, 'If it helps, let each breath out be a little longer than the breath in.'],
        [132, 'Your mind will wander. That is what minds do. When it does, gently come back to the breath.'],
        [160, 'Notice your shoulders. If they have crept up, let them soften.'],
        [182, 'Notice your jaw, your forehead and the space between your eyebrows. Let them soften too.'],
        [206, 'Breathing in, you are here. Breathing out, you are okay in this moment.'],
        [232, 'Take a few more breaths on your own.'],
        [262, 'As we close, notice how you feel now compared with when you began.'],
        [282, 'When you are ready, open your eyes and gently return to your day.']
      ] },
    { id: 'bodyscan', area: 'rest', minutes: 10, title: 'Body scan', desc: 'Release tension from head to toe. Lovely before sleep.',
      lines: [
        [0, 'Welcome to this body scan. Settle into a position where you can be still and comfortable.'],
        [14, 'Let your eyes close, or keep them open with a soft gaze. You are in charge of this practice.'],
        [30, 'Take three slower breaths, letting each breath out be unhurried.'],
        [55, 'Bring your attention to your feet. Notice any sensations: warmth, coolness, pressure, tingling, or nothing at all.'],
        [86, 'There is no right way to feel. You are simply noticing.'],
        [110, 'Move your attention up into your ankles and lower legs.'],
        [140, 'Now your knees, and the long muscles of your thighs. If you find tension, see whether it can soften, even slightly.'],
        [176, 'Notice your hips, and the places where your body meets the surface beneath you.'],
        [206, 'Bring your attention to your lower back. Breathe into this area, if that feels okay.'],
        [236, 'Now your belly. Feel it rise and fall with each breath.'],
        [266, 'Move up to your chest. Notice the movement of your ribs, and your heartbeat if you can sense it.'],
        [300, 'If your mind has wandered, that is fine. Gently return to the body.'],
        [326, 'Notice your upper back and shoulders. Many of us carry stress here. Let your shoulders drop away from your ears.'],
        [362, 'Bring awareness down your arms, past your elbows and forearms, to your hands and fingertips.'],
        [396, 'Notice your neck and throat. Let them be easy.'],
        [420, 'Now your face: jaw, mouth, cheeks, eyes and forehead. Let your face rest.'],
        [450, 'Notice the top of your head.'],
        [470, 'Now widen your attention to your whole body at once, breathing as one connected whole.'],
        [502, 'Rest here. Body and breath, together.'],
        [540, 'Begin to bring some movement back. Wiggle your fingers and toes, and stretch if you like.'],
        [570, 'When you are ready, open your eyes. Thank yourself for taking this time.']
      ] },
    { id: 'kindness', area: 'relationships', minutes: 8, title: 'Kindness', desc: 'Offer warm wishes to yourself and others.',
      lines: [
        [0, 'Welcome. This practice offers kind wishes to yourself and to others. Get comfortable.'],
        [14, 'Let your breath settle. Place a hand on your heart, if that feels supportive.'],
        [34, 'Bring to mind someone who makes you smile: a friend, a family member, a mentor, even a pet.'],
        [58, 'Picture them clearly, and silently offer them these wishes.'],
        [76, 'May you be safe. May you be healthy. May you be at ease.'],
        [104, 'Notice any warmth that arises. If nothing arises, that is okay too.'],
        [126, 'Now turn these wishes toward yourself.'],
        [142, 'May I be safe. May I be healthy. May I be at ease.'],
        [172, 'If this feels hard, imagine the wishes coming from someone who cares about you.'],
        [196, 'Bring to mind someone you see often but don’t know well: a neighbor, a cashier, a coworker.'],
        [220, 'May you be safe. May you be healthy. May you be at ease.'],
        [250, 'Now, if you are willing, bring to mind someone you find a little difficult.'],
        [274, 'Recognizing that they also want to be happy, offer what you can.'],
        [294, 'May you be safe. May you be healthy. May you be at ease.'],
        [326, 'Finally, widen your circle to include everyone: your community, your city, all beings everywhere.'],
        [350, 'May all of us be safe. May all of us be healthy. May all of us be at ease.'],
        [386, 'Rest in this sense of connection for a few breaths.'],
        [430, 'As you finish, notice how you feel. Carry a little of this kindness into your day.'],
        [460, 'When you are ready, open your eyes.']
      ] },
    { id: 'whatmatters', area: 'spirit', minutes: 7, title: 'What matters', desc: 'Reconnect with what you want your health for.',
      lines: [
        [0, 'Welcome. This reflection helps you reconnect with what matters most to you.'],
        [14, 'Settle in, and take a few easy breaths.'],
        [34, 'Imagine a day, a year from now, when you feel truly well. Not perfect. Just well.'],
        [58, 'Where are you? Who is with you? What are you doing?'],
        [84, 'Notice what makes this day feel good.'],
        [106, 'Now ask yourself: what do I want my health for?'],
        [128, 'Maybe it is to be present with people you love. To do work that matters. To explore, create, serve, or simply feel at peace.'],
        [162, 'Let an answer arise. It doesn’t have to be big.'],
        [186, 'Hold that answer gently, like something precious.'],
        [210, 'Now think of one small step you could take this week toward that life.'],
        [236, 'Something simple enough to start today.'],
        [262, 'Picture yourself taking that step, and notice how it feels.'],
        [290, 'Health is not the goal. It is what lets you live toward what matters.'],
        [318, 'Take a few more breaths with this intention.'],
        [360, 'When you are ready, you can write your answer in My why.'],
        [390, 'Open your eyes, and return to your day with purpose.']
      ] }
  ],

  sounds: [
    { id: 'rain', name: 'Soft rain' },
    { id: 'ocean', name: 'Ocean' },
    { id: 'stream', name: 'Forest stream' },
    { id: 'bowl', name: 'Singing bowl' }
  ],

  /* GAD-7. Spitzer, Kroenke, Williams & Löwe (2006). Public domain:
     no permission required to reproduce, translate, display or distribute. */
  gad7: {
    stem: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    items: [
      'Feeling nervous, anxious, or on edge',
      'Not being able to stop or control worrying',
      'Worrying too much about different things',
      'Trouble relaxing',
      'Being so restless that it is hard to sit still',
      'Becoming easily annoyed or irritable',
      'Feeling afraid, as if something awful might happen'
    ],
    options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
    difficulty: {
      q: 'If you checked any problems, how difficult have they made it for you to do your work, take care of things at home, or get along with other people?',
      options: ['Not difficult at all', 'Somewhat difficult', 'Very difficult', 'Extremely difficult']
    },
    bands: [
      { max: 4, label: 'Minimal' }, { max: 9, label: 'Mild' },
      { max: 14, label: 'Moderate' }, { max: 21, label: 'Severe' }
    ],
    attribution: 'GAD-7 developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute.'
  },

  /* Momentary (state) measures used before and after every film. */
  vas: [
    { id: 'anx', q: 'How anxious do you feel right now?', lo: 'Not at all anxious', hi: 'Most anxious I can imagine', better: 'down' },
    { id: 'str', q: 'How stressed do you feel right now?', lo: 'Not at all stressed', hi: 'Most stressed I can imagine', better: 'down' },
    { id: 'rel', q: 'How relaxed do you feel right now?', lo: 'Not at all relaxed', hi: 'Completely relaxed', better: 'up' }
  ],

  /* SCU Health services (Treat). */
  services: [
    { id: 'chiro', name: 'Chiropractic', desc: 'Care for back, neck and joint pain, posture and movement.', areas: ['body'] },
    { id: 'acu', name: 'Acupuncture and Chinese medicine', desc: 'Acupuncture, herbal medicine and related therapies for pain, stress and sleep.', areas: ['mind', 'rest', 'body'] },
    { id: 'ayur', name: 'Ayurveda', desc: 'Personalized plans that can include nutrition, herbs, bodywork, yoga and daily routines.', areas: ['food', 'rest', 'spirit', 'mind'], url: 'https://scuhealth.org/services/ayurvedic-medicine/' },
    { id: 'pt', name: 'Physical therapy', desc: 'Rehabilitation and movement care after injury, surgery or long-term pain.', areas: ['body'] },
    { id: 'sports', name: 'Sports medicine', desc: 'Care for active people, from weekend athletes to competitors.', areas: ['body'] },
    { id: 'genetic', name: 'Genetic counseling', desc: 'Guidance on family history and genetic testing decisions.', areas: [] },
    { id: 'herbal', name: 'Herbal pharmacy', desc: 'Herbal formulas prepared to support your treatment plan.', areas: [] }
  ],

  programs: [
    { name: 'Doctor of Whole Health Leadership', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-whole-health-leadership/' },
    { name: 'Ayurveda certificates and short courses', url: 'https://ayurveda.scuhs.edu/short-courses/' },
    { name: 'Doctor of Acupuncture and Chinese Herbal Medicine', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-acupuncture-and-chinese-herbal-medicine/' },
    { name: 'Doctor of Chiropractic', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-chiropractic/' },
    { name: 'Doctor of Physical Therapy', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-physical-therapy/' },
    { name: 'Doctor of Occupational Therapy', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-occupational-therapy/' },
    { name: 'Doctor of Psychology', url: 'https://www.scuhs.edu/doctoral-degrees/doctor-of-psychology/' }
  ],

  crisis: [
    { name: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988, any time', href: 'tel:988', sms: 'sms:988' },
    { name: 'Crisis Text Line', detail: 'Text HOME to 741741', href: 'sms:741741?&body=HOME' },
    { name: 'Emergency', detail: 'If you or someone else is in danger, call 911', href: 'tel:911' },
    { name: 'SAMHSA National Helpline', detail: '1-800-662-4357, treatment referral and information', href: 'tel:18006624357' }
  ],

  /* Whole Health model, from SCU's "What is Whole Health?" brochure. */
  approach: [
    ['Focused on disease', 'Focused on the person'],
    ['Problem-based', 'Purpose-driven'],
    ['Physician-directed', 'Partnership with team'],
    ['Disease management', 'Health optimization'],
    ['Find it, fix it', 'Identify risk, minimize it'],
    ['Reactive', 'Proactive'],
    ['Sporadic', 'Lifelong planning'],
    ['Biomedical interventions', 'Whole person approaches'],
    ['Individual left to enact', 'Skill-building and support in the workplace and community']
  ],

  /* ---------------- Research brief: Vicarious Massage ---------------- */
  references: {
    "win2025": {
      "cite": "Win Myint O, Yoong SQ, Toh E, Lei F, Jiang Y. Effectiveness of massage therapy for cancer pain, quality of life and anxiety levels: a systematic review and meta-analysis. J Clin Nurs. 2025;34(1):49–87.",
      "url": "https://doi.org/10.1111/jocn.17547"
    },
    "west2024": {
      "cite": "West K, Huzij T. A systematic review of manual therapy modalities and anxiety. J Osteopath Med. 2024;124(11):487–497.",
      "url": "https://doi.org/10.1515/jom-2024-0001"
    },
    "pereira2025": {
      "cite": "Pereira AR, Sampaio A, McGlone F, González-Villar AJ. Neurophysiological responses to vicarious affective touch: an electroencephalography (EEG) study. 2025.",
      "url": "https://pubmed.ncbi.nlm.nih.gov/40165493/"
    },
    "vicarious2024": {
      "cite": "To touch or to be touched? Comparing appraisal of vicarious execution and reception of interpersonal touch. PLoS One. 2024;19:e0293164.",
      "url": "https://doi.org/10.1371/journal.pone.0293164"
    },
    "jiang2025": {
      "cite": "Jiang H, Li H, Guo F, et al. An exploratory study on the regulatory effect of autonomous sensory meridian response on anxiety: evidence from functional near-infrared brain imaging technology. Eur J Neurosci. 2025.",
      "url": "https://doi.org/10.1111/ejn.70251"
    },
    "lohaus2023": {
      "cite": "Lohaus T, Yüksekdag S, Bellingrath S, Thoma P. The effects of ASMR videos versus walking tour videos on ASMR experience, positive affect and state relaxation. PLoS One. 2023;18(1):e0277990.",
      "url": "https://doi.org/10.1371/journal.pone.0277990"
    },
    "balban2023": {
      "cite": "Balban MY, Neri E, Kogon MM, et al. Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Rep Med. 2023;4(1):100895.",
      "url": "https://doi.org/10.1016/j.xcrm.2022.100895"
    },
    "eid2022": {
      "cite": "Eid CM, Hamilton C, Greer JMH. Untangling the tingle: investigating the association between the autonomous sensory meridian response (ASMR), neuroticism, and trait and state anxiety. PLoS One. 2022;17(2):e0262668.",
      "url": "https://doi.org/10.1371/journal.pone.0262668"
    },
    "abhyangaPilot": {
      "cite": "Effect of Ayurvedic self-massage technique (abhyanga) with an Ayurvedic herbalized oil on perceived stress, sleep disturbance and overall quality of life. Study poster, Stanford Medicine. Industry-supported pilot, 49 participants.",
      "url": "https://med.stanford.edu/content/dam/sm/care/Abhyanga-Study-Posterboard--ETAM.pptx.pdf"
    },
    "toussaint2020": {
      "cite": "Toussaint A, Hüsing P, Gumz A, et al. Sensitivity to change and minimal clinically important difference of the 7-item Generalized Anxiety Disorder Questionnaire (GAD-7). J Affect Disord. 2020;265:395–401.",
      "url": "https://doi.org/10.1016/j.jad.2020.01.032"
    },
    "poerio2018": {
      "cite": "Poerio GL, Blakey E, Hostler TJ, Veltri T. More than a feeling: autonomous sensory meridian response (ASMR) is characterized by reliable changes in affect and physiology. PLoS One. 2018;13(6):e0196645.",
      "url": "https://doi.org/10.1371/journal.pone.0196645"
    },
    "abend2014": {
      "cite": "Abend R, et al. Reliability, validity and sensitivity of a computerized visual analog scale measuring state anxiety. J Behav Ther Exp Psychiatry. 2014;45(4):447–453.",
      "url": "https://www.sciencedirect.com/science/article/abs/pii/S0005791614000469"
    },
    "facco2013": {
      "cite": "Facco E, Stellini E, Bacci C, et al. Validation of visual analogue scale for anxiety (VAS-A) in preanesthesia evaluation. Minerva Anestesiol. 2013;79(12):1389–1395.",
      "url": "https://pubmed.ncbi.nlm.nih.gov/23860442/"
    },
    "basler2011": {
      "cite": "Basler AJ. Pilot study investigating the effects of Ayurvedic Abhyanga massage on subjective stress experience. J Altern Complement Med. 2011;17(5):435–440.",
      "url": "https://doi.org/10.1089/acm.2010.0281"
    },
    "morrison2011": {
      "cite": "Morrison I, Björnsdotter M, Olausson H. Vicarious responses to social touch in posterior insular cortex are tuned to pleasant caressing speeds. J Neurosci. 2011;31(26):9554–9562.",
      "url": "https://doi.org/10.1523/JNEUROSCI.0397-11.2011"
    },
    "moyer2011": {
      "cite": "Moyer CA, Seefeldt L, Mann ES, Jackley LM. Does massage therapy reduce cortisol? A comprehensive quantitative review. J Bodyw Mov Ther. 2011;15(1):3–14.",
      "url": ""
    },
    "loken2009": {
      "cite": "Löken LS, Wessberg J, Morrison I, McGlone F, Olausson H. Coding of pleasant touch by unmyelinated afferents in humans. Nat Neurosci. 2009;12(5):547–548.",
      "url": "https://doi.org/10.1038/nn.2312"
    },
    "spitzer2006": {
      "cite": "Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092–1097.",
      "url": "https://doi.org/10.1001/archinte.166.10.1092"
    },
    "cassileth2004": {
      "cite": "Cassileth BR, Vickers AJ. Massage therapy for symptom control: outcome study at a major cancer center. J Pain Symptom Manage. 2004;28(3):244–249.",
      "url": "https://doi.org/10.1016/j.jpainsymman.2003.12.016"
    },
    "moyer2004": {
      "cite": "Moyer CA, Rounds J, Hannum JW. A meta-analysis of massage therapy research. Psychol Bull. 2004;130(1):3–18.",
      "url": "https://doi.org/10.1037/0033-2909.130.1.3"
    },
    "nasem2023": {
      "cite": "National Academies of Sciences, Engineering, and Medicine. Achieving Whole Health: A New Approach for Veterans and the Nation. Washington, DC: The National Academies Press; 2023.",
      "url": ""
    }
  },

  evidence: [
    {
      "year": "2025",
      "title": "Massage lowers anxiety in recent trials",
      "refs": [
        "win2025"
      ],
      "body": "A 2025 meta-analysis of 36 randomized trials with 3,671 patients with cancer found massage reduced anxiety after treatment. The certainty of evidence was very low because many trials had a risk of bias, so better trials are still needed."
    },
    {
      "year": "2024",
      "title": "Across hands-on therapies, a consistent signal",
      "refs": [
        "west2024"
      ],
      "body": "A 2024 review of 34 trials found massage, reflexology, acupressure and related therapies reduced anxiety compared with control groups. It rated the evidence B because trial quality varied."
    },
    {
      "year": "2025",
      "title": "Watching slow touch engages the brain",
      "refs": [
        "pereira2025",
        "morrison2011"
      ],
      "body": "Thirty adults watched touch videos at three speeds. Slow stroking at the speed C-tactile nerves prefer was rated most pleasant and produced the strongest EEG signs of somatosensory engagement. This builds on a 2011 imaging study showing similar responses in the posterior insula."
    },
    {
      "year": "2024",
      "title": "Stroke speed matters on screen",
      "refs": [
        "vicarious2024"
      ],
      "body": "In 53 adults, filmed touch at about 5 cm per second was rated more pleasant than static or fast touch, whether viewers imagined giving or receiving it. Filming slow, steady strokes is a design choice the evidence supports."
    },
    {
      "year": "2022–2025",
      "title": "ASMR eases momentary anxiety in responders",
      "refs": [
        "eid2022",
        "jiang2025"
      ],
      "body": "Among 64 adults, state anxiety fell after an ASMR video only in people who felt tingles. A 2025 brain-imaging study found that an ASMR video watched after an anxiety-provoking task produced prefrontal activity patterns opposite to those seen during anxiety, compared with a non-ASMR video."
    },
    {
      "year": "2023",
      "title": "A calm comparison film is feasible",
      "refs": [
        "lohaus2023"
      ],
      "body": "ASMR responders felt more relaxed and positive after ASMR videos than after walking-tour videos, while non-responders did not. That supports a matched, calm comparison film and measuring responder status, as this study plans."
    },
    {
      "year": "2011, recent pilot",
      "title": "Abhyanga: promising, still early",
      "refs": [
        "basler2011",
        "abhyangaPilot"
      ],
      "body": "One hour of abhyanga lowered reported stress and heart rate in 20 healthy adults. A recent industry-supported pilot reported that 15 days of self-abhyanga lowered perceived stress by about 16%, with no change in a dry-massage control group."
    },
    {
      "year": "2023 and 2004",
      "title": "Integrative care already measures this way",
      "refs": [
        "balban2023",
        "cassileth2004"
      ],
      "body": "A 2023 Stanford trial measured state anxiety before and after each daily session, and Memorial Sloan Kettering collected 0–10 ratings before and after massage across 1,290 patients. Both use the same before-and-after design this study adopts."
    }
  ],

  measures: [
    { name: 'GAD-7 (7 items, past two weeks)', when: 'Enrollment and day 14', role: 'Baseline severity, safety routing and cumulative change. A change of 4 or more points is the estimated minimal clinically important difference.' },
    { name: 'Anxiety visual analog scale (0–100, right now)', when: 'Before and after every film', role: 'Primary outcome: momentary anxiety. Validated against STAI-State and sensitive to change within minutes.' },
    { name: 'Stress and relaxation scales (0–100, right now)', when: 'Before and after every film', role: 'Secondary momentary outcomes.' },
    { name: 'ASMR tingles (none, some, strong)', when: 'After every film', role: 'Moderator: are effects concentrated in people who feel tingles?' },
    { name: 'Pleasantness, interruptions and watch time', when: 'After every film', role: 'Engagement and data quality.' },
    { name: 'Heart rate and HRV (RMSSD)', when: 'Lab phase', role: 'Physiological arousal, recorded with a chest strap in 5-minute windows.' },
    { name: 'STAI-State (licensed instrument)', when: 'Lab phase, optional', role: 'Gold-standard state anxiety, to validate the in-app scale with SCU participants.' }
  ],
  noJudgment: "You don’t need to be a 5 in any area, now or ever.",
  settle: {
    "guided": [
      "Let’s begin by settling in. Set your phone down if you can.",
      "Breathe in slowly, and let it out.",
      "Let your busy mind rest. Just notice your breath.",
      "As you answer, go with your first thought.",
      "There are no right answers. This is just for you."
    ],
    "quick": [
      "Take one slow breath in.",
      "Let it go. Go with your first thought."
    ]
  },
  roots: {
    "questions": [
      "What about that matters to you?",
      "And what would that give you?",
      "When do you feel that most?"
    ],
    "sentence": "Putting it together, what do you want your health for, in one sentence?"
  },
  grove: {
    "tagline": "Grow together. A small, invite-only space to encourage each other, share what’s helping and keep going.",
    "status": "In development. This preview shows how Grove will work.",
    "videosUrl": "https://www.youtube.com/playlist?list=PLx17T3vOGc3jI3ExLOdYoHYWWmI0FP7LL",
    "features": [
      {
        "icon": "users",
        "title": "Join a grove",
        "text": "Small, invite-only groups for a class, a team or a Whole Health cohort."
      },
      {
        "icon": "share",
        "title": "Share what’s helping",
        "text": "A thought, a small win, a link or a video."
      },
      {
        "icon": "drop",
        "title": "Water each other",
        "text": "Encourage a post with one tap: “6 people watered this.”"
      },
      {
        "icon": "leaf",
        "title": "This week together",
        "text": "Your grove picks one area to tend. You see how many people tended it, never who."
      },
      {
        "icon": "sparkle",
        "title": "From SCU",
        "text": "A weekly prompt and curated videos from SCU’s Whole Health team."
      },
      {
        "icon": "shield",
        "title": "Safe by design",
        "text": "Moderated and invite-only, with no private messages. Adults 18 and older, with crisis resources one tap away."
      }
    ],
    "together": {
      "area": "rest",
      "tended": 14,
      "members": 22
    },
    "sample": [
      {
        "name": "SCU Whole Health",
        "grove": "From SCU",
        "ago": "1 day ago",
        "pinned": true,
        "water": 24,
        "text": "This week’s prompt: what is one small thing that fueled you today? New in the video series: Dr. Tracy Gaudet guides you through the Whole Health Reflection Tool.",
        "link": "https://www.youtube.com/playlist?list=PLx17T3vOGc3jI3ExLOdYoHYWWmI0FP7LL",
        "linkLabel": "The Whole Health Story"
      },
      {
        "name": "Maria L.",
        "grove": "Whittier staff grove",
        "ago": "2 hours ago",
        "water": 6,
        "text": "Tried the warm water morning ritual all week. Small, but my mornings feel calmer."
      },
      {
        "name": "Dev R.",
        "grove": "Whittier staff grove",
        "ago": "5 hours ago",
        "water": 11,
        "text": "Our focus this week is Rest & Recharge. Who wants to try lights low an hour before bed with me?"
      }
    ]
  }
};
