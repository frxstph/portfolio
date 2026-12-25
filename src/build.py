#!/usr/bin/env python3
"""Puts the home page and the resume together: python3 src/build.py  ->  index.html and resume/index.html

content.py  every word, link and project
site.css    how it looks. Rules that start with .app .wide are the laptop layout
site.js     how it behaves: loading, the opening, the menu, the filter keys, sound
resume.css  how the resume page looks, on a screen and on paper
pixels/     small black and white pictures that go inside the page
../media/   clips and pictures the page loads
"""
import base64, html, json, os, re, sys
SRC = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(SRC); sys.path.insert(0, SRC); sys.dont_write_bytecode = True
from content import *

URL = 'https://frxstph.github.io/portfolio/'
# the address never shows a file name
TIDY = '''<script>if (location.protocol !== 'file:' && location.pathname.endsWith('/index.html')) history.replaceState(null, '', location.href.replace('/index.html', '/'))</script>\n'''
WIDE = '(min-width:860px) and (min-height:480px) and (min-aspect-ratio:28/25)'
GROUPS = [k for k in KINDS if any(p['kind'] == k for p in PROJECTS)]


def media(name):
    if not os.path.exists(os.path.join(ROOT, 'media', name)): sys.exit(f'missing media/{name}')
    return 'media/' + name

def kb(name): return max(1, round(os.path.getsize(os.path.join(ROOT, media(name))) / 1024))
def pixels(name): return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(SRC, 'pixels', name + '.png'), 'rb').read()).decode()
def read(name): return open(os.path.join(SRC, name), encoding='utf-8').read()

# one clip, two cuts: the page picks the phone or the laptop one
def clip(phone, laptop, cls='', extra='', pre='none'):
    return (f'<video class="{cls}" data-p="{media(phone + ".mp4")}" data-pp="{media(phone + ".webp")}" data-l="{media(laptop + ".mp4")}" '
            f'data-lp="{media(laptop + ".webp")}" muted loop playsinline preload="{pre}" aria-hidden="true"{extra}></video>')

def arrow(d): return f'<svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true"><path d="{d}" fill="currentColor"></path></svg>'


def menu():
    tile = lambda i, label, pic, colour='': f'<button class="tile" data-i="{i}" aria-label="{label}"><img class="px" src="{pixels(pic)}" alt="" draggable="false">{colour}</button>'
    tiles = ''.join(tile(i, p.get('name') or p['label'], 'tile-' + p['id'], f'<img class="c" src="{media("tile-" + p["id"] + ".webp")}" alt="" draggable="false">') for i, p in enumerate([ME] + PROJECTS))
    tiles += ''.join(tile(1 + len(PROJECTS) + i, e['label'], 'tile-' + e['id']) for i, e in enumerate(EXTRA))
    clips = ''.join(clip(p['id'] + '-w', p['id'] + '-l', '', f' data-i="{i}"') for i, p in enumerate(PROJECTS, 1))
    filters = ''.join(f'<button class="fk" aria-pressed="false"><span>{k}</span></button>' for k in GROUPS)
    return f'''<div class="menu">
<div class="top"><span class="hd">Choose a project</span><button class="snd" aria-pressed="true">Sound on</button></div>
<div class="view"><img class="b px" src="{pixels('view-lock')}" alt="" draggable="false"><canvas class="cv px"></canvas><canvas class="hero px"></canvas>{clips}<video class="film" muted playsinline preload="none" aria-label="Demo"></video></div>
<div class="side"><div class="box"><h2><span class="nm"></span><small class="kd"></small></h2><p><span class="typed" aria-hidden="true"></span><span class="full"></span></p></div><div class="facts"><dl></dl><div class="opts"></div></div></div>
<div class="sub" aria-hidden="true"><p><span class="typed"></span><span class="full"></span></p><div class="pips"></div></div>
<div class="flt" role="group" aria-label="Show only">{filters}</div>
<div class="grid"><div class="slots" aria-hidden="true">{'<i></i>' * 12}</div>{tiles}</div>
<div class="keys" aria-hidden="true"><span class="k"><kbd data-k="left">{arrow('M7 1 1 6l6 5z')}</kbd><kbd data-k="right">{arrow('M4 1l6 5-6 5z')}</kbd><em class="mv">Move</em></span><span class="k up"><kbd data-k="up">{arrow('M1 9l4.500-6L10 9z')}</kbd><em class="ft">Filter</em></span><span class="k"><kbd data-k="a" class="w">Enter</kbd><em>Open</em></span><span class="k"><kbd data-k="b" class="w">Esc</kbd>Back</span><span class="k"><kbd data-k="m">M</kbd><em class="ms">Sound on</em></span></div>
<div class="pad"><div class="dpad" aria-hidden="true"><span class="arm h"></span><span class="arm v"></span><i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i></div><div class="ab"><button class="B" aria-label="B, go back">B<small>Back</small></button><button class="A" aria-label="A, choose">A<small></small></button></div></div>
</div>'''

