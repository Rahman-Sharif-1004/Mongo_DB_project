const express       = require('express');
const cors          = require('cors');
const connectDB     = require('./db');

const eventsRouter  = require('./routes/events');
const announcRouter = require('./routes/announcements');
const locRouter     = require('./routes/locations');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

connectDB();

app.use('/api/events',        eventsRouter);
app.use('/api/announcements', announcRouter);
app.use('/api/locations',     locRouter);

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

const ADMIN_PASSWORD = 'NEVIXA@2026...';

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: 'nevixa-admin-token' });
  } else {
    res.status(401).json({ success: false, message: 'Wrong password!' });
  }
});

app.get('/api/admin/events', async (req, res) => {
  const Event = require('./models/Event');
  const events = await Event.find();
  res.json(events);
});

app.post('/api/admin/events', async (req, res) => {
  const Event = require('./models/Event');
  const event = new Event(req.body);
  await event.save();
  res.json({ success: true, event });
});

app.put('/api/admin/events/:id', async (req, res) => {
  const Event = require('./models/Event');
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, event });
});

app.delete('/api/admin/events/:id', async (req, res) => {
  const Event = require('./models/Event');
  await Event.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.get('/api/admin/announcements', async (req, res) => {
  const Announcement = require('./models/Announcement');
  const list = await Announcement.find().sort({ date: -1 });
  res.json(list);
});

app.post('/api/admin/announcements', async (req, res) => {
  const Announcement = require('./models/Announcement');
  const ann = new Announcement(req.body);
  await ann.save();
  res.json({ success: true, ann });
});

app.delete('/api/admin/announcements/:id', async (req, res) => {
  const Announcement = require('./models/Announcement');
  await Announcement.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ─── CHATBOT ──────────────────────────────────────────────────────────────────

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  const msg = message.toLowerCase().trim();

  const Event        = require('./models/Event');
  const Announcement = require('./models/Announcement');
  const Location     = require('./models/Location');

  // GREETINGS
  if (msg.match(/^(hi|hello|hey|hii|helo|hai|good morning|good afternoon|good evening|gm|sup|yo|howdy)$/)) {
    return res.json({ reply: `Hey there! 👋 I'm NEVAI — your NEVIXA 2K26 assistant!\n\nI know everything about the symposium — events, rules, coordinators, venues and registration.\n\nWhat would you like to know? 😊` });
  }

  // HOW ARE YOU
  if (msg.includes('how are you') || msg.includes('how r u') || msg.includes('how do you do') || msg.includes('wassup') || msg.includes('what\'s up')) {
    return res.json({ reply: `I'm doing great, thanks for asking! 😄\n\nReady to help you with everything about NEVIXA 2K26!\n\nWhat do you want to know? 🎓` });
  }

  // WHO ARE YOU
  if (msg.includes('who are you') || msg.includes('what are you') || msg.includes('your name') || msg.includes('introduce') || msg.includes('about you') || msg.includes('who is nevai') || msg.includes('what is nevai')) {
    return res.json({ reply: `I'm NEVAI 🤖 — the official AI assistant for NEVIXA 2K26!\n\nJust like Grok is X's AI and Gemini is Google's AI — I'm MAMCET CSE's very own symposium assistant!\n\nI was built to help students get instant answers about NEVIXA 2K26 — events, rules, venues, coordinators and registration.\n\n🏫 Built by: MAMCET CSE Department\n📅 Symposium: 28 March 2026\n🌐 Website: https://nevixa-2k26.netlify.app/` });
  }

  // THANKS
  if (msg.match(/^(thanks|thank you|thank u|thx|ty|thankyou|tq|appreciate).*$/)) {
    return res.json({ reply: `You're welcome! 😊\n\nFeel free to ask me anything else about NEVIXA 2K26!\n\nAll the best for the symposium! 🎓🔥` });
  }

  // BYE
  if (msg.match(/^(bye|goodbye|see you|see ya|cya|ok bye|okay bye|tata).*$/)) {
    return res.json({ reply: `Goodbye! 👋\n\nSee you at NEVIXA 2K26 on 28 March 2026! 🎓\n\nDon't forget to register:\nhttps://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // HELP
  if (msg.includes('help') || msg.includes('what can you do') || msg.includes('options') || msg.includes('menu')) {
    return res.json({ reply: `Here's what I can help you with 😊\n\n📋 Events — "Show all events"\n📄 Rules — "Paper Presentation rules"\n👥 Coordinators — "Show coordinators"\n📍 Venues — "Where is CSE Lab 1?"\n📝 Register — "How to register?"\n⏰ Schedule — "When is symposium?"\n🎓 About — "What is NEVIXA?"\n\nJust ask me anything! 🚀` });
  }

  // COMPLIMENTS
  if (msg.includes('good bot') || msg.includes('nice') || msg.includes('cool') || msg.includes('awesome') || msg.includes('great') || msg.includes('excellent') || msg.includes('super')) {
    return res.json({ reply: `Thank you so much! 😊🙏\n\nI'm always here to help with NEVIXA 2K26!\n\nIs there anything else you want to know? 🎓` });
  }

  // JOKE
  if (msg.includes('joke') || msg.includes('funny') || msg.includes('laugh')) {
    return res.json({ reply: `Haha okay here's one! 😄\n\nWhy do programmers prefer dark mode?\n\n👉 Because light attracts bugs! 🐛\n\nSpeaking of bugs — come check out our Code Debug event at NEVIXA 2K26! 😂` });
  }

  // ALL EVENTS
  if (msg.includes('all event') || msg.includes('show event') || msg.includes('list event') || msg.includes('what event') || msg.includes('events')) {
    const events = await Event.find();
    const names = events.map(e => `• ${e.eventName} — ${e.venue}`).join('\n');
    return res.json({ reply: `🎯 NEVIXA 2K26 — 7 Events:\n\n${names}\n\n💻 Technical: 11:15 AM – 01:15 PM\n🎭 Non-Technical: 02:00 PM – 03:30 PM\n\nAsk me about any event for full details!` });
  }

  // PAPER PRESENTATION
  if (msg.includes('paper')) {
    return res.json({ reply: `📄 PAPER PRESENTATION\n\n📅 28 March 2026\n⏰ 11:15 AM – 01:15 PM\n📍 Newton Hall - MAMCET\n👤 Roshan B — 7358004087\n\n📋 RULES:\n• Team: 1–4 members\n• Time: 8 mins + 2 mins Q&A\n• Topics:\n  1. Generative AI in Education\n  2. AI-Driven Cybersecurity\n  3. Quantum Artificial Intelligence\n• Submit soft copy 1 day before\n• Bring 1 printed copy\n\n👥 Team: Niranjan M, Swetha K, Hema T, Kirthika V\n👩‍🏫 Staff: Mrs. Kavitha T — 9486306901\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // CODE DEBUG
  if (msg.includes('debug') || msg.includes('code debug')) {
    return res.json({ reply: `🐛 CODE DEBUG\n\n📅 28 March 2026\n⏰ 11:15 AM – 01:15 PM\n📍 CSE LAB 1 - MAMCET\n👤 Selvamani M — 7539905792\n\n📋 RULES:\n• Individual participation\n• Languages: C, Java, Python\n• Round 1: MCQ Debugging (15 mins)\n• Round 2: Elimination + Final (30 mins)\n• No internet or mobile phones\n• Judge's decision is final\n\n👥 Team: Poorvija Dhanusri D, Kavisri A, Ashok K, Keerthiga B\n👨‍🏫 Staff: Mr. Shanmugam R — 9976092558\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // UI UX
  if (msg.includes('ui') || msg.includes('ux') || msg.includes('figma') || msg.includes('design')) {
    return res.json({ reply: `🎨 UI-UX\n\n📅 28 March 2026\n⏰ 11:15 AM – 01:15 PM\n📍 CSE LAB 2 - MAMCET\n👤 Rahman Sharif M — 8838638700\n\n📋 RULES:\n• Individual participation\n• Tool: Figma only (provided PCs)\n• Theme announced 10 mins before\n• Round 1: 30 mins\n• Round 2: 10 mins\n• Round 3: 45 mins\n• Plagiarism = disqualification\n\n👥 Team: Sanjay R, Rizwana R, Janani T, Gopika K\n👩‍🏫 Staff: Ms. Vidarshana — 9976092558\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // CRITICAL THINK
  if (msg.includes('critical') || msg.includes('thinking') || msg.includes('logical')) {
    return res.json({ reply: `💡 CRITICAL THINK\n\n📅 28 March 2026\n⏰ 11:15 AM – 01:15 PM\n📍 Charles Correa Hall - MAMCET\n👤 Gowtham V — 9025539063\n\n📋 RULES:\n• Team: 3–4 members\n• Round 1: Problem Solving (5–7 mins)\n• Round 2: Prototype Creation\n• Electronic devices allowed\n• Report 10 mins before event\n• Judge's decision is final\n\n👥 Team: Jeevika V\n👩‍🏫 Staff: Mrs. Sindhuja R — 9486306901\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // CODE CONNECT
  if (msg.includes('connect') || msg.includes('code connect')) {
    return res.json({ reply: `🎭 CODE CONNECT\n\n📅 28 March 2026\n⏰ 02:00 PM – 03:30 PM\n📍 CSE LAB 1 - MAMCET\n👤 Mujibur Rahman M — 8220098271\n\n📋 RULES:\n• Team: 2–3 members\n• One answer per team only\n• No mobile phones\n• Follow time limits strictly\n• Maintain silence during game\n• Judge's decision is final\n\n👥 Team: Priyadharshini P, Ramya R, Agnisri M, Abirami C\n👨‍🏫 Staff: Mr. Shanmugam R — 9976092558\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // SHORT FILM
  if (msg.includes('film') || msg.includes('short film') || msg.includes('cinema') || msg.includes('video')) {
    return res.json({ reply: `🎬 SHORT FILM\n\n📅 28 March 2026\n⏰ 02:00 PM – 03:30 PM\n📍 Newton Hall - MAMCET\n👤 SanthaKumar V — 6384708642\n\n📋 RULES:\n• Team: 1–4 members\n• Duration: 3–5 mins max\n• Any theme with a message\n• Online: Upload to G Drive before event\n• Offline: Submit via pen drive\n• File size: under 1GB\n• No 18+ or offensive content\n\n👥 Team: Mohammed Musharaff S, Subiksha S, Korak B, Joyal I, Agnel Beula J\n👩‍🏫 Staff: Mrs. Sindhuja R — 9486306901\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // QUIZ
  if (msg.includes('quiz')) {
    return res.json({ reply: `❓ QUIZ\n\n📅 28 March 2026\n⏰ 02:00 PM – 03:30 PM\n📍 CSE LAB 2 - MAMCET\n👤 Atshay Varsenth M — 9080933681\n\n📋 RULES:\n• Individual participation\n• Scan QR code with mobile\n• Round 1: 20 mins (all)\n• Round 2: 30 mins (top 10 only)\n• Quizmaster's decision is final\n\n👥 Team: Kansiya K, Jenatneka G, Anusiya A, Sowmiya B\n👩‍🏫 Staff: Ms. Vidarshana — 9976092558\n\n🔗 Register: https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // COORDINATORS
  if (msg.includes('coordinator') || msg.includes('contact') || msg.includes('phone') || msg.includes('number')) {
    return res.json({ reply: `👥 NEVIXA 2K26 — Coordinators:\n\n📌 Paper Presentation:\n   Roshan B — 7358004087\n\n📌 Code Debug:\n   Selvamani M — 7539905792\n\n📌 UI-UX:\n   Rahman Sharif M — 8838638700\n\n📌 Critical Think:\n   Gowtham V — 9025539063\n\n📌 Code Connect:\n   Mujibur Rahman M — 8220098271\n\n📌 Short Film:\n   SanthaKumar V — 6384708642\n\n📌 Quiz:\n   Atshay Varsenth M — 9080933681\n\n👩‍🏫 Staff:\n• Mrs. Kavitha T — 9486306901\n• Mrs. Sindhuja R — 9486306901\n• Mr. Shanmugam R — 9976092558\n• Ms. Vidarshana — 9976092558` });
  }

  // VENUE / LOCATION
  if (msg.includes('where') || msg.includes('location') || msg.includes('venue') || msg.includes('hall') || msg.includes('lab')) {
    return res.json({ reply: `📍 NEVIXA 2K26 — Venues:\n\n🏛️ Newton Hall\n   Paper Presentation & Short Film\n\n🖥️ CSE LAB 1\n   Code Debug & Code Connect\n\n🖥️ CSE LAB 2\n   UI-UX & Quiz\n\n🏛️ Charles Correa Hall\n   Critical Think\n\n📌 MAMCET, Siruganur, Trichy – 621105\n🗺️ Maps: https://maps.app.goo.gl/PM8LweUCF6Um4ohu7` });
  }

  // REGISTRATION
  if (msg.includes('register') || msg.includes('registration') || msg.includes('fee') || msg.includes('how to') || msg.includes('link') || msg.includes('form')) {
    return res.json({ reply: `📝 NEVIXA 2K26 — Registration\n\n💰 Fee: Rs.200 per head\n📅 Date: 28 March 2026\n📍 Newton Hall, MAMCET\n\n🔗 Register here:\nhttps://forms.gle/nhLbPSa2kiPjEbQL7\n\n🌐 Official Website:\nhttps://nevixa-2k26.netlify.app/` });
  }

  // DATE / SCHEDULE
  if (msg.includes('date') || msg.includes('when') || msg.includes('time') || msg.includes('schedule') || msg.includes('timing') || msg.includes('day')) {
    return res.json({ reply: `📅 NEVIXA 2K26 — Schedule:\n\n🗓️ Date: 28 March 2026 (Saturday)\n\n⏰ Technical Events (11:15 AM – 01:15 PM):\n• Paper Presentation → Newton Hall\n• Code Debug → CSE LAB 1\n• UI-UX → CSE LAB 2\n• Critical Think → Charles Correa Hall\n\n⏰ Non-Technical (02:00 PM – 03:30 PM):\n• Code Connect → CSE LAB 1\n• Short Film → Newton Hall\n• Quiz → CSE LAB 2` });
  }

  // NEVIXA / ABOUT
  if (msg.includes('nevixa') || msg.includes('symposium') || msg.includes('about') || msg.includes('what is')) {
    return res.json({ reply: `🎓 NEVIXA 2K26\n"The Symposium Where Minds Ignite!"\n\n🏫 M.A.M. College of Engineering & Technology\n📚 Dept of Computer Science and Engineering\n📅 28 March 2026 (Saturday)\n📍 Newton Hall, MAMCET, Siruganur, Trichy\n💰 Rs.200 per head\n\n💻 Technical Events:\n• Paper Presentation\n• Code Debug\n• UI-UX\n• Critical Think\n\n🎭 Non-Technical Events:\n• Code Connect\n• Short Film\n• Quiz\n\n🌐 https://nevixa-2k26.netlify.app/\n📝 https://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // MAMCET
  if (msg.includes('mamcet') || msg.includes('college') || msg.includes('mam college')) {
    return res.json({ reply: `🏫 M.A.M. College of Engineering and Technology\n\n📍 Siruganur, Tiruchirappalli – 621105\n🎓 Department: Computer Science and Engineering\n\n🗺️ Location:\nhttps://maps.app.goo.gl/PM8LweUCF6Um4ohu7\n\n🌐 NEVIXA Website:\nhttps://nevixa-2k26.netlify.app/` });
  }

  // DEFAULT
  res.json({ reply: `Hmm, I didn't quite get that 🤔\n\nI'm NEVAI — I can help with:\n\n• "Show all events"\n• "Paper Presentation rules"\n• "How to register?"\n• "Show coordinators"\n• "Where is CSE Lab 1?"\n• "When is the symposium?"\n• "What is NEVIXA?"\n\nTry asking one of these! 😊` });
});

app.listen(3000, () => console.log('🚀 NEVAI Server running at http://localhost:3000'));