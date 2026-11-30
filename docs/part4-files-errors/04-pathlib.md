---
title: pathlib로 경로 다루기
---

# pathlib로 경로 다루기

<LessonMeta level="초급" :minutes="40" prev="open · with · encoding으로 텍스트 파일을 읽고 쓰며, cp949 인코딩 함정을 피하는 법을 배웠습니다." />

## 이번에 배울 것

- **경로(path)** 란 무엇이고, 절대 경로와 상대 경로는 어떻게 다른지
- **현재 작업 폴더**와 **스크립트가 있는 폴더**의 차이(`Path.cwd()`와 `Path(__file__)`)
- `pathlib.Path` 객체를 만들고 `/` 연산자로 경로를 이어 붙이는 법
- 경로 조각 꺼내기: `name` · `stem` · `suffix` · `parent` · `parts`, 바꾸기: `with_suffix` · `with_name`
- 있는지 확인하기: `exists()` · `is_file()` · `is_dir()`
- 폴더 만들기 `mkdir(parents=True, exist_ok=True)`, 파일 읽고 쓰기 `read_text()` · `write_text()`
- 폴더 안 둘러보기: `iterdir()` · `glob()` · `rglob()`
- 이름 바꾸기 · 지우기: `rename()` · `unlink()` · `rmdir()`
- 옛 방식 `os.path`와 비교

## 먼저 알아 둘 것

- `with open(..., encoding="utf-8")`로 파일 읽고 쓰기 → [파일 읽기 · 쓰기](./03-file-io)
- `for` 반복과 `sorted()` → [for 반복](../part2-flow/04-for-range), [정렬](../part3-collections/06-sorting)
- 지난 레슨 끝에서 본 "Windows 경로의 역슬래시가 `\n` · `\t`로 바뀌는 문제"

## 비유로 이해하기

경로는 **주소**입니다.

- **절대 경로**는 "대한민국 서울시 ○○구 ○○로 12, 3층"처럼 어디서 읽어도 같은 곳을 가리키는 전체 주소입니다. Windows에서는 `C:\py-practice\memo.txt`, macOS · 리눅스에서는 `/home/hana/py-practice/memo.txt`처럼 드라이브나 `/`부터 시작합니다.
- **상대 경로**는 "여기서 오른쪽으로 두 번째 집"처럼 **지금 서 있는 곳**을 기준으로 한 주소입니다. `memo.txt`, `data/menu.txt`가 상대 경로이고, 기준이 되는 "지금 서 있는 곳"이 **현재 작업 폴더**입니다.

그런데 주소를 문자열로 이어 붙이면 실수가 잦습니다. 구분자가 Windows는 `\`, macOS · 리눅스는 `/`로 다르고, 슬래시를 하나 빼먹거나 두 번 쓰기도 합니다. `pathlib`의 `Path`는 **주소를 다루는 전용 도구**입니다. "이 주소의 건물 이름", "한 단계 위 동네", "옆 건물로 바꾼 주소"를 메서드 하나로 정확하게 꺼내 줍니다.

## 개념 설명

### Path 만들기와 / 연산자

`pathlib`은 표준 라이브러리 모듈이라 설치 없이 `from pathlib import Path`로 가져와 씁니다(import는 [Part 5](../part5-modules/01-import)에서 자세히 배웁니다).

```python
# path_basic.py
from pathlib import Path

p = Path("reports") / "2026" / "sales.csv"
print(p)
print(repr(p))
print(type(p).__name__)
print(p.as_posix())
```

Windows에서 실행한 결과입니다.

```text
reports\2026\sales.csv
WindowsPath('reports/2026/sales.csv')
WindowsPath
reports/2026/sales.csv
```

- `Path("reports")`로 경로 객체를 만들고, **`/` 연산자**로 다음 조각을 이어 붙입니다. 나눗셈이 아니라 "폴더 안으로 들어간다"는 뜻으로 재정의되어 있습니다.
- `print`하면 운영체제에 맞는 구분자로 보입니다. Windows는 `\`, macOS · 리눅스는 `/`입니다. 코드는 그대로 두고 어느 운영체제에서나 올바른 경로가 만들어집니다.
- Windows에서는 `WindowsPath`, macOS · 리눅스에서는 `PosixPath` 객체가 만들어집니다. 어느 쪽이든 `Path`로 다루면 됩니다.
- `as_posix()`는 운영체제와 상관없이 `/` 구분자 문자열을 줍니다. 웹 주소나 로그처럼 모양을 통일하고 싶을 때 씁니다.

`/`의 오른쪽에는 문자열이나 다른 `Path`가 올 수 있고, 왼쪽이 `Path`이기만 하면 됩니다.

### 경로 조각 꺼내기와 바꾸기

```python
# path_parts.py
from pathlib import Path

