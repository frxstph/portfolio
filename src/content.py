# Every word, link and project on the home page. Change things here, then run: python3 src/build.py
NAME = 'Patrick Sandoval'
MAIL = 'patrickangelosandoval@gmail.com'
LINKEDIN = 'https://linkedin.com/in/patrick-sandoval-8133aa132'
TITLE = 'Patrick Sandoval, designer who builds with AI'
ABOUT = 'Websites, apps, games and promo design by Patrick Sandoval from Malolos, Bulacan. Press start and pick a project.'
HEADLINE = ['Designer ', 'who ', 'builds ', 'with AI']   # a full stop is added at the end. It is the way in

# id     : files in media/ start with it. <id>-w is the phone clip, <id>-l the laptop clip, tile-<id> the small icon
# kind   : which filter key shows it. A key appears for every kind that has a project
# line   : what you read first. more: what you read after opening it
# made   : what it's built with. About 40 letters fit on one line of a phone
# link   : (label, address) or None. film: a longer demo in media/, with the label of its button, or None
# levels : black point, white point and gamma for the black and white version of its picture
PROJECTS = [
    dict(id='fin', name='Finance Tracker', short='Finance Tracker', kind='Apps',
         line='Accounting for your own money, without the accounting words.',
         more='Type a spend or snap the receipt. It tracks your cash, banks, bills and loans, and says what’s safe to spend. Works offline.',
         made='Flutter, Dart, SQLite, GitHub Actions',
         link=('See the code', 'https://github.com/frxstph/finance-tracker'), film=('film-finance', 'Watch the demo'),
         facts=[('Kind', 'Android app'), ('Version', '1.33'), ('Tests', '229')], levels=[.12, .88, 1]),
    dict(id='blue', name='Blue Rocket Coffee', short='Blue Rocket', kind='Sites',
         line='A booking website for a coffee cart that serves weddings and events.',
         more='Pick a date, type how many guests, and it suggests a package with the price. The request lands in the owner’s Google Sheet.',
         made='Astro, JavaScript, Google Apps Script',
         link=('Open the site', 'https://blue-rocket-site.vercel.app'), film=('film-blue-rocket', 'Watch the demo'),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Made for', 'A friend’s cart')], levels=[.05, .88, .9]),
    dict(id='fate', name='Up To Fate', short='Up To Fate', kind='Games',
         line='An action RPG I’m making. Hunt monsters, craft gear, switch jobs.',
         more='The kind of RPG we played on handhelds after school, made for PC. 9 jobs, 262 items and 34 monsters so far.',
         made='Godot 4, C#, xUnit',
         link=None, film=('film-up-to-fate', 'Watch it played'),
         facts=[('Kind', 'Action RPG'), ('Status', 'Prototype'), ('Tests', '289')], levels=[.05, .88, .95]),
    dict(id='code', name='Up To Code', short='Up To Code', kind='Games',
         line='Write code, press play, and watch your hero fight exactly how you wrote it.',
         more='It teaches beginners a first semester of Java. My college capstone. Free for Windows.',
         made='Godot, C#',
         link=('Get it on itch.io', 'https://frxstph.itch.io/up-to-code'), film=('film-up-to-code', 'Watch it played'),
         facts=[('Kind', 'Learning game'), ('Lessons', '6 units'), ('Weapon', 'Real Java')], levels=[.3, .9, .62]),
    dict(id='let', name='Letter Adventure', short='Letter Adventure', kind='Games',
         line='Five small games that teach kids their letters, with a voice to guide them.',
         more='I made it so my daughter could learn by playing. A wrong tap shows the right answer, so every round ends in a win.',
         made='HTML, CSS, JavaScript, Web Speech API',
         link=None, film=None,
         facts=[('Kind', 'Reading game'), ('Plays on', 'Phone, tablet'), ('Guide', 'Sunny')], levels=[.05, .88, 1]),
    dict(id='pha', name='Angel Drugstore', short='Angel Drugstore', kind='Sites',
         line='Find your medicine, see which branch is open, then order on Messenger.',
         more='It answers what every drugstore gets asked: do you have it, and are you open? Works in English or Tagalog, for all three branches.',
         made='HTML, CSS, JavaScript, Python',
         link=('Open the site', 'https://angel-farmaciasanjose.pages.dev'), film=('film-pharmacy', 'Watch the demo'),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Items', '623')], levels=[.05, .88, 1]),
    dict(id='link', name='LINK', short='LINK', kind='Apps',
         line='One system to run a pharmacy: selling, stock, orders, staff and payroll.',
         more='It tells you what’s running out, what’s expiring and what to order next. The owner sees every branch in one place.',
         made='React, TypeScript, Node.js, SQLite, MCP',
         link=None, film=('film-link', 'Watch the demo'),
         facts=[('Kind', 'Web app'), ('Status', 'In progress'), ('Screens', '27')], levels=[.2, .88, 1]),
    dict(id='promo', name='Promo design', short='Promo design', kind='Design',
         line='Need promos every week? I make the full set, in every size, still or moving.',
         more='My design job right now: 730+ files for 10 online brands, 220 of them animated. Every brand keeps its own look.',
         made='Canva, AI image tools',
         link=('See more designs', 'design/'), film=None,
         facts=[('Kind', 'Graphic design'), ('Formats', '9 a brand'), ('Text in', 'Portuguese')], levels=[.05, .88, 1]),
]
KINDS = ['Sites', 'Apps', 'Games', 'Design']   # the filter keys, in this order

# the slots after the projects. Their pictures are in src/pixels/
EXTRA = [
    dict(id='me', t='Player one', k='That’s me', label='About Patrick',
         one='Patrick Sandoval, from Malolos, Bulacan. I design it, build it and test it.',
         more='Promo designer by day, finishing my IT degree at STI College Malolos. Before this: seven years of music and three of accountancy.',
         facts=[('Class', 'Designer'), ('Graduating', '2027'), ('Open to', 'Remote work')]),
    dict(id='lock', t='n8n automations', k='Locked', label='n8n automations, locked',
         one='Bookings, follow-ups and reminders. Not filmed yet, so this slot stays locked.'),
    dict(id='new', t='New game', k='Your project', label='New game: start a project with me',
         one='Got something slow, boring or missing? We could build it together.'),
]
