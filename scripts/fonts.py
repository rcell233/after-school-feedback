"""Cut the two fonts of the interface down to the characters the game uses.

usage: python scripts/fonts.py <dir with the original files>

The originals are free fonts under the SIL Open Font License (see public/licenses):
  zcoolkuaile.ttf                                  ZCOOL KuaiLe, for everything that is large
                                                   https://github.com/googlefonts/zcool-kuaile
  fusion-pixel-12px-proportional-zh_hans.ttf       Fusion Pixel 12px, for everything that is small
                                                   https://github.com/TakWolf/fusion-pixel-font/releases
Run it again whenever a text with new characters has been added. Needs fonttools and brotli.
"""
import pathlib, sys
from fontTools import subset

root = pathlib.Path(__file__).resolve().parents[1]
files = {'kuaile': 'zcoolkuaile.ttf', 'pixel': 'fusion-pixel-12px-proportional-zh_hans.ttf'}


def used():
    found = set(map(chr, range(32, 127))) | set('，。！？、…—·「」『』（）《》：；“”‘’～〜ー★☆♪♫●○◎◆◇▲△▼▽←→↑↓×÷＋－／％　・々〇')
    for path in [*root.glob('src/**/*.ts'), root / 'index.html']:
        found |= {c for c in path.read_text('utf8') if ord(c) > 126}
    return ''.join(sorted(found))


if __name__ == '__main__':
    source, text = pathlib.Path(sys.argv[1]), used()
    for name, file in files.items():
        path = next(source.rglob(file))
        options = subset.Options()
        options.layout_features, options.notdef_outline, options.hinting, options.name_IDs = ['*'], True, False, ['*']
        font = subset.load_font(str(path), options)
        have = set(font.getBestCmap())
        tool = subset.Subsetter(options)
        tool.populate(text=text)
        tool.subset(font)
        out = root / 'src/ui/fonts' / (name + '.woff2')
        font.flavor = 'woff2'
        font.save(out)
        missing = ''.join(c for c in text if ord(c) not in have)
        print(f'{name}: {len(text) - len(missing)} of {len(text)} characters, {out.stat().st_size // 1024} KB, not in it: {missing or "none"}')
