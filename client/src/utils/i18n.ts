export type Language = 'en' | 'mr' | 'hi';

export interface Strings {
  subtitle: string;
  online: string;
  offline: string;
  stationLabel: string;
  destinationLabel: string;
  languageLabel: string;
  languageEnglish: string;
  languageMarathi: string;
  languageHindi: string;
  purpleLine: string;
  aquaLine: string;
  legendLabel: string;
  catGate: string;
  catStation: string;
  catTicket: string;
  catLift: string;
  catStairs: string;
  liftFirst: string;
  liftFirstHint: string;
  inFront: string;
  inFrontHint: string;
  showWay: string;
  finding: string;
  snapSignboard: string;
  speak: string;
  listening: string;
  readAloud: string;
  floorMap: string;
  chooseFloor: string;
  stepCounter: string;
  youAreHere: string;
  youAreHerePrefix: string;
  nextStep: string;
  routeTo: string;
  aiRoute: string;
  savedRoute: string;
  offlineRoute: string;
  snapTitle: string;
  snapHint: string;
  choosePhoto: string;
  findingRoute: string;
  close: string;
  cameraError: string;
  compressError: string;
  voiceUnsupported: string;
}

const en: Strings = {
  subtitle: 'Pune Metro Indoor Wayfinding',
  online: 'Online',
  offline: 'Offline',
  stationLabel: 'Station you are at',
  destinationLabel: 'Where to go',
  languageLabel: 'Language',
  languageEnglish: 'English',
  languageMarathi: 'मराठी',
  languageHindi: 'हिन्दी',
  purpleLine: 'Purple',
  aquaLine: 'Aqua',
  legendLabel: 'Map legend',
  catGate: 'Entry / Exit gates',
  catStation: 'Stations — out of the train',
  catTicket: 'Ticket counter & fare gates',
  catLift: 'Lifts / elevators',
  catStairs: 'Stairs & escalators',
  liftFirst: 'Lift-First Mode',
  liftFirstHint: 'Use lifts instead of stairs or escalators.',
  inFront: "What's in front of you?",
  inFrontHint: 'Tap to drop your pin — works with zero signal.',
  showWay: 'Show Way!',
  finding: 'Finding…',
  snapSignboard: 'Snap Signboard',
  speak: 'Speak',
  listening: 'Listening…',
  readAloud: 'Read step aloud',
  floorMap: 'Floor map',
  chooseFloor: 'Choose floor',
  stepCounter: 'Step {n} of {total}',
  youAreHere: 'You are here',
  youAreHerePrefix: 'You are here: {place}',
  nextStep: 'Next Step',
  routeTo: 'Route to {place}',
  aiRoute: 'AI route',
  savedRoute: 'Saved route',
  offlineRoute: 'Offline route',
  snapTitle: 'Snap a signboard',
  snapHint: 'Take a photo of a station sign, lift panel or QR ticket. We shrink it before sending.',
  choosePhoto: 'Choose or take photo',
  findingRoute: 'Finding your route…',
  close: 'Close',
  cameraError: 'Could not read that photo. Try another one.',
  compressError: 'Could not shrink that photo. Try another one.',
  voiceUnsupported: 'Voice input is not supported in this browser',
};

