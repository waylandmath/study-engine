#!/usr/bin/env python3
"""Build a course site from the study engine.

Usage:  python3 tools/build.py /path/to/course-repo

The course repo holds course.json (title, footer, units, weights, groups) and,
optionally, an extra/ folder of .js files with course-specific problem types.
This writes into the course repo:
  index.html      the whole site (engine + library + extras + course config)
  katex/, fonts/  bundled math typesetting and font (no outside sites needed)
  ENGINE_VERSION  the study-engine commit the site was built from
"""
import json, os, shutil, subprocess, sys, html

ENGINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE_FILES = ['engine/core.js', 'engine/plot.js', 'engine/checkers.js', 'engine/ineq.js', 'engine/figure.js']


def library_files():
    d = os.path.join(ENGINE, 'library')
    return sorted('library/' + f for f in os.listdir(d) if f.endswith('.js'))


def extra_files(course):
    d = os.path.join(course, 'extra')
    return sorted(os.path.join(d, f) for f in os.listdir(d) if f.endswith('.js')) if os.path.isdir(d) else []


def all_js(course):
    parts = []
    for f in ENGINE_FILES + library_files():
        parts.append(open(os.path.join(ENGINE, f), encoding='utf-8').read())
    for f in extra_files(course):
        parts.append(open(f, encoding='utf-8').read())
    return '\n'.join(parts)


def check_course(cfg):
    errs = []
    for k in ('title', 'units'):
        if k not in cfg:
            errs.append(f'course.json is missing "{k}"')
    for u in cfg.get('units', []):
        for k in ('id', 'tab', 'name'):
            if k not in u:
                errs.append(f'a unit is missing "{k}"')
        ids = [i for g in u.get('groups', []) for i in g['ids']]
        pts = u.get('pts', {})
        for i in ids:
            if i not in pts:
                errs.append(f'unit {u.get("id")}: problem type {i} is in a group but has no points')
        for i in pts:
            if i not in ids:
                errs.append(f'unit {u.get("id")}: problem type {i} has points but is in no group')
        if ids and 'word' not in u:
            errs.append(f'unit {u.get("id")}: missing "word" (quiz or test)')
    return errs


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    course = os.path.abspath(sys.argv[1])
    cfg = json.load(open(os.path.join(course, 'course.json'), encoding='utf-8'))
    errs = check_course(cfg)
    if errs:
        sys.exit('course.json problems:\n  ' + '\n  '.join(errs))
    shell = open(os.path.join(ENGINE, 'engine/shell.html'), encoding='utf-8').read()
    names = ', '.join(u['name'].lower() for u in cfg['units'])
    search = (f'A study tool for {cfg["title"]}, with a tab for each unit ({names}) and problem types weighted by how much '
              'they count on the test. Students pick a problem type or mixed practice, get a new randomly generated problem '
              'each time, type answers or pick graphs, check them, and open hints or a worked solution. Like an online '
              'practice set or homework generator.')
    out = (shell.replace('{{TITLE}}', html.escape(cfg['title']))
                .replace('{{FOOTER}}', html.escape(cfg.get('footer', '')))
                .replace('{{SEARCH}}', html.escape(search[:590]))
                .replace('/*ENGINE*/', all_js(course))
                .replace('/*COURSE*/', json.dumps(cfg, ensure_ascii=False)))
    open(os.path.join(course, 'index.html'), 'w', encoding='utf-8').write(out)
    for d in ('katex', 'fonts'):
        dst = os.path.join(course, d)
        if os.path.exists(dst):
            shutil.rmtree(dst)
        shutil.copytree(os.path.join(ENGINE, 'engine/vendor', d), dst)
    try:
        rev = subprocess.run(['git', '-C', ENGINE, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
    except Exception:
        rev = ''
    open(os.path.join(course, 'ENGINE_VERSION'), 'w').write((rev or 'unknown') + '\n')
    print(f'Built {os.path.join(course, "index.html")} ({len(out) // 1024} KB) from engine {rev or "unknown"}')


if __name__ == '__main__':
    main()
