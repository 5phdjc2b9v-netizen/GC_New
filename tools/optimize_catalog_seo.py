"""Normalize catalog title/subject in PDF Info and XMP; preserve artwork and URLs."""
from pathlib import Path
import hashlib
import html
import re
import json
import fitz
from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
CAT = "assets/catalogs/pdfs/"
# filename, publisher, edition, subject, cover filename, topic, useful trade guidance
ACTIVE = [
("esterbauer-bikeline-hikeline-2026","Verlag Esterbauer","Programm 2026","bikeline Radtourenbücher und Radkarten, hikeline Wanderführer","bikeline-hikeline-2026.png","rad","Tourenbücher und Karten eignen sich für regionale Rad- und Wanderflächen. Für die Auswahl sind insbesondere Zielregion, Routen und die Art der Tour entscheidend."),
("naturzeit-verlagsprogramm-2026","Naturzeit","Verlagsprogramm 2026","Wandern, Naturreisen und Aktivurlaub","naturzeit-2026.webp","outdoor","Das Programm ergänzt Outdoor-Sortimente um Naturerlebnisse und aktive Reiseformen. Wählen Sie passende Titel nach Reiseziel und Reiseart."),
("teneues-fruehjahr-2027","teNeues","Verlagskatalog Frühjahr 2027","Hochwertige Coffee Table Books, Luxusuhren, Automobile, Kunst und Fotografie","teneues-fruehjahr-2027.webp","coffee","Das Frühjahr 2027 umfasst Bildbände für anspruchsvolle Geschenk- und Designsortimente, darunter einen angekündigten Band über Rolex. Großformatige Bücher lassen sich auf Thementischen, in Uhren- und Automobilwelten sowie in hochwertigen Geschenkflächen präsentieren."),
("gestalten-fruehjahr-2027","gestalten","Verlagskatalog Frühjahr 2027","Lifestyle, Kulinarik, Autokultur, Architektur und Design","gestalten-fruehjahr-2027.webp","coffee","Die Bücher verbinden visuelle Gestaltung und moderne Lebenswelten. Für die Sortimentsplanung bieten sich insbesondere thematische Kombinationen aus Design, Architektur, Kulinarik und Mobilität an."),
("raethgloben-katalog-2027","Räthgloben","Katalog 2027","Globen, Weltkarten und Designobjekte","raethgloben-katalog-2027.webp","karten","Globen sind sowohl geografische Orientierungshilfen als auch dekorative Objekte. Für die Auswahl im Handel sind Größe, Ausführung und verfügbare Präsentationsfläche wichtig."),
("iwanowski-verlagsprogramm-2027","Iwanowski’s","Verlagsprogramm 2027","Individualreiseführer und Fernreisen","iwanowski-verlagsprogramm-2027.webp","reise","Das Programm richtet sich an Reisende, die ihre Route individuell planen möchten. Im Buchhandel lässt es sich nach Zielregionen, Ländern und Fernreisezielen gliedern."),
("biber-butzemann-katalog-2026","Biber & Butzemann","Verlagskatalog 2026","Familienreisen, Kinderreiseführer, Deutschland und Europa","biber-butzemann-2026.webp","familie","Familienreiseführer verbinden Ausflugsideen und Reiseplanung mit kindgerechten Inhalten. Für die Auswahl im regionalen Buchhandel sind nahegelegene Reise- und Ausflugsziele besonders relevant."),
("world-for-kids-programm-2026","World for Kids","Programm 2026","Kinderreiseführer, Länderwissen und Entdecken","world-for-kids-2026.png","familie","Die Reiseführer für Kinder ergänzen klassische Reiseliteratur und Kinderbuchsortimente. Gruppieren Sie Titel beispielsweise nach Ländern oder Urlaubszielen."),
("kleine-gestalten-fruehjahr-2027","Kleine gestalten","Verlagskatalog Frühjahr 2027","Gestalterisch hochwertige Kinderbücher, Wissen und visuelles Entdecken","kleine-gestalten-fruehjahr-2027.webp","familie","Die Kinderbücher verbinden visuelles Erzählen mit Entdecken und Wissen. Sie ergänzen Kinderbuchflächen sowie Geschenk- und Designsortimente.")
]
PDFS = {
"26233601_GeoCenter_Vorschau-Herbst-26_WEB-Teil1.pdf": ("GeoCenter Herbstprogramm 2026 – Novitäten und Backlist (Teil 1)", "GeoCenter Verlagsvorschau Herbst 2026 für den Buchhandel"),
"26233601_GeoCenter_Vorschau-Herbst-26_WEB-Teil2.pdf": ("GeoCenter Herbstprogramm 2026 – Gesamtprogramm (Teil 2)", "GeoCenter Gesamtprogramm Herbst 2026 für den Buchhandel"),
CAT+"geocenter-fruehjahr-2027-teil1.pdf": ("GeoCenter Frühjahrsprogramm 2027 – Novitäten und Backlist (Teil 1)", "Verlagsvorschau Frühjahr 2027: Reise, Kartografie, Rad, Outdoor, Camping, Bildband und Kinderbuch"),
CAT+"geocenter-fruehjahr-2027-teil2.pdf": ("GeoCenter Frühjahrsprogramm 2027 – Gesamtprogramm und Backlist (Teil 2)", "GeoCenter Gesamtprogramm Frühjahr 2027 für den Buchhandel"),
"assets/blattschnitte/europa/2024-alpina-maps-catalogue-2024.pdf": ("Editorial Alpina – Kartenübersicht 2024 | GeoCenter", "Übersicht der Kartenregionen von Editorial Alpina"),
"assets/blattschnitte/europa/anavasi-map-catalogue-2023-24.pdf": ("Anavasi – Kartenübersicht 2023/2024 | GeoCenter", "Kartenübersicht von Anavasi für Griechenland")
}
PDFS.update({CAT+slug+".pdf": (f"{name} – {edition} | GeoCenter", subject) for slug,name,edition,subject,*_ in ACTIVE})
NS = {"rdf":"http://www.w3.org/1999/02/22-rdf-syntax-ns#","dc":"http://purl.org/dc/elements/1.1/","pdf":"http://ns.adobe.com/pdf/1.3/","x":"adobe:ns:meta/"}
def q(prefix, key): return "{"+NS[prefix]+"}"+key
def digest(page):
    return hashlib.sha256(page.get_pixmap(matrix=fitz.Matrix(.25,.25),alpha=False).samples).hexdigest()
