---
title: '코드 스타일: PEP 8과 ruff'
---

# 코드 스타일: PEP 8과 ruff

<LessonMeta level="중급" :minutes="35" prev="fixture · tmp_path · conftest · parametrize · monkeypatch · mock으로 테스트를 짧고 독립적으로 만들었습니다." />

## 이번에 배울 것

- **PEP 8**: 파이썬 공식 스타일 안내서의 핵심 규칙
- **린터**(linter)와 **포매터**(formatter)의 차이
- **ruff** 설치와 `ruff check`로 문제 찾기, 출력 읽는 법
- `ruff check --fix`로 자동 수정, "안전한 수정"과 "안전하지 않은 수정"
- `ruff format`으로 코드 모양을 한 가지로 맞추기, `--diff` · `--check`
- `pyproject.toml`의 **`[tool.ruff]`** 설정: 줄 길이, 규칙 켜고 끄기, 파일별 예외
- `# noqa`로 한 줄만 예외 두기, `ruff rule`로 규칙 설명 보기
- 포맷 · 린트 · 테스트를 한 번에 돌리는 습관

## 먼저 알아 둘 것

- 가상 환경에 패키지 설치하기([pip와 가상 환경](../part5-modules/06-pip-venv))
- 01 · 02 레슨의 pytest 실행(마지막 직접 해 보기에서 씁니다)
- TOML 형식을 처음 본다면: `[이름]`은 **표**(table, 설정 묶음), `키 = 값`은 설정 한 줄입니다. 문자열은 큰따옴표, 리스트는 대괄호로 씁니다.

이 레슨의 예제는 ruff 0.17.6으로 실행했습니다. ruff는 빠르게 발전하는 도구라 버전에 따라 **기본으로 켜진 규칙과 출력 모양이 다를 수 있습니다**. 특히 0.16.0(2026-07)에서 기본 규칙이 크게 바뀌었으며, 이 내용은 본문에서 다시 설명합니다.

## 비유로 이해하기

한빛 카페 본사가 매장마다 메뉴판을 만들게 했더니, 매장마다 글꼴도 다르고 가격 표기도 "4,500원", "4500", "₩4.5"로 제각각입니다. 손님은 헷갈리고, 본사 검토 담당자는 내용보다 모양을 지적하느라 시간을 다 씁니다.

- **PEP 8**은 본사가 정한 **메뉴판 작성 안내서**입니다. "가격은 쉼표를 찍어 원 단위로", "메뉴 이름은 왼쪽 정렬".
- **포매터**(ruff format)는 메뉴판을 넣으면 안내서대로 **글꼴 · 간격 · 정렬을 자동으로 다시 찍어 주는 인쇄기**입니다. 사람이 신경 쓸 필요가 없습니다.
- **린터**(ruff check)는 **검수 담당자**입니다. 모양뿐 아니라 "없는 메뉴가 적혀 있다", "가격 칸이 비어 있다"처럼 **내용상의 실수**도 찾아냅니다. 일부는 직접 고쳐 주고(`--fix`), 나머지는 표시만 해 줍니다.

## 개념 설명

### PEP 8: 파이썬 스타일 안내서

**PEP 8**은 파이썬 코드를 어떻게 쓰면 읽기 좋은지 정리한 공식 문서입니다. "코드는 쓰는 횟수보다 읽히는 횟수가 훨씬 많다"는 생각에서 출발합니다. 핵심만 추리면 이렇습니다.

| 항목 | 규칙 | 좋은 예 | 나쁜 예 |
|---|---|---|---|
| 들여쓰기 | 스페이스 4칸(탭 아님) | `····return total` | 탭, 2칸 |
| 줄 길이 | 79자(팀에서 88~120으로 늘리는 경우 많음) | | 한 줄 150자 |
| 빈 줄 | 최상위 함수 · 클래스 사이 2줄, 메서드 사이 1줄 | | 빈 줄 없음 |
| import | 파일 맨 위, 한 줄에 하나, 표준 → 외부 → 내 모듈 순 | `import os` 줄 따로 `import sys` | `import os, sys` |
| 공백 | 연산자 양옆 한 칸, 쉼표 뒤 한 칸, 괄호 안쪽은 붙임 | `total = a + b`, `f(x, y)` | `total=a+b`, `f( x ,y )` |
| 기본값 `=` | 키워드 인수 · 기본값의 `=`에는 공백 없음 | `def f(qty=1)` | `def f(qty = 1)` |
| 함수 · 변수 이름 | `snake_case`(소문자 + 밑줄) | `calc_total` | `CalcTotal`, `calcTotal` |
| 클래스 이름 | `CapWords` | `OrderItem` | `order_item` |
| 상수 | `UPPER_CASE` | `MAX_QTY = 99` | `maxQty = 99` |
| None 비교 | `is` / `is not` | `if x is None:` | `if x == None:` |
| bool 비교 | 그대로 쓰기 | `if is_open:` | `if is_open == True:` |
| 예외 | 잡을 예외를 구체적으로 | `except ValueError:` | `except:` |

