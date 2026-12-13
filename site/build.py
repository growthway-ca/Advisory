# Builds site/index.html: one self-contained file with the images inlined, ready to drop on Netlify.
# Run: python3 site/build.py
import base64, pathlib
here = pathlib.Path(__file__).parent
html = (here / 'src/index.template.html').read_text()
for key, name in {'PORTRAIT': 'portrait', 'MAISON': 'maison-lave', 'PARLOUR': 'parlour-guild', 'NORDIC': 'nordic-fix', 'NOTE_WINDOW': 'note-window-cleaning', 'NOTE_BARBER': 'note-barbershop', 'NOTE_MECHANIC': 'note-mechanic', 'AVATAR': 'avatar', **{f'LOGO_{n.upper()}': f'logo-{n}' for n in ['vfc','growthway','riipen','ecampus','magnet','royalroads']}}.items():
    data = base64.b64encode((here / f'src/img/{name}.webp').read_bytes()).decode()
    html = html.replace('{{%s}}' % key, f'data:image/webp;base64,{data}')
assert '{{' not in html
(here / 'index.html').write_text(html)
print(f'index.html: {len(html) // 1024} KB')
