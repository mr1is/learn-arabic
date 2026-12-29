import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleHelp,
  Download,
  Flame,
  Globe,
  Headphones,
  Lightbulb,
  Menu,
  Moon,
  Sun,
  Calculator,
  Palette,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { DailyLesson } from "@/components/DailyLesson";
import { ColorsAnimalsSection, DrawingSection, MathSection, ShareAppButton } from "@/components/KidsSections";
import { arabicAudioFiles, arabicAudioUrls } from "../lib/arabicAudio";
import { useTheme } from "../contexts/ThemeContext";

type VocabularyItem = {
  arabic: string;
  transliteration: string;
  meaning: string;
  example: string;
  category: string;
  color: string;
  image?: string;
};

type LetterItem = {
  letter: string;
  name: string;
  sound: string;
  example: string;
  exampleMeaning: string;
  color: string;
};

type QuizQuestion = {
  prompt: string;
  hint: string;
  options: string[];
  answer: string;
};

type MatchCard = {
  word: string;
  meaning: string;
  letter: string;
  image: string;
  choices: string[];
};

type LearningProgress = {
  bestQuizScore: number;
  quizAttempts: number;
  reviewedWords: number;
  lastSection: string;
};

const vocabulary: VocabularyItem[] = [
  { arabic: "مَرْحَبًا", transliteration: "Marhaban", meaning: "Hello", example: "مَرْحَبًا! كَيْفَ حَالُكَ؟", category: "Greetings", color: "coral"  },
  { arabic: "أَهْلًا وَسَهْلًا", transliteration: "Ahlan wa sahlan", meaning: "Welcome", example: "أَهْلًا وَسَهْلًا بِكَ فِي بَيْتِنَا.", category: "Greetings", color: "sage" },
  { arabic: "مَعَ السَّلَامَةِ", transliteration: "Ma'a as-salama", meaning: "Goodbye", example: "مَعَ السَّلَامَةِ، أَرَاكَ غَدًا.", category: "Greetings", color: "blue" },
  { arabic: "شُكْرًا", transliteration: "Shukran", meaning: "Thank you", example: "شُكْرًا جَزِيلًا عَلَى مُسَاعَدَتِكَ.", category: "Polite words", color: "gold"  },
  { arabic: "صَدِيق", transliteration: "Sadeeq", meaning: "Friend", example: "هَذَا صَدِيقِي أَحْمَد.", category: "People", color: "sage"  },
  { arabic: "مَاء", transliteration: "Maa’", meaning: "Water", example: "أُرِيدُ كَأْسَ مَاءٍ، مِنْ فَضْلِكَ.", category: "Everyday", color: "blue"  },
  { arabic: "بَيْت", transliteration: "Bayt", meaning: "House", example: "هَذَا بَيْتِي.", category: "Places", color: "coral"  },
  { arabic: "كِتَاب", transliteration: "Kitaab", meaning: "Book", example: "أَقْرَأُ كِتَابًا.", category: "School", color: "gold"  },
  { arabic: "شَمْس", transliteration: "Shams", meaning: "Sun", example: "الشَّمْسُ مُشْرِقَةٌ.", category: "Nature", color: "sage"  },
  { arabic: "قِطَّة", transliteration: "Qittah", meaning: "Cat", example: "هَذِهِ قِطَّةٌ صَغِيرَةٌ.", category: "Animals", color: "blue"  },
  { arabic: "نَعَم", transliteration: "Naʿam", meaning: "Yes", example: "نَعَم، أُحِبُّ اللُّغَةَ العَرَبِيَّةَ.", category: "Useful", color: "coral"  },
  { arabic: "لَا", transliteration: "Laa", meaning: "No", example: "لَا، شُكْرًا.", category: "Useful", color: "gold"  },
  { arabic: "صَبَاح", transliteration: "Sabaah", meaning: "Morning", example: "صَبَاحُ الخَيْرِ!", category: "Time", color: "sage"  },
  { arabic: "لَيْل", transliteration: "Layl", meaning: "Night", example: "لَيْلَةٌ سَعِيدَةٌ.", category: "Time", color: "blue"  },
  { arabic: "مَدْرَسَة", transliteration: "Madrasa", meaning: "School", example: "أَذْهَبُ إِلَى الْمَدْرَسَةِ.", category: "Places", color: "coral"  },
  { arabic: "قَلَم", transliteration: "Qalam", meaning: "Pen", example: "هَذَا قَلَمِي.", category: "School", color: "gold"  },
  { arabic: "كُرَة", transliteration: "Kura", meaning: "Ball", example: "أَلْعَبُ بِالْكُرَةِ.", category: "Play", color: "sage"  },
  { arabic: "أُمّ", transliteration: "Umm", meaning: "Mother", example: "أُمِّي تُحِبُّ القِرَاءَةَ.", category: "Family", color: "blue"  },
  { arabic: "أَب", transliteration: "Ab", meaning: "Father", example: "أَبِي فِي الْبَيْتِ.", category: "Family", color: "coral"  },
  { arabic: "طَعَام", transliteration: "Taʿaam", meaning: "Food", example: "الطَّعَامُ لَذِيذٌ.", category: "Everyday", color: "gold"  },
  { arabic: "حُبّ", transliteration: "Hubb", meaning: "Love", example: "الحُبُّ جَمِيلٌ.", category: "Feelings", color: "sage"  },
  { arabic: "فَرَح", transliteration: "Farah", meaning: "Joy", example: "أَشْعُرُ بِالْفَرَحِ.", category: "Feelings", color: "blue"  },
  { arabic: "سَلَام", transliteration: "Salaam", meaning: "Peace", example: "السَّلَامُ عَلَيْكُمْ.", category: "Greetings", color: "blue"  },
  { arabic: "مِنْ فَضْلِكَ", transliteration: "Min fadlik", meaning: "Please", example: "مِنْ فَضْلِكَ، أَعِدِ السُّؤَالَ.", category: "Polite words", color: "coral"  },
  { arabic: "مُعَلِّم", transliteration: "Muʿallim", meaning: "Teacher", example: "هَذَا مُعَلِّمِي.", category: "People", color: "gold"  },
  { arabic: "حَلِيب", transliteration: "Haleeb", meaning: "Milk", example: "أَشْرَبُ حَلِيبًا دَافِئًا.", category: "Everyday", color: "sage"  },
  { arabic: "حَدِيقَة", transliteration: "Hadeeqah", meaning: "Park", example: "نَلْعَبُ فِي الْحَدِيقَةِ.", category: "Places", color: "blue"  },
  { arabic: "دَفْتَر", transliteration: "Daftar", meaning: "Notebook", example: "أَكْتُبُ فِي دَفْتَرِي.", category: "School", color: "coral"  },
  { arabic: "وَرْدَة", transliteration: "Wardah", meaning: "Flower", example: "هَذِهِ وَرْدَةٌ جَمِيلَةٌ.", category: "Nature", color: "gold"  },
  { arabic: "كَلْب", transliteration: "Kalb", meaning: "Dog", example: "هَذَا كَلْبٌ لَطِيفٌ.", category: "Animals", color: "sage"  },
  { arabic: "جَدّ", transliteration: "Jadd", meaning: "Grandfather", example: "جَدِّي يَحْكِي لِي قِصَصًا جَمِيلَةً.", category: "Family", color: "coral" },
  { arabic: "جَدَّة", transliteration: "Jaddah", meaning: "Grandmother", example: "جَدَّتِي تَخْبِزُ خُبْزًا لَذِيذًا.", category: "Family", color: "gold" },
  { arabic: "أَخ", transliteration: "Akh", meaning: "Brother", example: "أَخِي أَكْبَرُ مِنِّي.", category: "Family", color: "sage" },
  { arabic: "أُخْت", transliteration: "Ukht", meaning: "Sister", example: "أُخْتِي تَدْرُسُ فِي الْجَامِعَةِ.", category: "Family", color: "blue" },
  { arabic: "عَمّ", transliteration: "Amm", meaning: "Uncle (father's brother)", example: "عَمِّي يَعِيشُ فِي مَدِينَةٍ أُخْرَى.", category: "Family", color: "coral" },
  { arabic: "عَمَّة", transliteration: "Ammah", meaning: "Aunt (father's sister)", example: "عَمَّتِي زَارَتْنَا أَمْسِ.", category: "Family", color: "gold" },
  { arabic: "خَال", transliteration: "Khaal", meaning: "Uncle (mother's brother)", example: "خَالِي يُحِبُّ الصَّيْدَ.", category: "Family", color: "sage" },
  { arabic: "خَالَة", transliteration: "Khaalah", meaning: "Aunt (mother's sister)", example: "خَالَتِي تَطْبُخُ جَيِّدًا.", category: "Family", color: "blue" },
  { arabic: "ابْن", transliteration: "Ibn", meaning: "Son", example: "ابْنِي يَلْعَبُ كُرَةَ الْقَدَمِ.", category: "Family", color: "coral" },
  { arabic: "ابْنَة", transliteration: "Ibnah", meaning: "Daughter", example: "ابْنَتِي تُحِبُّ الرَّسْمَ.", category: "Family", color: "gold" },
  { arabic: "زَوْج", transliteration: "Zawj", meaning: "Husband", example: "زَوْجِي يَعْمَلُ فِي الْمُسْتَشْفَى.", category: "Family", color: "sage" },
  { arabic: "زَوْجَة", transliteration: "Zawjah", meaning: "Wife", example: "زَوْجَتِي مُعَلِّمَةٌ.", category: "Family", color: "blue" },
  { arabic: "طِفْل", transliteration: "Tifl", meaning: "Baby / Child", example: "الطِّفْلُ يَنَامُ فِي الْمَهْدِ.", category: "Family", color: "coral" },
  { arabic: "عَائِلَة", transliteration: "A'ilah", meaning: "Family", example: "عَائِلَتِي كَبِيرَةٌ وَسَعِيدَةٌ.", category: "Family", color: "gold" },
  { arabic: "أَسَد", transliteration: "Asad", meaning: "Lion", example: "الْأَسَدُ مَلِكُ الْغَابَةِ.", category: "Animals", color: "coral" , image: "🦁" },
  { arabic: "فِيل", transliteration: "Feel", meaning: "Elephant", example: "الْفِيلُ حَيَوَانٌ ضَخْمٌ.", category: "Animals", color: "gold" , image: "🐘" },
  { arabic: "جَمَل", transliteration: "Jamal", meaning: "Camel", example: "الْجَمَلُ يَعِيشُ فِي الصَّحْرَاءِ.", category: "Animals", color: "sage" , image: "🐫" },
  { arabic: "حِصَان", transliteration: "Hisaan", meaning: "Horse", example: "الْحِصَانُ يَجْرِي بِسُرْعَةٍ.", category: "Animals", color: "blue" , image: "🐴" },
  { arabic: "بَقَرَة", transliteration: "Baqarah", meaning: "Cow", example: "الْبَقَرَةُ تُعْطِينَا الْحَلِيبَ.", category: "Animals", color: "coral" , image: "🐄" },
  { arabic: "خَرُوف", transliteration: "Kharoof", meaning: "Sheep", example: "الْخَرُوفُ صُوفُهُ نَاعِمٌ.", category: "Animals", color: "gold" , image: "🐑" },
  { arabic: "أَرْنَب", transliteration: "Arnab", meaning: "Rabbit", example: "الْأَرْنَبُ يُحِبُّ الْجَزَرَ.", category: "Animals", color: "sage" , image: "🐰" },
  { arabic: "طَائِر", transliteration: "Taa'ir", meaning: "Bird", example: "الطَّائِرُ يُغَرِّدُ فَوْقَ الشَّجَرَةِ.", category: "Animals", color: "blue" , image: "🐦" },
  { arabic: "سَمَكَة", transliteration: "Samakah", meaning: "Fish", example: "السَّمَكَةُ تَسْبَحُ فِي الْبَحْرِ.", category: "Animals", color: "coral" , image: "🐟" },
  { arabic: "دَجَاجَة", transliteration: "Dajaajah", meaning: "Chicken", example: "الدَّجَاجَةُ تَضَعُ الْبَيْضَ.", category: "Animals", color: "gold" , image: "🐔" },
  { arabic: "بَطَّة", transliteration: "Battah", meaning: "Duck", example: "الْبَطَّةُ تَسْبَحُ فِي الْبِرْكَةِ.", category: "Animals", color: "sage" , image: "🦆" },
  { arabic: "قِرْد", transliteration: "Qird", meaning: "Monkey", example: "الْقِرْدُ يَتَسَلَّقُ الْأَشْجَارَ.", category: "Animals", color: "blue" , image: "🐒" },
  { arabic: "دُبّ", transliteration: "Dubb", meaning: "Bear", example: "الدُّبُّ كَبِيرٌ وَقَوِيٌّ.", category: "Animals", color: "coral" , image: "🐻" },
  { arabic: "نَمِر", transliteration: "Namir", meaning: "Tiger", example: "النَّمِرُ سَرِيعٌ جِدًّا.", category: "Animals", color: "gold" , image: "🐯" },
  { arabic: "فَأْر", transliteration: "Fa'r", meaning: "Mouse", example: "الْفَأْرُ صَغِيرٌ وَسَرِيعٌ.", category: "Animals", color: "sage" , image: "🐭" },
  { arabic: "ثُعْبَان", transliteration: "Thu'baan", meaning: "Snake", example: "الثُّعْبَانُ يَزْحَفُ عَلَى الْأَرْضِ.", category: "Animals", color: "blue" , image: "🐍" },
  { arabic: "سُلَحْفَاة", transliteration: "Sulahfah", meaning: "Turtle", example: "السُّلَحْفَاةُ تَمْشِي بِبُطْءٍ.", category: "Animals", color: "coral" , image: "🐢" },
  { arabic: "ضِفْدَع", transliteration: "Difda'", meaning: "Frog", example: "الضِّفْدَعُ يَقْفِزُ عَالِيًا.", category: "Animals", color: "gold" , image: "🐸" },
  { arabic: "حِمَار", transliteration: "Himaar", meaning: "Donkey", example: "الْحِمَارُ يَحْمِلُ الْأَغْرَاضَ.", category: "Animals", color: "sage" , image: "🫏" },
  { arabic: "ثَعْلَب", transliteration: "Tha'lab", meaning: "Fox", example: "الثَّعْلَبُ ذَكِيٌّ وَمَاكِرٌ.", category: "Animals", color: "blue" , image: "🦊" },
  { arabic: "ذِئْب", transliteration: "Thi'b", meaning: "Wolf", example: "الذِّئْبُ يَعِيشُ فِي قَطِيعٍ.", category: "Animals", color: "coral" , image: "🐺" },
  { arabic: "غَزَال", transliteration: "Ghazaal", meaning: "Deer", example: "الْغَزَالُ يَجْرِي بِرَشَاقَةٍ.", category: "Animals", color: "gold" , image: "🦌" },
  { arabic: "تُفَّاح", transliteration: "Tuffaah", meaning: "Apple", example: "أَكَلْتُ تُفَّاحَةً حَمْرَاءَ.", category: "Fruits", color: "sage" , image: "🍎" },
  { arabic: "مَوْز", transliteration: "Mawz", meaning: "Banana", example: "الْمَوْزُ غَنِيٌّ بِالطَّاقَةِ.", category: "Fruits", color: "blue" , image: "🍌" },
  { arabic: "بُرْتُقَال", transliteration: "Burtuqaal", meaning: "Orange", example: "شَرِبْتُ عَصِيرَ الْبُرْتُقَالِ.", category: "Fruits", color: "coral" , image: "🍊" },
  { arabic: "عِنَب", transliteration: "Inab", meaning: "Grape", example: "الْعِنَبُ حُلْوٌ وَطَازَجٌ.", category: "Fruits", color: "gold" , image: "🍇" },
  { arabic: "بَطِّيخ", transliteration: "Battikh", meaning: "Watermelon", example: "الْبَطِّيخُ لَذِيذٌ فِي الصَّيْفِ.", category: "Fruits", color: "sage" , image: "🍉" },
  { arabic: "فَرَاوْلَة", transliteration: "Frawlah", meaning: "Strawberry", example: "الْفَرَاوْلَةُ حَمْرَاءُ وَحُلْوَةٌ.", category: "Fruits", color: "blue" , image: "🍓" },
  { arabic: "مَانْجَا", transliteration: "Mangaa", meaning: "Mango", example: "الْمَانْجَا فَاكِهَةٌ اسْتِوَائِيَّةٌ.", category: "Fruits", color: "coral" , image: "🥭" },
  { arabic: "أَنَانَاس", transliteration: "Ananaas", meaning: "Pineapple", example: "الْأَنَانَاسُ حَامِضٌ وَحُلْوٌ.", category: "Fruits", color: "gold" , image: "🍍" },
  { arabic: "كُمَّثْرَى", transliteration: "Kummathra", meaning: "Pear", example: "الْكُمَّثْرَى طَرِيَّةٌ وَعَصِيرِيَّةٌ.", category: "Fruits", color: "sage" , image: "🍐" },
  { arabic: "خَوْخ", transliteration: "Khawkh", meaning: "Peach", example: "الْخَوْخُ فَاكِهَةُ الصَّيْفِ.", category: "Fruits", color: "blue" , image: "🍑" },
  { arabic: "كَرَز", transliteration: "Karaz", meaning: "Cherry", example: "الْكَرَزُ صَغِيرٌ وَلَذِيذٌ.", category: "Fruits", color: "coral" , image: "🍒" },
  { arabic: "لَيْمُون", transliteration: "Laymoon", meaning: "Lemon", example: "أُضِيفُ اللَّيْمُونَ إِلَى الشَّايِ.", category: "Fruits", color: "gold" , image: "🍋" },
  { arabic: "تِين", transliteration: "Teen", meaning: "Fig", example: "التِّينُ غَنِيٌّ بِالْفَوَائِدِ.", category: "Fruits", color: "sage" },
  { arabic: "تَمْر", transliteration: "Tamr", meaning: "Date", example: "نَأْكُلُ التَّمْرَ فِي رَمَضَانَ.", category: "Fruits", color: "blue" },
  { arabic: "رُمَّان", transliteration: "Rummaan", meaning: "Pomegranate", example: "الرُّمَّانُ مَلِيءٌ بِالْحَبَّاتِ.", category: "Fruits", color: "coral" },
  { arabic: "مِشْمِش", transliteration: "Mishmish", meaning: "Apricot", example: "الْمِشْمِشُ لَذِيذٌ حِينَ يَنْضَجُ.", category: "Fruits", color: "gold" },
  { arabic: "بَرْقُوق", transliteration: "Barqooq", meaning: "Plum", example: "الْبَرْقُوقُ حُلْوٌ وَحَامِضٌ قَلِيلًا.", category: "Fruits", color: "sage" },
  { arabic: "جَوْزُ الْهِنْد", transliteration: "Jawz al-Hind", meaning: "Coconut", example: "جَوْزُ الْهِنْدِ يَحْتَوِي عَلَى مَاءٍ لَذِيذٍ.", category: "Fruits", color: "blue" , image: "🥥" },
  { arabic: "شَمَّام", transliteration: "Shammaam", meaning: "Melon", example: "الشَّمَّامُ مُنْعِشٌ فِي الصَّيْفِ.", category: "Fruits", color: "coral" , image: "🍈" },
  { arabic: "كِيوِي", transliteration: "Kiwi", meaning: "Kiwi", example: "الْكِيوِي أَخْضَرُ مِنْ الدَّاخِلِ.", category: "Fruits", color: "gold" , image: "🥝" },

];


