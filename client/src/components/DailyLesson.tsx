import { useState, type ReactNode } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";

type VocabularyItem = {
  arabic: string;
  transliteration: string;
  meaning: string;
  example: string;
  category: string;
  color: string;
  image?: string;
};

type LessonPlan = {
  title: string;
  titleEn: string;
  words: string[];
};

const lessonPlans: LessonPlan[] = [
  { title: "التحيات والأساسيات", titleEn: "Greetings and basics", words: ["Hello", "Welcome", "Thank you", "Yes", "No", "Goodbye"] },
  { title: "كلمات مهذبة ووقت", titleEn: "Polite words and time", words: ["Please", "Peace", "Morning", "Night", "Friend", "Teacher"] },
  { title: "البيت واليوميات", titleEn: "Home and everyday words", words: ["Water", "Food", "Milk", "House", "School", "Park"] },
  { title: "المدرسة واللعب والمشاعر", titleEn: "School, play and feelings", words: ["Book", "Pen", "Notebook", "Ball", "Love", "Joy"] },
  { title: "العائلة القريبة", titleEn: "Close family", words: ["Mother", "Father", "Brother", "Sister", "Grandfather", "Grandmother"] },
  { title: "العائلة الممتدة", titleEn: "Extended family", words: ["Uncle (father's brother)", "Aunt (father's sister)", "Uncle (mother's brother)", "Aunt (mother's sister)", "Son", "Daughter"] },
  { title: "بقية العائلة والطبيعة", titleEn: "More family and nature", words: ["Husband", "Wife", "Baby / Child", "Family", "Flower", "Sun"] },
  { title: "الحيوانات الأولى", titleEn: "Animals 1", words: ["Cat", "Dog", "Lion", "Elephant", "Camel", "Horse"] },
  { title: "الحيوانات الثانية", titleEn: "Animals 2", words: ["Cow", "Sheep", "Rabbit", "Bird", "Fish", "Chicken"] },
  { title: "الحيوانات الثالثة", titleEn: "Animals 3", words: ["Duck", "Monkey", "Bear", "Tiger", "Mouse", "Snake"] },
  { title: "الحيوانات الرابعة", titleEn: "Animals 4", words: ["Turtle", "Frog", "Donkey", "Fox", "Wolf", "Deer"] },
  { title: "الفواكه الأولى", titleEn: "Fruits 1", words: ["Apple", "Banana", "Orange", "Grape", "Watermelon", "Strawberry"] },
  { title: "الفواكه الثانية", titleEn: "Fruits 2", words: ["Mango", "Pineapple", "Pear", "Peach", "Cherry", "Lemon", "Fig"] },
  { title: "الفواكه الثالثة", titleEn: "Fruits 3", words: ["Date", "Pomegranate", "Apricot", "Plum", "Coconut", "Melon", "Kiwi"] },
];