규칙을 외울 필요는 없습니다. 이것을 대신 지켜 주는 도구가 ruff입니다. 다만 **왜** 그런 규칙이 있는지는 알아 두면 도구가 지적할 때 이해가 빠릅니다. 예를 들어 `x == None` 대신 `x is None`을 쓰는 이유는, `==`는 객체가 `__eq__`를 바꿔 정의하면 엉뚱하게 동작할 수 있지만 `is`는 "정말 같은 None 객체인가"만 보기 때문입니다.

### 린터와 포매터

| 구분 | 린터(linter) | 포매터(formatter) |
|---|---|---|
| 하는 일 | 규칙 위반 · 버그 가능성을 **찾아 알림** | 코드 **모양을 다시 씀** |
| 예 | 안 쓰는 import, 정의 안 된 이름, `except:` | 공백, 줄바꿈, 따옴표, 괄호 배치 |
| 동작을 바꾸나 | 자동 수정이 동작을 바꿀 수도 있음(안전하지 않은 수정) | 동작은 절대 바꾸지 않음 |
| ruff 명령 | `ruff check` | `ruff format` |
| 예전 도구 | flake8, pylint, isort, pyupgrade | black |

**ruff**는 Rust 언어로 만든 매우 빠른 파이썬 린터 겸 포매터입니다. flake8 · isort · pyupgrade · black 등 여러 도구가 하던 일을 하나로 합쳤고, 수백 가지 규칙을 지원합니다. Part 5에서 배운 [uv](../part5-modules/07-uv)를 만든 회사(Astral)가 만들었습니다. 규칙에는 `F401`처럼 **코드**가 붙어 있고, 앞 글자가 출신 도구를 나타냅니다.

| 접두어 | 출신 | 주로 잡는 것 |
|---|---|---|
| `F` | Pyflakes | 안 쓰는 import · 변수, 정의 안 된 이름 등 **실제 버그** |
| `E`, `W` | pycodestyle | PEP 8 스타일 |
| `I` | isort | import 정렬 |
| `N` | pep8-naming | 이름 짓기 규칙 |
| `UP` | pyupgrade | 옛 문법을 최신 문법으로 |
| `B` | flake8-bugbear | 버그가 되기 쉬운 패턴(가변 기본값 등) |
| `S` | flake8-bandit | 보안 문제 가능성 |

### 설치

가상 환경에 설치합니다.

::: code-group

```powershell [Windows]
cd C:\py-practice\cafe-test
.venv\Scripts\Activate.ps1
python -m pip install ruff
ruff --version
```

```bash [macOS/Linux]
cd ~/py-practice/cafe-test
source .venv/bin/activate
python -m pip install ruff
ruff --version
```

:::

```text
ruff 0.17.6
```

VS Code를 쓴다면 확장 마켓에서 **Ruff**(게시자 Astral Software) 확장을 설치하면 저장할 때마다 밑줄로 문제를 보여 주고, 설정에 따라 저장 시 자동 포맷도 해 줍니다.

### ruff check: 문제 찾기

일부러 엉망으로 쓴 파일입니다.

```python
# messy.py
import os, sys
import json
from typing import List


def CalcTotal( order:dict , discount = 0 ) :
    total=0
    for menu,qty in order.items() :
        if menu == None:
            continue
        total+=PRICES[menu]*qty
    unused = 123
    return total*(1-discount)

def print_menu(items: List[str]):
    for i in range(len(items)):
        print( "%d. %s" % (i+1, items[i]) )
    l = lambda x: x*2
    try:
        json.loads("{}")
    except:
        pass
```

(첫 줄 주석은 설명용이고, 실제 검사한 파일에는 주석 없이 `import os, sys`가 1번째 줄입니다.)

```powershell
ruff check messy.py
```

출력이 길어서 처음 두 개와 마지막 요약만 옮깁니다.

```text
I001 [*] Import block is un-sorted or un-formatted
 --> messy.py:1:1
  |
1 | / import os, sys
2 | | import json
3 | | from typing import List
  | |_______________________^
help: Organize imports
  |
  - import os, sys
1 | import json
2 + import os
3 + import sys
4 | from typing import List
  |

F401 [*] `os` imported but unused
 --> messy.py:1:8
  |
1 | import os, sys
  |        ^^
2 | import json
3 | from typing import List
  |
help: Remove unused import
  |
  - import os, sys
1 | import json
  |

...

Found 11 errors.
[*] 4 fixable with `--fix` (2 unsafe fixes available with `--fix --unsafe-fixes`).
```

문제 하나를 읽는 법:

- 첫 줄 **`F401 [*] `os` imported but unused`**: 규칙 코드(`F401`), 자동 수정 가능 표시(`[*]`), 설명("os를 import했지만 쓰지 않음").
- **`--> messy.py:1:8`**: 파일 : 줄 : 칸. VS Code 터미널에서 `Ctrl` + 클릭하면 그 위치로 갑니다.
- 가운데 상자: 문제가 있는 코드와 `^^` 표시.
- **`help:`**: 고치는 방법. `-` 줄은 지워질 줄, `+` 줄은 새로 생길 줄입니다.
- 마지막 요약: 11개 중 4개는 `--fix`로 고칠 수 있고, 2개는 `--unsafe-fixes`를 붙여야 고칠 수 있다는 뜻입니다.