const mr: Strings = {
  subtitle: 'पुणे मेट्रो इनडोर मार्गदर्शन',
  online: 'ऑनलाइन',
  offline: 'ऑफलाइन',
  stationLabel: 'तुम्ही कुठल्या स्टेशनला आहात',
  destinationLabel: 'कुठे जायचे आहे',
  languageLabel: 'भाषा',
  languageEnglish: 'English',
  languageMarathi: 'मराठी',
  languageHindi: 'हिन्दी',
  purpleLine: 'पर्पल',
  aquaLine: 'अक्वा',
  legendLabel: 'नकाशाची किली',
  catGate: 'प्रवेश / बाहेर पडण्याचे गेट',
  catStation: 'स्टेशन — ट्रेनमधून बाहेर',
  catTicket: 'तिकीट काउंटर व टर्नस्टाइल',
  catLift: 'लिफ्ट',
  catStairs: 'पायऱ्या व एस्कॅलेटर',
  liftFirst: 'लिफ्ट-फर्स्ट मोड',
  liftFirstHint: 'पायऱ्या किंवा एस्कॅलेटरऐवजी लिफ्ट वापरा.',
  inFront: 'तुम्हासमोर काय आहे?',
  inFrontHint: 'पिन ठेवण्यासाठी टॅप करा — सिग्नल नसतानाही काम करते.',
  showWay: 'मार्ग दाखवा!',
  finding: 'मार्ग शोधत आहोत…',
  snapSignboard: 'साइनबोर्डचा फोटो',
  speak: 'बोला',
  listening: 'ऐकत आहोत…',
  readAloud: 'पायरी वाचून दाखवा',
  floorMap: 'मजल्याचा नकाशा',
  chooseFloor: 'मजला निवडा',
  stepCounter: 'पायरी {n} / {total}',
  youAreHere: 'तुम्ही येथे आहात',
  youAreHerePrefix: 'तुम्ही येथे आहात: {place}',
  nextStep: 'पुढची पायरी',
  routeTo: '{place} कडे मार्ग',
  aiRoute: 'AI मार्ग',
  savedRoute: 'जतन केलेला मार्ग',
  offlineRoute: 'ऑफलाइन मार्ग',
  snapTitle: 'साइनबोर्डचा फोटो घ्या',
  snapHint: 'स्टेशनचे चिन्ह, लिफ्ट पॅनेल किंवा QR तिकीटाचा फोटो घ्या. पाठवण्यापूर्वी आकार लहान करतो.',
  choosePhoto: 'फोटो निवडा किंवा घ्या',
  findingRoute: 'तुमचा मार्ग शोधत आहोत…',
  close: 'बंद करा',
  cameraError: 'हा फोटो वाचता आला नाही. दुसरा प्रयत्न करा.',
  compressError: 'हा फोटो लहान करता आला नाही. दुसरा प्रयत्न करा.',
  voiceUnsupported: 'या ब्राउझरमध्ये वॉइस इनपुट समर्थित नाही',
};

const hi: Strings = {
  subtitle: 'पुणे मेट्रो इनडोर मार्गदर्शन',
  online: 'ऑनलाइन',
  offline: 'ऑफ़लाइन',
  stationLabel: 'आप किस स्टेशन पर हैं',
  destinationLabel: 'कहाँ जाना है',
  languageLabel: 'भाषा',
  languageEnglish: 'English',
  languageMarathi: 'मराठी',
  languageHindi: 'हिन्दी',
  purpleLine: 'पर्पल',
  aquaLine: 'अक्वा',
  legendLabel: 'नक्शे की कुंजी',
  catGate: 'प्रवेश / निकासी गेट',
  catStation: 'स्टेशन — ट्रेन से बाहर',
  catTicket: 'टिकट काउंटर और टर्नस्टाइल',
  catLift: 'लिफ्ट',
  catStairs: 'सीढ़ियाँ और एस्केलेटर',
  liftFirst: 'लिफ्ट-फर्स्ट मोड',
  liftFirstHint: 'सीढ़ियों या एस्केलेटर के बजाय लिफ्ट का उपयोग करें।',
  inFront: 'आपके सामने क्या है?',
  inFrontHint: 'पिन लगाने के लिए टैप करें — बिना सिग्नल भी काम करता है।',
  showWay: 'मार्ग दिखाएँ!',
  finding: 'मार्ग खोज रहे हैं…',
  snapSignboard: 'साइनबोर्ड की फ़ोटो',
  speak: 'बोलें',
  listening: 'सुन रहे हैं…',
  readAloud: 'चरण पढ़कर सुनाएँ',
  floorMap: 'मंज़िल का नक्शा',
  chooseFloor: 'मंज़िल चुनें',
  stepCounter: 'चरण {n} / {total}',
  youAreHere: 'आप यहाँ हैं',
  youAreHerePrefix: 'आप यहाँ हैं: {place}',
  nextStep: 'अगला चरण',
  routeTo: '{place} की ओर मार्ग',
  aiRoute: 'AI मार्ग',
  savedRoute: 'सहेजा गया मार्ग',
  offlineRoute: 'ऑफ़लाइन मार्ग',
  snapTitle: 'साइनबोर्ड की फ़ोटो लें',
  snapHint: 'स्टेशन संकेत, लिफ्ट पैनल या QR टिकट की फ़ोटो लें। भेजने से पहले आकार छोटा कर देंगे।',
  choosePhoto: 'फ़ोटो चुनें या लें',
  findingRoute: 'आपका मार्ग खोज रहे हैं…',
  close: 'बंद करें',
  cameraError: 'यह फ़ोटो पढ़ी नहीं जा सकी। दूसरी आज़माएँ।',
  compressError: 'इस फ़ोटो का आकार छोटा नहीं किया जा सका। दूसरी आज़माएँ।',
  voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है',
};

const dictionaries: Record<Language, Strings> = { en, mr, hi };

export function strings(language: Language): Strings {
  return dictionaries[language] ?? en;
}
