// The first parent guides. They are copied into the database once, where staff can edit, reschedule or remove them.
// One is dated every fortnight; a guide appears on the website on its date.
export type BuiltinGuide = { slug: string; title: string; summary: string; image: string; date: string; body: string };

export const builtinGuides: BuiltinGuide[] = [
  {
    slug: "how-to-choose-an-islamic-school",
    title: "How to choose an Islamic school: eight questions to ask",
    summary: "A school visit goes better with the right questions. Here are eight that show how a school really teaches faith, character and academics.",
    image: "assembly",
    date: "2026-12-11",
    body: `Choosing a school is one of the biggest decisions a family makes. Brochures and websites all sound alike, so the difference is found in what you see and hear on a visit. These eight questions help you look past the slogans.

## 1. How is Islam part of an ordinary day?
Ask what a normal Tuesday looks like. Is there Qur'an recitation, du'a and prayer built into the timetable, or is Islamic Studies a single period? Faith that is lived daily shapes a child far more than a subject that is examined once a term.

## 2. How do you teach character?
Every school says it values good manners. Ask for examples. How does a teacher respond when a child lies, or is unkind? A school with a real plan can describe what it does, not only what it hopes for.

## 3. Which board do students sit, and why?
Ask which examination board the school follows and why it was chosen. The answer tells you whether the school teaches for understanding or for memorising past papers.

## 4. How are teachers chosen and trained?
Children learn from people before they learn from books. Ask how teachers are selected, how often they are trained, and how long they tend to stay.

## 5. What happens when a child struggles?
Ask how the school notices a child who is falling behind, and what it does next. Listen for a clear process and for regular contact with parents.

## 6. How will you keep me informed?
Find out how often you will hear from the school, and how. Regular reports, parent meetings and an easy way to reach the class teacher all matter.

## 7. What is there beyond the classroom?
Sport, projects, speaking and service to others build confidence and responsibility. Ask what every child takes part in, not only the most able.

## 8. Can I see a class in progress?
A calm, busy classroom where children are asking questions tells you more than any presentation. If a school welcomes you in, that is a good sign.

## After the visit
Talk to your child about how the school felt, and if you can, speak to a parent whose child is already there. Make du'a, weigh what you saw against what you were told, and choose the school whose daily practice matches your family's values.`,
  },
  {
    slug: "aku-eb-matric-or-o-level",
    title: "AKU-EB, Matric or O Level: what is the difference?",
    summary: "Three routes lead to the end of Grade 10 in Pakistan. This guide explains what each one is and what to ask before you choose.",
    image: "library",
    date: "2026-12-25",
    body: `Parents of children in middle school often hear three names: Matric, AKU-EB and O Level. All three are taken at around the same age, and all three can lead on to college. They differ in who sets the syllabus, how students are examined, and what the route asks of the child.

## Matric
Matric is the everyday name for the Secondary School Certificate (SSC). It is awarded by the government boards of intermediate and secondary education, one for each region. It is the most widely taken route in the country.

## AKU-EB
The Aga Khan University Examination Board also awards the SSC. It is a national board, so the certificate is at the same level as Matric, but the syllabus and examinations are the board's own. AKU-EB syllabi focus on concept-based learning and higher-order thinking rather than rote memorisation, and papers are marked through an e-marking system. Its qualifications are recognised by the Government of Pakistan and by the Inter Board Committee of Chairmen (IBCC).

## O Level
O Level is an international qualification from Cambridge. Students usually sit a set of subject examinations over one or two sessions. To continue in the Pakistani system afterwards, students obtain an equivalence certificate from IBCC.

## What to ask before choosing
- How does my child learn best: by understanding ideas and applying them, or by following a set text closely?
- Which route do the colleges we are considering accept, and what do they ask for?
- What will the examinations and registration cost over the two years?
- Does the school have experienced teachers for the board it offers?
- How does the school report progress before the final examinations?

## A note on quality
The board matters less than the teaching. A child who is taught to think, write clearly and manage their time will do well on any of the three routes. When you visit a school, ask to see how a lesson is taught, not only which certificate is at the end of it.

The Deenway School follows the AKU-EB SSC programme in Grades 9 and 10.`,
  },
  {
    slug: "hifz-with-schooling-is-my-child-ready",
    title: "Hifz with schooling: is my child ready?",
    summary: "Memorising the Qur'an alongside school is a serious commitment for the whole family. Here is how to judge readiness and what to ask a programme.",
    image: "tahfiz",
    date: "2027-01-08",
    body: `Many parents hope their child will memorise the Qur'an, and many also want them to keep up with school. Doing both is possible, but it asks a great deal of the child and of the home. A little honest thinking beforehand makes the journey kinder for everyone.

## Signs that a child may be ready
There is no single right age. Look instead for these signs.
- Your child reads the Qur'an fluently and with correct pronunciation.
- They can sit and focus on one task for a reasonable stretch.
- They show their own interest, not only yours.
- They are coping comfortably with their present school work.

## What the family needs to be ready for
Hifz is built on daily revision, and most of that happens at home. Someone needs to listen to the day's lesson and the older portions every day, including weekends and holidays. Sleep, meals and screen time will need a steady routine. If the household cannot offer that yet, it is wiser to wait than to start and stop.

## Questions to ask a Hifz programme
- How many students does each teacher have?
- How is the day divided between Hifz and academic subjects?
- How is revision of older portions organised, and how is it checked?
- How will I be told about my child's progress?
- What happens if a child falls behind in Hifz, or in school work?
- How does the programme look after a child's wellbeing and love for the Qur'an?

## Helping at home
Keep a fixed time and a quiet place for revision. Praise effort more than speed. Avoid comparing your child with others; every child's pace is different. Above all, let your child see you reading the Qur'an yourself.

## If it becomes too much
A child who is tired, anxious or losing their love for the Qur'an needs a conversation, not more pressure. Speak to the teacher early. Slowing down is not failure.

The Deenway School's Dream Tahfiz Program lets students memorise the Qur'an alongside their academic studies. The admissions team at your campus can tell you how it works there.`,
  },
  {
    slug: "preparing-for-the-first-day-of-school",
    title: "Preparing your child for the first day of school",
    summary: "A calm first day starts weeks earlier. Simple routines at home help a young child walk into school with confidence.",
    image: "early-years",
    date: "2027-01-22",
    body: `The first day of school is a big step for a small child, and often a bigger one for the parents. A few weeks of gentle preparation can turn tears at the gate into a wave and a smile.

## Start the routine early
Two or three weeks before school begins, move bedtime and waking time to the school schedule. A child who has slept well copes with almost anything. Have breakfast at the same time each day, so the morning feels familiar.

## Practise small independence
Teachers help, but a child who can manage a few things alone feels capable.
- Using the toilet and washing hands.
- Opening a lunch box and a water bottle.
- Putting on shoes.
- Saying their own name and asking for help.

## Talk about school, honestly
Describe what will happen: you will take them, they will meet their teacher, play and learn, and you will come back at home time. Do not promise that it will all be fun; promise that you will return. Children trust what turns out to be true.

## Visit if you can
If the school allows it, walk past or visit the classroom beforehand. Knowing where the door, the toilet and the playground are takes away a lot of fear.

## Keep goodbyes short
On the day, a calm hug, a du'a and a clear goodbye work best. Lingering usually makes it harder. Most children settle within minutes of a parent leaving.

## Expect tiredness
New places are exhausting. Your child may be quiet, clingy or cross after school for the first weeks. Offer food, rest and a listening ear before asking questions.

## Stay in touch with the teacher
Tell the teacher anything that helps: a nickname, a fear, a favourite thing. Ask how the day went, and share what you see at home. Parents and teachers who talk to each other make a child feel safe in both places.`,
  },
  {
    slug: "building-a-reading-habit-at-home",
    title: "Seven ways to build a reading habit at home",
    summary: "Children who read for pleasure do better across every subject. These seven habits cost little and work at any age.",
    image: "books",
    date: "2027-02-05",
    body: `Reading is the skill that opens every other subject. The good news is that a reading habit is built mostly at home, with small daily actions rather than expensive books or apps.

## 1. Read aloud every day
Ten minutes at bedtime is enough. Reading aloud builds vocabulary and attention, and it tells your child that books are worth your time. Keep going even after they can read alone.

## 2. Let them choose
A child who picks the book is far more likely to finish it. Comics, fact books and stories all count. Guide the choice, but do not turn every book into a lesson.

## 3. Keep books within reach
A small shelf or basket at the child's height, in the room where the family sits, works better than a full bookcase behind a closed door.

## 4. Be seen reading
Children copy what they see. If the adults at home read, whether it is the Qur'an, a newspaper or a book, reading becomes a normal thing that grown-ups do.

## 5. Make a fixed quiet time
Choose a time when screens are off for everyone, even for fifteen minutes. A habit tied to a time of day lasts longer than one that depends on mood.

## 6. Talk about what they read
Ask what happened, who they liked and what they think comes next. Conversation turns reading from decoding words into understanding ideas.

## 7. Read in more than one language
Stories in Urdu and English, and the stories of the prophets, strengthen both languages and a child's sense of who they are.

## When a child resists
Try shorter books, a different subject, or reading a page each in turn. Avoid using reading as a punishment or screens as the reward for finishing. If your child struggles to read words that others their age manage easily, speak to their teacher early.`,
  },
  {
    slug: "preparing-for-a-school-admission-assessment",
    title: "How to prepare for a school admission assessment",
    summary: "An admission assessment helps a school place your child well. Here is how to prepare without pressure, and what to bring on the day.",
    image: "reading",
    date: "2027-02-19",
    body: `Most schools ask new students to take an assessment before admission. Its purpose is to understand what your child already knows, so that they are placed in the right class with the right support. It is not a competition, and your child does not need to be perfect.

## Find out what is covered
Ask the school for the assessment outline for your child's grade. It usually lists the subjects and the level expected. Preparing for what is actually asked is far better than drilling everything.

## Revise gently
A little practice each day for two or three weeks is enough.
- For young children: recognising letters, numbers, colours and shapes, holding a pencil, and following simple instructions.
- For primary students: reading a short passage, writing a few sentences, and the main number skills of the previous grade.
- For older students: the key topics in English, Urdu and Mathematics from the year before.

## Practise the setting
Young children may never have sat at a table with an unfamiliar adult. Play "school" at home: ask them to listen, answer, and try a task without you helping.

## The day before
Gather the documents the school has asked for. Lay out clothes, have an early night, and keep the mood light.

## On the day
Give your child a proper breakfast and arrive early. Tell them to try every question and to ask the teacher if they do not understand. Whatever happens, praise the effort.

## If the result is not what you hoped
Ask the school what your child found difficult. A good school will explain and suggest how to help. Sometimes a child is ready a few months later, and that is fine.

At The Deenway School, your child takes the admission assessment on the day you submit the form on campus. The assessment outlines are on the Downloads page of this website.`,
  },
];
