#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
DDA downloadable resources — source generator (2026-11).

This script IS the editable source for the three documents published in the
DDA resource library:
  - dist/resources/downloads/checklist-avant-decision.pdf
  - dist/resources/downloads/glossaire-marches.pdf
  - dist/resources/downloads/journal-de-trading-template.xlsx

Edit the CONTENT below (checklist sections, glossary entries, journal
columns/sheets) and re-run this script to regenerate the published files:

    python3 scripts/generate_dda_resources.py

Design system shared across all three documents (kept in sync with the
platform's own CSS custom properties in dist/alpha-polish.css, so a printed
document and the live site read as the same brand):
  navy #061b47 (header band / primary text), gold #f0a934 (accent),
  ivory #F6F3EC (soft fills), muted slate #5B6B7E (footnotes).

Every figure used in examples below is explicitly illustrative (no real
market data, no performance claim) — consistent with DDA's existing
pedagogical content across the platform.
"""

import os

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether,
    Flowable, PageBreak, FrameBreak
)

# --------------------------------------------------------------------------
# Shared design system
# --------------------------------------------------------------------------
NAVY = colors.HexColor('#061b47')
NAVY_2 = colors.HexColor('#0a307c')
INK = colors.HexColor('#122F48')
GOLD = colors.HexColor('#f0a934')
GOLD_SOFT = colors.HexColor('#f6c860')
IVORY = colors.HexColor('#F6F3EC')
IVORY_2 = colors.HexColor('#ECE6D6')
MUTED = colors.HexColor('#5B6B7E')
LINE = colors.HexColor('#cfd8e3')
WHITE = colors.white

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist', 'resources', 'downloads')
# The real DDA mark already used as the site's favicon/app icon/manifest icon
# (dist/images/icon-192.png) — embedded here rather than redrawn, so the
# printed documents carry the actual brand, not a text-only approximation.
LOGO_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist', 'images', 'icon-192.png')
DOC_VERSION = 'Version 2 — novembre 2026'
DISCLAIMER = "DDA ne garantit aucun résultat. Ce document est un support pédagogique, jamais un signal ou une recommandation de marché."

styles = getSampleStyleSheet()
styles.add(ParagraphStyle('DDATitle', fontName='Helvetica-Bold', fontSize=20, leading=24, textColor=NAVY, spaceAfter=4))
styles.add(ParagraphStyle('DDASubtitle', fontName='Helvetica', fontSize=10.5, leading=15, textColor=MUTED, spaceAfter=10))
styles.add(ParagraphStyle('DDASection', fontName='Helvetica-Bold', fontSize=12.5, leading=15, textColor=WHITE, spaceBefore=0, spaceAfter=0))
styles.add(ParagraphStyle('DDABody', fontName='Helvetica', fontSize=9.5, leading=13.5, textColor=INK))
styles.add(ParagraphStyle('DDABodySmall', fontName='Helvetica', fontSize=8.7, leading=12.5, textColor=INK))
styles.add(ParagraphStyle('DDALabel', fontName='Helvetica-Bold', fontSize=8.3, leading=11, textColor=NAVY))
styles.add(ParagraphStyle('DDATermName', fontName='Helvetica-Bold', fontSize=11.5, leading=14, textColor=NAVY))
styles.add(ParagraphStyle('DDATOC', fontName='Helvetica-Bold', fontSize=9.5, leading=16, textColor=INK))
styles.add(ParagraphStyle('DDAFoot', fontName='Helvetica', fontSize=7, leading=9, textColor=MUTED))
styles.add(ParagraphStyle('DDACheck', fontName='Helvetica', fontSize=9.3, leading=13, textColor=INK))


# --------------------------------------------------------------------------
# Shared flowables / header-footer
# --------------------------------------------------------------------------
class Checkbox(Flowable):
    """A single hand-drawn checkbox square — reliable at print size, unlike
    relying on a Unicode ballot-box glyph a base-14 PDF font may not carry."""
    def __init__(self, size=3.6 * mm):
        super().__init__()
        self.size = size
        self.width = size
        self.height = size

    def draw(self):
        self.canv.setStrokeColor(NAVY)
        self.canv.setLineWidth(1)
        self.canv.rect(0, 0, self.size, self.size, fill=0, stroke=1)


def make_header_footer(title_text, doc_label):
    def _draw(canvas, doc):
        canvas.saveState()
        page_w, page_h = A4
        # Top band
        canvas.setFillColor(NAVY)
        canvas.rect(0, page_h - 16 * mm, page_w, 16 * mm, fill=1, stroke=0)
        logo_size = 11 * mm
        logo_x, logo_y = 18 * mm, page_h - 16 * mm + (16 * mm - logo_size) / 2
        if os.path.exists(LOGO_PATH):
            canvas.drawImage(LOGO_PATH, logo_x, logo_y, width=logo_size, height=logo_size, mask='auto')
            text_x = logo_x + logo_size + 4 * mm
        else:
            text_x = 18 * mm
        canvas.setFillColor(GOLD)
        canvas.setFont('Helvetica-Bold', 10)
        canvas.drawString(text_x, page_h - 10.3 * mm, 'DARIUS DIGITAL ACADEMY')
        canvas.setFillColor(WHITE)
        canvas.setFont('Helvetica', 8.5)
        canvas.drawRightString(page_w - 18 * mm, page_h - 10.3 * mm, title_text)
        # Footer
        canvas.setStrokeColor(LINE)
        canvas.setLineWidth(0.6)
        canvas.line(18 * mm, 13 * mm, page_w - 18 * mm, 13 * mm)
        canvas.setFillColor(MUTED)
        canvas.setFont('Helvetica', 6.8)
        canvas.drawString(18 * mm, 9 * mm, DISCLAIMER)
        canvas.drawString(18 * mm, 6 * mm, f'{doc_label} · {DOC_VERSION}')
        canvas.setFont('Helvetica-Bold', 7.2)
        canvas.drawRightString(page_w - 18 * mm, 7.5 * mm, f'Page {canvas.getPageNumber()}')
        canvas.restoreState()
    return _draw


def section_bar(label):
    t = Table([[Paragraph(label, styles['DDASection'])]], colWidths=[174 * mm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), NAVY),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    return t


def doc_template(filename, title_text, doc_label):
    path = os.path.join(OUT_DIR, filename)
    return SimpleDocTemplate(
        path, pagesize=A4,
        leftMargin=18 * mm, rightMargin=18 * mm,
        topMargin=22 * mm, bottomMargin=18 * mm,
        title=f'DDA — {title_text}', author='Darius Digital Academy'
    ), make_header_footer(title_text, doc_label)


# ==========================================================================
# DOCUMENT 1 — Checklist avant une décision
# ==========================================================================
CHECKLIST_SECTIONS = [
    ("1 · Contexte du marché", [
        "J'ai identifié s'il y a une tendance claire ou si le marché évolue sans direction nette.",
        "Je sais précisément quelle zone de prix ou quel niveau m'intéresse, et pourquoi.",
    ]),
    ("2 · Mon scénario", [
        "Mon hypothèse tient en une phrase claire, que je peux expliquer à quelqu'un d'autre.",
        "Je sais exactement ce qui doit se produire pour que ce scénario se réalise.",
    ]),
    ("3 · Éléments de confirmation", [
        "J'ai au moins un élément concret qui soutient ce scénario — pas seulement une intuition.",
        "Je n'anticipe pas un mouvement qui n'a pas encore commencé à se confirmer.",
    ]),
    ("4 · Invalidation", [
        "J'ai défini, avant d'agir, le niveau ou la condition qui rendrait mon scénario faux.",
        "Je sais déjà ce que je ferai si cette condition d'invalidation survient.",
    ]),
    ("5 · Risque", [
        "Le risque que j'accepte sur cette décision est défini avant d'agir, pas après.",
        "Je peux assumer le pire scénario sans que cela remette en cause ma méthode.",
    ]),
    ("6 · État émotionnel", [
        "Je ne cherche pas à compenser une décision précédente ou un résultat qui m'a marqué.",
        "Je suis calme : aucune urgence ni pression extérieure ne dicte ce choix.",
    ]),
    ("7 · Conditions de non-action", [
        "Si une seule case ci-dessus n'est pas cochée honnêtement, j'accepte de ne rien faire.",
        "Attendre est une décision à part entière — jamais un échec ou un retard.",
    ]),
]


def build_checklist():
    doc, header_footer = doc_template(
        'checklist-avant-decision.pdf',
        'Checklist avant une décision',
        'Outil DDA Free'
    )
    story = []
    story.append(Paragraph('Checklist avant une décision', styles['DDATitle']))
    story.append(Paragraph(
        "Sept vérifications à parcourir avant toute décision sur un marché. Imprime cette page "
        "et reprends-la à chaque session — l'objectif n'est pas d'agir plus souvent, mais de "
        "n'agir qu'une fois le processus réellement respecté.",
        styles['DDASubtitle']
    ))

    for heading, items in CHECKLIST_SECTIONS:
        rows = []
        for item in items:
            rows.append([Checkbox(), Paragraph(item, styles['DDACheck'])])
        block = Table(rows, colWidths=[7 * mm, 167 * mm])
        block.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (0, -1), 0),
        ]))
        story.append(KeepTogether([section_bar(heading), Spacer(1, 3), block, Spacer(1, 6)]))

    story.append(Spacer(1, 2))
    story.append(section_bar('Décision finale'))
    decision_rows = [
        [Checkbox(), Paragraph("<b>J'agis</b> — les sept sections ci-dessus sont honnêtement cochées.", styles['DDACheck'])],
        [Checkbox(), Paragraph("<b>J'attends</b> — au moins une section reste incomplète, et c'est la bonne décision pour l'instant.", styles['DDACheck'])],
    ]
    dtab = Table(decision_rows, colWidths=[7 * mm, 167 * mm])
    dtab.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
    story.append(Spacer(1, 3))
    story.append(dtab)

    story.append(PageBreak())
    story.append(Paragraph('Notes de session', styles['DDATitle']))
    story.append(Paragraph(
        "Un espace libre pour noter ce que la checklist ne capture pas : ton ressenti, une "
        "observation à vérifier plus tard, ou ce que tu veux te rappeler avant la prochaine session.",
        styles['DDASubtitle']
    ))
    note_lines = [[Paragraph('&nbsp;', styles['DDABody'])] for _ in range(26)]
    notes = Table(note_lines, colWidths=[174 * mm], rowHeights=[7.2 * mm] * 26)
    notes.setStyle(TableStyle([
        ('LINEBELOW', (0, 0), (-1, -1), 0.6, LINE),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(Spacer(1, 3))
    story.append(notes)

    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)


# ==========================================================================
# DOCUMENT 2 — Glossaire des marchés
# ==========================================================================
# Each term: name, definition, explication, exemple, essentiel, erreur.
# Fields left as None are genuinely not useful for that term — quality over
# completeness, per the brief ("ne pas remplir inutilement").
GLOSSARY = [
    ("Fondamentaux du marché", [
        dict(name="Marché financier", definition="Un lieu (physique ou électronique) où des participants échangent des actifs à un prix déterminé par l'offre et la demande.",
             explication="Aucun acteur ne fixe seul le prix : il résulte de la rencontre entre ceux qui veulent acheter et ceux qui veulent vendre, à chaque instant.",
             exemple="Sur un marché d'actions, une entreprise cotée voit son prix bouger chaque fois qu'un ordre d'achat rencontre un ordre de vente.",
             essentiel="Le prix n'est jamais « juste » ou « faux » — il reflète un équilibre temporaire entre acheteurs et vendeurs.",
             erreur="Confondre le prix affiché avec une vérité objective, alors qu'il change dès que l'équilibre entre offre et demande change."),
        dict(name="Actif", definition="Ce qui s'échange sur un marché : une action, une devise, une matière première, une obligation, etc.",
             explication="Chaque actif a ses propres règles de cotation, ses horaires et ses acteurs dominants — on ne lit pas un marché d'actions comme un marché de devises.",
             exemple=None,
             essentiel="Apprendre un marché commence par savoir précisément quel actif on observe, et ce qui influence spécifiquement son prix.",
             erreur="Appliquer la même grille de lecture à tous les actifs sans tenir compte de leurs différences."),
    ]),
    ("Participants", [
        dict(name="Acheteur / Vendeur", definition="L'acheteur cherche à acquérir un actif ; le vendeur accepte de le céder, au prix où les deux se rencontrent.",
             explication="Un marché actif a toujours les deux : sans vendeur en face, un acheteur ne peut pas être exécuté, et inversement.",
             exemple="Si plus de participants veulent acheter que vendre à un prix donné, le prix a tendance à monter jusqu'à ce qu'un nouvel équilibre apparaisse.",
             essentiel="Pour chaque transaction, il y a toujours un acheteur et un vendeur qui acceptent le même prix — l'un n'a pas « raison » plus que l'autre au moment de l'échange.",
             erreur=None),
        dict(name="Teneur de marché (market maker)", definition="Un acteur qui propose en permanence un prix d'achat et un prix de vente, pour que d'autres participants puissent échanger plus facilement.",
             explication="Sa présence réduit l'écart entre le prix d'achat et de vente (voir « Spread ») et rend le marché plus fluide, surtout sur les actifs peu échangés.",
             exemple=None, essentiel="Un teneur de marché ne prédit rien : il facilite l'échange en se rémunérant sur l'écart qu'il propose.", erreur=None),
    ]),
    ("Prix et cotation", [
        dict(name="Cours / Cotation", definition="Le prix auquel un actif s'échange à un instant donné, tel qu'affiché par la plateforme ou la bourse.",
             explication="Un cours évolue en continu pendant les heures de marché ; en dehors, il reste figé au dernier échange réalisé.",
             exemple=None, essentiel="Un cours est une photo d'un instant précis, pas une prévision de ce qui va suivre.", erreur="Croire qu'un cours affiché restera stable, alors qu'il peut changer dès la transaction suivante."),
        dict(name="Spread", definition="L'écart entre le meilleur prix auquel on peut acheter (ask) et le meilleur prix auquel on peut vendre (bid) un actif au même instant.",
             explication="Plus un actif est échangé activement, plus ce coût implicite tend à être faible ; sur un actif peu liquide, il peut être nettement plus large.",
             exemple="Si le prix d'achat affiché est 100,2 et le prix de vente 100,0, le spread est de 0,2 — un coût immédiat pour qui entre puis ressort sans attendre.",
             essentiel="Le spread est un coût réel de l'échange, même quand le prix de l'actif ne bouge pas.",
             erreur="Ignorer le spread dans son raisonnement, en particulier sur des actifs peu échangés où il peut être significatif.", illustration='spread'),
    ]),
    ("Liquidité", [
        dict(name="Liquidité", definition="La facilité avec laquelle un actif peut être acheté ou vendu rapidement, sans faire bouger fortement son prix.",
             explication="Un marché liquide absorbe de nombreux ordres sans à-coups ; un marché peu liquide peut voir son prix sauter fortement sur un ordre de taille modeste.",
             exemple="Deux actifs peuvent sembler similaires, mais si l'un échange un volume bien plus faible que l'autre, un même ordre y aura un impact de prix bien plus marqué.",
             essentiel="La liquidité n'est pas une caractéristique fixe : elle varie selon l'heure, l'actualité et l'actif observé.",
             erreur="Supposer qu'un actif sera toujours aussi facile à échanger qu'au moment où on l'a observé.", illustration='liquidite'),
    ]),
    ("Volatilité", [
        dict(name="Volatilité", definition="L'amplitude et le rythme des variations de prix observées sur une période, sans indication sur leur direction future.",
             explication="Une volatilité élevée signifie des mouvements plus amples dans les deux sens — ce n'est ni positif ni négatif en soi, c'est une mesure d'amplitude.",
             exemple="Un actif qui varie de ±0,2 % par jour en moyenne a une volatilité bien plus faible qu'un actif qui varie de ±3 % — sans que l'un soit « meilleur » que l'autre.",
             essentiel="La volatilité mesure l'ampleur du mouvement, jamais sa direction ni sa probabilité de continuer.",
             erreur="Confondre « c'est volatil » avec « ça va monter » ou « ça va baisser » — la volatilité ne dit rien sur le sens."),
    ]),
    ("Ordres", [
        dict(name="Ordre au marché", definition="Un ordre exécuté immédiatement au meilleur prix disponible, sans fixer de prix précis à l'avance.",
             explication="Il garantit l'exécution rapide, mais pas le prix exact obtenu — surtout utile quand la vitesse compte plus que le prix précis.",
             exemple=None, essentiel="La rapidité d'exécution a un prix : celui de ne pas contrôler exactement le niveau obtenu.", erreur=None),
        dict(name="Ordre à cours limité (limite)", definition="Un ordre qui ne s'exécute qu'au prix choisi à l'avance, ou à un prix plus favorable — jamais moins bon.",
             explication="Il donne le contrôle du prix, au risque de ne jamais être exécuté si le marché n'atteint pas ce niveau.",
             exemple=None, essentiel="Un ordre limite protège le prix d'entrée, pas la garantie d'être exécuté.", erreur=None),
        dict(name="Ordre stop", definition="Un ordre qui se déclenche seulement si le prix atteint un niveau défini à l'avance, dans le but de sortir ou de limiter une perte.",
             explication="Il matérialise par avance la condition d'invalidation d'un scénario (voir « Invalidation ») plutôt que de la décider dans l'instant.",
             exemple=None, essentiel="Un stop défini à l'avance retire la décision du moment où l'émotion est la plus forte.", erreur="Déplacer son stop après coup pour éviter qu'il se déclenche — cela annule l'intérêt de l'avoir fixé à l'avance."),
    ]),
    ("Risque", [
        dict(name="Risque", definition="La part d'incertitude et de perte potentielle inhérente à toute décision sur un marché, à accepter et dimensionner avant d'agir.",
             explication="Le risque ne se supprime jamais complètement : il se définit, se limite et s'accepte consciemment avant toute décision.",
             exemple=None, essentiel="Décider sans avoir défini le risque accepté revient à laisser le marché décider à ta place.", erreur="Ne penser au risque qu'après coup, une fois la décision déjà prise."),
        dict(name="Ratio risque/potentiel", definition="Une mise en perspective, avant d'agir, entre ce qu'on accepte de risquer et ce que le scénario envisagé pourrait raisonnablement apporter s'il se réalise.",
             explication="C'est un outil de planification, pas une formule magique : il aide à refuser les décisions où le risque accepté est disproportionné par rapport au scénario envisagé.",
             exemple=None, essentiel="Ce ratio aide à comparer des décisions entre elles — il ne garantit jamais qu'un scénario se réalisera.", erreur="Présenter ce ratio comme une prédiction de résultat plutôt que comme un outil de comparaison avant d'agir."),
    ]),
    ("Analyse technique", [
        dict(name="Support", definition="Une zone de prix où, par le passé, la baisse s'est arrêtée ou a ralenti — une zone surveillée, pas une garantie.",
             explication="Un support n'est pas une ligne magique : c'est une zone où l'intérêt des acheteurs s'est déjà manifesté, ce qui ne garantit pas qu'il se reproduira.",
             exemple=None, essentiel="Un support est une zone à surveiller, jamais un plancher garanti.", erreur="Traiter un support comme une certitude plutôt que comme une hypothèse à confirmer."),
        dict(name="Résistance", definition="Une zone de prix où, par le passé, la hausse s'est arrêtée ou a ralenti — le symétrique du support.",
             explication="Comme le support, elle indique un comportement passé des participants, pas un plafond certain pour l'avenir.",
             exemple=None, essentiel="Une résistance franchie peut ensuite devenir un support — les deux notions sont dynamiques, pas figées.", erreur=None),
        dict(name="Tendance", definition="La direction générale suivie par le prix sur une période donnée : haussière, baissière, ou absence de direction nette (range).",
             explication="Une tendance décrit un comportement observé dans le passé ; elle ne garantit jamais sa propre continuation.",
             exemple=None, essentiel="« La tendance est ton amie » ne veut pas dire « la tendance ne s'arrête jamais » — elle s'arrête toujours, un jour.", erreur="Supposer qu'une tendance en cours va nécessairement continuer."),
    ]),
    ("Gestion de position", [
        dict(name="Taille de position", definition="La part de ses moyens engagée sur une décision donnée, dimensionnée en fonction du risque accepté — jamais au hasard.",
             explication="Une même conviction peut justifier des tailles très différentes selon le risque que l'on a défini à l'avance pour cette décision précise.",
             exemple=None, essentiel="La taille se décide avant d'agir, en fonction du risque défini — jamais après, sous le coup de l'émotion.", erreur="Augmenter la taille d'une décision après une perte, pour « se refaire » plus vite."),
        dict(name="Invalidation", definition="La condition, définie avant d'agir, qui indique qu'un scénario n'est plus valable et qu'il faut en sortir.",
             explication="Elle transforme une décision incertaine en une décision encadrée : on sait, avant même d'agir, ce qui signifierait « je me suis trompé sur ce scénario précis ».",
             exemple=None, essentiel="Sans invalidation définie à l'avance, il n'y a pas de méthode — seulement de l'espoir.", erreur="Repousser sans cesse son niveau d'invalidation plutôt que d'accepter que le scénario initial ne se réalise pas."),
    ]),
]


class SpreadDiagram(Flowable):
    """Generic bid/ask illustration — no real instrument, no real price."""
    def __init__(self, width=168 * mm, height=22 * mm):
        super().__init__()
        self.width = width
        self.height = height

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        mid_y = h / 2
        c.setStrokeColor(LINE)
        c.setLineWidth(1)
        c.line(10, mid_y, w - 10, mid_y)
        bid_x, ask_x = w * 0.38, w * 0.58
        for x, label, col in [(bid_x, 'Bid (achat) — 100,0', NAVY_2), (ask_x, 'Ask (vente) — 100,2', GOLD)]:
            c.setStrokeColor(col)
            c.setLineWidth(2.4)
            c.line(x, mid_y - 5, x, mid_y + 5)
        c.setStrokeColor(MUTED)
        c.setLineWidth(0.8)
        c.line(bid_x, mid_y + 7, ask_x, mid_y + 7)
        c.setFillColor(MUTED)
        c.setFont('Helvetica', 7)
        c.drawCentredString((bid_x + ask_x) / 2, mid_y + 9, 'spread = 0,2 (exemple illustratif)')
        c.setFont('Helvetica-Bold', 7.5)
        c.setFillColor(NAVY_2)
        c.drawCentredString(bid_x, mid_y - 12, 'Bid 100,0')
        c.setFillColor(GOLD)
        c.drawCentredString(ask_x, mid_y - 12, 'Ask 100,2')


class LiquidityDiagram(Flowable):
    """Generic depth illustration — relative bar heights, no real market data."""
    def __init__(self, width=168 * mm, height=26 * mm):
        super().__init__()
        self.width = width
        self.height = height

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        base = 4
        groups = [('Actif A — liquidité élevée', [16, 20, 22, 19, 15], NAVY_2),
                  ('Actif B — liquidité faible', [6, 9, 7, 5, 8], GOLD)]
        gx = 14
        for label, bars, col in groups:
            c.setFillColor(col)
            for i, bh in enumerate(bars):
                c.rect(gx + i * 7, base, 5, bh, fill=1, stroke=0)
            c.setFillColor(MUTED)
            c.setFont('Helvetica', 7)
            c.drawString(gx, h - 4, label)
            gx += 95


def build_glossary():
    doc, header_footer = doc_template(
        'glossaire-marches.pdf',
        'Glossaire des marchés',
        'Guide de référence DDA'
    )
    story = []
    story.append(Paragraph('Glossaire des marchés', styles['DDATitle']))
    story.append(Paragraph(
        "Un guide de référence organisé par thème, à garder sous la main pendant tes premières "
        "leçons. Chaque terme est expliqué simplement, avec un exemple et l'erreur la plus "
        "fréquente à éviter — aucun exemple chiffré ci-dessous ne décrit un marché réel.",
        styles['DDASubtitle']
    ))

    # Table of contents
    story.append(section_bar('Sommaire'))
    story.append(Spacer(1, 4))
    toc_rows = [[Paragraph(f'{i+1}. {cat}', styles['DDATOC'])] for i, (cat, _) in enumerate(GLOSSARY)]
    toc = Table(toc_rows, colWidths=[174 * mm])
    toc.setStyle(TableStyle([('TOPPADDING', (0, 0), (-1, -1), 1), ('BOTTOMPADDING', (0, 0), (-1, -1), 1)]))
    story.append(toc)
    story.append(PageBreak())

    for idx, (category, terms) in enumerate(GLOSSARY):
        story.append(section_bar(f'{idx+1} · {category}'))
        story.append(Spacer(1, 6))
        for term in terms:
            block = [Paragraph(term['name'], styles['DDATermName']), Spacer(1, 2)]
            block.append(Paragraph(f"<b>Définition — </b>{term['definition']}", styles['DDABody']))
            block.append(Paragraph(f"<b>Pour bien comprendre — </b>{term['explication']}", styles['DDABodySmall']))
            if term.get('exemple'):
                block.append(Paragraph(f"<b>Exemple (illustratif) — </b>{term['exemple']}", styles['DDABodySmall']))
            if term.get('illustration') == 'spread':
                block.append(Spacer(1, 3))
                block.append(SpreadDiagram())
            if term.get('illustration') == 'liquidite':
                block.append(Spacer(1, 3))
                block.append(LiquidityDiagram())
            block.append(Spacer(1, 2))
            essentiel_row = [Paragraph(f"<b>À retenir :</b> {term['essentiel']}", styles['DDABodySmall'])]
            if term.get('erreur'):
                essentiel_row.append(Paragraph(f"<b>Erreur fréquente :</b> {term['erreur']}", styles['DDABodySmall']))
            tbl = Table([[p] for p in essentiel_row], colWidths=[166 * mm])
            tbl.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), IVORY),
                ('BOX', (0, 0), (-1, -1), 0.6, GOLD_SOFT),
                ('LEFTPADDING', (0, 0), (-1, -1), 6), ('RIGHTPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ]))
            block.append(tbl)
            block.append(Spacer(1, 8))
            story.append(KeepTogether(block))
        story.append(Spacer(1, 4))

    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)


# ==========================================================================
# DOCUMENT 3 — Journal de trading (Excel)
# ==========================================================================
def build_journal():
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    from openpyxl.worksheet.table import Table as XLTable, TableStyleInfo
    from openpyxl.formatting.rule import FormulaRule
    from openpyxl.drawing.image import Image as XLImage

    def place_logo(ws, anchor='A1', size=28):
        if not os.path.exists(LOGO_PATH):
            return
        img = XLImage(LOGO_PATH)
        img.width = img.height = size
        ws.add_image(img, anchor)

    NAVY_HEX, GOLD_HEX, IVORY_HEX, IVORY2_HEX = '061B47', 'F0A934', 'F6F3EC', 'ECE6D6'

    wb = openpyxl.Workbook()

    # ---- Sheet 1: Instructions ------------------------------------------
    ws_i = wb.active
    ws_i.title = 'Instructions'
    ws_i.sheet_view.showGridLines = False
    ws_i.column_dimensions['A'].width = 4
    ws_i.column_dimensions['B'].width = 84
    ws_i.page_setup.fitToWidth = 1
    ws_i.page_setup.fitToHeight = 0
    ws_i.sheet_properties.pageSetUpPr.fitToPage = True

    def band(ws, row, text, height=26, size=16):
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
        c = ws.cell(row=row, column=1, value=text)
        c.font = Font(name='Calibri', bold=True, size=size, color='FFFFFF')
        c.fill = PatternFill('solid', fgColor=NAVY_HEX)
        c.alignment = Alignment(vertical='center', horizontal='left', indent=6)
        ws.row_dimensions[row].height = height
        place_logo(ws, f'A{row}', size=24)

    def gold_rule(row):
        for col in (1, 2):
            ws_i.cell(row=row, column=col).fill = PatternFill('solid', fgColor=GOLD_HEX)
        ws_i.row_dimensions[row].height = 3

    band(ws_i, 1, 'DARIUS DIGITAL ACADEMY — JOURNAL DE TRADING', 30, 15)
    gold_rule(2)
    ws_i.cell(row=3, column=2, value="Modèle officiel · reproduit les champs exacts du Journal DDA en ligne (academy.html, vue Journal)").font = Font(italic=True, color='5B6B7E', size=10)

    body_font = Font(size=10.5, color='122F48')
    bold_font = Font(size=10.5, bold=True, color='061B47')
    instructions = [
        ("Pourquoi ce journal", None),
        (None, "Documenter une décision — avant, pendant, après — construit une méthode. Ce journal ne calcule et "
               "n'affiche aucun gain ni perte chiffrés : ce choix est délibéré. L'objectif est d'observer ton "
               "processus, pas de suivre une performance."),
        ("Comment remplir une ligne", None),
        (None, "1. Avant d'agir : renseigne Date, Marché, Contexte et Scénario envisagé."),
        (None, "2. Pendant : note le Processus suivi (ta checklist, ta méthode) et la Décision prise."),
        (None, "3. Après, sans délai : renseigne le Résultat ou l'issue en mots, jamais en montant chiffré."),
        (None, "4. Termine par ce qui a été bien fait et ce qui doit être amélioré — la partie la plus utile du journal."),
        ("Utiliser les filtres", None),
        (None, "L'onglet « Journal » est un tableau Excel structuré : clique la flèche de chaque en-tête pour filtrer "
               "ou trier (par marché, par date...). Les nouvelles lignes ajoutées sous le tableau en héritent "
               "automatiquement de la mise en forme."),
        ("Lignes déjà en forme", None),
        (None, "La ligne en exemple (fond ivoire) montre le niveau de détail attendu. Les lignes suivantes, vierges, "
               "sont prêtes à être remplies — ajoutes-en autant que nécessaire en bas du tableau."),
        ("Bilan périodique", None),
        (None, "L'onglet « Bilan » propose une relecture qualitative régulière (hebdomadaire ou mensuelle) de ce "
               "journal — toujours sans aucun chiffre de gain ou de perte."),
    ]
    r = 5
    for heading, text in instructions:
        if heading:
            ws_i.cell(row=r, column=2, value=heading).font = bold_font
            r += 1
        if text:
            cell = ws_i.cell(row=r, column=2, value=text)
            cell.font = body_font
            cell.alignment = Alignment(wrap_text=True, vertical='top')
            # ~84 chars/line at this column width and font size; size the row
            # for the number of lines the text will actually wrap to, with a
            # one-line margin, so nothing gets visually clipped on screen or
            # when printed at this fixed row height.
            est_lines = max(1, -(-len(text) // 84))
            ws_i.row_dimensions[r].height = 16 * (est_lines + 1)
            r += 1
        r += 1

    # ---- Sheet 2: Journal -------------------------------------------------
    ws = wb.create_sheet('Journal')
    ws.sheet_view.showGridLines = False
    headers = [
        'Date', 'Marché ou instrument', 'Contexte (avant)', 'Scénario envisagé (avant)',
        'Processus suivi (pendant)', 'Décision prise (pendant)',
        "Résultat ou issue (après, sans chiffrer un gain ou une perte)",
        'Ce qui a été bien fait', 'Ce qui doit être amélioré', 'Note personnelle'
    ]
    widths = [12, 20, 30, 30, 28, 26, 34, 26, 26, 26]

    ws.merge_cells('A1:J1')
    title_cell = ws.cell(row=1, column=1, value='DARIUS DIGITAL ACADEMY — JOURNAL DE TRADING')
    title_cell.font = Font(bold=True, size=14, color='FFFFFF')
    title_cell.fill = PatternFill('solid', fgColor=NAVY_HEX)
    title_cell.alignment = Alignment(vertical='center', horizontal='left', indent=6)
    ws.row_dimensions[1].height = 26
    place_logo(ws, 'A1', size=20)

    ws.merge_cells('A2:J2')
    sub = ws.cell(row=2, column=1, value="Une ligne = une décision documentée. Voir l'onglet Instructions avant de commencer.")
    sub.font = Font(italic=True, size=9.5, color='5B6B7E')
    ws.row_dimensions[2].height = 16

    header_row = 3
    for col, title in enumerate(headers, start=1):
        c = ws.cell(row=header_row, column=col, value=title)
        c.font = Font(bold=True, size=10, color=NAVY_HEX)
        c.fill = PatternFill('solid', fgColor=GOLD_HEX)
        c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center')
        ws.column_dimensions[get_column_letter(col)].width = widths[col - 1]
    ws.row_dimensions[header_row].height = 34

    example_row = header_row + 1
    example = [
        '2026-11-14', 'EUR/USD', 'Range serré depuis trois séances, volume faible.',
        'Cassure possible si le volume revient — pas de position avant confirmation.',
        'Checklist DDA Free suivie avant toute décision.',
        "Décision d'attendre une confirmation plutôt que d'anticiper.",
        "Pas d'entrée prise ; le marché est resté dans le range comme observé.",
        'Patience, aucune décision impulsive.',
        'Documenter le niveau de range exact pour la prochaine observation.',
        "Entrée d'exemple — remplace cette ligne par ta propre observation.",
    ]
    for col, value in enumerate(example, start=1):
        c = ws.cell(row=example_row, column=col, value=value)
        c.fill = PatternFill('solid', fgColor=IVORY_HEX)
        c.font = Font(size=9.5, italic=True, color='5B6B7E')
        c.alignment = Alignment(wrap_text=True, vertical='top')
    ws.row_dimensions[example_row].height = 46

    blank_rows = 20
    thin = Side(style='thin', color='CFD8E3')
    for i in range(blank_rows):
        row = example_row + 1 + i
        for col in range(1, 11):
            c = ws.cell(row=row, column=col)
            c.border = Border(left=thin, right=thin, top=thin, bottom=thin)
            c.alignment = Alignment(wrap_text=True, vertical='top')
        ws.row_dimensions[row].height = 28

    last_row = example_row + blank_rows
    ref = f'A{header_row}:J{last_row}'
    table = XLTable(displayName='JournalDDA', ref=ref)
    table.tableStyleInfo = TableStyleInfo(name='TableStyleMedium2', showRowStripes=True, showFirstColumn=False)
    ws.add_table(table)

    ws.page_setup.orientation = 'landscape'
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_area = f'A1:J{last_row}'
    ws.print_title_rows = f'{header_row}:{header_row}'

    # Conditional formatting: once a row's Date cell is filled in, highlight
    # the whole row with a soft confirmation tint -- a simple, honest way to
    # see completed entries apart from still-blank ready rows (no financial
    # value is read or implied by this rule).
    highlight_fill = PatternFill('solid', fgColor='E9F3EC')
    data_range = f'A{example_row + 1}:J{last_row}'
    ws.conditional_formatting.add(
        data_range,
        FormulaRule(formula=[f'$A{example_row + 1}<>""'], fill=highlight_fill)
    )

    ws.freeze_panes = f'A{example_row + 1}'

    # ---- Sheet 3: Bilan (qualitative periodic review, no figures) --------
    ws_b = wb.create_sheet('Bilan')
    ws_b.sheet_view.showGridLines = False
    ws_b.column_dimensions['A'].width = 4
    ws_b.column_dimensions['B'].width = 60
    ws_b.column_dimensions['C'].width = 46
    ws_b.page_setup.fitToWidth = 1
    ws_b.page_setup.fitToHeight = 0
    ws_b.sheet_properties.pageSetUpPr.fitToPage = True

    ws_b.merge_cells('A1:C1')
    t = ws_b.cell(row=1, column=1, value='BILAN PÉRIODIQUE — PROCESSUS, PAS PERFORMANCE')
    t.font = Font(bold=True, size=14, color='FFFFFF')
    t.fill = PatternFill('solid', fgColor=NAVY_HEX)
    t.alignment = Alignment(vertical='center', horizontal='left', indent=6)
    ws_b.row_dimensions[1].height = 26
    place_logo(ws_b, 'A1', size=20)

    intro_b = ws_b.cell(row=2, column=1, value="À compléter chaque semaine ou chaque mois, en te relisant dans l'onglet Journal. "
                                                "Aucune question ci-dessous ne porte sur un gain ou une perte chiffrés.")
    ws_b.merge_cells('A2:C2')
    intro_b.alignment = Alignment(wrap_text=True, vertical='top', indent=1)
    ws_b.row_dimensions[2].height = 42

    questions = [
        "Combien de décisions ai-je documentées sur cette période ?",
        "Dans combien de cas ai-je suivi ma checklist avant d'agir ?",
        "Quelle erreur revient le plus souvent dans mes observations ?",
        "Dans quelle situation ai-je le mieux respecté mon processus ?",
        "Qu'est-ce qui a le plus perturbé mon état émotionnel sur cette période ?",
        "Quelle est la prochaine amélioration concrète à apporter à mon processus ?",
    ]
    r = 4
    ws_b.cell(row=r, column=2, value='Question').font = Font(bold=True, color=NAVY_HEX)
    ws_b.cell(row=r, column=3, value='Ma réponse').font = Font(bold=True, color=NAVY_HEX)
    for col in (2, 3):
        ws_b.cell(row=r, column=col).fill = PatternFill('solid', fgColor=GOLD_HEX)
    ws_b.row_dimensions[r].height = 18
    r += 1
    for q in questions:
        qc = ws_b.cell(row=r, column=2, value=q)
        qc.alignment = Alignment(wrap_text=True, vertical='top')
        qc.font = Font(size=10.5)
        ac = ws_b.cell(row=r, column=3)
        ac.border = Border(left=thin, right=thin, top=thin, bottom=thin)
        ws_b.row_dimensions[r].height = 36
        r += 1

    wb.save(os.path.join(OUT_DIR, 'journal-de-trading-template.xlsx'))


if __name__ == '__main__':
    os.makedirs(OUT_DIR, exist_ok=True)
    build_checklist()
    build_glossary()
    build_journal()
    print('Generated: checklist-avant-decision.pdf, glossaire-marches.pdf, journal-de-trading-template.xlsx')
