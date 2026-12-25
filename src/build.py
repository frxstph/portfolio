#!/usr/bin/env python3
"""Puts the home page together: python3 src/build.py  ->  index.html

content.py  every word, link and project
site.css    how it looks. Rules that start with .app .wide are the laptop layout
site.js     how it behaves: loading, the opening, the menu, the filter keys, sound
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
    tiles = ''.join(tile(i, p['name'], 'tile-' + p['id'], f'<img class="c" src="{media("tile-" + p["id"] + ".webp")}" alt="" draggable="false">') for i, p in enumerate(PROJECTS))
    tiles += ''.join(tile(len(PROJECTS) + i, e['label'], 'tile-' + e['id']) for i, e in enumerate(EXTRA))
    clips = ''.join(clip(p['id'] + '-w', p['id'] + '-l', '', f' data-i="{i}"') for i, p in enumerate(PROJECTS))
    filters = ''.join(f'<button class="fk" aria-pressed="false"><span>{k}</span></button>' for k in GROUPS)
    return f'''<div class="menu">
<div class="top"><span class="hd">Choose a project</span><button class="snd" aria-pressed="true">Sound on</button></div>
<div class="view"><img class="b px" src="{pixels('view-me')}" alt="" draggable="false"><canvas class="cv px"></canvas>{clips}<video class="film" muted playsinline preload="none" aria-label="Demo"></video></div>
<div class="side"><div class="box"><h2><span class="nm"></span><small class="kd"></small></h2><p><span class="typed" aria-hidden="true"></span><span class="full"></span></p><p class="mk"></p></div><div class="facts"><dl></dl><div class="opts"></div></div></div>
<div class="flt" role="group" aria-label="Show only">{filters}</div>
<div class="grid"><div class="slots" aria-hidden="true">{'<i></i>' * 12}</div>{tiles}</div>
<div class="keys" aria-hidden="true"><span class="k"><kbd data-k="left">{arrow('M7 1 1 6l6 5z')}</kbd><kbd data-k="right">{arrow('M4 1l6 5-6 5z')}</kbd>Move</span><span class="k"><kbd data-k="up">{arrow('M1 9l4.500-6L10 9z')}</kbd><em class="ft">Filter</em></span><span class="k"><kbd data-k="a" class="w">Enter</kbd><em>Open</em></span><span class="k"><kbd data-k="b" class="w">Esc</kbd>Back</span><span class="k"><kbd data-k="m">M</kbd><em class="ms">Sound on</em></span></div>
<div class="pad"><div class="dpad" aria-hidden="true"><span class="arm h"></span><span class="arm v"></span><i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i></div><div class="ab"><button class="B" aria-label="B, go back">B</button><button class="A" aria-label="A, choose">A</button></div></div>
</div>'''

def opening():
    line = lambda x: f'<span class="l"><b>{x}</b></span>'; a, b, c, d = HEADLINE
    return f'''<section class="cover">{clip('cut', 'cut-l', 'fill cut', '', 'auto')}
<div class="knock"><h1 class="say"><span class="r">{line(a)}{line(b)}</span><span class="r">{line(c)}{line(d + '<i class="stop"></i>')}</span></h1></div>
<div class="boot" aria-hidden="true"><canvas class="px" width="136" height="136"></canvas><i></i></div>
<span class="nm0">{NAME}</span><button class="snd0" aria-pressed="true">Sound on</button>
<button class="press"><span class="t0">Loading</span><span class="t1">Press start</span><span class="t2">Press Enter</span></button>
</section>
<div class="world" aria-hidden="true"><div><picture><source media="{WIDE}" srcset="{media('world-l.webp')}"><img class="art px" src="{media('world.webp')}" alt="" draggable="false"></picture></div></div>
<p class="sr" aria-live="polite"></p>'''


def made(p): return ['Made with' if p['kind'] == 'Design' else 'Built with', p['made']]

def slots():
    film = lambda p: dict(film=media(p['film'][0] + '.mp4'), post=media(p['film'][0] + '.webp'), len=p['film'][1]) if p['film'] else dict(film=None, post=None, len='')
    a = [dict(id=p['id'], t=p['short'], k=p['facts'][0][1], one=p['line'], more=p['more'], made=made(p), w='', facts=p['facts'], go=p['link'], **film(p)) for p in PROJECTS]
    return a + [dict(dict(more='', facts=None, made=None), **{k: v for k, v in e.items() if k != 'label'}, w=pixels('view-' + e['id']), go=None, film=None, post=None, len='') for e in EXTRA]

# what the loading screen waits for, with real file sizes in KB, so the bar tells the truth. The rest loads quietly afterwards
def need():
    def one(s):
        cut, world, first = ('cut-l', 'world-l', '-l') if s == 'l' else ('cut', 'world', '-w')
        pics = [p['id'] + first + '.webp' for p in PROJECTS[:3]] + ['tile-' + p['id'] + '.webp' for p in PROJECTS]
        return dict(films=[kb(cut + '.mp4'), kb(PROJECTS[0]['id'] + first + '.mp4')], world=kb(world + '.webp'), pics=[[media(n), kb(n)] for n in pics], rest=[media(p['id'] + first + '.webp') for p in PROJECTS[3:]])
    return dict(font=round(os.path.getsize(os.path.join(ROOT, 'fonts', 'schibsted-grotesk.woff2')) / 1024), p=one('p'), l=one('l'))


CURSOR = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M0 0h2v2h2v2h2v1h2v2H6v1H4v2H2v2H0z" fill="currentColor"></path></svg>'
DATA = dict(SLOTS=slots(), MASKS=[pixels(f'dissolve-{i}') for i in range(1, 9)], CURSOR=CURSOR, LEVELS={p['id']: p['levels'] for p in PROJECTS}, NEED=need(),
            KINDS=[GROUPS.index(p['kind']) for p in PROJECTS] + [-1] * len(EXTRA), MAIL=MAIL, LINK0=dict(t='LinkedIn', href=LINKEDIN))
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23000'/%3E%3Ccircle cx='32' cy='32' r='15' fill='%23fff'/%3E%3C/svg%3E">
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
<noscript><div class="plain"><h1>{t}</h1><p>{d}</p><ul>{plain}</ul><p><a href="mailto:{MAIL}">{MAIL}</a>, <a href="{LINKEDIN}">LinkedIn</a>, <a href="https://github.com/frxstph">GitHub</a></p></div></noscript>
<script>
{script.rstrip()}
window.site = new Site(document.getElementById('root')).start();
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
print(f'index.html, {len(page) // 1024} KB, {len(PROJECTS)} projects')
