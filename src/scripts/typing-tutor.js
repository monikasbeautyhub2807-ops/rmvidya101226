// RM-Vidya Step-by-Step Interactive Typing Tutor (English, Hindi Kruti Dev 010, Hindi Mangal Inscript, Punjabi Raavi Inscript)

(function () {
  const STORAGE_KEY = 'rmvidya_typing_tutor_progress_v1';

  const KRUTI_MAP = {
    '`': 'ृ', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '0': '०', '-': ';', '=': 'त्र',
    q: 'ु', w: 'ू', e: 'म', r: 'त', t: 'ज', y: 'ल', u: 'न', i: 'प', o: 'व', p: 'च', '[': 'ख्', ']': ',',
    a: 'ं', s: 'े', d: 'क', f: 'ि', g: 'ह', h: 'ी', j: 'र', k: 'ा', l: 'स', ';': 'य', "'": 'श्',
    z: '्र', x: 'ग', c: 'ब', v: 'अ', b: 'इ', n: 'द', m: 'उ', ',': 'ए', '.': 'ण्', '/': 'ध्', '\\': ')',
    '~': '्', '!': '!', '@': '/', '#': 'रू', '$': '+', '%': 'ः', '^': "'", '&': '-', '*': "'", '(': ';', ')': 'द्व', '_': 'ऋ', '+': '्',
    Q: 'फ', W: 'ॅ', E: 'म्', R: 'त्', T: 'ज्', Y: 'ल्', U: 'न्', I: 'प्', O: 'व्', P: 'च्', '{': 'क्ष्', '}': 'द्व',
    A: '।', S: 'ै', D: 'क्', F: 'थ्', G: 'ळ', H: 'भ्', J: 'श्र', K: 'ज्ञ', L: 'स्', ':': 'रू', '"': 'ष्',
    Z: 'र्', X: 'ग्', C: 'ब्', V: 'ट', B: 'ठ', N: 'छ', M: 'ड', '<': 'ढ', '>': 'झ', '?': 'घ्', '|': '(',
  };

  const MANGAL_MAP = {
    '`': '़', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '0': '०', '-': '-', '=': 'ृ',
    q: 'ौ', w: 'ै', e: 'ा', r: 'ी', t: 'ू', y: 'ब', u: 'ह', i: 'ग', o: 'द', p: 'ज', '[': 'ड', ']': '़',
    a: 'ो', s: 'े', d: '्', f: 'ि', g: 'ु', h: 'प', j: 'र', k: 'क', l: 'त', ';': 'च', "'": 'ट',
    z: 'ॆ', x: 'ं', c: 'म', v: 'न', b: 'व', n: 'ल', m: 'स', ',': ',', '.': '.', '/': 'य',
    '~': 'ॊ', '!': 'ऍ', '@': 'ॅ', '#': '्र', '$': 'र्', '%': 'ज्ञ', '^': 'त्र', '&': 'क्ष', '*': 'श्र', '(': '(', ')': ')', '_': 'ः', '+': 'ऋ',
    Q: 'औ', W: 'ऐ', E: 'आ', R: 'ई', T: 'ऊ', Y: 'भ', U: 'ङ', I: 'घ', O: 'ध', P: 'झ', '{': 'ढ', '}': 'ञ',
    A: 'ओ', S: 'ए', D: 'अ', F: 'इ', G: 'उ', H: 'फ', J: 'ऱ', K: 'ख', L: 'थ', ':': 'छ', '"': 'ठ',
    Z: 'ऎ', X: 'ँ', C: 'ण', V: 'ऩ', B: 'ऴ', N: 'ळ', M: 'श', '<': 'ष', '>': '।', '?': 'य़',
  };

  const PUNJABI_MAP = {
    '`': '਼', '1': '੧', '2': '੨', '3': '੩', '4': '੪', '5': '੫', '6': '੬', '7': '੭', '8': '੮', '9': '੯', '0': '੦', '-': '-', '=': 'ੰ',
    q: 'ੌ', w: 'ੈ', e: 'ਾ', r: 'ੀ', t: 'ੂ', y: 'ਬ', u: 'ਹ', i: 'ਗ', o: 'ਦ', p: 'ਜ', '[': 'ਡ', ']': '਼',
    a: 'ੋ', s: 'ੇ', d: '੍', f: 'ਿ', g: 'ੁ', h: 'ਪ', j: 'ਰ', k: 'ਕ', l: 'ਤ', ';': 'ਚ', "'": 'ਟ',
    z: 'ੱ', x: 'ੰ', c: 'ਮ', v: 'ਨ', b: 'ਵ', n: 'ਲ', m: 'ਸ', ',': ',', '.': '.', '/': 'ਯ',
    '~': 'ੑ', '!': '!', '@': '@', '#': '੍ਰ', '$': '₹', '%': '%', '^': 'ੱ', '&': '☬', '*': '*', '(': '(', ')': ')', '_': 'ਃ', '+': 'ੱ',
    Q: 'ਔ', W: 'ਐ', E: 'ਆ', R: 'ਈ', T: 'ਊ', Y: 'ਭ', U: 'ਙ', I: 'ਘ', O: 'ਧ', P: 'ਝ', '{': 'ਢ', '}': 'ਞ',
    A: 'ਓ', S: 'ਏ', D: 'ਅ', F: 'ਇ', G: 'ਉ', H: 'ਫ', J: 'ੜ', K: 'ਖ', L: 'ਥ', ':': 'ਛ', '"': 'ਠ',
    Z: 'ੱ', X: 'ਂ', C: 'ਣ', V: 'ੳ', B: 'ੲ', N: 'ਲ਼', M: 'ਸ਼', '<': 'ਖ਼', '>': '।', '?': 'ਗ਼',
  };

  const DEVA_CONSONANT_RE = /[\u0915-\u0939\u0958-\u095F]/;
  const DEVA_MATRA_RE = /[\u093E-\u094C\u0945\u0949\u0901-\u0903\u0943\u0944\u093C]/;

  const KEYBOARD_ROWS = [
    [
      { code: '`', shift: '~', finger: 'L-Pinky' },
      { code: '1', shift: '!', finger: 'L-Pinky' },
      { code: '2', shift: '@', finger: 'L-Ring' },
      { code: '3', shift: '#', finger: 'L-Middle' },
      { code: '4', shift: '$', finger: 'L-Index' },
      { code: '5', shift: '%', finger: 'L-Index' },
      { code: '6', shift: '^', finger: 'R-Index' },
      { code: '7', shift: '&', finger: 'R-Index' },
      { code: '8', shift: '*', finger: 'R-Middle' },
      { code: '9', shift: '(', finger: 'R-Ring' },
      { code: '0', shift: ')', finger: 'R-Pinky' },
      { code: '-', shift: '_', finger: 'R-Pinky' },
      { code: '=', shift: '+', finger: 'R-Pinky' },
    ],
    [
      { code: 'q', shift: 'Q', finger: 'L-Pinky' },
      { code: 'w', shift: 'W', finger: 'L-Ring' },
      { code: 'e', shift: 'E', finger: 'L-Middle' },
      { code: 'r', shift: 'R', finger: 'L-Index' },
      { code: 't', shift: 'T', finger: 'L-Index' },
      { code: 'y', shift: 'Y', finger: 'R-Index' },
      { code: 'u', shift: 'U', finger: 'R-Index' },
      { code: 'i', shift: 'I', finger: 'R-Middle' },
      { code: 'o', shift: 'O', finger: 'R-Ring' },
      { code: 'p', shift: 'P', finger: 'R-Pinky' },
      { code: '[', shift: '{', finger: 'R-Pinky' },
      { code: ']', shift: '}', finger: 'R-Pinky' },
    ],
    [
      { code: 'a', shift: 'A', finger: 'L-Pinky', home: true },
      { code: 's', shift: 'S', finger: 'L-Ring', home: true },
      { code: 'd', shift: 'D', finger: 'L-Middle', home: true },
      { code: 'f', shift: 'F', finger: 'L-Index', home: true },
      { code: 'g', shift: 'G', finger: 'L-Index' },
      { code: 'h', shift: 'H', finger: 'R-Index' },
      { code: 'j', shift: 'J', finger: 'R-Index', home: true },
      { code: 'k', shift: 'K', finger: 'R-Middle', home: true },
      { code: 'l', shift: 'L', finger: 'R-Ring', home: true },
      { code: ';', shift: ':', finger: 'R-Pinky', home: true },
      { code: "'", shift: '"', finger: 'R-Pinky' },
    ],
    [
      { code: 'z', shift: 'Z', finger: 'L-Pinky' },
      { code: 'x', shift: 'X', finger: 'L-Ring' },
      { code: 'c', shift: 'C', finger: 'L-Middle' },
      { code: 'v', shift: 'V', finger: 'L-Index' },
      { code: 'b', shift: 'B', finger: 'L-Index' },
      { code: 'n', shift: 'N', finger: 'R-Index' },
      { code: 'm', shift: 'M', finger: 'R-Index' },
      { code: ',', shift: '<', finger: 'R-Middle' },
      { code: '.', shift: '>', finger: 'R-Ring' },
      { code: '/', shift: '?', finger: 'R-Pinky' },
    ],
  ];

  const FINGER_LABELS = {
    'L-Pinky': 'Left Little Finger (Pinky)',
    'L-Ring': 'Left Ring Finger',
    'L-Middle': 'Left Middle Finger',
    'L-Index': 'Left Index Finger',
    'R-Index': 'Right Index Finger',
    'R-Middle': 'Right Middle Finger',
    'R-Ring': 'Right Ring Finger',
    'R-Pinky': 'Right Little Finger (Pinky)',
    Thumb: 'Either Thumb (Spacebar)',
  };

  const FINGER_ZONE_TINT = {
    'L-Pinky': 'border-indigo-300 bg-indigo-50/70',
    'L-Ring': 'border-amber-300 bg-amber-50/70',
    'L-Middle': 'border-purple-300 bg-purple-50/70',
    'L-Index': 'border-emerald-300 bg-emerald-50/70',
    'R-Index': 'border-emerald-300 bg-emerald-50/70',
    'R-Middle': 'border-purple-300 bg-purple-50/70',
    'R-Ring': 'border-amber-300 bg-amber-50/70',
    'R-Pinky': 'border-indigo-300 bg-indigo-50/70',
  };

  const TRACKS = {
    english: {
      id: 'english',
      title: 'English (QWERTY)',
      subtitle: 'Touch-typing from Home Row to 35+ WPM Exam Fluency',
      fontClass: 'font-mono',
      keyMap: null,
      testLayout: 'english',
      lessons: [
        {
          id: 'en-1',
          step: 1,
          title: 'Home Row Foundation (ASDF & JKL;)',
          focus: 'Keys: a s d f j k l ;',
          tip: 'Rest left fingers on A S D F and right fingers on J K L ;. Feel the small bumps on F and J without looking down.',
          drill: 'asdf jkl; asdf jkl; fjdk slaj dad sad lad ask all fall flask salad',
        },
        {
          id: 'en-2',
          step: 2,
          title: 'Home Row Center Reach (G & H)',
          focus: 'Keys: g h + Home Row words',
          tip: 'Stretch Left Index right to press G, and Right Index left to press H — always return immediately to F and J.',
          drill: 'fg hj fg hj glad half hall dash flash glass shall flag gash hash lad',
        },
        {
          id: 'en-3',
          step: 3,
          title: 'Top Row Mastery (QWERTYUIOP)',
          focus: 'Keys: q w e r t y u i o p',
          tip: 'Reach upward from your home row anchor keys cleanly. Keep your wrists relaxed and floating slightly above the desk.',
          drill: 'qwer tyui op qwer tyui op work type true quiet power write quote report',
        },
        {
          id: 'en-4',
          step: 4,
          title: 'Bottom Row Mastery (ZXCVBNM)',
          focus: 'Keys: z x c v b n m , .',
          tip: 'Curl each finger slightly downward from the home row to strike Z X C V B N M and punctuation marks.',
          drill: 'zxcv bnm, . zxcv bnm, calm exam name cabin zoom voice number common clerk',
        },
        {
          id: 'en-5',
          step: 5,
          title: 'Shift Keys & Capital Letters',
          focus: 'Opposite-hand Shift + Capitals',
          tip: 'Hold Right Shift with your right pinky for left-hand capitals, and Left Shift for right-hand capitals.',
          drill: 'India Delhi Haryana Punjab Clerk Steno Typing Exam Office Court Result Merit',
        },
        {
          id: 'en-6',
          step: 6,
          title: 'Numbers, Punctuation & Full Sentences',
          focus: 'Full Keyboard Fluency (35 WPM Goal)',
          tip: 'Keep a steady rhythm across words instead of rushing. Accuracy above 95% naturally builds exam speed.',
          drill: 'Daily typing practice for 15 minutes builds clean accuracy, steady speed, and full exam confidence in 2026.',
        },
      ],
    },
    'hindi-krutidev': {
      id: 'hindi-krutidev',
      title: 'Hindi (Kruti Dev 010)',
      subtitle: 'Remington Layout Step-by-Step for HSSC, SSC & Court Exams',
      fontClass: 'font-devanagari',
      keyMap: KRUTI_MAP,
      testLayout: 'hindi-krutidev',
      lessons: [
        {
          id: 'kd-1',
          step: 1,
          title: 'Home Row Basics (क ह र स य)',
          focus: 'Keys: d=क g=ह j=र l=स ;=य',
          tip: 'Place left fingers on a s d f and right fingers on j k l ;. In Kruti Dev 010, d=क, g=ह, j=र, l=स, and ;=य.',
          drill: 'कह रस कर सर हर कस यस कहर सहर करस हरस कसय',
        },
        {
          id: 'kd-2',
          step: 2,
          title: 'Home Row Matras (ा े ी ि ं)',
          focus: 'Keys: k=ा s=े h=ी f=ि (before letter) a=ं',
          tip: 'Remember Kruti Dev golden rule: press f (ि) BEFORE the consonant (e.g. f then d = कि). Press k for ा and h for ी.',
          drill: 'का सा हा रा की सी ही री के से हे रे कि सि रि कार सार हार हीरा सिर किस',
        },
        {
          id: 'kd-3',
          step: 3,
          title: 'Top Row Consonants & Matras (म त ज ल न प व च)',
          focus: 'Keys: e=म r=त t=ज y=ल u=न i=प o=व p=च q=ु w=ू',
          tip: 'Reach up from the home row: e=म, r=त, t=ज, y=ल, u=न, i=प, o=व, p=च. Use q for ु and w for ू.',
          drill: 'मत जल मन पवन चल कमल नमन तन जन वन चमन पुल सुन फूल मूल',
        },
        {
          id: 'kd-4',
          step: 4,
          title: 'Bottom Row Letters (ग ब अ इ द उ ए)',
          focus: 'Keys: x=ग c=ब v=अ b=इ n=द m=उ ,=ए',
          tip: 'Lower row adds core vowels and consonants: x=ग, c=ब, v=अ, b=इ, n=द, m=उ, and comma (,)=ए.',
          drill: 'गगन बल अब इन दिन उपवन एक नगर कदम बदला गमला बस दल',
        },
        {
          id: 'kd-5',
          step: 5,
          title: 'Shift Keys, Combos & Purn Viram (।)',
          focus: 'v+k=आ · k+s=ो · S=ै · H+k=भ · [+k=ख · A=।',
          tip: 'In Kruti Dev 010: type v+k for आ, k+s for ो, Shift+H then k for भ, [ then k for ख, and Shift+A for ।.',
          drill: 'आओ काम करो। खेल भारत लोक सेवा देश का नाम रोशन।',
        },
        {
          id: 'kd-6',
          step: 6,
          title: 'Complete Hindi Sentences (Kruti Dev Exam Flow)',
          focus: 'Full Kruti Dev 010 Fluency (30 WPM Goal)',
          tip: 'Maintain calm rhythm across words and matras. Built-in Kruti Dev mapping handles pre-base ि and combos automatically.',
          drill: 'रोज अभ्यास से हिंदी टाइपिंग में तेज गति और सही परिणाम मिलता है।',
        },
      ],
    },
    'hindi-mangal': {
      id: 'hindi-mangal',
      title: 'Hindi (Mangal Inscript)',
      subtitle: 'Standard Unicode Inscript Layout — Left Hand Vowels, Right Hand Consonants',
      fontClass: 'font-devanagari',
      keyMap: MANGAL_MAP,
      testLayout: 'hindi-mangal',
      lessons: [
        {
          id: 'mg-1',
          step: 1,
          title: 'Right-Hand Home Row Consonants (प र क त च ट)',
          focus: 'Keys: h=प j=र k=क l=त ;=च \'=ट',
          tip: 'Mangal Inscript is logical: ALL consonants are on the right hand and ALL matras/vowels are on the left hand!',
          drill: 'कर पर तर चर कट पट रत पक तक चक टक कपत रपट',
        },
        {
          id: 'mg-2',
          step: 2,
          title: 'Left-Hand Home & Top Matras (ो े ि ु ा ी)',
          focus: 'Keys: a=ो s=े f=ि g=ु e=ा r=ी d=्',
          tip: 'Unlike Kruti Dev, in Mangal Inscript you ALWAYS type the consonant FIRST and the matra AFTER it (e.g. k then f = कि).',
          drill: 'का की कु के को कि पार तार कार कीर कोट चोर पीट टूट',
        },
        {
          id: 'mg-3',
          step: 3,
          title: 'Top Row Consonants & Matras (ब ह ग द ज ड)',
          focus: 'Keys: y=ब u=ह i=ग o=द p=ज [=ड q=ौ w=ै t=ू',
          tip: 'Right hand top row gives you ब ह ग द ज ड. Left hand top row gives ौ ै ा ी ू.',
          drill: 'बल हल गल दल जल गगन बहुत दबाब जगत बदला दूर गैर',
        },
        {
          id: 'mg-4',
          step: 4,
          title: 'Bottom Row Consonants & Anusvara (म न व ल स य ं)',
          focus: 'Keys: c=म v=न b=व n=ल m=स /=य x=ं',
          tip: 'Bottom row completes everyday Hindi vocabulary: c=म, v=न, b=व, n=ल, m=स, /=य, and x=ं (बिंदी).',
          drill: 'मन वन तन सम यम कमल नमन समय वचन लगन संत रंग मंगल',
        },
        {
          id: 'mg-5',
          step: 5,
          title: 'Shift Keys: Vowels & Aspirated Letters (अ आ ख थ भ फ)',
          focus: 'Shift + Left = Full Vowels · Shift + Right = Mahapran',
          tip: 'Hold Shift on any matra key to get its full vowel (e=ा → E=आ), and Shift on a consonant for its aspirated pair (k=क → K=ख).',
          drill: 'अब आम इन उन एक और फल खत थल भगत घर धन छत।',
        },
        {
          id: 'mg-6',
          step: 6,
          title: 'Complete Hindi Sentences (Mangal Exam Flow)',
          focus: 'Full Mangal Inscript Fluency (30 WPM Goal)',
          tip: 'Type consonant then matra cleanly, and use d (् halant) between consonants for half-letters.',
          drill: 'सफलता के लिए नियमित अभ्यास आवश्यक है। सही उंगलियों से गति बढ़ती है।',
        },
      ],
    },
    punjabi: {
      id: 'punjabi',
      title: 'Punjabi (Raavi Inscript)',
      subtitle: 'Gurmukhi Raavi Layout Step-by-Step for Punjab Govt, PSSSB & High Court Exams',
      fontClass: 'font-gurmukhi',
      keyMap: PUNJABI_MAP,
      testLayout: 'punjabi',
      lessons: [
        {
          id: 'pa-1',
          step: 1,
          title: 'Home Row Consonants (ਪ ਰ ਕ ਤ ਚ ਟ)',
          focus: 'Keys: h=ਪ j=ਰ k=ਕ l=ਤ ;=ਚ \'=ਟ',
          tip: 'Punjabi Raavi (Inscript) places consonants on the right hand (h=ਪ, j=ਰ, k=ਕ, l=ਤ, ;=ਚ, \'=ਟ) and matras on the left hand.',
          drill: 'ਕਰ ਪਰ ਤਰ ਚਰ ਕਟ ਪਟ ਰਤ ਪਕ ਤਕ ਚਕ ਟਕ ਕਪਤ ਰਪਟ',
        },
        {
          id: 'pa-2',
          step: 2,
          title: 'Home & Top Matras (ੋ ੇ ਿ ੁ ਾ ੀ)',
          focus: 'Keys: a=ੋ s=ੇ f=ਿ g=ੁ e=ਾ r=ੀ',
          tip: 'In Raavi Unicode, always type the Gurmukhi letter FIRST and then its matra (e.g. k then f = ਕਿ, k then e = ਕਾ).',
          drill: 'ਕਾ ਕੀ ਕੁ ਕੇ ਕੋ ਕਿ ਪਾਰ ਤਾਰ ਕਾਰ ਕੀਰ ਕੋਟ ਚੋਰ ਪੀਟ',
        },
        {
          id: 'pa-3',
          step: 3,
          title: 'Top Row Consonants & Matras (ਬ ਹ ਗ ਦ ਜ ਡ)',
          focus: 'Keys: y=ਬ u=ਹ i=ਗ o=ਦ p=ਜ [=ਡ q=ੌ w=ੈ t=ੂ',
          tip: 'Practice reaching cleanly to the top row for ਬ ਹ ਗ ਦ ਜ ਡ and vowel signs ੌ ੈ ੂ.',
          drill: 'ਬਲ ਹਲ ਗਲ ਦਲ ਜਲ ਬਾਰ ਹਾਰ ਜਗਤ ਗਗਨ ਬਹੁਤ ਦੂਰ ਗੈਰ',
        },
        {
          id: 'pa-4',
          step: 4,
          title: 'Bottom Row, Tippi (ੰ) & Addak (ੱ)',
          focus: 'Keys: c=ਮ v=ਨ b=ਵ n=ਲ m=ਸ /=ਯ x=ੰ z=ੱ',
          tip: 'Master bottom row consonants plus x=ੰ (Tippi) and z=ੱ (Addak) — essential for accurate Punjabi spelling.',
          drill: 'ਮਨ ਵਨ ਤਨ ਸਚ ਕਮਲ ਨਮਨ ਸਮਾਂ ਵਚਨ ਸੱਤ ਮੰਨ ਰੰਗ ਪੰਜ',
        },
        {
          id: 'pa-5',
          step: 5,
          title: 'Shift Keys: Independent Vowels, Bindi (ਂ) & Aspirated Letters',
          focus: 'D=ਅ E=ਆ F=ਇ G=ਉ K=ਖ L=ਥ Y=ਭ H=ਫ X=ਂ >=।',
          tip: 'Hold Shift to type independent vowels (ਅ ਆ ਇ ਉ), aspirated consonants (ਖ ਥ ਭ ਫ ਘ ਧ), Bindi (X=ਂ), and Dandi (> = ।).',
          drill: 'ਅਬ ਆਮ ਇਕ ਉਮਰ ਫਲ ਖਤ ਥਲ ਭਗਤ ਘਰ ਧਨ ਛਤ।',
        },
        {
          id: 'pa-6',
          step: 6,
          title: 'Complete Punjabi Sentences (Raavi Exam Flow)',
          focus: 'Full Punjabi Raavi Fluency (30 WPM Goal)',
          tip: 'Keep eyes on the Gurmukhi prompt and let your fingers return to the home row after every word.',
          drill: 'ਪੰਜਾਬੀ ਟਾਈਪਿੰਗ ਸਿੱਖਣ ਲਈ ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਜ਼ਰੂਰੀ ਹੈ। ਸਹੀ ਉਂਗਲਾਂ ਨਾਲ ਗਤੀ ਵਧਦੀ ਹੈ।',
        },
      ],
    },
  };

  // Multi-key guidance for Kruti Dev 010 composite characters so learners always know the exact keystroke sequence
  const KRUTI_COMBO_HINTS = {
    'आ': { keys: ['v', 'k'], label: 'v then k (अ + ा = आ)' },
    'ओ': { keys: ['v', 'k', 's'], label: 'v + k + s (आ + े = ओ)' },
    'औ': { keys: ['v', 'k', 'S'], label: 'v + k + Shift+S (आ + ै = औ)' },
    'ऐ': { keys: [',', 's'], label: ', then s (ए + े = ऐ)' },
    'ई': { keys: ['b', 'Z'], label: 'b then Shift+Z (इ + र् = ई)' },
    'ो': { keys: ['k', 's'], label: 'k then s (ा + े = ो)' },
    'ौ': { keys: ['k', 'S'], label: 'k then Shift+S (ा + ै = ौ)' },
    'ख': { keys: ['[', 'k'], label: '[ then k (ख् + ा = ख)' },
    'भ': { keys: ['H', 'k'], label: 'Shift+H then k (भ् + ा = भ)' },
    'थ': { keys: ['F', 'k'], label: 'Shift+F then k (थ् + ा = थ)' },
    'श': { keys: ["'", 'k'], label: "' then k (श् + ा = श)" },
    'ष': { keys: ['"', 'k'], label: 'Shift+" then k (ष् + ा = ष)' },
    'ध': { keys: ['/', 'k'], label: '/ then k (ध् + ा = ध)' },
    'घ': { keys: ['?', 'k'], label: 'Shift+? then k (घ् + ा = घ)' },
    'ण': { keys: ['.', 'k'], label: '. then k (ण् + ा = ण)' },
  };

  function buildReverseMap(keyMap) {
    const rev = {};
    if (!keyMap) return rev;
    Object.keys(keyMap).forEach((k) => {
      const val = keyMap[k];
      if (val && !rev[val]) {
        rev[val] = k;
      }
    });
    return rev;
  }

  const REVERSE_MAPS = {
    'hindi-krutidev': buildReverseMap(KRUTI_MAP),
    'hindi-mangal': buildReverseMap(MANGAL_MAP),
    punjabi: buildReverseMap(PUNJABI_MAP),
  };

  function findPhysicalKeyInfo(rawChar) {
    if (rawChar === ' ') {
      return { base: ' ', needsShift: false, shiftSide: null, finger: 'Thumb', displayKey: 'Spacebar' };
    }
    for (let r = 0; r < KEYBOARD_ROWS.length; r++) {
      const row = KEYBOARD_ROWS[r];
      for (let c = 0; c < row.length; c++) {
        const k = row[c];
        if (k.code === rawChar) {
          return { base: k.code, needsShift: false, shiftSide: null, finger: k.finger, displayKey: k.code.toUpperCase() };
        }
        if (k.shift === rawChar) {
          const isLeftHand = k.finger.startsWith('L-');
          return {
            base: k.code,
            needsShift: true,
            shiftSide: isLeftHand ? 'R-Shift' : 'L-Shift',
            finger: k.finger,
            displayKey: 'Shift + ' + k.code.toUpperCase(),
          };
        }
      }
    }
    return { base: null, needsShift: false, shiftSide: null, finger: null, displayKey: rawChar };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function initTypingTutor() {
    const learnSection = document.getElementById('learn-typing-section');
    const drillDisplay = document.getElementById('learn-drill-display');
    const learnInput = document.getElementById('learn-typing-input');
    const keyboardContainer = document.getElementById('learn-virtual-keyboard');
    if (!learnSection || !drillDisplay || !learnInput || !keyboardContainer) return;

    const lessonListEl = document.getElementById('learn-lesson-list');
    const lessonBadgeEl = document.getElementById('learn-lesson-badge');
    const lessonTitleEl = document.getElementById('learn-lesson-title');
    const lessonFocusEl = document.getElementById('learn-lesson-focus');
    const lessonTipEl = document.getElementById('learn-lesson-tip');
    const nextCharEl = document.getElementById('learn-next-char');
    const nextKeyEl = document.getElementById('learn-next-key');
    const nextFingerEl = document.getElementById('learn-next-finger');
    const progressPctEl = document.getElementById('learn-progress-pct');
    const progressBarEl = document.getElementById('learn-progress-bar');
    const statWpmEl = document.getElementById('learn-stat-wpm');
    const statAccEl = document.getElementById('learn-stat-acc');
    const statErrEl = document.getElementById('learn-stat-errors');
    const errorNoticeEl = document.getElementById('learn-error-notice');
    const completeBannerEl = document.getElementById('learn-complete-banner');
    const completeSummaryEl = document.getElementById('learn-complete-summary');
    const btnRestartStep = document.getElementById('btn-learn-restart');
    const btnPrevStep = document.getElementById('btn-learn-prev');
    const btnNextStep = document.getElementById('btn-learn-next');
    const btnBannerNext = document.getElementById('btn-learn-banner-next');
    const btnJumpTest = document.getElementById('btn-learn-jump-test');
    const btnToggleTutorMapper = document.getElementById('btn-tutor-mapper-toggle');
    const tutorMapperLabel = document.getElementById('tutor-mapper-label');

    let progress = loadProgress();
    let currentTrackId = 'english';
    let currentLessonIdx = 0;
    let startTimeMs = null;
    let totalKeystrokes = 0;
    let mistakeCount = 0;
    let lessonCompleted = false;
    let tutorMapperEnabled = true;
    let pendingKrutiI = false;

    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = (urlParams.get('lang') || '').toLowerCase();
    if (urlLang === 'kruti' || urlLang === 'krutidev' || urlLang === 'hindi-krutidev') {
      currentTrackId = 'hindi-krutidev';
    } else if (urlLang === 'hi' || urlLang === 'hindi' || urlLang === 'mangal' || urlLang === 'hindi-mangal') {
      currentTrackId = 'hindi-mangal';
    } else if (urlLang === 'pa' || urlLang === 'punjabi' || urlLang === 'raavi') {
      currentTrackId = 'punjabi';
    }

    function getTrack() {
      return TRACKS[currentTrackId] || TRACKS.english;
    }

    function getLesson() {
      const track = getTrack();
      return track.lessons[currentLessonIdx] || track.lessons[0];
    }

    function getCompletedCount(trackId) {
      const track = TRACKS[trackId];
      if (!track) return 0;
      return track.lessons.filter((l) => Boolean(progress[l.id])).length;
    }

    function resolveTargetHint(drillText, typedLen) {
      if (typedLen >= drillText.length) {
        return {
          charDisplay: '✓',
          keyLabel: 'Step Completed!',
          fingerLabel: 'Click Next Step to continue',
          highlightBase: null,
          shiftSide: null,
        };
      }

      const track = getTrack();
      const targetChar = drillText.charAt(typedLen);
      const nextChar = drillText.charAt(typedLen + 1);

      if (targetChar === ' ') {
        return {
          charDisplay: 'Space',
          keyLabel: 'Spacebar',
          fingerLabel: FINGER_LABELS.Thumb,
          highlightBase: ' ',
          shiftSide: null,
        };
      }

      if (track.id === 'english') {
        const info = findPhysicalKeyInfo(targetChar);
        return {
          charDisplay: targetChar,
          keyLabel: info.displayKey,
          fingerLabel: FINGER_LABELS[info.finger] || 'Standard Finger',
          highlightBase: info.base,
          shiftSide: info.shiftSide,
        };
      }

      if (track.id === 'hindi-krutidev') {
        // Special Kruti Dev rule: if next char is short-i 'ि', user presses 'f' BEFORE consonant!
        if (nextChar === 'ि' && DEVA_CONSONANT_RE.test(targetChar) && !pendingKrutiI) {
          const fInfo = findPhysicalKeyInfo('f');
          return {
            charDisplay: targetChar + 'ि',
            keyLabel: 'Press F first (ि), then ' + (REVERSE_MAPS['hindi-krutidev'][targetChar] || targetChar),
            fingerLabel: FINGER_LABELS[fInfo.finger],
            highlightBase: 'f',
            shiftSide: null,
          };
        }

        if (KRUTI_COMBO_HINTS[targetChar]) {
          const combo = KRUTI_COMBO_HINTS[targetChar];
          const firstKey = combo.keys[0];
          const info = findPhysicalKeyInfo(firstKey);
          return {
            charDisplay: targetChar,
            keyLabel: combo.label,
            fingerLabel: FINGER_LABELS[info.finger] || 'Standard Finger',
            highlightBase: info.base,
            shiftSide: info.shiftSide,
          };
        }
      }

      const revMap = REVERSE_MAPS[track.id] || {};
      const mappedKey = revMap[targetChar];
      if (mappedKey) {
        const info = findPhysicalKeyInfo(mappedKey);
        return {
          charDisplay: targetChar,
          keyLabel: info.displayKey + '  →  ' + targetChar,
          fingerLabel: FINGER_LABELS[info.finger] || 'Standard Finger',
          highlightBase: info.base,
          shiftSide: info.shiftSide,
        };
      }

      return {
        charDisplay: targetChar,
        keyLabel: targetChar,
        fingerLabel: 'Type character shown',
        highlightBase: null,
        shiftSide: null,
      };
    }

    function renderTrackCards() {
      const trackBtns = document.querySelectorAll('.tutor-track-btn');
      const themes = {
        english: {
          active: 'border-indigo-400 bg-gradient-to-r from-indigo-700 via-blue-700 to-sky-700 text-white shadow-md',
          inactive: 'border-indigo-300 bg-indigo-50 text-indigo-950 hover:bg-indigo-100',
        },
        'hindi-krutidev': {
          active: 'border-amber-400 bg-gradient-to-r from-orange-700 via-amber-700 to-amber-600 text-white shadow-md',
          inactive: 'border-amber-300 bg-amber-50 text-orange-950 hover:bg-amber-100',
        },
        'hindi-mangal': {
          active: 'border-purple-400 bg-gradient-to-r from-purple-700 via-fuchsia-700 to-pink-700 text-white shadow-md',
          inactive: 'border-purple-300 bg-purple-50 text-purple-950 hover:bg-purple-100',
        },
        punjabi: {
          active: 'border-emerald-400 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 text-white shadow-md',
          inactive: 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
        },
      };

      trackBtns.forEach((btn) => {
        const id = btn.dataset.tutorTrack || 'english';
        const active = id === currentTrackId;
        const th = themes[id] || themes.english;
        btn.setAttribute('aria-pressed', String(active));
        btn.className = 'tutor-track-btn text-left rounded-md border-2 p-3.5 transition-all flex flex-col justify-between gap-1.5 ' + (active ? th.active : th.inactive);
        const countEl = btn.querySelector('.tutor-track-progress');
        if (countEl) {
          const done = getCompletedCount(id);
          countEl.textContent = done + ' / 6 Steps Done';
          countEl.className = 'tutor-track-progress font-mono text-[12px] tabular-nums ' + (active ? 'text-white/90 font-bold' : 'opacity-80');
        }
      });

      if (btnToggleTutorMapper && tutorMapperLabel) {
        const isIndic = currentTrackId !== 'english';
        btnToggleTutorMapper.classList.toggle('hidden', !isIndic);
        if (isIndic) {
          btnToggleTutorMapper.setAttribute('aria-pressed', String(tutorMapperEnabled));
          tutorMapperLabel.textContent = tutorMapperEnabled
            ? 'Built-in Keyboard Mapping: ON'
            : 'Using OS System IME';
        }
      }
    }

    function renderLessonList() {
      if (!lessonListEl) return;
      const track = getTrack();
      lessonListEl.innerHTML = '';

      track.lessons.forEach((lesson, idx) => {
        const isCurrent = idx === currentLessonIdx;
        const isDone = Boolean(progress[lesson.id]);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isCurrent
          ? 'w-full text-left rounded-md border-2 border-light-primary bg-light-surface-container-low px-3.5 py-2.5 flex items-start justify-between gap-2 transition-colors'
          : 'w-full text-left rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary px-3.5 py-2.5 flex items-start justify-between gap-2 transition-colors';

        const left = document.createElement('div');
        left.className = 'flex flex-col gap-0.5 min-w-0';

        const topMeta = document.createElement('span');
        topMeta.className = 'font-mono text-[11px] tabular-nums ' + (isCurrent ? 'text-light-primary font-bold' : 'text-light-on-surface-variant');
        topMeta.textContent = 'Step 0' + lesson.step + (isDone ? ' · Completed' : isCurrent ? ' · Active' : '');

        const title = document.createElement('span');
        title.className = 'font-label text-label-sm leading-snug ' + (isCurrent ? 'text-light-primary font-bold' : 'text-light-on-surface');
        title.textContent = lesson.title;

        left.appendChild(topMeta);
        left.appendChild(title);

        const icon = document.createElement('span');
        icon.className = 'material-symbols-outlined text-title-md shrink-0 mt-0.5 ' + (isDone ? 'text-emerald-700' : isCurrent ? 'text-light-primary' : 'text-light-outline');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = isDone ? 'check_circle' : isCurrent ? 'play_circle' : 'radio_button_unchecked';

        btn.appendChild(left);
        btn.appendChild(icon);
        btn.addEventListener('click', () => {
          currentLessonIdx = idx;
          resetStep();
        });
        lessonListEl.appendChild(btn);
      });
    }

    function renderKeyboard(highlightBase, shiftSide) {
      const track = getTrack();
      const map = track.keyMap;
      keyboardContainer.innerHTML = '';

      KEYBOARD_ROWS.forEach((row, rowIdx) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'flex items-center justify-center gap-1 sm:gap-1.5 w-full';

        if (rowIdx === 3) {
          const leftShift = document.createElement('div');
          const lActive = shiftSide === 'L-Shift';
          leftShift.className = 'px-2.5 sm:px-3.5 h-11 sm:h-12 rounded-sm border flex items-center justify-center font-label text-[11px] sm:text-[12px] shrink-0 transition-colors ' +
            (lActive
              ? 'bg-orange-600 text-white border-orange-800 font-bold shadow-md'
              : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant');
          leftShift.textContent = 'L-Shift';
          rowDiv.appendChild(leftShift);
        }

        row.forEach((k) => {
          const isTarget = highlightBase && k.code === highlightBase;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.keyCode = k.code;
          btn.dataset.keyShift = k.shift;
          const zoneClass = FINGER_ZONE_TINT[k.finger] || 'border-light-outline-variant bg-white';
          btn.className = 'relative flex-1 min-w-[26px] max-w-[60px] h-11 sm:h-12 rounded-sm border flex flex-col items-center justify-center select-none transition-transform duration-100 ' +
            (isTarget
              ? 'bg-amber-400 border-2 border-light-primary text-slate-950 font-bold shadow-md -translate-y-0.5 ring-2 ring-amber-500/50'
              : zoneClass + ' text-light-on-surface hover:border-light-primary');

          const qwertyLbl = document.createElement('span');
          qwertyLbl.className = 'absolute top-0.5 left-1 font-mono text-[9px] sm:text-[10px] leading-none opacity-70';
          qwertyLbl.textContent = k.code.toUpperCase();

          const primaryLbl = document.createElement('span');
          if (map) {
            const normalChar = map[k.code] || '';
            const shiftChar = map[k.shift] || '';
            primaryLbl.className = (track.fontClass || '') + ' text-[14px] sm:text-[16px] leading-none font-bold mt-2';
            primaryLbl.textContent = shiftSide && isTarget ? (shiftChar || normalChar) : (normalChar || k.code.toUpperCase());

            if (shiftChar && shiftChar !== normalChar) {
              const shiftLbl = document.createElement('span');
              shiftLbl.className = (track.fontClass || '') + ' absolute top-0.5 right-1 text-[9px] sm:text-[10px] leading-none opacity-75';
              shiftLbl.textContent = shiftChar;
              btn.appendChild(shiftLbl);
            }
          } else {
            primaryLbl.className = 'font-mono text-[13px] sm:text-[15px] leading-none font-bold';
            primaryLbl.textContent = shiftSide && isTarget ? k.shift : k.code.toUpperCase();
          }

          if (k.home) {
            const bump = document.createElement('span');
            bump.className = 'absolute bottom-0.5 w-3 h-0.5 rounded-full bg-light-primary/60';
            bump.setAttribute('aria-hidden', 'true');
            btn.appendChild(bump);
          }

          if (map) btn.appendChild(qwertyLbl);
          btn.appendChild(primaryLbl);

          btn.addEventListener('click', () => {
            const sendKey = shiftSide && isTarget ? k.shift : k.code;
            insertKeyFromTutor(sendKey);
            learnInput.focus();
          });

          rowDiv.appendChild(btn);
        });

        if (rowIdx === 3) {
          const rightShift = document.createElement('div');
          const rActive = shiftSide === 'R-Shift';
          rightShift.className = 'px-2.5 sm:px-3.5 h-11 sm:h-12 rounded-sm border flex items-center justify-center font-label text-[11px] sm:text-[12px] shrink-0 transition-colors ' +
            (rActive
              ? 'bg-orange-600 text-white border-orange-800 font-bold shadow-md'
              : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant');
          rightShift.textContent = 'R-Shift';
          rowDiv.appendChild(rightShift);
        }

        keyboardContainer.appendChild(rowDiv);
      });

      // Spacebar Row
      const spaceRow = document.createElement('div');
      spaceRow.className = 'flex items-center justify-center pt-1';
      const spaceBtn = document.createElement('button');
      spaceBtn.type = 'button';
      const spaceActive = highlightBase === ' ';
      spaceBtn.className = 'w-56 sm:w-80 h-10 rounded-sm border font-label text-label-sm transition-colors ' +
        (spaceActive
          ? 'bg-amber-400 border-2 border-light-primary text-slate-950 font-bold shadow-md ring-2 ring-amber-500/50'
          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:border-light-primary');
      spaceBtn.textContent = 'Spacebar (Thumb)';
      spaceBtn.addEventListener('click', () => {
        insertKeyFromTutor(' ');
        learnInput.focus();
      });
      spaceRow.appendChild(spaceBtn);
      keyboardContainer.appendChild(spaceRow);
    }

    function applyTutorValue(newVal) {
      learnInput.value = newVal;
      const pos = newVal.length;
      learnInput.selectionStart = pos;
      learnInput.selectionEnd = pos;
      evaluateTutorInput();
    }

    function handleTutorKrutiKey(key) {
      const start = learnInput.selectionStart;
      const end = learnInput.selectionEnd;
      const before = learnInput.value.slice(0, start);
      const after = learnInput.value.slice(end);

      if (key === 'f') {
        pendingKrutiI = true;
        applyTutorValue(before + 'ि' + after);
        return true;
      }

      if (key === 'Z') {
        pendingKrutiI = false;
        if (before.endsWith('इ')) {
          applyTutorValue(before.slice(0, -1) + 'ई' + after);
          return true;
        }
        let idx = before.length;
        while (idx > 0 && DEVA_MATRA_RE.test(before.charAt(idx - 1))) idx -= 1;
        if (idx > 0 && DEVA_CONSONANT_RE.test(before.charAt(idx - 1))) {
          idx -= 1;
          while (idx >= 2 && before.charAt(idx - 1) === '्' && DEVA_CONSONANT_RE.test(before.charAt(idx - 2))) idx -= 2;
          applyTutorValue(before.slice(0, idx) + 'र्' + before.slice(idx) + after);
          return true;
        }
        applyTutorValue(before + 'र्' + after);
        return true;
      }

      if (pendingKrutiI && before.endsWith('ि')) {
        const mapped = KRUTI_MAP[key];
        if (!mapped) {
          pendingKrutiI = false;
          return false;
        }
        const withoutI = before.slice(0, -1);
        if (key === 'k' && withoutI.endsWith('्')) {
          pendingKrutiI = false;
          applyTutorValue(withoutI.slice(0, -1) + 'ि' + after);
          return true;
        }
        if (mapped.endsWith('्')) {
          applyTutorValue(withoutI + mapped + 'ि' + after);
          return true;
        }
        if (DEVA_CONSONANT_RE.test(mapped.charAt(0))) {
          pendingKrutiI = false;
          applyTutorValue(withoutI + mapped + 'ि' + after);
          return true;
        }
        pendingKrutiI = false;
      } else if (pendingKrutiI) {
        pendingKrutiI = false;
      }

      if (key === 'k') {
        if (before.endsWith('्')) {
          applyTutorValue(before.slice(0, -1) + after);
          return true;
        }
        if (before.endsWith('अ')) {
          applyTutorValue(before.slice(0, -1) + 'आ' + after);
          return true;
        }
        applyTutorValue(before + 'ा' + after);
        return true;
      }

      if (key === 's') {
        if (before.endsWith('आ')) {
          applyTutorValue(before.slice(0, -1) + 'ओ' + after);
          return true;
        }
        if (before.endsWith('ए')) {
          applyTutorValue(before.slice(0, -1) + 'ऐ' + after);
          return true;
        }
        if (before.endsWith('ा')) {
          applyTutorValue(before.slice(0, -1) + 'ो' + after);
          return true;
        }
        applyTutorValue(before + 'े' + after);
        return true;
      }

      if (key === 'S') {
        if (before.endsWith('आ')) {
          applyTutorValue(before.slice(0, -1) + 'औ' + after);
          return true;
        }
        if (before.endsWith('ा')) {
          applyTutorValue(before.slice(0, -1) + 'ौ' + after);
          return true;
        }
        applyTutorValue(before + 'ै' + after);
        return true;
      }

      const mapped = KRUTI_MAP[key];
      if (!mapped) return false;
      applyTutorValue(before + mapped + after);
      return true;
    }

    function insertKeyFromTutor(key) {
      if (lessonCompleted) return;
      if (key === ' ') {
        pendingKrutiI = false;
        applyTutorValue(learnInput.value + ' ');
        return;
      }
      const track = getTrack();
      if (track.id === 'english' || !tutorMapperEnabled) {
        applyTutorValue(learnInput.value + key);
        return;
      }
      if (track.id === 'hindi-krutidev') {
        if (!handleTutorKrutiKey(key)) {
          applyTutorValue(learnInput.value + key);
        }
        return;
      }
      const map = track.keyMap;
      const mapped = map && map[key] ? map[key] : key;
      applyTutorValue(learnInput.value + mapped);
    }

    function evaluateTutorInput() {
      const track = getTrack();
      const lesson = getLesson();
      const target = lesson.drill;
      const typed = learnInput.value;

      if (typed.length > 0 && !startTimeMs) {
        startTimeMs = Date.now();
      } else if (typed.length === 0) {
        startTimeMs = null;
      }

      // Compute matching prefix and mismatches
      let errors = 0;
      let matchedPrefix = 0;
      let prefixBroken = false;

      drillDisplay.innerHTML = '';
      drillDisplay.className = 'rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 text-[22px] sm:text-[26px] leading-relaxed tracking-wide select-none break-words ' + (track.fontClass || 'font-mono');

      for (let i = 0; i < target.length; i++) {
        const ch = target.charAt(i);
        const span = document.createElement('span');
        span.textContent = ch;

        if (i < typed.length) {
          if (typed.charAt(i) === ch) {
            span.className = 'text-emerald-700 font-bold';
            if (!prefixBroken) matchedPrefix = i + 1;
          } else {
            // Allow transient Kruti Dev pre-base 'ि' without marking error while typing next consonant
            const isTransientKrutiI = track.id === 'hindi-krutidev' && pendingKrutiI && i === typed.length - 1 && typed.charAt(i) === 'ि' && target.charAt(i + 1) === 'ि';
            if (isTransientKrutiI) {
              span.className = 'bg-amber-200 text-slate-950 rounded-sm px-0.5';
            } else {
              errors += 1;
              prefixBroken = true;
              span.className = 'bg-rose-100 text-rose-800 underline decoration-2 rounded-sm';
            }
          }
        } else if (i === typed.length) {
          span.className = 'bg-light-primary text-light-on-primary rounded-sm px-1 font-bold';
        } else {
          span.className = 'text-light-on-surface-variant';
        }
        drillDisplay.appendChild(span);
      }

      mistakeCount = errors;
      const pct = Math.min(100, Math.round((matchedPrefix / target.length) * 100));
      if (progressPctEl) progressPctEl.textContent = pct + '%';
      if (progressBarEl) progressBarEl.style.width = pct + '%';

      const elapsedMin = startTimeMs ? Math.max((Date.now() - startTimeMs) / 60000, 1 / 20) : 0;
      const wpm = elapsedMin > 0 ? Math.round((matchedPrefix / 5) / elapsedMin) : 0;
      const denom = Math.max(typed.length, totalKeystrokes, 1);
      const accuracy = typed.length > 0 ? Math.max(0, Math.round(((Math.max(0, typed.length - errors)) / Math.max(typed.length, 1)) * 100)) : 100;

      if (statWpmEl) statWpmEl.textContent = wpm + ' WPM';
      if (statAccEl) statAccEl.textContent = accuracy + '%';
      if (statErrEl) statErrEl.textContent = String(errors);

      if (errorNoticeEl) {
        if (errors > 0) {
          errorNoticeEl.textContent = 'Check highlighted character(s) in red — press Backspace to fix and continue.';
          errorNoticeEl.classList.remove('hidden');
        } else {
          errorNoticeEl.classList.add('hidden');
        }
      }

      const hint = resolveTargetHint(target, typed.length);
      if (nextCharEl) {
        nextCharEl.textContent = hint.charDisplay;
        nextCharEl.className = 'font-bold text-headline-md text-light-primary leading-none ' + (track.fontClass || 'font-mono');
      }
      if (nextKeyEl) nextKeyEl.textContent = hint.keyLabel;
      if (nextFingerEl) nextFingerEl.textContent = hint.fingerLabel;
      renderKeyboard(hint.highlightBase, hint.shiftSide);

      // Step completed!
      if (matchedPrefix >= target.length && errors === 0 && !lessonCompleted) {
        lessonCompleted = true;
        progress[lesson.id] = { wpm, accuracy, completedAt: new Date().toISOString() };
        saveProgress(progress);
        renderTrackCards();
        renderLessonList();

        if (completeBannerEl && completeSummaryEl) {
          completeSummaryEl.textContent =
            'Completed Step ' + lesson.step + ' (' + lesson.title + ') at ' + wpm + ' WPM with ' + accuracy + '% accuracy.';
          completeBannerEl.classList.remove('hidden');
        }
        if (btnBannerNext) {
          const hasNext = currentLessonIdx < track.lessons.length - 1;
          btnBannerNext.classList.toggle('hidden', !hasNext);
        }
      }
    }

    function resetStep() {
      const track = getTrack();
      const lesson = getLesson();
      startTimeMs = null;
      totalKeystrokes = 0;
      mistakeCount = 0;
      lessonCompleted = false;
      pendingKrutiI = false;

      learnInput.value = '';
      learnInput.classList.remove('font-mono', 'font-devanagari', 'font-gurmukhi');
      learnInput.classList.add(track.fontClass || 'font-mono');
      learnInput.placeholder =
        track.id === 'english'
          ? 'Type the highlighted characters above...'
          : track.id === 'punjabi'
            ? 'ਉੱਪਰ ਦਿੱਤੇ ਪੰਜਾਬੀ ਅੱਖਰ ਟਾਈਪ ਕਰੋ...'
            : 'ऊपर दिए गए हिंदी अक्षर टाइप करें...';

      if (lessonBadgeEl) lessonBadgeEl.textContent = track.title + ' · Step ' + lesson.step + ' of ' + track.lessons.length;
      if (lessonTitleEl) lessonTitleEl.textContent = lesson.title;
      if (lessonFocusEl) lessonFocusEl.textContent = lesson.focus;
      if (lessonTipEl) lessonTipEl.textContent = lesson.tip;
      if (completeBannerEl) completeBannerEl.classList.add('hidden');
      if (btnPrevStep) btnPrevStep.disabled = currentLessonIdx <= 0;
      if (btnNextStep) btnNextStep.disabled = currentLessonIdx >= track.lessons.length - 1;

      renderTrackCards();
      renderLessonList();
      evaluateTutorInput();
    }

    learnInput.addEventListener('keydown', (e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        pendingKrutiI = false;
        return;
      }
      if (e.key.length !== 1) return;
      totalKeystrokes += 1;

      const track = getTrack();
      if (track.id === 'english' || !tutorMapperEnabled) return;

      const code = e.key.charCodeAt(0);
      if (code < 33 || code > 126) return;

      if (track.id === 'hindi-krutidev') {
        if (handleTutorKrutiKey(e.key)) {
          e.preventDefault();
        }
        return;
      }

      const mapped = track.keyMap && track.keyMap[e.key];
      if (mapped) {
        e.preventDefault();
        const start = learnInput.selectionStart;
        const end = learnInput.selectionEnd;
        const before = learnInput.value.slice(0, start);
        const after = learnInput.value.slice(end);
        applyTutorValue(before + mapped + after);
      }
    });

    learnInput.addEventListener('input', () => {
      evaluateTutorInput();
    });

    document.querySelectorAll('.tutor-track-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.tutorTrack || 'english';
        if (TRACKS[nextId]) {
          currentTrackId = nextId;
          currentLessonIdx = 0;
          resetStep();
          learnInput.focus();
        }
      });
    });

    if (btnToggleTutorMapper) {
      btnToggleTutorMapper.addEventListener('click', () => {
        tutorMapperEnabled = !tutorMapperEnabled;
        pendingKrutiI = false;
        renderTrackCards();
        learnInput.focus();
      });
    }

    if (btnRestartStep) {
      btnRestartStep.addEventListener('click', () => {
        resetStep();
        learnInput.focus();
      });
    }

    if (btnPrevStep) {
      btnPrevStep.addEventListener('click', () => {
        if (currentLessonIdx > 0) {
          currentLessonIdx -= 1;
          resetStep();
          learnInput.focus();
        }
      });
    }

    if (btnNextStep) {
      btnNextStep.addEventListener('click', () => {
        const track = getTrack();
        if (currentLessonIdx < track.lessons.length - 1) {
          currentLessonIdx += 1;
          resetStep();
          learnInput.focus();
        }
      });
    }

    if (btnBannerNext) {
      btnBannerNext.addEventListener('click', () => {
        const track = getTrack();
        if (currentLessonIdx < track.lessons.length - 1) {
          currentLessonIdx += 1;
          resetStep();
          learnInput.focus();
        }
      });
    }

    if (btnJumpTest) {
      btnJumpTest.addEventListener('click', () => {
        const track = getTrack();
        if (typeof window.RMVidyaSetTypingMode === 'function') {
          window.RMVidyaSetTypingMode('test');
        }
        if (typeof window.RMVidyaSetTypingLayout === 'function') {
          window.RMVidyaSetTypingLayout(track.testLayout);
        }
      });
    }

    resetStep();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTypingTutor);
  } else {
    initTypingTutor();
  }
})();
