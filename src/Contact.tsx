import { useState } from "react";
import { nextSteps, site } from "./content";

/** Writes the visitor's message for them. Nothing is sent or stored by this page. */
export function Contact() {
  const [job, setJob] = useState({ need: "", budget: "", when: "" });
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const set = (key: keyof typeof job) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCopy("idle");
    setJob({ ...job, [key]: e.target.value });
  };
  const message = [
    "Hello Harshit,",
    `The job: ${job.need.trim()}`,
    job.budget.trim() && `My budget: ${job.budget.trim()}`,
    job.when.trim() && `I need it by: ${job.when.trim()}`,
  ].filter(Boolean).join("\n\n");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (site.contactEmail) {
      window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent("A job for Agent-shoring")}&body=${encodeURIComponent(message)}`;
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="container">
        <div>
          <h2>Tell us the job</h2>
          <p className="lead">Write it in your own words. Leave out passwords and private data.</p>
          <h3>What happens next</h3>
          <ol>
            {nextSteps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="need">What do you need?</label>
          <textarea id="need" rows={4} required value={job.need} onChange={set("need")} />
          <div className="pair">
            <div>
              <label htmlFor="budget">Your budget, if you have one</label>
              <input id="budget" value={job.budget} onChange={set("budget")} />
            </div>
            <div>
              <label htmlFor="when">When do you need it?</label>
              <input id="when" value={job.when} onChange={set("when")} />
            </div>
          </div>
          <div className="actions">
            <button className="button" type="submit">{site.contactEmail ? "Open it in your email" : "Copy the message"}</button>
            {site.contactEmail ? (
              <a className="button is-quiet" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            ) : (
              <a className="button is-quiet" href={site.portfolio} target="_blank" rel="noreferrer">Contact Harshit</a>
            )}
          </div>
          <p role="status" className="note">
            {copy === "done" && "Copied. Paste it in a message to Harshit; the contact details are on the portfolio."}
            {copy === "failed" && "Your browser blocked the copy. Select your text above and copy it by hand."}
          </p>
        </form>
      </div>
    </section>
  );
}
