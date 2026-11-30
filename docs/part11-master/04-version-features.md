---
title: '버전별 새 기능 정리 (3.8 ~ 3.15)'
---

# 버전별 새 기능 정리 (3.8 ~ 3.15)

<LessonMeta level="마스터" :minutes="40" prev="오류 메시지 사전으로 트레이스백의 마지막 줄을 해석하는 법을 익혔습니다." />

## 이번에 배울 것

- Python 버전 번호 읽는 법과 **지원 종료(EOL) 일정**
- 3.8부터 3.15까지 버전마다 생긴 **대표 기능**과 예제
- 내 코드가 몇 버전 이상에서 도는지 판단하고, 버전을 확인하는 코드 쓰기
- 3.14·3.15에서 새로 생긴 기능(t-string, 지연 평가 어노테이션, `lazy import`, `frozendict`, UTF-8 기본 모드 등)

## 먼저 알아 둘 것

- 이 레슨의 예제는 **Python 3.13.3**에서 실행했습니다. 3.13에서 실행할 수 있는 것은 실행 결과를 함께 실었습니다.
- **3.14·3.15 전용 기능은 3.13에서 실행할 수 없어서** 공식 문서 docs.python.org의 "What's New in Python 3.14/3.15"에서 확인한 내용만 옮겼습니다. 직접 실행해 확인하지 못했다는 점을 감안해 읽어 주세요.
- 지원 일정은 Python 개발자 안내서(devguide.python.org/versions)에서 2026-11-30에 확인한 내용입니다.
- 각 기능의 자세한 설명은 앞 파트 레슨에 있습니다. 표의 링크를 따라가세요.

## 비유로 이해하기

스마트폰 운영체제가 해마다 새 버전으로 올라가듯, 파이썬도 **매년 10월에 새 버전**(3.12, 3.13, ...)이 나옵니다. 새 버전에는 새 기능이 생기고, 오래된 버전은 일정 기간이 지나면 보안 업데이트가 끊깁니다.

친구가 보내 준 앱이 내 폰에서 "이 기능은 최신 OS가 필요합니다"라며 안 열리는 것처럼, 인터넷에서 찾은 파이썬 예제도 내 파이썬보다 새 버전의 문법을 쓰면 `SyntaxError`가 납니다. 이 레슨은 "이 문법은 몇 버전부터인가"를 찾아보는 표입니다.

## 개념 설명

### 버전 번호 읽기

```text
3.13.3
│ │  └─ 패치(micro) 버전: 버그·보안 수정만. 새 기능 없음
│ └──── 마이너(minor) 버전: 매년 10월. 새 기능이 생기는 단위
└────── 메이저(major) 버전: 3. Python 2에서 3으로 넘어간 뒤 그대로
```

"Python 3.13"이라고 하면 마이너 버전까지를 말합니다. 같은 3.13 안에서는 3.13.0이든 3.13.3이든 문법이 같고, 패치 버전은 **최신 것으로 올리는 것이 좋습니다**(보안 수정이 들어 있기 때문).

코드에서 버전을 확인합니다.

```python
# version_check.py
import sys
print(sys.version)
print(sys.version_info)
print(sys.version_info >= (3, 12))
```

```text
3.13.3 (tags/v3.13.3:6280bb5, Apr  8 2025, 14:47:33) [MSC v.1943 64 bit (AMD64)]
sys.version_info(major=3, minor=13, micro=3, releaselevel='final', serial=0)
True
```

`sys.version_info`는 튜플처럼 비교할 수 있어서 `sys.version_info >= (3, 11)`처럼 "3.11 이상인가"를 검사할 수 있습니다. 터미널에서는 `python --version`(Windows는 `py --version`도 가능)으로 확인합니다.

### 지원 일정(라이프사이클)

```mermaid
flowchart LR
  f["feature<br/>개발 중 · 알파 · 베타"] -->|"10월 정식 출시"| b["bugfix<br/>버그 수정 · 보안 수정<br/>약 2년"]
  b --> s["security<br/>보안 수정만<br/>소스로만 배포"]
  s -->|"출시 후 약 5년"| e["end-of-life<br/>아무 수정도 없음"]
```

새 버전은 출시 후 약 2년 동안 버그와 보안 문제를 모두 고쳐 주고(bugfix), 그 뒤로는 보안 문제만 고치다가(security), **출시 후 약 5년이 지나면 지원이 끝납니다(end-of-life, EOL).** security 단계부터는 python.org에서 Windows 설치 파일을 새로 만들어 주지 않습니다.

| 버전 | 상태(2026-11-30 기준) | 최초 출시 | 지원 종료 |
|---|---|---|---|
| 3.16 | feature(개발 중) | 2027-10 예정 | 2032-10 예정 |
| **3.15** | bugfix | 2026-10-09 | 2031-10 예정 |
| **3.14** | bugfix | 2025-10-07 | 2030-10 예정 |
| 3.13 | security | 2024-10-07 | 2029-10 예정 |
| 3.12 | security | 2023-10-02 | 2028-10 예정 |
| 3.11 | security | 2022-10-24 | 2027-10 예정 |
| 3.10 | **end-of-life** | 2021-10-04 | 2026-10-01 (종료됨) |
| 3.9 | end-of-life | 2020-10-05 | 2025-10-31 (종료됨) |
| 3.8 | end-of-life | 2019-10-14 | 2024-10-07 (종료됨) |

(출처: devguide.python.org/versions. "예정" 날짜는 바뀔 수 있습니다.)

