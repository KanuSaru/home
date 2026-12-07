"""Builds both CV PDFs (research and industry) into public/cv/.

The text lives here; edit it and run:
    python3 -m venv /tmp/cv-venv && /tmp/cv-venv/bin/pip install reportlab
    /tmp/cv-venv/bin/python scripts/cv.py            # add <out-dir> to write elsewhere
Needs the Liberation Serif fonts: found on the system, or point CV_FONTS at their folder.
Both CVs should stay at two pages: check the page count it prints.
"""
import glob
import os
import sys
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                                HRFlowable)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.fonts import addMapping



def font_dir():
    if os.environ.get("CV_FONTS"):
        return os.environ["CV_FONTS"]
    for root in ("/usr/share/fonts", "/run/host/usr/share/fonts", "/run/host/var/lib/flatpak/runtime",
                 "/var/lib/flatpak/runtime", os.path.expanduser("~/.local/share/fonts")):
        hits = sorted(glob.glob(f"{root}/**/LiberationSerif-Regular.ttf", recursive=True))
        if hits:
            return os.path.dirname(hits[-1])
    sys.exit("Liberation Serif not found: set CV_FONTS to the folder with LiberationSerif-*.ttf")


FD = font_dir() + "/"
for name, f in [("Serif", "Regular"), ("Serif-Bold", "Bold"), ("Serif-Italic", "Italic"), ("Serif-BoldItalic", "BoldItalic")]:
    pdfmetrics.registerFont(TTFont(name, FD + f"LiberationSerif-{f}.ttf"))
addMapping("Serif", 0, 0, "Serif"); addMapping("Serif", 1, 0, "Serif-Bold")
addMapping("Serif", 0, 1, "Serif-Italic"); addMapping("Serif", 1, 1, "Serif-BoldItalic")

NAME = ParagraphStyle("name", fontName="Serif-Bold", fontSize=22, leading=24, alignment=TA_CENTER)
CONTACT = ParagraphStyle("contact", fontName="Serif", fontSize=10.5, leading=13.5, alignment=TA_CENTER)
SECTION = ParagraphStyle("section", fontName="Serif-Bold", fontSize=12.5, leading=15, keepWithNext=1)
BODY = ParagraphStyle("body", fontName="Serif", fontSize=10.5, leading=13.1)
RIGHT = ParagraphStyle("right", parent=BODY, alignment=TA_RIGHT)
BULLET = ParagraphStyle("bullet", parent=BODY, leftIndent=14, bulletIndent=0, bulletFontName="Serif", bulletFontSize=10.5)
W = 512


def header(links):
    out = [Paragraph("Erick Donado", NAME), Spacer(1, 5),
           Paragraph("Barranquilla, Colombia • hello@erickdonado.com", CONTACT)]
    out.append(Paragraph(" • ".join(f'<link href="{u}">{t}</link>' for t, u in links), CONTACT))
    out.append(Spacer(1, 6))
    return out


def section(title):
    hr = HRFlowable(width="100%", thickness=0.7, color="black", spaceBefore=1, spaceAfter=4)
    hr.keepWithNext = 1
    return [Spacer(1, 3), Paragraph(title, SECTION), hr]


def row(left, right, left_style="b"):
    l = f"<b>{left}</b>" if left_style == "b" else f"<i>{left}</i>"
    t = Table([[Paragraph(l, BODY), Paragraph(right, RIGHT)]], colWidths=[358.4, W - 358.4])
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                           ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    t.keepWithNext = 1
    return t


def bullets(items):
    return [Spacer(1, 1)] + [Paragraph(i, BULLET, bulletText="•") for i in items]


def entry(org, where, role, when, items, role_style="i"):
    return [row(org, where), row(role, when, role_style), *bullets(items), Spacer(1, 3)]


# ---------- shared content ----------
UNI = "Simón Bolívar University"
BQ = "Barranquilla, Colombia"
STUDY = "2023 - Expected Dec 2027"
EDU_ITEMS = [
    "Cumulative GPA: <b>4.05 / 5.00</b>. Honor Roll, <b>Undergraduate Research Excellence Award</b> (Elite category), 2025-2, 2026-1 and 2026-2.",
    "2nd place, Integrative Projects Fair (2023).",
]
COIL = "International COIL project with the University of Cádiz (Spain) on data engineering for the SDGs (2025)."

UNET = ("{verb} U-Net models for automated breast cancer segmentation in ultrasound images; on a held-out test set, "
        "raised Dice from 0.65 to <b>0.79</b>, on par with an nnU-Net baseline (0.77). {pub}")