출력이 길면 `--output-format concise`로 한 줄씩 볼 수 있고, `--statistics`로 규칙별 개수를 볼 수 있습니다.

```powershell
ruff check --statistics messy.py
```

```text
2	F401 	[*] unused-import
2	F841 	[ ] unused-variable
1	E722 	[ ] bare-except
1	UP035	[ ] deprecated-import
1	UP006	[*] non-pep585-annotation
1	UP031	[ ] printf-string-formatting
1	S110 	[ ] try-except-pass
1	F821 	[ ] undefined-name
1	I001 	[*] unsorted-imports
Found 11 errors.
[*] 4 fixable with `--fix` (2 unsafe fixes available with `--fix --unsafe-fixes`).
```

찾은 문제를 정리하면 이렇습니다.

| 코드 | 내용 | 심각도 |
|---|---|---|
| `F821` | `PRICES`가 정의되지 않음 | **실행하면 `NameError`**. 진짜 버그 |
| `F401` | `os`, `sys`를 쓰지 않음 | 불필요한 코드 |
| `F841` | `unused`, `l`을 만들고 쓰지 않음 | 실수일 가능성 |
| `E722` | `except:`(모든 예외를 잡음) | `Ctrl+C`까지 삼키는 위험한 습관 |
| `S110` | `try`-`except`-`pass`(예외를 조용히 무시) | 오류 원인을 숨김 |
| `I001` | import 순서가 정리되지 않음 | 스타일 |
| `UP035`, `UP006` | `typing.List` 대신 `list`(3.9+) | 옛 문법 |
| `UP031` | `%` 포맷 대신 f-string 등 | 옛 문법 |

`F821` 하나만으로도 ruff를 쓸 이유가 충분합니다. 이 함수를 실제로 부르기 전까지는 `NameError`가 나지 않으므로, 테스트가 없다면 운영 중에 처음 발견될 수 있는 버그입니다.

::: info ruff 0.16부터 기본 규칙이 크게 바뀌었습니다
ruff 0.15까지는 아무 설정이 없으면 `E4` · `E7` · `E9` · `F` 규칙(59개)만 검사했습니다. 0.16.0(2026-07-23)부터 기본으로 켜지는 규칙이 413개로 늘고(위 출력의 `I`, `UP`, `S` 규칙이 그 예), 대신 주관적이라고 판단한 `E711`(None 비교) · `E701`(한 줄에 여러 문장) 등 E · F 규칙 18개가 기본에서 빠졌습니다. 그래서 위 `messy.py`의 `menu == None`은 기본 설정에서는 지적되지 않았습니다. 예전 기본값으로 되돌리려면 설정에 `select = ["E4", "E7", "E9", "F"]`를 적습니다(뒤의 설정 절 참고). 팀에서는 **ruff 버전을 고정**해 두어야 버전이 바뀔 때 갑자기 검사 결과가 달라지는 일을 막을 수 있습니다.
:::

### ruff check --fix: 자동 수정

```powershell
ruff check --fix messy.py
```

```text
F821 Undefined name `PRICES`
  --> messy.py:9:16
   |
 7 |         if menu == None:
 8 |             continue
 9 |         total+=PRICES[menu]*qty
   |                ^^^^^^
10 |     unused = 123
11 |     return total*(1-discount)
   |

...

Found 10 errors (4 fixed, 6 remaining).
2 unsafe fixes available with `--fix --unsafe-fixes`.
```

(중간의 남은 문제 5개는 줄였습니다.) 고친 결과 파일의 앞부분은 이렇게 바뀌었습니다.

```python
import json


def CalcTotal( order:dict , discount = 0 ) :
    ...


def print_menu(items: list[str]):
    ...
```

- 안 쓰는 `os`, `sys` import를 지우고, 그 결과 정렬도 맞춰졌고, `List[str]`이 `list[str]`로 바뀌면서 필요 없어진 `typing` import도 지워졌습니다.
- 줄 번호가 앞당겨진 것은 import 줄이 줄었기 때문입니다.
- `PRICES` 정의, `except:` 같은 것은 **사람이 판단해야** 하므로 고치지 않고 남겼습니다.

**안전한 수정과 안전하지 않은 수정**: ruff는 동작이 바뀔 가능성이 있는 수정을 "unsafe"로 따로 분류합니다. 예를 들어 `unused = 123`을 지우는 것은 대부분 괜찮지만, 그 줄이 함수 호출이라 부작용(파일 쓰기 등)이 있다면 지우면 동작이 바뀝니다. 그래서 `--fix`만으로는 고치지 않고, `--fix --unsafe-fixes`를 줬을 때만 고칩니다. 안전하지 않은 수정은 적용한 뒤 반드시 변경 내용을 눈으로 확인하고 테스트를 돌립니다.