// Merged from Alif Baa (alf-baa-arabic): the six core words of its daily mini-lesson.
const dailyLessonMeanings = ["Hello", "Welcome", "Thank you", "Yes", "No", "Goodbye"];

const englishVocabulary: VocabularyItem[] = [
  { arabic: "Hello", transliteration: "Hello", meaning: "مَرْحَبًا", example: "Hello! How are you?", category: "Greetings", color: "coral"  },
  { arabic: "Thank you", transliteration: "Thank you", meaning: "شُكْرًا", example: "Thank you very much.", category: "Polite words", color: "gold"  },
  { arabic: "Friend", transliteration: "Friend", meaning: "صَدِيق", example: "This is my friend.", category: "People", color: "sage"  },
  { arabic: "Water", transliteration: "Water", meaning: "مَاء", example: "I want a glass of water.", category: "Everyday", color: "blue"  },
  { arabic: "House", transliteration: "House", meaning: "بَيْت", example: "This is my house.", category: "Places", color: "coral"  },
  { arabic: "Book", transliteration: "Book", meaning: "كِتَاب", example: "I read a book.", category: "School", color: "gold"  },
  { arabic: "Sun", transliteration: "Sun", meaning: "شَمْس", example: "The sun is bright.", category: "Nature", color: "sage"  },
  { arabic: "Cat", transliteration: "Cat", meaning: "قِطَّة", example: "This is a small cat.", category: "Animals", color: "blue"  },
  { arabic: "Yes", transliteration: "Yes", meaning: "نَعَم", example: "Yes, I like Arabic.", category: "Useful", color: "coral"  },
  { arabic: "No", transliteration: "No", meaning: "لَا", example: "No, thank you.", category: "Useful", color: "gold"  },
  { arabic: "Morning", transliteration: "Morning", meaning: "صَبَاح", example: "Good morning!", category: "Time", color: "sage"  },
  { arabic: "Night", transliteration: "Night", meaning: "لَيْل", example: "Good night.", category: "Time", color: "blue"  },
  { arabic: "School", transliteration: "School", meaning: "مَدْرَسَة", example: "I go to school.", category: "Places", color: "coral"  },
  { arabic: "Pen", transliteration: "Pen", meaning: "قَلَم", example: "This is my pen.", category: "School", color: "gold"  },
  { arabic: "Ball", transliteration: "Ball", meaning: "كُرَة", example: "I play with a ball.", category: "Play", color: "sage"  },
  { arabic: "Mother", transliteration: "Mother", meaning: "أُمّ", example: "My mother reads.", category: "Family", color: "blue"  },
  { arabic: "Father", transliteration: "Father", meaning: "أَب", example: "My father is at home.", category: "Family", color: "coral"  },
  { arabic: "Food", transliteration: "Food", meaning: "طَعَام", example: "The food is delicious.", category: "Everyday", color: "gold"  },
  { arabic: "Love", transliteration: "Love", meaning: "حُبّ", example: "Love is beautiful.", category: "Feelings", color: "sage"  },
  { arabic: "Joy", transliteration: "Joy", meaning: "فَرَح", example: "I feel joy.", category: "Feelings", color: "blue"  },
  { arabic: "Peace", transliteration: "Peace", meaning: "سَلَام", example: "Peace begins with kindness.", category: "Greetings", color: "blue"  },
  { arabic: "Please", transliteration: "Please", meaning: "مِنْ فَضْلِكَ", example: "Please repeat the question.", category: "Polite words", color: "coral"  },
  { arabic: "Teacher", transliteration: "Teacher", meaning: "مُعَلِّم", example: "This is my teacher.", category: "People", color: "gold"  },
  { arabic: "Milk", transliteration: "Milk", meaning: "حَلِيب", example: "I drink warm milk.", category: "Everyday", color: "sage"  },
  { arabic: "Park", transliteration: "Park", meaning: "حَدِيقَة", example: "We play in the park.", category: "Places", color: "blue"  },
  { arabic: "Notebook", transliteration: "Notebook", meaning: "دَفْتَر", example: "I write in my notebook.", category: "School", color: "coral"  },
  { arabic: "Flower", transliteration: "Flower", meaning: "وَرْدَة", example: "This flower is beautiful.", category: "Nature", color: "gold"  },
  { arabic: "Dog", transliteration: "Dog", meaning: "كَلْب", example: "This is a friendly dog.", category: "Animals", color: "sage"  },
  { arabic: "Grandfather", transliteration: "Grandfather", meaning: "جَدّ", example: "My grandfather tells great stories.", category: "Family", color: "coral" },
  { arabic: "Grandmother", transliteration: "Grandmother", meaning: "جَدَّة", example: "My grandmother bakes bread.", category: "Family", color: "gold" },
  { arabic: "Brother", transliteration: "Brother", meaning: "أَخ", example: "My brother is older than me.", category: "Family", color: "sage" },
  { arabic: "Sister", transliteration: "Sister", meaning: "أُخْت", example: "My sister studies at university.", category: "Family", color: "blue" },
  { arabic: "Uncle (father's brother)", transliteration: "Uncle (father's brother)", meaning: "عَمّ", example: "My uncle lives in another city.", category: "Family", color: "coral" },
  { arabic: "Aunt (father's sister)", transliteration: "Aunt (father's sister)", meaning: "عَمَّة", example: "My aunt visited us yesterday.", category: "Family", color: "gold" },
  { arabic: "Uncle (mother's brother)", transliteration: "Uncle (mother's brother)", meaning: "خَال", example: "My uncle loves hunting.", category: "Family", color: "sage" },
  { arabic: "Aunt (mother's sister)", transliteration: "Aunt (mother's sister)", meaning: "خَالَة", example: "My aunt cooks very well.", category: "Family", color: "blue" },
  { arabic: "Son", transliteration: "Son", meaning: "ابْن", example: "My son plays football.", category: "Family", color: "coral" },
  { arabic: "Daughter", transliteration: "Daughter", meaning: "ابْنَة", example: "My daughter loves drawing.", category: "Family", color: "gold" },
  { arabic: "Husband", transliteration: "Husband", meaning: "زَوْج", example: "My husband works at the hospital.", category: "Family", color: "sage" },
  { arabic: "Wife", transliteration: "Wife", meaning: "زَوْجَة", example: "My wife is a teacher.", category: "Family", color: "blue" },
  { arabic: "Baby / Child", transliteration: "Baby / Child", meaning: "طِفْل", example: "The baby sleeps in the crib.", category: "Family", color: "coral" },
  { arabic: "Family", transliteration: "Family", meaning: "عَائِلَة", example: "My family is big and happy.", category: "Family", color: "gold" },
  { arabic: "Lion", transliteration: "Lion", meaning: "أَسَد", example: "The lion is the king of the jungle.", category: "Animals", color: "coral" , image: "🦁" },
  { arabic: "Elephant", transliteration: "Elephant", meaning: "فِيل", example: "The elephant is a huge animal.", category: "Animals", color: "gold" , image: "🐘" },
  { arabic: "Camel", transliteration: "Camel", meaning: "جَمَل", example: "The camel lives in the desert.", category: "Animals", color: "sage" , image: "🐫" },
  { arabic: "Horse", transliteration: "Horse", meaning: "حِصَان", example: "The horse runs very fast.", category: "Animals", color: "blue" , image: "🐴" },
  { arabic: "Cow", transliteration: "Cow", meaning: "بَقَرَة", example: "The cow gives us milk.", category: "Animals", color: "coral" , image: "🐄" },
  { arabic: "Sheep", transliteration: "Sheep", meaning: "خَرُوف", example: "The sheep has soft wool.", category: "Animals", color: "gold" , image: "🐑" },
  { arabic: "Rabbit", transliteration: "Rabbit", meaning: "أَرْنَب", example: "The rabbit loves carrots.", category: "Animals", color: "sage" , image: "🐰" },
  { arabic: "Bird", transliteration: "Bird", meaning: "طَائِر", example: "The bird sings on the tree.", category: "Animals", color: "blue" , image: "🐦" },
  { arabic: "Fish", transliteration: "Fish", meaning: "سَمَكَة", example: "The fish swims in the sea.", category: "Animals", color: "coral" , image: "🐟" },
  { arabic: "Chicken", transliteration: "Chicken", meaning: "دَجَاجَة", example: "The chicken lays eggs.", category: "Animals", color: "gold" , image: "🐔" },
  { arabic: "Duck", transliteration: "Duck", meaning: "بَطَّة", example: "The duck swims in the pond.", category: "Animals", color: "sage" , image: "🦆" },
  { arabic: "Monkey", transliteration: "Monkey", meaning: "قِرْد", example: "The monkey climbs the trees.", category: "Animals", color: "blue" , image: "🐒" },
  { arabic: "Bear", transliteration: "Bear", meaning: "دُبّ", example: "The bear is big and strong.", category: "Animals", color: "coral" , image: "🐻" },
  { arabic: "Tiger", transliteration: "Tiger", meaning: "نَمِر", example: "The tiger is very fast.", category: "Animals", color: "gold" , image: "🐯" },
  { arabic: "Mouse", transliteration: "Mouse", meaning: "فَأْر", example: "The mouse is small and quick.", category: "Animals", color: "sage" , image: "🐭" },
  { arabic: "Snake", transliteration: "Snake", meaning: "ثُعْبَان", example: "The snake crawls on the ground.", category: "Animals", color: "blue" , image: "🐍" },
  { arabic: "Turtle", transliteration: "Turtle", meaning: "سُلَحْفَاة", example: "The turtle walks slowly.", category: "Animals", color: "coral" , image: "🐢" },
  { arabic: "Frog", transliteration: "Frog", meaning: "ضِفْدَع", example: "The frog jumps high.", category: "Animals", color: "gold" , image: "🐸" },
  { arabic: "Donkey", transliteration: "Donkey", meaning: "حِمَار", example: "The donkey carries the load.", category: "Animals", color: "sage" , image: "🫏" },
  { arabic: "Fox", transliteration: "Fox", meaning: "ثَعْلَب", example: "The fox is smart and cunning.", category: "Animals", color: "blue" , image: "🦊" },
  { arabic: "Wolf", transliteration: "Wolf", meaning: "ذِئْب", example: "The wolf lives in a pack.", category: "Animals", color: "coral" , image: "🐺" },
  { arabic: "Deer", transliteration: "Deer", meaning: "غَزَال", example: "The deer runs gracefully.", category: "Animals", color: "gold" , image: "🦌" },
  { arabic: "Apple", transliteration: "Apple", meaning: "تُفَّاح", example: "I ate a red apple.", category: "Fruits", color: "sage" , image: "🍎" },
  { arabic: "Banana", transliteration: "Banana", meaning: "مَوْز", example: "The banana is full of energy.", category: "Fruits", color: "blue" , image: "🍌" },
  { arabic: "Orange", transliteration: "Orange", meaning: "بُرْتُقَال", example: "I drank orange juice.", category: "Fruits", color: "coral" , image: "🍊" },
  { arabic: "Grape", transliteration: "Grape", meaning: "عِنَب", example: "The grape is sweet and fresh.", category: "Fruits", color: "gold" , image: "🍇" },
  { arabic: "Watermelon", transliteration: "Watermelon", meaning: "بَطِّيخ", example: "Watermelon is delicious in summer.", category: "Fruits", color: "sage" , image: "🍉" },
  { arabic: "Strawberry", transliteration: "Strawberry", meaning: "فَرَاوْلَة", example: "The strawberry is red and sweet.", category: "Fruits", color: "blue" , image: "🍓" },
  { arabic: "Mango", transliteration: "Mango", meaning: "مَانْجَا", example: "Mango is a tropical fruit.", category: "Fruits", color: "coral" , image: "🥭" },
  { arabic: "Pineapple", transliteration: "Pineapple", meaning: "أَنَانَاس", example: "Pineapple is sour and sweet.", category: "Fruits", color: "gold" , image: "🍍" },
  { arabic: "Pear", transliteration: "Pear", meaning: "كُمَّثْرَى", example: "The pear is soft and juicy.", category: "Fruits", color: "sage" , image: "🍐" },
  { arabic: "Peach", transliteration: "Peach", meaning: "خَوْخ", example: "Peach is a summer fruit.", category: "Fruits", color: "blue" , image: "🍑" },
  { arabic: "Cherry", transliteration: "Cherry", meaning: "كَرَز", example: "The cherry is small and tasty.", category: "Fruits", color: "coral" , image: "🍒" },
  { arabic: "Lemon", transliteration: "Lemon", meaning: "لَيْمُون", example: "I add lemon to my tea.", category: "Fruits", color: "gold" , image: "🍋" },
  { arabic: "Fig", transliteration: "Fig", meaning: "تِين", example: "Figs are rich in benefits.", category: "Fruits", color: "sage" },
  { arabic: "Date", transliteration: "Date", meaning: "تَمْر", example: "We eat dates in Ramadan.", category: "Fruits", color: "blue" },
  { arabic: "Pomegranate", transliteration: "Pomegranate", meaning: "رُمَّان", example: "The pomegranate is full of seeds.", category: "Fruits", color: "coral" },
  { arabic: "Apricot", transliteration: "Apricot", meaning: "مِشْمِش", example: "Apricot is tasty when ripe.", category: "Fruits", color: "gold" },
  { arabic: "Plum", transliteration: "Plum", meaning: "بَرْقُوق", example: "The plum is sweet and a bit sour.", category: "Fruits", color: "sage" },
  { arabic: "Coconut", transliteration: "Coconut", meaning: "جَوْزُ الْهِنْد", example: "Coconut has tasty water inside.", category: "Fruits", color: "blue" , image: "🥥" },
  { arabic: "Melon", transliteration: "Melon", meaning: "شَمَّام", example: "Melon is refreshing in summer.", category: "Fruits", color: "coral" , image: "🍈" },
  { arabic: "Kiwi", transliteration: "Kiwi", meaning: "كِيوِي", example: "The kiwi is green inside.", category: "Fruits", color: "gold" , image: "🥝" },

];

