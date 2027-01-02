# -*- coding: utf-8 -*-
r"""그림 미리보기 목록 만들기 — 그림공방 project.json + export/manifest.json → g\{작품}.json (2027-01-01)

우리 도메인의 미리보기 뷰어(도메인_대문\g\index.html?w=작품)가 읽는 목록이에요.
그림 파일은 ITIMG에 그대로 두고, 여기엔 번호 · 인물 · 장면 이름만 적어요.

쓰기:
  python -I 목록_만들기.py zoo                  # D:\artroom\zoo, ITIMG 폴더 zoo, 내보낸(manifest) 번호만
  python -I 목록_만들기.py singer --work melo   # 그림공방 프로젝트 이름과 ITIMG 폴더가 다를 때
  python -I 목록_만들기.py zoo --all            # manifest 없이 장면표 전체(아직 안 올린 번호도) — 시험용
  python -I 목록_만들기.py zoo --title "…" --accent "#ff5d8f"

의상 블록 인물(chohyun1 · chohyun2 …)은 기본 인물(chohyun) 아래 묶여요(이름의 「 · 」 뒤가 블록 이름).
성인 여부는 장면의 nude 표시. 뷰어는 성인 그림을 흐리게 두고 「성인 그림 보기」를 켜야 보여 줘요.
"""
import argparse
import json
import pathlib
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
G = HERE.parent
ART = pathlib.Path(r"D:\artroom")
ITIMG = "https://itimg.kr/8265/{work}/{c}/{n}.webp"

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--work", default=None, help="ITIMG 폴더 · json 이름 (기본 = project)")
ap.add_argument("--title", default=None)
ap.add_argument("--accent", default="#d8b46a")
ap.add_argument("--all", action="store_true", help="manifest 대신 장면표 전체")
ap.add_argument("--template", default=None, help="그림 주소 틀. {c} 인물 · {n} 번호")
ap.add_argument("--map", default="", help="그림공방 코드 → ITIMG 폴더 이름이 다를 때. 예: ieum=melo,me_f=me_f")
ap.add_argument("--flat", action="store_true", help="의상 블록 그림이 ITIMG에 기본 코드 폴더 하나로 올라가 있을 때(예 limelight2/eunjae/300.webp). 블록 코드(eunjae3) 대신 기본 코드 폴더를 가리킨다")
a = ap.parse_args()
FOLDER = dict(x.split("=", 1) for x in a.map.split(",") if "=" in x)

work = a.work or a.project
pdir = ART / a.project
prj = json.loads((pdir / "project.json").read_text(encoding="utf-8"))
scenes = prj["scenes"]
scenes = list(scenes.values()) if isinstance(scenes, dict) else scenes
S = {int(s["code"]): s for s in scenes}
people = prj["people"]
codes = [p["code"] for p in people]

man = {}
mf = pdir / "export" / "manifest.json"
if mf.is_file() and not a.all:
    man = json.loads(mf.read_text(encoding="utf-8"))
have = {}
for k in man:
    c, n = k.split("/")
    have.setdefault(c, set()).add(int(n))


def fits(p, s):
    t = s.get("target", "all")
    if t == "female":
        return p.get("sex") == "f"
    if t == "male":
        return p.get("sex") == "m"
    return True


def nums_for(p):
    if not a.all:
        return sorted(have.get(p["code"], ()))
    skip = set(int(x) for x in p.get("skip", []))
    return sorted(n for n, s in S.items() if fits(p, s) and n not in skip)


# 기본 인물 + 블록 묶기: chohyun1 → chohyun (기본 코드가 실제로 있을 때만)
base_of = {}
for c in codes:
    m = re.fullmatch(r"(.+?)(\d)", c)
    base_of[c] = m.group(1) if m and m.group(1) in codes else c

groups = {}
for p in people:
    b = base_of[p["code"]]
    nm = p["name"]
    has_blocks = any(base_of[x] == b and x != b for x in codes)
    full_name = next(x["name"] for x in people if x["code"] == b)
    base_name = full_name.split(" · ", 1)[0] if has_blocks else full_name   # 블록 없는 인물은 이름을 자르지 않는다(「윤슬(아바타 · 버튜버)」 같은 이름이 잘렸음, 2027-01-02 라임라이트)
    if b != p["code"]:   # 의상 블록 인물
        label = nm.split(" · ", 1)[1] if " · " in nm else (nm.replace(base_name, "").strip(" ·") or f"의상 {p['code'][-1]}")
    else:
        label = "사복" if has_blocks else ""
    g = groups.setdefault(b, {"code": b, "name": base_name, "team": p.get("team", ""), "sex": p.get("sex", ""), "blocks": []})
    ns = nums_for(p)
    if ns or a.all:
        folder = FOLDER.get(p["code"], FOLDER.get(b, b) if a.flat else p["code"])   # --flat: 블록도 기본 코드 폴더(2027-01-02 라임라이트 — 블록 코드 폴더는 ITIMG에 없어 404 → 뷰어가 숨겼음)
        g["blocks"].append({"code": folder, "label": label, "nums": ns})

out_people = []
for b in codes:
    if base_of[b] != b or b not in groups:
        continue
    g = groups[b]
    g["blocks"] = [x for x in g["blocks"] if x["nums"]]
    g["count"] = sum(len(x["nums"]) for x in g["blocks"])
    if g["count"]:
        out_people.append(g)

used = set()
for g in out_people:
    for x in g["blocks"]:
        used.update(x["nums"])
out_scenes = {str(n): {"name": S[n].get("name", ""), "group": S[n].get("group", ""), "adult": bool(S[n].get("nude"))}
              for n in sorted(used) if n in S}

doc = {
    "work": work,
    "title": a.title or prj.get("name", work),
    "accent": a.accent,
    "template": a.template or ITIMG.replace("{work}", work),
    "adult": any(v["adult"] for v in out_scenes.values()),
    "total": sum(g["count"] for g in out_people),
    "people": out_people,
    "scenes": out_scenes,
    "source": "manifest" if not a.all else "all",
}
(G / f"{work}.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{work}: 인물 {len(out_people)} · 그림 {doc['total']} · 장면 {len(out_scenes)} · 성인 {sum(v['adult'] for v in out_scenes.values())} → g\\{work}.json")
for g in out_people:
    print(" ", g["code"], g["name"], g["count"], "·".join(f"{x['label'] or '-'}{len(x['nums'])}" for x in g["blocks"]))