::: warning 자동 수정 전에는 커밋하거나 백업하세요
`--fix`와 `ruff format`은 파일을 **직접 덮어씁니다**. git을 쓴다면 먼저 커밋해 두고 `git diff`로 바뀐 내용을 확인합니다. git을 쓰지 않는다면 `ruff check --diff`, `ruff format --diff`로 바뀔 내용을 먼저 봅니다.
:::

### ruff format: 모양 맞추기

먼저 `--diff`로 무엇이 바뀔지 봅니다. 파일은 바뀌지 않습니다.

```powershell
ruff format --diff messy.py
```

```text
--- messy.py
+++ messy.py
@@ -1,19 +1,20 @@
 import json
 
 
-def CalcTotal( order:dict , discount = 0 ) :
-    total=0
-    for menu,qty in order.items() :
+def CalcTotal(order: dict, discount=0):
+    total = 0
+    for menu, qty in order.items():
         if menu == None:
             continue
-        total+=PRICES[menu]*qty
+        total += PRICES[menu] * qty
     unused = 123
-    return total*(1-discount)
+    return total * (1 - discount)
+
 
 def print_menu(items: list[str]):
     for i in range(len(items)):
-        print( "%d. %s" % (i+1, items[i]) )
-    l = lambda x: x*2
+        print("%d. %s" % (i + 1, items[i]))
+    l = lambda x: x * 2
     try:
         json.loads("{}")
     except:

1 file would be reformatted
```

`-`는 지금 모양, `+`는 바뀔 모양입니다. 괄호 안 공백 제거, 연산자 양옆 공백, 쉼표 뒤 공백, 기본값 `=` 공백 제거, 함수 사이 빈 줄 2개가 맞춰졌습니다. 이제 실제로 적용합니다.

```powershell
ruff format messy.py
```

```text
1 file reformatted
```

```python
import json


def CalcTotal(order: dict, discount=0):
    total = 0
    for menu, qty in order.items():
        if menu == None:
            continue
        total += PRICES[menu] * qty
    unused = 123
    return total * (1 - discount)


def print_menu(items: list[str]):
    for i in range(len(items)):
        print("%d. %s" % (i + 1, items[i]))
    l = lambda x: x * 2
    try:
        json.loads("{}")
    except:
        pass
```

모양은 깔끔해졌지만 **내용상의 문제는 그대로**입니다. 포매터는 동작을 바꾸지 않기 때문입니다. 남은 문제를 확인합니다.

```powershell
ruff check --output-format concise messy.py
```

```text
messy.py:9:18: F821 Undefined name `PRICES`
messy.py:10:5: F841 Local variable `unused` is assigned to but never used
messy.py:16:15: UP031 Use format specifiers instead of percent format
messy.py:17:5: F841 Local variable `l` is assigned to but never used
messy.py:20:5: E722 Do not use bare `except`
messy.py:20:5: S110 `try`-`except`-`pass` detected, consider logging the exception
Found 6 errors.
2 unsafe fixes available with `--fix --unsafe-fixes`.
```

긴 줄은 포매터가 괄호로 감싸 여러 줄로 나눠 줍니다.

```python
message = "한빛 카페 " + "아메리카노 4500원, 카페라테 5000원, 녹차 4800원, 바닐라 라테 5500원, 콜드브루 5200원" + " 입니다"
```

`ruff format` 후:

```python
message = (
    "한빛 카페 "
    + "아메리카노 4500원, 카페라테 5000원, 녹차 4800원, 바닐라 라테 5500원, 콜드브루 5200원"
    + " 입니다"
)
```

가운데 문자열은 그 자체로 기본 줄 길이(88자)를 넘지만, 포매터는 **문자열 내용을 쪼개지 않습니다**. 이런 줄은 사람이 나눠야 합니다.

| 명령 | 뜻 |
|---|---|
| `ruff format .` | 현재 폴더의 모든 `.py` 파일 포맷 |
| `ruff format --diff 파일` | 바뀔 내용만 보여 줌(파일은 그대로) |
| `ruff format --check .` | 포맷이 필요한 파일이 있으면 종료 코드 1(CI용) |

### 사람이 고친 최종 모습

남은 문제를 손으로 고치면 이렇게 됩니다.

```python
# cafe_clean.py
import json
import logging

PRICES = {"아메리카노": 4500, "카페라테": 5000}
logger = logging.getLogger(__name__)


def calc_total(order: dict[str, int], discount: float = 0) -> float:
    total = 0
    for menu, qty in order.items():
        if menu is None:
            continue
        total += PRICES[menu] * qty
    return total * (1 - discount)


def print_menu(items: list[str]) -> None:
    for i, item in enumerate(items, start=1):
        print(f"{i}. {item}")
    try:
        json.loads("{}")
    except json.JSONDecodeError:
        logger.exception("JSON 해석 실패")
```

(실제 검사한 파일에는 첫 줄 주석이 없습니다.)

```powershell
ruff check cafe_clean.py
ruff format --check cafe_clean.py
```

