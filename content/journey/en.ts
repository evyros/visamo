import { only, type Block, type BranchWait, type Couple, type Item, type JourneyTexts, type Question } from "./types";

const permanentEnd = (c: Couple) =>
  c.permanentResident || !c.married || c.sameSex ? "Permanent residency" : "Permanent status";

/** What the process ends with, and for whom (process.md, "Who can sponsor"). */
const afterA5 = ({ foreign, ...c }: Couple) =>
  c.permanentResident
    ? `At the end, ${foreign.name} becomes a permanent resident.`
    : c.married && !c.sameSex
      ? `At the end, ${foreign.name} chooses between citizenship and permanent residency.`
      : `At the end, ${foreign.name} becomes a permanent resident, and can then apply for citizenship.`;

const interVisa = ({ foreign }: Couple): Block => ({
  kind: "note",
  icon: "plane",
  title: "Ask for the inter-visa too",
  text: `It keeps the B/1 valid when ${foreign.name} travels abroad. Without it, leaving Israel ends the visa. Each of the two costs 205 NIS.`,
});

const insurance: Block = {
  kind: "note",
  icon: "shield",
  title: "Keep private health insurance",
  text: "Public health insurance doesn't cover B/1 holders. It comes with the A/5.",
};

const b1Gives = ({ foreign }: Couple): Block => ({
  kind: "tiles",
  short: true,
  title: `What ${foreign.name} can do now`,
  items: [
    { icon: "home", title: "Live in Israel" },
    { icon: "wallet", title: "Work in any field" },
    { icon: "plane", title: "Travel and return" },
  ],
});

const foreignWorkers = {
  q: "Is it the same B/1 that foreign workers get?",
  a: "No. Foreign workers get a B/1 for one employer or field. Partners can do any work.",
};

/** The first answer at their branch: the part of the usual range that fits how busy it is. Null when that isn't known. */
const branchWait = ({ branch, filed }: Couple): BranchWait | null => {
  if (!branch || branch.load === "unknown") return null;
  const title = `${branch.name} branch`;
  const average = "The average at all branches is about 2 months.";
  switch (branch.load) {
    case "lessBusy": {
      const wait = "3 to 6 weeks";
      return { load: branch.load, title, level: "Less busy branch", wait, text: `An answer here usually takes ${wait}. ${average}` };
    }
    case "typical": {
      const wait = "6 to 8 weeks";
      return { load: branch.load, title, level: "Moderately busy branch", wait, text: `An answer here usually takes ${wait}. ${average}` };
    }
    case "busier": {
      const wait = "2 to 4 months";
      const advice = filed ? "" : " A correction costs more time here too, so file only when everything is complete.";
      return { load: branch.load, title, level: "Busy branch", wait, text: `An answer here usually takes ${wait}. ${average}${advice}` };
    }
  }
};

/** How couples felt about their branch. None while too few reported on it, or it isn't chosen. */
const branchFelt = ({ branch }: Couple): Question[] =>
  branch?.felt
    ? [
        {
          q: `What do couples say about the ${branch.name} branch?`,
          a: `The numbers come from our branch survey.`,
          felt: { link: "our branch survey", note: "Remember, people share more when something goes wrong, so they lean negative." },
        },
      ]
    : [];