const englishLetters: LetterItem[] = [
  { letter: "A", name: "A", sound: "ay", example: "Apple", exampleMeaning: "تُفَّاحَة", color: "coral" }, { letter: "B", name: "B", sound: "bee", example: "Book", exampleMeaning: "كِتَاب", color: "gold" }, { letter: "C", name: "C", sound: "see", example: "Cat", exampleMeaning: "قِطَّة", color: "sage" }, { letter: "D", name: "D", sound: "dee", example: "Dog", exampleMeaning: "كَلْب", color: "blue" }, { letter: "E", name: "E", sound: "ee", example: "Egg", exampleMeaning: "بَيْضَة", color: "coral" }, { letter: "F", name: "F", sound: "ef", example: "Fish", exampleMeaning: "سَمَكَة", color: "gold" }, { letter: "G", name: "G", sound: "jee", example: "Gift", exampleMeaning: "هَدِيَّة", color: "sage" }, { letter: "H", name: "H", sound: "aych", example: "House", exampleMeaning: "بَيْت", color: "blue" }, { letter: "I", name: "I", sound: "eye", example: "Ice", exampleMeaning: "ثلج", color: "coral" }, { letter: "J", name: "J", sound: "jay", example: "Juice", exampleMeaning: "عَصِير", color: "gold" }, { letter: "K", name: "K", sound: "kay", example: "Key", exampleMeaning: "مِفْتَاح", color: "sage" }, { letter: "L", name: "L", sound: "el", example: "Lion", exampleMeaning: "أَسَد", color: "blue" }, { letter: "M", name: "M", sound: "em", example: "Moon", exampleMeaning: "قمر", color: "coral" }, { letter: "N", name: "N", sound: "en", example: "Nose", exampleMeaning: "أَنْف", color: "gold" }, { letter: "O", name: "O", sound: "oh", example: "Orange", exampleMeaning: "بُرْتُقَال", color: "sage" }, { letter: "P", name: "P", sound: "pee", example: "Pen", exampleMeaning: "قَلَم", color: "blue" }, { letter: "Q", name: "Q", sound: "cue", example: "Queen", exampleMeaning: "مَلِكَة", color: "coral" }, { letter: "R", name: "R", sound: "ar", example: "Rose", exampleMeaning: "وَرْدَة", color: "gold" }, { letter: "S", name: "S", sound: "es", example: "Sun", exampleMeaning: "شَمْس", color: "sage" }, { letter: "T", name: "T", sound: "tee", example: "Tree", exampleMeaning: "شَجَرَة", color: "blue" }, { letter: "U", name: "U", sound: "you", example: "Umbrella", exampleMeaning: "مِظَلَّة", color: "coral" }, { letter: "V", name: "V", sound: "vee", example: "Van", exampleMeaning: "شَاحِنَة", color: "gold" }, { letter: "W", name: "W", sound: "double-you", example: "Water", exampleMeaning: "مَاء", color: "sage" }, { letter: "X", name: "X", sound: "ex", example: "X-ray", exampleMeaning: "أَشِعَّة", color: "blue" }, { letter: "Y", name: "Y", sound: "why", example: "Yellow", exampleMeaning: "أَصْفَر", color: "coral" }, { letter: "Z", name: "Z", sound: "zee", example: "Zoo", exampleMeaning: "حَدِيقَةُ حَيَوَان", color: "gold" },
];

const categoryTranslations: Record<string, string> = { Greetings: "التحيات", "Polite words": "كلمات مهذبة", People: "الأشخاص", Everyday: "يوميًا", Places: "الأماكن", School: "المَدْرَسَة", Nature: "الطبيعة", Animals: "الحيوانات", Useful: "مفيدة", Time: "الوقت", Play: "اللعب", Family: "العائلة", Feelings: "المشاعر", Fruits: "الفواكه" };

const englishQuizQuestions: QuizQuestion[] = [
  { prompt: "What does «صَبَاحُ الْخَيْرِ» mean?", hint: "We say it at the beginning of the day.", options: ["Good evening", "Good morning", "Good night", "See you"], answer: "Good morning" },
  { prompt: "Choose the Arabic word for House.", hint: "It is the place where we live.", options: ["كِتَاب", "مَدْرَسَة", "بَيْت", "شَارِع"], answer: "بَيْت" },
  { prompt: "How do you say Thank you in Arabic?", hint: "It starts with the letter sheen.", options: ["مِنْ فَضْلِكَ", "عفوًا", "شكرًا", "أهلًا"], answer: "شكرًا" },
  { prompt: "Which word means Water?", hint: "It is a short three-letter word.", options: ["مَاء", "نُور", "بَاب", "قَلَم"], answer: "مَاء" },
  { prompt: "What does «مِنْ فَضْلِكَ» mean?", hint: "Use it when asking politely.", options: ["Please", "Goodbye", "Sorry", "Welcome"], answer: "Please" },
  { prompt: "Choose the Arabic word for Teacher.", hint: "It begins with the letter meem.", options: ["مُعَلِّم", "دَفْتَر", "حَدِيقَة", "وَرْدَة"], answer: "مُعَلِّم" },
  { prompt: "Which word means Flower?", hint: "It is something beautiful from nature.", options: ["حَلِيب", "وَرْدَة", "كَلْب", "سَلَام"], answer: "وَرْدَة" },
  { prompt: "How do you say Park in Arabic?", hint: "A place where children play.", options: ["حَدِيقَة", "مَدْرَسَة", "بَيْت", "سُوق"], answer: "حَدِيقَة" },
  { prompt: "Which Arabic word means Dog?", hint: "It is a friendly animal.", options: ["قِطَّة", "كَلْب", "حِصَان", "سَمَك"], answer: "كَلْب" },
  { prompt: "What does «دَفْتَر» mean?", hint: "You write lessons in it.", options: ["Notebook", "Flower", "Milk", "Teacher"], answer: "Notebook" },
];

const letters: LetterItem[] = [
  { letter: "ا", name: "Alif", sound: "aah", example: "أَسَد", exampleMeaning: "lion", color: "coral" },
  { letter: "ب", name: "Baa", sound: "b", example: "بَاب", exampleMeaning: "door", color: "gold" },
  { letter: "ت", name: "Taa", sound: "t", example: "تُفَّاح", exampleMeaning: "apple", color: "sage" },
  { letter: "ث", name: "Thaa", sound: "th", example: "ثَوْب", exampleMeaning: "dress", color: "blue" },
  { letter: "ج", name: "Jeem", sound: "j", example: "جَمَل", exampleMeaning: "camel", color: "coral" },
  { letter: "ح", name: "Haa", sound: "h (deep)", example: "حَلِيب", exampleMeaning: "milk", color: "gold" },
  { letter: "خ", name: "Khaa", sound: "kh", example: "خُبْز", exampleMeaning: "bread", color: "sage" },
  { letter: "د", name: "Daal", sound: "d", example: "دُبّ", exampleMeaning: "bear", color: "blue" },
  { letter: "ذ", name: "Dhaal", sound: "dh", example: "ذَهَب", exampleMeaning: "gold", color: "coral" },
  { letter: "ر", name: "Raa", sound: "r", example: "رُمَّان", exampleMeaning: "pomegranate", color: "gold" },
  { letter: "ز", name: "Zaay", sound: "z", example: "زَهْرَة", exampleMeaning: "flower", color: "sage" },
  { letter: "س", name: "Seen", sound: "s", example: "سَمَك", exampleMeaning: "fish", color: "blue" },
  { letter: "ش", name: "Sheen", sound: "sh", example: "شَمْس", exampleMeaning: "sun", color: "coral" },
  { letter: "ص", name: "Saad", sound: "s (strong)", example: "صَقْر", exampleMeaning: "falcon", color: "gold" },
  { letter: "ض", name: "Daad", sound: "d (strong)", example: "ضَوْء", exampleMeaning: "light", color: "sage" },
  { letter: "ط", name: "Taa", sound: "t (strong)", example: "طَائِر", exampleMeaning: "bird", color: "blue" },
  { letter: "ظ", name: "Dhaa", sound: "dh (strong)", example: "ظَرْف", exampleMeaning: "envelope", color: "coral" },
  { letter: "ع", name: "Ayn", sound: "ʿ (from throat)", example: "عَيْن", exampleMeaning: "eye", color: "gold" },
  { letter: "غ", name: "Ghayn", sound: "gh", example: "غَيْم", exampleMeaning: "cloud", color: "sage" },
  { letter: "ف", name: "Faa", sound: "f", example: "فِيل", exampleMeaning: "elephant", color: "blue" },
  { letter: "ق", name: "Qaaf", sound: "q", example: "قَمَر", exampleMeaning: "moon", color: "coral" },
  { letter: "ك", name: "Kaaf", sound: "k", example: "كَلْب", exampleMeaning: "dog", color: "gold" },
  { letter: "ل", name: "Laam", sound: "l", example: "لَيْمُون", exampleMeaning: "lemon", color: "sage" },
  { letter: "م", name: "Meem", sound: "m", example: "مَوْز", exampleMeaning: "banana", color: "blue" },
  { letter: "ن", name: "Noon", sound: "n", example: "نَجْم", exampleMeaning: "star", color: "coral" },
  { letter: "ه", name: "Haa", sound: "h", example: "هِلَال", exampleMeaning: "crescent", color: "gold" },
  { letter: "و", name: "Waaw", sound: "w / oo", example: "وَرْدَة", exampleMeaning: "rose", color: "sage" },
  { letter: "ي", name: " Yaa", sound: "y / ee", example: "يَد", exampleMeaning: "hand", color: "blue" },
];