```text
All checks passed!
1 file already formatted
```

- `PRICES`를 정의하고, 함수 이름을 `snake_case`로, `== None`을 `is None`으로 바꿨습니다.
- `range(len(...))` 대신 `enumerate`, `%` 포맷 대신 f-string을 썼습니다.
- `except:` + `pass` 대신 구체적인 예외를 잡고 로그를 남겼습니다([logging](../part5-modules/05-logging)).
- 기본값에 타입 힌트가 붙으면 `discount: float = 0`처럼 `=` 양옆에 공백을 둡니다. PEP 8의 예외 규칙이며 포매터가 알아서 맞춥니다.

### pyproject.toml의 [tool.ruff] 설정

프로젝트 폴더의 `pyproject.toml`에 ruff 설정을 적어 두면, 팀원 모두가 같은 규칙으로 검사합니다. ruff는 검사하는 파일에서 위쪽 폴더로 올라가며 가장 가까운 `pyproject.toml`(또는 `ruff.toml`)을 찾아 씁니다.

```toml
[tool.ruff]
line-length = 100          # 한 줄 최대 길이(기본 88)
target-version = "py313"   # 이 버전 문법 기준으로 검사·변환

[tool.ruff.lint]
extend-select = ["E711", "E712", "N"]   # 기본 규칙에 더할 것: None·True 비교, 이름 짓기(pep8-naming)
ignore = ["S110"]                       # 끌 규칙

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101"]       # 테스트에서는 assert 사용 허용

[tool.ruff.format]
quote-style = "double"
```

| 설정 | 뜻 |
|---|---|
| `[tool.ruff]` `line-length` | 줄 길이 기준. 포매터와 `E501` 규칙이 함께 씀 |
| `target-version` | 대상 파이썬 버전. `UP` 규칙이 이 버전에서 쓸 수 있는 문법으로만 바꿈. 생략하면 `[project]`의 `requires-python`을 참고 |
| `[tool.ruff.lint]` `select` | 켤 규칙 목록을 **통째로 정함**(기본값을 대체) |
| `extend-select` | 기본 규칙에 **더함** |
| `ignore` | 끌 규칙 |
| `per-file-ignores` | 파일 패턴별로 끌 규칙 |
| `[tool.ruff.format]` | 포매터 설정(따옴표 종류 등) |

`S101`(assert 사용 경고)은 `S` 규칙을 통째로 켰을 때 테스트 파일까지 지적되는 것을 막으려고 흔히 넣는 예외입니다. pytest는 `assert`로 검사하기 때문입니다.

이 설정으로 `messy.py`를 다시 검사하면 이름 규칙과 None 비교도 잡힙니다.

```text
messy.py:4:5: N802 Function name `CalcTotal` should be lowercase
messy.py:7:20: E711 Comparison to `None` should be `cond is None`
messy.py:9:18: F821 Undefined name `PRICES`
messy.py:10:5: F841 Local variable `unused` is assigned to but never used
messy.py:16:15: UP031 Use format specifiers instead of percent format
messy.py:17:5: F841 Local variable `l` is assigned to but never used
messy.py:20:5: E722 Do not use bare `except`
Found 7 errors.
3 unsafe fixes available with `--fix --unsafe-fixes`.
```

`S110`은 `ignore`했으므로 빠졌습니다.

처음 도입할 때는 기본 규칙으로 시작해 `--fix`로 고칠 수 있는 것부터 정리하고, 팀이 합의한 규칙을 `extend-select`로 하나씩 늘리는 것을 권합니다. 처음부터 `select = ["ALL"]`(모든 규칙)을 켜면 서로 충돌하는 규칙까지 켜져 수천 개의 지적에 묻힙니다.

### # noqa: 한 줄만 예외

일부러 규칙을 어기는 줄에는 줄 끝에 `# noqa: 규칙코드`를 붙입니다.

```python
# noqa_demo.py
import os  # noqa: F401  (다른 모듈이 이 모듈을 통해 os를 쓰므로 일부러 남김)
import sys
```

(실제 검사한 파일에는 첫 줄 주석이 없어 `import os` 줄이 1번째, `import sys`가 2번째 줄입니다.)

```text
noqa_demo.py:2:8: F401 [*] `sys` imported but unused
Found 1 error.
[*] 1 fixable with `--fix`.
```

1번째 줄의 `os`는 지적되지 않고 2번째 줄의 `sys`만 남았습니다.

- 규칙 코드 없이 `# noqa`만 쓰면 그 줄의 **모든** 규칙을 끕니다. 다른 문제까지 숨기므로 항상 코드를 적습니다.
- 왜 예외인지 이유를 함께 적어 둡니다. 나중에 읽는 사람이 지워도 되는지 판단할 수 있습니다.
- `noqa`가 많아진다면 규칙 자체가 팀에 맞지 않는 것이니 설정에서 끄는 편이 낫습니다.

### ruff rule: 규칙 설명 보기

지적받은 규칙이 왜 문제인지 궁금하면 `ruff rule 코드`로 설명을 봅니다.