C_FW = "Implemented a machine learning framework from scratch in C to study model training at a low level."
BIAS_R = ("Evaluating intersectional racial and gender bias in LLMs toward the Afro-Colombian community with an "
          "open, reproducible audit of paired prompts (first run: gpt-oss-120b).")
BIAS_I = ("Built an open, tested audit (Python, CI, Docker) of racial and gender bias in LLMs toward Afro-Colombian "
          "people, using paired prompts; first run on gpt-oss-120b.")

IEEE_CIS = ("IEEE Computational Intelligence Society", BQ, "Student Branch Chapter President", "September 2024 - 2025", [
    "Led and coordinated a team of 5+ members to organize events, workshops, and seminars on AI and computational intelligence.",
    "Increased chapter membership by 30% through outreach initiatives, and organized a workshop on AI-driven models with over 50 participants.",
    "Fostered collaboration between universities and industry, and secured sponsorship to fund technical resources and guest speakers.",
])
IEEE_CS = ("IEEE Computer Society, Simón Bolívar University Chapter", BQ,
           "Competitive Programming Instructor &amp; Workshop Speaker", "April - October 2024", [
    "Taught 27 weekly 4-hour sessions (108 hours) on competitive programming, data structures, and algorithms to prepare the Byte2Solution programming team for IEEEXtreme 18.0.",
    "Led the hands-on workshop Data Analysis and Visualization with Python (May 2024).",
    "Invited speaker at the launch of the IEEE Computer Society and RAS chapters at UNITECNAR, Cartagena (Oct 2024), on the evolution of AI and its impact on competitive programming.",
])
VOLUNTEER = ("Community Volunteering", BQ, "Volunteer &amp; Event Staff", "2024", [
    "Volunteer, Hacktoberfest Barranquilla 2024 (Caribe Dev, IEEE Student Branch Universidad del Norte).",
    "Logistics team, IX International Meeting on Artificial Intelligence, Simón Bolívar University.",
])
CHICO = ("Chico Vence Academy", BQ, "STEM &amp; Language Instructor", "2024 – Present", [
    "Taught Mathematics, Geometry, Statistics, Physics, English, and Programming from 4th grade to master's level, with tailored strategies for students with special learning needs (ADHD, ASD).",
    "Mentored and tutored over 1,000 students, achieving a near 100% course pass rate; developed custom materials on logical reasoning, quantitative analysis, and programming.",
])
CAMFI = ("CAMFI, PIM-D", BQ, "Academic Tutor (Monitor)", "August 2023 – June 2025", [
    "Supported professors with course materials, assignments, and tutoring in algorithms and programming.",
])
CERTS = [
    "<b>Fundamentals of Generative AI</b> (75 hours, 3 ECTS), Universidad Internacional de La Rioja (UNIR), Spain, 2026; grade 9.9/10 (Outstanding). Prompt engineering, AI limitations, and ethics (bias, privacy, legal risks).",
    "<b>Certificate in Teaching Fundamentals</b> (120 hours), Department of Pedagogy, Simón Bolívar University, 2024.",
    "<b>IEEE Certification in Web Design and Development</b> (HTML, CSS, JavaScript, UX), 2025. IEEE Student Member.",
    "<b>NASA International Space Apps Challenge</b>: Global Nominee, 2025 (challenge “A World Away: Hunting for Exoplanets with AI”); participant again in 2026.",
    "<b>Google Developer Groups “Build with AI” Hackathon</b> (48 hours), Barranquilla, 2025.",
    "<b>IEEEXtreme 18.0</b> global programming competition (19,000+ participants), 2024.",
    "<b>Winner</b>, SolidWorks course competition, IEEE Student Branch, Universidad Autónoma del Caribe, May 2024.",
    "<b>University Leadership School</b> (4th edition) for student group leaders, Simón Bolívar University, 2024.",
]


