const points = [
  {
    title: "Post what you are building",
    text: "An update, a screenshot, a small win. No dashboards, no noise.",
  },
  {
    title: "Comment like a person",
    text: "Threads with replies, edits and likes that actually reach someone.",
  },
  {
    title: "Follow the right people",
    text: "A feed of the builders you chose, not an algorithm guessing.",
  },
];

/** Brand panel shown next to the sign-in / sign-up forms. */
export default function Authstatic() {
  return (
    <div className="max-w-md">
      <p className="text-[11px] font-semibold tracking-[0.28em] text-ember-200 uppercase">
        Cove
      </p>

      <h1 className="font-display mt-4 text-[2.6rem] leading-[1.06] font-semibold text-white">
        A calmer place to share what you build.
      </h1>

      <p className="mt-4 text-sm leading-6 text-white/70">
        Cove is a small social space for people who make things. Post an update,
        get a real reply, keep the good threads.
      </p>

      <ul className="mt-8 space-y-4">
        {points.map((point) => (
          <li key={point.title} className="flex gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember-300" />
            <div>
              <p className="text-sm font-semibold text-white">{point.title}</p>
              <p className="mt-0.5 text-xs leading-5 text-white/60">
                {point.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
