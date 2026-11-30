"""Transforme atelier-pdf/contenu/maths.html en src/contenu/maths/programme.json (objectifs officiels de 5e)."""
import re, html, json, sys, unicodedata
src, dst = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8').read()

def texte(s):
    s = re.sub(r'<span class="frac">\s*<span[^>]*>(.*?)</span>\s*<span[^>]*>(.*?)</span>\s*</span>', r'\1/\2', s, flags=re.S)
    s = re.sub(r'<sup>(.*?)</sup>', lambda m: ''.join({'2': '²', '3': '³'}.get(c, c) for c in m.group(1)), s)
    s = re.sub(r'<[^>]+>', '', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()

def slug(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

PARTIES = ['Nombres et calculs', 'Espace et géométrie', 'Organisation et gestion de données et probabilités',
           'Proportionnalité, fonctions', 'La pensée informatique']
blocs = re.split(r'<h2>(.*?)</h2>', t)
out = []
for i in range(1, len(blocs), 2):
    titre, corps = texte(blocs[i]), blocs[i + 1]
    if titre not in PARTIES:
        continue
    partie = {'id': slug(titre), 'titre': titre, 'chapitres': []}
    morceaux = re.split(r'<h3>(.*?)</h3>', corps)
    intro = texte(' '.join(re.findall(r'<p class="chapo">(.*?)</p>', morceaux[0], flags=re.S)))
    partie['intro'] = intro
    chapitres = [(titre, morceaux[0])] if len(morceaux) == 1 else [(texte(morceaux[j]), morceaux[j + 1]) for j in range(1, len(morceaux), 2)]
    for ctitre, ccorps in chapitres:
        chap = {'id': slug(ctitre), 'titre': ctitre, 'objectifs': [], 'automatismes': '', 'prolongements': ''}
        m = re.search(r'<p><b>Automatismes\.</b>(.*?)</p>(\s*<ul>.*?</ul>)?', ccorps, flags=re.S)
        if m:
            chap['automatismes'] = texte(m.group(1) + ' ' + ' ; '.join(re.findall(r'<li>(.*?)</li>', m.group(2) or '', flags=re.S)))
        m = re.search(r'<p class="note"><b>Prolongements possibles\s*:</b>(.*?)</p>', ccorps, flags=re.S)
        if m:
            chap['prolongements'] = texte(m.group(1))
        n = 0
        for ul in re.findall(r'<ul class="check">(.*?)</ul>', ccorps, flags=re.S):
            for li in re.findall(r'<li>(.*?)</li>', ul, flags=re.S):
                n += 1
                b = re.match(r'\s*<b>(.*?)</b>(.*)', li, flags=re.S)
                gras, reste = (texte(b.group(1)), texte(b.group(2))) if b else (texte(li), '')
                gras = gras.rstrip(' .:')
                reste = reste.lstrip(' :,.').strip()
                chap['objectifs'].append({'id': f"{chap['id']}.{n}", 'titre': gras, 'detail': reste})
        partie['chapitres'].append(chap)
    out.append(partie)
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(sum(len(c['objectifs']) for p in out for c in p['chapitres']), 'objectifs,', sum(len(p['chapitres']) for p in out), 'chapitres')
for p in out:
    print(p['id'], [ (c['id'], len(c['objectifs'])) for c in p['chapitres']])