function SectionLabel({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return <div className="mb-7 flex items-end justify-between gap-4"><div><p className="eyebrow mb-2">{eyebrow}</p><h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{children}</h2></div><div className="hidden h-px flex-1 bg-ink/10 sm:block" /></div>;
}

type DailyLessonProps = {
  language: "en" | "ar";
  vocabulary: VocabularyItem[];
  onSpeak: (text: string) => void;
  pronunciationFocus: (text: string) => string;
};

export function DailyLesson({ language, vocabulary, onSpeak, pronunciationFocus }: DailyLessonProps) {
  const [lessonIndex, setLessonIndex] = useState(0);
  const currentLesson = lessonPlans[lessonIndex];
  const findLessonWord = (meaning: string) => vocabulary.find((item) => item.meaning === meaning);
  const currentLessonWords = currentLesson.words.map(findLessonWord).filter((item): item is VocabularyItem => Boolean(item));
  const previousLessonWords = lessonIndex > 0 ? lessonPlans[lessonIndex - 1].words.map(findLessonWord).filter((item): item is VocabularyItem => Boolean(item)) : [];
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const goLesson = (index: number) => { setLessonIndex(Math.max(0, Math.min(lessonPlans.length - 1, index))); scrollTo("daily"); };

  return (
    <section id="daily" className="container scroll-mt-24 pb-20 sm:pb-28">
      <SectionLabel eyebrow="Today’s mini lesson">{language === "ar" ? `درس ${lessonIndex + 1} من ${lessonPlans.length}: ${currentLesson.title}` : `Lesson ${lessonIndex + 1} of ${lessonPlans.length}: ${currentLesson.titleEn}`}</SectionLabel>
      <p className="mb-6 max-w-2xl text-sm leading-7 text-ink/60">{language === "ar" ? "دروس مرتبة من الأسهل إلى الأصعب، وكل درس يبدأ بمراجعة سريعة لكلمات الدرس السابق قبل الكلمات الجديدة، ثم استمع وانتبه لمخارج الحروف، والعب، واختبر نفسك." : "Lessons are ordered from easiest to hardest. Each lesson starts with a quick review of the previous lesson’s words, then listen and notice each letter’s makhraj, play, and test yourself."}</p>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="tablist" aria-label={language === "ar" ? "الدروس مرتبة من الأسهل إلى الأصعب" : "Lessons, easiest first"}>
        {lessonPlans.map((lesson, index) => (
          <button key={lesson.titleEn} role="tab" aria-selected={lessonIndex === index} onClick={() => goLesson(index)} className={`lesson-tab ${lessonIndex === index ? "is-active" : ""}`}>
            <span className="lesson-tab-number">{index + 1}</span>
            <span>{language === "ar" ? lesson.title : lesson.titleEn}</span>
          </button>
        ))}
      </div>
      <p className="mb-6 text-xs font-bold text-ink/45">{language === "ar" ? `${currentLessonWords.length} كلمات · من الأسهل إلى الأصعب` : `${currentLessonWords.length} words · easiest to hardest`}</p>
      {lessonIndex > 0 && (
        <div className="mb-8 rounded-3xl border border-ink/10 bg-cream p-5 sm:p-6">
          <p className="eyebrow mb-2">{language === "ar" ? "مراجعة سريعة قبل الجديد" : "Quick review before the new words"}</p>
          <h3 className="font-display text-xl font-bold text-ink">{language === "ar" ? `كلمات الدرس السابق (${lessonIndex}): ${lessonPlans[lessonIndex - 1].title}` : `Words from lesson ${lessonIndex}: ${lessonPlans[lessonIndex - 1].titleEn}`}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {previousLessonWords.map((item) => (
              <div key={item.arabic} className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-paper px-4 py-3">
                <div><p className="font-bold text-ink">{item.arabic}</p><p className="text-xs text-ink/55">{item.meaning}</p></div>
                <button className="audio-button" onClick={() => { onSpeak(item.arabic) }} aria-label={`Listen to ${item.arabic}`}><Volume2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
      <ol className="mb-8 grid gap-3 sm:grid-cols-3">
        {[[language === "ar" ? "١ · استمع" : "1 · Listen", "daily"], [language === "ar" ? "٢ · العب" : "2 · Play", "games"], [language === "ar" ? "٣ · اختبر نفسك" : "3 · Test yourself", "quiz"]].map(([label, id]) => (
          <li key={id}><button className="kid-action w-full justify-center" onClick={() => scrollTo(id)}>{label}</button></li>
        ))}
      </ol>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {currentLessonWords.map((item) => (
          <article key={item.arabic} className={`vocab-card color-${item.color}`}>
            <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-extrabold uppercase tracking-wider text-ink/40">{item.category}</span><button className="audio-button" onClick={() => { onSpeak(item.arabic) }} aria-label={`Listen to ${item.arabic}`}><Volume2 size={16} /></button></div>
            <p className="arabic-word mt-6">{item.arabic}</p>
            <p className="mt-2 text-xs font-bold tracking-wide text-ink/48" dir="ltr">{item.transliteration}</p>
            <p className="mt-3 font-bold text-ink">{item.meaning}</p>
            <p className="mt-1 text-xs leading-6 text-ink/55">{item.example}</p>
            <p className="mt-2 text-[11px] font-bold leading-5 text-ink/45">{pronunciationFocus(item.arabic)}</p>
          </article>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button className={`kid-action ${lessonIndex === 0 ? "pointer-events-none opacity-30" : ""}`} onClick={() => goLesson(lessonIndex - 1)}><ArrowLeft size={16} className="rotate-180" />{language === "ar" ? "الدرس السابق" : "Previous lesson"}</button>
        <button className={`kid-action lesson-next ${lessonIndex === lessonPlans.length - 1 ? "pointer-events-none opacity-30" : ""}`} onClick={() => goLesson(lessonIndex + 1)}>{language === "ar" ? "الدرس التالي" : "Next lesson"}<ArrowLeft size={16} /></button>
      </div>
    </section>
  );
}
