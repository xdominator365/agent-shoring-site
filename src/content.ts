// All the words and facts on the site. Prices and rules come from the agent-shoring repo:
// docs/pricing-and-offer.md and CLAUDE.md. Change them there first, then here.

export const site = {
  portfolio: "https://xdominator365.github.io/myportfolio/",
  /** Business email for new jobs. While it is empty, the contact form sends people to the portfolio. */
  contactEmail: "agentshoring@gmail.com",
};

/** Set `foundingOpen` to false when five clients have signed. The offer then leaves the page. */
export const pricing = { founding: 40, standard: 80, foundingOpen: true, foundingHours: 40 };

export type Step = { title: string; body: string; gate?: 1 | 2 };

export const steps: Step[] = [
  {
    title: "We write your job down",
    body: "The intake agent turns your request into a short brief: the goal, what is included and what is not.",
  },
  {
    title: "You see the price first",
    body: "The estimate agent works out cost and risk. You get two options: only what you asked for, or what gives the best result.",
  },
  {
    title: "Gate one: the proposal",
    body: "Only Harshit can open this gate. No work starts until you agree to the scope and the price in writing.",
    gate: 1,
  },
  {
    title: "One specialist does the work",
    body: "Your job goes to the dock that fits it. Extra work needs your yes and its own price first.",
  },
  {
    title: "A different agent tests it",
    body: "The QA agent did not do the work. It checks the result against your brief. After two fails, Harshit steps in.",
  },
  {
    title: "Gate two: the delivery",
    body: "Harshit looks at the result and the test report. Nothing reaches you before this gate opens.",
    gate: 2,
  },
  {
    title: "Your result lands with proof",
    body: "A test result, a query, a screenshot or a file shows that the work does what the brief says.",
  },
];

export const services = [
  { name: "Automation and AI", job: "Send each new form entry to a sheet, with one welcome email, even if the form fires twice.", tools: "n8n, Make, Zapier, chatbots, AI agents" },
  { name: "Data analysis", job: "Find out why sales fell, on one page the owner can act on.", tools: "SQL, Excel, Python, Power BI, Tableau" },
  { name: "Data engineering", job: "Turn three messy CSV files into one clean table with tests.", tools: "Airflow, dbt, BigQuery, Snowflake, Postgres" },
  { name: "Websites and apps", job: "Build a booking page with login, where customers see only their own bookings.", tools: "React, Next.js, Node, Python, Postgres" },
  { name: "Cloud and DevOps", job: "Find savings in a cloud bill, with the risk of each one.", tools: "AWS, Azure, Google Cloud, Docker, Terraform" },
  { name: "Marketing", job: "Write three emails that bring back old customers.", tools: "SEO, content, email, ads, social" },
  { name: "Interface design", job: "Redesign a form that people give up on, with before and after.", tools: "Screens, wireframes, design systems" },
];

/** Honest on purpose: small jobs are cheaper with AI alone, and the page says so. */
export const choice = [
  {
    title: "Use AI yourself",
    rows: [
      ["Good for", "Emails, blog drafts, summaries, simple spreadsheets, and anything you can check yourself."],
      ["How it goes", "You ask, test and fix until it is right."],
      ["Who checks it", "You do."],
      ["What it costs", "Your AI plan and your own hours. If you have the time, this will cost you less."],
    ],
  },
  {
    title: "Hire Agent-shoring",
    rows: [
      ["Good for", "Connecting your apps, work on a live system, logins and payment steps, and jobs where a mistake would cost you money."],
      ["How it goes", "A short brief, a fixed price, the build, a separate check, then Harshit’s approval."],
      ["Who checks it", "A second agent tests it against your brief. Then Harshit checks it before you get it."],
      ["What it costs", "One fixed price for the job, agreed before we start."],
    ],
  },
];

/** Harshit's own record, from the portfolio's src/data/content.js. Change it there first. Never present it as Agent-shoring client work. */
export const strengths: { area: string; proof: string; link?: { text: string; href: string } }[] = [
  { area: "Backends and APIs", proof: "Cut system failures by about 30% at Accenture. Found and fixed the hard kind of bug that appears only when many requests hit the same data at once." },
  { area: "Speed under load", proof: "Raised peak load capacity by about 40% at Accenture, proven with load tests. Made database responses about 25% faster in an earlier job." },
  { area: "Cloud and releases", proof: "Made releases about 50% faster by automating them with Terraform. AWS Certified Developer, Associate level, valid to 2029." },
  { area: "Web apps", proof: "Took MyDhira, a practice trading app, from idea to live product with React, FastAPI and PostgreSQL. Try it yourself.", link: { text: "Open MyDhira", href: "https://dhira-gamma.vercel.app/" } },
];

/** Harshit's public profiles. Each link was opened signed out on 2026-12-24. Keep the details true to what the profile shows. */
export const profiles = [
  { name: "Upwork", offer: "Hire for one job or by the hour", detail: "See Harshit’s skills, projects and hourly rate.", href: "https://www.upwork.com/freelancers/~0173ce08588370d77d" },
  { name: "Fiverr", offer: "Pick a ready package", detail: "Each one shows its price and delivery time. The username is kushagra_yadav.", href: "https://www.fiverr.com/kushagra_yadav" },
  { name: "Contra", offer: "Look at the work first", detail: "See MyDhira and a sample automation, with pictures.", href: "https://contra.com/harshit_xizz5s12" },
];

export const nextSteps = [
  "We write a short brief and ask about anything that is missing.",
  "You get a fixed price that Harshit has approved.",
  "Nothing starts until you say yes in writing.",
];

export const needsYes = ["Message your customers", "Spend your money", "Delete your data", "Change your live system"];

export const dataRules = [
  { title: "Send a sample first", body: "We ask for masked or sample data before anything real." },
  { title: "Keep your passwords", body: "Give us our own login with limited access. You can switch it off at any time." },
  { title: "Leave these out", body: "We do not take card numbers, health records, government IDs or your users’ passwords." },
];

/** Finished sample projects. Never list one as client work. The section shows them once there is at least one. */
export const samples: { title: string; about: string; tests: [did: string, got: string][]; lesson: string }[] = [
  {
    title: "Website form to Google Sheet, with one welcome email",
    about: "Practice work for a made-up cleaning company. We ran these tests in a real Google account.",
    tests: [
      ["Sent the same form twice", "One row and one email"],
      ["Sent 10 copies at the same moment", "One row"],
      ["Renamed the sheet’s tab", "One alert email to the owner"],
    ],
    lesson: "Our own check failed the first version, because nobody was told when the tab’s name changed. We fixed that and tested it again.",
  },
];

export const faqs = [
  { question: "Why not just use Claude myself?", answer: "You can, and for small tasks you should. With us, you get a finished result at a fixed price. We test it against your brief, and Harshit checks it before you get it. If you have the time to do and check the work yourself, Claude alone will cost you less." },
  { question: "Is the work really done by AI?", answer: "Yes. The agents run on Claude by Anthropic. Harshit approves the proposal before you get it and the work before it is delivered." },
  { question: "What if I do not want AI to see my data?", answer: "Tell us before we start. We use AI on your data only with your written yes. Our agents are how we work, so without that yes we will not take the job." },
  { question: "What if I want changes?", answer: "One round of changes is part of the price. Your quote also says what an extra round costs." },
  { question: "Do I pay everything at once?", answer: "Jobs over $500 are split into milestones. Each payment is tied to something you can check." },
  { question: "Where are you based?", answer: "We work from India, for clients in the USA, Canada, Europe and Australia." },
];
