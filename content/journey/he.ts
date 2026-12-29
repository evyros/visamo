import { only, type Block, type BranchWait, type Couple, type Item, type JourneyTexts, type Question } from "./types";

/** The form of a word for this partner: masculine, feminine. */
const by = (person: Couple["foreign"], male: string, female: string) => (person.female ? female : male);

/** A prefix and a name: "לדנה", and with a hyphen before a name in another alphabet, "ל-Dana", which never breaks across lines. */
const joined = (prefix: string, { name }: Couple["foreign"]) => (/^[א-ת]/.test(name) ? prefix + name : `${prefix}-\u2060${name}`);

const permanentEnd = (c: Couple) => (c.permanentResident || !c.married || c.sameSex ? "תושבות קבע" : "מעמד קבע");

const afterA5 = ({ foreign, ...c }: Couple) =>
  c.permanentResident
    ? `בסוף, ${foreign.name} ${by(foreign, "מקבל", "מקבלת")} תושבות קבע.`
    : c.married && !c.sameSex
      ? `בסוף, ${foreign.name} ${by(foreign, "בוחר", "בוחרת")} בין אזרחות לתושבות קבע.`
      : `בסוף, ${foreign.name} ${by(foreign, "מקבל", "מקבלת")} תושבות קבע, ואחריה אפשר לבקש אזרחות.`;

const interVisa = ({ foreign }: Couple): Block => ({
  kind: "note",
  icon: "plane",
  title: "בקשו גם אינטר ויזה",
  text: `היא שומרת על ויזת ב/1 בתוקף כ${joined("ש", foreign)} ${by(foreign, "נוסע", "נוסעת")} לחו"ל. בלעדיה, יציאה מישראל מסיימת את הוויזה. כל אחת מהשתיים עולה 205 ₪.`,
});

const insurance: Block = {
  kind: "note",
  icon: "shield",
  title: "שמרו על ביטוח בריאות פרטי",
  text: "ביטוח בריאות ממלכתי לא מכסה את מי שמחזיק בוויזת ב/1. הוא מגיע עם ויזת א/5.",
};

const b1Gives = ({ foreign }: Couple): Block => ({
  kind: "tiles",
  short: true,
  title: `מה ${foreign.name} ${by(foreign, "יכול", "יכולה")} לעשות עכשיו`,
  items: [
    { icon: "home", title: "לגור בישראל" },
    { icon: "wallet", title: "לעבוד בכל תחום" },
    { icon: "plane", title: "לטוס ולחזור" },
  ],
});

const foreignWorkers = {
  q: "זו אותה ויזת ב/1 שעובדים זרים מקבלים?",
  a: "לא. עובדים זרים מקבלים ויזת ב/1 למעסיק אחד או לתחום אחד. בני זוג יכולים לעבוד בכל עבודה.",
};

/** The first answer at their branch: the part of the usual range that fits how busy it is. Null when that isn't known. */
const branchWait = ({ branch, filed }: Couple): BranchWait | null => {
  if (!branch || branch.load === "unknown") return null;
  const title = `לשכת ${branch.name}`;
  const average = "הממוצע בכל הלשכות הוא בערך חודשיים.";
  switch (branch.load) {
    case "lessBusy": {
      const wait = "3 עד 6 שבועות";
      return { load: branch.load, title, level: "לשכה פחות עמוסה", wait, text: `בדרך כלל מקבלים כאן תשובה אחרי ${wait}. ${average}` };
    }
    case "typical": {
      const wait = "6 עד 8 שבועות";
      return { load: branch.load, title, level: "לשכה בעומס בינוני", wait, text: `בדרך כלל מקבלים כאן תשובה אחרי ${wait}. ${average}` };
    }
    case "busier": {
      const wait = "חודשיים עד 4 חודשים";
      const advice = filed ? "" : " גם תיקון עולה כאן ביותר זמן, אז הגישו רק כשהכול מלא ומוכן.";
      return { load: branch.load, title, level: "לשכה עמוסה", wait, text: `בדרך כלל מקבלים כאן תשובה אחרי ${wait}. ${average}${advice}` };
    }
  }
};

