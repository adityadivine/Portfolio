from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "profile.jpg"
OUTPUT = ROOT / "assets" / "og-card.png"
WIDTH, HEIGHT = 1200, 630


def font(filename: str, size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        Path("C:/Windows/Fonts") / filename,
        Path("/usr/share/fonts/truetype/dejavu") / ("DejaVuSansMono.ttf" if "consola" in filename.lower() else "DejaVuSans.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default(size=size)


image = Image.new("RGB", (WIDTH, HEIGHT), "#1E1E1E")
draw = ImageDraw.Draw(image)

# Editor frame and restrained VS Code Dark+ surfaces.
draw.rectangle((0, 0, WIDTH, 49), fill="#252526")
draw.rectangle((0, 49, WIDTH, 50), fill="#333333")
draw.rectangle((0, 50, WIDTH, 98), fill="#2D2D2D")
draw.rectangle((0, 96, 203, 98), fill="#007ACC")
draw.rectangle((0, 99, 45, HEIGHT - 31), fill="#252526")
draw.rectangle((45, 99, 46, HEIGHT - 31), fill="#333333")
draw.rectangle((0, HEIGHT - 31, WIDTH, HEIGHT), fill="#007ACC")

draw.text((16, 15), "</>", font=font("consolab.ttf", 20), fill="#569CD6")
draw.text((72, 16), "File    Edit    View    Go    Run    Terminal    Help", font=font("segoeui.ttf", 14), fill="#A6A6A6")
draw.text((229, 65), "aditya.info", font=font("consola.ttf", 15), fill="#D4D4D4")
draw.text((373, 65), "work.done", font=font("consola.ttf", 15), fill="#858585")

# Syntax-colored portfolio copy.
draw.text((81, 153), "// Full-Stack Software Engineer", font=font("consola.ttf", 17), fill="#6A9955")
draw.text((81, 191), "Aditya Raj", font=font("segoeuib.ttf", 61), fill="#FFFFFF")
draw.text((84, 273), "Building products that scale", font=font("segoeui.ttf", 29), fill="#D4D4D4")
draw.text((84, 311), "without requiring a 3 AM apology.", font=font("segoeui.ttf", 29), fill="#D4D4D4")

draw.text((84, 381), "const stack = [", font=font("consola.ttf", 17), fill="#569CD6")
draw.text((84, 411), '  "React", "Node.js", "TypeScript",', font=font("consola.ttf", 16), fill="#CE9178")
draw.text((84, 440), '  "Docker", "Kubernetes", "GitHub Actions"', font=font("consola.ttf", 16), fill="#CE9178")
draw.text((84, 469), "];", font=font("consola.ttf", 17), fill="#569CD6")

pill_box = (82, 523, 448, 566)
draw.rounded_rectangle(pill_box, radius=6, fill="#252526", outline="#4D4D4D", width=1)
draw.text((99, 536), "SRM  /  UNIVERSITY RANK 1", font=font("consolab.ttf", 14), fill="#4EC9B0")

# Portrait crop using the same user-provided image as the portfolio.
portrait = Image.open(SOURCE).convert("RGB")
portrait = ImageOps.fit(portrait, (345, 415), centering=(0.5, 0.38))
mask = Image.new("L", portrait.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 344, 414), radius=18, fill=255)
image.paste(portrait, (767, 130), mask)
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((766, 129, 1113, 546), radius=19, outline="#4D4D4D", width=2)
draw.text((791, 570), "BENGALURU, IN   ·   OPEN TO GREAT IDEAS", font=font("consola.ttf", 12), fill="#A6A6A6")

image.save(OUTPUT, format="PNG", optimize=True)
print(f"Created {OUTPUT}")