const quizQuestions: QuizQuestion[] = [
  { prompt: "ماذا تعني كلمة «صَبَاحُ الْخَيْرِ»؟", hint: "تُقال عند بدء اليوم، مثل Good morning.", options: ["Good evening", "Good morning", "Good night", "See you"], answer: "Good morning" },
  { prompt: "اختر الترجمة الصحيحة لكلمة «بَيْت».", hint: "هو المكان الذي نعيش فيه.", options: ["Book", "School", "House", "Street"], answer: "House" },
  { prompt: "كيف تقول «Thank you» بالعربية؟", hint: "تبدأ بحرف الشين.", options: ["مِنْ فَضْلِكَ", "عفوًا", "شكرًا", "أهلًا"], answer: "شكرًا" },
  { prompt: "ما الكلمة التي تعني «Water»؟", hint: "كلمة قصيرة من ثلاثة أحرف.", options: ["مَاء", "نُور", "بَاب", "قَلَم"], answer: "مَاء" },
  { prompt: "ماذا تعني كلمة «مِنْ فَضْلِكَ»؟", hint: "نستخدمها عند الطلب بأدب.", options: ["Please", "Goodbye", "Sorry", "Welcome"], answer: "Please" },
  { prompt: "اختر الكلمة العربية التي تعني Teacher.", hint: "تبدأ بحرف الميم.", options: ["مُعَلِّم", "دَفْتَر", "حَدِيقَة", "وَرْدَة"], answer: "مُعَلِّم" },
  { prompt: "ما الكلمة التي تعني Flower؟", hint: "شيء جميل من الطبيعة.", options: ["حَلِيب", "وَرْدَة", "كَلْب", "سَلَام"], answer: "وَرْدَة" },
  { prompt: "كيف تقول Park بالعربية؟", hint: "مكان يلعب فيه الأطفال.", options: ["حَدِيقَة", "مَدْرَسَة", "بَيْت", "سُوق"], answer: "حَدِيقَة" },
  { prompt: "ما الكلمة العربية التي تعني Dog؟", hint: "حيوان أليف وودود.", options: ["قِطَّة", "كَلْب", "حِصَان", "سَمَك"], answer: "كَلْب" },
  { prompt: "ماذا تعني كلمة «دَفْتَر»؟", hint: "نكتب فيه الدروس.", options: ["Notebook", "Flower", "Milk", "Teacher"], answer: "Notebook" },
];