def normalize_pdf(path, title, subject):
    with fitz.open(path) as d:
        if d.is_encrypted or d.get_sigflags()>0 or not d.can_save_incrementally():
            raise RuntimeError(f"Cannot safely modify {path}")
        meta=d.metadata
        old=meta.get("title")
        xml=d.get_xml_metadata()
        root=etree.fromstring(xml.encode()) if xml else etree.Element(q("x","xmpmeta"),nsmap={"x":NS["x"]})
        rdf=root if root.tag==q("rdf","RDF") else root.find(".//"+q("rdf","RDF"))
        if rdf is None: rdf=etree.SubElement(root,q("rdf","RDF"),nsmap={"rdf":NS["rdf"]})
        desc=next((el for el in rdf.findall(q("rdf","Description")) if el.get(q("rdf","about"),"")==""),None)
        if desc is None:
            desc=etree.SubElement(rdf,q("rdf","Description"),nsmap={"dc":NS["dc"]})
            desc.set(q("rdf","about"),"")
        clean_keywords=path.name=="world-for-kids-programm-2026.pdf"
        for key,value in (("title",title),("description",subject)):
            for node in list(rdf.iter(q("dc",key))):
                node.getparent().remove(node)
            for node in rdf.iter(q("rdf","Description")):
                node.attrib.pop(q("dc",key),None)
            alt=etree.SubElement(etree.SubElement(desc,q("dc",key)),q("rdf","Alt"))
            li=etree.SubElement(alt,q("rdf","li"))
            li.set("{http://www.w3.org/XML/1998/namespace}lang","x-default")
            li.text=value
        if clean_keywords:
            meta["keywords"]=""
            for node in list(rdf.iter(q("pdf","Keywords"))): node.getparent().remove(node)
            for node in rdf.iter(q("rdf","Description")): node.attrib.pop(q("pdf","Keywords"),None)
        new_xml=etree.tostring(root,encoding="unicode")
        new_meta={k:v for k,v in meta.items() if k not in ("format","encryption") and v is not None}
        new_meta.update(title=title,subject=subject)
        if old==title and meta.get("subject")==subject and xml==new_xml:
            print(f"UNCHANGED {path.name}: {title}"); return
        pages=d.page_count
        checks={i:digest(d[i]) for i in sorted({0,pages-1})}
        d.set_metadata(new_meta)
        d.set_xml_metadata(new_xml)
        d.saveIncr()
    with fitz.open(path) as d:
        assert d.page_count==pages and d.metadata["title"]==title and d.metadata["subject"]==subject
        xmp=etree.fromstring(d.get_xml_metadata().encode())
        assert xmp.find(".//"+q("dc","title")+"/"+q("rdf","Alt")+"/"+q("rdf","li")).text==title
        assert all(digest(d[i])==h for i,h in checks.items()),path
        print(f"OK {path.name}: {old!r} → {title}; {pages} pages, cover/last page unchanged")