p = Path("C:/py-practice/reports/2026/11월_매출.final.csv")
print("name  :", p.name)
print("stem  :", p.stem)
print("suffix:", p.suffix)
print("suffixes:", p.suffixes)
print("parent:", p.parent)
print("parent.parent:", p.parent.parent)
print("parts :", p.parts)
print("anchor:", p.anchor)
print("with_suffix:", p.with_suffix(".xlsx"))
print("with_name  :", p.with_name("12월_매출.csv"))
print("with_stem  :", p.with_stem("백업"))
```

```text
name  : 11월_매출.final.csv
stem  : 11월_매출.final
suffix: .csv
suffixes: ['.final', '.csv']
parent: C:\py-practice\reports\2026
parent.parent: C:\py-practice\reports
parts : ('C:\\', 'py-practice', 'reports', '2026', '11월_매출.final.csv')
anchor: C:\
with_suffix: C:\py-practice\reports\2026\11월_매출.final.xlsx
with_name  : C:\py-practice\reports\2026\12월_매출.csv
with_stem  : C:\py-practice\reports\2026\백업.csv
```

| 속성 · 메서드 | 뜻 | 위 예의 값 |
|---|---|---|
| `name` | 마지막 조각(파일 이름 전체) | `11월_매출.final.csv` |
| `stem` | 마지막 확장자를 뺀 이름 | `11월_매출.final` |
| `suffix` | 마지막 확장자(점 포함) | `.csv` |
| `suffixes` | 모든 확장자 리스트 | `['.final', '.csv']` |
| `parent` | 한 단계 위 폴더 | `C:\py-practice\reports\2026` |
| `parts` | 조각들의 튜플 | `('C:\\', 'py-practice', ...)` |
| `anchor` | 드라이브 · 뿌리 부분 | `C:\` |
| `with_suffix(".xlsx")` | 확장자만 바꾼 **새** 경로 | `...\11월_매출.final.xlsx` |
| `with_name("...")` | 파일 이름 전체를 바꾼 새 경로 | `...\12월_매출.csv` |
| `with_stem("...")` | 확장자는 두고 이름만 바꾼 새 경로(3.9+) | `...\백업.csv` |

- 문자열 경로에서 `"C:/..."`처럼 **슬래시를 써도** Windows에서 잘 동작합니다. 역슬래시 이스케이프 문제를 피하는 가장 쉬운 방법입니다.
- 점이 여러 개면 `suffix`는 **마지막 것**만 확장자로 봅니다. `archive.tar.gz`의 `suffix`는 `.gz`입니다.
- `with_...` 메서드는 원래 경로를 바꾸지 않고 **새 Path를 돌려줄 뿐**입니다. 실제 파일 이름은 그대로입니다(실제로 바꾸는 것은 아래의 `rename()`).
- `parts`의 첫 조각이 `'C:\\'`로 보이는 것은 튜플을 `repr`로 찍어 역슬래시가 두 번 보이는 것이고, 실제 값은 `C:\`입니다.

### 현재 작업 폴더와 스크립트 폴더

상대 경로는 **현재 작업 폴더(current working directory, cwd)** 를 기준으로 해석됩니다. 현재 작업 폴더는 "터미널에서 `python`을 실행한 그 위치"입니다. 스크립트 파일이 있는 위치가 **아닙니다.**

```python
# path_cwd.py
from pathlib import Path

print("현재 작업 폴더:", Path.cwd())
print("홈 폴더 이름만:", Path.home().name != "")
rel = Path("memo.txt")
print("상대 경로:", rel, "| 절대 경로인가?", rel.is_absolute())
print("절대 경로로:", rel.resolve())
```

`C:\py-practice`에서 `python path_cwd.py`로 실행한 결과입니다.

```text
현재 작업 폴더: C:\py-practice
홈 폴더 이름만: True
상대 경로: memo.txt | 절대 경로인가? False
절대 경로로: C:\py-practice\memo.txt
```

- `Path.cwd()`: 현재 작업 폴더를 절대 경로로 줍니다.
- `Path.home()`: 사용자 홈 폴더(`C:\Users\<사용자>`, `/home/<사용자>`)입니다. 여기서는 개인 폴더 이름을 화면에 남기지 않으려고 값 대신 "이름이 있는지"만 찍었습니다.
- `is_absolute()`: 절대 경로인지 알려 줍니다.
- `resolve()`: 상대 경로를 현재 작업 폴더 기준의 **절대 경로**로 바꿔 줍니다. `..`(한 단계 위) 같은 표시도 정리해 줍니다.

#### 같은 스크립트, 다른 실행 위치

문제는 **다른 폴더에서 실행하면 상대 경로가 가리키는 곳이 달라진다**는 점입니다. VS Code의 실행 버튼은 열려 있는 작업 공간(workspace) 폴더를 현재 작업 폴더로 쓰는 경우가 많아서, 스크립트와 같은 폴더에 있는 `menu.txt`를 못 찾는 일이 흔합니다.

이럴 때는 **스크립트 파일 자신의 위치**를 기준으로 경로를 만듭니다. 파이썬은 실행 중인 스크립트의 경로를 특별한 변수 `__file__`에 넣어 둡니다.

```python
# here.py
from pathlib import Path

HERE = Path(__file__).resolve().parent
print("이 스크립트가 있는 폴더:", HERE)
print("현재 작업 폴더        :", Path.cwd())
data_file = HERE / "data" / "menu.txt"
print("읽을 파일:", data_file)
```

`C:\py-practice`에서 `python here.py`로 실행하면:

```text
이 스크립트가 있는 폴더: C:\py-practice
현재 작업 폴더        : C:\py-practice
읽을 파일: C:\py-practice\data\menu.txt
```

하위 폴더 `C:\py-practice\data`로 이동해서 `python ..\here.py`로 실행하면:

```text
이 스크립트가 있는 폴더: C:\py-practice
현재 작업 폴더        : C:\py-practice\data
읽을 파일: C:\py-practice\data\menu.txt
```

현재 작업 폴더는 바뀌었지만, `HERE`를 기준으로 만든 경로는 그대로입니다.

```mermaid
flowchart TD
  t["터미널에서 python 실행"] --> cwd["현재 작업 폴더<br/>Path.cwd()"]
  s["스크립트 파일 here.py"] --> f["__file__"]
  f -->|"resolve().parent"| here["스크립트 폴더<br/>HERE"]
  cwd -->|"상대 경로 기준<br/>실행 위치마다 달라짐"| r1["memo.txt → 어디?"]
  here -->|"HERE / data / menu.txt<br/>항상 같음"| r2["C:\py-practice\data\menu.txt"]
