"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";

const filters = ["All subjects", "STEM", "Life sciences", "Humanities", "Languages"] as const;
type Filter = (typeof filters)[number];

const subjects: {
  name: string;
  category: Exclude<Filter, "All subjects">;
  description: string;
  topics: string[];
}[] = [
  { name: "Mathematics", category: "STEM", description: "Explore patterns, structures, quantities, and logical reasoning.", topics: ["Algebra", "Calculus", "Statistics"] },
  { name: "Physics", category: "STEM", description: "Understand matter, energy, motion, and the laws of nature.", topics: ["Mechanics", "Waves", "Electricity"] },
  { name: "Computer Science", category: "STEM", description: "Study computation, algorithms, software, and intelligent systems.", topics: ["Programming", "Algorithms", "Data structures"] },
  { name: "Engineering", category: "STEM", description: "Apply scientific and mathematical ideas to design useful systems.", topics: ["Electrical", "Mechanical", "Computer"] },
  { name: "Chemistry", category: "STEM", description: "Investigate substances, reactions, materials, and molecular structure.", topics: ["General", "Organic", "Physical"] },
  { name: "Biology", category: "Life sciences", description: "Study living systems, from cells and organisms to ecosystems.", topics: ["Cell biology", "Genetics", "Ecology"] },
  { name: "Medicine & Health", category: "Life sciences", description: "Explore the scientific foundations of health and human biology.", topics: ["Anatomy", "Physiology", "Public health"] },
  { name: "Environmental Science", category: "Life sciences", description: "Understand Earth's systems and the relationship between people and nature.", topics: ["Climate", "Conservation", "Earth systems"] },
  { name: "History", category: "Humanities", description: "Examine people, societies, events, and change across time.", topics: ["World history", "Ancient history", "Modern history"] },
  { name: "Philosophy", category: "Humanities", description: "Question knowledge, reason, ethics, and the nature of reality.", topics: ["Logic", "Ethics", "Metaphysics"] },
  { name: "Economics", category: "Humanities", description: "Explore how people and societies make choices about resources.", topics: ["Microeconomics", "Macroeconomics", "Development"] },
  { name: "Literature", category: "Humanities", description: "Read and interpret creative writing across cultures and periods.", topics: ["Poetry", "Fiction", "Literary analysis"] },
  { name: "English", category: "Languages", description: "Build communication skills, language knowledge, and confidence.", topics: ["Reading", "Writing", "Conversation"] },
  { name: "Linguistics", category: "Languages", description: "Study how languages are structured, learned, and used.", topics: ["Phonetics", "Grammar", "Meaning"] },
];

export default function SubjectExplorer() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("All subjects");

  const visibleSubjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return subjects.filter((subject) => {
      const matchesFilter = activeFilter === "All subjects" || subject.category === activeFilter;
      const searchable = [subject.name, subject.category, subject.description, ...subject.topics].join(" ").toLowerCase();
      return matchesFilter && (!normalized || searchable.includes(normalized));
    });
  }, [activeFilter, query]);

  return (
    <>
      <div className="mt-8 max-w-2xl">
        <label htmlFor="subject-search" className="mb-2 block text-sm font-semibold text-slate-700">Search the knowledge library</label>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">
          <Search size={19} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            id="subject-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try mathematics, programming, genetics..."
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          {query && <button type="button" onClick={() => setQuery("")} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Clear search"><X size={17} /></button>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter subjects">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            aria-pressed={activeFilter === filter}
            className={`rounded-full border px-4 py-2 text-xs font-bold transition ${activeFilter === filter ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"}`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500" aria-live="polite">
          Showing <span className="font-bold text-slate-800">{visibleSubjects.length}</span> {visibleSubjects.length === 1 ? "subject" : "subjects"}
        </p>
        {(query || activeFilter !== "All subjects") && <button type="button" onClick={() => { setQuery(""); setActiveFilter("All subjects"); }} className="text-xs font-bold text-blue-600 hover:text-blue-700">Clear filters</button>}
      </div>

      {visibleSubjects.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleSubjects.map((subject) => (
            <article key={subject.name} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50">
              <div className="flex items-start justify-between gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><BookOpen size={20} /></div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-500">{subject.category}</span>
              </div>
              <h2 className="mt-5 text-lg font-extrabold text-slate-900">{subject.name}</h2>
              <p className="mt-2 min-h-[60px] text-sm leading-6 text-slate-500">{subject.description}</p>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Explore topics</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {subject.topics.map((topic) => <span key={topic} className="rounded-lg bg-blue-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700">{topic}</span>)}
                </div>
              </div>
              <p className="mt-5 text-xs font-semibold text-slate-400">Learning resources are being curated</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Search size={25} className="mx-auto text-slate-300" />
          <h2 className="mt-4 font-bold text-slate-800">No subjects found</h2>
          <p className="mt-2 text-sm text-slate-500">Try another keyword or clear the selected filters.</p>
          <button type="button" onClick={() => { setQuery(""); setActiveFilter("All subjects"); }} className="mt-5 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Show all subjects</button>
        </div>
      )}
    </>
  );
}