::: warning 3.10 이하는 지원이 끝났습니다
2026-11-30 현재 3.10 이하 버전은 보안 수정도 받지 못합니다. 회사 서버나 오래된 프로젝트가 3.10 이하라면 업그레이드 계획을 세우세요. 새로 시작하는 프로젝트는 **python.org의 최신 안정판(현재 3.15)이나 3.14**를 권합니다. 다만 쓰려는 외부 라이브러리가 최신 버전을 지원하는지 먼저 확인합니다(PyPI 페이지의 "Requires: Python" 표시나 지원 버전 분류를 봅니다).
:::

### 한눈에 보는 버전별 대표 기능

```mermaid
timeline
  title Python 3.8 ~ 3.15 대표 기능
  2019 3.8 : 바다코끼리 연산자 : 위치 전용 인수
  2020 3.9 : dict 합치기 : 내장 제네릭 list[int]
  2021 3.10 : match 문 : X | Y 타입 : 더 좋은 오류 메시지
  2022 3.11 : 평균 약 25% 빨라짐 : except* : tomllib
  2023 3.12 : type 문 · 제네릭 문법 : f-string 제약 해제
  2024 3.13 : 새 REPL : free-threaded 실험 : JIT 실험
  2025 3.14 : t-string : 지연 평가 어노테이션 : free-threaded 정식 지원
  2026 3.15 : lazy import : frozendict : UTF-8 기본
```

연도별로 각 버전의 대표 기능 두세 가지를 적은 연표입니다. 아래에서 버전마다 자세히 봅니다.

