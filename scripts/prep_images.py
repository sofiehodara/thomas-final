import pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
src, dst = root / "images", root / "public" / "images"
mapping = {
 "cajun_fries.png": "cajun-fries.png", "coleslaw.png": "coleslaw.png", "crispy_tenders.png": "crispy-tenders.png",
 "mac_and_cheese.png": "mac-and-cheese.png", "mashed_potatoes.png": "mashed-potatoes.png",
 "chicken_sandwich_bacon.png": "chicken-sandwich.png", "tender_wrap.png": "tender-wrap.png",
 "red_beans_and_rice.png": "red-beans-rice.png", "glazed_donut.png": "glazed-donut.png",
 "chocolate_frosted.png": "chocolate-sprinkle-donut.png",
 "dunkin_vanilla_frosted_with_sprinkles.png": "vanilla-sprinkle-donut.png",
 "cookie_butter_donut.png": "cookie-butter-donut.png", "mocha_drink.png": "mocha-drink.png", "iced_coffee.png": "iced-coffee.png",
}
for f in dst.glob("*"):
    f.unlink()
for s, d in mapping.items():
    im = Image.open(src / s).convert("RGBA"); im.thumbnail((700, 700))
    im.save(dst / d, optimize=True)
    print(d, im.size, (dst / d).stat().st_size // 1024, "KB")