/** How couples felt about their branch. None while too few reported on it, or it isn't chosen. */
const branchFelt = ({ branch }: Couple): Question[] =>
  branch?.felt
    ? [
        {
          q: `מה זוגות אומרים על לשכת ${branch.name}?`,
          a: `המספרים מבוססים על הסקר שלנו.`,
          felt: { link: "הסקר שלנו", note: "זכרו, אנשים משתפים יותר כשמשהו משתבש, ולכן המספרים נוטים לצד השלילי." },
        },
      ]
    : [];

export const journeyHe: JourneyTexts = {
  preparing: (c) => ({
    summary: "בדרך כלל החלק הכי קשה. כדאי להתחיל כמה שיותר מוקדם.",
    fact: { icon: "clock", text: "צפו ל-2 עד 8 שבועות" },
    blocks: [
      {
        kind: "lead",
        text: "לרוב הזוגות, זה החלק הכי קשה בתהליך. כדאי להתחיל כמה שיותר מוקדם, ולצפות שזה ייקח 2 עד 8 שבועות. המסמכים מחו\"ל לוקחים הכי הרבה זמן, אז מתחילים בהם.",
      },
      {
        kind: "tiles",
        title: "מה לבדוק",
        items: [
          { icon: "certificate", title: "מאומתים", text: "מסמכים מחו\"ל צריכים אפוסטיל או אימות קונסולרי, מהמדינה שהנפיקה אותם" },
          {
            icon: "globe",
            title: "מתורגמים, אם צריך",
            text: c.start === "bothAbroad" ? "הקונסוליה מקבלת עברית או אנגלית" : "בפועל, רוב הפקידים מקבלים אנגלית",
          },
          {
            icon: "clock",
            title: "עדכניים",
            text:
              c.start === "bothAbroad"
                ? "תעודת המצב האישי צריכה להיות מ-6 החודשים האחרונים"
                : "תעודת המצב האישי ותעודת היושר צריכות להיות מ-6 החודשים שלפני ההגשה",
          },
          { icon: "idCard", title: `הדרכון של ${c.foreign.name}`, text: "בתוקף לפחות לשנתיים נוספות" },
        ],
      },
      {
        kind: "note",
        icon: "help",
        title: "אי אפשר להשיג את אחד המסמכים?",
        text: "לפעמים מסמך לא קיים, או שאין לכם דרך להשיג אותו. כמעט לכל מצב יש חלופה. פשוט שאלו, והצ׳ט יגיד לכם מה לעשות.",
        ask: true,
      },
      c.start === "bothAbroad"
        ? {
            kind: "note",
            icon: "building",
            title: "פנו לקונסוליה מוקדם",
            text: "היא קובעת את התור, ונותנת לכם את רשימת המסמכים שלה. בקשה שחסרים בה מסמכים נדחית.",
          }
        : {
            kind: "note",
            icon: "info",
            title: "הגישו רק כשהכול מוכן",
            text: "מסמך שגוי, או אפילו פרט חסר, יכולים לעכב את התיק שלכם בשבועות ובחודשים.",
          },
      ...only<Block>(c.marriedOutsideIsrael && c.start !== "bothAbroad", {
        kind: "note",
        icon: "heart",
        title: "קודם רושמים את הנישואים",
        text: "אתם צריכים להיות רשומים כנשואים במשרד הפנים לפני ההגשה.",
      }),
      ...only<Block>(c.otherParent, {
        kind: "note",
        icon: "child",
        title: "השיגו מוקדם את ההסכמה של ההורה השני",
        text: "אחרת המשרד פונה אל ההורה השני, ומחכה עד 6 חודשים לתשובה. אפשר לחתום על ההסכמה בקונסוליה ישראלית, או מול נוטריון עם אפוסטיל.",
      }),
      { kind: "documents", label: "למסמכים שלכם", text: "הרשימה המלאה שלכם" },
    ],
  }),

  consulate: ({ foreign }) => ({
    summary: "הקונסוליה מעבירה את הבקשה שלכם לישראל, ואתם מחכים להיתר הכניסה.",
    blocks: [
      {
        kind: "steps",
        title: "מה קורה עם הבקשה שלכם",
        items: [
          { icon: "building", title: "הקונסוליה בודקת אותה", text: "היא עוברת על המסמכים ומעבירה את הבקשה הלאה" },
          { icon: "mail", title: "בישראל מחליטים", text: "רשות האוכלוסין וההגירה מאשרת את הכניסה, לא הקונסוליה" },
          { icon: "idCard", title: "מקבלים את הוויזה", text: `הקונסוליה מכניסה אותה לדרכון של ${foreign.name}, בדרך כלל ויזת ב/2` },
        ],
      },
      {
        kind: "note",
        icon: "plane",
        title: "אל תטוסו כתיירים במקום",
        text: `בלי היתר הכניסה, סביר ${joined("ש", foreign)} ${by(foreign, "ייעצר", "תיעצר")} בביקורת הגבולות ${by(foreign, "ויוחזר", "ותוחזר")} בטיסה.`,
      },
      {
        kind: "faq",
        items: [
          {
            q: "ראיון בקונסוליה נחשב בישראל?",
            a: "לא. הוא רק בשביל היתר הכניסה. עדיין תעברו את הראיון בישראל, אחרי שתגיעו.",
          },
        ],
      },
    ],
  }),

  filed: (c) => {
    const branch = branchWait(c);
    return {
      summary: "הלשכה עוברת על הבקשה שלכם ושולחת תשובה.",
      fact: { icon: "clock", text: branch ? `בדרך כלל ${branch.wait}` : "בערך חודשיים" },
      blocks: [
        {
          kind: "range",
          title: "כמה זמן זה לוקח",
          items: [
            { title: "3 שבועות", text: "הלשכות המהירות" },
            { title: "חודשיים", text: "בממוצע" },
            { title: "4 חודשים", text: "הלשכות האיטיות" },
          ],
          ...(branch && { branch }),
        },
        {
          kind: "fork",
          title: "התשובה היא אחת משתיים",
          items: [
            { icon: "clock", title: "פגישה ראשונה", text: "בדרך כלל כמה שבועות עד כמה חודשים קדימה" },
            { icon: "file", title: "תיקונים או מסמכים חסרים", text: "יש לכם 45 יום לתקן או לשלוח את מה שביקשו" },
          ],
        },
        c.start === "partnerAbroad"
          ? {
              kind: "note",
              icon: "globe",
              title: `מעכשיו, ${c.foreign.name} מחכה בחו"ל`,
              text: `עד שניתן היתר הכניסה, סביר ${joined("ש", c.foreign)} ${by(c.foreign, "יסורב", "תסורב")} בכניסה לישראל, גם לביקור.`,
            }
          : c.noValidVisa
            ? {
                kind: "note",
                icon: "info",
                title: `${joined("ל", c.foreign)} אין ויזה בתוקף`,
                text: "בפועל, זה לא משפיע על הזכאות לוויזה לבני זוג. אבל המשרד מראיין אתכם קודם, ובודק את התיק מקרוב יותר.",
              }
            : {
                kind: "note",
                icon: "idCard",
                title: `שמרו על הוויזה של ${c.foreign.name} בתוקף`,
                text: "אם היא עומדת לפוג לפני ויזת ב/1 הראשונה, קבעו תור בלשכה שלכם, הגיעו אליה ובקשו הארכה.",
              },
        {
          kind: "faq",
          items: [
            ...branchFelt(c),
            {
              q: "מה אם לא שומעים כלום?",
              a: "זה תלוי בעומס בלשכה שלכם, אז בחרו את הזמן הנכון לפנות אליה. התחילו במייל, עם השמות של שניכם, מספרי תעודת הזהות והדרכון, ומספר הפנייה. אם לא עונים, קבעו תור והגיעו ללשכה.",
            },
            {
              q: "מה אם ביקשו מאיתנו תיקון בתיק?",
              a: "אם הייתה בתיק שלכם טעות, או שהיה חסר בו פרט או מסמך, משרד הפנים יבקש מכם לתקן או להשלים אותו. משיגים את מה שביקשו ושולחים ללשכה. זה כנראה יעלה לכם בעוד המתנה ארוכה לתשובה, תלוי בעומס בלשכה שלכם.",
            },
            c.start === "partnerAbroad"
              ? {
                  q: `${c.israeli.name} ${by(c.israeli, "יכול", "יכולה")} להיות בחו"ל בזמן ההמתנה?`,
                  a: "לא לאורך זמן. לא סביר שהמשרד יקדם את התיק כשהצד הישראלי בחו\"ל לאורך זמן.",
                }
              : {
                  q: `${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} לצאת מישראל בזמן ההמתנה?`,
                  a: `כן, אבל בלי ויזה בתוקף לחזור איתה, לא ייתנו ${joined("ל", c.foreign)} להיכנס שוב עד שיינתן היתר כניסה.`,
                },
            {
              q: "מה אם המשרד סוגר את התיק שלנו?",
              a: "הוא שולח מכתב עם הסיבה, ויש לכם 21 יום להגיש השגה בכתב. שמרו את האישור על כל מסמך שאתם שולחים.",
            },
          ],
        },
      ],
    };
  },

  firstAppointment: (c) => {
    const alone = c.start === "partnerAbroad";
    const israeliAlone = `${c.israeli.name} לבד`;
    return {
      summary: alone
        ? `${c.israeli.name} ${by(c.israeli, "הולך", "הולכת")} ללשכה, ושם עוברים על המסמכים שלכם.`
        : "אתם הולכים יחד ללשכה, ושם עוברים על המסמכים שלכם.",
      fact: alone ? { icon: "user", text: israeliAlone } : { icon: "people", text: "שניכם" },
      blocks: [
        alone
          ? { kind: "appointment", who: israeliAlone, whoNote: `${c.foreign.name} ${by(c.foreign, "נשאר", "נשארת")} בחו"ל` }
          : { kind: "appointment", who: "שניכם" },
        {
          kind: "tiles",
          title: "מה להביא",
          items: [
            { icon: "certificate", title: "מסמכים מקוריים מחו\"ל", text: "מאומתים ומתורגמים, עם צילומים" },
            {
              icon: "home",
              title: "מסמכי מרכז חיים מעודכנים",
              text: "עבר זמן מאז ההגשה, אז הביאו חשבונות, תלושי שכר ודפי בנק עדכניים",
            },
            { icon: "idCard", title: `תעודת הזהות של ${c.israeli.name}`, text: "עם צילום. רישיון נהיגה לא מספיק" },
            ...only<Item>(!alone, { icon: "globe", title: `הדרכון של ${c.foreign.name}`, text: "עם צילום" }),
            { icon: "copy", title: "עותקים של מה ששלחתם אונליין", text: "וכל דבר נוסף שהמשרד ביקש" },
          ],
        },
        {
          kind: "fork",
          title: "איך זה יכול להמשיך",
          items: [
            {
              icon: "check",
              title: "הכול תקין",
              text: alone
                ? `מקבלים את היתר הכניסה של ${c.foreign.name}, במקום או תוך כמה שבועות`
                : c.noValidVisa
                  ? "המשרד מראיין את שניכם, ומחליט איך להמשיך"
                  : c.married
                    ? `${c.foreign.name} ${by(c.foreign, "מקבל", "מקבלת")} את ויזת ב/1 במקום, בלי ראיון`
                    : c.nativ
                      ? "השלבים הבאים הם הבדיקה בנתיב והראיון"
                      : "השלב הבא הוא ראיון עם שניכם",
            },
            {
              icon: "file",
              title: "המשרד צריך עוד משהו",
              text: alone
                ? `יש לכם 45 יום להביא אותו, או שמראיינים את שניכם, ${c.foreign.name} בקונסוליה`
                : "יש לכם 45 יום להביא את מה שחסר",
            },
          ],
        },
        ...only<Block>(alone, {
          kind: "note",
          icon: "send",
          title: "המסמכים המקוריים צריכים להיות בישראל",
          text: `אם חלק מהם עדיין אצל ${c.foreign.name}, שלחו אותם ${joined("ל", c.israeli)} בשליחות, בזמן לפגישה.`,
        }),
        ...only<Block>(!alone && !c.married && !c.noValidVisa, {
          kind: "note",
          icon: "chat",
          title: "בקשו לקיים את הראיון בפגישה הזו",
          text: "לפי נוהל 5.2.0009, סעיף 10, מקיימים אותו אז ככל האפשר. אחרת המשרד קובע מועד, וההמתנה עוברת לעיתים קרובות את 6 החודשים.",
        }),
        {
          kind: "faq",
          items: [
            { q: "מישהו אחר יכול ללכת במקומנו?", a: "לא. אף אחד לא יכול ללכת ללשכת משרד הפנים במקומכם." },
            {
              q: "המשרד יכול לבקש ערבות?",
              a: `כן. הוא יכול לאשר את ${alone ? "היתר הכניסה" : "הוויזה"} בתנאי שתפקידו ערבות, לרוב 30,000 ₪. היא מוחזרת בהמשך.`,
            },
          ],
        },
      ],
    };
  },

  entryPermit: (c) => {
    const together = c.start === "bothAbroad";
    return {
      summary: together ? "אפשר לעבור יחד לישראל." : `${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} להגיע לישראל.`,
      ...(!together && { fact: { icon: "clock", text: "בדרך כלל תוך 3 חודשים" } }),
      blocks: [
        {
          kind: "steps",
          title: together ? "מה הלאה" : "לפני הטיסה",
          items: together
            ? [
                { icon: "idCard", title: "בודקים את הוויזה", text: `היא בדרכון של ${c.foreign.name}, ובתוקף לתקופה מוגדרת` },
                { icon: "plane", title: "טסים יחד לישראל", text: "כל עוד הוויזה בתוקף" },
                { icon: "globe", title: "מגישים אונליין", text: `תוך 30 יום מהכניסה של ${c.foreign.name}` },
              ]
            : [
                {
                  icon: "mail",
                  title: "מעדכנים את הפקיד",
                  text: `כותבים מתי ${c.foreign.name} ${by(c.foreign, "מתכנן", "מתכננת")} להגיע, ומבקשים אישור לתאריך`,
                },
                c.visaExempt === "no"
                  ? { icon: "building", title: "מקבלים ויזת ב/2", text: `בקונסוליה הישראלית במדינה שבה ${c.foreign.name} ${by(c.foreign, "גר", "גרה")}` }
                  : {
                      icon: "form",
                      title: "מבקשים ETA\u2011IL",
                      text: `בוחרים "Visit (tourism)" ו-"up to 90 days"${c.visaExempt === "biometric" ? ". צריך דרכון ביומטרי: בלעדיו, מקבלים ויזת ב/2 בקונסוליה" : ""}`,
                    },
                {
                  icon: "plane",
                  title: "טסים לישראל",
                  text:
                    c.visaExempt === "yes"
                      ? `${c.foreign.name} לא ${by(c.foreign, "צריך", "צריכה")} ויזה לפני הטיסה`
                      : "המשרדים מצפים לזה תוך 3 חודשים מההיתר",
                },
              ],
        },
        ...only<Block>(!together && c.visaExempt !== "no", {
          kind: "note",
          icon: "info",
          title: "לא צריך להציג כלום בגבול",
          text: "בפועל, לא צריך אישור כתוב על ההיתר.",
        }),
        {
          kind: "faq",
          items: [
            {
              q: `${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} לטוס עם כרטיס בכיוון אחד?`,
              a: `כן. עם היתר הכניסה, חברות התעופה נותנות ${joined("ל", c.foreign)} לעלות לטיסה גם עם כרטיס בכיוון אחד.`,
            },
            ...only(!together, {
              q: `מה אם ${c.foreign.name} לא ${by(c.foreign, "יכול", "יכולה")} להגיע תוך 3 חודשים?`,
              a: `פנו ללשכה, ספרו לה על התוכניות שלכם ולמה ${c.foreign.name} לא ${by(c.foreign, "יכול", "יכולה")} להגיע תוך 3 חודשים, ובקשו הארכה.`,
            }),
          ],
        },
      ],
    };
  },

  arrived: (c) =>
    c.start === "bothAbroad"
      ? {
          summary: "אתם בישראל. עכשיו מגישים את הבקשה המלאה.",
          fact: { icon: "clock", text: "תוך 30 יום" },
          blocks: [
            {
              kind: "steps",
              title: "מה עושים עכשיו",
              items: [
                { icon: "home", title: "מעדכנים כתובת", text: `הבקשה עוברת ללשכה של הכתובת שבתעודת הזהות של ${c.israeli.name}` },
                { icon: "globe", title: "מגישים אונליין", text: `ב-gov.il, תוך 30 יום מהכניסה של ${c.foreign.name}` },
                { icon: "receipt", title: "משלמים את האגרה", text: "1,085 ₪ ב-2026, על פתיחת התיק" },
              ],
            },
            ...only<Block>(c.marriedOutsideIsrael, {
              kind: "note",
              icon: "heart",
              title: "קודם רושמים את הנישואים",
              text: "אתם צריכים להיות רשומים כנשואים במשרד הפנים לפני ההגשה.",
            }),
            {
              kind: "note",
              icon: "info",
              title: "היתר הכניסה לא מתחיל את התהליך",
              text: "הבקשה מתחילה אותו. מכאן, הכול זהה לזוג שכבר גר בישראל.",
            },
            { kind: "documents", label: "למסמכים שלכם", text: "הרשימה המלאה שלכם" },
          ],
        }
      : {
          summary: `${c.foreign.name} ${by(c.foreign, "נוחת", "נוחתת")}, ואתם מעדכנים את הלשכה.`,
          blocks: [
            {
              kind: "steps",
              title: "מה קורה עכשיו",
              items: [
                { icon: "plane", title: `${c.foreign.name} ${by(c.foreign, "נכנס", "נכנסת")} בוויזת ב/2`, text: "זה מעמד ביניים" },
                { icon: "mail", title: "אתם מעדכנים את הלשכה", text: `ברגע ${joined("ש", c.foreign)} ${by(c.foreign, "מגיע", "מגיעה")}, במייל או פנים אל פנים` },
                c.married
                  ? { icon: "building", title: "המשרד מזמן אתכם", text: "כדי לקבל את ויזת ב/1. מעכשיו, הולכים יחד" }
                  : c.nativ
                    ? { icon: "form", title: "עכשיו מגיע השלב של נתיב", text: "המשרד מבקש מכם למלא את השאלון של נתיב אונליין" }
                    : { icon: "chat", title: "המשרד קובע ראיון", text: "עם שניכם, לפני ויזת ב/1" },
              ],
            },
            ...only<Block>(!c.married, {
              kind: "note",
              icon: "clock",
              title: "ההמתנה לראיון יכולה להיות ארוכה",
              text: "היא עוברת לעיתים קרובות את 6 החודשים, ובלשכות העמוסות ביותר היא יכולה להגיע לשנה.",
            }),
            {
              kind: "faq",
              items: [
                {
                  q: "מה אם ויזת ב/2 פגה לפני שמקבלים את ויזת ב/1?",
                  a: "קבעו תור בלשכה שלכם, הגיעו אליה ובקשו הארכה. היא אמורה לאשר אותה.",
                },
              ],
            },
          ],
        },

  b1: (c) => ({
    summary: `${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} לגור ולעבוד בישראל.`,
    fact: { icon: "clock", text: "בדרך כלל ל-6 חודשים" },
    blocks: [
      { kind: "lead", text: "זו הוויזה לתקופה שעד ויזת א/5: בזמן הזה המשרד מראיין אתכם ומחליט." },
      b1Gives(c),
      interVisa(c),
      insurance,
      { kind: "faq", items: [foreignWorkers] },
    ],
  }),

  nativ: (c) => ({
    summary: "שאלון אונליין, ואחריו ראיון קצר בירושלים.",
    fact: { icon: "people", text: "שניכם" },
    blocks: [
      {
        kind: "lead",
        text: `משרד הפנים מבקש מנתיב, גוף ממשלתי, חוות דעת על בני זוג מברית המועצות לשעבר. משלימים את זה לפני ויזת ${c.married ? "א/5" : "ב/1"}.`,
      },
      {
        kind: "steps",
        title: "איך זה עובד",
        items: [
          { icon: "form", title: "ממלאים את השאלון", text: "אונליין, כשמשרד הפנים מבקש מכם" },
          { icon: "clock", title: "מחכים לזימון מנתיב", text: "זה יכול לקחת זמן. אם לא שמעתם כלום תוך חודש, פנו אליהם" },
          { icon: "chat", title: "מגיעים לראיון", text: "ראיון קצר, יחד, במשרדי נתיב בירושלים" },
        ],
      },
      {
        kind: "note",
        icon: "folder",
        title: `דאגו שהמסמכים של ${c.foreign.name} יהיו בישראל`,
        text: "נתיב יכולים לבקש מסמכים שלא נמצאים בתיק שלכם, כמו דיפלומות ופנקס עבודה.",
      },
    ],
  }),

  interview: (c) => ({
    summary: "שואלים אתכם על החיים המשותפים שלכם, בדרך כלל כל אחד בנפרד.",
    fact: { icon: "people", text: "שניכם" },
    blocks: [
      { kind: "lead", text: "זו הדרך העיקרית של המשרד לבדוק שהקשר שלכם אמיתי. אחר כך משווים את התשובות." },
      {
        kind: "tiles",
        short: true,
        title: "על מה שואלים",
        items: [
          { icon: "heart", title: "איך הכרתם" },
          { icon: "people", title: "משפחה וחברים" },
          { icon: "wallet", title: "עבודה וכסף" },
          { icon: "home", title: "הבית שלכם" },
          { icon: "plane", title: "החופשה האחרונה" },
          { icon: "compass", title: "התוכניות שלכם" },
        ],
      },
      {
        kind: "tiles",
        title: "מה להביא",
        items: [
          { icon: "heart", title: "הוכחות חדשות לקשר", text: "מאז ששלחתם מסמכים בפעם האחרונה" },
          { icon: "home", title: "הוכחות לבית שלכם בישראל", text: "חוזה השכירות, החשבונות וכל השאר, מעודכנים" },
        ],
      },
      {
        kind: "note",
        icon: "info",
        title: "מותר לא לזכור",
        text: "תשובה שגויה שנאמרת בביטחון מזיקה יותר מ\"לא זכור לי\".",
      },
      {
        kind: "faq",
        items: [
          {
            q: "באיזו שפה הראיון?",
            a: `בדרך כלל אנגלית עם ${c.foreign.name} ועברית עם ${c.israeli.name}. אם אחד מכם לא שולט בשפה, הודיעו למשרד כמה שיותר מוקדם, והוא מארגן מתורגמן. אי אפשר להביא מתורגמן משלכם.`,
          },
          {
            q: "מתי מקבלים תשובה?",
            a: "יש לשכות שמחליטות במקום, ובאחרות זה לוקח כמה ימים עד כמה שבועות. אם לא שמעתם כלום אחרי 3 שבועות, כתבו למשרד.",
          },
          { q: "מישהו יכול לבוא איתנו?", a: "כן. אפשר להביא מלווה, למשל עורך דין." },
        ],
      },
    ],
  }),

  approvedB1: (c) => ({
    summary: `${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} לגור ולעבוד בישראל.`,
    fact: { icon: "clock", text: "בדרך כלל לשנה" },
    blocks: [
      b1Gives(c),
      {
        kind: "road",
        title: "מה בא אחר כך",
        parts: [
          { label: "3 שנים בוויזת ב/1", years: 3 },
          { label: "4 שנים בוויזת א/5", years: 4 },
        ],
        end: permanentEnd(c),
        text: `לאורך הדרך מחדשים את הוויזות. ${afterA5(c)}`,
      },
      interVisa(c),
      insurance,
      {
        kind: "faq",
        items: [
          {
            q: "מה אם מתחתנים באמצע הדרך?",
            a: `עוברים למסלול הנשואים. אז ${c.foreign.name} ${by(c.foreign, "יכול", "יכולה")} לעבור לוויזת א/5, אחרי שהתיק מומר ואחרי ראיון.`,
          },
          foreignWorkers,
        ],
      },
    ],
  }),

  approvedA5: (c) => ({
    summary: `${c.foreign.name} ${by(c.foreign, "הופך לתושב ארעי", "הופכת לתושבת ארעית")} בישראל.`,
    fact: { icon: "clock", text: "4 שנים בסך הכול" },
    blocks: [
      {
        kind: "tiles",
        short: true,
        title: `מה ${c.foreign.name} ${by(c.foreign, "מקבל", "מקבלת")}`,
        items: [
          { icon: "idCard", title: "תעודת זהות ישראלית" },
          { icon: "shield", title: "ביטוח בריאות ממלכתי" },
          { icon: "people", title: "זכויות של תושב" },
        ],
      },
      {
        kind: "road",
        title: "מה בא אחר כך",
        parts: [1, 2, 3, 4].map((year) => ({ label: `שנה ${year}`, years: 1 })),
        end: permanentEnd(c),
        text: afterA5(c),
      },
      {
        kind: "note",
        icon: "refresh",
        title: "לאורך הדרך מחדשים את הוויזה",
        text: "בכל פעם מביאים מסמכים מעודכנים, ומראים שאתם גרים יחד בישראל.",
      },
      {
        kind: "faq",
        items: [
          {
            q: "מתי מתחיל ביטוח הבריאות הממלכתי?",
            a: `עם ויזת א/5, אם ${c.foreign.name} ${by(c.foreign, "גר", "גרה")} בישראל לפחות 183 ימים בשנה שמתחילה 6 חודשים לפניה. גם ימים בוויזת ב/1 נספרים.`,
          },
        ],
      },
    ],
  }),
};