```

상대 경로는 터미널에서 실행한 위치(현재 작업 폴더)를 기준으로 하므로 실행 위치마다 달라집니다. 스크립트 옆에 있는 데이터 파일을 읽을 때는 `Path(__file__).resolve().parent`로 스크립트 폴더를 구해 기준으로 삼으면 어디서 실행해도 같은 파일을 가리킵니다.

::: tip 규칙
- 사용자가 지정하는 입력 · 출력 파일(명령줄 인수 등)은 **현재 작업 폴더 기준** 상대 경로가 자연스럽습니다.
- 프로그램과 함께 배포되는 설정 · 템플릿 · 데이터 파일은 **스크립트 폴더 기준**(`HERE / ...`)으로 찾습니다.
- REPL(대화형 실행)에는 스크립트 파일이 없으므로 `__file__`이 정의되어 있지 않습니다.
:::

### 실습용 폴더 만들기: mkdir과 write_text

이후 예제에서 쓸 가상의 카페 자료 폴더를 만듭니다.

```python
# make_tree.py
from pathlib import Path

base = Path("cafe_data")
(base / "2026" / "10월").mkdir(parents=True, exist_ok=True)
(base / "2026" / "11월").mkdir(parents=True, exist_ok=True)
(base / "notice").mkdir(parents=True, exist_ok=True)

files = {
    "2026/10월/sales_1001.csv": "날짜,매출\n2026-10-01,320000\n",
    "2026/10월/sales_1002.csv": "날짜,매출\n2026-10-02,298000\n",
    "2026/11월/sales_1101.csv": "날짜,매출\n2026-11-01,341000\n",
    "2026/11월/memo.txt": "11월 신메뉴 회의\n",
    "notice/open.txt": "영업시간 안내\n",
    "menu.json": "{}\n",
}
for rel, text in files.items():
    (base / rel).write_text(text, encoding="utf-8")
print("cafe_data 폴더를 만들었습니다.")
```

```text
cafe_data 폴더를 만들었습니다.
```

만들어진 구조는 이렇습니다.

```mermaid
flowchart TD
  root["cafe_data/"] --> y["2026/"]
  root --> n["notice/"]
  root --> mj["menu.json"]
  y --> m10["10월/"]
  y --> m11["11월/"]
  m10 --> s1["sales_1001.csv"]
  m10 --> s2["sales_1002.csv"]
  m11 --> s3["sales_1101.csv"]
  m11 --> memo["memo.txt"]
  n --> op["open.txt"]
```

`cafe_data` 아래에 연도 폴더 `2026`(그 안에 `10월` · `11월`), 공지 폴더 `notice`, 그리고 `menu.json`이 있습니다. 매출 CSV 세 개는 월 폴더에 나뉘어 있습니다.

`mkdir()`의 두 옵션이 중요합니다.

| 옵션 | 뜻 | 없으면 생기는 일 |
|---|---|---|
| `parents=True` | 중간 폴더(`cafe_data`, `2026`)가 없으면 함께 만든다 | 중간 폴더가 없을 때 `FileNotFoundError` |
| `exist_ok=True` | 이미 있으면 조용히 넘어간다 | 이미 있을 때 `FileExistsError` |

"폴더가 없으면 만들고, 있으면 그냥 쓴다"는 대부분의 상황에서 `mkdir(parents=True, exist_ok=True)`를 한 묶음으로 씁니다. 두 오류는 자주 하는 실수에서 실제로 보여 줍니다.

### read_text와 write_text

`open()` + `with`를 쓰지 않고도 파일 전체를 한 번에 읽고 쓸 수 있습니다. 안에서 파일을 열고 닫는 것까지 알아서 합니다.

```python
# read_write_text.py
from pathlib import Path

p = Path("cafe_data") / "notice" / "today.txt"
n = p.write_text("오늘은 오후 6시에 마감합니다.\n", encoding="utf-8")
print("쓴 글자 수:", n)
print(repr(p.read_text(encoding="utf-8")))
print(p.read_text(encoding="utf-8").splitlines())
```

```text
쓴 글자 수: 18
'오늘은 오후 6시에 마감합니다.\n'
['오늘은 오후 6시에 마감합니다.']
```

- `write_text(문자열, encoding=...)`: `"w"` 모드처럼 **기존 내용을 지우고** 씁니다. 덧붙이기는 지원하지 않으므로 그때는 `p.open("a", encoding="utf-8")`을 씁니다.
- `read_text(encoding=...)`: 파일 전체를 문자열로 읽습니다.
- **여기서도 `encoding="utf-8"`을 꼭 적습니다.** 빠뜨리면 지난 레슨의 cp949 함정이 똑같이 생깁니다.
- 바이너리 파일은 `read_bytes()` / `write_bytes()`를 씁니다.
- 파일이 아주 크거나 한 줄씩 처리해야 하면 `with p.open(encoding="utf-8") as f:`처럼 `Path.open()`으로 열어 `for line in f`를 씁니다. 사용법은 내장 `open()`과 같습니다.

### 있는지 확인하기: exists · is_file · is_dir

```python
# exists.py
from pathlib import Path

