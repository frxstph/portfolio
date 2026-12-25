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
         line='An Android app that tells me if I’ll make it to payday.',
         more='Type a price and see what’s left to spend each day. Pay off a debt and the coin throws a small party. It all works offline.',
         made='Flutter, Dart, SQLite, GitHub Actions',
         link=('See the code', 'https://github.com/frxstph/finance-tracker'), film=('film-finance', 'Watch the demo'),
         facts=[('Kind', 'Android app'), ('Version', '1.33'), ('Tests', '229')], levels=[.12, .88, 1]),
    dict(id='blue', name='Blue Rocket Coffee', short='Blue Rocket', kind='Sites',
         line='A booking site for a friend’s espresso cart.',
         more='Set a date and guest count, and it suggests a package. Requests go to a Google Sheet, so there’s no server to pay for.',
         made='Astro, JavaScript, Google Apps Script',
         link=('Open the site', 'https://blue-rocket-site.vercel.app'), film=('film-blue-rocket', 'Watch the demo'),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Made for', 'A friend’s cart')], levels=[.05, .88, .9]),
    dict(id='fate', name='Up To Fate', short='Up To Fate', kind='Games',
         line='An action RPG in the spirit of old PSP games.',
         more='My own game, still a prototype. Hunt, craft, change jobs, fight again.',
         made='Godot 4, C#, xUnit',
         link=None, film=('film-up-to-fate', 'Watch it played'),
         facts=[('Kind', 'Action RPG'), ('Status', 'Prototype'), ('Monsters', '34')], levels=[.05, .88, .95]),
    dict(id='code', name='Up To Code', short='Up To Code', kind='Games',
         line='A dungeon you clear by typing real Java.',
         more='My college capstone, with a team of four. I built the game. It’s a free download for Windows.',
         made='Godot, C#',
         link=('Get it on itch.io', 'https://frxstph.itch.io/up-to-code'), film=('film-up-to-code', 'Watch it played'),
         facts=[('Kind', 'Learning game'), ('Made for', 'My capstone'), ('Weapon', 'Real Java')], levels=[.3, .9, .62]),
    dict(id='let', name='Letter Adventure', short='Letter Adventure', kind='Games',
         line='A reading game I made for my daughter.',
         more='Sunny shows a picture and asks for its first letter. Get five right and the confetti comes out.',
         made='HTML, CSS, JavaScript, Web Speech API',
         link=None, film=None,
         facts=[('Kind', 'Reading game'), ('Games inside', '5'), ('Made for', 'My daughter')], levels=[.05, .88, 1]),
    dict(id='pha', name='Angel Drugstore', short='Angel Drugstore', kind='Sites',
         line='A pharmacy site with 623 items and three branches.',
         more='Search in English or Tagalog, see which branch is open right now, and message a real person to order.',
         made='HTML, CSS, JavaScript, Python',
         link=('Open the site', 'https://angel-farmaciasanjose.pages.dev'), film=('film-pharmacy', 'Watch the demo'),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Items', '623')], levels=[.05, .88, 1]),
    dict(id='link', name='LINK', short='LINK', kind='Apps',
         line='A pharmacy system where AI drafts and the owner approves.',
         more='27 screens, from the sales counter to payroll. AI drafts the orders and price changes. Nothing moves until the owner says yes.',
         made='React, TypeScript, Node.js, SQLite, MCP',
         link=None, film=('film-link', 'Watch the demo'),
         facts=[('Kind', 'Web app'), ('Status', 'In progress'), ('Screens', '27')], levels=[.2, .88, 1]),
    dict(id='promo', name='Promo design', short='Promo design', kind='Design',
         line='730+ ads, banners and popups for 10 online brands.',
         more='My design job right now. Every brand keeps one look, from a tiny icon to a full popup.',
         made='Canva, AI image tools',
         link=('See more designs', 'design/'), film=None,
         facts=[('Kind', 'Graphic design'), ('Files', '730+'), ('Brands', '10')], levels=[.05, .88, 1]),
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
