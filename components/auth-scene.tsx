import type { ReactNode } from "react";
import { flower, heroArt } from "@/lib/art";
import Meadow from "./meadow";
import { Art } from "./ui";

/** The planner's landscape in full bloom, beside the sign-in form. */
export default function AuthScene({ children }: { children: ReactNode }) {
  const garden = [0, 1, 2, 3, 4, 5].map((i) => `<g class="on" transform="translate(${230 + i * 108} ${[352, 338, 362][i % 3]}) scale(1.25)"><g class="sway" style="animation-delay:-${i}s">${flower(i)}</g></g>`).join("");
  return (
    <div className="auth">
      <div className="hero" data-t="morning" aria-hidden="true">
        <Art className="scenery" html={heroArt()} />
        <svg viewBox="0 0 1000 380" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: garden }} />
        <Meadow />
      </div>
      <div className="card">{children}</div>
    </div>
  );
}