for name in ["cafe_data", "cafe_data/menu.json", "cafe_data/없는파일.txt"]:
    p = Path(name)
    print(f"{name:24} exists={p.exists()!s:5} is_file={p.is_file()!s:5} is_dir={p.is_dir()}")
```

```text
cafe_data                exists=True  is_file=False is_dir=True
cafe_data/menu.json      exists=True  is_file=True  is_dir=False
cafe_data/없는파일.txt       exists=False is_file=False is_dir=False
```

(한글은 화면에서 영문보다 폭이 넓어 칸이 조금 어긋나 보입니다.)

- `exists()`: 파일이든 폴더든 있으면 `True`
- `is_file()`: 있고, **파일**이면 `True`
- `is_dir()`: 있고, **폴더**이면 `True`

없는 경로에 대해서는 셋 다 오류 없이 `False`를 돌려줍니다. 다만 [예외 처리 레슨](./01-exceptions)에서 본 것처럼, "확인 후 열기" 사이에 파일이 사라질 수도 있으므로 파일을 **여는** 코드는 `exists()` 검사보다 `try` / `except FileNotFoundError`가 더 안전합니다. `exists()`는 "폴더가 없으면 만든다", "결과 파일이 이미 있으면 덮어쓸지 묻는다" 같은 분기에 씁니다.

### 폴더 둘러보기: iterdir

```python
# iterdir.py
from pathlib import Path

base = Path("cafe_data")
for child in sorted(base.iterdir()):
    kind = "폴더" if child.is_dir() else "파일"
    print(f"[{kind}] {child.name}")
```

```text
[폴더] 2026
[파일] menu.json
[폴더] notice
```

`iterdir()`은 폴더 **바로 아래**의 항목(파일 · 폴더)을 하나씩 Path로 줍니다. 하위 폴더 속까지 들어가지는 않습니다. 돌려주는 순서는 운영체제가 정하므로 일정한 순서가 필요하면 `sorted()`로 감쌉니다.

### 패턴으로 찾기: glob과 rglob

**glob 패턴**은 와일드카드로 파일 이름을 찾는 표기법입니다.

| 패턴 | 뜻 | 예 |
|---|---|---|
| `*` | 아무 글자 0개 이상(폴더 구분자 제외) | `*.csv` → 모든 CSV |
| `?` | 아무 글자 정확히 1개 | `sales_100?.csv` |
| `[abc]` | 괄호 안 글자 중 하나 | `sales_10[01]*.csv` |
| `**` | 하위 폴더 여러 단계 | `**/*.csv` |

```python
# glob_demo.py
from pathlib import Path

base = Path("cafe_data")
print("glob('*.json'):", [p.name for p in base.glob("*.json")])
print("glob('*.csv'):", [p.name for p in base.glob("*.csv")])
print("glob('2026/*/*.csv'):")
for p in sorted(base.glob("2026/*/*.csv")):
    print("  ", p)
print("rglob('*.csv'):")
for p in sorted(base.rglob("*.csv")):
    print("  ", p.relative_to(base))
print("rglob('*.txt') 개수:", len(list(base.rglob("*.txt"))))
```

```text
glob('*.json'): ['menu.json']
glob('*.csv'): []
glob('2026/*/*.csv'):
   cafe_data\2026\10월\sales_1001.csv
   cafe_data\2026\10월\sales_1002.csv
   cafe_data\2026\11월\sales_1101.csv
rglob('*.csv'):
   2026\10월\sales_1001.csv
   2026\10월\sales_1002.csv
   2026\11월\sales_1101.csv
rglob('*.txt') 개수: 3
```

- `glob("*.csv")`가 빈 리스트인 이유: `glob`은 **그 폴더 바로 아래**만 봅니다. CSV는 `2026/10월/` 같은 하위 폴더에 있습니다.
- `glob("2026/*/*.csv")`: 단계를 직접 적으면 그 깊이에서 찾습니다.
- `rglob("*.csv")`: **모든 하위 폴더를 재귀적으로**(안쪽까지 계속 파고들며) 찾습니다. `glob("**/*.csv")`와 같습니다.
- `relative_to(base)`: `base`를 기준으로 한 상대 경로를 만들어 출력을 짧게 했습니다.
- `.txt`가 3개인 것은 `memo.txt`, `open.txt`, 그리고 앞 예제에서 만든 `today.txt`입니다.

`glob`과 `rglob`이 돌려주는 것은 리스트가 아니라 **한 번 꺼내 쓰면 끝나는 객체**입니다. 개수를 세거나 여러 번 쓰려면 `list()`나 `sorted()`로 감쌉니다(자주 하는 실수 5 참고).

#### 실전: 하위 폴더의 매출 파일 모두 합치기

```python
# total_sales.py
from pathlib import Path

base = Path("cafe_data")
total = 0
for csv_path in sorted(base.rglob("sales_*.csv")):
    lines = csv_path.read_text(encoding="utf-8").splitlines()
    date, amount = lines[1].split(",")
    total += int(amount)
    print(f"{csv_path.stem}: {int(amount):,}원")
