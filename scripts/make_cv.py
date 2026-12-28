#!/usr/bin/env python3
"""Generate assets/Aditya-2026.pdf from the verified portfolio data.

Pure-Python PDF writer using the base-14 Helvetica fonts, so the CV is a real
text PDF (selectable, ATS-friendly) with no third-party PDF dependency.
Text widths are measured with Arial via Pillow, which is metric-compatible with
Helvetica. Run from anywhere:  python scripts/make_cv.py
"""
import os
from PIL import ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "Aditya-2026.pdf")

PAGE_W, PAGE_H = 612.0, 792.0
MARGIN = 48.0
CW = PAGE_W - MARGIN * 2

INK = "#101010"
BODY = "#222222"
MUTED = "#555555"
ACCENT = "#007ACC"
RULE = "#CFCFCF"

# ---------------------------------------------------------------------------
# Content (mirrors content.blood — verified resume facts only)
# ---------------------------------------------------------------------------

SUMMARY = (
    "Full-Stack Software Engineer at Commonwealth Bank (Risk & Finance Tech — Capital & "
    "Provisioning Modelling). B.Tech CSE (Cybersecurity) graduate and University Rank 1 at "
    "SRM Institute of Science and Technology with a 9.965 CGPA. Builds scalable, responsive "
    "web applications with React.js, Node.js, Express.js, PostgreSQL, Prisma and MongoDB — "
    "containerized with Docker, orchestrated on Kubernetes, and shipped via GitHub Actions CI/CD."
)

EXPERIENCE = [
    (
        "Graduate Software Engineer — Commonwealth Bank",
        "Aug 2026 – Present",
        "Risk & Finance Technology, Capital & Provisioning Modelling crew. "
        "Winner of Launchpad '26 Hackathon.",
    ),
    (
        "President — CHIPSET (SRM RMP's Oldest Technical Club)",
        "Sept 2022 – Nov 2025",
        "Led a 100+ member tech community, organized hackathons and workshops, and initiated "
        "the Competitive Programming domain.",
    ),
]

EDUCATION = [
    (
        "B.Tech CSE (Specialization in Cybersecurity) — SRM Institute of Science and Technology",
        "June 2022 – May 2026",
        "CGPA: 9.965 • University Rank 1 (Rank 2 in Sem 1, Rank 1 every subsequent semester)",
    ),
    (
        "Class X (84.6%) & Class XII (82.6%) — Asian School, CBSE",
        "2019 – 2021",
        "",
    ),
]

PROJECT_STACK = (
    "Stack across featured projects: React.js, Node.js, Express.js, MongoDB, JavaScript, "
    "Bootstrap, HTML, CSS"
)

PROJECTS = [
    (
        "DEVTRACK — Developer Productivity Platform",
        "github.com/adityadivine/DevTrack",
        "Full-stack developer tracking platform to manage DSA progress and job applications "
        "with dynamic UI updates and persistent data handling.",
    ),
    (
        "WANDERLUST — Hotel Booking Platform",
        "github.com/adityadivine/WanderLust",
        "Full-stack hotel booking platform with dynamic listings, CRUD operations, and RESTful "
        "API integration for seamless data handling.",
    ),
    (
        "OMNIFOOD — Responsive Food Delivery Web App",
        "github.com/adityadivine/Omnifood",
        "Responsive food delivery website built with modern UI/UX design principles, ensuring "
        "cross-device compatibility and optimized user experience.",
    ),
]

SKILLS = [
    ("Languages:", "C, C++, Python, JavaScript, TypeScript, SQL"),
    ("Frontend:", "React.js, Tailwind CSS, Bootstrap, HTML, CSS"),
    ("Backend:", "Node.js, Express.js, RESTful APIs"),
    ("Databases & ORM:", "PostgreSQL, MongoDB, MySQL, Prisma, Drizzle, Mongoose, Sequelize"),
    ("DevOps & Tools:", "Docker, Kubernetes, GitHub Actions, Git, VS Code"),
    ("Auth, Security & AI:", "JWT, OAuth 2.0, OIDC, bcrypt, RAG"),
]

AWARDS = [
    ("Launchpad '26 Hackathon Winner", "Commonwealth Bank • 2026"),
    ("University Rank 1 — B.Tech CSE", "9.965 CGPA • SRM Institute of Science and Technology • 2022–2026"),
    ("Smart India Hackathon 2024", "Led Wasteless Wizards (college-nominated team) • 2024"),
]

CERTS = [
    ("AI Fluency Framework & Foundations", "Anthropic"),
    ("Claude 101", "Anthropic"),
    ("Claude Code in Action", "Anthropic"),
    ("Build Responsive & Real World Websites", "Udemy (Jonas Schmedtmann)"),
]

# ---------------------------------------------------------------------------
# Font metrics (Arial is metric-compatible with PDF Helvetica)
# ---------------------------------------------------------------------------