def research():
    s = header([("erickdonado.com", "https://erickdonado.com"),
                ("linkedin.com/in/erickdonado", "https://linkedin.com/in/erickdonado"),
                ("github.com/KanuSaru", "https://github.com/KanuSaru"),
                ("ORCID 0009-0008-5752-3255", "https://orcid.org/0009-0008-5752-3255")])
    s += section("Education")
    s += (entry(UNI, BQ, "Systems Engineering", STUDY, EDU_ITEMS + [COIL]))
    s += section("Research Experience")
    s += (entry("Data Sciences Research Seedbed, Simón Bolívar University", BQ,
                   "Undergraduate Researcher (Advisor: Dr. Juan Carlos Calabria Sarmiento)", "2023 - Present", [
        UNET.format(verb="Developed", pub="Published as a book chapter and a journal article; presented at 5 national and international events."),
        C_FW, BIAS_R]))
    s += section("Publications")
    s += (bullets([
        "Donado-Fonseca, E. F. (2026). <i>Segmentación automatizada de cáncer de mama en imágenes de ultrasonidos mediante redes neuronales convolucionales</i> [Automated breast cancer segmentation in ultrasound images using convolutional neural networks]. <i>Publicaciones e Investigación</i>, UNAD (ISSN 1900-6608). https://doi.org/10.22490/25394088.10453",
        "Donado-Fonseca, E. F., González-Vásquez, M. A., Iglesias-Durán, Á. F., García-Londoño, A., &amp; Calabria-Sarmiento, J. C. (2024). <i>Segmentación automatizada del cáncer de mama en imágenes de ultrasonido usando modelos de aprendizaje profundo autoaprendientes</i> [Automated breast cancer segmentation in ultrasound images using self-learning deep learning models]. In <i>Conectando puntos: inteligencia artificial, datos y su impacto en la sostenibilidad</i> (pp. 75-84). Ediciones Universidad Simón Bolívar. ISBN 978-628-7533-84-4. https://doi.org/10.17081/r.book.2025.01.16118",
    ]))
    s += section("Conference Presentations")
    s += (bullets([
        "<i>Evaluation of Racial and Gender Bias in Large Language Models: Representation of the Afro-Colombian Community.</i> XI International Seminar on Engineering and Design, Simón Bolívar University (Oct 2026).",
        "<i>Rethinking Machine Learning from the Low Level: Implementing a Framework in C.</i> ACOFI 1st Regional Meeting on Research and Innovation in Engineering, Barranquilla (May 2026).",
        "<i>Automated Breast Cancer Segmentation in Ultrasound Images Using Deep Learning:</i> EIEI ACOFI / 5th Latin American Engineering Congress (CLADI), Cartagena (Sep 2025) • EXPOTECH UNAD International Congress, Bogotá (May 2025) • XXII RedCOLSI Atlántico Departmental Meeting (May 2025) • IX International Meeting on Artificial Intelligence, Simón Bolívar University (Sep 2024) • XVI RedCOLSI Regional Meeting (May 2024).",
    ]))
    s += section("Leadership, Teaching &amp; Activities")
    s += entry(*IEEE_CIS) + entry(*IEEE_CS) + entry(*VOLUNTEER)
    s += section("Teaching Experience")
    s += entry(*CHICO) + entry(*CAMFI)
    s += (entry("Learn ML", '<link href="https://erickdonado.com/learn/">erickdonado.com/learn</link>', "Author", "2026", [
        "Free, bilingual (English/Spanish) self-study route into machine learning, adapted from an open course: 5 phases and 73 curated resources in three priority levels, with self-checks and progress tracking."]))
    s += section("Certifications &amp; Competitions")
    s += (bullets(CERTS))
    s += section("Skills")
    s += (bullets([
        "<b>Programming:</b> Python, C, C++, SQL, JavaScript/TypeScript. <b>ML &amp; Backend:</b> PyTorch, TensorFlow, nnU-Net, OpenCV, Scikit-learn, FastAPI, Flask, PostgreSQL.",
        "<b>AI &amp; Data:</b> Medical image segmentation, LLM bias evaluation, reproducible experiments (Kaggle), data analysis (Pandas, Matplotlib).",
        "<b>Tools:</b> Git/GitHub, GitHub Actions, Docker, pytest, Jira, Postman. <b>Languages:</b> Spanish (Native), English (C1).",
        "<b>Leadership &amp; Teaching:</b> Team coordination, mentoring, public speaking, event planning, inclusive pedagogy.",
        "<b>Open source:</b> five packages on npm: dither-model (software 3D renderer for STL files, with mesh simplification), dither-moon (the Moon's real phase from NASA maps), dither-player, leave-a-mark (serverless guestbook) and still-breathing (link checker).",
    ]))
    return s


