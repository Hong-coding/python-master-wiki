---
title: '패키징: pyproject.toml과 배포'
---

# 패키징: pyproject.toml과 배포

<LessonMeta level="중급" :minutes="45" prev="breakpoint() · pdb · VS Code 디버거로 프로그램을 멈추고 변수와 호출 스택을 살펴보며 버그를 찾았습니다." />

## 이번에 배울 것

- **패키징**(packaging)이 무엇이고 왜 필요한지
- **`pyproject.toml`**의 구조: `[build-system]` · `[project]` · `[project.scripts]` · `[tool.*]`
- **빌드 백엔드**(build backend)가 하는 일과 hatchling · setuptools
- **src 레이아웃**으로 폴더를 짜는 이유
- **`pip install -e .`**(편집 가능 설치)로 개발하면서 설치해 쓰기
- **콘솔 스크립트 진입점**으로 `cafe-total` 같은 명령어 만들기
- **`python -m build`**로 **wheel**과 **sdist** 만들고 속을 들여다보기
- 만든 wheel을 다른 가상 환경에 설치하기
- **PyPI** · **TestPyPI** 배포의 개념과 절차(실제 업로드는 하지 않음)

## 먼저 알아 둘 것

- 모듈과 패키지, `__init__.py`, `__main__.py`([실행 진입점(main 검사)과 패키지 구조](../part5-modules/02-main-package))
- pip와 가상 환경([pip와 가상 환경(venv), requirements.txt](../part5-modules/06-pip-venv))
- pytest와 ruff 설정([pytest로 테스트 쓰기](./01-pytest), [코드 스타일: PEP 8과 ruff](./03-ruff))
- 명령행 인수 처리 `argparse`를 처음 본다면: `parser.add_argument(...)`로 받을 인수를 정하고 `parser.parse_args()`로 읽는 표준 라이브러리입니다. 이 레슨에서는 정해진 모양으로만 씁니다.

이 레슨의 예제는 Python 3.13, pip 26.3, build 1.6.1, hatchling 1.33.0으로 실행했습니다. `pip install -e .`과 `python -m build`는 빌드 백엔드를 인터넷(PyPI)에서 내려받으므로 **인터넷 연결이 필요합니다**. 회사망에서 PyPI 접속이 막혀 있다면 사내 패키지 저장소 설정을 담당 부서에 확인합니다.

## 비유로 이해하기

한빛 카페가 직접 개발한 "주문 합계 계산기"를 다른 매장에도 나눠 주려고 합니다.

- 패키징 전: "이 폴더를 통째로 복사해서 `C:\어딘가`에 두고, 거기서 `python cli.py`를 실행하세요. 아, `prices.py`도 같은 폴더에 있어야 해요." 매장마다 설치 방법이 달라지고 실수가 잦습니다.
- 패키징 후: **완제품 상자**(wheel)를 만들어 건넵니다. 상자에는 **제품 설명서**(메타데이터: 이름 · 버전 · 필요한 파이썬 버전 · 함께 필요한 부품)가 붙어 있습니다. 매장에서는 `pip install 상자`만 하면 되고, 바탕화면에 바로가기(`cafe-total` 명령)까지 생깁니다.

여기서 등장하는 것들:

- **`pyproject.toml`**은 **제품 기획서**입니다. 이름, 버전, 설명, 필요한 부품, 바로가기 이름을 적습니다.
- **빌드 백엔드**는 기획서를 보고 상자를 실제로 포장하는 **포장 공장**입니다(hatchling, setuptools 등).
- **`python -m build`**는 포장 공장에 "상자 만들어 주세요"라고 주문하는 **주문 창구**입니다.
- **`pip install -e .`**은 상자를 포장하지 않고 **작업대 위의 제품을 그대로 매장에 진열**하는 것입니다. 작업대에서 고치면 진열된 제품도 바로 바뀝니다.
- **PyPI**는 누구나 상자를 올리고 받아 가는 **공용 도매 시장**, **TestPyPI**는 연습용 시장입니다.

## 개념 설명

### 패키징이 왜 필요한가요?

지금까지는 `.py` 파일이 있는 폴더에서 `python 파일.py`로 실행했습니다. 이 방식에는 문제가 있습니다.

| 문제 | 패키징하면 |
|---|---|
| 다른 폴더에서 `import`가 안 됨(01 레슨의 `ModuleNotFoundError`) | 가상 환경에 설치되어 어디서든 `import hanbit_cafe` |
| 필요한 외부 패키지를 따로 알려 줘야 함 | `dependencies`에 적으면 pip가 함께 설치 |
| 실행 방법이 길고 경로에 의존 | `cafe-total` 명령 하나로 실행 |
| 버전 구분이 없음 | `version = "0.1.0"`으로 관리, 버전별로 설치 · 되돌리기 |
| 다른 사람에게 주기 어려움 | wheel 파일 하나, 또는 PyPI 이름 하나 |

꼭 PyPI에 공개하지 않더라도, 내 프로젝트를 패키지 구조로 만들어 두면 테스트 · import · 실행이 모두 깔끔해집니다. 그래서 요즘은 작은 사내 도구도 처음부터 `pyproject.toml`로 시작하는 경우가 많습니다.

### 프로젝트 폴더 구조: src 레이아웃

이 레슨에서 만들 패키지 `hanbit-cafe`의 구조입니다.

```text
hanbit-cafe/                 ← 프로젝트 폴더(배포 이름)
├── pyproject.toml           ← 기획서
├── README.md                ← 설명(PyPI 페이지에 보임)
├── src/
│   └── hanbit_cafe/         ← 실제 패키지(import 이름)
│       ├── __init__.py
│       ├── __main__.py
│       ├── cli.py
│       └── prices.py
└── tests/
    └── test_prices.py
```

패키지 폴더를 프로젝트 맨 위가 아니라 **`src/` 안에** 두는 방식을 **src 레이아웃**이라고 합니다. 맨 위에 바로 두는 방식은 **flat 레이아웃**이라고 부릅니다.