_FONT_FILES = {
    "F1": r"C:\Windows\Fonts\arial.ttf",
    "F2": r"C:\Windows\Fonts\arialbd.ttf",
}
_MEASURE_SIZE = 200
_FONTS = {}


def _font(font):
    if font not in _FONTS:
        _FONTS[font] = ImageFont.truetype(_FONT_FILES[font], _MEASURE_SIZE)
    return _FONTS[font]


def text_width(s, font, size, tracking=0.0):
    try:
        base = _font(font).getlength(s) * size / _MEASURE_SIZE
    except Exception:
        base = len(s) * size * (0.54 if font == "F2" else 0.5)
    return base + max(0, len(s) - 1) * tracking


def wrap(s, font, size, max_w):
    words = s.split()
    lines = []
    cur = ""
    for word in words:
        trial = word if not cur else cur + " " + word
        if not cur or text_width(trial, font, size) <= max_w:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


# ---------------------------------------------------------------------------
# PDF canvas
# ---------------------------------------------------------------------------

OPS = bytearray()


def _rgb(color):
    c = color.lstrip("#")
    return tuple(int(c[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def _enc(s):
    raw = s.encode("cp1252", errors="replace")
    out = bytearray()
    for byte in raw:
        if byte in (0x28, 0x29, 0x5C):  # ( ) backslash
            out.append(0x5C)
        out.append(byte)
    return bytes(out)


def text(x, baseline_top, font, size, color, s, tracking=0.0):
    """Draw text. baseline_top is the distance from the page top to the baseline."""
    r, g, b = _rgb(color)
    y = PAGE_H - baseline_top
    OPS.extend(
        f"BT /{font} {size:.2f} Tf {tracking:.2f} Tc {r:.3f} {g:.3f} {b:.3f} rg "
        f"1 0 0 1 {x:.2f} {y:.2f} Tm ".encode()
    )
    OPS.extend(b"(" + _enc(s) + b") Tj ET\n")


def text_right(x_right, baseline_top, font, size, color, s, tracking=0.0):
    x = x_right - text_width(s, font, size, tracking)
    text(x, baseline_top, font, size, color, s, tracking)


def rect(x, top, w, h, color):
    r, g, b = _rgb(color)
    OPS.extend(
        f"{r:.3f} {g:.3f} {b:.3f} rg {x:.2f} {PAGE_H - top - h:.2f} {w:.2f} {h:.2f} re f\n".encode()
    )


def hline(x1, x2, top, color, width=0.6):
    r, g, b = _rgb(color)
    OPS.extend(
        f"{width:.2f} w {r:.3f} {g:.3f} {b:.3f} RG {x1:.2f} {PAGE_H - top:.2f} m "
        f"{x2:.2f} {PAGE_H - top:.2f} l S\n".encode()
    )


# ---------------------------------------------------------------------------
# Layout helpers
# ---------------------------------------------------------------------------

def section(y, title, x=MARGIN, w=CW):
    text(x, y + 9.5, "F2", 9.6, ACCENT, title.upper(), 1.0)
    hline(x, x + w, y + 15.5, RULE, 0.7)
    return y + 25.0


def paragraph(y, s, x=MARGIN, w=CW, size=8.8, color=BODY, lead=11.5, font="F1"):
    for line in wrap(s, font, size, w):
        text(x, y + size * 0.95, font, size, color, line)
        y += lead
    return y


def role_line(y, title, meta, x=MARGIN, w=CW, title_size=9.6, meta_size=8.2):
    meta_w = text_width(meta, "F1", meta_size)
    avail = w - meta_w - 14.0
    lines = wrap(title, "F2", title_size, avail)
    text_right(x + w, y + 9.2, "F1", meta_size, MUTED, meta)
    for i, line in enumerate(lines):
        text(x, y + 9.2 + i * 11.4, "F2", title_size, INK, line)
    return y + 12.6 + (len(lines) - 1) * 11.4


def skill_line(y, label, value):
    label_w = text_width(label + " ", "F2", 8.8)
    text(MARGIN, y + 8.4, "F2", 8.8, INK, label)
    # Wrap the value within the remaining width; continuation lines align to margin.
    first_avail = CW - label_w
    words = value.split()
    cur = ""
    first = True
    lines = []
    for word in words:
        trial = word if not cur else cur + " " + word
        avail = first_avail if first else CW
        if not cur or text_width(trial, "F1", 8.8) <= avail:
            cur = trial
        else:
            lines.append(cur)
            first = False
            cur = word
    if cur:
        lines.append(cur)
    for i, line in enumerate(lines):
        lx = MARGIN + label_w if i == 0 else MARGIN
        text(lx, y + 8.4, "F1", 8.8, BODY, line)
        y += 11.7
    return y


def col_entries(y, x, w, entries, title_size=8.7, detail_size=8.2):
    for title, detail in entries:
        for line in wrap(title, "F2", title_size, w):
            text(x, y + 8.4, "F2", title_size, INK, line)
            y += 10.8
        if detail:
            for line in wrap(detail, "F1", detail_size, w):
                text(x, y + 7.8, "F1", detail_size, MUTED, line)
                y += 10.2
        y += 4.2
    return y


# ---------------------------------------------------------------------------
# Build the page
# ---------------------------------------------------------------------------

def build_ops():
    OPS.clear()
    rect(0, 0, PAGE_W, 6, ACCENT)

    text(MARGIN, 58.0, "F2", 23.0, INK, "ADITYA RAJ", 1.2)
    text(MARGIN, 73.5, "F2", 10.0, ACCENT, "Full-Stack Software Engineer", 0.4)

    y = 94.0
    text(MARGIN, y, "F1", 8.5, BODY, "Bengaluru, Karnataka, India  •  +91 6205345832  •  aditya.swe.work@gmail.com")
    y += 12.5
    text(
        MARGIN, y, "F1", 8.5, MUTED,
        "github.com/adityadivine  •  linkedin.com/in/adityadivine  •  leetcode.com/u/adityadivinepc",
    )
    y += 8.0
    hline(MARGIN, MARGIN + CW, y, RULE, 0.8)
    y += 14.0

    # Summary
    y = section(y, "Summary")
    y = paragraph(y, SUMMARY)
    y += 8.0

    # Experience
    y = section(y, "Experience")
    for i, (title, meta, detail) in enumerate(EXPERIENCE):
        y = role_line(y, title, meta)
        y = paragraph(y, detail)
        if i < len(EXPERIENCE) - 1:
            y += 5.0
    y += 8.0

    # Education
    y = section(y, "Education")
    for i, (title, meta, detail) in enumerate(EDUCATION):
        y = role_line(y, title, meta, title_size=9.4)
        if detail:
            y = paragraph(y, detail)
        if i < len(EDUCATION) - 1:
            y += 4.0
    y += 8.0

    # Projects
    y = section(y, "Projects")
    y = paragraph(y, PROJECT_STACK, size=8.3, color=MUTED, lead=10.8)
    y += 4.5
    for i, (title, link, desc) in enumerate(PROJECTS):
        link_w = text_width(link, "F1", 8.2)
        title_lines = wrap(title, "F2", 9.4, CW - link_w - 14.0)
        text_right(MARGIN + CW, y + 9.0, "F1", 8.2, ACCENT, link)
        for j, line in enumerate(title_lines):
            text(MARGIN, y + 9.0 + j * 11.2, "F2", 9.4, INK, line)
        y += 12.4 + (len(title_lines) - 1) * 11.2
        y = paragraph(y, desc, size=8.7, lead=11.3)
        if i < len(PROJECTS) - 1:
            y += 5.0
    y += 8.0

    # Technical skills
    y = section(y, "Technical Skills")
    for label, value in SKILLS:
        y = skill_line(y, label, value)
    y += 8.0

    # Achievements & certifications (two columns)
    y = section(y, "Achievements & Certifications")
    col_w = 248.0
    lx = MARGIN
    rx = MARGIN + CW - col_w
    text(lx, y + 8.2, "F2", 8.0, MUTED, "HONORS & AWARDS", 0.7)
    text(rx, y + 8.2, "F2", 8.0, MUTED, "CERTIFICATIONS", 0.7)
    top = y + 13.0
    yl = col_entries(top, lx, col_w, AWARDS)
    yr = col_entries(top, rx, col_w, CERTS)
    y = max(yl, yr)

    return y


def pdf_string(s):
    return b"(" + _enc(s) + b")"


def write_pdf(end_y):
    content = bytes(OPS)
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            b"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>"
        ),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
        b"<< /Length " + str(len(content)).encode() + b" >>\nstream\n" + content + b"endstream",
        (
            b"<< /Title " + pdf_string("Aditya Raj — Resume 2026")
            + b" /Author " + pdf_string("Aditya Raj")
            + b" /Subject " + pdf_string("Full-Stack Software Engineer — Resume")
            + b" /Creator " + pdf_string("Portfolio CV generator (Blood)")
            + b" >>"
        ),
    ]

    out = bytearray()
    out.extend(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = []
    for i, body in enumerate(objs, start=1):
        offsets.append(len(out))
        out.extend(f"{i} 0 obj\n".encode())
        out.extend(body)
        out.extend(b"\nendobj\n")
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objs) + 1}\n".encode())
    out.extend(b"0000000000 65535 f \n")
    for off in offsets:
        out.extend(f"{off:010d} 00000 n \n".encode())
    out.extend(
        (
            f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R /Info 7 0 R >>\n"
            f"startxref\n{xref_pos}\n%%EOF\n"
        ).encode()
    )
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "wb") as fh:
        fh.write(out)


if __name__ == "__main__":
    end_y = build_ops()
    write_pdf(end_y)
    size = os.path.getsize(OUT)
    print(f"wrote {OUT} ({size} bytes), content ends at y={end_y:.1f}pt (bottom margin {PAGE_H - end_y:.1f}pt)")
    if end_y > PAGE_H - 28:
        raise SystemExit("content overflows the page — adjust spacing")
