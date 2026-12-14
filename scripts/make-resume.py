"""Builds assets/resume.pdf, the starter resume served until one is uploaded in the admin."""
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate
import json, subprocess

data = json.loads(subprocess.check_output(["node", "--experimental-strip-types", "-e",
    "import('./src/lib/seed.ts').then(m => console.log(JSON.stringify(m.seed)))"]))
s = data["settings"]
ink, accent = HexColor("#17191c"), HexColor("#ab4300")
body = ParagraphStyle("b", fontName="Helvetica", fontSize=9.4, leading=12.4, textColor=ink, spaceAfter=2)
name = ParagraphStyle("n", parent=body, fontName="Helvetica-Bold", fontSize=20, leading=24)
head = ParagraphStyle("h", parent=body, fontName="Helvetica-Bold", fontSize=11, textColor=accent, spaceBefore=8)
bullet = ParagraphStyle("u", parent=body, leftIndent=10, bulletIndent=1)
esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;")
story = []
p = lambda t, st=body: story.append(Paragraph(t, st))
def section(title):
    p(title, head); story.append(HRFlowable(width="100%", thickness=0.6, color=accent, spaceAfter=4))
p(s["name"], name); p(esc(s["headline"]))
p(esc(f'{s["location"]} | {s["phone"]} | {s["email"]} | {s["github_url"]}'))
section("Professional Summary"); p(esc(" ".join(s["summary"].split("\n\n"))))
section("Technical Skills")
for g in data["skills"]: p(f'<b>{esc(g["name"])}:</b> {esc(g["items"])}')
section("Professional Experience")
for e in data["experience"]:
    p(f'<b>{esc(e["role"])}</b>, {esc(e["company"])} | November 2022 – August 2023')
    for b in e["bullets"]: story.append(Paragraph(esc(b), bullet, bulletText="•"))
section("Independent Project: 19-Module SOC Portfolio")
p(esc("200+ artifacts and 65+ evidence screenshots. " + s["portfolio_repo_url"]))
for pr in data["projects"]:
    if pr["category"] == "soc": story.append(Paragraph(f'<b>{esc(pr["title"])}:</b> {esc(pr["description"])}', bullet, bulletText="•"))
section("Certifications")
for c in data["certifications"]: p(esc(f'{c["title"]} ({c["issuer"]}): {c["date_label"]}'))
section("Education")
for e in data["education"]: p(esc(f'{e["qualification"]}, {e["institution"]}, {e["date_label"]}'))
section("Additional Learning"); p(esc(s["learning"]))
SimpleDocTemplate("assets/resume.pdf", pagesize=A4, leftMargin=16*mm, rightMargin=16*mm, topMargin=13*mm, bottomMargin=13*mm,
    title=f'{s["name"]} – Resume', author=s["name"]).build(story)