print(f"합계: {total:,}원")
```

```text
sales_1001: 320,000원
sales_1002: 298,000원
sales_1101: 341,000원
합계: 959,000원
```

폴더가 몇 단계든, 파일이 몇 개든 `rglob` 한 줄로 모두 찾았습니다. `{값:,}`은 천 단위 쉼표를 넣는 f-string 서식입니다. 이 패턴은 [업무 자동화 1: 파일 정리 스크립트](../part10-practice/01-file-automation)에서 크게 확장합니다.

### 파일 정보: stat

```python
# stat_demo.py
from pathlib import Path

p = Path("cafe_data") / "menu.json"
info = p.stat()
print("크기(바이트):", info.st_size)
print("수정 시각(초):", type(info.st_mtime).__name__)
```

```text
크기(바이트): 4
수정 시각(초): float
```

`stat()`은 크기(`st_size`, 바이트), 마지막 수정 시각(`st_mtime`, 1970년 1월 1일부터 흐른 초) 같은 정보를 줍니다. `menu.json`에는 Windows에서 `{}` + `\r\n` 네 바이트가 저장되어 4가 나왔습니다. 수정 시각은 실행할 때마다 다르므로 값 대신 자료형만 찍었습니다. 사람이 읽는 날짜로 바꾸는 법은 [표준 라이브러리 투어](../part5-modules/03-stdlib-tour)의 `datetime`에서 배웁니다.

### 이름 바꾸기와 지우기

::: danger 지우는 코드는 되돌릴 수 없습니다
`unlink()`와 `rmdir()`은 휴지통을 거치지 않고 **바로 지웁니다.** 실습 폴더 밖의 경로를 넣지 않도록 주의하고, 실무 스크립트에서는 지우기 전에 대상 목록을 먼저 출력해 확인하는 습관을 들입니다.
:::

```python
# rename_delete.py
from pathlib import Path

p = Path("cafe_data") / "notice" / "today.txt"
new_p = p.rename(p.with_name("today_old.txt"))
print("이름 바꿈:", new_p.name, new_p.exists(), "| 옛 이름 존재:", p.exists())

new_p.unlink()
print("삭제 후 존재:", new_p.exists())
new_p.unlink(missing_ok=True)
print("없는 파일 unlink(missing_ok=True): 오류 없음")

empty = Path("cafe_data") / "empty_dir"
empty.mkdir(exist_ok=True)
empty.rmdir()
print("빈 폴더 삭제 후 존재:", empty.exists())
```

```text
이름 바꿈: today_old.txt True | 옛 이름 존재: False
삭제 후 존재: False
없는 파일 unlink(missing_ok=True): 오류 없음
빈 폴더 삭제 후 존재: False
```

| 메서드 | 하는 일 | 주의 |
|---|---|---|
| `p.rename(새경로)` | 이름 바꾸기 · 옮기기. 새 Path를 돌려줌 | Windows에서는 대상이 이미 있으면 `FileExistsError`. 무조건 덮어쓰려면 `replace()` |
| `p.unlink()` | 파일 지우기 | 없으면 `FileNotFoundError`. `missing_ok=True`(3.8+)면 조용히 넘어감 |
| `p.rmdir()` | **빈** 폴더 지우기 | 안에 무엇이 있으면 오류. 폴더째 지우기는 `shutil.rmtree()` |

`p` 변수는 여전히 옛 이름(`today.txt`)을 가리키므로 `p.exists()`는 `False`입니다. Path 객체는 **주소가 적힌 쪽지**일 뿐이고, 실제 파일과 함께 움직이지 않습니다.

### os.path와 비교

`pathlib`(3.4+)이 나오기 전에는 `os.path` 모듈의 함수로 **경로 문자열**을 다뤘습니다. 오래된 코드와 인터넷 예제에 여전히 많으므로 읽을 줄은 알아야 합니다.

```python
# ospath_compare.py
import os
import os.path
from pathlib import Path

# os.path 방식: 경로는 문자열
s = os.path.join("cafe_data", "2026", "11월", "memo.txt")
print("os.path.join :", s)
print("basename     :", os.path.basename(s))
print("dirname      :", os.path.dirname(s))
print("splitext     :", os.path.splitext(s))
print("exists       :", os.path.exists(s))

# pathlib 방식: 경로는 Path 객체
p = Path("cafe_data") / "2026" / "11월" / "memo.txt"
print("Path /       :", p)
print("name         :", p.name)
print("parent       :", p.parent)
print("stem, suffix :", (p.stem, p.suffix))
print("exists       :", p.exists())