def esc(s): return html.escape(s,quote=True)
def optimize_html():
    p=ROOT/"programm.html"
    s=p.read_text()
    title="Frühjahrsprogramm 2027 & Verlagskataloge | GeoCenter"
    description="GeoCenter Frühjahrsprogramm 2027 für den Buchhandel: aktuelle Novitäten, Gesamtprogramm und Verlagskataloge für Reise, Outdoor, Bildbände, Kinderbücher und mehr."
    s=re.sub(r"<title>.*?</title>",f"<title>{esc(title)}</title>",s,count=1)
    s=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{esc(description)}">',s,count=1)
    s=s.replace("Aktuelles Programm &amp; Backlist.","Frühjahrsprogramm 2027 &amp; Backlist.")
    s=s.replace("Neuheiten ansehen →","GeoCenter Neuheiten Frühjahr 2027 ansehen →").replace("Gesamtprogramm ansehen →","GeoCenter Gesamtprogramm Frühjahr 2027 ansehen →")
    # Each card's publisher/edition is visible and in its link text; maintain direct PDF targets.
    for slug,name,edition,subject,*_ in ACTIVE:
        pattern=r'<a\b(?=[^>]*href="\./'+re.escape(CAT+slug+".pdf")+r'")[^>]*>.*?</a>'
        def card(m):
            a=m.group()
            return re.sub(r'(<span class="catalog-label">)[^<]*(</span>)',lambda v:v[1]+esc(name+" · "+edition)+v[2],a)
        s,n=re.subn(pattern,card,s,flags=re.S)
        assert n>=1,slug
    if 'property="og:title"' not in s:
        s=s.replace("</head>",f'<meta property="og:title" content="{esc(title)}">\n<meta property="og:description" content="{esc(description)}">\n<meta property="og:url" content="https://www.geocenter.de/programm">\n</head>',1)
    # Add indexable publisher landing pages without replacing direct catalog links.
    if 'id="verlagsvorschauen"' not in s:
        links=" · ".join(f'<a href="./{slug}">{esc(name+" – "+edition)}</a>' for slug,name,edition,*_ in ACTIVE)
        section='<section class="program-section" id="verlagsvorschauen"><div class="wrap"><div class="section-kicker">Verlagsvorschauen</div><h2>Programme der Verlage im Überblick.</h2><p class="section-copy">'+links+'</p></div></section>'
        assert "</main>" in s
        s=s.replace("</main>",section+"\n</main>",1)
    p.write_text(s)
    template=(ROOT/"handelsvertreter-fuer-verlage.html").read_text()
    header=re.search(r"<header\b.*?</header>",template,re.S)[0]
    footer=re.search(r"<footer\b.*?</footer>",template,re.S)[0]
    sitemap=ROOT/"sitemap.xml"
    sm=sitemap.read_text()
    for slug,name,edition,subject,cover,topic,guidance in ACTIVE:
        url="https://www.geocenter.de/"+slug
        heading=f"{name} – {edition}"
        t=heading+" | GeoCenter"
        description=f"{heading}: {subject}. Verlagsvorschau als PDF und Informationen für den Buchhandel bei GeoCenter."
        file=ROOT/(slug+".html")
        pdf="./"+CAT+slug+".pdf"
        assert (ROOT/CAT/(slug+".pdf")).is_file()
        assert (ROOT/"assets/images/catalogs"/cover).is_file()
        data={"@context":"https://schema.org","@type":"WebPage","name":heading,"description":description,"url":url,"inLanguage":"de"}
        page=f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(t)}</title><meta name="description" content="{esc(description)}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{esc(t)}"><meta property="og:description" content="{esc(description)}"><meta property="og:url" content="{url}">