def opening():
    line = lambda x: f'<span class="l"><b>{x}</b></span>'; a, b = HELLO
    return f'''<section class="cover">{clip('cut', 'cut-l', 'fill cut', '', 'auto')}
<div class="knock"><h1 class="say">{line(a)}{line(b + '<i class="stop"></i>')}</h1></div>
<div class="boot" aria-hidden="true"><canvas class="px" width="136" height="136"></canvas><i></i></div>
<span class="nm0">{NAME}</span><button class="snd0" aria-pressed="true">Sound on</button>
<p class="who">{UNDER.replace(' I ', ' I&nbsp;')}</p>
<button class="press"><span class="t0">Loading</span><span class="t1">Press start</span><span class="t2">Press Enter</span></button>
</section>
<div class="world" aria-hidden="true"><div><picture><source media="{WIDE}" srcset="{media('me-world-l.webp')}"><img class="art px" src="{media('me-world.webp')}" alt="" draggable="false"></picture></div></div>
<p class="sr" aria-live="polite"></p><i class="ruler" aria-hidden="true">Ruler</i>'''


def made(p): return ['Made with' if p['kind'] == 'Design' else 'Built with', ', '.join(k for k, _ in p['stack'])]

def slots():
    film = lambda p: dict(film=media(p['film'][0] + '.mp4'), post=media(p['film'][0] + '.webp'), len=p['film'][1], **tall(p)) if p['film'] else dict(film=None, post=None, len='')
    tall = lambda p: dict(tall=media(p['tall'][0] + '.mp4'), tpost=media(p['tall'][0] + '.webp'), tale=p['tall'][1]) if p.get('tall') else {}
    # his slot has two pictures, the last slot one, and its black and white twin is small enough to go inside the page
    art = lambda e: dict(art=[media(n) for n in e['art']] + ([pixels(e['art'][0][:-4])] if len(e['art']) == 1 else [])) if e.get('art') else dict(w=pixels('view-' + e['id']))
    extra = lambda e: dict(dict(more='', facts=None, stack=None), **{k: v for k, v in e.items() if k not in ('label', 'art')}, go=None, film=None, **art(e))
    a = [dict(id=p['id'], t=p['short'], k=p['facts'][0][1], one=p['line'], more=p['more'], stack=p['stack'], w='', facts=p['facts'], go=p['link'], **film(p)) for p in PROJECTS]
    return [extra(ME)] + a + [extra(e) for e in EXTRA]

# what the loading screen waits for, with real file sizes in KB, so the bar tells the truth. The rest loads quietly afterwards
def need():
    def one(s):
        cut, world, first = ('cut-l', 'me-world-l', '-l') if s == 'l' else ('cut', 'me-world', '-w')
        pics = list(ME['art']) + [p['id'] + first + '.webp' for p in PROJECTS[:3]] + ['tile-' + p['id'] + '.webp' for p in PROJECTS]
        return dict(films=[kb(cut + '.mp4'), kb(PROJECTS[0]['id'] + first + '.mp4')], world=kb(world + '.webp'), pics=[[media(n), kb(n)] for n in pics], rest=[media(p['id'] + first + '.webp') for p in PROJECTS[3:]])
    return dict(font=round(os.path.getsize(os.path.join(ROOT, 'fonts', 'schibsted-grotesk.woff2')) / 1024), p=one('p'), l=one('l'))


ICON = '''<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23000'/%3E%3Ccircle cx='32' cy='32' r='15' fill='%23fff'/%3E%3C/svg%3E">'''
CURSOR = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M0 0h2v2h2v2h2v1h2v2H6v1H4v2H2v2H0z" fill="currentColor"></path></svg>'
DATA = dict(SLOTS=slots(), MASKS=[pixels(f'dissolve-{i}') for i in range(1, 9)], CURSOR=CURSOR, LEVELS={p['id']: p['levels'] for p in PROJECTS}, NEED=need(),
            KINDS=[-1] + [GROUPS.index(p['kind']) for p in PROJECTS] + [-1] * len(EXTRA), GROUPS=GROUPS, DISC=pixels('me-disc'), MAIL=MAIL)
