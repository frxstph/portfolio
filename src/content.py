# Every word, link and project on the home page. Change things here, then run: python3 src/build.py
NAME = 'Patrick Sandoval'
MAIL = 'patrickangelosandoval@gmail.com'
LINKEDIN = 'https://linkedin.com/in/patrick-sandoval-8133aa132'
TITLE = 'Patrick Sandoval, designer who builds with AI'
ABOUT = 'Websites, apps, games and promo design by Patrick Sandoval from Malolos, Bulacan. Press start and pick a project.'
HELLO = ['Hi, I’m ', 'Patrick']   # the big letters, one line each. A full stop is added at the end. It is the way in
UNDER = 'I study IT, and I freelance while I do. I design things and build software.'   # the line under them

# id     : files in media/ start with it. <id>-w is the phone clip, <id>-l the laptop clip, tile-<id> the small icon
# kind   : which filter key shows it. A key appears for every kind that has a project
# line   : what you read first. more: what you read after opening it
# stack  : what it's built with, and what each part does. Shows when someone picks "See the tech stack". Up to five rows, about 26 letters on the right
# link   : (label, address) or None. film: a longer demo in media/, with the label of its button, or None
# tall   : the same demo cut for a phone held upright, and its lines: (second it starts, what the box says)
# levels : black point, white point and gamma for the black and white version of its picture
PROJECTS = [
    dict(id='fin', name='Finance Tracker', short='Finance Tracker', kind='Apps',
         line='Accounting for your own money, without the accounting words.',
         more='Type a spend or snap the receipt. It tracks your cash, banks, bills and loans, and says what’s safe to spend. Works offline.',
         stack=[('Flutter', 'every screen'), ('Dart', 'the code behind them'), ('SQLite', 'keeps it all on the phone'), ('GitHub Actions', 'builds each new version')],
         link=('See the code', 'https://github.com/frxstph/finance-tracker'), film=('film-finance', 'Watch the demo'),
         tall=('tall-fin', [(0, 'Type what you have in cash and banks.'),
                             (4.6, 'It says what’s safe to spend each day.'),
                             (8, 'Bills and salary take two taps each.'),
                             (13.2, 'Pay off a loan and it celebrates.'),
                             (18, 'See what each day adds up to.'),
                             (21.2, 'Works offline, behind your own PIN.')]),
         facts=[('Kind', 'Android app'), ('Version', '1.33'), ('Tests', '229')], levels=[.12, .88, 1]),
    dict(id='blue', name='Blue Rocket Coffee', short='Blue Rocket', kind='Sites',
         line='A booking website for a coffee cart that serves weddings and events.',
         more='Pick a date, type how many guests, and it suggests a package with the price. The request lands in the owner’s Google Sheet.',
         stack=[('Astro', 'the page itself'), ('JavaScript', 'the scroll and the form'), ('Google Apps Script', 'fills in the Sheet')],
         link=('Open the site', 'https://blue-rocket-site.vercel.app'), film=('film-blue-rocket', 'Watch the demo'),
         tall=('tall-blue', [(0, 'A booking page for a coffee cart.'),
                             (3.4, 'Every package shows its price.'),
                             (7.6, 'Pick a date.'),
                             (10.1, 'Type how many guests. It suggests a package.'),
                             (14.3, 'Add the place, a name and a number.'),
                             (17.9, 'Sent. The request lands in a Google Sheet.')]),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Made for', 'A friend’s cart')], levels=[.05, .88, .9]),
    dict(id='fate', name='Up To Fate', short='Up To Fate', kind='Games',
         line='An action RPG I’m making. Hunt monsters, craft gear, switch jobs.',
         more='The kind of RPG we played on handhelds after school, made for PC. 9 jobs, 262 items and 34 monsters so far.',
         stack=[('Godot 4', 'the game engine'), ('C#', 'every rule of the game'), ('xUnit', 'tests those rules')],
         link=None, film=('film-up-to-fate', 'Watch it played'),
         tall=('tall-fate', [(0, 'Leave town and cross the bridge.'),
                             (3.6, 'Greenwood Meadow, full of slimes.'),
                             (7.5, 'Hunt them for parts.'),
                             (12.9, 'Their parts make new gear at the smith.')]),
         facts=[('Kind', 'Action RPG'), ('Status', 'Prototype'), ('Tests', '289')], levels=[.05, .88, .95]),
    dict(id='code', name='Up To Code', short='Up To Code', kind='Games',
         line='Write code, press play, and watch your hero fight exactly how you wrote it.',
         more='It teaches beginners a first semester of Java. My college capstone. Free for Windows.',
         stack=[('Godot', 'the game engine'), ('C#', 'the game itself')],
         link=('Get it on itch.io', 'https://frxstph.itch.io/up-to-code'), film=('film-up-to-code', 'Watch it played'),
         tall=('tall-code', [(0, 'You write the Java down here.'),
                             (5, 'Your hero fights exactly that way.'),
                             (10.5, 'Keep the chain going for more gold.')]),
         facts=[('Kind', 'Learning game'), ('Lessons', '6 units'), ('Weapon', 'Real Java')], levels=[.3, .9, .62]),
    dict(id='let', name='Letter Adventure', short='Letter Adventure', kind='Games',
         line='Five small games that teach kids their letters, with a voice to guide them.',
         more='I made it so my daughter could learn by playing. A wrong tap shows the right answer, so every round ends in a win.',
         stack=[('HTML, CSS', 'how it looks'), ('JavaScript', 'the five games'), ('Web Speech API', 'the voice')],
         link=None, film=None,
         facts=[('Kind', 'Reading game'), ('Plays on', 'Phone, tablet'), ('Guide', 'Sunny')], levels=[.05, .88, 1]),
    dict(id='pha', name='Angel Drugstore', short='Angel Drugstore', kind='Sites',
         line='Find your medicine, see which branch is open, then order on Messenger.',
         more='It answers what every drugstore gets asked: do you have it, and are you open? Works in English or Tagalog, for all three branches.',
         stack=[('HTML, CSS', 'the pages'), ('JavaScript', 'search and the chat helper'), ('Python', 'builds pages from the list')],
         link=('Open the site', 'https://angel-farmaciasanjose.pages.dev'), film=('film-pharmacy', 'Watch the demo'),
         tall=('tall-pha', [(0, 'See which branch is open right now.'),
                             (3.6, 'Find your medicine. Even “vit c” works.'),
                             (8.6, 'Ask it anything, in Tagalog too.'),
                             (10.8, 'It answers, then you message the staff.')]),
         facts=[('Kind', 'Website'), ('Status', 'Live'), ('Items', '623')], levels=[.05, .88, 1]),
    dict(id='link', name='LINK', short='LINK', kind='Apps',
         line='One system to run a pharmacy: selling, stock, orders, staff and payroll.',
         more='It tells you what’s running out, what’s expiring and what to order next. The owner sees every branch in one place.',
         stack=[('React', 'the 27 screens'), ('TypeScript', 'the code, front and back'), ('Node.js', 'the server'), ('SQLite', 'the records'), ('MCP', 'lets Claude connect')],
         link=None, film=('film-link', 'Watch the demo'),
         tall=('tall-link', [(0, 'Every branch in one place.'),
                             (3.6, 'Selling: search or scan, tap, done.'),
                             (9, 'Senior discount and VAT, done for you.'),
                             (11.9, 'It warns you what’s expiring.'),
                             (15.4, 'It tells you what to order next.'),
                             (22.8, 'Payroll is in there too.')]),
         facts=[('Kind', 'Web app'), ('Status', 'In progress'), ('Screens', '27')], levels=[.2, .88, 1]),
    dict(id='promo', name='Promo design', short='Promo design', kind='Design',
         line='Need promos every week? I make the full set, in every size, still or moving.',
         more='My design job right now: 730+ files for 10 online brands, 220 of them animated. Every brand keeps its own look.',
         stack=[('Canva', 'layouts, still and moving'), ('AI image tools', 'characters and scenes')],
         link=('See more designs', 'design/'), film=None,
         facts=[('Kind', 'Graphic design'), ('Formats', '9 a brand'), ('Text in', 'Portuguese')], levels=[.05, .88, 1]),
]
KINDS = ['Sites', 'Apps', 'Games', 'Design']   # the filter keys, in this order

# Patrick's own slot. It comes first. art: his photo, cut out, and the room behind it (two frames, one above the other)
ME = dict(id='me', t='Hi, I’m Patrick', k='Player one', label='About Patrick',
          one='Pick a project, or open this slot to know more about me.',
          more='I freelance as a designer, and I build software while I finish my IT degree. Got an idea? Let’s collab and put it to work.',
          facts=[('From', 'Malolos, PH'), ('Graduating', '2027'), ('Open to', 'Remote work')],
          stack=[('Canva, Figma', 'design'), ('Astro, JavaScript', 'websites'), ('Flutter, React', 'apps'), ('Godot, C#', 'games'), ('n8n', 'automations')],
          art=('me.webp', 'me-room.png'))

# the last slot. talk: every screen has a title (t), a line (say) and choices (go). A choice leads to another screen here, to an address, or to
#   mail         an email that's already written, from the words in need
#   see:<kind>   the shelf, with only that kind of project on it
# pic: whose picture plays meanwhile. need: how the email goes on after "I'd like"
TALK = dict(
    top=dict(t='What do you need?', say='Pick one and I’ll show you what I’ve made like it.',
             go=[('A website', 'site'), ('An app or a system', 'app'), ('Promo designs', 'promo'), ('Someone for our team', 'team')]),
    site=dict(t='A website', say='Two of mine are live: a booking page for a coffee cart, and a drugstore you can search.', pic='blue', need='a website',
              go=[('Write to me about it', 'mail'), ('See both', 'see:Sites')]),
    app=dict(t='An app or a system', say='LINK is one system for a whole pharmacy. Finance Tracker is an app for your own money.', pic='link', need='an app or a system',
             go=[('Write to me about it', 'mail'), ('See both', 'see:Apps')]),
    promo=dict(t='Promo designs', say='730+ files for 10 online brands so far, 220 of them animated. Every brand keeps its own look.', pic='promo', need='promo designs',
               go=[('Write to me about it', 'mail'), ('See them', 'see:Design')]),
    team=dict(t='Someone for our team', say='Entry level, but not starting from zero. I freelance and build real software while I finish my degree.', pic='me', need='to talk about a job',
              facts=[('Work', 'Remote'), ('Hours', 'Part or full-time'), ('Degree', '2027')],
              go=[('Write to me about it', 'mail'), ('See my resume', 'resume/'), ('LinkedIn', LINKEDIN)]))

# the slots after the projects
EXTRA = [
    dict(id='lock', t='n8n automations', k='Locked', label='n8n automations, locked',
         one='Bookings, follow-ups and reminders. Not filmed yet, so this slot stays locked.'),
    dict(id='new', t='Work with me', k='Player two', label='Work with me',
         one='Got an idea? Let’s collab and put it to work.', talk=TALK, art=('seats.png',)),
]

# the resume page, resume/. The same words as the PDF that goes with applications, without the phone number
RESUME = dict(
    line='Web designer and builder. I make websites, apps and automations with Claude Code.',
    place='Malolos, Bulacan, Philippines',
    parts=[
        ('Projects', [
            ('Blue Rocket Coffee', 'https://blue-rocket-site.vercel.app', 'A booking website for a friend’s coffee cart that serves weddings and events. Pick a date, type how many guests, and it suggests a package with the price. The request lands in a Google Sheet. The browser toolbar on my Samsung kept hiding the main button, so I reworked how the page fits a phone.'),
            ('Angel Drugstore & Farmacia San Jose', 'https://angel-farmaciasanjose.pages.dev', 'Customers of this family pharmacy message its three branches to ask what’s in stock. I turned the stock list into 623 items they can search in English or Tagalog, so “ubo” finds cough medicine.'),
            ('LINK', 'in progress', 'One system to run a pharmacy: selling, stock, orders, staff and payroll. It tells you what’s running out, what’s expiring and what to order next. The owner sees every branch in one place. Built with React, TypeScript, Node.js, SQLite, MCP and 280 tests.'),
            ('Finance Tracker', 'https://github.com/frxstph/finance-tracker', 'An Android app I built for myself and still update: accounting for your own money, without the accounting words. Type a spend or snap the receipt. It tracks your cash, banks, bills and loans, and says what’s safe to spend.'),
            ('Also', '', 'practice automations in n8n and GoHighLevel, and a capstone game that teaches Java.')]),
        ('Experience', [
            ('Graphic Designer', 'remote contract, 2025 to present', 'I make promo graphics for 10 online brands: ads, pop-ups, banners and phone guides, with the text in Brazilian Portuguese. One promo means nine formats, then I redo it for each brand so it still looks like theirs. That’s 730+ files so far, 220 of them animated.')]),
        ('Skills', [
            ('', '', 'Claude Code, MCP, HTML, CSS, JavaScript, TypeScript, React, Node.js, Flutter, SQLite, GitHub, Vercel, n8n, Zapier, GoHighLevel, REST APIs, Figma, Canva. English and Tagalog.')]),
        ('Education', [
            ('BS Information Technology', 'STI College Malolos, expected 2027', 'I also studied accountancy for three years.')])])