| 기능 | 버전 | 자세히 |
|---|---|---|
| `:=` 바다코끼리 연산자 | 3.8+ | 아래 3.8 |
| 위치 전용 매개변수 `/` | 3.8+ | [인수 심화](../part2-flow/06-arguments) |
| f-string `=` 지정자 | 3.8+ | [문자열 메서드와 f-string](../part1-basics/05-string-methods) |
| 딕셔너리 `\|`, `\|=` | 3.9+ | [딕셔너리](../part3-collections/03-dict) |
| `list[int]` 내장 제네릭 | 3.9+ | [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| `zoneinfo` 시간대 | 3.9+ | [표준 라이브러리 투어](../part5-modules/03-stdlib-tour) |
| `match` 문 | 3.10+ | [match 문](../part2-flow/02-match) |
| 타입 유니언 `int \| None` | 3.10+ | [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| `zip(strict=True)` | 3.10+ | [파이썬다운 코드](./01-pythonic) |
| `except*`, `ExceptionGroup` | 3.11+ | 아래 3.11 |
| `asyncio.TaskGroup` | 3.11+ | [asyncio 실전](../part8-advanced/05-asyncio-practice) |
| `tomllib` | 3.11+ | 아래 3.11 |
| `type` 문, `def f[T]()` | 3.12+ | [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| f-string 안 같은 따옴표·여러 줄 | 3.12+ | 아래 3.12 |
| 새 대화형 REPL | 3.13+ | [REPL](../part0-start/04-repl) |
| free-threaded 빌드(실험) | 3.13+ | [multiprocessing과 free-threaded 빌드](../part8-advanced/03-multiprocessing) |
| t-string `t"..."` | 3.14+ | 아래 3.14 |
| `except A, B:` 괄호 생략 | 3.14+ | 아래 3.14 |
| `lazy import` | 3.15+ | 아래 3.15 |
| `frozendict` | 3.15+ | 아래 3.15 |

### Python 3.8 (2019)

#### 바다코끼리 연산자 `:=` (PEP 572)

**대입 표현식**(assignment expression)입니다. 값을 변수에 넣으면서 동시에 그 값을 식의 결과로 씁니다. 옆으로 누운 눈과 엄니 모양이 바다코끼리를 닮아 이런 별명이 붙었습니다.

```python
# walrus.py
data = [3, 8, 1, 9, 4]
if (n := len(data)) > 3:
    print(f"항목이 {n}개라 깁니다")
```

```text
항목이 5개라 깁니다
```

`len(data)`를 한 번만 계산해 `n`에 넣고, 바로 비교에도 썼습니다. 정규식 결과를 검사하면서 받을 때(`if (m := re.search(...)):`), `while` 반복에서 읽은 값을 검사할 때(`while (line := f.readline()):`) 유용합니다. 단, 일반 대입문 자리에 쓰면 오류입니다(`x := 10`은 `SyntaxError`). 읽기 어려워진다면 두 줄로 나눠 쓰는 편이 낫습니다.

#### 위치 전용 매개변수 `/`와 키워드 전용 `*` (PEP 570)

```python
# positional_only.py
def order(menu, /, size="M", *, hot=True):
    return f"{menu}-{size}-{'HOT' if hot else 'ICE'}"

print(order("라테", "L", hot=False))
try:
    order(menu="라테")
except TypeError as e:
    print("TypeError:", e)
try:
    order("라테", "L", False)
except TypeError as e:
    print("TypeError:", e)
```

```text
라테-L-ICE
TypeError: order() got some positional-only arguments passed as keyword arguments: 'menu'
TypeError: order() takes from 1 to 2 positional arguments but 3 were given
```

- `/` 앞의 `menu`는 **위치로만** 넘길 수 있습니다(`menu="라테"` 불가). 나중에 매개변수 이름을 바꿔도 호출하는 쪽 코드가 깨지지 않습니다.
- `*` 뒤의 `hot`은 **키워드로만** 넘길 수 있습니다(`hot=False`). `True`/`False`가 무엇을 뜻하는지 호출하는 쪽에서 드러나게 합니다.

#### f-string `=` 지정자

```python
>>> price = 4500
>>> print(f"{price=}")
price=4500
```

디버깅할 때 `print(f"price={price}")`라고 이름을 두 번 쓰지 않아도 됩니다.

### Python 3.9 (2020)

#### 딕셔너리 합치기 `|`, `|=` (PEP 584)

```python
# dict_merge.py
base = {"아메리카노": 4500, "라테": 5000}
season = {"라테": 5200, "유자차": 5500}
print(base | season)
base |= {"모카": 5500}
print(base)
```

```text
{'아메리카노': 4500, '라테': 5200, '유자차': 5500}
{'아메리카노': 4500, '라테': 5000, '모카': 5500}
```

키가 겹치면 **오른쪽 값**이 이깁니다(라테 5200). `|=`는 왼쪽 딕셔너리를 직접 고칩니다. 이전에는 `{**base, **season}`이나 `base.update(season)`을 썼습니다.

#### 문자열 `removeprefix`·`removesuffix` (PEP 616), 내장 제네릭 (PEP 585)

```python
# str_prefix.py
print("SALE_라테".removeprefix("SALE_"), "menu.csv".removesuffix(".csv"))

def total(prices: list[int]) -> int:
    return sum(prices)

print(total([1, 2]))
```

```text
라테 menu
3
```

- `strip("SALE_")`은 "앞뒤에서 S, A, L, E, _ 글자를 지워라"라는 뜻이라 엉뚱한 결과가 나올 수 있습니다. 정확히 그 접두사만 지우려면 `removeprefix`를 씁니다.
- 타입 힌트에 `typing.List[int]` 대신 `list[int]`, `dict[str, int]`를 쓸 수 있게 되었습니다.
- 그 밖에 시간대를 다루는 `zoneinfo` 모듈(PEP 615), 새 파서(PEG parser, PEP 617)가 들어왔습니다. 새 파서 덕분에 이후 버전의 `match` 문과 괄호로 묶은 `with`가 가능해졌습니다.

### Python 3.10 (2021)

#### 구조적 패턴 매칭 `match` (PEP 634)

```python
# match_demo.py
def describe(cmd):
    match cmd.split():
        case ["주문", menu]:
            return f"{menu} 주문"
        case ["주문", menu, qty] if qty.isdigit():
            return f"{menu} {qty}잔 주문"
        case ["취소" | "환불", *rest]:
            return f"취소 요청 {rest}"
        case _:
            return "알 수 없는 명령"

for c in ["주문 라테", "주문 모카 3", "환불 12번", "안녕"]:
    print(describe(c))
```

```text
라테 주문
모카 3잔 주문
취소 요청 ['12번']
알 수 없는 명령
```

값의 **모양**(리스트 길이, 딕셔너리 키, 클래스 종류)에 따라 갈래를 나누고, 동시에 안의 값을 변수로 꺼냅니다. `case _:`는 "나머지 전부"입니다. 자세한 내용은 [match 문](../part2-flow/02-match)에 있습니다. `match`와 `case`는 **소프트 키워드**라서 이 문법 밖에서는 변수 이름으로도 쓸 수 있습니다(`match = "일치"`가 3.13에서도 오류 없이 동작합니다). 그래도 헷갈리니 피하는 것이 좋습니다.

#### 타입 유니언 `X | Y` (PEP 604), 괄호로 묶은 with

```python
# union_with.py
from io import StringIO

def parse(v: int | str) -> int:
    return int(v)

print(parse("7"), isinstance(3, int | str))

with (StringIO("a") as f1,
      StringIO("b") as f2):
    print(f1.read() + f2.read())
```

```text
7 True
ab
```

- `Union[int, str]` 대신 `int | str`, `Optional[str]` 대신 `str | None`. `isinstance`에도 쓸 수 있습니다.
- 여러 컨텍스트 매니저를 괄호로 묶어 여러 줄에 쓸 수 있습니다.
- `zip(..., strict=True)`(PEP 618)도 3.10부터입니다.
- **오류 메시지가 크게 좋아진 첫 버전**입니다. `'(' was never closed`, `expected ':'`, `Did you mean: ...?` 같은 메시지가 이때부터 나옵니다([오류 메시지 사전](./03-error-dictionary)).

### Python 3.11 (2022)

#### 속도

공식 문서에 따르면 3.11은 pyperformance 벤치마크 기준 **3.10보다 평균 약 25% 빠릅니다**(Faster CPython 프로젝트). 코드를 고치지 않고 버전만 올려도 빨라지는 경우가 많습니다. 실제 효과는 프로그램마다 다릅니다.

#### 트레이스백의 정확한 위치 표시 (PEP 657)

`~~~^^^` 표시가 3.11부터 생겼습니다. 한 줄에 연산이 여러 개 있을 때 어느 부분에서 오류가 났는지 정확히 가리킵니다.

#### except*와 ExceptionGroup (PEP 654), add_note (PEP 678)

여러 예외를 한꺼번에 묶어 던지고, 종류별로 나눠 처리합니다. 동시에 여러 작업을 실행하는 [asyncio TaskGroup](../part8-advanced/05-asyncio-practice)에서 여러 작업이 동시에 실패할 때 쓰입니다.

```python
# except_star.py
try:
    raise ExceptionGroup("여러 오류", [ValueError("값"), KeyError("키"), ValueError("값2")])
except* ValueError as eg:
    print("ValueError 묶음:", eg.exceptions)
except* KeyError as eg:
    print("KeyError 묶음:", eg.exceptions)

try:
    e = ValueError("가격 오류")
    e.add_note("메뉴: 라테")
    raise e
except ValueError as err:
    print(err.__notes__)
```

```text
ValueError 묶음: (ValueError('값'), ValueError('값2'))
KeyError 묶음: (KeyError('키'),)
['메뉴: 라테']
```

- 일반 `except`는 하나만 실행되지만, `except*`는 **해당하는 종류가 있는 블록이 모두** 실행됩니다.
- `add_note()`는 예외에 설명을 덧붙입니다. 트레이스백 맨 아래에 함께 출력됩니다.

#### tomllib (PEP 680)

TOML(설정 파일 형식, `pyproject.toml`이 이 형식) 파일을 읽는 표준 라이브러리입니다. 쓰기는 지원하지 않습니다.

```python
# toml_demo.py
import tomllib

cfg = tomllib.loads('[cafe]\nname = "한빛 카페"\nseats = 24\n')
print(cfg)
```

```text
{'cafe': {'name': '한빛 카페', 'seats': 24}}
```

파일에서 읽을 때는 `with open("config.toml", "rb") as f: tomllib.load(f)`처럼 **바이너리 모드(`"rb"`)**로 엽니다. 그 밖에 타입 힌트의 `Self`(PEP 673), `typing.LiteralString` 등이 생겼습니다.

### Python 3.12 (2023)

#### type 문과 새 제네릭 문법 (PEP 695)

```python
# type_stmt.py
type Price = int
type Pair[T] = tuple[T, T]

def first[T](items: list[T]) -> T:
    return items[0]

print(Price.__value__, Pair.__type_params__, first(["라테", "모카"]))
```

```text
<class 'int'> (T,) 라테
```

- `type 이름 = 타입`으로 **타입 별칭**을 만듭니다.
- 함수·클래스 이름 뒤 대괄호에 타입 변수를 바로 선언합니다(`def first[T](...)`). 예전처럼 `T = TypeVar("T")`를 따로 쓰지 않아도 됩니다.

#### f-string 제약 해제 (PEP 701)

```python
# fstring312.py
menu = ["아메리카노", "라테"]
print(f"메뉴: {", ".join(menu)}")
print(f"{"\n".join(menu)}")
print(f"{
    sum([4500, 5000])  # 여러 줄 + 주석
}원")
```

```text
메뉴: 아메리카노, 라테
아메리카노
라테
9500원
```

3.11까지는 f-string 안에 **바깥과 같은 따옴표**, **역슬래시**, **여러 줄과 주석**을 쓸 수 없었습니다. 3.12부터는 모두 됩니다. 이 코드는 3.11 이하에서 `SyntaxError`가 나니, 여러 버전에서 돌아야 하는 코드라면 안쪽 따옴표를 다른 종류로 쓰는 편이 안전합니다.

#### 그 밖의 3.12 변화

```python
# batched_demo.py
from itertools import batched
print(list(batched("ABCDEFG", 3)))
```

```text
[('A', 'B', 'C'), ('D', 'E', 'F'), ('G',)]
```

- `itertools.batched`로 n개씩 묶기.
- 인터프리터마다 GIL을 따로 두는 기반(PEP 684).
- `distutils` 모듈 제거(PEP 632). 오래된 설치 스크립트가 `import distutils`에서 실패하면 `setuptools`를 설치하거나 [pyproject.toml 방식](../part9-tools/05-packaging)으로 바꿉니다.
- 오류 메시지에 `Did you forget to import 'math'?` 같은 제안 추가.

### Python 3.13 (2024)

#### 새 대화형 인터프리터(REPL)

`python`만 쳐서 들어가는 REPL이 새로 만들어졌습니다(공식 문서 기준).

- 여러 줄 편집: 위 화살표로 함수 전체를 불러와 고칠 수 있습니다.
- 색이 들어간 프롬프트와 트레이스백.
- `exit`, `quit`, `help`를 괄호 없이 입력.
- F1 도움말, F2 입력 기록 보기, F3 **붙여넣기 모드**(여러 줄 코드를 붙여 넣을 때 들여쓰기가 깨지지 않음).
- 예전 REPL이 필요하면 환경 변수 `PYTHON_BASIC_REPL`을 설정합니다.

자세한 사용법은 [REPL](../part0-start/04-repl) 레슨에 있습니다.

#### free-threaded 빌드(실험, PEP 703)

GIL(Global Interpreter Lock, 한 번에 한 스레드만 파이썬 코드를 실행하게 하는 잠금) 없이 동작하는 **별도 빌드**가 실험 기능으로 나왔습니다. Windows 설치 파일에서 따로 선택해 설치하면 `python3.13t`라는 실행 파일이 생깁니다. 일반 빌드에서는 GIL이 켜져 있습니다.

```python
>>> import sys
>>> sys._is_gil_enabled()
True
```

이 PC의 일반 3.13에서는 `True`(GIL 켜짐)입니다. 단일 스레드 성능이 떨어질 수 있고 C 확장 모듈이 따로 지원해야 해서 3.13에서는 실험 단계였습니다. [multiprocessing과 free-threaded 빌드](../part8-advanced/03-multiprocessing)에서 자세히 다룹니다.

#### 실험적 JIT (PEP 744)

소스에서 특별한 옵션으로 빌드해야 쓸 수 있고 기본은 꺼져 있습니다. 상태는 [성능 레슨](./02-performance)의 JIT 절에 정리했습니다.

#### 그 밖의 3.13 변화

```python
# copy_replace.py
import copy
from dataclasses import dataclass

@dataclass(frozen=True)
class Menu:
    name: str
    price: int

m = Menu("라테", 5000)
print(copy.replace(m, price=5200))
```

```text
Menu(name='라테', price=5200)
```

- `copy.replace()`: 바꿀 수 없는(frozen) 객체에서 일부 값만 바꾼 복사본을 만듭니다.
- 오래된 표준 라이브러리 모듈 제거(PEP 594): `cgi`, `cgitb`, `telnetlib`, `crypt`, `imghdr` 등. 아래 "자주 하는 실수"에서 실제 오류를 봅니다.
- 오류 메시지: 키워드 인수 오타 제안(`Did you mean 'maxsplit'?`), 표준 라이브러리와 같은 이름의 파일 경고.
- `locals()`의 동작 정의(PEP 667), iOS·Android 공식 지원 단계 추가.

### Python 3.14 (2025-10-07)

::: info 3.14 이상 전용
이 절의 기능은 3.14 이상에서만 동작합니다. 이 위키의 기준 버전은 3.13이므로 공식 What's New 문서의 내용을 옮겼고, t-string·괄호 없는 `except`·새 오류 메시지는 uv로 설치한 3.14.10에서 추가로 실행해 확인했습니다.
:::

#### 템플릿 문자열 t-string (PEP 750)

f-string과 문법이 같지만 앞에 `t`를 붙이면 완성된 `str`이 아니라 **`Template` 객체**가 만들어집니다. 고정된 글자 부분과 끼워 넣은 값 부분이 나뉘어 있어서, 값을 끼워 넣기 전에 검사·이스케이프할 수 있습니다. SQL·HTML에 사용자 입력을 넣을 때 인젝션(injection, 입력값에 명령을 몰래 끼워 넣는 공격)을 막는 처리 함수를 만들기 좋습니다.

이 위키는 마무리 점검 때 uv로 설치한 **Python 3.14.10** 빌드에서 이 예를 실행해 볼 수 있었습니다.

```python
# tstring_314.py  (3.14+)
name = "김하나"
template = t"안녕하세요, {name}님"
print(type(template))
print(list(template))
print(template.strings, template.values)
```

```text
<class 'string.templatelib.Template'>
['안녕하세요, ', Interpolation('김하나', 'name', None, ''), '님']
('안녕하세요, ', '님') ('김하나',)
```

고정된 글자(`strings`)와 끼워 넣은 값(`values`)이 따로 들어 있는 것을 볼 수 있습니다.

3.13에서 실행하면 문법 자체를 모르므로 `SyntaxError`가 납니다(아래 "자주 하는 실수").

#### 지연 평가되는 어노테이션 (PEP 649, 749)

타입 힌트(어노테이션)를 함수 정의 시점에 바로 계산하지 않고 **필요할 때** 계산합니다. 아직 정의되지 않은 클래스를 따옴표 없이 힌트에 쓸 수 있고, 시작 속도에도 도움이 됩니다. 새 `annotationlib` 모듈로 어노테이션을 조회합니다. 예전에 쓰던 `from __future__ import annotations`의 역할을 대신합니다.

#### 그 밖의 3.14 변화

| 변화 | 내용 |
|---|---|
| `except A, B:` (PEP 758) | `as`를 쓰지 않으면 여러 예외를 괄호 없이 쓸 수 있음(3.14.10에서 실행 확인) |
| `finally` 경고 (PEP 765) | `finally` 블록 안의 `return`·`break`·`continue`에 `SyntaxWarning` |
| free-threaded 정식 지원 (PEP 779) | 실험 단계를 벗어나 공식 지원 빌드가 됨(기본 빌드는 여전히 GIL 있음) |
| 다중 인터프리터 (PEP 734) | `concurrent.interpreters` 모듈 |
| `compression.zstd` (PEP 784) | Zstandard 압축 지원 |
| 외부 디버거 연결 (PEP 768) | 실행 중인 프로세스에 `python -m pdb -p PID`로 붙기 |
| 실험적 JIT | Windows·macOS 공식 설치 파일에 포함, `PYTHON_JIT=1`로 시험 |
| REPL 구문 강조 | 기본 REPL에서 코드에 색이 들어감 |
| 오류 메시지 | 키워드 오타 제안(`Did you mean 'while'?`), `'elif' block follows an 'else' block`, `cannot use 'list' as a dict key (unhashable type: 'list')` 등(3.14.10에서 실행 확인) |
| asyncio 진단 | `python -m asyncio ps PID`, `pstree PID` |

공식 문서는 3.14.0~3.14.4에 들어갔던 증분(incremental) 가비지 컬렉터가 메모리 문제 보고로 **3.14.5부터 3.13 방식으로 되돌아갔다**고 적고 있습니다. 같은 3.14라도 패치 버전에 따라 동작이 다를 수 있는 예입니다.

또 Windows에서는 3.14부터 python.org의 `.exe` 설치 관리자가 사용 중단 예정(deprecated)으로 바뀌고, `py install`·`py list` 명령을 쓰는 **Python install manager**로 넘어가는 중입니다(공식 "Using Python on Windows" 문서 기준). 설치 방법은 [설치 레슨](../part0-start/02-install)을 보세요.

### Python 3.15 (2026-10-09)

::: info 3.15 전용
3.15는 이 위키 작성 시점(2026-11-30)의 최신 안정판입니다(최신 패치 3.15.2). 이 절의 기능은 3.13에서 실행할 수 없어 **공식 What's New 문서로만 확인**했습니다.
:::

#### 명시적 지연 import `lazy` (PEP 810)

```python
# lazy_315.py  (3.15+)
lazy import json
lazy from pathlib import Path

print("시작합니다")            # 이때는 json, pathlib을 아직 불러오지 않음
data = json.loads('{"a": 1}')  # 처음 쓰는 순간 불러옴
```

`lazy`를 붙인 import는 **처음 사용할 때** 실제로 모듈을 불러옵니다. 무거운 모듈을 많이 import하는 명령줄 도구의 시작 시간을 줄여 줍니다. 공식 문서에 따르면 모듈 최상위에서만 쓸 수 있고, 함수·클래스 본문이나 `try` 블록 안에서는 `SyntaxError`입니다.

#### frozendict (PEP 814), sentinel (PEP 661)

```python
# frozendict_315.py  (3.15+, 공식 문서 예를 옮김)
a = frozendict(x=1, y=2)
print(a)                 # frozendict({'x': 1, 'y': 2})
b = frozendict(y=2, x=1)
print(a == b)            # True
# a["z"] = 3 은 TypeError: 'frozendict' object does not support item assignment
```

- `frozendict`: 바꿀 수 없는 딕셔너리. 해시할 수 있어서 다른 딕셔너리의 키나 집합의 원소가 될 수 있습니다. 공식 문서에 따르면 `dict`의 자식 클래스가 아니며, 넣은 순서는 유지하지만 비교할 때 순서는 따지지 않습니다.
- `sentinel`: "값이 없음"을 `None`과 구별해 표시하는 고유한 표식 값을 만드는 내장 타입입니다.

#### UTF-8 기본 모드 (PEP 686)

**Windows 사용자에게 가장 큰 변화**입니다. 3.15부터는 시스템 설정과 관계없이 UTF-8이 기본 인코딩입니다. `open("파일.txt")`처럼 `encoding`을 생략해도 UTF-8로 읽고 씁니다. 한국어 Windows에서 3.13까지는 CP949였으므로, **같은 코드가 버전에 따라 다르게 동작**할 수 있습니다. 공식 문서는 여러 버전에서 똑같이 동작하도록 **`encoding` 인수를 항상 명시하라**고 권합니다. 예전 동작이 필요하면 환경 변수 `PYTHONUTF8=0`이나 `-X utf8=0` 옵션으로 끕니다.

#### 그 밖의 3.15 변화

| 변화 | 내용 |
|---|---|
| 컴프리헨션 안 언패킹 (PEP 798) | `[*L for L in lists]`로 여러 리스트를 한 번에 펼치기 |
| `profiling` 패키지 (PEP 799) | 프로파일링 전용 패키지, 고빈도 통계 샘플링 프로파일러 `profiling.sampling`(Tachyon) |
| JIT 대폭 개선 | 여전히 실험 단계. 수치는 [성능 레슨](./02-performance) 참고 |
| 오류 메시지 | `[1, 2, 3].push(4)`에 `Did you mean '.append'?`처럼 다른 언어 메서드 이름 제안 |
| 타입 시스템 | `TypedDict` 추가 항목 타입(PEP 728), `TypeForm`(PEP 747) |
| Windows 공식 바이너리 | 64비트 바이너리가 tail-calling 인터프리터 사용 |

### 여러 버전을 지원하는 코드 쓰기

라이브러리처럼 여러 버전에서 돌아야 하는 코드는 버전을 검사해 갈래를 나눕니다.

```python
# compat.py
import sys

if sys.version_info >= (3, 11):
    import tomllib
else:
    tomllib = None   # 3.10 이하에서는 외부 패키지 tomli를 대신 쓰는 것이 일반적

print(sys.version_info >= (3, 11), tomllib is not None)
print(tomllib.loads('name = "바다 서점"\nopen = 9\n'))
```

```text
True True
{'name': '바다 서점', 'open': 9}
```

- 새 **문법**(match, t-string, `lazy import`)은 `if`로 감싸도 소용없습니다. 파이썬은 실행 전에 파일 전체의 문법을 검사하므로, 문법을 모르는 버전에서는 `if` 안에 있어도 `SyntaxError`가 납니다. 새 문법은 그 버전 이상만 지원할 때 씁니다.
- 새 **모듈·함수**는 위처럼 버전 검사나 `try: import ... except ImportError:`로 대비할 수 있습니다.
- 프로젝트가 지원하는 최소 버전은 `pyproject.toml`의 `requires-python = ">=3.12"`에 적어 둡니다([패키징](../part9-tools/05-packaging)). ruff의 `target-version`을 맞추면 그 버전에서 쓸 수 없는 문법을 경고해 줍니다.

## 자주 하는 실수

### 실수 1: 새 버전 문법을 옛 버전에서 실행

```python
# tstring.py
name = "김하나"
greeting = t"안녕하세요, {name}님"
print(greeting)
```

```text
  File "C:\py-practice\tstring.py", line 2
    greeting = t"안녕하세요, {name}님"
                ^^^^^^^^^^^^^^^^
SyntaxError: invalid syntax
```

**원인:** t-string은 3.14부터입니다. 3.13은 이 문법을 몰라 막연한 `invalid syntax`만 냅니다. "이 기능은 3.14가 필요합니다" 같은 친절한 메시지는 나오지 않습니다.

**해결:** `python --version`으로 버전을 확인하고, 예제가 요구하는 버전을 확인합니다. 인터넷 예제에서 처음 보는 문법이 `SyntaxError`를 내면 **버전 문제를 먼저 의심**하세요. `lazy import`도 3.13에서는 같은 `SyntaxError: invalid syntax`가 납니다.

### 실수 2: 3.13에서 없어진 모듈을 import

```python
# old_cgi.py
import cgi
```

```text
Traceback (most recent call last):
  File "C:\py-practice\old_cgi.py", line 1, in <module>
    import cgi
ModuleNotFoundError: No module named 'cgi'
```

**원인:** `cgi`, `telnetlib` 같은 오래된 모듈은 3.11에서 사용 중단 예고(deprecated)된 뒤 3.13에서 삭제되었습니다(PEP 594). 오래된 블로그 예제나 사내 스크립트를 3.13 이상에서 실행하면 이렇게 실패합니다.

**해결:** 공식 문서(PEP 594, What's New 3.13)에서 대체 수단을 찾습니다. 예를 들어 웹 폼 처리는 웹 프레임워크로, 이메일 헤더 파싱은 `email` 모듈로 바꿉니다. 버전을 올리기 전에는 사용 중단 경고(`DeprecationWarning`)를 미리 확인하세요. `python -W default 스크립트.py`로 실행하면 경고가 보입니다.

### 실수 3: 3.15 내장 기능을 이전 버전에서 사용

```python
# fd.py
menu = frozendict(라테=5000)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\fd.py", line 1, in <module>
    menu = frozendict(라테=5000)
           ^^^^^^^^^^
NameError: name 'frozendict' is not defined. Did you mean: 'frozenset'?
```

**원인:** `frozendict`는 3.15부터 내장입니다. 3.13은 이름을 모르니 `NameError`를 내고, 비슷한 `frozenset`을 제안합니다. 이 제안은 틀린 방향입니다.

**해결:** 3.15 이상에서 쓰거나, 이전 버전에서는 `types.MappingProxyType(딕셔너리)`(읽기 전용 보기)나 튜플로 대신합니다.

### 실수 4: encoding을 생략한 코드가 버전마다 다르게 동작

**원인:** `open("menu.txt", "w")`처럼 인코딩을 생략하면 한국어 Windows의 3.14 이하에서는 CP949로, 3.15에서는 UTF-8로 저장합니다. 같은 프로그램으로 만든 파일을 다른 버전에서 읽으면 `UnicodeDecodeError`가 날 수 있습니다([오류 메시지 사전](./03-error-dictionary)의 인코딩 오류 참고).

**해결:** 버전과 관계없이 언제나 `encoding="utf-8"`을 적습니다. 이 위키의 모든 예제가 그렇게 쓰는 이유입니다.

## 직접 해 보기

### 문제 1 ⭐ 바다코끼리 연산자

로그 목록 `["주문 12번 완료", "로그인", "주문 7번 취소"]`에서 정규식 `r"주문 (\d+)번"`과 `:=`를 써서 주문 번호만 출력하세요.

::: details 정답 보기
```python
# ex1_walrus.py
import re

logs = ["주문 12번 완료", "로그인", "주문 7번 취소"]
for line in logs:
    if (m := re.search(r"주문 (\d+)번", line)):
        print(m.group(1))
```

```text
12
7
```

`m = re.search(...)`와 `if m:` 두 줄을 한 줄로 합쳤습니다(3.8+).
:::

### 문제 2 ⭐ 딕셔너리 합치기

기본 설정 `{"theme": "light", "lang": "ko", "font": 14}`에 사용자 설정 `{"theme": "dark", "font": 16}`을 덮어쓴 결과를 `|`로 만드세요. 순서를 바꾸면 어떻게 되는지도 확인하세요.

::: details 정답 보기
```python
# ex2_merge.py
default = {"theme": "light", "lang": "ko", "font": 14}
user = {"theme": "dark", "font": 16}
print(default | user)
print(user | default)
```

```text
{'theme': 'dark', 'lang': 'ko', 'font': 16}
{'theme': 'light', 'font': 14, 'lang': 'ko'}
```

오른쪽이 이깁니다. 사용자 설정이 우선이어야 하므로 `default | user`가 맞습니다.
:::

### 문제 3 ⭐⭐ match로 이벤트 처리

딕셔너리 이벤트를 받아, `{"type": "order", "menu": 문자열, "qty": 양의 정수}`면 "○○ n잔 주문", `{"type": "cancel", "id": 정수}`면 "n번 주문 취소", `type`만 있으면 "모르는 이벤트: ○○", 그 밖에는 "형식 오류"를 돌려주는 함수를 `match`로 만드세요.

::: details 정답 보기
```python
# ex3_match.py
def handle(event):
    match event:
        case {"type": "order", "menu": str(menu), "qty": int(qty)} if qty > 0:
            return f"{menu} {qty}잔 주문"
        case {"type": "cancel", "id": int(order_id)}:
            return f"{order_id}번 주문 취소"
        case {"type": t}:
            return f"모르는 이벤트: {t}"
        case _:
            return "형식 오류"

for e in [{"type": "order", "menu": "라테", "qty": 2}, {"type": "order", "menu": "라테", "qty": 0},
          {"type": "cancel", "id": 12}, {"type": "refund"}, ["order"]]:
    print(handle(e))
```

```text
라테 2잔 주문
모르는 이벤트: order
12번 주문 취소
모르는 이벤트: refund
형식 오류
```

수량이 0인 주문은 가드(`if qty > 0`)에 걸려 첫 `case`를 통과하지 못하고 세 번째 `case`로 갑니다. 이런 동작이 업무에 맞는지 검토해야 합니다.
:::

### 문제 4 ⭐⭐ 버전에 따라 모듈 고르기

3.11 이상이면 `tomllib`를 import하고, 아니면 `tomllib = None`으로 두는 코드를 쓰고, 문자열 `'name = "바다 서점"\nopen = 9\n'`을 읽어 출력하세요.

::: details 정답 보기
```python
# ex4_compat.py
import sys

if sys.version_info >= (3, 11):
    import tomllib
else:
    tomllib = None

print(sys.version_info >= (3, 11), tomllib is not None)
print(tomllib.loads('name = "바다 서점"\nopen = 9\n'))
```

```text
True True
{'name': '바다 서점', 'open': 9}
```
:::

### 문제 5 ⭐⭐⭐ ExceptionGroup으로 검증 오류 모으기

주문 딕셔너리를 검사해 문제를 **모두** 찾아 `ExceptionGroup`으로 한꺼번에 던지는 `validate(order)`를 만드세요. 메뉴가 비면 `ValueError`, 수량이 정수가 아니면 `TypeError`, 1 미만이면 `ValueError`입니다. 호출하는 쪽에서는 `except*`로 종류별로 출력하세요.

::: details 정답 보기
```python
# ex5_group.py
def validate(order):
    errors = []
    if not order.get("menu"):
        errors.append(ValueError("메뉴가 비었습니다"))
    if not isinstance(order.get("qty"), int):
        errors.append(TypeError("수량은 정수여야 합니다"))
    elif order["qty"] <= 0:
        errors.append(ValueError("수량은 1 이상이어야 합니다"))
    if errors:
        raise ExceptionGroup("주문 검증 실패", errors)
    return True

for order in [{"menu": "라테", "qty": 2}, {"menu": "", "qty": "두 잔"}, {"menu": "", "qty": 0}]:
    try:
        validate(order)
        print("통과:", order)
    except* ValueError as eg:
        for e in eg.exceptions:
            print("값 오류:", e)
    except* TypeError as eg:
        for e in eg.exceptions:
            print("타입 오류:", e)
```

```text
통과: {'menu': '라테', 'qty': 2}
값 오류: 메뉴가 비었습니다
타입 오류: 수량은 정수여야 합니다
값 오류: 메뉴가 비었습니다
값 오류: 수량은 1 이상이어야 합니다
```

둘째 주문은 `ValueError`와 `TypeError`가 함께 있어서 `except*` 블록 **두 개가 모두** 실행되었습니다. 첫 오류에서 멈추지 않고 사용자에게 문제를 한 번에 알려 줄 수 있습니다(3.11+).
:::

## 확인 퀴즈

1. `3.13.3`에서 새 기능이 생기는 단위는 어느 숫자인가요?
2. 2026-11-30 현재 지원이 끝난(EOL) 버전 중 가장 최근 버전은 무엇인가요?
3. `match` 문, `except*`, `type` 문은 각각 몇 버전부터인가요?
4. 3.11 이상 전용 **문법**을 `if sys.version_info >= (3, 11):` 안에 넣으면 3.10에서 오류를 피할 수 있나요? 이유는?
5. 3.15의 UTF-8 기본 모드 때문에 코드를 쓸 때 지켜야 할 습관은 무엇인가요?

::: details 정답 보기
1. 가운데 숫자(마이너 버전, 13)입니다. 마지막 숫자(3)는 버그·보안 수정입니다.
2. 3.10입니다(2026-10-01 종료).
3. `match` 3.10, `except*` 3.11, `type` 문 3.12.
4. 피할 수 없습니다. 파이썬은 실행 전에 파일 전체의 문법을 검사하므로 `if` 안에 있어도 `SyntaxError`가 납니다. 모듈·함수는 버전 검사로 나눌 수 있지만 문법은 안 됩니다.
5. `open()`에 언제나 `encoding="utf-8"`을 명시합니다. 그러면 버전과 운영체제에 관계없이 같은 결과가 나옵니다.
:::

## 정리

- 파이썬은 매년 10월 새 마이너 버전이 나오고, **약 5년 뒤 지원이 끝납니다.** 2026-11-30 현재 3.10 이하는 EOL입니다.
- 3.8 `:=`·`/`, 3.9 `dict |`, 3.10 `match`·`X | Y`, 3.11 속도·`except*`·`tomllib`, 3.12 `type` 문·f-string 개선, 3.13 새 REPL·free-threaded·JIT 실험.
- 3.14는 t-string·지연 평가 어노테이션·free-threaded 정식 지원, 3.15는 `lazy import`·`frozendict`·UTF-8 기본 모드가 대표 기능입니다(공식 문서 기준, 이 위키는 3.13에서 확인).
- 새 **문법**은 버전 검사로 감쌀 수 없고, 새 **모듈**은 버전 검사로 대비할 수 있습니다.
- 처음 보는 문법이 `SyntaxError`를 내면 버전부터 확인합니다.

## 다음 단계

[단계별 자가 진단](./05-self-assessment)에서 Part 0부터 Part 11까지 배운 내용을 스스로 점검합니다.
