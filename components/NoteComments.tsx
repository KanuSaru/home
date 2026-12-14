"use client";

// The comments under a note: leave-a-mark's widget (github.com/KanuSaru/leave-a-mark) with the
// note as its thread, so they wait for my approval like the guestbook's messages. It loads
// only when the reader nears the end of the note, Turnstile's script included.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { config, notesText } from "@/content/site";
import { useLang, useT } from "@/lib/i18n";
import { useReader } from "@/lib/reader";

const LeaveAMark = dynamic(() => import("leave-a-mark/react").then((m) => m.LeaveAMark), { ssr: false });
const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

export function NoteComments({ slug }: { slug: string }) {
  const { lang } = useLang();
  const t = useT();
  const { theme } = useReader();
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      (seen) => {
        if (!seen.some((s) => s.isIntersecting)) return;
        setNear(true);
        watch.disconnect();
      },
      { rootMargin: "600px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    // the widget is already a group named "Comments", so the section isn't named again
    <section ref={ref} className="note-comments">
      <h2 id="note-comments">{t(notesText.comments)}</h2>
      {near && (
        <LeaveAMark
          api={config.guestbook.api}
          siteKey={config.guestbook.turnstileSiteKey}
          thread={`notes/${slug}`}
          lang={lang}
          theme={theme === "dark" ? "dark" : "light"}
          title={false}
          demo={DEMO}
        />
      )}
    </section>
  );
}
