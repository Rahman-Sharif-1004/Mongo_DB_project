const mongoose = require('mongoose');
const Event        = require('./server/models/Event');
const Announcement = require('./server/models/Announcement');
const Location     = require('./server/models/Location');

mongoose.connect('mongodb://127.0.0.1:27017/smartcampus')
  .then(async () => {

    await Event.deleteMany();
    await Announcement.deleteMany();
    await Location.deleteMany();

    await Event.insertMany([
      {
        eventName:   'Paper Presentation',
        coordinator: 'Roshan B — 7358004087',
        date:        '28-03-2026',
        venue:       'Newton Hall - MAMCET',
        status:      'open'
      },
      {
        eventName:   'Code Debug',
        coordinator: 'Selvamani M — 7539905792',
        date:        '28-03-2026',
        venue:       'CSE LAB 1 - MAMCET',
        status:      'open'
      },
      {
        eventName:   'UI-UX',
        coordinator: 'Rahman Sharif M — 8838638700',
        date:        '28-03-2026',
        venue:       'CSE LAB 2 - MAMCET',
        status:      'open'
      },
      {
        eventName:   'Critical Think',
        coordinator: 'Gowtham V — 9025539063',
        date:        '28-03-2026',
        venue:       'Charles Correa Hall - MAMCET',
        status:      'open'
      },
      {
        eventName:   'Code Connect',
        coordinator: 'Mujibur Rahman M — 8220098271',
        date:        '28-03-2026',
        venue:       'CSE LAB 1 - MAMCET',
        status:      'open'
      },
      {
        eventName:   'Short Film',
        coordinator: 'SanthaKumar V — 6384708642',
        date:        '28-03-2026',
        venue:       'Newton Hall - MAMCET',
        status:      'open'
      },
      {
        eventName:   'Quiz',
        coordinator: 'Atshay Varsenth M — 9080933681',
        date:        '28-03-2026',
        venue:       'CSE LAB 2 - MAMCET',
        status:      'open'
      },
    ]);

    await Announcement.insertMany([
      {
        title:   'NEVIXA 2K26 — Registration Open!',
        message: 'Register now for NEVIXA 2K26 Symposium. Fee: Rs.200 per head. Date: 28 March 2026. Register at: https://forms.gle/nhLbPSa2kiPjEbQL7'
      },
      {
        title:   'Paper Presentation Rules',
        message: 'Team size 1-4. Time: 8 mins + 2 mins QA. Topics: 1.Generative AI in Education 2.AI-Driven Cybersecurity 3.Quantum AI. Submit soft copy 1 day before.'
      },
      {
        title:   'Code Debug Rules',
        message: 'Individual participation. Languages: C, Java, Python. Round 1: MCQ (15 mins). Round 2: Final (30 mins). No internet or mobile phones allowed.'
      },
      {
        title:   'UI-UX Rules',
        message: 'Individual. Tool: Figma only on provided PCs. Theme announced 10 mins before. Round 1: 30 mins, Round 2: 10 mins, Round 3: 45 mins.'
      },
      {
        title:   'Critical Think Rules',
        message: 'Team size 3-4. Round 1: Problem Solving (5-7 mins). Round 2: Prototype Creation. Report 10 mins before event starts.'
      },
      {
        title:   'Code Connect Rules',
        message: 'Team size 2-3. No mobile phones allowed. One answer per team only. Follow time limits strictly.'
      },
      {
        title:   'Short Film Rules',
        message: 'Team size 1-4. Duration: 3-5 mins. Any theme with a message. File size under 1GB. Online: upload to G Drive before event day.'
      },
      {
        title:   'Quiz Rules',
        message: 'Individual. Use mobile to scan QR code. Round 1: 20 mins. Round 2: 30 mins. Only top 10 from Round 1 go to Round 2.'
      },
    ]);

    await Location.insertMany([
      {
        place: 'Newton Hall',
        block: 'Main Block - MAMCET',
        floor: 0
      },
      {
        place: 'CSE LAB 1',
        block: 'CSE Block - MAMCET',
        floor: 1
      },
      {
        place: 'CSE LAB 2',
        block: 'CSE Block - MAMCET',
        floor: 1
      },
      {
        place: 'Charles Correa Hall',
        block: 'Main Block - MAMCET',
        floor: 1
      },
      {
        place: 'Registration Desk',
        block: 'Newton Hall Entrance - MAMCET',
        floor: 0
      },
    ]);

    console.log('✅ NEVIXA 2K26 data inserted successfully!');
    process.exit();
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });