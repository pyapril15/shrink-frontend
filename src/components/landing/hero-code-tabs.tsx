"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";

type TabKey = "node" | "python" | "curl";

interface CodeTabConfig {
  key: TabKey;
  label: string;
  tabId: string;
  panelId: string;
}

const codeTabs: CodeTabConfig[] = [
  {
    key: "node",
    label: "Node",
    tabId: "CodeTabNode",
    panelId: "CodePanelNode",
  },
  {
    key: "python",
    label: "Python",
    tabId: "CodeTabPython",
    panelId: "CodePanelPython",
  },
  {
    key: "curl",
    label: "cURL",
    tabId: "CodeTabCurl",
    panelId: "CodePanelCurl",
  },
];

export function HeroCodeTabs() {
  const [selectedKey, setSelectedKey] = useState<TabKey>("node");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeTab =
    codeTabs.find((tab) => tab.key === selectedKey) ?? codeTabs[0];

  function activateByIndex(targetIndex: number) {
    const nextTab = codeTabs[targetIndex];
    if (!nextTab) {
      return;
    }
    setSelectedKey(nextTab.key);
    tabRefs.current[targetIndex]?.focus();
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    const keyMap: Partial<Record<string, number>> = {
      ArrowLeft: (index - 1 + codeTabs.length) % codeTabs.length,
      ArrowRight: (index + 1) % codeTabs.length,
      Home: 0,
      End: codeTabs.length - 1,
    };
    const targetIndex = keyMap[event.key];
    if (targetIndex === undefined) {
      return;
    }
    event.preventDefault();
    activateByIndex(targetIndex);
  }

  return (
    <div
      dir="ltr"
      className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-lg shadow-slate-950/10"
    >
      <div
        role="tablist"
        aria-label="Code language"
        className="flex gap-1 border-b border-slate-800 px-2"
      >
        {codeTabs.map((tab, index) => {
          const isSelected = selectedKey === tab.key;
          return (
            <button
              key={tab.key}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              id={tab.tabId}
              role="tab"
              aria-selected={isSelected}
              aria-controls={tab.panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => {
                setSelectedKey(tab.key);
                tabRefs.current[index]?.focus();
              }}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className="relative px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-inset aria-selected:text-slate-50 aria-[selected=false]:text-slate-400 aria-[selected=false]:hover:text-slate-200"
            >
              {tab.label}
              {isSelected && (
                <motion.span
                  layoutId="activeCodeTab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-400"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-[256px] overflow-x-auto p-4 text-start sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedKey}
            id={activeTab.panelId}
            role="tabpanel"
            aria-labelledby={activeTab.tabId}
            tabIndex={0}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-inset"
          >
            {selectedKey === "node" && (
              <pre className="font-mono text-[13px]/6 tabular-nums text-slate-100">
                <code>
                  <span className="text-pink-300">const</span> res ={" "}
                  <span className="text-pink-300">await</span>{" "}
                  <span className="text-sky-300">fetch</span>(
                  <span className="text-emerald-300">
                    &apos;https://shrinkapi.praveenyadav.in/api/v1/urls&apos;
                  </span>
                  , {"{"}
                  {"\n"}
                  {"  "}method:{" "}
                  <span className="text-emerald-300">&apos;POST&apos;</span>,
                  {"\n"}
                  {"  "}headers: {"{"}
                  {"\n"}
                  {"    "}Authorization:{" "}
                  <span className="text-emerald-300">
                    {"`Bearer ${process.env."}
                  </span>
                  <span className="text-amber-200">SUPABASE_TOKEN</span>
                  <span className="text-emerald-300">{"}`"}</span>,
                  {"\n"}
                  {"    "}
                  <span className="text-emerald-300">
                    &apos;Content-Type&apos;
                  </span>
                  :{" "}
                  <span className="text-emerald-300">
                    &apos;application/json&apos;
                  </span>
                  ,
                  {"\n"}
                  {"  "}
                  {"}"},
                  {"\n"}
                  {"  "}body: JSON.<span className="text-sky-300">stringify</span>
                  ({"{"}
                  {"\n"}
                  {"    "}original_url:{" "}
                  <span className="text-emerald-300">
                    &apos;https://praveenyadav.in&apos;
                  </span>
                  ,
                  {"\n"}
                  {"    "}custom_alias:{" "}
                  <span className="text-emerald-300">&apos;portfolio&apos;</span>
                  ,
                  {"\n"}
                  {"    "}expires_at: <span className="text-amber-200">null</span>
                  ,
                  {"\n"}
                  {"  "}
                  {"}"}),
                  {"\n"}
                  {"}"})
                </code>
              </pre>
            )}

            {selectedKey === "python" && (
              <pre className="font-mono text-[13px]/6 tabular-nums text-slate-100">
                <code>
                  <span className="text-pink-300">import</span> os, httpx
                  {"\n\n"}
                  res = httpx.<span className="text-sky-300">post</span>(
                  {"\n"}
                  {"    "}
                  <span className="text-emerald-300">
                    &quot;https://shrinkapi.praveenyadav.in/api/v1/urls&quot;
                  </span>
                  ,
                  {"\n"}
                  {"    "}headers={"{"}
                  <span className="text-emerald-300">
                    &quot;Authorization&quot;
                  </span>
                  :{" "}
                  <span className="text-emerald-300">
                    f&quot;Bearer {"{"}os.environ[&apos;SUPABASE_TOKEN&apos;]
                    {"}"}&quot;
                  </span>
                  {"}"},
                  {"\n"}
                  {"    "}json={"{"}
                  {"\n"}
                  {"        "}
                  <span className="text-emerald-300">
                    &quot;original_url&quot;
                  </span>
                  :{" "}
                  <span className="text-emerald-300">
                    &quot;https://praveenyadav.in&quot;
                  </span>
                  ,
                  {"\n"}
                  {"        "}
                  <span className="text-emerald-300">
                    &quot;custom_alias&quot;
                  </span>
                  :{" "}
                  <span className="text-emerald-300">
                    &quot;portfolio&quot;
                  </span>
                  ,
                  {"\n"}
                  {"        "}
                  <span className="text-emerald-300">
                    &quot;expires_at&quot;
                  </span>
                  : <span className="text-amber-200">None</span>,
                  {"\n"}
                  {"    "}
                  {"}"},
                  {"\n"}
                  )
                </code>
              </pre>
            )}

            {selectedKey === "curl" && (
              <pre className="font-mono text-[13px]/6 tabular-nums text-slate-100">
                <code>
                  curl -X POST https://shrinkapi.praveenyadav.in/api/v1/urls \
                  {"\n"}
                  {"  "}-H{" "}
                  <span className="text-emerald-300">
                    &quot;Authorization: Bearer $SUPABASE_TOKEN&quot;
                  </span>{" "}
                  \
                  {"\n"}
                  {"  "}-H{" "}
                  <span className="text-emerald-300">
                    &quot;Content-Type: application/json&quot;
                  </span>{" "}
                  \
                  {"\n"}
                  {"  "}-d{" "}
                  <span className="text-emerald-300">
                    {`'{
    "original_url": "https://praveenyadav.in",
    "custom_alias": "portfolio",
    "expires_at": null
  }'`}
                  </span>
                </code>
              </pre>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