export const journeyEn: JourneyTexts = {
  preparing: (c) => ({
    summary: "Usually the hardest part. Start as early as you can.",
    // How long it takes is from practice (Evy, Dec 2026): it isn't in lib/knowledge.
    fact: { icon: "clock", text: "Expect 2 to 8 weeks" },
    blocks: [
      {
        kind: "lead",
        text: "For most couples, this is the hardest part of the process. Start as early as possible, and expect it to take 2 to 8 weeks. Documents from abroad take the longest, so begin with them.",
      },
      {
        kind: "tiles",
        title: "What to check",
        items: [
          { icon: "certificate", title: "Certified", text: "Documents from abroad need an apostille or consular legalization, from the country that issued them" },
          {
            icon: "globe",
            title: "Translated, if needed",
            text: c.start === "bothAbroad" ? "The consulate accepts Hebrew or English" : "In practice, most clerks accept English",
          },
          {
            icon: "clock",
            title: "Recent",
            text:
              c.start === "bothAbroad"
                ? "The civil status certificate has to be from the last 6 months"
                : "Civil status and police certificates have to be from the 6 months before you file",
          },
          { icon: "idCard", title: `${c.foreign.name}'s passport`, text: "Valid for at least 2 more years" },
        ],
      },
      {
        kind: "note",
        icon: "help",
        title: "Can't get one of the documents?",
        text: "Sometimes a document doesn't exist, or there's no way for you to get it. Almost every scenario has an alternative. Just ask, and the chat will tell you what to do.",
        ask: true,
      },
      c.start === "bothAbroad"
        ? {
            kind: "note",
            icon: "building",
            title: "Contact the consulate early",
            text: "It sets the appointment, and gives you its list of documents. It turns down a request that's missing some of them.",
          }
        : {
            kind: "note",
            icon: "info",
            title: "File only when everything is ready",
            text: "An incorrect document, or even a missing detail, can delay your file by weeks and months.",
          },
      ...only<Block>(c.marriedOutsideIsrael && c.start !== "bothAbroad", {
        kind: "note",
        icon: "heart",
        title: "Register your marriage first",
        text: "You have to be registered as married with Misrad Hapnim before you file.",
      }),
      ...only<Block>(c.otherParent, {
        kind: "note",
        icon: "child",
        title: "Get the other parent's consent early",
        text: "Otherwise the ministry writes to them, and waits up to 6 months for an answer. They can sign at an Israeli consulate, or in front of a notary with an apostille.",
      }),
      { kind: "documents", label: "Go to your documents", text: "The full list for your case" },
    ],
  }),

  consulate: ({ foreign }) => ({
    summary: "The consulate sends your request to Israel, and you wait for the entry permit.",
    blocks: [
      {
        kind: "steps",
        title: "What happens to your request",
        items: [
          { icon: "building", title: "The consulate checks it", text: "It goes over your documents and passes the request on" },
          { icon: "mail", title: "Israel decides", text: "The Population and Immigration Authority approves the entry, not the consulate" },
          { icon: "idCard", title: "You get the visa", text: `The consulate puts it in ${foreign.name}'s passport, usually a B/2` },
        ],
      },
      {
        kind: "note",
        icon: "plane",
        title: "Don't fly in as tourists instead",
        text: `Without the entry permit, ${foreign.name} is likely to be stopped at border control and flown back.`,
      },
      {
        kind: "faq",
        items: [
          {
            q: "Does an interview at the consulate count in Israel?",
            a: "No. It's only for the entry permit. You still go through the interview in Israel, after you arrive.",
          },
        ],
      },
    ],
  }),

  filed: (c) => {
    const branch = branchWait(c);
    return {
      summary: "The branch goes over your application and sends you an answer.",
      fact: { icon: "clock", text: branch ? `Usually ${branch.wait}` : "About 2 months" },
      blocks: [
        {
          kind: "range",
          title: "How long it takes",
          items: [
            { title: "3 weeks", text: "The fastest branches" },
            { title: "2 months", text: "On average" },
            { title: "4 months", text: "The slowest branches" },
          ],
          ...(branch && { branch }),
        },
        {
          kind: "fork",
          title: "The answer is one of two",
          items: [
            { icon: "clock", title: "A first appointment", text: "Usually a few weeks to a few months ahead" },
            { icon: "file", title: "Corrections or missing documents", text: "You have 45 days to fix or send what they ask for" },
          ],
        },
        c.start === "partnerAbroad"
          ? {
              kind: "note",
              icon: "globe",
              title: `${c.foreign.name} waits abroad from now on`,
              text: `Until the entry permit is granted, ${c.foreign.name} is likely to be refused entry to Israel, even for a visit.`,
            }
          : c.noValidVisa
            ? {
                kind: "note",
                icon: "info",
                title: `${c.foreign.name} has no valid visa`,
                text: "In practice, this doesn't affect eligibility for the partner visa. But the office interviews you first, and looks at the file more closely.",
              }
            : {
                kind: "note",
                icon: "idCard",
                title: `Keep ${c.foreign.name}'s visa valid`,
                text: "If it's about to expire before the first B/1, schedule an appointment with your branch, go there in person, and ask for an extension.",
              },
        {
          kind: "faq",
          items: [
            ...branchFelt(c),
            {
              q: "What if we hear nothing?",
              a: "It depends on how busy your branch is, so choose the right time to contact it. Start with an email, with both your names, your ID and passport numbers, and the reference number. If they don't answer, schedule an appointment and go there in person.",
            },
            {
              q: "What if they asked for a correction in our file?",
              a: "If there was a mistake, a missing detail or a missing document in your file, Misrad Hapnim will ask you to provide them with the fix. You get it and send it to the branch. That will probably cost you another long wait for them to reply, depending on your branch's busyness.",
            },
            c.start === "partnerAbroad"
              ? {
                  q: `Can ${c.israeli.name} be abroad while we wait?`,
                  a: "Not for long. The office is unlikely to move the file forward while the Israeli partner is abroad for long.",
                }
              : {
                  q: `Can ${c.foreign.name} leave Israel while we wait?`,
                  a: `Yes, but without a valid visa to return on, ${c.foreign.name} won't be let back in until an entry permit is granted.`,
                },
            {
              q: "What if the office closes our file?",
              a: "It sends a letter saying why, and you have 21 days to object in writing. Keep the confirmation of every document you send.",
            },
          ],
        },
      ],
    };
  },

  firstAppointment: (c) => {
    const alone = c.start === "partnerAbroad";
    return {
      summary: alone
        ? `${c.israeli.name} goes to the branch, and the clerk goes over your documents.`
        : "You go to the branch together, and the clerk goes over your documents.",
      fact: alone ? { icon: "user", text: `${c.israeli.name}, alone` } : { icon: "people", text: "Both of you" },
      blocks: [
        alone
          ? { kind: "appointment", who: `${c.israeli.name}, alone`, whoNote: `${c.foreign.name} stays abroad` }
          : { kind: "appointment", who: "Both of you" },
        {
          kind: "tiles",
          title: "What to bring",
          items: [
            { icon: "certificate", title: "Originals from abroad", text: "Certified and translated, with photocopies" },
            {
              icon: "home",
              title: "Updated center of life documents",
              text: "Time has passed since you filed, so bring recent bills, payslips and bank statements",
            },
            { icon: "idCard", title: `${c.israeli.name}'s Teudat Zehut`, text: "And a copy. A driver's license isn't enough" },
            // From abroad, a copy is enough, and it's among what they sent online.
            ...only<Item>(!alone, { icon: "globe", title: `${c.foreign.name}'s passport`, text: "And a copy" }),
            { icon: "copy", title: "Copies of what you sent online", text: "And anything else the office asked for" },
          ],
        },
        {
          kind: "fork",
          title: "How it can go",
          items: [
            {
              icon: "check",
              title: "Everything is in order",
              text: alone
                ? `You get ${c.foreign.name}'s entry permit, on the spot or within a few weeks`
                : c.noValidVisa
                  ? "The office interviews you both, and decides how to continue"
                  : c.married
                    ? `${c.foreign.name} gets the B/1 visa there, without an interview`
                    : c.nativ
                      ? "Next come the Nativ check and the interview"
                      : "The next step is an interview with you both",
            },
            {
              icon: "file",
              title: "The office needs more",
              text: alone
                ? `You get 45 days to bring it, or you're both interviewed, ${c.foreign.name} at the consulate`
                : "You get 45 days to bring what's missing",
            },
          ],
        },
        ...only<Block>(alone, {
          kind: "note",
          icon: "send",
          title: "The originals have to be in Israel",
          text: `If ${c.foreign.name} still has some of them, send them to ${c.israeli.name} by courier, in time for the appointment.`,
        }),
        ...only<Block>(!alone && !c.married && !c.noValidVisa, {
          kind: "note",
          icon: "chat",
          title: "Ask for the interview at this appointment",
          text: "By procedure 5.2.0009, clause 10, it's held then whenever possible. Otherwise the office sets a date, and the wait often passes 6 months.",
        }),
        {
          kind: "faq",
          items: [
            { q: "Can someone else go for us?", a: "No. No one can go to a Misrad Hapnim branch in your place." },
            {
              q: "Can the office ask for a deposit?",
              a: `Yes. It can approve the ${alone ? "entry permit" : "visa"} on condition that you leave a deposit, most often 30,000 NIS. It's returned later.`,
            },
          ],
        },
      ],
    };
  },

  entryPermit: (c) => {
    const together = c.start === "bothAbroad";
    return {
      summary: together ? "You can move to Israel together." : `${c.foreign.name} can come to Israel.`,
      ...(!together && { fact: { icon: "clock", text: "Usually within 3 months" } }),
      blocks: [
        {
          kind: "steps",
          title: together ? "What's next" : "Before the flight",
          items: together
            ? [
                { icon: "idCard", title: "Check the visa", text: `It's in ${c.foreign.name}'s passport, and valid for a set period` },
                { icon: "plane", title: "Fly to Israel together", text: "While the visa is valid" },
                { icon: "globe", title: "File online", text: `Within 30 days of ${c.foreign.name}'s arrival` },
              ]
            : [
                { icon: "mail", title: "Tell your clerk", text: `Send the date ${c.foreign.name} plans to arrive, and ask them to confirm it` },
                c.visaExempt === "no"
                  ? { icon: "building", title: "Get a B/2 visa", text: `At the Israeli consulate where ${c.foreign.name} lives` }
                  : {
                      icon: "form",
                      title: "Apply for the ETA\u2011IL",
                      text: `Choose “Visit (tourism)” and “up to 90 days”${c.visaExempt === "biometric" ? ". It takes a biometric passport: without one, get a B/2 visa at the consulate" : ""}`,
                    },
                {
                  icon: "plane",
                  title: "Fly to Israel",
                  text: c.visaExempt === "yes" ? `${c.foreign.name} doesn't need a visa before the flight` : "Offices expect it within 3 months of the permit",
                },
              ],
        },
        ...only<Block>(!together && c.visaExempt !== "no", {
          kind: "note",
          icon: "info",
          title: "Nothing to show at the border",
          text: "In practice, no written proof of the permit is needed.",
        }),
        {
          kind: "faq",
          items: [
            {
              q: `Can ${c.foreign.name} fly on a one-way ticket?`,
              a: `Yes. With the entry permit, airlines let ${c.foreign.name} board, even on a one-way ticket.`,
            },
            ...only(!together, {
              q: `What if ${c.foreign.name} can't come within 3 months?`,
              a: `Contact your branch, tell them about your plans and why ${c.foreign.name} can't come within 3 months, and ask for an extension.`,
            }),
          ],
        },
      ],
    };
  },

  arrived: (c) =>
    c.start === "bothAbroad"
      ? {
          summary: "You're in Israel. Now you file the full application.",
          fact: { icon: "clock", text: "Within 30 days" },
          blocks: [
            {
              kind: "steps",
              title: "What to do now",
              items: [
                { icon: "home", title: "Update your address", text: `The application goes to the branch of the address in ${c.israeli.name}'s Teudat Zehut` },
                { icon: "globe", title: "File online", text: `On gov.il, within 30 days of ${c.foreign.name}'s arrival` },
                { icon: "receipt", title: "Pay the fee", text: "1,085 NIS in 2026, for opening the file" },
              ],
            },
            ...only<Block>(c.marriedOutsideIsrael, {
              kind: "note",
              icon: "heart",
              title: "Register your marriage first",
              text: "You have to be registered as married with Misrad Hapnim before you file.",
            }),
            {
              kind: "note",
              icon: "info",
              title: "The entry permit doesn't start the process",
              text: "The application does. From here on, it's the same as for a couple who already lives in Israel.",
            },
            { kind: "documents", label: "Go to your documents", text: "The full list for your case" },
          ],
        }
      : {
          summary: `${c.foreign.name} lands, and you let your branch know.`,
          blocks: [
            {
              kind: "steps",
              title: "What happens now",
              items: [
                { icon: "plane", title: `${c.foreign.name} enters on a B/2 visa`, text: "It's a status in between" },
                { icon: "mail", title: "You tell your branch", text: `As soon as ${c.foreign.name} arrives, by email or in person` },
                c.married
                  ? { icon: "building", title: "The office calls you in", text: "To get the B/1 visa. From now on, you go together" }
                  : c.nativ
                    ? { icon: "form", title: "Nativ comes next", text: "The office tells you to fill in its online questionnaire" }
                    : { icon: "chat", title: "The office sets an interview", text: "With both of you, before the B/1 visa" },
              ],
            },
            ...only<Block>(!c.married, {
              kind: "note",
              icon: "clock",
              title: "The wait for an interview can be long",
              text: "It often passes 6 months, and at the busiest branches it can reach a year.",
            }),
            {
              kind: "faq",
              items: [
                {
                  q: "What if the B/2 runs out before the B/1?",
                  a: "Schedule an appointment with your branch, go there in person, and ask for an extension. They should grant it.",
                },
              ],
            },
          ],
        },

  b1: (c) => ({
    summary: `${c.foreign.name} can live and work in Israel.`,
    fact: { icon: "clock", text: "Usually for 6 months" },
    blocks: [
      { kind: "lead", text: "It's the visa for the time until the A/5: the office uses it to interview you and decide." },
      b1Gives(c),
      interVisa(c),
      insurance,
      { kind: "faq", items: [foreignWorkers] },
    ],
  }),

  nativ: (c) => ({
    summary: "An online questionnaire, then a short interview in Jerusalem.",
    fact: { icon: "people", text: "Both of you" },
    blocks: [
      {
        kind: "lead",
        text: `Misrad Hapnim asks Nativ, a government office, for its opinion on partners from the former Soviet Union. You complete it before the ${c.married ? "A/5" : "B/1"}.`,
      },
      {
        kind: "steps",
        title: "How it works",
        items: [
          { icon: "form", title: "Fill in the questionnaire", text: "Online, when Misrad Hapnim tells you to" },
          { icon: "clock", title: "Wait for Nativ's call", text: "It can take long. If you hear nothing within a month, contact them" },
          { icon: "chat", title: "Go to the interview", text: "A short one, together, at Nativ's offices in Jerusalem" },
        ],
      },
      {
        kind: "note",
        icon: "folder",
        title: `Have ${c.foreign.name}'s papers in Israel`,
        text: "Nativ may ask for documents that aren't in your file, such as diplomas and the work record book.",
      },
    ],
  }),

  interview: (c) => ({
    summary: "The office asks about your life together, usually one at a time.",
    fact: { icon: "people", text: "Both of you" },
    blocks: [
      { kind: "lead", text: "It's the office's main way to check that your relationship is genuine. Your answers are compared." },
      {
        kind: "tiles",
        short: true,
        title: "What they ask about",
        items: [
          { icon: "heart", title: "How you met" },
          { icon: "people", title: "Family and friends" },
          { icon: "wallet", title: "Work and money" },
          { icon: "home", title: "Your home" },
          { icon: "plane", title: "Your last holiday" },
          { icon: "compass", title: "Your plans" },
        ],
      },
      {
        kind: "tiles",
        title: "What to bring",
        items: [
          { icon: "heart", title: "New evidence of your relationship", text: "From after you last sent documents" },
          { icon: "home", title: "Proof of your home in Israel", text: "The lease, the bills and the rest, up to date" },
        ],
      },
      {
        kind: "note",
        icon: "info",
        title: "It's fine not to remember",
        text: "A wrong answer stated firmly does more harm than “I don't remember”.",
      },
      {
        kind: "faq",
        items: [
          {
            q: "What language is it in?",
            a: `Usually English for ${c.foreign.name} and Hebrew for ${c.israeli.name}. If either of you isn't fluent, tell the office as early as you can, and it arranges a translator. You can't bring your own.`,
          },
          {
            q: "When do we hear back?",
            a: "Some offices decide on the spot, others take a few days to a few weeks. Write to the office if you've heard nothing after 3 weeks.",
          },
          { q: "Can someone come with us?", a: "Yes. You can bring a person to accompany you, a lawyer for example." },
        ],
      },
    ],
  }),

  approvedB1: (c) => ({
    summary: `${c.foreign.name} can live and work in Israel.`,
    fact: { icon: "clock", text: "Usually for a year" },
    blocks: [
      b1Gives(c),
      {
        kind: "road",
        title: "What comes after",
        parts: [
          { label: "3 years on B/1", years: 3 },
          { label: "4 years on A/5", years: 4 },
        ],
        end: permanentEnd(c),
        text: `The visas are renewed along the way. ${afterA5(c)}`,
      },
      interVisa(c),
      insurance,
      {
        kind: "faq",
        items: [
          {
            q: "What if we get married along the way?",
            a: `You move to the married track. ${c.foreign.name} can then move up to the A/5, once the file is converted and you're interviewed.`,
          },
          foreignWorkers,
        ],
      },
    ],
  }),

  approvedA5: (c) => ({
    summary: `${c.foreign.name} becomes a temporary resident of Israel.`,
    fact: { icon: "clock", text: "4 years in all" },
    blocks: [
      {
        kind: "tiles",
        short: true,
        title: `What ${c.foreign.name} gets`,
        items: [
          { icon: "idCard", title: "An Israeli ID" },
          { icon: "shield", title: "Public health insurance" },
          { icon: "people", title: "A resident's rights" },
        ],
      },
      {
        kind: "road",
        title: "What comes after",
        parts: [1, 2, 3, 4].map((year) => ({ label: `Year ${year}`, years: 1 })),
        end: permanentEnd(c),
        text: afterA5(c),
      },
      {
        kind: "note",
        icon: "refresh",
        title: "The visa is renewed along the way",
        text: "Each time, you bring updated documents and show that you live together in Israel.",
      },
      {
        kind: "faq",
        items: [
          {
            q: "When does public health insurance start?",
            a: `With the A/5, if ${c.foreign.name} has lived in Israel for at least 183 days in the year that starts 6 months before it. Days on the B/1 count.`,
          },
        ],
      },
    ],
  }),
};