const matchCards: MatchCard[] = [
  { word: "تُفَّاح", meaning: "apple", letter: "ت", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=85", choices: ["تُفَّاح", "قِطَّة", "شَمْس", "كِتَاب"] },
  { word: "قِطَّة", meaning: "cat", letter: "ق", image: "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=900&q=85", choices: ["شَمْس", "قِطَّة", "كِتَاب", "تُفَّاح"] },
  { word: "شَمْس", meaning: "sun", letter: "ش", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=85", choices: ["كِتَاب", "تُفَّاح", "شَمْس", "قِطَّة"] },
  { word: "كِتَاب", meaning: "book", letter: "ك", image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=85", choices: ["قِطَّة", "كِتَاب", "شَمْس", "تُفَّاح"] },
  { word: "سَلَام", meaning: "peace", letter: "س", image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85", choices: ["سَلَام", "وَرْدَة", "كَلْب", "حَلِيب"] },
  { word: "وَرْدَة", meaning: "flower", letter: "و", image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85", choices: ["كَلْب", "حَلِيب", "وَرْدَة", "سَلَام"] },
  { word: "كَلْب", meaning: "dog", letter: "ك", image: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85", choices: ["حَلِيب", "سَلَام", "كَلْب", "وَرْدَة"] },
  { word: "حَلِيب", meaning: "milk", letter: "ح", image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=85", choices: ["وَرْدَة", "حَلِيب", "سَلَام", "كَلْب"] },
];

function getLetterChoices(card: MatchCard) {
  return [card.letter, ...["أ", "ب", "م", "س"].filter((letter) => letter !== card.letter)];
}

const phrases = [
  { arabic: "أَيْنَ الْمَطْعَمُ؟", meaning: "Where is the restaurant?", tag: "Conversation" },
  { arabic: "أَنَا أَتَعَلَّمُ الْعَرَبِيَّةَ.", meaning: "I am learning Arabic.", tag: "Introducing yourself" },
  { arabic: "مِنْ فَضْلِكَ، تَكَلَّمْ بِبُطْءٍ.", meaning: "Please speak slowly.", tag: "Useful phrase" },
];


const arabicLetterMakhraj: Record<string, { ar: string; en: string }> = {
  "ا": { ar: "من الجوف، بصوت مفتوح ممتد", en: "from the open vocal tract, as a long open sound" },
  "ب": { ar: "من الشفتين بانطباقهما ثم انفتاحهما", en: "by closing then opening the lips" },
  "ت": { ar: "من طرف اللسان وأصول الثنايا العليا", en: "tongue tip against the roots of the upper front teeth" },
  "ث": { ar: "من طرف اللسان وأطراف الثنايا، بين الأسنان", en: "tongue tip lightly between the front teeth" },
  "ج": { ar: "من وسط اللسان ووسط الحنك", en: "middle of the tongue against the middle of the palate" },
  "ح": { ar: "من وسط الحلق", en: "from the middle of the throat" },
  "خ": { ar: "من أدنى الحلق، أعلى الحلق", en: "from the upper part of the throat" },
  "د": { ar: "من طرف اللسان وأصول الثنايا العليا", en: "tongue tip against the roots of the upper front teeth" },
  "ذ": { ar: "من طرف اللسان وأطراف الثنايا، بين الأسنان مع اهتزاز الصوت", en: "tongue tip between the front teeth, with voice" },
  "ر": { ar: "من طرف اللسان قرب اللثة مع تكرار خفيف", en: "tongue tip tapping near the gum ridge" },
  "ز": { ar: "من طرف اللسان والثنايا السفلى مع صفير واهتزاز الصوت", en: "tongue tip near the lower front teeth, buzzing" },
  "س": { ar: "من طرف اللسان والثنايا السفلى مع صفير", en: "tongue tip near the lower front teeth, with a hiss" },
  "ش": { ar: "من وسط اللسان والحنك مع انتشار الهواء", en: "middle of the tongue near the palate, air spreading" },
  "ص": { ar: "من طرف اللسان والثنايا السفلى مع تفخيم", en: "like Seen, but emphatic and fuller" },
  "ض": { ar: "من حافة اللسان والأضراس العليا", en: "side of the tongue against the upper molars" },
  "ط": { ar: "من طرف اللسان وأصول الثنايا العليا مع تفخيم", en: "like Taa, but emphatic and fuller" },
  "ظ": { ar: "من طرف اللسان وأطراف الثنايا مع تفخيم", en: "like Dhaal, but emphatic and fuller" },
  "ع": { ar: "من وسط الحلق مع اهتزاز الصوت", en: "from the middle of the throat, with voice" },
  "غ": { ar: "من أدنى الحلق، أعلى الحلق، مع اهتزاز الصوت", en: "from the upper throat, with voice" },
  "ف": { ar: "من باطن الشفة السفلى وأطراف الثنايا العليا", en: "lower lip against the upper front teeth" },
  "ق": { ar: "من أقصى اللسان والحنك", en: "back of the tongue against the soft palate" },
  "ك": { ar: "من أقصى اللسان والحنك، أسفل مخرج القاف قليلًا", en: "back of the tongue, slightly lower than Qaaf" },
  "ل": { ar: "من أدنى حافة اللسان واللثة", en: "front side of the tongue against the gum ridge" },
  "م": { ar: "من الشفتين مع غنة من الأنف", en: "lips together, with nasal resonance" },
  "ن": { ar: "من طرف اللسان واللثة مع غنة من الأنف", en: "tongue tip on the gum ridge, with nasal resonance" },
  "ه": { ar: "من أقصى الحلق", en: "from the deepest part of the throat" },
  "و": { ar: "من الشفتين مع ضمهما", en: "with rounded lips" },
  "ي": { ar: "من وسط اللسان والحنك", en: "middle of the tongue near the palate" },
};

const difficultArabicLetters = ["ح", "خ", "ع", "غ", "ق", "ص", "ض", "ط", "ظ", "ث", "ذ", "ر"];

function getPronunciationFocus(text: string, language: "en" | "ar") {
  const lettersInWord = difficultArabicLetters.filter((letter) => text.includes(letter)).slice(0, 2);
  if (!lettersInWord.length) return language === "ar" ? "الْفُصْحَى بِالتَّشْكِيلِ: اقْرَأْ بِبُطْءٍ" : "Fusha with full vowels: read slowly";
  const details = lettersInWord.map((letter) => `${letter} — ${arabicLetterMakhraj[letter][language]}`).join(" · ");
  return language === "ar" ? `مَخْرَجُ الْحَرْفِ: ${details}` : `Makhraj: ${details}`;
}

type InterfaceLanguage = "en" | "ar";

function getInitialLanguage(): InterfaceLanguage {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem("learningLanguage");
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    // Storage can be unavailable in some private browsing modes; fall through to device language.
  }
  const deviceLanguage = (window.navigator.languages?.[0] || window.navigator.language || "").toLowerCase();
  return deviceLanguage.startsWith("ar") ? "ar" : "en";
}

type VoiceGender = "male" | "female";

const femaleVoiceHints = ["female", "woman", "zira", "samantha", "salma", "hoda", "laila", "fatima", "amira", "hala"];
const maleVoiceHints = ["male", "man", "david", "majed", "maged", "tarik", "yousef", "hamed", "fred", "daniel", "khalid"];

const SPEECH_NOTICE_EVENT = "alf-baa-speech-notice";
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function notifySpeech(code: string | null) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string | null>(SPEECH_NOTICE_EVENT, { detail: code }));
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) cachedVoices = voices;
  return cachedVoices;
}

// Voices load asynchronously on phones (especially Android Chrome): the first
// getVoices() call often returns an empty list. Prime the cache on page load
// and keep it updated so a tap on a speaker button already knows the voices.
function primeSpeechVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  refreshVoices();
  if (!voicesListenerAttached) {
    voicesListenerAttached = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
  }
}

function pickVoiceForLanguage(language: "en" | "ar", gender: VoiceGender): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  // Never assign a voice from another language: phones silently drop an
  // Arabic utterance bound to an English voice (and vice versa).
  const langVoices = voices.filter((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith(language));
  if (!langVoices.length) return null;
  const hints = gender === "female" ? femaleVoiceHints : maleVoiceHints;
  const genderMatch = (pool: SpeechSynthesisVoice[]) =>
    pool.find((voice) => hints.some((hint) => hint && voice.name.toLowerCase().includes(hint)));
  if (language !== "ar") return genderMatch(langVoices) ?? langVoices[0];
  // Fusha first: ar-SA, then ar-EG, then any other Arabic voice; an ar-KW
  // voice is only a last resort so pronunciation is never silent, and the
  // utterance language always matches the chosen voice exactly.
  const fushaLocaleRank = (voice: SpeechSynthesisVoice) => {
    const locale = voice.lang.toLowerCase().replace("_", "-");
    if (locale.startsWith("ar-sa")) return 0;
    if (locale.startsWith("ar-eg")) return 1;
    if (locale.startsWith("ar-kw")) return 3;
    return 2;
  };
  for (const rank of [0, 1, 2, 3]) {
    const group = langVoices.filter((voice) => fushaLocaleRank(voice) === rank);
    if (group.length) return genderMatch(group) ?? group[0];
  }
  return langVoices[0];
}

function speakWithVoice(text: string, language: "en" | "ar", rate: number, gender: VoiceGender, forceNoVoice = false) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    notifySpeech("unsupported");
    return;
  }
  primeSpeechVoices();
  const synth = window.speechSynthesis;
  const voice = forceNoVoice ? null : pickVoiceForLanguage(language, gender);
  const voicesKnown = cachedVoices.length > 0;
  if (language === "ar" && voicesKnown && !voice) {
    // No Arabic voice installed: say so instead of failing silently. We
    // still attempt playback by language tag in case the device engine can
    // serve ar-SA on demand; onstart clears the notice if it works.
    notifySpeech("no-arabic-voice");
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice ? voice.lang : language === "ar" ? "ar-SA" : "en-US";
  utterance.rate = rate;
  utterance.pitch = 1;
  utterance.volume = 1;
  if (voice) utterance.voice = voice;
  // Keep a reference: some mobile browsers garbage-collect a live utterance
  // and stop speaking mid-word.
  activeUtterance = utterance;
  utterance.onstart = () => notifySpeech(null);
  utterance.onerror = (event) => {
    if (event.error === "interrupted" || event.error === "canceled") return;
    if (!forceNoVoice && voice) {
      // The explicit voice failed; retry once by language tag only.
      speakWithVoice(text, language, rate, gender, true);
      return;
    }
    notifySpeech(language === "ar" ? "no-arabic-voice" : "error");
  };
  synth.resume();
  if (synth.speaking || synth.pending) {
    // Cancel-then-speak in the same tick is dropped by Android Chrome;
    // give the engine a beat before starting the new utterance.
    synth.cancel();
    window.setTimeout(() => {
      synth.resume();
      synth.speak(utterance);
    }, 90);
  } else {
    synth.speak(utterance);
  }
}

// --- Embedded Arabic audio pack -------------------------------------------
// Arabic pronunciation must not depend on the phone having an Arabic
// text-to-speech voice: English worked on phones where Arabic was silent
// because only an English voice was installed. Every Arabic text spoken in
// the site has an embedded MP3 (see ../lib/arabicAudio); playback tries the
// embedded file first (from the downloaded pack in Cache Storage when the
// user saved it, otherwise straight from the site), then the device voice,
// then an online Arabic voice for any text outside the pack.
const ARABIC_AUDIO_CACHE = "arabic-audio-v5";
let activeAudio: HTMLAudioElement | null = null;
let activeAudioObjectUrl: string | null = null;

function stopActiveAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.removeAttribute("src");
    activeAudio = null;
  }
  if (activeAudioObjectUrl) {
    URL.revokeObjectURL(activeAudioObjectUrl);
    activeAudioObjectUrl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

async function playAudioSource(src: string, rate: number, objectUrl?: string): Promise<boolean> {
  stopActiveAudio();
  const audio = new Audio(src);
  audio.preload = "auto";
  // Embedded files are recorded at a natural pace; the slower rates used
  // for letters/examples map to a gentler playback speed without pitch shift.
  audio.playbackRate = Math.min(1, Math.max(0.7, rate / 0.82));
  (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
  activeAudio = audio;
  activeAudioObjectUrl = objectUrl ?? null;
  try {
    await audio.play();
    notifySpeech(null);
    return true;
  } catch {
    if (activeAudio === audio) stopActiveAudio();
    return false;
  }
}

async function playEmbeddedArabic(file: string, rate: number): Promise<boolean> {
  const url = `/audio/ar/${file}?v=5`;
  // Prefer the copy the user downloaded into this site's storage on the
  // phone, so pronunciation also works with no connection.
  try {
    if ("caches" in window) {
      const cache = await window.caches.open(ARABIC_AUDIO_CACHE);
      const cached = await cache.match(url);
      if (cached) {
        const blob = await cached.blob();
        const objectUrl = URL.createObjectURL(blob);
        return playAudioSource(objectUrl, rate, objectUrl);
      }
    }
  } catch {
    // Cache Storage can be unavailable (private mode); fall through to network.
  }
  return playAudioSource(url, rate);
}

async function playOnlineArabic(text: string, rate: number): Promise<boolean> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encodeURIComponent(text)}`;
  return playAudioSource(url, rate);
}

function hasArabicDeviceVoice(): boolean | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  return voices.some((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith("ar"));
}

async function downloadArabicAudioPack(onProgress: (done: number, total: number) => void): Promise<number> {
  if (!("caches" in window)) throw new Error("cache-storage-unavailable");
  const cache = await window.caches.open(ARABIC_AUDIO_CACHE);
  const urls = arabicAudioUrls;
  let done = 0;
  const batchSize = 8;
  for (let index = 0; index < urls.length; index += batchSize) {
    await Promise.all(
      urls.slice(index, index + batchSize).map(async (url) => {
        if (!(await cache.match(url))) await cache.add(url);
        done += 1;
        onProgress(done, urls.length);
      }),
    );
  }
  try {
    window.localStorage.setItem("arabicAudioPackDownloaded", "1");
  } catch {
    // The cached files themselves are the record; storage flag is a hint.
  }
  return done;
}

async function countDownloadedArabicAudio(): Promise<number> {
  if (!("caches" in window)) return 0;
  try {
    const cache = await window.caches.open(ARABIC_AUDIO_CACHE);
    const keys = await cache.keys();
    const paths = new Set(keys.map((request) => new URL(request.url).pathname));
    return arabicAudioUrls.filter((url) => paths.has(url)).length;
  } catch {
    return 0;
  }
}

function speakArabic(text: string, rate = 0.82, gender: VoiceGender = "female") {
  const file = arabicAudioFiles[text];
  if (file) {
    void playEmbeddedArabic(file, rate).then((played) => {
      if (!played) {
        // Embedded file unreachable (offline before downloading the pack):
        // fall back to the device voice, then the online Arabic voice.
        if (hasArabicDeviceVoice()) speakWithVoice(text, "ar", rate, gender);
        else void playOnlineArabic(text, rate).then((online) => {
          if (!online) notifySpeech("no-arabic-voice");
        });
      }
    });
    return;
  }
  // Text outside the embedded pack: device voice when present, otherwise
  // the online Arabic voice, so Arabic is never silent for lack of a
  // system voice while the phone is connected.
  primeSpeechVoices();
  if (hasArabicDeviceVoice()) {
    speakWithVoice(text, "ar", rate, gender);
  } else {
    void playOnlineArabic(text, rate).then((played) => {
      if (!played) speakWithVoice(text, "ar", rate, gender);
    });
  }
}

function speakText(text: string, language: "en" | "ar", rate = 0.82, gender: VoiceGender = "female") {
  if (language === "ar") speakArabic(text, rate, gender);
  else speakWithVoice(text, language, rate, gender);
}

function SectionLabel({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return <div className="mb-7 flex items-end justify-between gap-4"><div><p className="eyebrow mb-2">{eyebrow}</p><h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{children}</h2></div><div className="hidden h-px flex-1 bg-ink/10 sm:block" /></div>;
}

type SectionTab = "today" | "letters" | "words" | "drawing" | "math" | "play" | "progress";

function Home() {
  const [activeNav, setActiveNav] = useState(() => getInitialLanguage() === "ar" ? "الرئيسية" : "Home");
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<InterfaceLanguage>(getInitialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);
  const [learningTarget, setLearningTarget] = useState<"opposite" | "arabic" | "english">("opposite");
  // Simple home first: on open the visitor only sees "What do you want to
  // learn?" with big choice cards. Tabs and sections appear after choosing.
  const [showChooser, setShowChooser] = useState(true);
  const [libraryTab, setLibraryTab] = useState<"words" | "letters">("words");
  // One connected tab per job instead of one long page: today's lesson,
  // letters & makhraj, words & phrases, play & quiz, progress & settings.
  const [activeTab, setActiveTab] = useState<SectionTab>("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState(() => getInitialLanguage() === "ar" ? "الكل" : "All");
  const [selectedLetter, setSelectedLetter] = useState<LetterItem>(() => getInitialLanguage() === "en" ? letters[0] : englishLetters[0]);
  const [gameType, setGameType] = useState<"words" | "letters">("words");
  const [gameIndex, setGameIndex] = useState(() => Math.floor(Math.random() * matchCards.length));
  const [gameChoice, setGameChoice] = useState<string | null>(null);
  const [gameScore, setGameScore] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [progressData, setProgressData] = useState<LearningProgress>(() => {
    if (typeof window === "undefined") return { bestQuizScore: 0, quizAttempts: 0, reviewedWords: 0, lastSection: "top" };
    try {
      return { bestQuizScore: 0, quizAttempts: 0, reviewedWords: 0, lastSection: "top", ...JSON.parse(window.localStorage.getItem("learningProgress") || "{}") };
    } catch {
      return { bestQuizScore: 0, quizAttempts: 0, reviewedWords: 0, lastSection: "top" };
    }
  });
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => {
    if (typeof window === "undefined") return "female";
    return (window.localStorage.getItem("voiceGender") as VoiceGender) || "female";
  });
  const toggleVoiceGender = (gender: VoiceGender) => {
    setVoiceGender(gender);
    if (typeof window !== "undefined") window.localStorage.setItem("voiceGender", gender);
  };
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [arabicVoiceAvailable, setArabicVoiceAvailable] = useState<boolean | null>(null);
  const [audioPackState, setAudioPackState] = useState<"unknown" | "not-downloaded" | "downloading" | "downloaded" | "error">("unknown");
  const [audioPackProgress, setAudioPackProgress] = useState(0);
  const [audioPackDismissed, setAudioPackDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    try { return window.localStorage.getItem("arabicAudioPackDismissed") === "1"; } catch { return false; }
  });
  useEffect(() => {
    primeSpeechVoices();
    const onNotice = (event: Event) => setSpeechNotice((event as CustomEvent<string | null>).detail);
    window.addEventListener(SPEECH_NOTICE_EVENT, onNotice);
    const updateVoice = () => setArabicVoiceAvailable(hasArabicDeviceVoice());
    updateVoice();
    const voiceTimer = window.setTimeout(updateVoice, 1500);
    window.speechSynthesis?.addEventListener?.("voiceschanged", updateVoice);
    void countDownloadedArabicAudio().then((count) => {
      setAudioPackProgress(count);
      setAudioPackState(count >= arabicAudioUrls.length ? "downloaded" : "not-downloaded");
    });
    return () => {
      window.removeEventListener(SPEECH_NOTICE_EVENT, onNotice);
      window.clearTimeout(voiceTimer);
      window.speechSynthesis?.removeEventListener?.("voiceschanged", updateVoice);
    };
  }, []);
  const downloadAudioPack = async () => {
    setAudioPackState("downloading");
    setAudioPackProgress(0);
    try {
      await downloadArabicAudioPack((done) => setAudioPackProgress(done));
      setAudioPackState("downloaded");
      setSpeechNotice(null);
    } catch {
      setAudioPackState("error");
    }
  };
  const dismissAudioPack = () => {
    setAudioPackDismissed(true);
    try { window.localStorage.setItem("arabicAudioPackDismissed", "1"); } catch { /* private mode */ }
  };
  const saveProgress = (next: Partial<LearningProgress>) => {
    setProgressData((current) => {
      const updated = { ...current, ...next };
      if (typeof window !== "undefined") window.localStorage.setItem("learningProgress", JSON.stringify(updated));
      return updated;
    });
  };
  const activeVocabulary = learningTarget === "arabic" ? vocabulary : learningTarget === "english" ? englishVocabulary : language === "en" ? vocabulary : englishVocabulary;
  const activeLetters = learningTarget === "arabic" ? letters : learningTarget === "english" ? englishLetters : language === "en" ? letters : englishLetters;
  const learningLanguage = activeVocabulary === vocabulary ? "ar" : "en";
  const activeQuizQuestions = language === "ar" ? quizQuestions : englishQuizQuestions;
  const question = activeQuizQuestions[quizIndex];
  const categories = [language === "ar" ? "الكل" : "All", ...Array.from(new Set(activeVocabulary.map((item) => item.category)))];
  const filteredWords = useMemo(() => activeVocabulary.filter((item) => {
    const query = searchTerm.toLowerCase();
    const matchesQuery = !query || item.arabic.includes(searchTerm) || item.meaning.toLowerCase().includes(query) || item.transliteration.toLowerCase().includes(query);
    return matchesQuery && (category === "All" || category === "الكل" || item.category === category);
  }), [searchTerm, category, language, learningTarget]);
  const progress = ((quizIndex + (completed ? 1 : 0)) / activeQuizQuestions.length) * 100;

  const switchLanguage = (next: "en" | "ar") => { setLanguage(next); if (typeof window !== "undefined") window.localStorage.setItem("learningLanguage", next); setLearningTarget("opposite"); setQuizIndex(0); setSelectedAnswer(null); setCompleted(false); setCategory(next === "ar" ? "الكل" : "All"); setSelectedLetter(next === "en" ? letters[0] : englishLetters[0]); };
  const switchLearningTarget = (target: "opposite" | "arabic" | "english") => { setLearningTarget(target); setCategory(language === "ar" ? "الكل" : "All"); setSelectedLetter(target === "english" || (target === "opposite" && language === "ar") ? englishLetters[0] : letters[0]); setQuizIndex(0); setSelectedAnswer(null); setCompleted(false); };
  // Phone/browser back must return home, not leave the app: the home
  // chooser is the base history entry and exactly one section entry sits
  // above it. Switching sections replaces that entry instead of stacking,
  // so back from any section lands on home, and back from home is the
  // natural exit. Forward after back reopens the section.
  const languageRef = useRef(language);
  languageRef.current = language;
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = window.location.pathname + window.location.search + window.location.hash;
    const state = window.history.state as { alfBaa?: string; tab?: SectionTab } | null;
    if (!state?.alfBaa) {
      window.history.replaceState({ alfBaa: "home" }, "", url);
    } else if (state.alfBaa === "section" && state.tab) {
      // Refresh inside a section: restore it instead of flashing home.
      setShowChooser(false);
      setActiveTab(state.tab);
      if (state.tab === "letters") setLibraryTab("letters");
      if (state.tab === "words") setLibraryTab("words");
      setActiveNav(state.tab);
    }
    const onPopState = (event: PopStateEvent) => {
      const next = event.state as { alfBaa?: string; tab?: SectionTab } | null;
      setMobileMenuOpen(false);
      if (next?.alfBaa === "section" && next.tab) {
        setShowChooser(false);
        setActiveTab(next.tab);
        if (next.tab === "letters") setLibraryTab("letters");
        if (next.tab === "words") setLibraryTab("words");
        setActiveNav(next.tab);
      } else {
        setShowChooser(true);
        setActiveNav(languageRef.current === "ar" ? "الرئيسية" : "Home");
      }
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const goHome = () => {
    setMobileMenuOpen(false);
    const state = typeof window !== "undefined"
      ? (window.history.state as { alfBaa?: string } | null)
      : null;
    if (!showChooser && state?.alfBaa === "section") {
      // Same path as the phone back button: popstate shows home.
      window.history.back();
      return;
    }
    setShowChooser(true);
    setActiveNav(language === "ar" ? "الرئيسية" : "Home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goToTab = (tab: SectionTab, label?: string) => {
    setShowChooser(false);
    setActiveTab(tab);
    if (tab === "letters") setLibraryTab("letters");
    if (tab === "words") setLibraryTab("words");
    setActiveNav(label ?? tab);
    setMobileMenuOpen(false);
    saveProgress({ lastSection: tab });
    try {
      const url = window.location.pathname + window.location.search + window.location.hash;
      const state = window.history.state as { alfBaa?: string; tab?: SectionTab } | null;
      if (state?.alfBaa === "section") {
        if (state.tab !== tab) window.history.replaceState({ alfBaa: "section", tab }, "", url);
      } else {
        window.history.pushState({ alfBaa: "section", tab }, "", url);
      }
    } catch {
      // History can be unavailable in rare embedded contexts; navigation
      // inside the app still works without it.
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const scrollTo = (id: string, label: string) => {
    if (id === "top" || id === "home") { goHome(); return; }
    const tabBySection: Record<string, SectionTab> = {
      top: "today", daily: "today", today: "today",
      letters: "letters",
      library: libraryTab === "letters" ? "letters" : "words", words: "words", practice: "words",
      games: "play", quiz: "play", play: "play",
      progress: "progress",
    };
    goToTab(tabBySection[id] ?? "today", label);
  };
  const hasProgress = progressData.reviewedWords > 0 || progressData.bestQuizScore > 0 || progressData.quizAttempts > 0;
  const lastTab = (["today", "letters", "words", "drawing", "math", "play", "progress"].includes(progressData.lastSection) ? progressData.lastSection : "today") as SectionTab;
  const chooseLearning = (choice: "arabic" | "english" | "drawing" | "math" | "play") => {
    if (choice === "arabic") { switchLearningTarget("arabic"); goToTab("today", language === "ar" ? "العربية" : "Arabic"); return; }
    if (choice === "english") { switchLearningTarget("english"); goToTab("words", language === "ar" ? "الإنجليزية" : "English"); return; }
    goToTab(choice);
  };
  const markWordReviewed = () => saveProgress({ reviewedWords: progressData.reviewedWords + 1 });
  const chooseAnswer = (answer: string) => { if (selectedAnswer) return; setSelectedAnswer(answer); if (answer === question.answer) setScore((current) => current + 1); };
  const chooseGameOption = (choice: string) => { if (gameChoice) return; setGameChoice(choice); if (choice === (gameType === "words" ? matchCards[gameIndex].word : matchCards[gameIndex].letter)) setGameScore((current) => current + 1); };
  const nextGameCard = () => { setGameIndex((current) => (current + 1) % matchCards.length); setGameChoice(null); };
  const resetGame = () => { setGameIndex(Math.floor(Math.random() * matchCards.length)); setGameChoice(null); setGameScore(0); };
  const nextQuestion = () => { if (quizIndex === activeQuizQuestions.length - 1) { setCompleted(true); saveProgress({ bestQuizScore: Math.max(progressData.bestQuizScore, score), quizAttempts: progressData.quizAttempts + 1 }); return; } setQuizIndex((current) => current + 1); setSelectedAnswer(null); };
  const normalizeForLetter = (text: string) => {
    const stripped = text.replace(/[\u064B-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
    return stripped.startsWith("ال") && stripped.length > 3 ? stripped.slice(2) : stripped;
  };
  const relatedLetterWords = activeVocabulary
    .filter((item) => normalizeForLetter(item.arabic).charAt(0).toLowerCase() === normalizeForLetter(selectedLetter.letter).charAt(0).toLowerCase())
    .slice(0, 6);
  const resetQuiz = () => { setQuizIndex(Math.floor(Math.random() * activeQuizQuestions.length)); setSelectedAnswer(null); setScore(0); setCompleted(false); };

  return (
    <div dir={language === "ar" ? "rtl" : "ltr"} className="min-h-screen overflow-x-hidden bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-xl"><div className="container flex h-[74px] items-center justify-between gap-6">
        <button className="flex items-center gap-3 text-right" onClick={goHome} aria-label={language === "ar" ? "العودة إلى الرئيسية" : "Back to home"}><span className="brand-logo"><img className="brand-icon-image" src="/icon-192.png" alt="ألف باء" /><span><span className="brand-wordmark">ألف باء</span><span className="brand-subtitle block" dir="ltr">Arabic for Beginners</span></span></span></button>
        {!showChooser && <nav className="hidden items-center gap-7 text-sm font-bold text-ink/55 md:flex" aria-label="Main navigation"><button onClick={goHome} className="nav-link">{language === "ar" ? "الرئيسية" : "Home"}</button>{(language === "ar" ? [["today", "درس اليوم"], ["letters", "الحروف"], ["words", "الكلمات"], ["drawing", "الرسم"], ["math", "الحساب"], ["play", "اللعب والاختبار"], ["progress", "التقدم"]] : [["today", "Today"], ["letters", "Letters"], ["words", "Words"], ["drawing", "Drawing"], ["math", "Maths"], ["play", "Play & quiz"], ["progress", "Progress"]]).map(([id, label]) => <button key={label} onClick={() => scrollTo(id, label)} className={`nav-link ${activeNav === label ? "is-active" : ""}`}>{label}</button>)}</nav>}
        <div className="flex items-center gap-2"><button type="button" onClick={toggleTheme} className="icon-button" aria-label={language === "ar" ? (theme === "dark" ? "الوضع النهاري" : "الوضع الليلي") : (theme === "dark" ? "Light mode" : "Dark mode")} aria-pressed={theme === "dark"}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button><ShareAppButton language={language} /><div className="language-switch" role="group" aria-label="Choose language"><button onClick={() => switchLanguage("en")} className={language === "en" ? "is-selected" : ""}>EN</button><button onClick={() => switchLanguage("ar")} className={language === "ar" ? "is-selected" : ""}>ع</button></div>{!showChooser && <button className="button-ghost hidden sm:flex" onClick={() => scrollTo("quiz", "Practice")}>{language === "ar" ? "ابدأ درسًا سريعًا" : "Start a quick lesson"} <ArrowLeft size={16} /></button>}{!showChooser && <button className="icon-button md:hidden" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={language === "ar" ? "فتح قائمة التنقل" : "Open navigation menu"} aria-expanded={mobileMenuOpen}>{mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}</button>}</div>
      </div>{mobileMenuOpen && <nav className="container border-t border-ink/10 bg-paper py-3 md:hidden" aria-label={language === "ar" ? "التنقل الرئيسي" : "Main navigation"}><button onClick={goHome} className="block w-full rounded-xl px-4 py-3 text-right text-sm font-bold text-ink hover:bg-ink/5">{language === "ar" ? "🏠 الرئيسية" : "🏠 Home"}</button>{(language === "ar" ? [["today", "درس اليوم"], ["letters", "الحروف ومخارجها"], ["words", "الكلمات والعبارات"], ["drawing", "تعلّم الرسم"], ["math", "تعلّم الحساب"], ["play", "اللعب والاختبار"], ["progress", "التقدم والإعدادات"]] : [["today", "Today’s lesson"], ["letters", "Letters & makhraj"], ["words", "Words & phrases"], ["play", "Play & quiz"], ["progress", "Progress & settings"]]).map(([id, label]) => <button key={id} onClick={() => scrollTo(id, label)} className="block w-full rounded-xl px-4 py-3 text-right text-sm font-bold text-ink hover:bg-ink/5">{label}</button>)}</nav>}</header>

      {speechNotice && <div role="alert" className="container pt-4"><div className="flex items-start justify-between gap-3 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm font-bold leading-6 text-ink"><span>{language === "ar" ? "تعذّر تشغيل النطق العربي الآن. النطق مدمج في الموقع ولا يحتاج صوتاً عربياً في هاتفك: تحقق من الاتصال، أو نزّل الصوت العربي ليُحفظ داخل الموقع على هاتفك ويعمل دون اتصال." : "Arabic pronunciation could not play just now. It is embedded in this site and needs no Arabic voice on your phone: check your connection, or download the Arabic audio so it is saved inside this site on your phone and works offline."}</span><span className="flex shrink-0 items-center gap-2">{audioPackState !== "downloaded" && <button className="button-ghost" onClick={() => void downloadAudioPack()} disabled={audioPackState === "downloading"}>{audioPackState === "downloading" ? `${audioPackProgress}/${arabicAudioUrls.length}` : language === "ar" ? "تنزيل الصوت العربي" : "Download Arabic audio"}</button>}<button className="icon-button shrink-0" onClick={() => setSpeechNotice(null)} aria-label={language === "ar" ? "إغلاق" : "Close"}><X size={16} /></button></span></div></div>}

      {!showChooser && audioPackState !== "unknown" && !audioPackDismissed && (arabicVoiceAvailable === false || audioPackState !== "downloaded") && <div className="container pt-4"><div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm font-bold leading-6 text-ink"><span className="min-w-0 flex-1">{audioPackState === "downloaded" ? (language === "ar" ? "حُفظ الصوت العربي داخل الموقع على هاتفك، وسيعمل النطق دون اتصال." : "Arabic audio is saved inside this site on your phone, and pronunciation will work offline.") : language === "ar" ? "الصوت العربي مدمج في الموقع ويعمل حتى لو لم يوجد صوت عربي في هاتفك. نزّله ليُحفظ داخل الموقع على هاتفك ويعمل دون اتصال. ملاحظة: هذا لا يثبّت صوتاً في نظام الهاتف؛ لتثبيت صوت نظام افتح الإعدادات ← تحويل النص إلى كلام ← تثبيت بيانات الصوت العربي." : "Arabic audio is embedded in this site and works even if your phone has no Arabic voice. Download it to save it inside this site on your phone for offline use. Note: this does not install a system voice; for that, open Settings → Text-to-speech → install Arabic voice data."}{audioPackState === "error" && <span className="block text-coral">{language === "ar" ? "تعذّر التنزيل الآن، تحقق من الاتصال وحاول مجدداً." : "Download failed just now; check your connection and try again."}</span>}</span><span className="flex shrink-0 items-center gap-2">{audioPackState !== "downloaded" && <button className="button-primary" onClick={() => void downloadAudioPack()} disabled={audioPackState === "downloading"}>{audioPackState === "downloading" ? `${language === "ar" ? "جارٍ التنزيل" : "Downloading"} ${audioPackProgress}/${arabicAudioUrls.length}` : language === "ar" ? "تنزيل الصوت العربي" : "Download Arabic audio"}</button>}<button className="icon-button shrink-0" onClick={dismissAudioPack} aria-label={language === "ar" ? "إغلاق" : "Close"}><X size={16} /></button></span></div></div>}

            {!showChooser && <nav className="main-tabs" role="tablist" aria-label={language === "ar" ? "أقسام الموقع" : "Site sections"}>
        <div className="container main-tabs-inner">
          <button role="tab" aria-selected={false} className="main-tab" onClick={goHome}><span aria-hidden="true">🏠</span><span>{language === "ar" ? "الرئيسية" : "Home"}</span></button>
          {([
            ["today", language === "ar" ? "درس اليوم" : "Today", <PlayCircle key="i" size={17} />],
            ["letters", language === "ar" ? "الحروف ومخارجها" : "Letters", <span key="i" className="main-tab-letters">أ ب ت</span>],
            ["words", language === "ar" ? "الكلمات والعبارات" : "Words", <BookOpen key="i" size={17} />],
            ["drawing", language === "ar" ? "تعلّم الرسم" : "Drawing", <Palette key="i" size={17} />],
            ["math", language === "ar" ? "تعلّم الحساب" : "Maths", <Calculator key="i" size={17} />],
            ["play", language === "ar" ? "اللعب والاختبار" : "Play & quiz", <Sparkles key="i" size={17} />],
            ["progress", language === "ar" ? "التقدم والإعدادات" : "Progress", <Trophy key="i" size={17} />],
          ] as const).map(([tab, label, icon]) => (
            <button key={tab} role="tab" aria-selected={activeTab === tab} className={`main-tab ${activeTab === tab ? "is-active" : ""}`} onClick={() => goToTab(tab, label)}>{icon}<span>{label}</span></button>
          ))}
        </div>
      </nav>}

      <main id="top">{showChooser ? <section className="container chooser-wrap" aria-label={language === "ar" ? "اختر ما تريد تعلمه" : "Choose what to learn"}>
          <p className="chooser-greeting">{hasProgress ? (language === "ar" ? "👋 مرحباً بعودتك" : "👋 Welcome back") : (language === "ar" ? "👋 مرحباً بك في ألف باء" : "👋 Welcome to Alif Baa")}</p>
          <h1 className="chooser-title">{language === "ar" ? "ماذا تريد أن تتعلم؟" : "What do you want to learn?"}</h1>
          {hasProgress && <button type="button" className="chooser-continue" onClick={() => goToTab(lastTab)}><PlayCircle size={20} />{language === "ar" ? "تابِع من حيث توقفت" : "Continue where you left off"}</button>}
          <div className="chooser-grid">
            <button type="button" className="chooser-card chooser-arabic" onClick={() => chooseLearning("arabic")}><span className="chooser-icon" aria-hidden="true">أ ب</span><span className="chooser-card-title">{language === "ar" ? "العربية" : "Arabic"}</span></button>
            <button type="button" className="chooser-card chooser-english" onClick={() => chooseLearning("english")}><span className="chooser-icon" dir="ltr" aria-hidden="true">Aa</span><span className="chooser-card-title">{language === "ar" ? "الإنجليزية" : "English"}</span></button>
            <button type="button" className="chooser-card chooser-today" onClick={() => { switchLearningTarget("arabic"); goToTab("today", language === "ar" ? "درس اليوم" : "Today’s lesson"); }}><span className="chooser-icon" aria-hidden="true"><PlayCircle size={30} /></span><span className="chooser-card-title">{language === "ar" ? "درس اليوم" : "Today’s lesson"}</span></button>
            <button type="button" className="chooser-card chooser-letters" onClick={() => goToTab("letters", language === "ar" ? "الحروف ومخارجها" : "Letters")}><span className="chooser-icon" aria-hidden="true">أ ب ت</span><span className="chooser-card-title">{language === "ar" ? "الحروف ومخارجها" : "Letters"}</span></button>
            <button type="button" className="chooser-card chooser-words" onClick={() => goToTab("words", language === "ar" ? "الكلمات والعبارات" : "Words")}><span className="chooser-icon" aria-hidden="true"><BookOpen size={30} /></span><span className="chooser-card-title">{language === "ar" ? "الكلمات والعبارات" : "Words & phrases"}</span></button>
            <button type="button" className="chooser-card chooser-drawing" onClick={() => chooseLearning("drawing")}><span className="chooser-icon" aria-hidden="true"><Palette size={30} /></span><span className="chooser-card-title">{language === "ar" ? "الرسم" : "Drawing"}</span></button>
            <button type="button" className="chooser-card chooser-math" onClick={() => chooseLearning("math")}><span className="chooser-icon" aria-hidden="true"><Calculator size={30} /></span><span className="chooser-card-title">{language === "ar" ? "الحساب" : "Maths"}</span></button>
            <button type="button" className="chooser-card chooser-play" onClick={() => chooseLearning("play")}><span className="chooser-icon" aria-hidden="true"><Sparkles size={30} /></span><span className="chooser-card-title">{language === "ar" ? "اللعب والاختبار" : "Play & quiz"}</span></button>
            <button type="button" className="chooser-card chooser-progress" onClick={() => goToTab("progress", language === "ar" ? "التقدم والإعدادات" : "Progress")}><span className="chooser-icon" aria-hidden="true"><Trophy size={30} /></span><span className="chooser-card-title">{language === "ar" ? "التقدم والإعدادات" : "Progress & settings"}</span></button>
          </div>
          <p className="chooser-tools-label">{language === "ar" ? "المهمات والرئيسيات" : "Main tasks & tools"}</p>
          <div className="chooser-tools">
            <button type="button" className="chooser-tool" onClick={() => void downloadAudioPack()} disabled={audioPackState === "downloading" || audioPackState === "downloaded"} aria-label={language === "ar" ? "تنزيل الصوت العربي وحفظه على الهاتف" : "Download Arabic audio and save it on your phone"}><Download size={18} /><span>{audioPackState === "downloaded" ? (language === "ar" ? "الصوت العربي محفوظ ✓" : "Arabic audio saved ✓") : audioPackState === "downloading" ? `${language === "ar" ? "جارٍ التنزيل" : "Downloading"} ${audioPackProgress}/${arabicAudioUrls.length}` : language === "ar" ? "تنزيل الصوت العربي" : "Download Arabic audio"}</span></button>
            <ShareAppButton language={language} className="chooser-tool" showLabel />
            <button type="button" className="chooser-tool" onClick={toggleTheme} aria-pressed={theme === "dark"}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}<span>{language === "ar" ? (theme === "dark" ? "الوضع النهاري" : "الوضع الليلي") : theme === "dark" ? "Light mode" : "Dark mode"}</span></button>
            <button type="button" className="chooser-tool" onClick={() => switchLanguage(language === "ar" ? "en" : "ar")} aria-label={language === "ar" ? "لغة الواجهة: التبديل إلى الإنجليزية" : "Interface language: switch to Arabic"}><Globe size={18} /><span>{language === "ar" ? "اللغة · English" : "Language · العربية"}</span></button>
          </div>
        </section> : <>{activeTab === "today" && <><div className="pt-8 sm:pt-12"><DailyLesson
          language={language}
          vocabulary={vocabulary}
          onSpeak={(text) => { speakArabic(text, 0.82, voiceGender); markWordReviewed(); }}
          pronunciationFocus={(text) => getPronunciationFocus(text, language)}
        /></div></>}

        {(activeTab === "words" || activeTab === "letters") && <section id="library" className="container scroll-mt-24 pb-20 sm:pb-28"><SectionLabel eyebrow="01 / Learning library">{language === "ar" ? "الكلمات والحروف ببساطة" : "Words and letters, made simple"}</SectionLabel><div className="mb-8 flex flex-col gap-4 rounded-3xl border border-ink/10 bg-white/60 p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between"><div className="flex rounded-2xl bg-ink/5 p-1" role="tablist" aria-label="Learning library"><button dir={language === "ar" ? "rtl" : "ltr"} onClick={() => goToTab("words")} className={`library-tab ${libraryTab === "words" ? "is-active" : ""}`} role="tab" aria-selected={libraryTab === "words"}><BookOpen size={16} className="library-tab-icon" /><span>{language === "ar" ? "كلمات أساسية" : "Essential words"}</span></button><button dir={language === "ar" ? "rtl" : "ltr"} onClick={() => goToTab("letters")} className={`library-tab ${libraryTab === "letters" ? "is-active" : ""}`} role="tab" aria-selected={libraryTab === "letters"}><span className="library-tab-letters">أ ب ت</span><span>{language === "ar" ? "الحروف والأصوات" : "Letters & sounds"}</span></button></div>{language === "ar" && <button onClick={() => switchLearningTarget(learningTarget === "arabic" ? "opposite" : "arabic")} className={`target-switch ${learningTarget === "arabic" ? "is-active" : ""}`}><Sparkles size={15} /> {learningTarget === "arabic" ? "العودة إلى تعليم الإنجليزية" : "تعليم العربية للأطفال"}</button>}{libraryTab === "words" && <label className="flex min-w-0 items-center gap-2 rounded-xl border border-ink/10 bg-paper px-3 py-2 text-sm"><Search size={16} className="text-ink/40" /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder={language === "ar" ? "ابحث عن كلمة..." : "Search words..."} className="min-w-0 bg-transparent outline-none placeholder:text-ink/35" aria-label={language === "ar" ? "البحث عن كلمات" : "Search words"} /></label>}<div className="flex items-center gap-1 rounded-xl border border-ink/10 bg-paper p-1 text-xs font-extrabold" role="group" aria-label={language === "ar" ? "اختيار نوع الصوت" : "Voice type"}><button type="button" onClick={() => toggleVoiceGender("female")} className={`rounded-lg px-3 py-1.5 transition-colors ${voiceGender === "female" ? "bg-coral text-white" : "text-ink/50"}`}>{language === "ar" ? "👩 امرأة" : "👩 Female"}</button><button type="button" onClick={() => toggleVoiceGender("male")} className={`rounded-lg px-3 py-1.5 transition-colors ${voiceGender === "male" ? "bg-coral text-white" : "text-ink/50"}`}>{language === "ar" ? "👨 رجل" : "👨 Male"}</button></div></div>
          {libraryTab === "words" ? <><div className="mb-5 flex gap-2 overflow-x-auto pb-1">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`category-filter ${category === item ? "is-active" : ""}`}>{language === "ar" && item !== "الكل" ? (categoryTranslations[item] ?? item) : item}</button>)}</div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filteredWords.map((item, index) => <article key={item.arabic} className={`vocab-card color-${item.color}`}><div className="flex items-center justify-between gap-2"><span className="mini-number">{String(index + 1).padStart(2, "0")}</span><button className="audio-button" onClick={() => { speakText(item.arabic, learningLanguage, 0.82, voiceGender); markWordReviewed(); }} aria-label={`Listen to ${item.arabic}`}><Volume2 size={16} /></button></div><div className="mt-8">{item.image && <p className="mb-2 text-4xl leading-none" aria-hidden="true">{item.image}</p>}<p className="arabic-word">{item.arabic}</p><p className="mt-2 text-xs font-bold tracking-wide text-ink/48" dir="ltr">{item.transliteration}</p></div><div className="mt-7 border-t border-ink/10 pt-4"><span className="text-[10px] font-extrabold uppercase tracking-wider text-ink/40">{item.category}</span><p className="mt-1 font-bold text-ink">{item.meaning}</p><p className="mt-2 text-xs leading-6 text-ink/55">{item.example}</p><p className="mt-2 text-[11px] font-bold leading-5 text-ink/45">{getPronunciationFocus(learningLanguage === "ar" ? item.arabic : item.meaning, language)}</p></div></article>)}</div>{filteredWords.length === 0 && <div className="rounded-2xl bg-ink/5 p-8 text-center text-sm font-bold text-ink/55">No words found. Try another search.</div>}</> : <div className="grid gap-7 lg:grid-cols-[1.2fr_.8fr] lg:items-start"><div><div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-extrabold text-ink">{learningLanguage === "ar" ? (language === "ar" ? "الحروف العربية الـ28 ومخارجها" : "The 28 Arabic letters and their makhraj") : (language === "ar" ? "الأبجدية الإنجليزية" : "The English alphabet")}</p><p className="mt-1 text-xs text-ink/50">{learningLanguage === "ar" ? (language === "ar" ? "اضغط على الحرف لينطق فوراً في مكانه، ثم انزل أسفل لترى مخرجه والكلمات المرتبطة به وتنطقها بالنقر." : "Tap a letter to hear it right away, then scroll down for its makhraj and related words to tap and hear.") : (language === "ar" ? "اضغط على الحرف لينطق فوراً، ثم انزل أسفل للكلمات المرتبطة به." : "Tap a letter to hear it right away, then scroll down for its related words.")}</p></div><span className="rounded-full bg-sage/15 px-3 py-1 text-xs font-extrabold text-sage">{language === "ar" ? "مناسب للأطفال" : "Child-friendly"}</span></div><div className="grid grid-cols-4 gap-2 sm:grid-cols-7">{activeLetters.map((item) => <button key={item.letter} onClick={() => { setSelectedLetter(item); speakText(item.letter, learningLanguage, 0.68, voiceGender); }} aria-pressed={selectedLetter.letter === item.letter} className={`letter-tile color-${item.color} ${selectedLetter.letter === item.letter ? "is-selected" : ""}`} aria-label={`Learn ${item.name}`}><span>{item.letter}</span><small>{item.name}</small></button>)}</div></div><article className={`letter-detail color-${selectedLetter.color}`}><div className="flex items-start justify-between gap-3"><div><p className="eyebrow mb-2">Letter of the moment</p><h3 className="font-display text-2xl font-extrabold text-ink">{selectedLetter.name}</h3></div><button className="audio-button large" onClick={() => speakText(selectedLetter.letter, learningLanguage, 0.68, voiceGender)} aria-label={`Hear ${selectedLetter.name}`}><Headphones size={19} /></button></div><div className="my-4 flex items-center gap-5"><span className="letter-big">{selectedLetter.letter}</span><div><p className="text-xs font-bold uppercase tracking-wider text-ink/45">Sound</p><p className="mt-1 text-lg font-extrabold text-ink">{selectedLetter.sound}</p></div></div>{learningLanguage === "ar" && arabicLetterMakhraj[selectedLetter.letter] && <p className="mb-4 rounded-2xl bg-white/65 p-4 text-sm font-bold leading-6 text-ink/70">{language === "ar" ? "مخرج الحرف: " : "Makhraj: "}{arabicLetterMakhraj[selectedLetter.letter][language]}</p>}<div className="rounded-2xl bg-white/65 p-4"><p className="text-xs font-bold text-ink/45">{language === "ar" ? "جرّب هذه الكلمة" : "Try this word"}</p><p className="mt-1 font-display text-3xl font-extrabold text-ink">{selectedLetter.example}</p><p className="text-sm font-bold text-ink/55">{selectedLetter.exampleMeaning}</p><button className="mt-3 flex items-center gap-2 text-xs font-extrabold text-sage" onClick={() => speakText(selectedLetter.example, learningLanguage, 0.7, voiceGender)}><Volume2 size={14} /> {language === "ar" ? "استمع إلى المثال" : "Hear the example"}</button></div><div className="mt-4"><p className="text-xs font-extrabold text-ink/50">{language === "ar" ? `كلمات مرتبطة بحرف «${selectedLetter.letter}» — انقر أي كلمة لتنطق` : `Words with the letter “${selectedLetter.letter}” — tap any word to hear it`}</p>{relatedLetterWords.length > 0 ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{relatedLetterWords.map((item) => <button key={item.arabic} type="button" className="related-word" onClick={() => { speakText(item.arabic, learningLanguage, 0.82, voiceGender); markWordReviewed(); }} aria-label={`${language === "ar" ? "استمع إلى" : "Listen to"} ${item.arabic}`}><span className="min-w-0 text-right"><span className="block truncate font-display text-xl font-extrabold text-ink">{item.arabic}</span><span className="block truncate text-xs font-bold text-ink/50">{item.meaning}</span></span><Volume2 size={17} className="shrink-0" /></button>)}</div> : <p className="mt-2 text-xs font-bold leading-6 text-ink/50">{language === "ar" ? "ابدأ بكلمة المثال أعلاه وانقرها لتنطق." : "Start with the example word above and tap it to hear it."}</p>}</div></article></div>}
        </section>}

        {activeTab === "drawing" && <DrawingSection language={language} />}
        {activeTab === "math" && <MathSection language={language} speakArabic={(text) => speakArabic(text, 0.82, voiceGender)} speakEnglish={(text) => speakText(text, "en", 0.82, voiceGender)} />}
        {activeTab === "play" && <section id="games" className="container scroll-mt-24 pb-20 sm:pb-28">
          <SectionLabel eyebrow="02 / Play and learn">Match, listen, and smile</SectionLabel>
          <div className="game-shell">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div><span className="game-kicker"><Sparkles size={14} /> Learning game</span><h2 className="mt-3 font-display text-3xl font-extrabold text-paper sm:text-4xl">{language === "ar" ? "هل تستطيع إيجاد المطابقة؟" : "Can you find the match?"}</h2><p className="mt-2 max-w-xl text-sm leading-7 text-paper/60">{language === "ar" ? "انظر إلى الصورة، اختر المطابقة العربية، واستمع إلى الكلمة. طريقة ممتعة للتعلم باللعب." : "Look at the picture, choose the Arabic match, and listen to the word. A friendly way to learn through play."}</p></div>
              <div className="flex items-center gap-3"><span className="game-score">{language === "ar" ? "النتيجة" : "Score"} <strong>{gameScore}/{matchCards.length}</strong></span><button className="quiz-reset" onClick={resetGame}><RotateCcw size={14} /> {language === "ar" ? "إعادة اللعب" : "Restart"}</button></div>
            </div>
            <div className="mt-7 flex flex-wrap gap-2"><button onClick={() => { setGameType("words"); resetGame(); }} className={`game-tab ${gameType === "words" ? "is-active" : ""}`}>{language === "ar" ? "طابق الكلمة" : "Match the word"}</button><button onClick={() => { setGameType("letters"); resetGame(); }} className={`game-tab ${gameType === "letters" ? "is-active" : ""}`}>{language === "ar" ? "طابق الحرف الأول" : "Match the first letter"}</button></div>
            <div className="mt-8 grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
              <div className="game-picture-card"><img src={matchCards[gameIndex].image} alt={matchCards[gameIndex].meaning} /><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-ink/50">{language === "ar" ? `الصورة ${gameIndex + 1} من ${matchCards.length}` : `Picture ${gameIndex + 1} of ${matchCards.length}`}</span><button className="audio-button" onClick={() => speakArabic(matchCards[gameIndex].word, 0.82, voiceGender)} aria-label="استمع إلى الإجابة"><Volume2 size={16} /></button></div></div>
              <div><p className="text-xs font-extrabold uppercase tracking-wider text-saffron">{gameType === "words" ? (language === "ar" ? "ما الكلمة العربية المناسبة؟" : "Which Arabic word is this?") : (language === "ar" ? "ما الحرف الذي تبدأ به الكلمة؟" : "Which letter starts this word?")}</p><p className="mt-3 font-display text-2xl font-extrabold text-paper">{gameType === "words" ? (language === "ar" ? `إنها ${matchCards[gameIndex].meaning}.` : `It is a ${matchCards[gameIndex].meaning}.`) : (language === "ar" ? `تبدأ كلمة ${matchCards[gameIndex].meaning} بـ…` : `The ${matchCards[gameIndex].meaning} begins with…`)}</p><div className="mt-5 grid grid-cols-2 gap-3">{(gameType === "words" ? matchCards[gameIndex].choices : getLetterChoices(matchCards[gameIndex])).map((choice) => { const correct = gameType === "words" ? choice === matchCards[gameIndex].word : choice === matchCards[gameIndex].letter; const picked = gameChoice === choice; return <button key={choice} onClick={() => chooseGameOption(choice)} className={`game-option ${picked && correct ? "correct" : ""} ${picked && !correct ? "wrong" : ""} ${gameChoice && correct ? "correct" : ""}`}><span>{choice}</span>{gameChoice && correct && <Check size={17} />}{picked && !correct && <X size={17} />}</button>; })}</div>{gameChoice && <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className={`text-sm font-extrabold ${((gameType === "words" ? gameChoice === matchCards[gameIndex].word : gameChoice === matchCards[gameIndex].letter)) ? "text-sage" : "text-coral"}`}>{((gameType === "words" ? gameChoice === matchCards[gameIndex].word : gameChoice === matchCards[gameIndex].letter)) ? (language === "ar" ? "رائع! وجدت الإجابة." : "Amazing! You found it.") : (language === "ar" ? `الإجابة هي ${gameType === "words" ? matchCards[gameIndex].word : matchCards[gameIndex].letter}.` : `The answer is ${gameType === "words" ? matchCards[gameIndex].word : matchCards[gameIndex].letter}.`)}</p><button className="button-primary" onClick={nextGameCard}>{language === "ar" ? "البطاقة التالية" : "Next card"} <ArrowLeft size={16} /></button></div>}</div>
            </div>
          </div>
        </section>}

        {activeTab === "words" && <section id="practice" className="border-y border-ink/10 bg-cream scroll-mt-24"><div className="container grid gap-10 py-20 sm:py-24 lg:grid-cols-[.72fr_1.28fr] lg:items-start"><div className="lg:sticky lg:top-28"><p className="eyebrow mb-3">{language === "ar" ? "02 / طريقة التعلم" : "02 / How to learn"}</p><h2 className="font-display max-w-sm text-4xl font-bold leading-tight text-ink sm:text-5xl">{language === "ar" ? <>استمع، جرّب،<br /><span className="text-coral">ثم تذكّر.</span></> : <>Listen, try,<br /><span className="text-coral">then remember.</span></>}</h2><p className="mt-5 max-w-sm text-sm leading-7 text-ink/58">{language === "ar" ? "كل كلمة تنتقل بك من المعنى إلى الاستخدام الحقيقي. اضغط على السماعة ثم كرر بصوت عالٍ." : "Every word takes you from meaning to real use. Tap the speaker, then repeat it out loud."}</p><div className="mt-8 rounded-2xl border border-ink/10 bg-paper p-5 shadow-soft"><div className="flex items-start gap-3"><span className="rounded-xl bg-saffron/20 p-2 text-[#9b761e]"><Lightbulb size={18} /></span><div><p className="text-sm font-bold">{language === "ar" ? "نصيحة للأطفال" : "A tip for children"}</p><p className="mt-1 text-xs leading-6 text-ink/55">{language === "ar" ? "تعلّم ثلاثة أحرف أو كلمات في كل مرة، واحتفل بكل صوت صغير." : "Learn three letters or words at a time. Celebrate every small sound!"}</p></div></div></div></div><div className="space-y-4">{phrases.map((phrase, index) => <article key={phrase.arabic} className="phrase-card group"><div className="flex items-center gap-4"><span className="phrase-index">0{index + 1}</span><div className="min-w-0 flex-1"><span className="mb-2 inline-flex rounded-full bg-ink/6 px-2.5 py-1 text-[10px] font-extrabold text-ink/50">{phrase.tag}</span><p className="font-display text-2xl font-bold text-ink sm:text-3xl">{phrase.arabic}</p><p className="mt-2 text-sm text-ink/55" dir="ltr">{phrase.meaning}</p></div><button className="audio-button large" onClick={() => { speakArabic(phrase.arabic, 0.82, voiceGender); markWordReviewed(); }} aria-label={`Listen to ${phrase.arabic}`}><Headphones size={19} /></button></div><div className="mt-5 h-1 overflow-hidden rounded-full bg-ink/8"><div className="h-full w-0 rounded-full bg-coral transition-all duration-500 group-hover:w-1/3" /></div></article>)}</div></div></section>}

        {activeTab === "play" && <section className="container scroll-mt-24 pb-4"><ColorsAnimalsSection language={language} speakArabic={(text) => speakArabic(text, 0.82, voiceGender)} speakEnglish={(text) => speakText(text, "en", 0.82, voiceGender)} /></section>}
        {activeTab === "play" && <section id="quiz" className="container scroll-mt-24 py-20 sm:py-28"><div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow mb-3">03 / Test yourself</p><h2 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{language === "ar" ? "سؤال واحد في كل مرة." : "One question at a time."}</h2></div><div className="flex items-center gap-3 text-sm font-bold text-ink/50"><CircleHelp size={18} className="text-coral" /> {language === "ar" ? "نتيجة التدريب:" : "Practice score:"} <span className="text-ink">{score} / {activeQuizQuestions.length}</span></div></div><div className="quiz-shell"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="quiz-badge">{language === "ar" ? "اختبار سريع" : "Quick quiz"}</span><span className="text-xs font-bold text-paper/50">{language === "ar" ? "السؤال" : "Question"} {completed ? activeQuizQuestions.length : quizIndex + 1} {language === "ar" ? "من" : "of"} {activeQuizQuestions.length}</span></div><button className="quiz-reset" onClick={resetQuiz}><RotateCcw size={14} /> {language === "ar" ? "إعادة الاختبار" : "Restart quiz"}</button></div><div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-coral transition-all duration-500" style={{ width: `${completed ? 100 : Math.max(12, progress)}%` }} /></div>{!completed ? <div className="mt-10 grid gap-10 lg:grid-cols-[.88fr_1.12fr] lg:items-center"><div><p className="text-xs font-bold text-saffron">{language === "ar" ? "اختر الإجابة الصحيحة" : "Choose the correct answer"}</p><h3 className="mt-4 font-display text-3xl font-bold leading-tight text-paper sm:text-4xl">{question.prompt}</h3><p className="mt-4 flex items-center gap-2 text-sm leading-7 text-paper/55"><Lightbulb size={15} className="shrink-0 text-saffron" /> {question.hint}</p></div><div className="grid gap-3 sm:grid-cols-2">{question.options.map((option, index) => { const isSelected = selectedAnswer === option; const isCorrect = Boolean(selectedAnswer) && option === question.answer; const isWrong = isSelected && option !== question.answer; return <button key={option} onClick={() => chooseAnswer(option)} className={`answer-option ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}><span className="answer-letter">{String.fromCharCode(65 + index)}</span><span className="flex-1 text-right">{option}</span>{isCorrect && <Check size={18} />}{isWrong && <X size={18} />}</button>; })}<div className="sm:col-span-2 mt-1 flex min-h-12 items-center justify-between gap-3">{selectedAnswer && <span className={`text-sm font-bold ${selectedAnswer === question.answer ? "text-sage" : "text-coral"}`}>{selectedAnswer === question.answer ? "Great job! Correct answer." : `Correct answer: ${question.answer}`}</span>}<button className={`button-primary mr-auto ${!selectedAnswer ? "pointer-events-none opacity-30" : ""}`} onClick={nextQuestion}>{quizIndex === activeQuizQuestions.length - 1 ? (language === "ar" ? "عرض النتيجة" : "See your result") : (language === "ar" ? "السؤال التالي" : "Next question")}<ArrowLeft size={16} /></button></div></div></div> : <div className="py-12 text-center"><span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-saffron/18 text-saffron"><Trophy size={30} /></span><h3 className="mt-5 font-display text-4xl font-bold text-paper">{language === "ar" ? "أحسنت، لقد أنهيت الاختبار!" : "Well done, you finished the quiz!"}</h3><p className="mt-3 text-paper/60">{language === "ar" ? "أجبت عن" : "You answered"} <strong className="text-paper">{score} {language === "ar" ? "من" : "of"} {activeQuizQuestions.length}</strong> {language === "ar" ? "أسئلة بشكل صحيح." : "questions correctly."}</p><button className="button-on-dark mt-7" onClick={resetQuiz}><RotateCcw size={16} /> {language === "ar" ? "حاول مرة أخرى" : "Try again"}</button></div>}</div></section>}

        {activeTab === "progress" && <><section id="progress" className="container scroll-mt-24 py-16 sm:py-20">
          <SectionLabel eyebrow="Progress & settings">{language === "ar" ? "تقدمك وإعداداتك في مكان واحد" : "Your progress and settings in one place"}</SectionLabel>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="stat-card"><span className="stat-icon bg-coral/12 text-coral"><Flame size={18} /></span><div><strong>{progressData.reviewedWords > 0 ? "1" : "0"} {language === "ar" ? "يوم" : "day"}</strong><span>{language === "ar" ? "سلسلة التعلم" : "Current streak"}</span></div></div>
            <div className="stat-card"><span className="stat-icon bg-saffron/18 text-[#9b761e]"><BookOpen size={18} /></span><div><strong>{progressData.reviewedWords}</strong><span>{language === "ar" ? "كلمات تمت مراجعتها" : "Words reviewed"}</span></div></div>
            <div className="stat-card"><span className="stat-icon bg-sage/20 text-[#347764]"><Trophy size={18} /></span><div><strong>{progressData.bestQuizScore > 0 ? `${progressData.bestQuizScore}/${activeQuizQuestions.length}` : "—"}</strong><span>{language === "ar" ? "أفضل نتيجة اختبار" : "Best quiz score"}</span></div></div>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <article className="rounded-3xl border border-ink/10 bg-white/60 p-5 shadow-soft">
              <h3 className="font-display text-xl font-extrabold text-ink">{language === "ar" ? "الإعدادات" : "Settings"}</h3>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="language-switch" role="group" aria-label={language === "ar" ? "لغة الواجهة" : "Interface language"}><button onClick={() => switchLanguage("en")} className={language === "en" ? "is-selected" : ""}>EN</button><button onClick={() => switchLanguage("ar")} className={language === "ar" ? "is-selected" : ""}>ع</button></div>
                <div className="flex items-center gap-1 rounded-xl border border-ink/10 bg-paper p-1 text-xs font-extrabold" role="group" aria-label={language === "ar" ? "اختيار نوع الصوت" : "Voice type"}><button type="button" onClick={() => toggleVoiceGender("female")} className={`rounded-lg px-3 py-1.5 transition-colors ${voiceGender === "female" ? "bg-coral text-white" : "text-ink/50"}`}>{language === "ar" ? "👩 امرأة" : "👩 Female"}</button><button type="button" onClick={() => toggleVoiceGender("male")} className={`rounded-lg px-3 py-1.5 transition-colors ${voiceGender === "male" ? "bg-coral text-white" : "text-ink/50"}`}>{language === "ar" ? "👨 رجل" : "👨 Male"}</button></div>
                {language === "ar" && <button onClick={() => switchLearningTarget(learningTarget === "arabic" ? "opposite" : "arabic")} className={`target-switch ${learningTarget === "arabic" ? "is-active" : ""}`}><Sparkles size={15} /> {learningTarget === "arabic" ? "العودة إلى تعليم الإنجليزية" : "تعليم العربية للأطفال"}</button>}
              </div>
              <p className="mt-3 text-xs leading-6 text-ink/55">{language === "ar" ? "لغة الواجهة عند أول زيارة بحسب لغة هاتفك، واختيارك هنا يُحفظ ويتغلب." : "On your first visit the interface follows your phone language; your choice here is saved and wins."}</p>
            </article>
            <article className="rounded-3xl border border-ink/10 bg-white/60 p-5 shadow-soft">
              <h3 className="font-display text-xl font-extrabold text-ink">{language === "ar" ? "الصوت العربي" : "Arabic audio"}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/60">{audioPackState === "downloaded" ? (language === "ar" ? "حُفظ الصوت العربي داخل الموقع على هاتفك، ويعمل النطق دون اتصال." : "Arabic audio is saved inside this site on your phone, and pronunciation works offline.") : language === "ar" ? "النطق العربي مدمج في الموقع ويعمل حتى لو لم يوجد صوت عربي في هاتفك. نزّله ليُحفظ داخل الموقع على هاتفك ويعمل دون اتصال. هذا لا يثبّت صوتاً في نظام الهاتف؛ لتثبيت صوت نظام افتح الإعدادات ← تحويل النص إلى كلام ← تثبيت بيانات الصوت العربي." : "Arabic pronunciation is embedded in this site and works even if your phone has no Arabic voice. Download it to save it inside this site on your phone for offline use. This does not install a system voice; for that, open Settings → Text-to-speech → install Arabic voice data."}</p>
              {audioPackState !== "downloaded" && <button className="button-primary mt-4" onClick={() => void downloadAudioPack()} disabled={audioPackState === "downloading"}>{audioPackState === "downloading" ? `${language === "ar" ? "جارٍ التنزيل" : "Downloading"} ${audioPackProgress}/${arabicAudioUrls.length}` : language === "ar" ? "تنزيل الصوت العربي" : "Download Arabic audio"}</button>}
              {audioPackState === "error" && <p className="mt-3 text-sm font-bold text-coral">{language === "ar" ? "تعذّر التنزيل الآن، تحقق من الاتصال وحاول مجدداً." : "Download failed just now; check your connection and try again."}</p>}
            </article>
          </div>
        </section>
        <section className="container pb-20 sm:pb-28"><div className="closing-card"><div><p className="eyebrow mb-3 text-saffron">{language === "ar" ? "خطوتك التالية" : "Your next step"}</p><h2 className="font-display max-w-xl text-3xl font-bold leading-tight text-paper sm:text-4xl">{language === "ar" ? <>خمس دقائق اليوم،<br />وتقترب أكثر من العربية.</> : <>Take five minutes today,<br />and get closer to Arabic.</>}</h2></div><button className="button-primary shrink-0" onClick={() => scrollTo("library", "Library")}>{language === "ar" ? "تعلّم كلمة واحدة" : "Learn one word"} <ArrowLeft size={17} /></button></div></section></>}</>}
      </main>{!showChooser && <footer className="border-t border-ink/10"><div className="container flex flex-col items-center justify-between gap-4 py-8 text-center text-xs font-bold text-ink/45 sm:flex-row sm:text-right"><p>Learn Arabic — a simple space for a beautiful beginning.</p><div className="flex flex-col items-center gap-2 sm:items-end"><p dir="rtl">تم التطوير من قبل م/مختار البرتاني</p><a className="portfolio-link" href="https://mokhtarfolio-kpzbzpzq.manus.space/" target="_blank" rel="noreferrer">View portfolio <ArrowLeft size={13} /></a></div></div></footer>}
    </div>
  );
}

export default Home;
