"""Shrink the big PNGs (keeps transparency) and copy photos into public/images with clean names."""
import shutil, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
src, dst = root / "images", root / "public" / "images"
mapping = {
 "cajun_fries.avif": "cajun-fries.avif", "coleslaw.avif": "coleslaw.avif", "crisp_tender.avif": "crispy-tenders.avif",
 "mac.avif": "mac-and-cheese.avif", "mashed_p.png": "mashed-potatoes.png",
 "popeyes _chic_sandwich_bacon.avif": "chicken-sandwich.avif", "popeyes_wra.avif": "tender-wrap.avif",
 "red_beans.avif": "red-beans-rice.avif", "glaze.png": "glazed-donut.png",
 "Chocolate Frosted.png": "chocolate-sprinkle-donut.png",
 "Dunkin' Vanilla Frosted with Sprinkles.png": "vanilla-sprinkle-donut.png",
 "cookie butter donut.png": "cookie-butter-donut.png", "d mocha.png": "mocha-drink.png", "iced_coffee.png": "iced-coffee.png",
}
for s, d in mapping.items():
    if s.endswith(".png"):
        im = Image.open(src / s).convert("RGBA"); im.thumbnail((700, 700))
        im.save(dst / d, optimize=True)
    else:
        shutil.copy(src / s, dst / d)
    print(d, (dst / d).stat().st_size // 1024, "KB")