```mermaid
flowchart LR
  subgraph flat["flat 레이아웃"]
    f1["hanbit-cafe/"] --> f2["hanbit_cafe/"]
    f1 --> f3["tests/"]
  end
  subgraph srcl["src 레이아웃"]
    s1["hanbit-cafe/"] --> s2["src/"]
    s2 --> s3["hanbit_cafe/"]
    s1 --> s4["tests/"]
  end
```

src 레이아웃의 장점은 **설치하지 않으면 import되지 않는다**는 것입니다. 이상하게 들리지만 중요한 성질입니다. flat 레이아웃에서는 프로젝트 폴더에서 테스트를 돌리면 설치된 패키지 대신 **폴더에 있는 소스**가 우연히 import되어, "내 PC에서는 되는데 설치해서 쓰면 안 되는"(예: wheel에 파일이 빠짐) 문제를 놓칠 수 있습니다. src 레이아웃은 테스트가 항상 **설치된 패키지**를 쓰게 강제합니다. 그래서 Python 패키징 공식 안내서(Python Packaging User Guide)의 튜토리얼도 src 레이아웃을 씁니다.

**이름 두 가지**도 구분합니다.

| 구분 | 예 | 쓰는 곳 |
|---|---|---|
| 배포 이름(distribution name) | `hanbit-cafe` | `pip install hanbit-cafe`, PyPI 페이지, `[project] name` |
| import 이름(패키지 폴더 이름) | `hanbit_cafe` | `import hanbit_cafe` |

배포 이름에는 하이픈을 흔히 쓰지만, import 이름은 파이썬 식별자여야 하므로 하이픈을 쓸 수 없어 밑줄로 씁니다.

### 패키지 코드

```python
# src/hanbit_cafe/prices.py
PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}


def calc_total(order: dict[str, int]) -> int:
    """order: {메뉴: 수량}. 없는 메뉴면 KeyError."""
    return sum(PRICES[menu] * qty for menu, qty in order.items())
```

```python
# src/hanbit_cafe/__init__.py
"""한빛 카페 주문 계산 도구"""

from hanbit_cafe.prices import PRICES, calc_total

__all__ = ["PRICES", "calc_total"]
__version__ = "0.1.0"
```

```python
# src/hanbit_cafe/cli.py
import argparse

from hanbit_cafe.prices import calc_total


def parse_items(items: list[str]) -> dict[str, int]:
    """['아메리카노=2', '녹차=1'] → {'아메리카노': 2, '녹차': 1}"""
    order = {}
    for item in items:
        menu, _, qty = item.partition("=")
        order[menu] = int(qty or 1)
    return order


def main() -> None:
    parser = argparse.ArgumentParser(prog="cafe-total", description="한빛 카페 주문 합계")
    parser.add_argument("items", nargs="+", help="메뉴=수량 (예: 아메리카노=2)")
    args = parser.parse_args()
    try:
        total = calc_total(parse_items(args.items))
    except KeyError as e:
        parser.error(f"없는 메뉴입니다: {e}")
    print(f"합계: {total:,}원")
```

```python
# src/hanbit_cafe/__main__.py
from hanbit_cafe.cli import main

main()
```

```python
# tests/test_prices.py
from hanbit_cafe import calc_total
from hanbit_cafe.cli import parse_items


def test_calc_total():
    assert calc_total({"아메리카노": 2, "카페라테": 1}) == 14000


def test_parse_items():
    assert parse_items(["아메리카노=2", "녹차"]) == {"아메리카노": 2, "녹차": 1}
```

(첫 줄의 파일 이름 주석은 설명용입니다. 실제 파일에는 넣지 않아도 됩니다.)

- `__init__.py`에서 자주 쓰는 이름을 다시 내보내면 사용자는 `from hanbit_cafe import calc_total`처럼 짧게 쓸 수 있습니다. `__all__`은 "이 패키지가 공개하는 이름 목록"입니다.
- `__main__.py`가 있으면 `python -m hanbit_cafe`로 패키지를 실행할 수 있습니다([실행 진입점과 패키지 구조](../part5-modules/02-main-package)).
- `cli.py`의 `main()` 함수가 명령어의 **진입점**(entry point)이 됩니다.

### pyproject.toml의 구조

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "hanbit-cafe"
version = "0.1.0"
description = "한빛 카페 주문 계산 도구"
readme = "README.md"
requires-python = ">=3.11"
license = "MIT"
authors = [{ name = "김하나", email = "hana@example.com" }]
dependencies = []

[project.optional-dependencies]
dev = ["pytest>=8", "ruff>=0.16"]

[project.scripts]
cafe-total = "hanbit_cafe.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
```

`pyproject.toml`은 세 부분으로 나뉩니다.

```mermaid
flowchart TD
  py["pyproject.toml"] --> bs["[build-system]<br/>어떤 포장 공장을 쓸까"]
  py --> pr["[project]<br/>제품 설명서: 이름 · 버전 · 의존성 · 명령어"]
  py --> tl["[tool.이름]<br/>도구별 설정: pytest · ruff · mypy"]
  bs --> be["빌드 백엔드<br/>hatchling · setuptools · flit-core · uv_build"]
  pr --> meta["wheel의 METADATA · entry_points.txt"]
