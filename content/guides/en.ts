import type { Guides } from "./types";

export const guidesEn: Guides = {
  labels: {
    guides: "Guides",
    updated: "Last updated",
    shortAnswer: "The short answer",
    onThisPage: "On this page",
    faq: "Questions couples ask",
    related: "Related guides",
    readingTime: "{minutes} min read",
    docTags: {
      married: "Married couples only",
      commonLaw: "Common-law couples only",
      abroad: "Apostille required",
    },
    signedBefore: { one: "Signed in front of:", many: "Signed in front of one of these:" },
  },
  index: {
    metaTitle: "Guides to the Israel Partner Visa",
    description:
      "Clear, up-to-date guides to the Israel partner visa: the gradual process, the B/1 and A/5 visas, and what to expect at each step.",
    title: "Guides to the Israel partner visa",
    intro:
      "Everything about getting status in Israel for the foreign partner of an Israeli, explained step by step and drawn from seven sources, from the official procedures to couples who went through it.",
    startHere: "Start here",
    groups: {
      steps: { title: "Step by step", intro: "Getting through the process." },
      visas: { title: "The visas", intro: "What each stage gives you." },
      situation: { title: "Your situation", intro: "If this is you." },
    },
  },
  docs: {
    "partner-visa-israel": {
      metaTitle: "Israel Partner Visa: The Complete Guide (2026)",
      description:
        "How the foreign partner of an Israeli gets status: the gradual process, B/1 to A/5, how long it takes for married and common-law couples, and who can apply.",
      facts: ["B/1 → A/5 → permanent status", "Married & common-law"],
      title: "The Israel partner visa: how it works",
      answer: [
        "The foreign partner of an Israeli gets status in Israel through the **gradual process** (ההליך המדורג): a few years on temporary visas, then permanent status.",
        "They usually start on a **B/1** visa, which lets them live and work in Israel, move up to **A/5** temporary residency, and at the end get citizenship or permanent residency.",
        "**Married and common-law couples** can apply, same-sex couples included.",
      ],
      updated: "2026-11-30",
      sections: [
        {
          id: "how-long",
          heading: "How long it takes",
          body: [
            "By the procedures, the process is measured in time, not in the number of visas. For a partner of an Israeli citizen:",
            {
              figure: "years",
              legend: { b1: "B/1", a5: "A/5", end: "Permanent status" },
              tracks: [
                { name: "Married", total: "Up to 4½ years", b1: 6, a5: 48 },
                { name: "Common-law", total: "7 years", b1: 36, a5: 48 },
              ],
              caption: "Years on each visa, from the B/1 to permanent status.",
            },
            {
              table: {
                head: ["Your track", "On B/1", "On A/5", "Then"],
                rows: [
                  ["Married, a man and a woman", "Up to 6 months", "4 years", "A choice between citizenship and permanent residency"],
                  ["Married, same sex", "Up to 6 months", "4 years", "Permanent residency, then you can apply for citizenship"],
                  ["Common-law", "3 years", "4 years", "Permanent residency, then you can apply for citizenship"],
                ],
              },
            },
            "Before any of this comes the wait for an answer to your application. It takes between a few weeks and a few months, depending on the [Misrad Hapnim](/guide/glossary#misrad-hapnim) branch, and the appointment it gives may be months later. See [how long each stage takes](guide:partner-visa-timeline).",
            "If you marry during the process, you move to the married track.",
          ],
        },
        {
          id: "tracks",
          heading: "Married or common-law: which track you're on",
          body: [
            {
              list: [
                "**Married couples** follow procedure 5.2.0008. Same-sex married couples go through it too.",
                "**Common-law couples** (ידועים בציבור), same-sex couples included, follow procedure 5.2.0009. It needs more proof that you live together, and proof that you're both free to marry. [The guide for common-law couples](guide:common-law-couples)",
              ],
            },
            "A partnership registered abroad, a Spanish pareja de hecho for example, goes through the common-law procedure: in Israel, you're a common-law couple.",
          ],
        },
        {
          id: "marriage",
          heading: "Marriages that count",
          body: [
            "Israel has no civil marriage: a marriage in Israel goes through a religious court, which usually needs you to share a religion. Couples who can't marry here marry abroad (in Cyprus, for example) or online (through Utah), and Israel registers the marriage.",
            "The civil union register in Israel, Brit Hazugiot (ברית הזוגיות), doesn't count for the gradual process.",
          ],
        },
        {
          id: "visas",
          heading: "The two visas",
          body: [
            {
              figure: "path",
              stages: [
                { title: "B/1", text: "Live and work in Israel" },
                { title: "A/5", text: "An Israeli ID number and health insurance" },
                { title: "Permanent status", text: "Citizenship or permanent residency" },
              ],
              caption: "The gradual process: two temporary visas, then permanent status.",
            },
            "**B/1** (ב/1 כללי) is an unrestricted work visa marked \"partner\". The foreign partner can live with you in Israel and work in any field, as an employee or self-employed. It doesn't come with public health insurance. [More about the B/1 visa](guide:b1-visa)",
            "**A/5** (א/5) is temporary residency: an Israeli ID number, and the social rights of a resident, including public health insurance. [More about the A/5 visa](guide:a5-visa)",
          ],
        },
        {
          id: "steps",
          heading: "The steps, in order",
          body: [
            {
              figure: "detour",
              steps: [
                "**Gather the documents,** starting with the ones from abroad: they take the longest. A document from abroad needs an apostille or consular legalization from the country that issued it, and often a translation. [The full list of documents](guide:partner-visa-documents)",
                "**File the application online.** The Israeli partner logs in with the government's identification system, you upload the documents, and pay the fee for opening the file: 1,085 NIS in 2026.",
                "**Wait for an answer:** a request for more documents, or a first appointment at your Misrad Hapnim branch.",
                "**The first appointment.** The clerk goes over your original documents. If the foreign partner is abroad and everything is in order, the office grants the entry permit, at the appointment or a couple of weeks later, and the foreign partner comes to Israel. [The entry permit](guide:entry-permit)",
                "**The B/1 visa.** Married couples with a complete file get it without an interview. Common-law couples are interviewed first.",
                "**The interview.** Each of you answers questions about your daily life and your relationship, separately, and the answers are compared. For married couples, it comes before the A/5.",
                "**The A/5 visa,** and after it, permanent status.",
              ],
            },
            {
              process: {
                title: "The steps for your situation",
                text: "The steps change with your situation. Answer 3 questions, and see your whole process, with what to watch for at each step.",
                questions: ["Married or not?", "Where do you each live?", "Have you lived together?"],
                button: "See your steps",
              },
            },
            {
              note: "If the foreign partner is abroad, don't move to Israel as a tourist before the entry permit: coming as a tourist to stay goes against Israel's immigration policy. If you both live abroad, you start at the Israeli consulate in your country instead, and file after you arrive. [When you both live abroad](guide:both-partners-abroad)",
            },
          ],
        },
        {
          id: "sponsor",
          heading: "Who can sponsor",
          body: [
            {
              checks: [
                {
                  title: "Can sponsor a partner",
                  verdict: "yes",
                  items: [
                    "**An Israeli citizen.** A married partner of a different sex ends the process with a choice of citizenship or permanent residency. A common-law partner, or a married partner of the same sex, gets permanent residency first, and can then apply for citizenship.",
                    "**A permanent resident** (תושב קבע). The foreign partner ends with permanent residency, not citizenship, and the check that your life is centered in Israel is usually stricter.",
                  ],
                },
                {
                  title: "Can't sponsor a partner",
                  verdict: "no",
                  items: ["**A temporary resident (A/5)** generally can't sponsor a partner."],
                },
              ],
            },
          ],
        },
        {
          id: "not-for",
          heading: "Who this process isn't for",
          body: [
            {
              checks: [
                {
                  title: "Not through the gradual process",
                  verdict: "no",
                  items: [
                    "**A foreign partner who can immigrate under the Law of Return** (Jewish, or with a Jewish parent or grandparent) does that instead: a different and faster route.",
                    "**Residents of the Palestinian territories, and citizens of Iran, Iraq, Syria and Lebanon,** fall under the Citizenship and Entry into Israel Law. Most can't use the gradual process.",
                    "**Someone who has publicly called for a boycott of Israel,** denied the Holocaust or the October 7, 2023 massacre, or supported prosecuting Israeli soldiers or security personnel abroad or in an international court for their service: the Entry into Israel Law bars them from status in Israel.",
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "closer-look",
          heading: "What the office looks at closely",
          body: [
            "The clerks have wide discretion in deciding whether a relationship is genuine. They look more closely at:",
            {
              list: [
                "A big age gap, or a short relationship.",
                "A couple who met only online, or one partner who depends on the other.",
                "An Israeli partner who sponsored a foreign partner before. It doesn't change the documents you need.",
              ],
            },
            "A couple who has never met in person is very unlikely to be approved: apply after you've met and spent time together. And the address in the Israeli partner's Teudat Zehut has to be where you really live: it's checked throughout the process.",
          ],
        },
      ],
      faq: [
        {
          q: "Where do we start?",
          a: "By collecting your documents, before you submit the online form, starting with the ones from abroad, since they take the longest to get. Which documents you need depends on your case. Visamo's free guide shows you which ones your file needs, and how to get each one.",
          signup: "See which documents you need, free",
        },
        {
          q: "What is the gradual process?",
          a: "The gradual process (ההליך המדורג) is how the foreign partner of an Israeli gets status in Israel: a few years on temporary visas, B/1 and then A/5, before permanent status. Married couples are on B/1 for up to 6 months and on A/5 for 4 years. Common-law couples are on B/1 for 3 years and on A/5 for 4 years.",
        },
        {
          q: "How long does the entry permit take?",
          a: "If the Israeli partner lives in Israel, it depends on your branch's backlog, how complete your file is, and the foreign partner's country. The faster branches usually grant it within a few weeks, and busy branches take a few months. It can't be predicted: plan for a few months.",
        },
        {
          q: "How long until we get an interview?",
          a: "It depends on your track. Common-law couples are interviewed before the first B/1 visa, once you're both in Israel: ask for the interview at the appointment where you show the original documents (procedure 5.2.0009, clause 10), or the office sets a date, which at busy branches can be up to a year away. Married couples aren't interviewed before the B/1: the first interview comes before the A/5, during the up to 6 months on B/1.",
        },
        {
          q: "Do we have to be married?",
          a: "No. Common-law couples (ידועים בציבור) apply through procedure 5.2.0009. You need more proof that you live together, and proof that you're both free to marry.",
        },
        {
          q: "Can same-sex couples apply?",
          a: "Yes, married or common-law. A married same-sex couple is on B/1 for up to 6 months, then A/5 for 4 years, then gets permanent residency, with the option to apply for citizenship after it.",
        },
        {
          q: "Can my partner work in Israel?",
          a: "Yes, from the B/1 visa: it's an unrestricted work visa, so they can work in any field, as an employee or self-employed.",
        },
        {
          q: "How much does it cost?",
          a: "In 2026, the fee for opening the file is 1,085 NIS, for married and common-law couples alike. The B/1 visa costs 205 NIS, and the inter-visa another 205 NIS. Getting, certifying and translating the documents costs extra.",
        },
        {
          q: "Can my partner come to Israel before we start the process?",
          a: "No, not to move here: the foreign partner needs an entry permit first. Coming as a tourist to stay and live together in Israel goes against Israel's immigration policy. A real visit before you file is fine.",
        },
      ],
      related: ["b1-visa", "a5-visa"],
      cta: {
        title: "Start with your personal document list",
        body: "Answer a few questions about the two of you, and see exactly which documents your file needs. Free.",
      },
    },

    "a5-visa": {
      metaTitle: "A/5 Visa in Israel for Partners: Timeline and What to Expect",
      description:
        "A/5 (A5, א/5) is temporary residency in Israel. When partners of Israelis get it on each track, the interview before it, the Teudat Zehut and health insurance, the renewals, and what comes after.",
      facts: ["4 years", "Teudat Zehut", "Public health insurance"],
      title: "The A/5 visa for partners of Israelis: timeline and what to expect",
      answer:
        "**A/5** (א/5, often written A5) is temporary residency in Israel. For the foreign partner of an Israeli, it's the second stage of the gradual process, after B/1: a **Teudat Zehut** with an Israeli ID number, and the social rights of a resident, including **public health insurance** once you've lived in Israel long enough. Married couples get it after up to 6 months on B/1, common-law couples after 3 years. It lasts **4 years**, renewed along the way, before permanent status.",
      updated: "2026-11-21",
      sections: [
        {
          id: "where",
          heading: "Where A/5 fits",
          body: [
            {
              figure: "path",
              stages: [
                { title: "B/1", text: "Live and work in Israel" },
                { title: "A/5", text: "A Teudat Zehut and health insurance" },
                { title: "Permanent status", text: "Citizenship or permanent residency" },
              ],
              current: 1,
              caption: "A/5 is the second stage, between the B/1 and permanent status.",
            },
            "A/5 makes the foreign partner a temporary resident (תושב ארעי). **For married couples, the gradual process itself starts with the A/5:** the months on B/1 before it are a status in between, and aren't counted (procedure 5.2.0008). For common-law couples, the 3 years on B/1 are part of the process, and the 4 years on A/5 come after them.",
          ],
        },
        {
          id: "what-it-gives",
          heading: "What A/5 gives you",
          body: [
            "Compared with the B/1 before it:",
            {
              table: {
                head: ["", "B/1 (ב/1 כללי)", "A/5 (א/5)"],
                rows: [
                  ["Status", "A work visa, marked \"partner\"", "Temporary resident"],
                  ["Teudat Zehut and Israeli ID number", "No", "Yes"],
                  ["Resident for National Insurance", "No", "Yes"],
                  ["Public health insurance", "No: private insurance is needed", "Yes, once you've lived in Israel long enough ([below](#health))"],
                ],
              },
            },
          ],
        },
        {
          id: "when",
          heading: "When you get it",
          body: [
            {
              figure: "years",
              legend: { b1: "B/1", a5: "A/5", end: "Permanent status" },
              tracks: [
                { name: "Married", total: "Up to 4½ years", b1: 6, a5: 48 },
                { name: "Common-law", total: "7 years", b1: 36, a5: 48 },
              ],
              caption: "Years on each visa: the A/5 is the longer part on both tracks.",
            },
            {
              list: [
                "**Married, a man and a woman:** after up to 6 months on B/1, the time the office has to interview you and decide on the A/5.",
                "**Married, same sex:** after up to 6 months on B/1.",
                "**Common-law:** after 3 years on B/1.",
              ],
            },
            "**If you marry while on B/1,** you move to the married track: you can move up to A/5 once your file is converted and you're interviewed.",
            "**From the former USSR:** married couples get the B/1 first, but have to complete the Nativ check before they can move up to A/5.",
            {
              process: {
                title: "Haven't started yet?",
                text: "Your way to the A/5 depends mainly on 3 questions. Answer them, and see every step to the A/5.",
                button: "See your steps to the A/5",
              },
            },
          ],
        },
        {
          id: "interview",
          heading: "The interview before A/5",
          body: [
            "For married couples, the first interview comes before the A/5. It's the office's main way to check that your relationship is genuine.",
            {
              steps: [
                "**On B/1,** for up to 6 months: the time the office has to check your file and interview you.",
                "**The interview,** about your daily life and your relationship. Your answers are compared.",
                "**The decision.** Some offices decide on the spot, others take a few days to a few weeks.",
                "**The A/5,** once it's approved.",
              ],
            },
            {
              list: [
                "**Separately.** Even when it's called a shared interview, you're usually questioned one at a time, while the other waits outside.",
                "**The questions** are about how you met, your families, your friends, your work and money, your home, your last holiday together, and your plans.",
                "**The language** is usually English for the foreign partner and Hebrew for the Israeli partner. If either of you isn't fluent, tell the office as early as you can: it arranges a translator. You can't bring your own.",
                "**The record** is typed in Hebrew, and you're asked to sign it. If you don't read Hebrew, ask the clerk to translate it before you sign.",
              ],
            },
            "Tell the truth, and if you don't remember something, say so rather than guess. Bring the documents about your life together and the evidence of your relationship you've gathered since you last sent documents.",
            "Ask the clerk when to expect the decision, and write to the office if you've heard nothing after 3 weeks. When answers didn't match, the office may approve on condition of a deposit (ערבות) rather than refuse. If the application is refused, ask for the interview record: the office gives it only to those who ask.",
          ],
        },
        {
          id: "health",
          heading: "Health insurance with A/5",
          body: [
            "With A/5, the foreign partner becomes a resident for National Insurance, and gets public health insurance if they've lived in Israel **at least 183 days in the year that starts 6 months before the A/5**. Days on B/1 count (National Insurance Law §2A).",
            "Until then, on B/1, the foreign partner needs private health insurance: [how couples arrange it](guide:b1-visa).",
          ],
        },
        {
          id: "renewals",
          heading: "Renewing the A/5",
          body: [
            "The first A/5 is given for a year. After that, the procedure lets your branch extend it for **up to 2 years at a time**, but some branches still renew it **every year**. Either way, it's 4 years on A/5 in all.",
            {
              figure: "renewals",
              legend: { visa: "An A/5 visa", renewal: "A renewal", end: "Permanent status" },
              rows: [
                {
                  name: "Up to 2 years at a time",
                  total: "2 renewals",
                  stickers: [
                    { months: 12, label: "1 year" },
                    { months: 24, label: "2 years" },
                    { months: 12, label: "1 year" },
                  ],
                },
                {
                  name: "Every year",
                  total: "3 renewals",
                  stickers: [
                    { months: 12, label: "1 year" },
                    { months: 12, label: "1 year" },
                    { months: 12, label: "1 year" },
                    { months: 12, label: "1 year" },
                  ],
                },
              ],
              caption: "The same 4 years on A/5: how often you renew depends on your branch.",
            },
            "At every renewal, you bring updated documents, and show again that your relationship is genuine and that you live together in Israel. There's an interview at the renewals too.",
          ],
        },
        {
          id: "after",
          heading: "After A/5",
          body: [
            "After 4 years on A/5, the foreign partner gets permanent status. Which one depends on the Israeli partner and your track:",
            {
              table: {
                head: ["The Israeli partner", "After 4 years on A/5"],
                rows: [
                  ["A citizen, married to a partner of a different sex", "A choice between citizenship and permanent residency"],
                  ["A citizen, common-law or married to a partner of the same sex", "Permanent residency, and then you can apply for citizenship"],
                  ["A permanent resident", "Permanent residency, not citizenship"],
                ],
              },
            },
          ],
        },
        {
          id: "good-to-know",
          heading: "Good to know",
          body: [
            {
              list: [
                "**An A/5 holder generally can't sponsor a partner** of their own.",
                "**Your address is checked throughout the process.** The address in the Israeli partner's Teudat Zehut has to be where you really live.",
                "**A deposit** (ערבות), if the office asked for one, is returned when the decision says. In practice, that's often after a year, or once the foreign partner moves up to A/5.",
                "**A child of the foreign partner** isn't upgraded to A/5 if the other parent objects to the move.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Where do we start?",
          a: "By collecting your documents, before you submit the online form, starting with the ones from abroad, since they take the longest to get. Which documents you need depends on your case. Visamo's free guide shows you which ones your file needs, and how to get each one.",
          signup: "See which documents you need, free",
        },
        {
          q: "What is the A/5 visa in Israel?",
          a: "A/5 (א/5) is temporary residency. In the partner process, it comes after the B/1 visa, and gives the foreign partner a Teudat Zehut with an Israeli ID number, and the social rights of a resident, including public health insurance.",
        },
        {
          q: "Is A5 the same as A/5?",
          a: "Yes. It's the same visa, written either way. In Hebrew it's א/5, said \"alef chamesh\".",
        },
        {
          q: "How long does A/5 last?",
          a: "4 years on every track, before permanent status, renewed along the way.",
        },
        {
          q: "How often do we renew the A/5?",
          a: "The first A/5 is for a year. After that, the procedure lets the branch extend it for up to 2 years at a time, but some branches still renew it every year. At each renewal, you bring updated documents.",
        },
        {
          q: "When do married couples get A/5?",
          a: "After up to 6 months on B/1. That's the time the office has to interview you and decide on the A/5.",
        },
        {
          q: "When do common-law couples get A/5?",
          a: "After 3 years on B/1.",
        },
        {
          q: "Do the months on B/1 count toward the 4 years?",
          a: "No. For married couples, the 4 years start with the A/5: the B/1 before it is a status in between (procedure 5.2.0008). For common-law couples, the 3 years on B/1 are part of the process, and the 4 years on A/5 come after them.",
        },
        {
          q: "Does A/5 include health insurance?",
          a: "Yes, once the foreign partner has lived in Israel at least 183 days in the year that starts 6 months before the A/5. Days on B/1 count. Until then, on B/1, they need private insurance.",
        },
        {
          q: "Do I get a Teudat Zehut with A/5?",
          a: "Yes. As a temporary resident, the foreign partner gets an Israeli ID number and a Teudat Zehut.",
        },
        {
          q: "Can an A/5 holder sponsor a partner?",
          a: "Generally not. A temporary resident can't sponsor a partner of their own.",
        },
      ],
      related: ["partner-visa-israel", "b1-visa", "partner-visa-timeline"],
      cta: {
        title: "Getting ready for the A/5?",
        body: "Check every document in your file before your appointment, so a small mistake doesn't cost you months.",
      },
    },

    "b1-visa": {
      metaTitle: "B/1 (B1) Visa in Israel for Partners of Israelis (2026)",
      description:
        "B/1 (B1) general is the first visa partners of Israelis get: work in any field, but no public health insurance. How long it lasts, what it costs, the inter-visa, and moving up to A/5.",
      facts: ["Work in any field", "Up to 6 months or 3 years"],
      title: "The B/1 visa for partners of Israelis",
      answer:
        "B/1 (ב/1, often written B1) is Israel's work visa. **Partners of Israelis get it in its general form, B/1 general** (ב/1 כללי), marked \"partner\": the foreign partner can live in Israel with you and work in any field, as an employee or self-employed. Foreign workers get a restricted B/1, for one employer or field. Married couples are on B/1 for up to 6 months, common-law couples for 3 years, before moving up to A/5. It doesn't come with public health insurance.",
      updated: "2026-11-27",
      sections: [
        {
          id: "two-b1",
          heading: "The partner B/1 and the worker B/1",
          body: [
            {
              table: {
                head: ["", "Partner B/1 (ב/1 כללי)", "Worker B/1"],
                rows: [
                  ["Who gets it", "The foreign partner of an Israeli, in the gradual process", "A foreign worker"],
                  ["Work", "Any field, as an employee or self-employed", "One employer or field"],
                ],
              },
            },
            "**Already in Israel on a worker's B/1, with an Israeli partner?** File the partner application before your visa expires. Your current visa should be extended until the decision, as long as you keep to its terms.",
          ],
        },
        {
          id: "what-it-allows",
          heading: "What B/1 lets you do, and what it doesn't",
          body: [
            {
              list: [
                "**Live in Israel** with your partner.",
                "**Work in any field,** as an employee or self-employed.",
                "**No public health insurance.** A B/1 holder isn't a resident for National Insurance. Public health insurance starts with A/5.",
              ],
            },
          ],
        },
        {
          id: "getting-it",
          heading: "Getting the B/1",
          body: [
            {
              figure: "routes",
              routes: [
                {
                  icon: "home",
                  title: "The foreign partner is in Israel",
                  steps: [
                    "You both come to the first appointment, with the original documents",
                    "The foreign partner files form AS/3",
                    "Married: the B/1 at that appointment. Common-law: an interview first",
                  ],
                },
                {
                  icon: "plane",
                  title: "The foreign partner is abroad",
                  steps: [
                    "They come with the entry permit, on a B/2 visa",
                    "Tell your branch as soon as they arrive",
                    "The office calls you in, or sets a date for an interview",
                  ],
                },
              ],
              end: {
                icon: "passport",
                title: "The B/1, a sticker in the passport",
                text: "205 NIS in 2026, by credit card only. Ask for the inter-visa too.",
              },
              caption: "Two ways to the B/1: from Israel, or after coming in with the entry permit.",
            },
            "**If the foreign partner is in Israel,** you both come to the first appointment with the original documents, and the foreign partner files [form AS/3](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS3.pdf) to change their visa.",
            {
              list: [
                "**Married couples:** if all the documents are there, the B/1 is issued at that appointment, without an interview. An office that asks a married couple with a complete file for an interview first is going against procedure 5.2.0008.",
                "**Common-law couples:** you're interviewed first. By procedure 5.2.0009 (clause 10, page 16), the interview is held, whenever possible, at the appointment where you show the original documents: ask for it. Otherwise, the wait for an interview often passes 6 months, and at the busiest branches it can reach a year.",
              ],
            },
            "**If the foreign partner is abroad,** they come to Israel with [the entry permit](guide:entry-permit) and enter on a B/2 visa. Tell your branch as soon as they arrive: the office then calls you in to get the B/1, or sets a date for an interview.",
            "The B/1 is a sticker in the passport, issued and signed by your branch. In 2026 it costs 205 NIS, by credit card only.",
            {
              process: {
                title: "Your case",
                text: "Your steps to the B/1 depend mainly on 3 questions. Answer them, and see your whole process, step by step.",
                questions: ["Married or not?", "Where do you each live?", "Have you lived together?"],
                button: "See your steps to the B/1",
              },
            },
          ],
        },
        {
          id: "inter-visa",
          heading: "Ask for the inter-visa too",
          body: [
            "Without the inter-visa (אינטר ויזה), leaving Israel ends the B/1. It's a re-entry visa: a second sticker that keeps the main visa valid when the foreign partner travels abroad, so they can come back on the same B/1. Partners in the gradual process get it without trouble, with the same validity as the main visa, for another 205 NIS (2026).",
            {
              figure: "trip",
              kept: { title: "With the inter-visa", text: "Travel abroad, and come back on the same B/1" },
              ended: { title: "Without it", text: "Leaving Israel ends the B/1" },
              caption: "The inter-visa: a second sticker that keeps the B/1 valid when the foreign partner travels.",
            },
            { note: "Get the inter-visa with the B/1, even if you don't plan to travel." },
          ],
        },
        {
          id: "health",
          heading: "Health insurance on B/1",
          body: [
            "Until A/5, the foreign partner needs private health insurance, and the office may ask to see it. The usual ways:",
            {
              list: [
                "**A health fund's plan for non-residents,** for example Maccabi's plan for non-residents, or Meuhedet's plan for external members.",
                "**A partner's plan:** Clalit and Meuhedet offer a cheaper plan to the partner of an Israeli who's a member of that fund, married or not. You join together at the Israeli partner's branch, with a health declaration and proof of your relationship in Hebrew.",
                "**An insurance company in Israel:** health plans for foreigners and tourists.",
                "**A policy from abroad** that covers Israel. It's usually less convenient: you often pay for treatment yourself and claim it back.",
                "**Through work:** an employer may have to insure a worker on a B/1. Not every employer applies it to partners of Israelis, but it's worth asking.",
              ],
            },
            "The policy should name the foreign partner as the insured person, show the coverage period, and cover Israel.",
          ],
        },
        {
          id: "how-long",
          heading: "How long you're on B/1",
          body: [
            {
              table: {
                head: ["Your track", "On B/1", "Each B/1 visa, usually"],
                rows: [
                  ["Married", "Up to 6 months", "6 months"],
                  ["Common-law", "3 years", "A year"],
                ],
              },
            },
            "A common-law couple offered only 6 months can point the clerk to procedure 5.2.0009.",
            "For married couples, the B/1 is a status in between, while the office checks your file and interviews you. By procedure 5.2.0008, it isn't counted in the gradual process: the 4 years start with the A/5.",
          ],
        },
        {
          id: "to-a5",
          heading: "Moving up to A/5",
          body: [
            {
              figure: "path",
              stages: [
                { title: "B/1", text: "Live and work in Israel" },
                { title: "A/5", text: "An Israeli ID number and health insurance" },
                { title: "Permanent status", text: "Citizenship or permanent residency" },
              ],
              current: 0,
              caption: "B/1 is the foreign partner's first visa, before A/5 and permanent status.",
            },
            "Married couples move up to A/5 after up to 6 months on B/1, once they're interviewed. Common-law couples move up after 3 years. If you marry while on B/1, you move to the married track. [All about the A/5 visa](guide:a5-visa)",
          ],
        },
      ],
      faq: [
        {
          q: "Where do we start?",
          a: "By collecting your documents, before you submit the online form, starting with the ones from abroad, since they take the longest to get. Which documents you need depends on your case. Visamo's free guide shows you which ones your file needs, and how to get each one.",
          signup: "See which documents you need, free",
        },
        {
          q: "Can I work on a B/1 partner visa?",
          a: "Yes. The partner B/1 (ב/1 כללי) is an unrestricted work visa: any field, as an employee or self-employed.",
        },
        {
          q: "Is B1 the same as B/1?",
          a: "Yes. It's the same visa, written either way. In Hebrew it's ב/1, said \"bet achat\", and the partner's B/1 is ב/1 כללי, B/1 general.",
        },
        {
          q: "Does B/1 include health insurance?",
          a: "No. A B/1 holder isn't a resident for National Insurance, so they need private health insurance until A/5.",
        },
        {
          q: "Can my partner join my health fund?",
          a: "Not as a member of the public health insurance while on a B/1. But Clalit and Meuhedet offer a private partner's plan to the partner of a member of that fund, married or not.",
        },
        {
          q: "How much does the B/1 visa cost?",
          a: "205 NIS in 2026, paid at the branch by credit card only. The inter-visa costs another 205 NIS.",
        },
        {
          q: "How long is a B/1 visa valid?",
          a: "Married couples usually get 6 months, the time the office has to interview them and decide on the A/5. Common-law couples usually get a year, and are on B/1 for 3 years.",
        },
        {
          q: "Do the months on B/1 count toward the process?",
          a: "For married couples, no: the B/1 is a status in between, for up to 6 months, while the office checks your file and interviews you, and the 4 years start with the A/5 (procedure 5.2.0008). For common-law couples, the 3 years on B/1 are part of the process, before the 4 years on A/5.",
        },
        {
          q: "What is the inter-visa?",
          a: "A re-entry visa: a second sticker that keeps the main visa valid when the foreign partner travels abroad. Without it, leaving Israel ends the B/1. Get it with the visa.",
        },
        {
          q: "I'm on a worker's B/1 and have an Israeli partner. Can I switch?",
          a: "You can apply as a partner from Israel. File before your current visa expires: it should be extended until the decision, as long as you keep to its terms.",
        },
        {
          q: "I'm a caregiver on a B/1. What do I need to apply as a partner?",
          a: "A caregiver who's still employed brings a letter from the employer saying they know about the application and agree to keep employing them; without an employer, the visa becomes a B/2 until the decision.",
        },
      ],
      related: ["partner-visa-israel", "a5-visa"],
      cta: {
        title: "Getting ready for your first appointment?",
        body: "Check every document in your file before you go, so a small mistake doesn't cost you months.",
      },
    },

    "partner-visa-timeline": {
      metaTitle: "How Long Does the Israel Partner Visa Take? (2026)",
      description:
        "Every stage of the Israel partner visa, from filing to permanent status: how long each wait usually is, for married and common-law couples, and what keeps a file from moving.",
      facts: ["Each stage, in order", "Married & common-law", "What causes delays"],
      title: "How long the Israel partner visa takes, stage by stage",
      answer:
        "For a married couple, the foreign partner is on a **B/1** visa for up to 6 months, then on **A/5** for 4 years, and then gets permanent status. For a common-law couple, it's 3 years on B/1, then 4 years on A/5. Before all this, getting the first answer to your application and the first appointment usually takes a few weeks to a few months, depending on your [Misrad Hapnim](/guide/glossary#misrad-hapnim) branch.",
      updated: "2026-12-29",
      sections: [
        {
          id: "before",
          heading: "Before you file: the documents",
          body: [
            "Documents from abroad take the longest: each needs an apostille or consular legalization from the country that issued it, and often a translation. Some branches reject an application that's missing them instead of giving you time to complete it, so apply when the file is complete. [The full list of documents](guide:partner-visa-documents)",
          ],
        },
        {
          id: "first-answer",
          heading: "From filing to the first appointment",
          body: [
            "Misrad Hapnim has no deadline for answering. The first answer usually takes a few weeks to a few months, depending on the branch, and the appointment it gives may be months later. [How busy each branch is](/branches)",
            "The answer is either a request for more documents, or a first appointment at your branch.",
            {
              note: "No answer after a month? Don't email: book an appointment and go to your branch in person, with both your names, your ID and passport numbers, and the reference number.",
            },
          ],
        },
        {
          id: "missing",
          heading: "If a document is missing: 45 days",
          body: [
            "If a document, a translation or a certification is missing, the office tells you which, and gives you **45 calendar days** to bring it. You can ask for more time. Until it's in, the file doesn't move. If it doesn't come, the office can close the file.",
          ],
        },
        {
          id: "entry-permit",
          heading: "The entry permit, if the foreign partner is abroad",
          body: [
            "The permit is granted at the first appointment, or by phone or email a couple of weeks later. How long the whole wait takes depends on your branch's backlog, how complete your file is, and the foreign partner's country: from a few weeks at the faster branches to a few months at busy ones. Plan for a few months. [All about the entry permit](guide:entry-permit)",
          ],
        },
        {
          id: "b1",
          heading: "Getting the B/1",
          body: [
            {
              list: [
                "**Married couples** with a complete file get the B/1 at the first appointment where you're both in Israel, without an interview.",
                "**Common-law couples** are interviewed first. Ask for the interview at the appointment where you show the original documents (procedure 5.2.0009, clause 10). Otherwise the office sets a date, and at the busiest branches the wait can reach a year.",
              ],
            },
            "If the foreign partner came from abroad with the entry permit, tell your branch as soon as they arrive: the office then calls you in to get the B/1, or sets a date for an interview. [All about the B/1](guide:b1-visa)",
          ],
        },
        {
          id: "interview",
          heading: "The interview and the decision",
          body: [
            "For married couples, the first interview comes before the A/5, within the up to 6 months on B/1. After the interview, some offices decide on the spot, others take weeks or months. Ask the clerk when to expect the decision, and write to the office if you've heard nothing after 3 weeks. [All about the A/5](guide:a5-visa)",
          ],
        },
        {
          id: "delays",
          heading: "What slows a file down",
          body: [
            "Most delays come from the **rejection loop**: the office rejects a document and asks for it again, you fix it and send it, and the file waits in line again. Every round adds weeks, sometimes months.",
            {
              figure: "loop",
              stages: [
                { icon: "rejected", title: "The office rejects a document" },
                { icon: "send", title: "You fix it and send it" },
                { icon: "hourglass", title: "The file waits in line again" },
              ],
              cost: "Every round adds weeks, sometimes months",
              caption: "The rejection loop: where most delays come from.",
            },
            "Take the police certificate. It's rejected when:",
            {
              list: [
                "It was issued more than 6 months before you filed.",
                "It's a digital certificate printed at home, when the country issues a paper original.",
                "It's missing the apostille, or a translation the clerk asks for.",
                "It doesn't cover every name the foreign partner has had.",
                "The foreign partner traveled abroad after it was issued, before getting the B/1. Misrad Hapnim knows every exit and entry, and the certificate doesn't cover the time abroad: they need a new one from their country of origin, and the loop starts again.",
              ],
            },
            "The same goes for every document in the file. Other things that hold a file up:",
            {
              list: [
                "**The wrong branch.** The application goes to the branch of the address in the Israeli partner's Teudat Zehut. If you moved, update the address before you file.",
                "**The Israeli partner being abroad.** The office is unlikely to move the file forward while they're abroad for long.",
                "**Waiting quietly.** If you've heard nothing after a month, book an appointment and go to the branch in person.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "How long until we get a first answer?",
          a: "Usually a few weeks to a few months, depending on the branch. The appointment it gives may be months later.",
        },
        {
          q: "How long does the entry permit take?",
          a: "From a few weeks at the faster branches to a few months at busy ones. It can't be predicted: plan for a few months.",
        },
        {
          q: "How long until we get an interview?",
          a: "Common-law couples are interviewed before the first B/1: ask for it at the appointment where you show the original documents, or the wait can reach a year at busy branches. Married couples are interviewed before the A/5, during the up to 6 months on B/1.",
        },
        {
          q: "Can we speed it up?",
          a: "File only when the file is complete, make sure the Israeli partner's address is up to date, don't travel abroad between the police certificate and the B/1, and after a month of silence book an appointment and go to the branch in person. A common-law couple can ask for the interview at the appointment where they show the original documents.",
        },
      ],
      related: ["partner-visa-israel", "entry-permit"],
      cta: {
        title: "Don't lose months to a missing document",
        body: "Get your personal document list, and check every document before you file. Start free.",
      },
    },

    "common-law-couples": {
      metaTitle: "Israel Partner Visa for Common-Law Couples (Not Married)",
      description:
        "Not married? Common-law couples (ידועים בציבור), same-sex couples included, apply through procedure 5.2.0009. What you need to prove, the joint affidavit, the interview and the timeline.",
      facts: ["Procedure 5.2.0009", "3 years on B/1", "Same-sex couples too"],
      title: "The partner visa for common-law couples (ידועים בציבור)",
      answer:
        "You don't have to be married. **Common-law couples** (ידועים בציבור), same-sex couples included, get status through procedure 5.2.0009. You need more proof that you live together, and proof that you're both free to marry. The foreign partner is on a **B/1** visa for 3 years, then on **A/5** for 4 years, and then gets permanent residency, with the option to apply for citizenship after it.",
      updated: "2026-10-07",
      sections: [
        {
          id: "who",
          heading: "Who it's for",
          body: [
            {
              list: [
                "**Couples who live together without marrying,** of different sexes or the same sex.",
                "**Couples with a partnership registered abroad,** a Spanish pareja de hecho for example: in Israel, you're a common-law couple.",
              ],
            },
            "Registering in Brit Hazugiot (ברית הזוגיות), Israel's civil union register, doesn't count for the gradual process.",
            "If you marry during the process, you move to the married track. [How marriage changes the process](guide:partner-visa-israel)",
          ],
        },
        {
          id: "proof",
          heading: "What you need to prove",
          body: [
            "**That you live together.** Documents that put you both at the same address: a lease or property in both your names, bills in both your names, statements of a joint bank account, and official mail addressed to each of you there.",
            {
              list: [
                "**You live together in Israel:** covering at least the last 12 months.",
                "**You lived together abroad:** the same kinds of documents, from the home you shared there.",
                "**You haven't lived together:** a stronger case that your relationship is genuine: receipts for things you bought together, letters from people who saw you together, flight and hotel bookings for the two of you, and your message and call history. This works when you couldn't live together. If you've both lived in the same country, the office expects you to have lived together there: move in together first.",
              ],
            },
            "**That you're both free to marry.** For the foreign partner, an official document of their civil status, issued in the last 6 months. [Apostille and translation](guide:apostille-and-translation)",
            {
              note: "The procedures ask for a shared life of at least the last year, but it isn't a condition for applying. A shorter relationship is processed normally: what decides it is whether you can show the relationship is genuine.",
            },
          ],
        },
        {
          id: "affidavit",
          heading: "The joint affidavit",
          body: [
            "Instead of the affidavits in form AS/6, which are for married couples, you both sign one declaration: [the common-law affidavit](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/5.2.0009_a.pdf) (form 5.2.0009_a). It's in Hebrew, so it needs no translation.",
            {
              steps: [
                "Fill in your full names, the Israeli partner's ID number and the foreign partner's passport number.",
                "Both of you sign it and send it with the online application. If the foreign partner is abroad, they sign it digitally where they are.",
                "At the appointment, the clerk fills in the office's section, and may ask you to sign it again in front of them.",
              ],
            },
            "If the foreign partner's country doesn't issue a document of their status, an affidavit can take its place: [Affidavits for the partner visa](guide:affidavits#instead).",
          ],
        },
        {
          id: "applying",
          heading: "Applying",
          body: [
            "In the online application, choose **shared life** (חיים משותפים). The fee for opening the file is the same as for married couples: 1,085 NIS in 2026.",
            "The whole process for your situation, step by step: [both in Israel](/guide/partner-visa-process/common-law-both-in-israel), [with the foreign partner abroad](/guide/partner-visa-process/common-law-partner-abroad), or [both living abroad](/guide/partner-visa-process/common-law-both-abroad).",
          ],
        },
        {
          id: "interview",
          heading: "The interview comes first",
          body: [
            "Unlike married couples, common-law couples are interviewed **before the first B/1 visa**, once you're both in Israel. By procedure 5.2.0009 (clause 10, page 16), the interview is held, whenever possible, at the appointment where you show the original documents: ask the clerk for it, and point them to that clause. Otherwise the office sets a date, and at the busiest branches the wait can reach a year.",
          ],
        },
        {
          id: "timeline",
          heading: "The timeline",
          body: [
            {
              list: [
                "**B/1 for 3 years.** Each B/1 visa is usually given for a year. If you're offered only 6 months, point the clerk to procedure 5.2.0009.",
                "**A/5 for 4 years.**",
                "**Then permanent residency,** and you can apply for citizenship after it.",
              ],
            },
            "[How long each stage takes](guide:partner-visa-timeline)",
          ],
        },
      ],
      faq: [
        {
          q: "Can we get a partner visa without being married?",
          a: "Yes. Common-law couples (ידועים בציבור) apply through procedure 5.2.0009, with more proof that they live together and proof that they're both free to marry.",
        },
        {
          q: "Do we have to have lived together for a year?",
          a: "No. The procedures ask for a shared life of at least the last year, but it isn't a condition for applying. A shorter relationship is processed normally, as long as you can show it's genuine. But if you've both lived in the same country, the office expects you to have lived together there.",
        },
        {
          q: "Does a registered partnership from abroad count as a marriage?",
          a: "No. A partnership registered abroad, like a Spanish pareja de hecho, goes through the common-law procedure.",
        },
        {
          q: "Does Brit Hazugiot count?",
          a: "No. The civil union register in Israel doesn't count for the gradual process.",
        },
        {
          q: "Can same-sex couples apply as common-law partners?",
          a: "Yes. Procedure 5.2.0009 covers common-law couples, same-sex couples included.",
        },
        {
          q: "What happens if we marry during the process?",
          a: "You move to the married track. On B/1, you can move up to A/5 once the file is converted and you're interviewed.",
        },
      ],
      related: ["partner-visa-israel", "partner-visa-timeline"],
      cta: {
        title: "Build a strong common-law file",
        body: "Get the document list for your exact situation, and check every document before you file. Start free.",
      },
    },

    "entry-permit": {
      metaTitle: "Israel Entry Permit for a Foreign Partner (Hazmana)",
      description:
        "Before the foreign partner moves to Israel, they need an entry permit (היתר כניסה, the hazmana). The two ways to get it, how long it takes, how to travel with it, and visiting before you file.",
      facts: ["Before moving to Israel", "Form AS/1", "Plan for a few months"],
      title: "The entry permit: how the foreign partner moves to Israel",
      answer:
        "Before the foreign partner moves to Israel, they need an **entry permit** (היתר כניסה): [Misrad Hapnim](/guide/glossary#misrad-hapnim)'s approval to come to Israel and continue the process here. People also call it the **hazmana** (הזמנה, the invitation) or the asmachta (אסמכתא). If the Israeli partner lives in Israel, you file online and the branch grants it. If you both live abroad, you ask for it at the Israeli consulate.",
      updated: "2026-10-07",
      sections: [
        {
          id: "two-ways",
          heading: "Two ways to get it",
          body: [
            {
              figure: "routes",
              routes: [
                {
                  icon: "home",
                  title: "The Israeli partner lives in Israel",
                  steps: [
                    "File online, with form AS/1",
                    "The Israeli partner goes to the first appointment alone",
                    "The permit: at the appointment, or a couple of weeks later",
                  ],
                },
                {
                  icon: "consulate",
                  title: "You both live abroad",
                  steps: [
                    "Ask at the Israeli consulate in your country, before filing anything in Israel",
                    "The permit comes through the consulate",
                  ],
                },
              ],
              end: {
                icon: "plane",
                title: "The foreign partner comes to Israel",
                text: "If you both lived abroad, file online within 30 days of entering.",
              },
              caption: "The two ways to the entry permit, by where you live.",
            },
            {
              list: [
                "**The Israeli partner lives in Israel:** you file the application online, with the [entry permit application, form AS/1](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS1.pdf). The Israeli partner goes to the first appointment alone, and the branch grants the permit at the appointment, or by phone or email a couple of weeks later.",
                "**You both live abroad:** you ask for it at the Israeli consulate in your country, before anything is filed in Israel, and file online within 30 days of the foreign partner's entry. [When you both live abroad](guide:both-partners-abroad)",
              ],
            },
            "At the first appointment, the office may instead ask for missing documents (you get 45 days to bring them), or for a **simultaneous interview**: the Israeli partner at the branch and the foreign partner at the Israeli consulate where they live, at the same time.",
          ],
        },
        {
          id: "not-as-tourist",
          heading: "Don't come as a tourist instead",
          body: [
            "The foreign partner can come to Israel as a tourist when the purpose is a visit. If the purpose is to stay and live together in Israel, they need the entry permit first: coming as a tourist with that intention goes against Israel's immigration policy.",
            {
              list: [
                "**If you both live abroad,** don't fly in together as tourists. A foreign partner who arrives with the Israeli partner without the permit is likely to be suspected of coming to stay, stopped at border control, and flown back.",
                "**Once you've filed,** the foreign partner is likely to be refused entry if they try to visit as a tourist, even from a visa-exempt country: they're marked as someone waiting for an entry permit. They wait abroad until it's granted.",
              ],
            },
            {
              note: "Once you've started the process, it's best for the foreign partner not to come to Israel until the entry permit is granted. As hard as that is, it makes the process smoother.",
            },
          ],
        },
        {
          id: "how-long",
          heading: "How long it takes",
          body: [
            "It depends on your branch's backlog, how complete your file is, and the foreign partner's country: from a few weeks at the faster branches to a few months at busy ones. It can't be predicted: plan for a few months. [How busy each branch is](/branches)",
          ],
        },
        {
          id: "traveling",
          heading: "Traveling with the permit",
          body: [
            {
              list: [
                "**Citizens of a visa-exempt country** can fly as soon as they have the permit, with an ETA-IL. In the ETA-IL application, choose \"Visit (tourism)\" as the purpose and \"up to 90 days\" as the length of stay. In practice, no written proof of the permit is needed at the border.",
                "**Citizens of a country that needs a visa to Israel** go to the Israeli consulate where they live, to get a B/2 visa in their passport.",
                "**When to come:** offices usually expect the foreign partner to enter within 3 months of the permit. Tell your clerk the date you plan to arrive, and ask them to confirm it.",
              ],
            },
          ],
        },
        {
          id: "after",
          heading: "After the foreign partner arrives",
          body: [
            "They enter on a B/2 visa, as a status in between. Tell your branch as soon as they arrive, by email or in person: the office then calls you in to get the B/1 visa, or sets a date for an interview. [All about the B/1](guide:b1-visa)",
          ],
        },
        {
          id: "visiting",
          heading: "Visiting before you file",
          body: [
            "No foreigner has an automatic right to enter Israel, and an approved ETA-IL doesn't guarantee entry. Having an Israeli partner isn't a reason to refuse entry, but border control may suspect the visitor means to stay. The risk is higher for a citizen of a non-Western country, on a first visit, after frequent or long visits, for a young visitor, and with weak ties at home.",
            "If several of these apply, or the foreign partner was refused entry before, the Israeli partner can ask Misrad Hapnim to **approve the visit in advance** (a tourist invitation):",
            {
              list: [
                "Apply at the visa department of your branch, at least 21 working days before the visit.",
                "The office may ask for a deposit, to guarantee the visitor leaves on time. It's returned once they leave.",
                "It's a separate request from the entry permit, though both are called an \"invitation\" (הזמנה).",
              ],
            },
            "**If entry is refused at the border,** the foreign partner has 30 days to appeal to the Appeals Tribunal, even without the paper with the decision. In practice, hire an immigration lawyer. After a refusal, every later entry needs approval in advance, but you can still start the partner process.",
          ],
        },
      ],
      faq: [
        {
          q: "What is the hazmana?",
          a: "It's what people call the entry permit (היתר כניסה): Misrad Hapnim's approval for the foreign partner to come to Israel and continue the process here.",
        },
        {
          q: "How long does the entry permit take?",
          a: "From a few weeks at the faster branches to a few months at busy ones. Plan for a few months.",
        },
        {
          q: "Can my partner visit while we wait for the permit?",
          a: "Once you've filed, they're likely to be refused entry if they try to visit as a tourist: they wait abroad until the permit is granted.",
        },
        {
          q: "Does my partner need a visa to fly to Israel with the permit?",
          a: "From a visa-exempt country, no: they fly with an ETA-IL. From a country that needs a visa to Israel, they get a B/2 visa at the Israeli consulate where they live.",
        },
        {
          q: "How soon after the permit does my partner have to come?",
          a: "There's no deadline in the procedures, but offices usually expect them within 3 months. Tell your clerk the date you plan to arrive.",
        },
        {
          q: "Does the Israeli partner have to go to the first appointment?",
          a: "Yes. If the foreign partner is abroad, the Israeli partner goes alone.",
        },
      ],
      related: ["both-partners-abroad", "partner-visa-timeline"],
      cta: {
        title: "Get the entry permit on the first try",
        body: "Check every document in your file before you file, so a missing paper doesn't add months apart. Start free.",
      },
    },

    "both-partners-abroad": {
      metaTitle: "Moving to Israel Together: When Both Partners Live Abroad",
      description:
        "If you both live abroad, the partner visa starts at the Israeli consulate in your country, not in Israel. How the consulate step works, what to bring, and what happens after you arrive.",
      facts: ["Start at the consulate", "Entry permit first", "File after you arrive"],
      title: "When you both live abroad: starting at the Israeli consulate",
      answer:
        "If you both live abroad and want to move to Israel, you start at the **Israeli consulate or embassy** in your country, not at a [Misrad Hapnim](/guide/glossary#misrad-hapnim) branch. You ask there for an **entry permit** for the foreign partner. Once it's approved, the consulate puts an entry visa in their passport, you travel to Israel together, and you file the full application online after you arrive.",
      updated: "2026-10-07",
      sections: [
        {
          id: "permit-first",
          heading: "The entry permit comes first",
          body: [
            "You're coming to stay and start the process, so the foreign partner needs an entry permit before you move. Don't fly in together as tourists instead: a foreign partner who arrives with the Israeli partner without the permit is likely to be stopped at border control and flown back. [All about the entry permit](guide:entry-permit)",
          ],
        },
        {
          id: "consulate",
          heading: "At the consulate",
          body: [
            {
              steps: [
                "**Book an appointment** at the Israeli consulate or embassy. It's in person, and both of you usually need to come. Contact it before you have every document: it gives you the list of documents and sets the dates.",
                "**Ask for an entry permit,** saying plainly that it's to move to Israel and start the gradual process (ההליך המדורג).",
                "**The consulate passes it on.** It can't grant the partner visa itself: it reviews your documents, does a first check, and sends the request to the Population and Immigration Authority in Israel.",
                "**The Authority decides.** Once it approves the entry, it tells the consulate, which gives the foreign partner an entry visa, usually a B/2 visa, valid for a set period.",
              ],
            },
          ],
        },
        {
          id: "documents",
          heading: "What to bring",
          body: [
            "The consulate turns down a request with missing or incomplete documents. Bring the originals, with an apostille or consular legalization, translated into Hebrew or English:",
            {
              list: [
                "**Personal status:** the foreign partner's birth certificate, and a civil-status certificate issued in the last 6 months. If you aren't married, it should show they're free to marry.",
                "**A police certificate** from the foreign partner's country.",
                "**Proof of your life together.** Since you live abroad, it has to be strong: leases, joint bank accounts, bills, your history of text messages, and photos that show a real, ongoing life together.",
                "**Where you'll live in Israel** during the stay.",
                "**Insurance** covering the whole stay in Israel.",
                "**A confirmation of employment** from the Israeli partner's employer.",
                "**Two recent passport photos,** the same photo twice: in color, on a white background, full face from the front.",
                "**A bank statement** covering at least 3 months.",
              ],
            },
            { note: "It's best to contact your consulate first, even before you start collecting documents, to get its up-to-date list." },
          ],
        },
        {
          id: "after",
          heading: "After you arrive",
          body: [
            "Once the visa is in the foreign partner's passport, you can travel to Israel together. After you arrive, file the full status application online with your local Misrad Hapnim branch, **within 30 days of the foreign partner's entry**. The entry permit alone doesn't start the process. From there, the process is the same as for a partner who's already in Israel: the first appointment, then the B/1 visa. [All about the B/1](guide:b1-visa)",
            "An interview at the consulate is only for the entry permit: it doesn't replace the interview in Israel.",
            "Every step, from the consulate to A/5: [for married couples](/guide/partner-visa-process/married-both-abroad) and [for common-law couples](/guide/partner-visa-process/common-law-both-abroad).",
          ],
        },
      ],
      faq: [
        {
          q: "We both live abroad. Where do we start?",
          a: "At the Israeli consulate or embassy in your country of residence, not at a Misrad Hapnim branch in Israel.",
        },
        {
          q: "Can we just fly to Israel together and apply there?",
          a: "No. Coming to stay without the entry permit goes against Israel's immigration policy, and the foreign partner is likely to be stopped at the border and flown back.",
        },
        {
          q: "Does the consulate grant the partner visa?",
          a: "No. It reviews your documents and sends the request to the Population and Immigration Authority in Israel, which decides on the entry permit.",
        },
        {
          q: "Do our documents need a Hebrew translation for the consulate?",
          a: "They need to be translated into Hebrew or English, with an apostille or consular legalization on the originals.",
        },
        {
          q: "How soon after we arrive do we have to file?",
          a: "Within 30 days of the foreign partner's entry into Israel, online, with your local Misrad Hapnim branch.",
        },
        {
          q: "Does the consulate interview replace the one in Israel?",
          a: "No. It's only for the entry permit. You go through the interview in Israel after you arrive.",
        },
      ],
      related: ["entry-permit", "partner-visa-israel"],
      cta: {
        title: "Planning the move together?",
        body: "Get the document list for your situation, and check every document before the consulate sees it. Start free.",
      },
    },

    "apostille-and-translation": {
      metaTitle: "Apostille and Translation for the Israel Partner Visa",
      description:
        "Documents from abroad need an apostille or consular legalization, and often a notarized translation. Which documents, who translates them, when English is accepted, and how to avoid a rejected document.",
      facts: ["Apostille or legalization", "Notarized translation", "Originals only"],
      title: "Apostille and translation for the Israel partner visa",
      answer: [
        "An **apostille** from the country that issued the document. Countries outside the Hague Convention use **consular legalization** instead.",
        "A **notarized translation** for a document that isn't in Hebrew or Arabic, the only languages Misrad Hapnim accepts without one. In practice, English is usually accepted.",
        "**Bring the originals:** copies aren't accepted.",
      ],
      updated: "2026-11-29",
      intro: [
        {
          figure: "journey",
          steps: [
            { icon: "document", title: "Order the original", text: "From the authority that issued it", section: "originals" },
            {
              icon: "seal",
              title: "Apostille or legalization",
              text: "In the same country",
              section: "apostille",
              handoff: "The original to Israel, for the first appointment",
            },
            { icon: "translation", title: "Notarized translation", text: "By a notary in Israel", section: "translation" },
          ],
          caption: "A document from abroad, in three steps.",
        },
      ],
      sections: [
        {
          id: "originals",
          step: 1,
          heading: "Originals, and how to order them",
          body: [
            "**Bring the originals.** Misrad Hapnim accepts only the originals with their certification.",
            {
              checks: [
                {
                  title: "How to order",
                  verdict: "yes",
                  items: [
                    "**Ask for a paper document \"for use abroad\".** Ask for the printed original, with a handwritten signature or official stamp.",
                    "**Order a few copies of each document.** You may need another one later.",
                    "**The originals have to be in Israel for the first appointment,** even if the foreign partner is still abroad: send them by courier to the Israeli partner in time.",
                  ],
                },
                {
                  title: "What isn't accepted",
                  verdict: "no",
                  items: [
                    "**A printout of a digital version.** Where a country issues a document on paper, Misrad Hapnim wants the paper: a printout of a digital version is almost always refused, and many countries won't put an apostille on one.",
                    "**A copy.** A copy is accepted only when the original can't be had from the issuing country, like an old birth certificate.",
                  ],
                },
              ],
            },
            { heading: "Paper or digital file?" },
            "When there's a paper document, bring the paper. A digital file is accepted only when the country doesn't issue the document on paper.",
            {
              figure: "fork",
              options: [
                {
                  art: "paper",
                  when: "When the country issues the document on paper",
                  then: "Bring the printed original",
                  text: "With a handwritten signature or an official stamp. A printout of a digital version is almost always refused.",
                },
                {
                  art: "digital",
                  when: "When the country issues it only as a digital file",
                  then: "The digital file is the original",
                  text: "And it's accepted, as long as it's with its QR code, serial number or digital signature.",
                },
              ],
            },
          ],
        },
        {
          id: "apostille",
          step: 2,
          heading: "Apostille or consular legalization",
          body: [
            "Only the country that issued a document can certify it.",
            {
              figure: "routes",
              routes: [
                {
                  icon: "seal",
                  title: "Apostille",
                  text: "From Hague Convention countries",
                  steps: ["The document, from the authority that issued it", "An apostille from that country"],
                },
                {
                  icon: "chain",
                  title: "Consular legalization",
                  text: "From any other country",
                  steps: [
                    "The authority that issued the document",
                    "Usually, the ministry of justice and the foreign ministry",
                    "The Israeli consulate there",
                  ],
                },
              ],
              end: {
                icon: "translation",
                title: "Then a notarized translation",
                text: "If the document isn't in Hebrew, Arabic or English.",
              },
              caption: "Certifying a document from abroad: an apostille, or the longer chain of consular legalization.",
            },
            {
              tips: [
                {
                  icon: "attached",
                  text: "**Don't separate the apostille from the document.** It's usually attached to it, and separating them voids it.",
                },
                {
                  icon: "screen",
                  text: "**Electronic apostilles are accepted too.** Where a country offers both, ask for the paper apostille: it avoids delays in your file with Misrad Hapnim. Where it offers only an electronic one, keep its digital file with its code.",
                },
              ],
            },
          ],
        },
        {
          id: "translation",
          step: 3,
          heading: "Translation",
          body: [
            { heading: "Do you need a translation?" },
            "According to the procedure, Misrad Hapnim accepts only Hebrew and Arabic without a translation, though in practice English is usually accepted too. A document in any other language needs a **notarized translation** (תרגום נוטריוני).",
            {
              figure: "languages",
              rows: [
                { script: "he-ar", name: "Hebrew or Arabic", verdict: "No translation", tone: "ok" },
                {
                  script: "en",
                  name: "English",
                  verdict: "Only if the clerk asks",
                  tone: "maybe",
                  text: "Don't translate an English document unless the clerk asks you to. In practice, most clerks read English well enough to accept it as it is. If yours asks for one, they'll give you time to get it.",
                },
                { script: "other", name: "Any other language", verdict: "Require notarized translation", tone: "needed" },
              ],
            },
            "**What's translated:** the document, and the apostille or legalization on it too. An apostille in English, or that includes English, usually needs no translation.",
            { heading: "Documents that usually need a notarized translation" },
            "The official documents from abroad, when they aren't in Hebrew, Arabic or English:",
            {
              list: [
                "Birth certificate",
                "Personal status document, and whether there are children",
                "Police certificate",
                "Marriage certificate, from a marriage abroad",
                "Proof of divorce, if there was a previous marriage",
              ],
            },
            {
              signup: {
                title: "Which documents do you need, exactly?",
                text: "It depends on your situation: the country, your status and more. In Visamo, you get your own list, with how to get each document and what it needs.",
                button: "Get your own list, free",
              },
            },
            { heading: "A translation that's accepted" },
            {
              cards: [
                {
                  title: "In Israel",
                  text: "[Misrad Hapnim](/guide/glossary#misrad-hapnim) requires a notarized translation by a **notary in Israel**. A translation made abroad will probably be rejected, even by a notary there and with an apostille of its own. A notary abroad is used only when no notary in Israel knows the language.",
                },
                {
                  title: "By the notary themselves",
                  text: "A notary who knows both languages and translates it themselves. A translation someone else made, which a notary only approved, isn't accepted.",
                },
                {
                  title: "Straight into Hebrew",
                  text: "Translate from the document's own language straight into Hebrew. A translation into English is a risk: the clerk handling your file may not read English well enough to accept it. Hebrew is the safest choice, and makes for a smoother process.",
                },
                {
                  title: "From the original",
                  text: "The notary has to see the original. A translation made from a scan or photocopy isn't accepted.",
                },
              ],
            },
            { heading: "If no notary in Israel knows the language" },
            {
              figure: "detour",
              steps: [
                "A local notary abroad translates the document into English.",
                "The translation gets an apostille of its own (or consular legalization).",
                "At the appointment, that's usually enough. If not, a notary in Israel translates it into Hebrew.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Can I get an apostille in Israel for a foreign document?",
          a: "Not from an Israeli authority: only the country that issued the document can certify it. A few countries also do it through their embassy in Israel, like Australia, but most certify only at home.",
        },
        {
          q: "Do English documents need a translation?",
          a: "Not unless the clerk asks. According to the procedure they do: only Hebrew and Arabic are accepted without one. But in practice most clerks accept English documents, and if yours doesn't, they'll give you time to translate.",
        },
        {
          q: "Does the apostille need to be translated too?",
          a: "Yes, with the document. An apostille in English, or that includes English, usually doesn't.",
        },
        {
          q: "Can I translate the documents myself?",
          a: "Official documents, no: they need a notarized translation by a notary who translates them personally. Your own evidence, like chats or letters from friends, you can translate yourselves, and only if you think it needs a translation.",
        },
        {
          q: "Should we translate in Israel or abroad?",
          a: "In Israel, by a notary. A translation made abroad will probably be rejected, even with an apostille of its own. A translation done in Israel needs no apostille of its own. The exception: if no notary in Israel knows the language, a notary abroad translates the document into English, and the translation gets an apostille of its own.",
        },
        {
          q: "Are copies accepted?",
          a: "No, only the originals with their certification. A copy is accepted only when the original can't be had from the issuing country.",
        },
        {
          q: "Is a digital document, or an electronic apostille, accepted?",
          a: "Yes, when the country issues it only that way, as long as it's with its code: a QR code, serial number or digital signature. Where the country issues the document on paper, bring the paper.",
        },
        {
          q: "Can the notary translate from a scan?",
          a: "No. A translation made from a scan has \"a copy of the original document\" marked, which Misrad Hapnim doesn't accept. Bring the notary the original.",
        },
      ],
      related: ["partner-visa-israel", "partner-visa-timeline"],
      cta: {
        title: "Is every document certified right?",
        body: "Check each document, its apostille and its translation before you file. Start free.",
      },
    },

    "partner-visa-documents": {
      metaTitle: "Documents for the Israel Partner Visa: The Full List (2026)",
      description:
        "Every document Misrad Hapnim asks for to open a partner visa file, by subject: forms, identity, your relationship, civil status, the police certificate and your life together, and who needs each one.",
      facts: ["Every document, by subject", "Married & common-law", "Who needs what"],
      title: "The documents for the Israel partner visa",
      answer: [
        "Misrad Hapnim asks for **forms**, **identity documents**, **proof of your relationship**, the foreign partner's **personal status** and **police certificate**, and proof that you **share a life**.",
        "Which ones exactly depends on your situation: married or common-law, where each of you lives, previous marriages, and children.",
        "Documents from abroad need an apostille, and often a translation.",
      ],
      updated: "2026-11-28",
      sections: [
        {
          id: "first",
          heading: "Good to know first",
          body: [
            {
              rows: true,
              tips: [
                {
                  icon: "seal",
                  text: "**Originals, certified.** A document from abroad needs an apostille or consular legalization from the country that issued it, and often a translation into Hebrew. Read: [Apostille and translation](guide:apostille-and-translation)",
                },
                {
                  icon: "hourglass",
                  text: "**Some documents have to be recent.** The foreign partner's civil-status document and police certificate have to be issued in the last 6 months before you file.",
                },
                { icon: "passport", text: "**The passport** has to be valid for at least 2 more years." },
                { icon: "more", text: "**The clerk usually asks for more:** any other document your circumstances call for." },
              ],
            },
            {
              figure: "map",
              items: [
                { icon: "forms", title: "Forms", section: "forms" },
                { icon: "passport", title: "Identity", section: "identity" },
                { icon: "hearts", title: "Your relationship", section: "relationship" },
                { icon: "certificate", title: "Civil status", section: "civil-status" },
                { icon: "shield", title: "Police certificate", section: "police" },
                { icon: "home", title: "Your life together", section: "life-together" },
                { icon: "family", title: "Children", section: "children" },
                { icon: "more", title: "Depends on your case", section: "your-case", apart: true },
              ],
              caption: "The documents by subject: each one jumps to its list.",
            },
          ],
        },
        {
          id: "forms",
          heading: "Forms",
          body: [
            {
              marker: "page",
              docs: [
                {
                  name: "[Status application (form AS/6)](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS6.pdf)",
                  tags: ["married"],
                  note: "It includes an affidavit from each of you, and one from your landlord if you rent. Each is signed only in front of an Israeli lawyer, who confirms it.",
                },
                {
                  name: "[Joint affidavit](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/5.2.0009_a.pdf)",
                  tags: ["commonLaw"],
                },
                {
                  name: "[Entry permit application (form AS/1)](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS1.pdf)",
                  note: "When the foreign partner is abroad and the Israeli partner lives in Israel.",
                },
                {
                  name: "[Visa change application (form AS/3)](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS3.pdf)",
                  note: "When the foreign partner is already in Israel.",
                },
              ],
            },
          ],
        },
        {
          id: "identity",
          heading: "Identity",
          body: [
            {
              docs: [
                { name: "Teudat Zehut, with its appendix (ספח)", note: "The Israeli partner's." },
                { name: "Passport", note: "The foreign partner's." },
                { name: "Passport photos", note: "Of each of you." },
                { name: "Birth certificate", tags: ["abroad"], note: "The foreign partner's." },
                { name: "Proof of a name change", note: "If the foreign partner changed their name." },
              ],
            },
          ],
        },
        {
          id: "relationship",
          heading: "Your relationship",
          body: [
            {
              docs: [
                { name: "Your marriage certificate", tags: ["married"], note: "A marriage in Israel needs no certification." },
                { name: "A letter about your relationship", note: "Signed by both of you." },
                { name: "Photos of you together" },
                { name: "Your message and call history" },
                { name: "Letters of recommendation", note: "From family and friends in Israel." },
                { name: "Evidence of living together", note: "If you live, or lived, together." },
                { name: "Birth certificates of your children together", note: "If you have any." },
              ],
            },
          ],
        },
        {
          id: "civil-status",
          heading: "Civil status",
          body: [
            {
              docs: [
                { name: "Civil status, and whether they have children", tags: ["abroad"], note: "The foreign partner's. Issued in the last 6 months before you file." },
                {
                  name: "Proof of divorce, or a previous spouse's death certificate",
                  note: "For each of the foreign partner's previous marriages: a divorce certificate or decree.",
                },
              ],
            },
          ],
        },
        {
          id: "police",
          heading: "Police certificate",
          body: [
            {
              docs: [
                {
                  name: "Police certificate",
                  tags: ["abroad"],
                  note: "The foreign partner's, from their country of citizenship and from each other country they lived in for at least 6 months in a row.\nIssued in the last 6 months before you file.",
                },
              ],
            },
            {
              warning: true,
              note: "A mistake in a document, a missing detail, or a wrong apostille or translation delays your file, sometimes by weeks or months.",
              link: { label: "What delays a file", to: "guide:partner-visa-timeline#delays" },
            },
          ],
        },
        {
          id: "life-together",
          heading: "Your life together",
          body: [
            {
              docs: [
                {
                  name: "A lease or purchase contract",
                  note: "Of your shared home, or of the Israeli partner's home if you don't live together.",
                },
                { name: "Bills for the home", note: "Electricity, water, arnona and the like." },
                { name: "A municipality confirmation (אישור תושב)", tags: ["married"], note: "If either of you lives in Israel." },
                { name: "Proof of government services", note: "If either of you lives in Israel." },
                { name: "A shared bank account", tags: ["married"] },
                { name: "Bank statements", tags: ["commonLaw"] },
                { name: "Salary slips", note: "Of each of you." },
                { name: "Health insurance", note: "For the foreign partner." },
              ],
            },
          ],
        },
        {
          id: "children",
          heading: "Children moving to Israel",
          body: [
            {
              docs: [
                { name: "Birth certificates and passports of the children" },
                { name: "Police certificates", note: "For children 14 and older." },
                {
                  name: "The other parent's consent and address",
                  note: "Or a court ruling on custody, or the other parent's death certificate.",
                },
              ],
            },
          ],
        },
        {
          id: "your-case",
          heading: "Depends on your case",
          body: [
            {
              signup: {
                title: "Which documents do you need, exactly?",
                text: "Every couple needs different documents, depending on their case.",
                points: ["Your exact list", "How to get each document", "How to certify and translate it correctly"],
                button: "Get your exact list, free",
              },
            },
          ],
        },
      ],
      faq: [
        {
          q: "Do married and common-law couples need the same documents?",
          a: "Mostly. Married couples bring form AS/6, the marriage certificate and a shared bank account. Common-law couples sign a joint affidavit instead, and bring bank statements and more proof that they live together.",
        },
        {
          q: "Do the documents have to be originals?",
          a: "Yes, with their apostille or legalization. A copy is accepted only when the original can't be had from the issuing country.",
        },
        {
          q: "How recent do the documents have to be?",
          a: "The foreign partner's civil-status document and police certificate have to be issued in the last 6 months before you file. The passport has to be valid for at least 2 more years.",
        },
        {
          q: "Do documents in English need a translation?",
          a: "Not unless the clerk asks. According to the procedure they do: only Hebrew and Arabic are accepted without one. But in practice most clerks accept English documents. When you do translate, translate into Hebrew.",
        },
        {
          q: "My partner is abroad. How do they sign the documents?",
          a: "It depends on the document, where each of you is, and whether you're married. Some forms you both sign before you file, some the foreign partner signs only once they're in Israel, and some you sign together at the appointment. Visamo shows you who signs each document in your file, and when.",
          signup: "See who signs what, free",
        },
        {
          q: "How are documents from abroad translated?",
          a: "It depends on the document and its language. Some need no translation, some you translate yourselves, and others need an official translation, made in Israel or abroad depending on the language. Visamo knows the rules for every country and language, and shows you what each of your documents needs.",
          signup: "See what each document needs, free",
        },
        {
          q: "Can a lawyer get all the documents for us?",
          a: "Mostly not. Each document comes from the authority in your country that issues it, and it's usually you who has to request it. A lawyer can tell you what to get, but getting it, sending it to Israel and translating it stays with you.",
          link: { label: "Do we need a lawyer for the partner visa?", path: "/do-we-need-a-lawyer" },
        },
        {
          q: "We can't get one of the documents. What can we do?",
          a: "Often there's another way, depending on the document and your case: for example, an accountant's confirmation instead of salary slips if you're self-employed, or an affidavit where a country doesn't issue a document. Visamo's chat knows the alternatives for each document: ask it about yours.",
          link: { label: "When an affidavit replaces a document", path: "/guide/affidavits#instead" },
          signup: "Ask about your case, free",
        },
      ],
      closing:
        "Gathering documents from two countries is hard, and it takes time. If it feels like a lot, that's because it is: for many couples, it's the longest part of the process. It's best to start with the documents from abroad, since they take the longest to get and to bring to Israel.",
      related: ["apostille-and-translation", "partner-visa-timeline"],
      cta: {
        title: "Get your personal document list",
        body: "Answer a few questions and see exactly which documents your file needs, then check each one before you file. Start free.",
      },
    },

    "visiting-your-partner-in-israel": {
      metaTitle: "Visiting Your Partner in Israel: What to Expect at Border Control",
      description:
        "Partners of Israelis are often refused entry at the border, on suspicion they mean to stay. What to bring, what to say, the tourist invitation (hazmana), and what to do if entry is refused.",
      facts: ["Return ticket & ties at home", "Tourist invitation: 21 working days", "Never file on a tourist invitation"],
      title: "Visiting your partner in Israel: what to expect at border control",
      answer:
        "Having an Israeli partner isn't a reason to refuse entry, but it's a common reason border control suspects a visitor means to **stay**, and sends them back on the next flight. Come with a **return ticket**, a **hotel booking** or your host's details, and **proof of your life at home**: work, studies, a lease. The safer way is a **tourist invitation**: the Israeli partner asks [Misrad Hapnim](/guide/glossary#misrad-hapnim) to approve the visit in advance. But never start the partner visa during a visit on a tourist invitation.",
      updated: "2026-11-04",
      sections: [
        {
          id: "why-refused",
          heading: "Why partners get refused at the border",
          body: [
            "No foreigner has an automatic right to enter Israel. An approved ETA-IL lets you board the flight, but it doesn't guarantee entry: border control decides at the airport.",
            "One of the main reasons visitors are refused is **fear of settling** (חשש להשתקעות): the suspicion that the visitor won't go home when the visit ends. A partner in Israel is exactly what raises it. The same goes for someone coming to see family in Israel. The risk is higher:",
            {
              list: [
                "For a citizen of a non-Western country.",
                "On a first visit.",
                "After frequent or long visits.",
                "For a young visitor.",
                "With weak ties at home: no job, studies, lease or home there.",
              ],
            },
          ],
        },
        {
          id: "two-ways",
          heading: "Two ways to visit",
          body: [
            {
              figure: "routes",
              routes: [
                {
                  icon: "plane",
                  title: "Fly in and show it's a visit",
                  steps: [
                    "An ETA-IL, or a B/2 visa from the consulate",
                    "A return ticket and proof of your life at home",
                    "Border control decides at the airport",
                  ],
                },
                {
                  icon: "seal",
                  title: "A tourist invitation",
                  steps: [
                    "The Israeli partner applies at their branch, 21 working days ahead",
                    "Misrad Hapnim approves the visit in advance",
                  ],
                },
              ],
              end: {
                icon: "home",
                title: "Home at the end of the visit",
                text: "A visit isn't the time to start the partner visa.",
              },
              caption: "Decided at the border, or approved before you fly.",
            },
            {
              list: [
                "**On your own:** a citizen of a visa-exempt country flies with an ETA-IL, the electronic travel authorization. A citizen of a country that needs a visa to Israel gets a B/2 visa at the Israeli consulate where they live. Either way, you carry proof that it's a visit.",
                "**On a tourist invitation:** the Israeli partner asks Misrad Hapnim to approve the visit before you fly. It isn't required unless you were refused entry before, but it's the safer way, especially when several of the risks above apply: the visit is approved in advance, instead of decided at the border.",
              ],
            },
          ],
        },
        {
          id: "what-to-bring",
          heading: "What to bring",
          body: [
            "Carry reliable proof that you're coming for a visit and going home, to show border control if you're stopped and asked about your visit:",
            {
              list: [
                "**A return ticket,** for a date within the time you're asking to stay. Some airlines won't fly a foreigner to Israel without one.",
                "**Where you're staying:** a hotel booking, or the address and contact details of whoever hosts you.",
                "**Proof of your ties at home:** a letter from your employer, proof of studies, a lease or a home you own, family you live with or care for.",
                "**A letter from your Israeli partner,** printed and signed: their full name, ID number and phone number, with a copy of their Teudat Zehut; how you know each other, where you're staying, the purpose of the visit, and when you're leaving.",
              ],
            },
            {
              note: "Keep the letter for when it's asked for, or if you're taken for further questioning. Don't hand it over straight away.",
            },
          ],
        },
        {
          id: "at-the-border",
          heading: "At border control",
          body: [
            {
              list: [
                "**Tell the truth.** Saying you're visiting your partner is fine. Lying to border control is a reason to refuse entry, and can bring a ban on entering Israel for years.",
                "**Keep your answers consistent:** why you're coming, for how long, and when you're going back.",
                "**Between visits:** coming often, leaving and coming back soon after, or long stays in a row raise suspicion on the next visit. Leave time between visits, and always leave before the stay you were given runs out.",
              ],
            },
          ],
        },
        {
          id: "tourist-invitation",
          heading: "The tourist invitation (hazmana)",
          body: [
            "It's Misrad Hapnim's approval of a visit in advance. It's the safer way to visit, and it's required in two cases: **after a refusal at the border**, when every later visit needs approval in advance, and **if the ETA-IL is refused**, when the visitor can't board without a B/2 visa from the consulate or a tourist invitation.",
            {
              steps: [
                "**The Israeli partner applies** at the visa department of their branch, at least **21 working days** before the visit. You don't need a lawyer for it.",
                "**The office may ask for a deposit,** to guarantee the visitor leaves on time. In practice it's often around 15,000 NIS, and it's returned once they leave.",
                "**The visit is approved,** and the foreign partner flies in on it.",
              ],
            },
            "Some offices say a visitor from a visa-exempt country doesn't need an invitation, since they can get an ETA-IL. The Israeli partner is entitled to ask for it anyway: an ETA-IL doesn't guarantee entry.",
            {
              note: "The tourist invitation isn't the [entry permit](guide:entry-permit), though people call both a \"hazmana\" (הזמנה). The tourist invitation is for a visit. The entry permit is for coming to live in Israel and start the partner visa.",
            },
          ],
        },
        {
          id: "dont-file",
          heading: "Never start the partner visa on a tourist invitation",
          body: [
            "With a tourist invitation, you told Misrad Hapnim the visit is temporary, and you may have left a deposit that the foreign partner leaves on time. Filing for the partner visa during that visit looks like an attempt to deceive the office, which expects the process to start while the foreign partner is abroad. It harms your credibility for the rest of the process.",
            {
              list: [
                "**If you want to come and stay,** it isn't a visit: ask for the entry permit instead. [All about the entry permit](guide:entry-permit)",
                "**Once you've filed,** the foreign partner can't come to Israel before the entry permit is granted, not even for a visit.",
              ],
            },
          ],
        },
        {
          id: "refused",
          heading: "If entry is refused",
          body: [
            "The foreign partner is flown back, and should be given a paper with the decision. Until the flight, they may be held at the detention facility at Ben Gurion airport (מתקן יהלו\"ם). The flight is often within hours, so stay calm, and if you want to fight the decision while they're still in Israel, act at once.",
            {
              list: [
                "**Appeal within 30 days** to the Appeals Tribunal (בית הדין לעררים), even if no paper was given. The fee is 774 NIS (2026), and the appeal needs an affidavit signed before a lawyer.",
                "**The removal can go ahead** after you appeal, unless the tribunal orders it to stop.",
                "**Every later visit needs approval in advance:** a visa, or a tourist invitation.",
                "**You can still start the partner visa.** A refusal at the border doesn't close that door.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Can I tell border control I'm visiting my partner?",
          a: "Yes. It isn't a reason to refuse entry. Make it clear the visit is for a limited time and when you're going back. Lying is a reason to refuse entry, and can bring a ban of years.",
        },
        {
          q: "Do I need a tourist invitation if I have an ETA-IL?",
          a: "No, unless you were refused entry before. But an ETA-IL doesn't guarantee entry, and the invitation is the safer way, especially on a first visit, after frequent visits, or with weak ties at home.",
        },
        {
          q: "Is the tourist invitation the same as the hazmana for the partner visa?",
          a: "No. People call both a hazmana, but the tourist invitation approves a visit, and the entry permit lets the foreign partner come to live in Israel and start the process.",
        },
        {
          q: "Can we start the partner visa while my partner is here on a tourist invitation?",
          a: "No. It looks like an attempt to deceive the office and harms your credibility for the rest of the process. To come and stay, ask for the entry permit.",
        },
        {
          q: "How much is the deposit for a tourist invitation?",
          a: "Not every visitor is asked for one. In practice it's often around 15,000 NIS, and it's returned once the visitor leaves on time.",
        },
        {
          q: "My partner was refused entry. Can we still apply for the partner visa?",
          a: "Yes. A refusal doesn't stop you from starting the process. Future visits need approval in advance, a visa or a tourist invitation.",
        },
      ],
      related: ["entry-permit", "partner-visa-israel"],
      cta: {
        title: "Ready to live together in Israel?",
        body: "When the visits aren't enough, start the partner visa the right way. See which documents your file needs, and check each one before you file. Start free.",
      },
    },

    affidavits: {
      metaTitle: "Israel Partner Visa Affidavits: Which You Need and When",
      description:
        "Which affidavits the Israel partner visa asks for, and when an affidavit replaces a document you can't get. Plus how to make one, and what it costs.",
      facts: ["Which affidavits", "Who confirms them", "Instead of a missing document"],
      title: "Affidavits for the Israel partner visa",
      answer: [
        "An **affidavit** (תצהיר) is a written statement you sign in front of someone the law authorizes to confirm it. It proves a fact no official document shows.",
        "Most are confirmed by **an Israeli lawyer**. One that replaces the document of their personal status needs **a notary or a consul**.",
        "**Fill it in, but never sign it before:** only in front of whoever confirms it.",
      ],
      updated: "2026-11-29",
      sections: [
        {
          id: "what",
          heading: "What an affidavit is",
          body: [
            "An affidavit is a written statement you swear or affirm is true, in front of someone the law authorizes to confirm it. They check who you are, and warn you that giving false information is punishable by law: signing one is a legal act. In the partner visa process, an affidavit proves a fact no official document shows.",
            "It's written freely, as numbered statements, or it's part of an official form, where you fill in the details.",
            {
              figure: "affidavit",
              parts: [
                {
                  title: "The statements",
                  text: "Numbered, each one a fact you declare. On an official form they're printed, and you fill in your details.",
                },
                {
                  title: "Your signature",
                  text: "Left empty until you're in front of whoever confirms it. You sign only there.",
                },
                {
                  title: "The confirmation",
                  text: "Filled in by whoever confirms it: their details, signature and stamp.",
                },
              ],
            },
          ],
        },
        {
          id: "which",
          heading: "The affidavits in Misrad Hapnim's forms",
          body: [
            {
              marker: "page",
              docs: [
                {
                  name: "[Your declarations in form AS/6](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/AS6.pdf)",
                  tags: ["married"],
                  note: "Each of you signs your own, in front of an Israeli lawyer.",
                },
                {
                  name: "The landlord's affidavit",
                  tags: ["married"],
                  note: "If you rent: your landlord signs it in front of a lawyer, and you attach a copy of their Teudat Zehut.",
                },
                {
                  name: "[Joint affidavit](https://www.gov.il/BlobFolder/generalpage/visas_forms/he/5.2.0009_a.pdf)",
                  tags: ["commonLaw"],
                  note: "You both sign it and send it with the online application. No lawyer is needed: at the appointment, the clerk confirms it.",
                },
              ],
            },
          ],
        },
        {
          id: "instead",
          heading: "Instead of a document you can't get",
          body: [
            "An affidavit can also stand in for a document the foreign partner's country **doesn't issue**. Two cases come up most:",
            {
              figure: "fork",
              options: [
                {
                  icon: "certificate",
                  then: "An affidavit of their personal status",
                  text: "Most countries issue an official document that shows someone's status: married, divorced, single and so on. Where the country doesn't, or issues it only before the marriage, like the United Kingdom, the affidavit takes its place. One signed in front of a lawyer isn't enough here. A local notary's confirmation also needs that country's apostille.",
                  by: [
                    { icon: "stamp", label: "Israeli notary" },
                    { icon: "consulate", label: "Their country's consul in Israel" },
                    { icon: "plane", label: "Abroad: Israeli consul or local notary" },
                  ],
                },
                {
                  icon: "family",
                  then: "An affidavit about their children",
                  text: "Misrad Hapnim commonly asks couples to show the foreign partner's children from before your relationship, or that they have none. If the country doesn't issue a document that lists them, this affidavit takes its place: it lists the foreign partner's children and who has guardianship of them, or states that they have none, and only they sign it.",
                  by: [{ icon: "lawyer", label: "Israeli lawyer" }, { icon: "plane", label: "Abroad: Israeli consul or local notary" }],
                },
              ],
            },
            {
              note: "It's common, and recommended, to declare both personal status and children in the same affidavit: it saves delays, and a later request from the office.",
            },
            {
              warning: true,
              note: "You can use an affidavit only where the country really doesn't issue the document. By the procedure, Misrad Hapnim (PIBA) doesn't have to accept an affidavit when the country issues one, and it usually knows which countries do.",
            },
          ],
        },
        {
          id: "how",
          heading: "How to make one",
          body: [
            {
              figure: "detour",
              steps: [
                "**Make sure you understand it.** If it isn't in a language you read, have it translated for you first. Best: Hebrew and English side by side, so both you and the clerk can read it.",
                "**Fill it in, but leave the signature empty.** You sign only in front of whoever confirms it.",
                "**Go to whoever confirms it,** with your Teudat Zehut or passport. At the magistrate's court, no appointment is needed.",
                "**You're warned to tell the truth,** and that not doing so is punishable by law. Then you sign in front of them.",
                "**They fill in the confirmation,** then sign and stamp it. Your affidavit is ready.",
              ],
            },
            {
              signup: {
                title: "Which affidavits does your file need?",
                text: "It depends on your case: married or common-law, where each of you is, and the foreign partner's country.",
                points: ["Every affidavit your file needs", "Who signs each one, and in front of whom", "When to sign it"],
                button: "Get your exact list, free",
              },
            },
          ],
        },
      ],
      faq: [
        {
          q: "How much does an affidavit cost?",
          a: "Only confirming your signature: at the magistrate's court, a fixed fee of 49 NIS per signature. A private lawyer usually charges 200–250 NIS, plus VAT, and some do it for free. A notarial affidavit costs 200 NIS for the first signer and 80 NIS for each additional one, plus VAT. Writing the affidavit, or any other legal service, can cost more.",
        },
        {
          q: "Can I sign the affidavit before I go?",
          a: "No. Fill it in, but sign it only in front of whoever confirms it: they check who you are, and warn you to tell the truth, before you sign.",
        },
        {
          q: "Does the affidavit have to be in Hebrew?",
          a: "It's best in Hebrew and English side by side, so both you and the clerk can read it. One in English only can be accepted, but it's up to the clerk handling your file. If it's in Hebrew only and you don't read Hebrew, the lawyer translates it for you before you sign, and adds a line saying they did.",
        },
        {
          q: "How should the affidavit be worded?",
          a: "For an affidavit on an official form, like the joint affidavit, the wording is already printed: you only fill in your details. For any other affidavit, it's strongly recommended to have it written by an immigration lawyer or a notary who knows the gradual process procedure: they write the right one for your case, and you sign it in front of them.",
        },
        {
          q: "Does the joint affidavit need a lawyer?",
          a: "No. You both sign it and send it with the online application. At the appointment, the clerk fills in the office's section, and may ask you to sign it again in front of them.",
        },
        {
          q: "Can the foreign partner sign an affidavit abroad?",
          a: "Yes: in front of an Israeli consul. In practice, an affidavit only about their children is usually signed once they're in Israel, in front of an Israeli lawyer. Visamo shows you who signs each affidavit in your file, in front of whom, and when.",
          signup: "See who signs what, free",
        },
        {
          q: "Does the Israeli partner sign the affidavit about children too?",
          a: "No. Only the foreign partner signs it.",
        },
      ],
      related: ["partner-visa-documents", "apostille-and-translation"],
      cta: {
        title: "Get every affidavit right",
        body: "See which affidavits your file needs, who signs each one and in front of whom, then check them before you file. Start free.",
      },
    },
  },
};