print("open에 Path 그대로:", open(p, encoding="utf-8").readline().strip())
print("문자열로 바꾸기:", str(p), "|", os.fspath(p))
```

```text
os.path.join : cafe_data\2026\11월\memo.txt
basename     : memo.txt
dirname      : cafe_data\2026\11월
splitext     : ('cafe_data\\2026\\11월\\memo', '.txt')
exists       : True
Path /       : cafe_data\2026\11월\memo.txt
name         : memo.txt
parent       : cafe_data\2026\11월
stem, suffix : ('memo', '.txt')
exists       : True
open에 Path 그대로: 11월 신메뉴 회의
문자열로 바꾸기: cafe_data\2026\11월\memo.txt | cafe_data\2026\11월\memo.txt
```

| 하고 싶은 일 | os.path / os | pathlib |
|---|---|---|
| 경로 잇기 | `os.path.join(a, b)` | `Path(a) / b` |
| 파일 이름 | `os.path.basename(s)` | `p.name` |
| 상위 폴더 | `os.path.dirname(s)` | `p.parent` |
| 확장자 분리 | `os.path.splitext(s)` | `p.stem`, `p.suffix` |
| 있는지 | `os.path.exists(s)` | `p.exists()` |
| 파일인지 · 폴더인지 | `os.path.isfile(s)`, `os.path.isdir(s)` | `p.is_file()`, `p.is_dir()` |
| 절대 경로 | `os.path.abspath(s)` | `p.resolve()` |
| 현재 작업 폴더 | `os.getcwd()` | `Path.cwd()` |
| 폴더 만들기 | `os.makedirs(s, exist_ok=True)` | `p.mkdir(parents=True, exist_ok=True)` |
| 폴더 목록 | `os.listdir(s)` | `p.iterdir()` |
| 패턴 찾기 | `glob.glob("**/*.csv", recursive=True)` | `p.rglob("*.csv")` |
| 파일 지우기 | `os.remove(s)` | `p.unlink()` |
| 이름 바꾸기 | `os.rename(a, b)` | `p.rename(b)` |

- 새 코드는 **pathlib**을 씁니다. 메서드 이름이 짧고 일관되며, 경로와 문자열이 섞이는 실수를 줄여 줍니다.
- `open()`, `shutil`, `csv`, `json` 등 표준 라이브러리 대부분은 Path를 **그대로** 받습니다(3.6+). 옛 라이브러리가 문자열만 받으면 `str(p)`로 바꿔 넘깁니다.
- 위 예제의 `open(p, ...).readline()`은 비교용으로 짧게 쓴 것이고, 실제 코드에서는 `with`로 여는 것이 원칙입니다.

## 자주 하는 실수

트레이스백 중간에 보이는 `C:\Python313\Lib\pathlib\...`는 파이썬 설치 폴더 안의 표준 라이브러리 파일입니다. 설치 위치는 PC마다 다릅니다. 내가 고칠 곳은 그 위의 **내 파일** 줄입니다.

### 실수 1: 중간 폴더 없이 mkdir

```python
# mkdir_no_parents.py
from pathlib import Path

Path("backup/2026/11월").mkdir()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mkdir_no_parents.py", line 4, in <module>
    Path("backup/2026/11월").mkdir()
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^
  File "C:\Python313\Lib\pathlib\_local.py", line 722, in mkdir
    os.mkdir(self, mode)
    ~~~~~~~~^^^^^^^^^^^^
FileNotFoundError: [WinError 3] 지정된 경로를 찾을 수 없습니다: 'backup\\2026\\11월'
```

- **원인**: `backup`과 `backup/2026`이 아직 없습니다. `mkdir()`은 기본적으로 **마지막 한 단계만** 만듭니다. 오류 메시지는 한국어 Windows가 돌려준 문구입니다.
- **해결**: `mkdir(parents=True)`로 중간 폴더까지 만듭니다.

### 실수 2: 이미 있는 폴더를 mkdir

```python
# mkdir_exists.py
from pathlib import Path

Path("cafe_data").mkdir()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mkdir_exists.py", line 4, in <module>
    Path("cafe_data").mkdir()
    ~~~~~~~~~~~~~~~~~~~~~~~^^
  File "C:\Python313\Lib\pathlib\_local.py", line 722, in mkdir
    os.mkdir(self, mode)
    ~~~~~~~~^^^^^^^^^^^^
FileExistsError: [WinError 183] 파일이 이미 있으므로 만들 수 없습니다: 'cafe_data'
```

- **원인**: 스크립트를 두 번째 실행하면 폴더가 이미 있습니다.
- **해결**: `mkdir(exist_ok=True)`를 줍니다. 보통은 `parents=True, exist_ok=True`를 함께 씁니다.

### 실수 3: Path에 문자열을 + 로 붙이기

```python
# str_plus_path.py
from pathlib import Path

base = Path("cafe_data")
print(base + "/menu.json")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\str_plus_path.py", line 5, in <module>
    print(base + "/menu.json")
          ~~~~~^~~~~~~~~~~~~~
TypeError: unsupported operand type(s) for +: 'WindowsPath' and 'str'
```

- **원인**: Path는 `+`를 지원하지 않습니다. 경로 잇기는 `/` 연산자입니다.
- **해결**: `base / "menu.json"`. 파일 이름에 글자를 덧붙이고 싶다면 `base / f"{stem}_bak.txt"`나 `p.with_stem(p.stem + "_bak")`처럼 씁니다.

### 실수 4: 폴더를 read_text로 읽기

```python
# read_dir.py
from pathlib import Path

print(Path("cafe_data").read_text(encoding="utf-8"))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\read_dir.py", line 4, in <module>
    print(Path("cafe_data").read_text(encoding="utf-8"))
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\pathlib\_local.py", line 546, in read_text
    return PathBase.read_text(self, encoding, errors, newline)
           ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\pathlib\_abc.py", line 632, in read_text
    with self.open(mode='r', encoding=encoding, errors=errors, newline=newline) as f:
         ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\pathlib\_local.py", line 537, in open
    return io.open(self, mode, buffering, encoding, errors, newline)
           ~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
PermissionError: [Errno 13] Permission denied: 'cafe_data'
```

- **원인**: `cafe_data`는 폴더입니다. Windows는 폴더를 파일처럼 열려고 하면 "권한 거부(`PermissionError`)"를 돌려줍니다(macOS · 리눅스에서는 `IsADirectoryError`). 메시지만 보면 권한 문제로 오해하기 쉽습니다.
- **해결**: 경로가 파일인지 `is_file()`로 확인하고, 폴더 안의 파일은 `iterdir()`이나 `glob()`으로 찾아서 읽습니다.

### 실수 5: glob 결과를 두 번 쓰기

```python
# glob_once.py
from pathlib import Path

