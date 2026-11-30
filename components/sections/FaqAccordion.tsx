"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { FAQ_GROUPS } from "@/data/faq";
import { FAQ_GROUPS_EN } from "@/data/translations";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

export function FaqAccordion() {
  const { isEn } = useLanguage();
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("all");
  const [openKey, setOpenKey] = useState<string>("booking-0");

  const groupsSource = isEn ? FAQ_GROUPS_EN : FAQ_GROUPS;

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groupsSource
      .filter((g) => activeGroup === "all" || g.id === activeGroup)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter(
              (item) =>
                item.q.toLowerCase().includes(q) ||
                item.a.toLowerCase().includes(q)
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [query, activeGroup, groupsSource]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="faq-search" className="sr-only">
            {isEn ? "Search FAQs" : "ابحث في الأسئلة الشائعة"}
          </label>
          <Search
            className="w-[18px] h-[18px] text-[#6c5c71] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Search questions (e.g., Tabby, deposit, airport)..."
                : "ابحث عن سؤال (مثال: تابي، الضمان، المطار)..."
            }
            className="lua-input-field ps-10"
          />
        </div>

        <div
          className="lua-tabs mb-0"
          role="tablist"
          aria-label={isEn ? "FAQ categories" : "أقسام الأسئلة"}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "all"}
            className="lua-tab"
            onClick={() => setActiveGroup("all")}
          >
            {isEn ? "All" : "الكل"}
          </button>
          {groupsSource.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === g.id}
              className="lua-tab"
              onClick={() => setActiveGroup(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      {filteredGroups.length > 0 ? (
        <div className="space-y-8">
          {filteredGroups.map((group) => (
            <div key={group.id}>
              <h2 className="text-xl font-bold text-[#321537] mb-3.5">
                {group.title}
              </h2>
              <div className="divide-y divide-[rgba(50,21,55,0.1)] rounded-[14px] border border-[rgba(50,21,55,0.1)] bg-white overflow-hidden">
                {group.items.map((item, idx) => {
                  const key = `${group.id}-${idx}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={key}>
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${key}`}
                          onClick={() => setOpenKey(isOpen ? "" : key)}
                          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start font-semibold text-[#231327] hover:bg-[#f6f3f7]/60 transition-colors cursor-pointer"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            className={cn(
                              "w-5 h-5 text-[#823690] shrink-0 transition-transform duration-200",
                              isOpen && "rotate-180"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`faq-panel-${key}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.28,
                              ease: [0.2, 0.7, 0.2, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-1 text-[15px] leading-[1.85] text-[#6c5c71]">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-14 rounded-[14px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)]">
          <p className="font-bold text-[#321537] mb-2">
            {isEn
              ? "No matching answers found"
              : "لم نجد إجابة مطابقة لبحثك"}
          </p>
          <p className="text-sm text-[#6c5c71]">
            {isEn
              ? "Try different keywords or message us directly on WhatsApp."
              : "جرّب كلمات أخرى أو تواصل معنا مباشرة عبر واتساب وسنجيبك فورًا."}
          </p>
        </div>
      )}
    </div>
  );
}
