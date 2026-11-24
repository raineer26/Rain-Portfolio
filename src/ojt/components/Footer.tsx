// Exit: back outside. The towers again, and as you reach the bottom the office lights go off floor by floor.
import { motion, useInView, useReducedMotion, useTransform } from "framer-motion";
import { useRef } from "react";
import { T } from "@/components/tbd";
import { str } from "@/content/tbd";
import { profile } from "@/content/profile";
import { credits, permissionNotice } from "@/content/ojt";
import { mainPortfolioUrl } from "@/content/personal";
import Towers from "./Towers";
import { useProgress } from "../lib/motion";
import { jumpToTop } from "../lib/scroll";
import { BtnGlass } from "./Glass";

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start end", "end end"]);
  const off = useTransform(p, [0.35, 0.95], ["0%", "88%"]);
  const inView = useInView(ref);
  const email = str(profile.contact.email);

  return (
    <footer ref={ref} className="relative overflow-hidden bg-[linear-gradient(180deg,#09090a,#0c0d12_40%,#15120b)] pt-24">
      <div className="container-x grid items-end gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="pb-16">
          <p className="eyebrow">Exit · Ground floor</p>
          <h2 className="display mt-4 text-[clamp(2.8rem,7vw,6rem)]">
            Thanks for <span className="accent font-normal">walking through.</span>
          </h2>
          <p className="mt-5 max-w-md text-muted">The lights are going off upstairs. If you'd like to talk about the work, my door is open.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {email && (
              <a className="btn btn-gold" href={`mailto:${email}`}><BtnGlass gold />
                Email me
              </a>
            )}
            <a className="btn btn-line" href={mainPortfolioUrl}><BtnGlass />
              Main portfolio <span aria-hidden="true">↗</span>
            </a>
            <a
              className="btn btn-line"
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                jumpToTop();
              }}
            ><BtnGlass />
              Back to the entrance <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : ({ ["--off" as string]: off } as React.CSSProperties)}
          className="mx-auto w-[min(360px,70vw)]"
        >
          <Towers uid="exit" lights="var" ground={["#100f10", "#12110e"]} paused={!inView} className="block h-auto w-full" />
        </motion.div>
      </div>
      <div className="gold-rule" />
      <div className="container-x grid gap-6 py-10 text-sm text-dim md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-2">
          <p className="text-muted">
            <T value={permissionNotice} />
          </p>
          {credits.map((c) => (
            <p key={c}>{c}</p>
          ))}
        </div>
        <div className="space-y-2 md:text-right">
          <p>
            © 2026 {profile.name} · {profile.brand}
          </p>
          <p>OJT Portfolio, IT Department</p>
        </div>
      </div>
    </footer>
  );
}