```

`[build-system]`은 빌드에 쓸 도구를, `[project]`는 패키지의 메타데이터를, `[tool.*]`는 개발 도구 설정을 담습니다. `[project]`의 내용은 빌드할 때 wheel 안의 메타데이터 파일로 옮겨집니다.

**`[build-system]`**: 빌드 백엔드 지정

| 키 | 뜻 |
|---|---|
| `requires` | 빌드할 때 필요한 패키지. pip · build가 **임시 가상 환경**에 설치해 씁니다 |
| `build-backend` | 빌드를 실제로 수행할 객체의 경로 |

**빌드 백엔드**는 `pyproject.toml`을 읽어 wheel과 sdist를 만드는 도구입니다. pip나 build는 "프런트엔드"로서 백엔드를 불러 줄 뿐이고, 실제 포장은 백엔드가 합니다. 대표적인 백엔드는 이렇습니다.

| 백엔드 | `requires` / `build-backend` | 특징 |
|---|---|---|
| hatchling | `["hatchling"]` / `"hatchling.build"` | 설정이 간단, src 레이아웃 자동 인식. 이 레슨에서 사용 |
| setuptools | `["setuptools>=77"]` / `"setuptools.build_meta"` | 가장 오래되고 널리 쓰임. C 확장 빌드 지원 |
| flit-core | `["flit_core>=3.12"]` / `"flit_core.buildapi"` | 순수 파이썬 패키지용, 아주 단순 |
| uv_build | `uv_build` / `"uv_build"` | [uv](../part5-modules/07-uv)가 만드는 백엔드. `uv init`의 기본값 |

`[project]` 표의 형식은 표준(PEP 621)이라 백엔드를 바꿔도 거의 그대로 쓸 수 있습니다. 이 레슨에서는 hatchling만 실제로 실행해 확인했습니다. 다른 백엔드의 최소 버전은 각 도구의 문서에서 확인하고 씁니다.

**`[project]`**: 패키지 메타데이터

| 키 | 뜻 | 예 |
|---|---|---|
| `name` | 배포 이름(필수) | `"hanbit-cafe"` |
| `version` | 버전(필수, 또는 `dynamic`으로 다른 곳에서 읽기) | `"0.1.0"` |
| `description` | 한 줄 설명 | |
| `readme` | 긴 설명 파일. PyPI 페이지 본문이 됨 | `"README.md"` |
| `requires-python` | 지원하는 파이썬 버전 | `">=3.11"` |
| `license` | 라이선스(SPDX 식별자 문자열) | `"MIT"` |
| `authors` | 만든 사람 목록 | |
| `dependencies` | **설치할 때 함께 설치할** 패키지 | `["httpx>=0.27"]` |
| `optional-dependencies` | 선택 설치 묶음 | `dev = ["pytest"]` |
| `scripts` | 콘솔 명령어(아래 절) | |

- **버전**은 보통 `주.부.수`(예: `1.4.2`) 형식의 유의적 버전(Semantic Versioning)을 따릅니다. 하위 호환이 깨지면 주 번호, 기능이 추가되면 부 번호, 버그만 고치면 수 번호를 올립니다. `0.x`는 "아직 안정되지 않음"을 뜻합니다.
- **`dependencies`**에는 버전 범위를 너무 좁게 고정하지 않습니다(`httpx==0.27.0` 대신 `httpx>=0.27`). 라이브러리를 쓰는 다른 프로젝트와 충돌하기 쉽기 때문입니다. 정확한 버전 고정은 애플리케이션 쪽의 잠금 파일(`requirements.txt`, `uv.lock`)이 맡습니다.
- **`optional-dependencies`**의 `dev` 묶음은 `pip install -e ".[dev]"`처럼 대괄호로 골라 설치합니다. 개발 도구(pytest, ruff)를 여기에 둡니다.
- **`license`**에 `"MIT"` 같은 문자열(SPDX 식별자)을 쓰는 방식은 비교적 최근 표준(PEP 639)입니다. 예전 자료의 `license = {text = "MIT"}`나 `classifiers`의 License 항목은 옛 방식입니다. 어떤 라이선스를 고를지, 회사 코드를 공개해도 되는지는 **개발자가 혼자 정하지 말고 법무 · 라이선스 담당 부서에 확인**합니다.
- `authors`의 이메일은 공개 배포하면 누구나 볼 수 있으니 개인 이메일 대신 팀 · 공개용 주소를 씁니다(예제의 `example.com`은 예시 주소).

### pip install -e .: 편집 가능 설치

가상 환경을 만들고 패키지를 설치하기 **전**에는 import가 되지 않습니다. src 레이아웃이라 프로젝트 폴더에 있어도 마찬가지입니다.

::: code-group

```powershell [Windows]
cd C:\py-practice\hanbit-cafe
py -m venv .venv
.venv\Scripts\Activate.ps1
python -c "import hanbit_cafe"
```

```bash [macOS/Linux]
cd ~/py-practice/hanbit-cafe
python3 -m venv .venv
source .venv/bin/activate
python -c "import hanbit_cafe"
```

:::

```text
ModuleNotFoundError: No module named 'hanbit_cafe'
```

(트레이스백의 앞 줄은 줄였습니다.) 이제 **편집 가능 설치**(editable install)를 합니다. `-e`는 `--editable`, `.`은 "현재 폴더의 프로젝트"입니다. 개발 도구까지 함께 설치하려고 `[dev]`를 붙였습니다. PowerShell에서도 따옴표로 감싸는 편이 안전합니다.

```powershell
python -m pip install -e ".[dev]"
```

```text
Obtaining file:///C:/py-practice/hanbit-cafe
  Installing build dependencies: started
  Installing build dependencies: finished with status 'done'
  Checking if build backend supports build_editable: started
  Checking if build backend supports build_editable: finished with status 'done'
  Getting requirements to build editable: started
  Getting requirements to build editable: finished with status 'done'
  Installing backend dependencies: started
  Installing backend dependencies: finished with status 'done'
  Preparing editable metadata (pyproject.toml): started
  Preparing editable metadata (pyproject.toml): finished with status 'done'
Building wheels for collected packages: hanbit-cafe
  Building editable for hanbit-cafe (pyproject.toml): started
  Building editable for hanbit-cafe (pyproject.toml): finished with status 'done'
  ...
Installing collected packages: ruff, pygments, pluggy, packaging, iniconfig, hanbit-cafe, colorama, pytest