found = Path("cafe_data").rglob("*.csv")
print("첫 번째 세기:", len(list(found)))
print("두 번째 세기:", len(list(found)))
```

```text
첫 번째 세기: 3
두 번째 세기: 0
```

- **원인**: `glob` · `rglob`의 결과는 값을 하나씩 꺼내 주는 객체(이터레이터)라서 **한 번 다 꺼내면 비어 버립니다.** 오류도 나지 않으므로 알아채기 어렵습니다.
- **해결**: 여러 번 쓸 결과는 처음부터 `found = sorted(Path("cafe_data").rglob("*.csv"))`처럼 리스트로 만들어 둡니다. 원리는 [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)에서 배웁니다.

### 실수 6: / 오른쪽에 슬래시로 시작하는 경로

```python
# abs_join.py
from pathlib import Path

base = Path("cafe_data")
print(base / "notice")
print(base / "/notice")
print(base / "C:/temp")
```

```text
cafe_data\notice
\notice
C:\temp
```

- **원인**: `/` 오른쪽에 **절대 경로**(`/`나 드라이브로 시작)가 오면 왼쪽을 버리고 오른쪽만 남깁니다. `"/notice"`를 붙이면 `cafe_data`가 사라집니다. 사용자 입력을 그대로 붙이면 의도하지 않은 위치에 파일을 쓰게 될 수도 있습니다.
- **해결**: 붙이는 조각은 슬래시 없이(`"notice"`) 씁니다. 외부에서 받은 이름을 붙일 때는 결과 경로가 기준 폴더 안에 있는지(`resolve()` 후 `is_relative_to(base.resolve())`, 3.9+) 확인합니다.

## 직접 해 보기

### 문제 1 ⭐ 이름과 확장자 나누기

`["보고서_최종.docx", "logo.png", "archive.tar.gz", "README"]` 각각의 `stem`과 `suffix`를 출력하세요. `archive.tar.gz`와 `README`의 결과를 예상해 보고 확인합니다.

::: details 정답 보기
```python
# ex1_parts.py
from pathlib import Path

for name in ["보고서_최종.docx", "logo.png", "archive.tar.gz", "README"]:
    p = Path(name)
    print(f"{name:18} stem={p.stem!r:12} suffix={p.suffix!r}")
```

```text
보고서_최종.docx        stem='보고서_최종'     suffix='.docx'
logo.png           stem='logo'       suffix='.png'
archive.tar.gz     stem='archive.tar' suffix='.gz'
README             stem='README'     suffix=''
```

점이 여러 개면 마지막 것만 확장자로 보고, 확장자가 없으면 빈 문자열입니다.
:::

### 문제 2 ⭐⭐ 월별 폴더 만들기

`hanbit_market/2026/01월`, `02월`, `03월` 폴더를 만들고 각 폴더에 `README.txt`("2026년 N월 자료")를 쓰세요. 다시 실행해도 오류가 나지 않아야 합니다. 마지막에 `rglob("*")`으로 만든 항목을 모두 출력합니다.

::: details 정답 보기
```python
# ex2_mkdirs.py
from pathlib import Path

root = Path("hanbit_market")
for month in range(1, 4):
    folder = root / "2026" / f"{month:02d}월"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "README.txt").write_text(f"2026년 {month}월 자료\n", encoding="utf-8")

for p in sorted(root.rglob("*")):
    print(p.relative_to(root), "(폴더)" if p.is_dir() else "")
```

```text
2026 (폴더)
2026\01월 (폴더)
2026\01월\README.txt 
2026\02월 (폴더)
2026\02월\README.txt 
2026\03월 (폴더)
2026\03월\README.txt 
```

`f"{month:02d}"`는 숫자를 두 자리로 맞추고 빈자리를 0으로 채웁니다(1 → 01). 이렇게 해야 이름순 정렬이 월 순서와 같아집니다.
:::

### 문제 3 ⭐⭐ 확장자별 파일 개수

`cafe_data` 아래의 모든 **파일**을 확장자별로 세어 많은 순서대로 출력하세요. [Counter](../part3-collections/07-collections)를 쓰면 짧아집니다.

::: details 정답 보기
```python
# ex3_count_ext.py
from collections import Counter
from pathlib import Path

counts = Counter(p.suffix or "(없음)" for p in Path("cafe_data").rglob("*") if p.is_file())
for ext, n in counts.most_common():
    print(f"{ext}: {n}개")
```

이 레슨의 예제를 순서대로 실행한 뒤(`today.txt`는 지워진 상태)의 결과입니다.

```text
.csv: 3개
.txt: 2개
.json: 1개
```

`rglob("*")`은 폴더도 돌려주므로 `is_file()`로 걸렀습니다. `p.suffix or "(없음)"`은 확장자가 빈 문자열이면 "(없음)"을 씁니다.
:::

### 문제 4 ⭐⭐⭐ 텍스트 파일 백업

`cafe_data` 아래의 모든 `.txt` 파일을 `cafe_backup` 폴더에 `원래이름_bak.txt` 이름으로 복사하세요(내용을 읽어 새 파일에 쓰기). 어떤 파일을 어디로 복사했는지 출력합니다.

::: details 정답 보기
```python
# ex4_backup.py
from pathlib import Path