```powershell
ruff rule F401
```

```text
# unused-import (F401)

Derived from the **Pyflakes** linter.

Fix is sometimes available.

## What it does
Checks for unused imports.

## Why is this bad?
Unused imports add a performance overhead at runtime, and risk creating
import cycles. They also increase the cognitive load of reading the code.
...
```

(뒷부분은 줄였습니다.) "무엇을 검사하나(What it does)", "왜 나쁜가(Why is this bad?)", 예시 코드가 영어로 나옵니다. 같은 내용을 [ruff 규칙 문서](https://docs.astral.sh/ruff/rules/)에서도 볼 수 있습니다.

### 언제 돌리나요?

```mermaid
flowchart LR
  a["저장할 때<br/>VS Code Ruff 확장"] --> b["커밋 전<br/>ruff format · ruff check · pytest"]
  b --> c["코드 올릴 때<br/>CI에서 --check로 다시 검사"]
```

- **저장할 때**: 편집기 확장으로 실시간 확인과 자동 포맷.
- **커밋 전**: 포맷 → 린트 → 테스트를 한 번에 돌립니다(직접 해 보기 5번). `pre-commit`이라는 도구로 git 커밋 직전에 자동으로 돌리게 할 수도 있습니다.
- **CI**: `ruff format --check .`과 `ruff check .`가 실패하면 병합을 막습니다.

## 자주 하는 실수

### 실수 1: 설정 키 이름 오타

```toml
[tool.ruff]
line_length = 100
```

```text
ruff failed
  Cause: Failed to parse C:\py-practice\cafe-test\pyproject.toml
  Cause: TOML parse error at line 1, column 1
  |
1 | [tool.ruff]
  | ^^^^^^^^^^^
unknown field `line_length`
```

- **원인**: ruff 설정 키는 **하이픈**(`line-length`)을 씁니다. 파이썬 변수처럼 밑줄로 쓰면 알 수 없는 키라며 아예 실행을 멈춥니다(종료 코드 2).
- **해결**: `line-length`, `target-version`, `extend-select`, `per-file-ignores`처럼 하이픈으로 씁니다. 메시지 마지막 줄의 `unknown field` 뒤에 틀린 키 이름이 나옵니다.

### 실수 2: 포매터가 버그를 고쳐 줄 거라고 생각하기

```text
messy.py:9:18: F821 Undefined name `PRICES`
```

- **원인**: `ruff format`은 모양만 바꿉니다. `ruff format` 후에도 `F821` 같은 문제는 그대로 남습니다.
- **해결**: 포맷과 린트를 **둘 다** 돌립니다. 순서는 `ruff check --fix` → `ruff format` → `ruff check`가 무난합니다.

### 실수 3: `--unsafe-fixes`를 확인 없이 적용하기

```text
note: This is an unsafe fix and may change runtime behavior
```

- **원인**: 안전하지 않은 수정은 동작을 바꿀 수 있습니다. 예를 들어 `l = lambda x: x*2`의 수정 제안은 `lambda x: x*2`만 남기는 것인데, 이것이 원래 의도(나중에 `l`을 쓰려던 것)와 맞는지는 사람만 압니다.
- **해결**: `--diff`로 먼저 보고, 적용 후에는 `git diff`와 테스트로 확인합니다. 의도를 알 수 없는 코드는 직접 고칩니다.

### 실수 4: 문법 오류가 있는 파일 검사하기

```python
# broken.py
def f(:
    pass
```

```text
broken.py:1:7: invalid-syntax: Expected a parameter or the end of the parameter list
broken.py:1:8: invalid-syntax: Expected `)`, found newline
Found 2 errors.
```

(실제 검사한 파일에는 첫 줄 주석이 없습니다.)

- **원인**: 파이썬 문법에 맞지 않으면 ruff가 코드를 해석하지 못해 `invalid-syntax`를 보고합니다. 이 상태에서는 다른 규칙 검사나 포맷이 제대로 되지 않습니다.
- **해결**: 문법 오류부터 고칩니다. 오히려 실행하기 전에 문법 오류를 알려 주니 편리합니다.

### 실수 5: `# noqa`를 코드 없이 남발하기

- **원인**: `# noqa`만 쓰면 그 줄의 모든 규칙을 끕니다. 나중에 그 줄에 진짜 버그(`F821` 등)가 생겨도 숨겨집니다.
- **해결**: `# noqa: F401`처럼 규칙 코드를 적고 이유를 남깁니다. 같은 예외가 여러 곳이면 `per-file-ignores`나 `ignore` 설정으로 옮깁니다.

## 직접 해 보기

### 문제 1 ⭐ 검사 결과 분류하기

다음 `ex_menu.py`를 `ruff check --output-format concise --extend-select E711,E701,N ex_menu.py`로 검사하고, 지적된 문제를 "자동 수정 가능(`[*]`)"과 "사람이 고쳐야 함"으로 나눠 보세요.