Successfully installed colorama-0.4.6 hanbit-cafe-0.1.0 iniconfig-2.3.1 packaging-26.4 pluggy-1.7.0 pygments-2.21.0 pytest-9.2.0 ruff-0.17.6
```

(중간의 `Created wheel ...` 줄 등은 `...`로 줄였습니다. 함께 설치되는 패키지의 버전은 설치 시점에 따라 다릅니다.)

출력을 읽으면 pip가 하는 일이 보입니다.

1. **Installing build dependencies**: `[build-system] requires`의 hatchling을 임시 환경에 설치합니다(인터넷 필요).
2. **Preparing editable metadata**: `[project]`를 읽어 메타데이터를 만듭니다.
3. **Building editable**: "소스 폴더를 가리키는" 특별한 wheel을 만들어 설치합니다.
4. `[dev]` 묶음의 pytest · ruff와 그 의존 패키지를 함께 설치합니다.

이제 어디서든 import되고, 테스트도 별도 설정 없이 돕니다.

```powershell
python -c "import hanbit_cafe; print(hanbit_cafe.__version__, hanbit_cafe.__file__)"
pytest -q
```

```text
0.1.0 C:\py-practice\hanbit-cafe\src\hanbit_cafe\__init__.py
2 passed in 0.02s
```

`__file__`이 `site-packages`가 아니라 **`src` 폴더의 원본 파일**을 가리킵니다. 이것이 "편집 가능"의 뜻입니다. 소스를 고치면 다시 설치하지 않아도 바로 반영됩니다. 시험 삼아 `prices.py`의 `PRICES`에 `"유자차": 5200`을 추가하고, 재설치 없이 바로 실행해 봅니다(명령어는 다음 절에서 설명합니다).

```powershell
cafe-total 유자차=2
```

```text
합계: 10,400원
```

설치 정보는 `pip show`로 봅니다.

```powershell
python -m pip show hanbit-cafe
```

```text
Name: hanbit-cafe
Version: 0.1.0
Summary: 한빛 카페 주문 계산 도구
Home-page: 
Author: 
Author-email: 김하나 <hana@example.com>
License-Expression: MIT
Location: C:\py-practice\hanbit-cafe\.venv\Lib\site-packages
Editable project location: C:\py-practice\hanbit-cafe
Requires: 
Required-by: 
```

`Editable project location`이 편집 가능 설치라는 표시입니다.

::: warning 다시 설치해야 하는 경우
코드(`.py`) 수정은 바로 반영되지만, **`pyproject.toml`을 고쳤을 때**(새 의존성, 새 명령어, 버전 변경)는 `pip install -e .`을 다시 실행해야 반영됩니다. 메타데이터와 명령어 파일은 설치할 때 한 번 만들어지기 때문입니다(직접 해 보기 2번).
:::

### 콘솔 스크립트 진입점

`[project.scripts]`의 한 줄이 명령어 하나를 만듭니다.

```toml
[project.scripts]
cafe-total = "hanbit_cafe.cli:main"
```

`명령어 이름 = "모듈 경로:함수 이름"` 형식입니다. 설치할 때 pip가 가상 환경의 `Scripts` 폴더(macOS/Linux는 `bin`)에 `cafe-total`이라는 실행 파일(Windows는 `cafe-total.exe`)을 만들고, 이 파일은 실행되면 `hanbit_cafe.cli` 모듈을 import해 `main()`을 부릅니다. 가상 환경이 켜져 있으면 `Scripts` 폴더가 PATH에 들어 있으므로 이름만 쳐서 실행할 수 있습니다.

```powershell
cafe-total 아메리카노=2 카페라테=1
cafe-total 민트초코=1
cafe-total --help
python -m hanbit_cafe 녹차=3
```

```text
합계: 14,000원
usage: cafe-total [-h] items [items ...]
cafe-total: error: 없는 메뉴입니다: '민트초코'
usage: cafe-total [-h] items [items ...]

한빛 카페 주문 합계

positional arguments:
  items       메뉴=수량 (예: 아메리카노=2)

options:
  -h, --help  show this help message and exit
합계: 14,400원
```

- `parser.error(...)`는 사용법과 오류 메시지를 찍고 **종료 코드 2**로 끝냅니다. 다른 프로그램이나 스크립트에서 이 명령을 부를 때 실패를 알아챌 수 있습니다.
- `--help`는 argparse가 자동으로 만들어 줍니다.
- `python -m hanbit_cafe`는 `__main__.py`를 통해 같은 `main()`을 부릅니다. PATH 문제로 명령어를 못 찾을 때 대신 쓸 수 있습니다.
- 진입점 함수는 **인수를 받지 않는** 함수여야 합니다. 명령행 인수는 함수 안에서 `argparse`(또는 `sys.argv`)로 읽습니다.

### python -m build: wheel과 sdist 만들기

다른 사람에게 건넬 **배포 파일**을 만듭니다. `build`는 PyPA(Python Packaging Authority, 파이썬 패키징 도구를 관리하는 단체)가 만든 표준 빌드 프런트엔드입니다. 가상 환경에 설치합니다.

```powershell
python -m pip install build
python -m build
```

```text
* Creating isolated environment: venv+pip...
* Installing packages in isolated environment:
  - hatchling
* Getting build dependencies for sdist...
* Installed build dependency versions:
  - hatchling==1.33.0
* Building sdist...
* Building wheel from sdist
* Creating isolated environment: venv+pip...
* Installing packages in isolated environment:
  - hatchling
* Getting build dependencies for wheel...
* Installed build dependency versions:
  - hatchling==1.33.0
* Building wheel...
Successfully built hanbit_cafe-0.1.0.tar.gz and hanbit_cafe-0.1.0-py3-none-any.whl
```

- **Creating isolated environment**: 깨끗한 임시 가상 환경을 만들고 hatchling만 설치해 빌드합니다. 내 가상 환경에 우연히 설치된 패키지에 빌드가 의존하지 않도록 하기 위해서입니다.
- 먼저 **sdist**를 만들고, 그 sdist를 풀어서 **wheel**을 만듭니다. sdist만으로 wheel을 만들 수 있는지(빠진 파일이 없는지)까지 확인하는 셈입니다.
- 결과는 `dist/` 폴더에 생깁니다.

```text
dist/
├── hanbit_cafe-0.1.0-py3-none-any.whl    (2,853 바이트)
└── hanbit_cafe-0.1.0.tar.gz              (1,514 바이트)
```

(파일 크기는 내용과 도구 버전에 따라 조금씩 다릅니다.)

| 종류 | 확장자 | 내용 | 설치할 때 |
|---|---|---|---|
| **wheel**(휠, 바퀴) | `.whl` | 설치할 파일을 그대로 담은 zip. "완제품" | 압축만 풀면 되므로 빠름 |
| **sdist**(source distribution) | `.tar.gz` | 소스 코드 묶음. "조립 키트" | 받은 쪽에서 빌드를 거쳐야 함 |

wheel 이름 `hanbit_cafe-0.1.0-py3-none-any.whl`은 `이름-버전-파이썬태그-ABI태그-플랫폼태그`입니다. `py3-none-any`는 "파이썬 3 어디서나, C 확장 없음, 모든 운영체제"라는 뜻으로, 순수 파이썬 패키지의 표시입니다. C 확장이 있는 패키지는 `cp313-cp313-win_amd64`처럼 버전과 운영체제별로 따로 만들어집니다.

### wheel 속 들여다보기

wheel은 zip 파일이므로 `zipfile` 모듈로 열어 볼 수 있습니다.

```python
# show_wheel.py
import zipfile