<link rel="stylesheet" href="./assets/css/styles.css"><link rel="stylesheet" href="./assets/css/mega-menu.css?v=20261117-6"><link rel="stylesheet" href="./assets/css/seo-landing.css?v=1"><link rel="icon" href="./favicon.svg" type="image/svg+xml">
<script type="application/ld+json">{json.dumps(data,ensure_ascii=False)}</script>
<style>.catalog-intro{{display:grid;grid-template-columns:minmax(0,1fr) minmax(160px,240px);gap:36px;align-items:center}}.catalog-intro img{{width:100%;max-height:360px;object-fit:contain}}@media(max-width:650px){{.catalog-intro{{grid-template-columns:1fr}}.catalog-intro img{{width:180px}}}}</style></head><body>{header}
<main><section class="gc-seo-hero"><div class="wrap gc-seo-narrow"><a class="gc-seo-back" href="./programm#{topic}">← GeoCenter Programm</a><div class="gc-seo-kicker">Verlagsvorschau</div><div class="catalog-intro"><div><h1>{esc(heading)}</h1><p class="gc-seo-lead">{esc(subject)}. Entdecken Sie das Verlagsprogramm für Ihre Sortimentsplanung.</p><div class="gc-seo-actions"><a href="{pdf}" target="_blank" rel="noopener">{esc(heading)} als PDF ansehen</a><a href="./kontakt">Vertriebsanfrage</a></div></div><img src="./assets/images/catalogs/{cover}" alt="{esc(heading)}"></div></div></section>
<div class="gc-seo-body"><div class="wrap gc-seo-narrow"><section><h2>Das Programm im Buchhandel</h2><p>{esc(guidance)}</p><p>Die Verlagsvorschau bietet einen Überblick über das Programm dieser Ausgabe. Für Bestellungen, aktuelle Lieferbarkeit und weitere Informationen wenden Sie sich bitte an Ihren zuständigen Ansprechpartner.</p><p><a href="./programm#{topic}">Weitere passende Sortimente bei GeoCenter entdecken</a></p></section></div></div>
<section class="gc-seo-contact"><div class="wrap gc-seo-narrow"><h2>Fragen zum Verlagsprogramm?</h2><p>Kontaktieren Sie GeoCenter für Informationen zum Vertrieb und zur Sortimentsplanung.</p><a href="./kontakt">Kontakt aufnehmen ↗</a></div></section></main>
{footer}<script src="./assets/js/main.js?v=20261118-1"></script></body></html>"""
        if file.exists() and file.read_text()!=page:
            raise RuntimeError(f"Refusing to overwrite existing page: {file}")
        file.write_text(page)
        if f"<loc>{url}</loc>" not in sm:
            sm=sm.replace("</urlset>",f"<url><loc>{url}</loc><priority>0.6</priority></url>\n</urlset>")
    etree.fromstring(sm.encode())
    sitemap.write_text(sm)
    print("OK program title, description, direct catalog labels, 9 catalog landing pages and sitemap")
if __name__=="__main__":
    for path,(title,subject) in PDFS.items():
        normalize_pdf(ROOT/path,title,subject)
    optimize_html()
