"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass, GraduationCap, Lightbulb, RotateCcw, Route } from "lucide-react";

type Mode = "guided" | "open" | "foundation";

const lessons = [
  {
    title: "What is a function?",
    eyebrow: "Lesson 01 · The basic idea",
    summary: "A function is a rule that assigns exactly one output to every valid input.",
    body: "Think of a function as a machine. You put an input into the machine, it follows a rule, and it gives you an output. The important condition is that one input cannot produce two different outputs in the same function.",
    example: "If f(x) = 2x + 1, then an input of 3 produces 2(3) + 1 = 7.",
    takeaway: "Every valid input has one and only one output.",
    question: "A machine receives the input 4. Which situation follows the definition of a function?",
    options: ["It gives 8 every time", "It gives either 8 or 9", "It sometimes gives no output for a valid input", "It gives two outputs, 8 and 9"],
    answer: 0,
    explanation: "A function must assign exactly one output to each valid input. Giving 8 consistently satisfies that rule.",
  },
  {
    title: "Input, output, and mapping",
    eyebrow: "Lesson 02 · Reading relationships",
    summary: "Inputs belong to the domain, while the outputs produced form the range.",
    body: "The domain is the set of allowed inputs. The codomain is the set in which outputs are defined to live. The range is the set of outputs that the function actually produces. The range is therefore contained in the codomain.",
    example: "Let the domain be {1, 2, 3}, and let f(x) = x². The outputs are {1, 4, 9}. If the codomain is {1, 4, 9, 16}, the range is still only {1, 4, 9}.",
    takeaway: "Domain = allowed inputs; range = actual outputs; codomain = declared output set.",
    question: "A function has codomain {a, b, c, d}, but it only produces a, c, and d. What is its range?",
    options: ["{a, b, c, d}", "{a, c, d}", "{b}", "{a, b, c}"],
    answer: 1,
    explanation: "The range contains only values the function actually outputs: a, c, and d. The codomain may contain additional values.",
  },
  {
    title: "How to test a relation",
    eyebrow: "Lesson 03 · Apply the definition",
    summary: "Check whether any single input is paired with more than one output.",
    body: "A relation can be represented by ordered pairs. To decide whether it is a function, inspect the first coordinate of every pair. If the same input appears with two different outputs, the relation is not a function.",
    example: "The relation {(1, 2), (2, 4), (3, 6)} is a function. The relation {(1, 2), (1, 5), (3, 6)} is not, because input 1 has two outputs.",
    takeaway: "Repeated inputs are allowed only when they lead to the same output.",
    question: "Which relation is a function?",
    options: ["{(1, 2), (1, 3), (2, 4)}", "{(2, 1), (2, 5), (3, 6)}", "{(1, 4), (2, 4), (3, 4)}", "{(1, 2), (3, 4), (3, 5)}"],
    answer: 2,
    explanation: "Each input in {(1, 4), (2, 4), (3, 4)} appears once and has exactly one output. Different inputs may share an output.",
  },
];

const modeInfo: Record<Mode, { label: string; description: string; icon: typeof Route }> = {
  guided: { label: "Guided Learning", description: "A suggested sequence with clear milestones. Follow the lessons in order, or jump ahead whenever you want.", icon: Route },
  open: { label: "Open Learning", description: "Explore any lesson in any order. Follow your curiosity and connect ideas at your own pace.", icon: Compass },
  foundation: { label: "Foundation Learning", description: "Focus on the essential definitions and simple examples before moving into deeper applications.", icon: BookOpen },
};