with zipfile.ZipFile("dist/hanbit_cafe-0.1.0-py3-none-any.whl") as z:
    for name in z.namelist():
        print(name)
    print("-----")
    print(z.read("hanbit_cafe-0.1.0.dist-info/entry_points.txt").decode())
    print(z.read("hanbit_cafe-0.1.0.dist-info/METADATA").decode()[:600])
```

```text
hanbit_cafe/__init__.py
hanbit_cafe/__main__.py
hanbit_cafe/cli.py
hanbit_cafe/prices.py
hanbit_cafe-0.1.0.dist-info/METADATA
hanbit_cafe-0.1.0.dist-info/WHEEL
hanbit_cafe-0.1.0.dist-info/entry_points.txt
hanbit_cafe-0.1.0.dist-info/RECORD
-----
[console_scripts]
cafe-total = hanbit_cafe.cli:main

Metadata-Version: 2.5
Name: hanbit-cafe
Version: 0.1.0
Summary: 한빛 카페 주문 계산 도구
Author-email: 김하나 <hana@example.com>
License-Expression: MIT
Requires-Python: >=3.11
Provides-Extra: dev
Requires-Dist: pytest>=8; extra == 'dev'
Requires-Dist: ruff>=0.16; extra == 'dev'
Description-Content-Type: text/markdown

# hanbit-cafe

한빛 카페 주문 금액을 계산하는 연습용 패키지입니다.
...
```

(METADATA의 README 뒷부분은 줄였습니다.)

- 패키지 폴더 `hanbit_cafe/`가 `src/` 없이 맨 위에 들어갔습니다. hatchling이 src 레이아웃을 알아서 처리했습니다.
- **`tests/`는 들어 있지 않습니다**. wheel에는 실행에 필요한 것만 담깁니다.
- `dist-info` 폴더에 메타데이터가 있습니다. `entry_points.txt`는 `[project.scripts]`가, `METADATA`는 `[project]`가 옮겨진 것입니다. `RECORD`는 각 파일의 해시(변조 확인용 지문) 목록입니다.

sdist에는 무엇이 들었는지도 봅니다(`tar -tzf`는 Windows 10 이후와 macOS · Linux에 기본으로 있는 명령입니다).

```powershell
tar -tzf dist/hanbit_cafe-0.1.0.tar.gz
```

```text
hanbit_cafe-0.1.0/src/hanbit_cafe/__init__.py
hanbit_cafe-0.1.0/src/hanbit_cafe/__main__.py
hanbit_cafe-0.1.0/src/hanbit_cafe/cli.py
hanbit_cafe-0.1.0/src/hanbit_cafe/prices.py
hanbit_cafe-0.1.0/tests/test_prices.py
hanbit_cafe-0.1.0/README.md
hanbit_cafe-0.1.0/pyproject.toml
hanbit_cafe-0.1.0/PKG-INFO
```

sdist는 소스 그대로라 `src/`, `tests/`, `pyproject.toml`이 들어 있습니다.

::: danger 비밀 파일이 패키지에 들어가지 않게 하세요
빌드 백엔드는 프로젝트 폴더의 파일을 sdist에 담습니다. hatchling은 기본적으로 `.gitignore`에 적힌 파일을 빼 주지만, `.env`(API 키), 고객 데이터 CSV, 사내 설정 파일이 `.gitignore`에 없다면 sdist에 섞여 들어갈 수 있습니다. **배포 전에는 반드시 위처럼 내용물을 확인**합니다. PyPI에 한 번 올린 파일은 지워도 이미 누군가 받아 갔을 수 있습니다.
:::

`dist/`, `build/`, `*.egg-info/`, `.venv/`도 `.gitignore`에 넣어 저장소에 올리지 않습니다.

### 만든 wheel을 다른 환경에 설치하기

새 가상 환경을 만들어 wheel 파일로 설치해 봅니다. 다른 매장에 상자를 보내는 것과 같습니다. 이 패키지는 `dependencies`가 비어 있어 인터넷 없이 설치됩니다.

::: code-group

```powershell [Windows]
cd C:\py-practice
py -m venv .venv2
.venv2\Scripts\python.exe -m pip install hanbit-cafe\dist\hanbit_cafe-0.1.0-py3-none-any.whl
.venv2\Scripts\cafe-total.exe 유자차=1 녹차=2
.venv2\Scripts\python.exe -c "from importlib.metadata import version; print(version('hanbit-cafe'))"
```

```bash [macOS/Linux]
cd ~/py-practice
python3 -m venv .venv2
.venv2/bin/python -m pip install hanbit-cafe/dist/hanbit_cafe-0.1.0-py3-none-any.whl
.venv2/bin/cafe-total 유자차=1 녹차=2
.venv2/bin/python -c "from importlib.metadata import version; print(version('hanbit-cafe'))"
```

:::

```text
Processing C:\py-practice\hanbit-cafe\dist\hanbit_cafe-0.1.0-py3-none-any.whl
Installing collected packages: hanbit-cafe
Successfully installed hanbit-cafe-0.1.0
합계: 14,800원
0.1.0
```

(새 가상 환경의 pip가 오래된 버전이면 "A new release of pip is available"이라는 안내가 더 찍힐 수 있습니다.)

- 유자차가 들어간 것은 앞에서 `prices.py`를 고친 뒤 빌드했기 때문입니다.
- `importlib.metadata.version("배포 이름")`은 **설치된 패키지의 버전**을 메타데이터에서 읽습니다. `__init__.py`에 `__version__`을 따로 적으면 `pyproject.toml`과 두 곳을 고쳐야 하므로, `importlib.metadata`로 읽는 방법이 많이 쓰입니다(직접 해 보기 3번).

회사 안에서 공유한다면 wheel 파일을 공유 폴더나 사내 패키지 저장소(사내 PyPI 미러 등)에 두고 `pip install 경로` 또는 `pip install --index-url 사내주소 hanbit-cafe`로 설치합니다. 사내 저장소 주소와 인증 방법은 담당 부서의 안내를 따릅니다.

### PyPI와 TestPyPI 배포 (개념)

**PyPI**(Python Package Index, pypi.org)는 `pip install 이름`이 패키지를 찾아오는 공개 저장소입니다. 누구나 계정을 만들어 패키지를 올릴 수 있습니다. **TestPyPI**(test.pypi.org)는 연습용 별도 저장소로, 데이터가 주기적으로 지워질 수 있고 실제 사용자는 쓰지 않습니다. 처음 배포한다면 **반드시 TestPyPI에서 먼저 연습**합니다.

이 위키에서는 실제 업로드를 하지 않습니다. 절차를 개념으로만 정리합니다.

```mermaid
flowchart LR
  a["pyproject.toml 작성<br/>이름 · 버전 · 라이선스 확인"] --> b["python -m build<br/>dist/ 생성"]
  b --> c["내용물 확인<br/>비밀 파일 · 빠진 파일"]
  c --> d["TestPyPI에 업로드<br/>twine 또는 uv publish"]
  d --> e["새 가상 환경에서<br/>TestPyPI로 설치해 시험"]
  e --> f["PyPI에 업로드"]