script = read('site.js')
for name, value in DATA.items(): script = re.sub(r'\$' + name + r'\b', lambda m: json.dumps(value, ensure_ascii=False).replace('</', '<\\/'), script)

t, d = html.escape(TITLE), html.escape(ABOUT)
plain = ''.join(f'<li>{p["name"]}. {p["line"]} {" ".join(made(p))}.{f""" <a href="{p["link"][1]}">{p["link"][0]}</a>""" if p["link"] else ""}</li>' for p in PROJECTS)
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="{URL}">
{TIDY}<meta property="og:type" content="website">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}{media('share.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{ICON}
<link rel="preload" href="fonts/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face {{ font-family: "Schibsted Grotesk"; src: url(fonts/schibsted-grotesk.woff2) format("woff2"); font-weight: 400 900; font-display: block; }}
html, body {{ height: 100%; overflow: hidden; overscroll-behavior: none; }}
{read('site.css').rstrip()}
</style>
<noscript><style>html, body {{ overflow: auto; }} #root {{ display: none; }} .plain {{ max-width: 40rem; margin: 0 auto; padding: 2rem 1rem; color: #fff; font: 1.1rem/1.5 system-ui, sans-serif; }} .plain a {{ color: #fff; }}</style></noscript>
</head>
<body>
<div class="app booting" id="root" tabindex="0"><div class="stage">
{menu()}
{opening()}
</div><p class="turn"><b>Turn your phone.</b>This needs a taller screen.</p></div>
<noscript><div class="plain"><h1>{t}</h1><p>{d}</p><ul>{plain}</ul><p><a href="mailto:{MAIL}">{MAIL}</a>, <a href="{LINKEDIN}">LinkedIn</a>, <a href="https://github.com/frxstph">GitHub</a>, <a href="resume/">Resume</a></p></div></noscript>
<script>
{script.rstrip()}
window.site = new Site(document.getElementById('root')).start();
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)


# ---------- the resume ----------
PDF = 'patrick-sandoval-resume.pdf'   # made from this page: open resume/ in Chrome, print, save as PDF over the old one
def bare(url): return url.split('//')[-1].rstrip('/')
def link(url): return f'<a href="{url}">{html.escape(bare(url))}</a>'
def entry(name, note, text):
    if not name: return f'<p>{html.escape(text)}</p>'
    if not note: return f'<p><b>{html.escape(name)}:</b> {html.escape(text)}</p>'
    return f'<p><b>{html.escape(name)}</b>, {link(note) if note.startswith("http") else html.escape(note)}. {html.escape(text)}</p>'
parts = ''.join(f'<section><h2>{h}</h2><div>{"".join(entry(*e) for e in es)}</div></section>\n' for h, es in RESUME['parts'])
line = html.escape(RESUME['line'])
resume = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Resume, {NAME}</title>
<meta name="description" content="{line}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="{URL}resume/">
{TIDY}<meta property="og:type" content="website">
<meta property="og:title" content="Resume, {NAME}">
<meta property="og:description" content="{line}">
<meta property="og:url" content="{URL}resume/">
<meta property="og:image" content="{URL}{media('share.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{ICON}
<link rel="preload" href="../fonts/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face {{ font-family: 'Schibsted Grotesk'; src: url(../fonts/schibsted-grotesk.woff2) format('woff2'); font-weight: 400 900; font-display: swap; }}
{read('resume.css').rstrip()}
</style>
</head>
<body>
<div class="sheet">
<nav class="bar"><a href="../">See my projects</a><a class="get" href="{PDF}" download="{NAME} resume.pdf">Download PDF</a></nav>
<header><h1>{NAME}</h1>
<p class="line">{line}</p>
<p class="reach"><span>{RESUME['place']}</span><a href="mailto:{MAIL}">{MAIL}</a>{link(URL)}{link('https://github.com/frxstph')}{link(LINKEDIN)}</p></header>
<main>
{parts}</main>
</div>
</body>
</html>
'''
os.makedirs(os.path.join(ROOT, 'resume'), exist_ok=True)
open(os.path.join(ROOT, 'resume', 'index.html'), 'w', encoding='utf-8', newline='\n').write(resume)
if not os.path.exists(os.path.join(ROOT, 'resume', PDF)): print('resume/ has no PDF yet')
print(f'index.html, {len(page) // 1024} KB, {len(PROJECTS)} projects')