export default function DemoLearning() {
  const [mode, setMode] = useState<Mode>("guided");
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<number[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const lesson = lessons[active];
  const completed = checked.length;
  const score = useMemo(() => checked.filter((index) => answers[index] === lessons[index].answer).length, [answers, checked]);
  const ModeIcon = modeInfo[mode].icon;

  function chooseMode(next: Mode) {
    setMode(next);
  }

  function checkAnswer() {
    if (answers[active] === undefined) return;
    setChecked((previous) => previous.includes(active) ? previous : [...previous, active]);
  }

  function goToLesson(index: number) {
    setActive(index);
    setShowSummary(false);
  }

  function finishDemo() {
    if (completed === lessons.length) setShowSummary(true);
  }

  function resetDemo() {
    setActive(0);
    setAnswers({});
    setChecked([]);
    setShowSummary(false);
    setMode("guided");
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600"><ArrowLeft size={16}/> Back to home</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>

      <section className="container max-w-6xl py-10 sm:py-14">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-700">
          <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5">INTERACTIVE PREVIEW</span>
          <span className="text-slate-400">No account required · Progress is temporary</span>
        </div>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <p className="eyebrow">Try a learning experience</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Learn by doing.</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600">Experience a short mathematics lesson from start to finish. Read an idea, explore an example, answer a checkpoint, and see your progress update.</p>
          </div>
          <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500"><span>YOUR DEMO PROGRESS</span><span>{completed}/{lessons.length} lessons</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${(completed / lessons.length) * 100}%` }}/></div>
            <p className="mt-3 text-sm text-slate-500">{completed === lessons.length ? "All sample lessons completed." : "Your progress updates as you complete each checkpoint."}</p>
          </div>
        </div>

        <section className="mt-9 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Choose a learning mode</p><p className="mt-1 text-sm text-slate-600">Switch modes at any time. Your demo progress stays in this session.</p></div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(modeInfo) as Mode[]).map((key) => (
                <button key={key} type="button" onClick={() => chooseMode(key)} aria-pressed={mode === key} className={`rounded-full border px-3 py-2 text-xs font-bold transition ${mode === key ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>{modeInfo[key].label}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
            <ModeIcon className="mt-0.5 shrink-0 text-blue-600" size={18}/>
            <p>{modeInfo[mode].description}</p>
          </div>
        </section>

        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[270px_1fr]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between px-2 py-2"><span className="text-xs font-black uppercase tracking-wider text-slate-400">Course outline</span><span className="text-xs font-semibold text-slate-400">3 lessons</span></div>
            <div className="mt-2 space-y-2">
              {lessons.map((item, index) => (
                <button key={item.title} type="button" onClick={() => goToLesson(index)} className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${active === index ? "bg-blue-50 ring-1 ring-blue-100" : "hover:bg-slate-50"}`}>
                  <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-black ${checked.includes(index) ? "bg-green-100 text-green-700" : active === index ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>{checked.includes(index) ? <CheckCircle2 size={15}/> : String(index + 1).padStart(2, "0")}</span>
                  <span><span className={`block text-sm font-bold ${active === index ? "text-blue-900" : "text-slate-700"}`}>{item.title}</span><span className="mt-1 block text-xs text-slate-400">{checked.includes(index) ? "Checkpoint complete" : "Reading · 2 min"}</span></span>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><GraduationCap size={16}/> Sample course</div>
              <p className="mt-2 text-sm font-extrabold text-slate-900">Introduction to Functions</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Mathematics · Beginner · 3 lessons</p>
            </div>
          </aside>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-9">
            {showSummary ? (
              <div className="py-8 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-600"><CheckCircle2 size={28}/></div>
                <p className="eyebrow mt-5">Demo completed</p>
                <h2 className="mt-2 text-3xl font-black text-slate-950">You made it through.</h2>
                <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">You completed all three sample checkpoints and answered {score} correctly. This score is only a practice result, not a formal assessment.</p>
                <button type="button" onClick={resetDemo} className="mt-7 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"><RotateCcw size={15}/> Try again</button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{lesson.eyebrow}</span>
                  <span className="text-xs font-semibold text-slate-400">About 2 minutes</span>
                </div>
                <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{lesson.title}</h2>
                <p className="mt-3 text-lg font-semibold leading-8 text-slate-700">{lesson.summary}</p>
                <p className="mt-5 leading-8 text-slate-600">{lesson.body}</p>
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500"><Lightbulb size={15}/> Worked example</div>
                  <p className="mt-3 leading-7 text-slate-700">{lesson.example}</p>
                </div>
                <div className="mt-5 rounded-xl border-l-4 border-blue-500 bg-blue-50 p-4">
                  <p className="text-xs font-black uppercase tracking-wider text-blue-700">Key idea</p>
                  <p className="mt-1 font-semibold leading-7 text-blue-950">{lesson.takeaway}</p>
                </div>

                <div className="mt-9 border-t border-slate-100 pt-7">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400"><CheckCircle2 size={15}/> Knowledge checkpoint</div>
                  <h3 className="mt-3 text-lg font-extrabold leading-7 text-slate-900">{lesson.question}</h3>
                  <div className="mt-4 grid gap-2">
                    {lesson.options.map((option, index) => {
                      const isSelected = answers[active] === index;
                      const isChecked = checked.includes(active);
                      const isCorrect = index === lesson.answer;
                      return (
                        <button key={option} type="button" disabled={isChecked} onClick={() => setAnswers((previous) => ({ ...previous, [active]: index }))} className={`rounded-xl border p-4 text-left text-sm leading-6 transition ${isChecked && isCorrect ? "border-green-300 bg-green-50 text-green-900" : isChecked && isSelected ? "border-rose-300 bg-rose-50 text-rose-900" : isSelected ? "border-blue-400 bg-blue-50 text-blue-900 ring-1 ring-blue-200" : "border-slate-200 text-slate-700 hover:border-blue-200 hover:bg-slate-50"}`}>
                          <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-slate-600">{String.fromCharCode(65 + index)}</span>{option}
                        </button>
                      );
                    })}
                  </div>
                  {checked.includes(active) ? (
                    <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"><p className="font-bold text-slate-900">{answers[active] === lesson.answer ? "That's right." : "Let's review the idea."}</p><p className="mt-1">{lesson.explanation}</p></div>
                  ) : (
                    <button type="button" disabled={answers[active] === undefined} onClick={checkAnswer} className="mt-4 rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">Check answer</button>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button type="button" onClick={() => goToLesson(Math.max(0, active - 1))} disabled={active === 0} className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40">Previous</button>
                  {active < lessons.length - 1 ? (
                    <button type="button" onClick={() => goToLesson(active + 1)} disabled={!checked.includes(active) && mode === "guided"} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next lesson <ArrowRight size={15}/></button>
                  ) : (
                    <button type="button" onClick={finishDemo} disabled={completed !== lessons.length} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Finish demo <CheckCircle2 size={15}/></button>
                  )}
                </div>
                {mode === "guided" && !checked.includes(active) && <p className="mt-3 text-right text-xs text-slate-400">Complete this checkpoint to unlock the next suggested step.</p>}
              </>
            )}
          </article>
        </div>
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">This is illustrative sample content created to demonstrate the learning interface. It is not yet part of the reviewed academic catalogue. Demo progress is not saved to an account.</p>
      </section>
    </main>
  );
}