```python
import sys
import os
def AddItem(Cart,item ,qty=1):
    if qty == None: qty = 1
    Cart[item]=Cart.get(item,0)+qty
    return Cart
```

::: details 정답 보기
```text
ex_menu.py:1:1: I001 [*] Import block is un-sorted or un-formatted
ex_menu.py:1:8: F401 [*] `sys` imported but unused
ex_menu.py:2:8: F401 [*] `os` imported but unused
ex_menu.py:3:5: N802 Function name `AddItem` should be lowercase
ex_menu.py:3:13: N803 Argument name `Cart` should be lowercase
ex_menu.py:4:15: E711 Comparison to `None` should be `cond is None`
ex_menu.py:4:19: E701 Multiple statements on one line (colon)
Found 7 errors.
[*] 3 fixable with `--fix` (1 unsafe fix available with `--fix --unsafe-fixes`).
```

- 자동 수정 가능: `I001`, `F401` 두 개(`[*]` 표시).
- 사람이 고쳐야 함: `N802`, `N803`(이름 바꾸기는 이 함수를 부르는 다른 코드까지 바꿔야 하므로 자동으로 하지 않음), `E711`(안전하지 않은 수정으로만 제공), `E701`(포매터가 줄을 나눠 줌).
:::

### 문제 2 ⭐⭐ 자동 수정 + 포맷 + 손 수정

문제 1의 파일에 `ruff check --fix`(같은 `--extend-select` 옵션)와 `ruff format`을 차례로 적용하고 결과를 확인한 뒤, 남은 문제를 손으로 고쳐 `All checks passed!`가 나오게 하세요.

::: details 정답 보기
```powershell
ruff check --fix --extend-select E711,E701,N --output-format concise ex_menu.py
ruff format ex_menu.py
```

```text
ex_menu.py:1:5: N802 Function name `AddItem` should be lowercase
ex_menu.py:1:13: N803 Argument name `Cart` should be lowercase
ex_menu.py:2:15: E711 Comparison to `None` should be `cond is None`
ex_menu.py:2:19: E701 Multiple statements on one line (colon)
Found 6 errors (2 fixed, 4 remaining).
1 unsafe fix available with `--fix --unsafe-fixes`.
1 file reformatted
```

자동 수정과 포맷 후의 파일:

```python
def AddItem(Cart, item, qty=1):
    if qty == None:
        qty = 1
    Cart[item] = Cart.get(item, 0) + qty
    return Cart
```

포매터가 `E701`(한 줄에 두 문장)을 두 줄로 나눠 주었습니다. 이름과 None 비교는 손으로 고칩니다.

```python
def add_item(cart, item, qty=1):
    if qty is None:
        qty = 1
    cart[item] = cart.get(item, 0) + qty
    return cart
```

```text
All checks passed!
```
:::

### 문제 3 ⭐⭐ 프로젝트 설정 만들기

다음 조건을 만족하는 `pyproject.toml`의 ruff 설정을 쓰세요. ① 줄 길이 100 ② 대상 버전 3.13 ③ 기본 규칙에 `N`(이름 규칙)과 `E711` 추가 ④ `S110`은 끄기 ⑤ `tests/` 아래 파일에서는 `S101` 끄기.

::: details 정답 보기
```toml
[tool.ruff]
line-length = 100
target-version = "py313"

[tool.ruff.lint]
extend-select = ["N", "E711"]
ignore = ["S110"]

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101"]
```

기본 규칙을 유지한 채 더하는 것이므로 `select`가 아니라 `extend-select`를 썼습니다. `select`를 쓰면 기본 규칙이 모두 빠지고 적은 것만 켜집니다.
:::

### 문제 4 ⭐ noqa 붙이기

`import os`와 `import sys` 두 줄만 있는 파일에서, `os`는 일부러 남겨 두고 `sys`만 지적되도록 `# noqa`를 붙이세요. 이유도 주석으로 남깁니다.

::: details 정답 보기
```python
import os  # noqa: F401  (다른 모듈이 이 모듈을 통해 os를 쓰므로 일부러 남김)
import sys
```

```text
noqa_demo.py:2:8: F401 [*] `sys` imported but unused
Found 1 error.
[*] 1 fixable with `--fix`.
```

다른 모듈에 이름을 다시 내보내는(re-export) 것이 목적이라면, `ruff rule F401`의 설명대로 `import os as os`처럼 쓰거나 `__all__`에 이름을 적는 방법도 있습니다.
:::

### 문제 5 ⭐⭐⭐ 검사 한 번에 돌리기

포맷 검사(`ruff format --check .`) → 린트(`ruff check .`) → 테스트(`pytest -q`)를 차례로 실행하고, 하나라도 실패하면 그 자리에서 멈추고 그 종료 코드로 끝나는 `check_all.py`를 `subprocess`로 만드세요. 가상 환경의 파이썬으로 실행되도록 `sys.executable -m ruff`처럼 부릅니다. 만든 뒤 `check_all.py` 자신도 ruff 검사를 통과하는지 확인하세요.

