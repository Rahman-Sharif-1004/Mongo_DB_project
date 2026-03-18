// server/index.js
const express       = require('express');
const cors          = require('cors');
const connectDB     = require('./db');

const eventsRouter  = require('./routes/events');
const announcRouter = require('./routes/announcements');
const locRouter     = require('./routes/locations');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));   // Serve frontend files

// Connect MongoDB
connectDB();

// API Routes
app.use('/api/events',        eventsRouter);
app.use('/api/announcements', announcRouter);
app.use('/api/locations',     locRouter);

// Chatbot endpoint — keyword matching + DB lookup
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  const msg = message.toLowerCase();

  const Event        = require('./models/Event');
  const Announcement = require('./models/Announcement');
  const Location     = require('./models/Location');

  // ALL EVENTS
  if (msg.includes('all event') || msg.includes('list event') || msg.includes('what event')) {
    const events = await Event.find();
    const names = events.map(e => `• ${e.eventName} — ${e.venue}`).join('\n');
    return res.json({ reply: `NEVIXA 2K26 Events (28 March 2026):\n${names}` });
  }

  // SPECIFIC EVENT DETAILS
  const eventKeywords = {
    'paper': 'Paper Presentation',
    'debug': 'Code Debug',
    'code debug': 'Code Debug',
    'ui': 'UI-UX',
    'uiux': 'UI-UX',
    'ui-ux': 'UI-UX',
    'figma': 'UI-UX',
    'critical': 'Critical Think',
    'thinking': 'Critical Think',
    'connect': 'Code Connect',
    'code connect': 'Code Connect',
    'film': 'Short Film',
    'short film': 'Short Film',
    'cinema': 'Short Film',
    'quiz': 'Quiz',
  };

  for (let keyword in eventKeywords) {
    if (msg.includes(keyword)) {
      const event = await Event.findOne({ eventName: eventKeywords[keyword] });
      if (event) {
        return res.json({
          reply: `${event.eventName}\n📅 Date: ${event.date}\n📍 Venue: ${event.venue}\n👤 Coordinator: ${event.coordinator}\n🟢 Status: ${event.status}\n\nRegister: https://forms.gle/nhLbPSa2kiPjEbQL7`
        });
      }
    }
  }

  // COORDINATOR QUERIES
  if (msg.includes('coordinator') || msg.includes('contact') || msg.includes('phone')) {
    const events = await Event.find();
    const info = events.map(e => `• ${e.eventName}: ${e.coordinator}`).join('\n');
    return res.json({ reply: `Event Coordinators:\n${info}` });
  }

  // LOCATION QUERIES
  if (msg.includes('where') || msg.includes('location') || msg.includes('venue') || msg.includes('hall') || msg.includes('lab')) {
    const locations = await Location.find();
    const info = locations.map(l => `• ${l.place} — ${l.block}, Floor ${l.floor}`).join('\n');
    return res.json({ reply: `Venues at MAMCET:\n${info}` });
  }

  // REGISTRATION
  if (msg.includes('register') || msg.includes('registration') || msg.includes('fee') || msg.includes('how to')) {
    return res.json({ reply: `NEVIXA 2K26 Registration\n💰 Fee: Rs.200 per head\n📅 Date: 28 March 2026\n📍 Venue: Newton Hall, MAMCET\n\n🔗 Register here:\nhttps://forms.gle/nhLbPSa2kiPjEbQL7` });
  }

  // ANNOUNCEMENTS / RULES
  if (msg.includes('announcement') || msg.includes('notice') || msg.includes('rule') || msg.includes('latest')) {
    const list = await Announcement.find().limit(4);
    const items = list.map(a => `• ${a.title}`).join('\n');
    return res.json({ reply: `Latest Announcements:\n${items}\n\nAsk me about a specific event for detailed rules!` });
  }

  // DATE / TIME
  if (msg.includes('date') || msg.includes('when') || msg.includes('time')) {
    return res.json({ reply: `NEVIXA 2K26 is on 28 March 2026\n⏰ Technical Events: 11:15 AM – 01:15 PM\n⏰ Non-Technical Events: 02:00 PM – 03:30 PM\n📍 Newton Hall, MAMCET, Siruganur, Trichy` });
  }

  // NEVIXA INFO
  if (msg.includes('nevixa') || msg.includes('symposium') || msg.includes('about')) {
    return res.json({ reply: `NEVIXA 2K26 — The Symposium Where Minds Ignite!\n🏫 M.A.M. College of Engineering and Technology\n🎓 Dept of Computer Science and Engineering\n📅 28 March 2026\n📍 Newton Hall, MAMCET\n💰 Rs.200 per head\n\n7 Events: Paper Presentation, Code Debug, UI-UX, Critical Think, Code Connect, Short Film, Quiz` });
  }

  // DEFAULT
  res.json({ reply: `I can help you with:\n• Event details & rules\n• Coordinator contacts\n• Venue locations\n• Registration info\n• Date & timings\n\nTry asking: "Paper Presentation rules" or "Where is CSE Lab 1?" or "How to register?"` });
});

app.listen(3000, () => console.log('🚀 Server running at http://localhost:3000'));