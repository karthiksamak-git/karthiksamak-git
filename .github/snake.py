"""Render the public GitHub calendar as an inline SVG. Python standard library only."""
import json
import sys
from datetime import date
from itertools import groupby
from pathlib import Path

GREEN = dict(NONE='#202944', FIRST_QUARTILE='#147348', SECOND_QUARTILE='#23a961',
             THIRD_QUARTILE='#37da78', FOURTH_QUARTILE='#93ff90')
PITCH = 22


def route(active, width):
    """Shortest left-to-right route that visits every green cell without revisits.

    An entry and an exit row define a vertical sweep. Keep the cheapest path
    to each possible exit, so the tail never has to reverse into itself.
    """
    paths = {y: [(-1, y)] for y in range(7)}
    for x in range(width):
        rows = {r for c, r in active if c == x}
        options = {}
        for start, path in paths.items():
            for end in range(7):
                step = 1 if end >= start else -1
                sweep = range(start, end + step, step)
                if rows.issubset(sweep):
                    candidate = path + [(x, y) for y in sweep]
                    if end not in options or len(candidate) < len(options[end]):
                        options[end] = candidate
        paths = options
    path = min(paths.values(), key=len)
    return path + [(width, path[-1][1])]



def draw(weeks, mobile=False):
    weeks = weeks[-26:] if mobile else weeks
    count = len(weeks)
    width = 80 + PITCH * count
    cells = {}
    for x, week in enumerate(weeks):
        for day in week['contributionDays']:
            when = date.fromisoformat(day['date'])
            y = (when.weekday()+1) % 7
            cells[x,y] = (when, int(day['contributionCount']), GREEN[day['contributionLevel']])
    active = {p for p, (_, n, _) in cells.items() if n}
    total = sum(v[1] for v in cells.values())
    run = max((len(list(g)) for key,g in groupby(n>0 for _, n, _ in sorted(cells.values())) if key), default=0)
    path = route(active, count)
    assert active <= set(path) and len(set(path)) == len(path)
    assert all(abs(x-a)+abs(y-b)==1 for (x,y),(a,b) in zip(path,path[1:]))
    ticks = len(path) + 29
    sec = round(ticks * .123, 2)
    def pct(i):
        return f'{100*i/ticks:.4f}%'
    def xy(p):
        return 41+p[0]*PITCH, 103+p[1]*PITCH

    caption = f'{total} contributions in {count} weeks · {len(active)} active days · Longest streak in view: {run} days'
    css = [f'.moving{{animation:walk {sec}s linear infinite}}',
           '@keyframes walk{']
    for step, pos in enumerate(path):
        a,b = xy(pos)
        css.append(f'{pct(step)}{{transform:translate({a}px,{b}px)}}')
    css.append('100%{transform:translate('+str(a)+'px,'+str(b)+'px)}}')
    content = []
    add = content.append
    add(f'<rect width="{width}" height="287" rx="22" fill="#0c1026"/>')
    def text(x,y,s,fill,size,anchor='start'):
        add(f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}" text-anchor="{anchor}" font-family="system-ui,sans-serif" font-weight="600">{s}</text>')

    text(34,45,f'{total} contributions', '#f1f7ff',25 if mobile else 28)
    text(width-34,44,f'{count} WEEKS' if mobile else f'{len(active)} ACTIVE DAYS     /     {count} WEEKS','#67ffde',18,'end')
    last = -5
    for (x,y), (when,n,green) in sorted(cells.items()):
        if when.day<=7 and y==0 and x-last>=3 and x<count-1:
            text(xy((x,0))[0],83,when.strftime('%b'),'#aab9da',16)
            last=x
        a,b = xy((x,y))
        add(f'<rect x="{a}" y="{b}" width="18" height="18" rx="4" fill="#202944"/>')
        if n:
            i = path.index((x,y))
            k = 'eat'+str(i)
            css.append(f'@keyframes {k}{{0%,{pct(i)}{{opacity:1}}{pct(i+1)},94%{{opacity:0}}99%,100%{{opacity:1}}}}')
            add(f'<rect class="cell" x="{a}" y="{b}" width="18" height="18" rx="4" fill="{green}" style="animation:{k} {sec}s infinite"/>')
    add(f'<clipPath id="board"><rect x="38" y="99" width="{count*PITCH}" height="158" rx="5"/></clipPath>')
    add('<g clip-path="url(#board)">')
    for j,col in enumerate(['#fff9bc','#68fff5','#43e5ff','#4fa3ff','#756afa','#a963ff','#ce68ff','#ff79c8'][::-1]):
        i = 7-j
        a,b = xy(path[0])
        add(f'<g class="moving" style="transform:translate({a}px,{b}px);animation-delay:{sec*i/ticks:.3f}s">')
        size = min(20,11+2*j)
        add(f'<rect x="{9-size/2}" y="{9-size/2}" width="{size}" height="{size}" rx="6" fill="{col}"/>')
        if not i:
            add('<path d="M6 4v4m7-4v4" stroke="#0b1023" stroke-width="3" stroke-linecap="round"/>')
        add('</g>')
    add('</g>')
    text(36,274,f'Longest streak in view · {run} days','#cad6f6',17)
    end=max(v[0] for v in cells.values())
    text(width-34,274,end.strftime('%d %b %Y'),'#a7badb',16,'end')
    css.append('@media(prefers-reduced-motion:reduce){.moving{display:none}.cell{animation:none!important}}')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="287" viewBox="0 0 {width} 287"><title>{caption}</title><style>{"".join(css)}</style>\n'+'\n'.join(content)+'</svg>\n'


if __name__ == '__main__':
    data = json.load(sys.stdin)
    weeks = data['weeks']
    if not 51 <= len(weeks) <= 54 or sum(len(w['contributionDays']) for w in weeks) < 350:
        raise ValueError('Incomplete contribution calendar')
    for mobile, filename in [(False, 'snake.svg'), (True, 'snake-mobile.svg')]:
        Path(filename).write_text(draw(weeks, mobile), encoding='utf8')

