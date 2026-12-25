#!/usr/bin/env python3
"""Scan every installed skill and rebuild references/catalog.md.

Reads only the YAML frontmatter (name, description) of each SKILL.md and
command file, so the catalog always reflects what is actually installed.
Run:  python3 scripts/build_catalog.py
"""
import json, os, re, sys, glob

HOME = os.path.expanduser("~")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "references", "catalog.md")
MAX_DESC = 260


def frontmatter(path):
    try:
        text = open(path, encoding="utf-8", errors="replace").read(20000)
    except OSError:
        return {}
    m = re.match(r"^---\s*\n(.*?)\n---", text, re.S)
    if not m:
        return {}
    data, key = {}, None
    for line in m.group(1).splitlines():
        kv = re.match(r"^([A-Za-z_-]+):\s*(.*)$", line)
        if kv:
            key, val = kv.group(1), kv.group(2).strip()
            data[key] = "" if val in (">", "|", ">-", "|-", ">+", "|+") else val.strip("\"'")
        elif key and line.startswith((" ", "\t")):
            data[key] = (data[key] + " " + line.strip()).strip()
    return data


def clean(desc):
    desc = re.sub(r"\s+", " ", desc or "").replace("|", "/").strip()
    return desc if len(desc) <= MAX_DESC else desc[: MAX_DESC - 1].rstrip() + "…"


def plugin_name(root):
    for rel in (".claude-plugin/plugin.json", "plugin.json"):
        try:
            return json.load(open(os.path.join(root, rel))).get("name")
        except (OSError, ValueError):
            pass
    return os.path.basename(root)


def collect():
    groups = {}

    def add(group, name, desc, kind):
        if name:
            groups.setdefault(group, {})[name] = (clean(desc), kind)

    for base in glob.glob(os.path.join(HOME, ".claude/plugins/synced/*/*/")):
        root = base.rstrip("/")
        plugin = plugin_name(root)
        for path in sorted(glob.glob(os.path.join(root, "skills/*/SKILL.md")) + glob.glob(os.path.join(root, "SKILL.md"))):
            fm = frontmatter(path)
            add(plugin, fm.get("name") or os.path.basename(os.path.dirname(path)), fm.get("description"), "skill")
        for path in sorted(glob.glob(os.path.join(root, "commands/*.md"))):
            fm = frontmatter(path)
            add(plugin, os.path.basename(path)[:-3], fm.get("description"), "command")

    for path in sorted(glob.glob(os.path.join(HOME, ".claude/skills/synced/*/*/SKILL.md"))):
        fm = frontmatter(path)
        add("anthropic-skills", fm.get("name") or os.path.basename(os.path.dirname(path)), fm.get("description"), "skill")

    for scope, pattern in (("personal", os.path.join(HOME, ".claude/skills/*/SKILL.md")),
                           ("project", os.path.join(os.getcwd(), ".claude/skills/*/SKILL.md"))):
        for path in sorted(glob.glob(pattern)):
            fm = frontmatter(path)
            add(scope, fm.get("name") or os.path.basename(os.path.dirname(path)), fm.get("description"), "skill")
    return groups


def main():
    groups = collect()
    total = sum(len(v) for v in groups.values())
    lines = ["# Skill catalog (auto-generated)", "",
             f"{total} skills and commands across {len(groups)} groups. "
             "Regenerate with `python3 scripts/build_catalog.py`. Do not edit by hand.", "",
             "Invoke as `/<group>:<name>` (single-skill plugins: `/<name>`).", ""]
    for group in sorted(groups):
        lines += [f"## {group} ({len(groups[group])})", "", "| Name | Type | What it is for |", "|---|---|---|"]
        for name in sorted(groups[group]):
            desc, kind = groups[group][name]
            lines.append(f"| `{name}` | {kind} | {desc or '—'} |")
        lines.append("")
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    print(f"wrote {os.path.normpath(OUT)}: {total} entries, {len(groups)} groups")
    for group in sorted(groups):
        print(f"  {group}: {len(groups[group])}")


if __name__ == "__main__":
    sys.exit(main())