def industry():
    s = header([("erickdonado.com", "https://erickdonado.com"),
                ("linkedin.com/in/erickdonado", "https://linkedin.com/in/erickdonado"),
                ("github.com/KanuSaru", "https://github.com/KanuSaru")])
    s += section("Summary")
    s.append(Paragraph(
        "Systems Engineering student (GPA 4.05/5.00) who builds machine learning models in Python and C, ships tested, "
        "containerized FastAPI apps, and maintains five npm packages. Published researcher in medical-imaging AI, former "
        "IEEE student chapter president, and bilingual (English C1) STEM and programming instructor.", BODY))
    s += section("Technical Skills")
    s += (bullets([
        "<b>Languages:</b> Python, C, C++, SQL, JavaScript, TypeScript, HTML/CSS.",
        "<b>Machine Learning &amp; Data:</b> PyTorch, TensorFlow, Scikit-learn, OpenCV, Pandas, Matplotlib, Seaborn; CNNs/U-Net and nnU-Net for image segmentation, LLM evaluation, Kaggle.",
        "<b>Backend &amp; Web:</b> FastAPI, Flask, SQLAlchemy, PostgreSQL, SQLite, REST APIs, JWT, React, Next.js, Node.js/npm, Postman.",
        "<b>Cloud &amp; DevOps:</b> Docker, GitHub Actions, Render, Neon (Postgres), Cloudflare Workers and D1, GitHub Pages.",
        "<b>Testing &amp; Practices:</b> pytest, Playwright, Git/GitHub, Jira, agile. <b>Spoken:</b> Spanish (Native), English (C1).",
    ]))
    s += section("Experience")
    s += (entry("Data Sciences Research Seedbed, Simón Bolívar University", BQ, "Machine Learning Researcher", "2023 - Present", [
        UNET.format(verb="Built", pub="Published in a journal and a book chapter; 5 talks."),
        C_FW, BIAS_I]))
    s += entry(*CHICO) + entry(*CAMFI)
    s += section("Projects")
    s += (bullets([
        "<b>Frostvale SQL</b> (frostvale.erickdonado.com): yearly SQL competition: 15 challenges every December, live leaderboard, teams and classes; answers also checked on a hidden dataset, queries run in the browser. FastAPI and Postgres (Neon) on Render, GitHub Pages, bilingual.",
        "<b>alacena</b> (alacena.erickdonado.com): an LLM (Groq) writes recipes using only what's in your pantry, with the prompt built by the app. FastAPI, PostgreSQL, Docker, Render.",
        "<b>OTP Authentication API</b> (otp.erickdonado.com): emailed one-time codes, revocable JWT sessions, spoof-proof rate limits. FastAPI, SQLAlchemy, Docker, Playwright tests in CI.",
        "<b>render-proxy</b>: Cloudflare Worker serving my Render apps on erickdonado.com subdomains, with real visitor IPs.",
        "<b>Open-source npm libraries</b> (JavaScript; Web Components and React): <b>dither-model</b>, a software 3D renderer that draws any STL as 1-bit pixel art, with an STL parser, mesh simplification and a CLI; <b>dither-moon</b>, the Moon at its real phase from NASA lunar maps; <b>dither-player</b>, a music player with an audio visualizer.",
        "<b>leave-a-mark</b> (2026): serverless guestbook on Cloudflare Workers and D1, with Turnstile bot protection, rate limiting and signed-cookie admin sessions. <b>still-breathing</b>: dependency-free CLI link checker that opens a GitHub issue when links die.",
        "<b>Learn ML</b> (2026): free, bilingual self-study route into machine learning on my website: 5 phases, 73 curated resources, self-checks and progress tracking.",
        "<b>Personal website</b>: bilingual Next.js/TypeScript site with a software-rendered 3D scene, live API widgets, and a journal encrypted in the browser (AES-GCM); deployed with GitHub Actions.",
        "<b>Pink Panther</b> (NASA Space Apps 2026): interactive three.js 3D Earth that charts NASA Earth-science variables over time and tests whether trends are significant.",
        "<b>Living Dex Planner</b> (dex.erickdonado.com): plans Pokémon collection routes across game generations with PokéAPI.",
    ]))
    s += section("Education")
    s += (entry(UNI, BQ, "Systems Engineering", STUDY, EDU_ITEMS))
    s += section("Leadership &amp; Activities")
    s += entry(*IEEE_CIS) + entry(*IEEE_CS) + entry(*VOLUNTEER)
    s += section("Certifications, Competitions &amp; Publications")
    s += (bullets(CERTS + [
        "<b>Publications:</b> a journal article (UNAD, 2026) and a book chapter (2024) on deep learning for breast cancer segmentation."]))
    return s


def build(kind, story, out):
    doc = SimpleDocTemplate(out, pagesize=letter, leftMargin=44, rightMargin=44, topMargin=36, bottomMargin=28,
                            title=f"Erick Donado - CV ({kind})", author="Erick Fabián Donado Fonseca")
    doc.build(story)
    return doc.page


if __name__ == "__main__":
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "public", "cv")
    os.makedirs(d, exist_ok=True)
    for kind, story in (("Research", research()), ("Industry", industry())):
        out = os.path.join(d, f"Erick_Donado_CV_{kind}.pdf")
        print(f"{os.path.normpath(out)}: {build(kind, story, out)} pages")