::: details 정답 보기
```python
# check_all.py
import subprocess
import sys

STEPS = [
    ("포맷 검사", [sys.executable, "-m", "ruff", "format", "--check", "."]),
    ("린트 검사", [sys.executable, "-m", "ruff", "check", "."]),
    ("테스트", [sys.executable, "-m", "pytest", "-q"]),
]

for name, cmd in STEPS:
    print(f"== {name}: {' '.join(cmd[1:])}")
    result = subprocess.run(cmd, check=False)
    if result.returncode != 0:
        print(f"!! {name} 실패 (종료 코드 {result.returncode})")
        sys.exit(result.returncode)
print("모든 검사 통과")
```

모든 검사가 통과할 때:

```text
== 포맷 검사: -m ruff format --check .
3 files already formatted
== 린트 검사: -m ruff check .
All checks passed!
== 테스트: -m pytest -q
.                                                                        [100%]
1 passed in 0.02s
모든 검사 통과
```

포맷이 안 된 파일(`x=1`만 든 `bad_fmt.py`)을 넣었을 때:

```text
== 포맷 검사: -m ruff format --check .
unformatted: File would be reformatted
 --> bad_fmt.py:1:2
  |
  - x=1
1 + x = 1
  |

1 file would be reformatted, 3 files already formatted
!! 포맷 검사 실패 (종료 코드 1)
```

처음에는 `subprocess.run(cmd)`라고 썼더니 ruff가 이 파일 자체를 지적했습니다.

```text
PLW1510 `subprocess.run` without explicit `check` argument
```

`check=`를 생략하면 명령이 실패해도 예외가 나지 않는다는 것을 모르고 쓰는 실수가 많아서, "의도를 명시하라"는 규칙입니다. 여기서는 종료 코드를 직접 확인하므로 `check=False`를 명시했습니다. 실행 결과의 파일 수와 테스트 수는 폴더 내용에 따라 다릅니다.
:::

## 확인 퀴즈

1. 린터와 포매터의 차이를 "동작을 바꾸는가"를 기준으로 설명해 보세요.
2. `ruff check` 결과에서 `[*]` 표시는 무슨 뜻이고, "unsafe fix"는 왜 따로 분류하나요?
3. `F821 Undefined name`이 특히 중요한 이유는 무엇인가요?
4. `pyproject.toml`에서 `select`와 `extend-select`의 차이는 무엇인가요?
5. ruff 0.16부터 아무 설정 없이 `x == None`을 검사하면 지적되지 않는 이유는 무엇이고, 다시 켜려면 어떻게 하나요?

::: details 정답 보기
1. 린터는 문제를 찾아 알려 주고, 자동 수정 중 일부(unsafe)는 동작을 바꿀 수 있습니다. 포매터는 공백 · 줄바꿈 같은 모양만 바꾸고 동작은 절대 바꾸지 않습니다.
2. `[*]`는 `--fix`로 자동 수정할 수 있다는 뜻입니다. unsafe fix는 적용하면 프로그램 동작이 바뀔 가능성이 있어서 `--unsafe-fixes`를 명시했을 때만 적용합니다.
3. 정의되지 않은 이름을 쓰는 코드는 그 줄이 실행되는 순간 `NameError`로 프로그램이 죽는데, 그 줄이 실행되기 전까지는 드러나지 않기 때문입니다. ruff는 실행하지 않고도 찾아 줍니다.
4. `select`는 켤 규칙 목록을 통째로 정해 기본값을 대체하고, `extend-select`는 기본 규칙에 더합니다.
5. 0.16.0에서 `E711`을 포함한 주관적인 E · F 규칙 18개가 기본 규칙에서 빠졌기 때문입니다. `[tool.ruff.lint]`에 `extend-select = ["E711"]`을 넣으면 다시 켜집니다.
:::

## 정리

- PEP 8은 파이썬 공식 스타일 안내서입니다. 들여쓰기 4칸, `snake_case`, `is None`, 구체적인 `except`가 핵심입니다.
- ruff는 린터(`ruff check`)와 포매터(`ruff format`)를 함께 제공합니다. 가상 환경에 설치하고 버전을 고정합니다.
- `ruff check`의 규칙 코드 · 위치 · `help:`를 읽고, `--fix`로 안전한 수정을 적용합니다. unsafe 수정은 확인 후에만 씁니다.
- `ruff format`은 모양만 바꾸므로 린트와 함께 돌립니다. 적용 전에는 `--diff`, CI에서는 `--check`를 씁니다.
- 설정은 `pyproject.toml`의 `[tool.ruff]` · `[tool.ruff.lint]` · `[tool.ruff.format]`에 하이픈 키로 적습니다. 기본 규칙에 더할 때는 `extend-select`.
- 한 줄 예외는 `# noqa: 코드`와 이유, 규칙 설명은 `ruff rule 코드`로 봅니다.

## 다음 단계

[디버깅: pdb와 VS Code 디버거](./04-debugging)에서 테스트가 실패했을 때 프로그램을 멈추고 변수를 들여다보며 원인을 찾는 법을 배웁니다.
