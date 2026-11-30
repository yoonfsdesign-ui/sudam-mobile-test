#!/usr/bin/env python3
"""Copy the shared UI from index.html into the static subpages.

Run with --check to verify the published HTML without writing files.
"""
import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = {
    'about': 'nav_sudam',
    'menu': 'nav_menu',
    'occasions': 'nav_meeting',
    'reviews': 'nav_reviews',
    'reservation': 'nav_reservation',
}
HEADER = re.compile(r'<header class="sd-header-wrap">.*?</aside>', re.S)
FOOTER = re.compile(r'<footer class="sd-footer">.*?</footer>', re.S)
BOTTOM = re.compile(r'<div aria-label="예약 바로가기" class="sd-bottom-cta is-hidden">.*?</div>', re.S)
ERROR_START = '<!-- Shared site UI -->'
ERROR_END = '<!-- End shared site UI -->'
TOAST = '<div aria-live="polite" class="sd-toast" role="status"></div>'


def copy_markup(markup, prefix, section=None):
    markup = re.sub(r'\b(href|src)="\./', lambda match: f'{match[1]}="{prefix}', markup)
    if section:
        markup = markup.replace(f'data-url-key="{section}"', f'aria-current="page" data-url-key="{section}"')
    return markup


def replace_once(pattern, source, markup, path):
    updated, count = pattern.subn(lambda _: markup, source)
    if count != 1:
        raise ValueError(f'{path.relative_to(ROOT)}: expected one {pattern.pattern}, found {count}')
    return updated


def sync(check=False):
    home = (ROOT / 'index.html').read_text()
    header, footer, bottom = (pattern.search(home)[0] for pattern in (HEADER, FOOTER, BOTTOM))
    dirty = []
    for folder, section in SECTIONS.items():
        for path in sorted((ROOT / folder).rglob('index.html')):
            prefix = '../' * len(path.relative_to(ROOT).parent.parts)
            source = path.read_bytes().decode()
            updated = replace_once(HEADER, source, copy_markup(header, prefix, section), path)
            updated = replace_once(FOOTER, updated, copy_markup(footer, prefix), path)
            updated = replace_once(BOTTOM, updated, copy_markup(bottom, prefix), path)
            if source != updated:
                dirty.append(path)
                if not check:
                    path.write_bytes(updated.encode())

    error = ROOT / '404.html'
    source = error.read_text()
    prefix = './'
    before, content = source.split(ERROR_START, 1)
    main = re.search(r'<main\b.*?</main>', content, re.S)[0]
    after = content.split(ERROR_END, 1)[1]
    updated = (before + ERROR_START + '\n<a class="sd-skip" href="#sdMain">본문 바로가기</a>\n'
               + '<div class="sd-page">\n' + copy_markup(header, prefix) + '\n' + main + '\n'
               + copy_markup(footer, prefix) + '\n' + copy_markup(bottom, prefix) + '\n'
               + TOAST + '\n</div>\n' + ERROR_END + after)
    if source != updated:
        dirty.append(error)
        if not check:
            error.write_text(updated)
    if check and dirty:
        raise SystemExit('Shared UI needs syncing in:\n' + '\n'.join(str(path.relative_to(ROOT)) for path in dirty))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    sync(parser.parse_args().check)