src_dir = Path("cafe_data")
backup_dir = Path("cafe_backup")
backup_dir.mkdir(exist_ok=True)

for src in sorted(src_dir.rglob("*.txt")):
    dst = backup_dir / f"{src.stem}_bak{src.suffix}"
    dst.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
    print(f"{src.relative_to(src_dir)} → {dst}")
```

```text
2026\11월\memo.txt → cafe_backup\memo_bak.txt
notice\open.txt → cafe_backup\open_bak.txt
```

서로 다른 폴더에 같은 이름의 파일이 있으면 백업 폴더에서 덮어써진다는 한계가 있습니다. 실무에서는 하위 폴더 구조를 그대로 살리거나(`backup_dir / src.relative_to(src_dir)`), 이진 파일까지 복사하는 `shutil.copy2()`를 씁니다.
:::

### 문제 5 ⭐⭐⭐ 가장 큰 파일 찾기

`cafe_data` 아래의 모든 파일을 크기(`stat().st_size`) 순으로 정렬해 큰 것 3개를 "크기 바이트  상대경로" 모양으로 출력하세요. 경로는 `/` 구분자로 통일합니다.

::: details 정답 보기
```python
# ex5_find_big.py
from pathlib import Path

base = Path("cafe_data")
items = []
for p in base.rglob("*"):
    if p.is_file():
        items.append((p.stat().st_size, p.relative_to(base)))

for size, rel in sorted(items, reverse=True)[:3]:
    print(f"{size:>4} 바이트  {rel.as_posix()}")
```

```text
  34 바이트  2026/11월/sales_1101.csv
  34 바이트  2026/10월/sales_1002.csv
  34 바이트  2026/10월/sales_1001.csv
```

`(크기, 경로)` 튜플을 정렬하면 크기가 먼저 비교되고, 크기가 같으면 경로로 비교됩니다. 세 CSV는 크기가 같아서 경로의 역순으로 나왔습니다. `as_posix()`로 구분자를 `/`로 통일했습니다.
:::

## 확인 퀴즈

**1.** `Path("data") / "2026" / "a.csv"`의 `name`, `stem`, `suffix`, `parent`는 각각 무엇인가요?

::: details 정답
`name`은 `a.csv`, `stem`은 `a`, `suffix`는 `.csv`, `parent`는 `data/2026`(Windows에서는 `data\2026`으로 표시)입니다.
:::

**2.** 같은 스크립트가 VS Code에서는 `FileNotFoundError`, 터미널에서는 잘 동작합니다. 가장 가능성 높은 원인과 해결책은?

::: details 정답
상대 경로가 현재 작업 폴더를 기준으로 해석되는데, 두 환경의 현재 작업 폴더가 달라서입니다. `Path(__file__).resolve().parent`로 스크립트 폴더를 구해 그 기준으로 경로를 만들면 어디서 실행해도 같은 파일을 찾습니다.
:::

**3.** `mkdir(parents=True, exist_ok=True)`의 두 옵션은 각각 어떤 오류를 막나요?

::: details 정답
`parents=True`는 중간 폴더가 없을 때의 `FileNotFoundError`를, `exist_ok=True`는 폴더가 이미 있을 때의 `FileExistsError`를 막습니다.
:::

**4.** `glob("*.csv")`와 `rglob("*.csv")`의 차이는?

::: details 정답
`glob("*.csv")`는 그 폴더 바로 아래만 찾고, `rglob("*.csv")`는 모든 하위 폴더까지 재귀적으로 찾습니다(`glob("**/*.csv")`와 같음).
:::

**5.** `p.with_suffix(".bak")`를 실행하면 디스크의 파일 이름이 바뀌나요?

::: details 정답
바뀌지 않습니다. 확장자를 바꾼 새 Path 객체를 돌려줄 뿐입니다. 실제 파일 이름을 바꾸려면 `p.rename(p.with_suffix(".bak"))`처럼 `rename()`을 호출해야 합니다.
:::

## 정리

- 경로는 `Path`로 만들고 `/`로 잇습니다. 운영체제에 맞는 구분자를 알아서 씁니다.
- `name` · `stem` · `suffix` · `parent`로 조각을 꺼내고, `with_suffix` · `with_name`으로 바꾼 새 경로를 만듭니다.
- 상대 경로는 현재 작업 폴더 기준입니다. 스크립트 옆 파일은 `Path(__file__).resolve().parent`를 기준으로 찾습니다.
- 폴더는 `mkdir(parents=True, exist_ok=True)`, 파일 전체는 `read_text` / `write_text`(항상 `encoding="utf-8"`)로 다룹니다.
- `iterdir()`은 바로 아래, `glob()`은 패턴, `rglob()`은 모든 하위 폴더를 찾습니다. 결과는 한 번만 쓸 수 있으니 필요하면 리스트로 만듭니다.
- 새 코드는 `os.path` 대신 `pathlib`을 쓰고, `unlink` · `rmdir`처럼 지우는 동작은 신중하게 씁니다.

## 다음 단계

경로를 자유롭게 다룰 수 있게 됐으니, 업무에서 가장 많이 주고받는 데이터 파일인 **CSV**를 제대로 읽고 쓰는 법을 배웁니다. 엑셀에서 한글이 깨지지 않게 저장하는 법도 함께 다룹니다. → [CSV 파일 다루기](./05-csv)