```

먼저 설정과 결과물을 점검하고, 연습 저장소에 올려 실제로 설치해 본 뒤, 문제가 없을 때만 진짜 PyPI에 올립니다.

1. **계정과 토큰**: test.pypi.org에 계정을 만들고(PyPI와 별개 계정), 2단계 인증을 켠 뒤 **API 토큰**을 발급받습니다. 토큰은 비밀번호와 같으므로 코드 · 저장소 · 채팅에 붙여 넣지 않고, 환경 변수나 비밀 저장소로만 다룹니다.
2. **이름 확인**: 배포 이름은 PyPI 전체에서 하나뿐이어야 합니다. 이미 있는 이름이면 올릴 수 없습니다. 연습할 때는 `hanbit-cafe-김하나연습`처럼 겹치지 않을 이름을 씁니다(영문 · 숫자 · 하이픈 권장).
3. **업로드 도구**: 전통적으로 `twine`을 씁니다. `python -m pip install twine` 후 `python -m twine check dist/*`로 메타데이터를 점검하고, `python -m twine upload --repository testpypi dist/*`로 TestPyPI에 올립니다. 사용자 이름은 `__token__`, 비밀번호 자리에 토큰을 넣습니다. uv를 쓴다면 `uv publish`가 같은 역할을 합니다.
4. **TestPyPI에서 설치해 보기**: 새 가상 환경에서 `pip install --index-url https://test.pypi.org/simple/ 패키지이름`으로 설치합니다. 의존성이 있으면 TestPyPI에 없을 수 있어 `--extra-index-url https://pypi.org/simple/`을 함께 줍니다.
5. **PyPI 배포**: 문제가 없으면 `--repository` 없이(기본값 PyPI) 올립니다. 요즘은 GitHub Actions 같은 CI에서 토큰 없이 인증하는 **신뢰할 수 있는 게시**(Trusted Publishing) 방식이 권장됩니다.

주의할 점:

- **같은 버전 번호는 다시 올릴 수 없습니다.** 파일을 지워도 그 버전 번호는 재사용할 수 없으므로, 고쳐서 다시 올릴 때는 `0.1.1`처럼 버전을 올립니다.
- 공개 배포는 되돌릴 수 없는 일입니다. 회사 코드라면 공개 여부와 라이선스를 반드시 담당 부서와 확인합니다.
- 반대로 남의 패키지를 설치할 때는 이름을 정확히 확인합니다. 유명 패키지와 철자가 비슷한 가짜 패키지(타이포스쿼팅)로 악성 코드를 퍼뜨리는 사례가 있습니다.

## 자주 하는 실수

### 실수 1: pyproject.toml이 없는 폴더에서 설치하기

`hanbit-cafe` 폴더가 아니라 그 위 폴더에서 `pip install -e .`을 실행했습니다.

```text
Obtaining file:///C:/py-practice
ERROR: file:///C:/py-practice does not appear to be a Python project: neither 'setup.py' nor 'pyproject.toml' found.
```

- **원인**: `.`은 현재 폴더입니다. 현재 폴더에 `pyproject.toml`(또는 옛 방식의 `setup.py`)이 없으면 파이썬 프로젝트가 아니라고 판단합니다.
- **해결**: `pyproject.toml`이 있는 프로젝트 폴더로 `cd`한 뒤 실행하거나, `pip install -e .\hanbit-cafe`처럼 경로를 지정합니다.

### 실수 2: src 레이아웃인데 설치하지 않고 테스트하기

```text
____________________ ERROR collecting tests/test_prices.py ____________________
ImportError while importing test module 'C:\py-practice\hanbit-cafe\tests\test_prices.py'.
Hint: make sure your test modules/packages have valid Python names.
Traceback:
C:\Python313\Lib\importlib\__init__.py:88: in import_module
    return _bootstrap._gcd_import(name[level:], package, level)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
tests\test_prices.py:1: in <module>
    from hanbit_cafe import calc_total
E   ModuleNotFoundError: No module named 'hanbit_cafe'
```

(앞뒤 줄은 줄였습니다. `python -m pytest`로 실행해도 같습니다.)

- **원인**: src 레이아웃에서는 패키지가 `src/` 안에 있어서, 프로젝트 폴더를 import 경로에 넣어도 찾을 수 없습니다. 의도된 동작입니다.
- **해결**: `pip install -e .`(또는 `-e ".[dev]"`)로 설치한 뒤 테스트합니다. 01 레슨의 `pythonpath` 설정으로 `src`를 넣는 방법도 있지만, 설치해서 테스트하는 것이 src 레이아웃의 취지에 맞습니다.

### 실수 3: 배포 이름으로 import하기

```python
import hanbit-cafe
```

```text
  File "<string>", line 1
    import hanbit-cafe
                 ^
SyntaxError: invalid syntax
```

- **원인**: `hanbit-cafe`는 배포 이름이고, 파이썬은 `hanbit - cafe`(빼기)로 읽습니다.
- **해결**: import는 패키지 폴더 이름 `hanbit_cafe`로 합니다. `pip install`과 `pip show`에는 배포 이름을 씁니다. 두 이름이 다른 유명한 예로 `pip install beautifulsoup4` / `import bs4`, `pip install pillow` / `import PIL`이 있습니다.

### 실수 4: pyproject.toml을 고치고 다시 설치하지 않기

`[project.scripts]`에 `cafe-menu`를 추가했는데 `cafe-menu`를 실행하니 명령을 찾을 수 없다는 오류가 납니다(PowerShell은 "용어가 cmdlet, 함수, 스크립트 파일 또는 실행할 수 있는 프로그램 이름으로 인식되지 않습니다" 계열의 메시지, bash는 `command not found`).

- **원인**: 명령어 실행 파일은 **설치할 때** 만들어집니다. 편집 가능 설치라도 `pyproject.toml` 변경은 자동 반영되지 않습니다.
- **해결**: `pip install -e .`을 다시 실행합니다(직접 해 보기 2번). 의존성 추가 · 버전 변경 때도 마찬가지입니다.

### 실수 5: 같은 버전으로 다시 배포하려 하기

- **원인**: PyPI · TestPyPI는 한 번 올린 버전 번호를 다시 받지 않습니다. 파일을 지운 뒤에도 같습니다. (이 위키에서는 업로드하지 않으므로 실제 오류 화면은 옮기지 않았습니다.)
- **해결**: `version`을 올린 뒤(`0.1.0` → `0.1.1`) `dist/`를 비우고 다시 빌드합니다. `dist/`에 옛 버전 파일이 남아 있으면 `twine upload dist/*`가 옛 파일까지 올리려 하므로 빌드 전에 `dist/`를 정리합니다.

::: danger dist 폴더 정리
`dist/`를 지우는 것은 그 안의 빌드 결과물을 지우는 일입니다. 다시 빌드하면 되는 파일이지만, 다른 폴더를 지우지 않도록 경로를 꼭 확인합니다. PowerShell은 `Remove-Item -Recurse -Force dist`, bash는 `rm -rf dist`입니다.
:::

## 직접 해 보기

### 문제 1 ⭐ [project] 표 쓰기

다음 정보로 `pyproject.toml`을 쓰세요. 배포 이름 `bada-books`, import 이름 `bada_books`, 버전 `0.2.0`, 설명 "바다 서점 재고 도구", 파이썬 3.11 이상, 의존성 `httpx` 0.27 이상, 개발용 선택 의존성 `pytest`, 빌드 백엔드 hatchling, 명령어 `bada-stock`이 `bada_books.cli`의 `main`을 실행.

::: details 정답 보기
```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "bada-books"
version = "0.2.0"
description = "바다 서점 재고 도구"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27"]

[project.optional-dependencies]
dev = ["pytest"]

[project.scripts]
bada-stock = "bada_books.cli:main"
```

폴더는 `src/bada_books/__init__.py`, `src/bada_books/cli.py`처럼 import 이름으로 만듭니다. hatchling은 배포 이름의 하이픈을 밑줄로 바꾼 이름(`bada_books`)의 폴더를 `src/`에서 자동으로 찾습니다. (이 답안의 구조는 본문의 `hanbit-cafe`와 같은 형식이며, `bada-books` 자체를 따로 빌드해 보지는 않았습니다.)
:::

### 문제 2 ⭐⭐ 명령어 하나 더 만들기

`cli.py`에 메뉴판을 찍는 `show_menu()` 함수를 추가하고, `[project.scripts]`에 `cafe-menu = "hanbit_cafe.cli:show_menu"`를 더하세요. 다시 설치하기 전과 후에 `cafe-menu`를 실행해 차이를 확인합니다.

::: details 정답 보기
```python
# src/hanbit_cafe/cli.py 에 추가
def show_menu() -> None:
    for menu, price in PRICES.items():
        print(f"{menu:<8}{price:>7,}원")
```

(`from hanbit_cafe.prices import PRICES, calc_total`로 import 줄도 고칩니다.)

```toml
[project.scripts]
cafe-total = "hanbit_cafe.cli:main"
cafe-menu = "hanbit_cafe.cli:show_menu"
```

재설치 전에는 `cafe-menu` 실행 파일이 없어 명령을 찾지 못합니다. 다시 설치하면 실행됩니다.

```powershell
python -m pip install -e .
cafe-menu
```

```text
아메리카노     4,500원
카페라테      5,000원
녹차        4,800원
유자차       5,200원
```

`{menu:<8}`은 8칸 왼쪽 정렬, `{price:>7,}`는 7칸 오른쪽 정렬 + 천 단위 쉼표입니다. 한글은 화면에서 영문 두 칸 너비로 보이지만 파이썬은 한 글자로 세기 때문에 열이 정확히 맞지 않습니다. 한글 표를 정확히 맞추려면 `unicodedata.east_asian_width`로 너비를 계산하는 방법이 있습니다.
:::

### 문제 3 ⭐⭐ --version 옵션

`cafe-total --version`이 `cafe-total 0.1.0`을 찍도록 `argparse`의 `action="version"`과 `importlib.metadata.version`을 써서 만드세요. 버전 번호를 코드에 다시 적지 않습니다.

::: details 정답 보기
```python
# src/hanbit_cafe/cli.py (main 부분)
import argparse
from importlib.metadata import version

...

def main() -> None:
    parser = argparse.ArgumentParser(prog="cafe-total", description="한빛 카페 주문 합계")
    parser.add_argument("items", nargs="+", help="메뉴=수량 (예: 아메리카노=2)")
    parser.add_argument("--version", action="version", version=f"%(prog)s {version('hanbit-cafe')}")
    args = parser.parse_args()
    ...
```

```powershell
cafe-total --version
```

```text
cafe-total 0.1.0
```

`%(prog)s`는 argparse가 프로그램 이름(`cafe-total`)으로 바꿔 줍니다. 버전은 설치된 메타데이터에서 읽으므로 `pyproject.toml`의 `version`만 고치고 다시 설치하면 됩니다.
:::

### 문제 4 ⭐⭐ wheel 만들고 내용물 확인하기

`python -m build`로 wheel과 sdist를 만들고, `zipfile`로 wheel의 파일 목록을, `tar -tzf`로 sdist의 파일 목록을 확인하세요. 두 결과의 차이 두 가지를 말해 보세요.

::: details 정답 보기
본문의 "python -m build" · "wheel 속 들여다보기" 절의 결과와 같습니다.

차이:

1. wheel에는 `tests/`, `pyproject.toml`, `README.md`가 없고, sdist에는 있습니다. wheel은 설치할 것만, sdist는 소스 전체를 담습니다.
2. wheel에서는 패키지가 `hanbit_cafe/`로 맨 위에 있고(`src/` 없음), sdist에서는 `src/hanbit_cafe/`로 원래 구조 그대로입니다. wheel에는 `dist-info` 메타데이터 폴더가, sdist에는 `PKG-INFO` 파일이 있습니다.
:::

### 문제 5 ⭐⭐⭐ 새 환경에 설치하고 실행하기

새 가상 환경 `.venv2`를 만들어 `dist/`의 wheel 파일로 `hanbit-cafe`를 설치하고, `cafe-total 유자차=1 녹차=2`를 실행하세요. 설치된 버전을 `importlib.metadata`로 확인한 뒤, `pip uninstall`로 지워 보세요.

::: details 정답 보기
설치와 실행은 본문 "만든 wheel을 다른 환경에 설치하기" 절과 같습니다.

```text
Successfully installed hanbit-cafe-0.1.0
합계: 14,800원
0.1.0
```

지우기:

```powershell
.venv2\Scripts\python.exe -m pip uninstall -y hanbit-cafe
```

```text
Uninstalling hanbit-cafe-0.1.0:
  Successfully uninstalled hanbit-cafe-0.1.0
```

`-y`는 "정말 지울까요?" 확인을 건너뜁니다. 지우면 `cafe-total` 실행 파일도 함께 사라집니다. 가상 환경 자체가 필요 없으면 `.venv2` 폴더를 통째로 지우면 됩니다(지우기 전에 경로를 확인합니다).
:::

## 확인 퀴즈

1. `pyproject.toml`의 `[build-system]`, `[project]`, `[tool.ruff]`는 각각 무엇을 위한 표인가요?
2. src 레이아웃의 장점은 무엇인가요?
3. `pip install -e .`로 설치한 뒤 `.py` 파일을 고치면 다시 설치해야 하나요? `pyproject.toml`의 `[project.scripts]`를 고치면요?
4. `cafe-total = "hanbit_cafe.cli:main"`은 설치 후 무엇을 만들고, 실행하면 무슨 일이 일어나나요?
5. wheel과 sdist의 차이는 무엇이며, PyPI에 같은 버전을 다시 올릴 수 없다면 고친 내용을 어떻게 배포하나요?

::: details 정답 보기
1. `[build-system]`은 빌드 백엔드(포장 도구)를, `[project]`는 이름 · 버전 · 의존성 · 명령어 같은 패키지 메타데이터를, `[tool.ruff]`는 ruff 도구의 설정을 담습니다.
2. 설치하지 않으면 import되지 않으므로, 테스트가 항상 설치된 패키지를 쓰게 되어 "폴더에서는 되는데 설치하면 안 되는" 문제(빠진 파일 등)를 일찍 발견할 수 있습니다.
3. `.py` 수정은 소스 폴더를 그대로 가리키므로 다시 설치할 필요가 없습니다. `[project.scripts]` 등 `pyproject.toml` 변경은 설치할 때 반영되므로 다시 설치해야 합니다.
4. 가상 환경의 `Scripts`(또는 `bin`) 폴더에 `cafe-total` 실행 파일을 만들고, 실행하면 `hanbit_cafe.cli` 모듈을 import해 `main()` 함수를 부릅니다.
5. wheel은 설치할 파일을 그대로 담은 완제품(zip)이라 설치가 빠르고, sdist는 소스 묶음이라 받는 쪽에서 빌드를 거칩니다. 고친 내용은 `version`을 올려(`0.1.0` → `0.1.1`) 다시 빌드해 올립니다.
:::

## 정리

- `pyproject.toml`은 `[build-system]`(빌드 백엔드) · `[project]`(메타데이터 · 의존성 · 명령어) · `[tool.*]`(도구 설정) 세 부분으로 됩니다.
- 빌드 백엔드(hatchling, setuptools 등)가 실제로 wheel과 sdist를 만들고, pip와 build는 백엔드를 불러 줍니다.
- src 레이아웃은 설치해야만 import되게 해서 패키징 실수를 일찍 드러냅니다. 배포 이름(`hanbit-cafe`)과 import 이름(`hanbit_cafe`)을 구분합니다.
- 개발 중에는 `pip install -e ".[dev]"`로 편집 가능 설치를 하고, `pyproject.toml`을 고치면 다시 설치합니다.
- `[project.scripts]`로 콘솔 명령어를 만들고, `python -m build`로 `dist/`에 wheel과 sdist를 만든 뒤 내용물(특히 비밀 파일)을 확인합니다.
- PyPI 배포는 TestPyPI에서 먼저 연습하고, 토큰은 비밀로 다루며, 같은 버전은 다시 올릴 수 없으니 버전을 올려 배포합니다. 회사 코드의 공개 · 라이선스는 담당 부서와 확인합니다.

## 다음 단계

Part 9를 마쳤습니다. [Part 10. 실전](../part10-practice/)에서 지금까지 배운 문법과 도구를 모두 써서 파일 자동화, 엑셀 보고서, 웹 API, 데이터 분석, 실습 프로젝트를 만듭니다.
