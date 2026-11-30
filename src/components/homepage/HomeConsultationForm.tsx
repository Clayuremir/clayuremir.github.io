"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const ConsultationForm = dynamic(() => import("@/components/contact/ConsultationForm").then((module) => module.ConsultationForm), {
  ssr: false,
});

/**
 * The consultation form at the foot of the homepage. Its code (React Hook Form
 * and the form itself) loads as the section scrolls within reach, so the
 * homepage's first load stays as light as before. The reserved height keeps the
 * footer from jumping when it arrives.
 */
export function HomeConsultationForm() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "1200px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={near ? undefined : "min-h-[760px] sm:min-h-[620px]"}>
      {near && <ConsultationForm />}
    </div>
  );
}
