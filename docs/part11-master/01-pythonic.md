---
title: '파이썬다운 코드: 관용구와 안티패턴'
---

# 파이썬다운 코드: 관용구와 안티패턴

<LessonMeta level="마스터" :minutes="55" prev="Part 10에서 파일 자동화 · API · pandas · 실습 프로젝트로 동작하는 프로그램을 끝까지 만들어 봤습니다." />

## 이번에 배울 것

- **파이썬다운(Pythonic) 코드**가 무엇이고 왜 중요한지
- 두 가지 오류 대비 방식: **EAFP**(일단 해 보고 실패하면 처리)와 **LBYL**(하기 전에 먼저 확인)
- 자주 쓰는 관용구(idiom, 그 언어 사용자들이 굳어진 방식으로 쓰는 표현): `enumerate`, `zip`, 언패킹, 컴프리헨션, `with`, `in`, `any`/`all`, `dict.get`, f-string
- 피해야 할 안티패턴(anti-pattern, 흔히 쓰지만 문제를 일으키는 패턴) 10가지를 **나쁜 예 → 좋은 예 → 이유** 순서로
- The Zen of Python(파이썬의 선)이 말하는 설계 철학

## 먼저 알아 둘 것

- 반복문과 `enumerate`·`zip` 기초([for 반복과 range · enumerate · zip](../part2-flow/04-for-range))
- 함수의 기본값 인수([인수 심화](../part2-flow/06-arguments))
- 튜플 언패킹과 컴프리헨션([튜플과 언패킹](../part3-collections/02-tuple-unpacking), [컴프리헨션](../part3-collections/05-comprehension))
- 예외 처리와 `with`([예외 처리](../part4-files-errors/01-exceptions), [컨텍스트 매니저와 with](../part7-intermediate/03-context-manager))

이 레슨의 문법은 모두 앞에서 한 번씩 배운 것입니다. 이번에는 "언제 무엇을 골라 쓰는가"에 집중합니다.

## 비유로 이해하기

외국어를 배울 때 문법은 맞는데 어색한 문장이 있습니다. "I am having a hunger"는 틀린 문장은 아니지만 원어민은 "I'm hungry"라고 말합니다. 원어민이 쓰는 표현을 쓰면 **듣는 사람이 더 빨리, 더 정확하게** 알아듣습니다.

코드도 같습니다. 아래 두 코드는 결과가 똑같습니다.

```python
for i in range(len(menu)):
    print(i, menu[i])
```

```python
for i, name in enumerate(menu):
    print(i, name)
```

첫 번째는 "0부터 길이만큼 숫자를 세고, 그 숫자로 리스트를 다시 찾아라"라고 말하고, 두 번째는 "번호와 메뉴를 함께 꺼내라"라고 말합니다. 두 번째가 **하려는 일 자체**를 말하므로 읽는 사람이 해석할 게 적습니다. 파이썬다운 코드란 이렇게 **의도가 그대로 드러나는 코드**입니다. 멋을 부리는 짧은 코드와는 다릅니다. 한 줄로 줄였는데 읽기 어려워졌다면 파이썬답지 않은 것입니다.

## 개념 설명

### 왜 파이썬다운 코드를 써야 하나요?

1. **읽는 시간이 줄어듭니다.** 코드는 쓰는 시간보다 읽는 시간이 훨씬 깁니다. 동료(그리고 6개월 뒤의 나)가 빨리 이해합니다.
2. **버그가 숨을 곳이 줄어듭니다.** `range(len())`로 인덱스를 직접 다루면 `i + 1`처럼 하나 어긋나는 실수가 생깁니다. `enumerate`는 그런 실수를 할 틈이 없습니다.
3. **대부분 더 빠릅니다.** 내장 함수와 컴프리헨션은 C로 구현된 부분이 많아 직접 쓴 반복문보다 빠른 경우가 많습니다(02 레슨에서 측정합니다).
4. **도구가 도와줍니다.** [ruff](../part9-tools/03-ruff) 같은 린터(linter, 코드 검사 도구)가 많은 안티패턴을 자동으로 찾아 줍니다.

### EAFP와 LBYL

오류가 날 수 있는 일을 할 때 두 가지 태도가 있습니다.

| 이름 | 풀어 쓰면 | 뜻 | 코드 모양 |
|---|---|---|---|
| **LBYL** | Look Before You Leap | 뛰기 전에 살펴본다. 먼저 확인하고 한다 | `if 키 in 딕셔너리:` → 꺼내기 |
| **EAFP** | Easier to Ask for Forgiveness than Permission | 허락보다 용서가 쉽다. 일단 하고, 실패하면 처리한다 | `try:` 꺼내기 → `except KeyError:` |

파이썬 공식 용어집은 EAFP를 "파이썬에서 흔한 코딩 스타일"이라고 소개합니다. 하지만 **언제나 EAFP가 정답은 아닙니다.** 같은 일을 두 방식으로 써 봅니다.

```python
# eafp_lbyl.py
prices = {"아메리카노": 4500, "라테": 5000}

def price_lbyl(name):
    if name in prices:
        return prices[name]
    return None

def price_eafp(name):
    try:
        return prices[name]
    except KeyError:
        return None

print(price_lbyl("라테"), price_lbyl("모카"))
print(price_eafp("라테"), price_eafp("모카"))
print(prices.get("모카"), prices.get("모카", 0))
```

```text
5000 None
5000 None
None 0
```

세 방식 모두 결과가 같습니다. 그런데 이 경우 가장 파이썬다운 답은 셋째 줄의 `dict.get`입니다. "없으면 기본값"이라는 의도를 메서드 하나가 그대로 말해 주기 때문입니다. **전용 도구가 있으면 그것을 먼저 씁니다.**

EAFP가 확실히 나은 경우는 **미리 확인하는 조건이 실제 동작과 어긋날 수 있을 때**입니다. 문자열을 정수로 바꾸는 예를 봅니다.

```python
# int_check.py
text = "12a"
if text.isdigit():
    print(int(text))
else:
    print("숫자가 아닙니다(LBYL)")
try:
    print(int(text))
except ValueError:
    print("숫자가 아닙니다(EAFP)")
print("-12".isdigit(), " 12 ".isdigit(), "١٢".isdigit())
print(int("-12"), int(" 12 "), int("١٢"))
```

```text
숫자가 아닙니다(LBYL)
숫자가 아닙니다(EAFP)
False False True
-12 12 12
```

마지막 두 줄을 보세요. `isdigit()`은 `"-12"`(음수)와 `" 12 "`(앞뒤 공백)를 숫자가 아니라고 하지만 `int()`는 둘 다 잘 바꿉니다. `"١٢"`는 아랍-인도 숫자로 쓴 12인데, 둘 다 숫자로 인정합니다. 즉 **"확인하는 기준"과 "실제로 하는 일의 기준"이 다릅니다.** 이럴 때는 실제로 해 보고 실패를 잡는 EAFP가 정확합니다.

파일도 마찬가지입니다. `os.path.exists()`로 확인한 직후 다른 프로그램이 파일을 지울 수 있습니다(확인 시점과 사용 시점 사이의 틈을 **경쟁 상태**, race condition이라고 합니다). 파일은 바로 열어 보고 `FileNotFoundError`를 잡는 것이 안전합니다.

| 상황 | 추천 | 이유 |
|---|---|---|
| 딕셔너리에서 없으면 기본값 | `dict.get(키, 기본값)` | 전용 메서드가 있음 |
| 문자열 → 숫자 변환 | EAFP(`try`/`except ValueError`) | 확인 조건이 실제 변환 규칙과 다름 |
| 파일 열기 | EAFP(`try`/`except FileNotFoundError`) | 확인과 사용 사이에 상황이 바뀔 수 있음 |
| 실패가 아주 흔한 경우(예: 절반 이상이 없음) | LBYL | 예외를 일으키고 잡는 비용이 `if`보다 큼 |
| 되돌릴 수 없는 일(돈 결제, 파일 삭제) | LBYL로 먼저 검증 | 반쯤 하다 실패하면 곤란함 |

::: tip EAFP에서 지킬 것
`try` 블록은 **실패할 수 있는 한 줄만** 감싸고, `except`에는 **구체적인 예외 이름**을 씁니다. 넓게 감싸면 전혀 다른 버그까지 삼켜 버립니다(아래 "자주 하는 실수"에서 실제로 봅니다).
:::

### 관용구 모음

아래 예제 하나에 자주 쓰는 관용구를 모았습니다. 하나씩 해설합니다.

```python
# idioms.py
menu = ["아메리카노", "라테", "모카"]
prices = [4500, 5000, 5500]

for i, name in enumerate(menu, start=1):
    print(i, name)

for name, price in zip(menu, prices):
    print(f"{name}: {price:,}원")

print(dict(zip(menu, prices)))
print(list(zip(menu, [1, 2])))
try:
    list(zip(menu, [1, 2], strict=True))
except ValueError as e:
    print("ValueError:", e)
```

```text
1 아메리카노
2 라테
3 모카
아메리카노: 4,500원
라테: 5,000원
모카: 5,500원
{'아메리카노': 4500, '라테': 5000, '모카': 5500}
[('아메리카노', 1), ('라테', 2)]
ValueError: zip() argument 2 is shorter than argument 1
```

#### enumerate: 번호와 값을 함께

`enumerate(반복 가능한 것, start=시작번호)`는 `(번호, 값)` 쌍을 하나씩 줍니다. 사람에게 보여 줄 번호는 1부터 세므로 `start=1`을 자주 씁니다.

#### zip: 여러 리스트를 나란히

`zip(a, b)`는 두 리스트에서 같은 위치의 값을 짝지어 줍니다. `dict(zip(키목록, 값목록))`은 두 리스트로 딕셔너리를 만드는 관용구입니다.

주의할 점은 넷째 줄입니다. 길이가 다르면 **짧은 쪽에 맞춰 조용히 잘립니다**(`'모카'`가 사라졌습니다). 데이터가 빠져도 오류가 나지 않으니 위험합니다. Python 3.10부터는 `strict=True`를 주면 길이가 다를 때 `ValueError`를 냅니다. 길이가 같아야 하는 데이터라면 `strict=True`를 붙이는 습관을 들이세요.

#### 언패킹: 한 번에 나눠 담기

```python
# unpacking.py
menu = ["아메리카노", "라테", "모카"]
a, b = 1, 2
a, b = b, a
print(a, b)
first, *rest = menu
print(first, rest)
*init, last = menu
print(init, last)
```

```text
2 1
아메리카노 ['라테', '모카']
['아메리카노', '라테'] 모카
```

- `a, b = b, a`: 임시 변수 없이 두 값을 맞바꿉니다. 다른 언어에서는 `tmp = a; a = b; b = tmp`처럼 세 줄이 필요합니다.
- `first, *rest = menu`: 별표(`*`)가 붙은 이름이 "나머지 전부"를 리스트로 받습니다.
- 함수 호출에서도 `order(*args)`(튜플을 위치 인수로 펼침), `order(**kwargs)`(딕셔너리를 키워드 인수로 펼침)를 씁니다.

```python
# spread_args.py
def order(menu, size, hot):
    return f"{menu}/{size}/{hot}"

args = ("라테", "L", True)
kwargs = {"menu": "모카", "size": "M", "hot": False}
print(order(*args), order(**kwargs))
```

```text
라테/L/True 모카/M/False
```

#### any · all · in · 연쇄 비교

```python
# any_all.py
scores = [80, 95, 70]
print(any(s >= 90 for s in scores), all(s >= 60 for s in scores))
print(max(scores), min(scores), sum(scores) / len(scores))

name = "김하나"
if name in ("김하나", "이두리"):
    print("회원입니다")

x = "b"
print(x == "a" or x == "b" or x == "c", x in {"a", "b", "c"})

age = 25
grade = "성인" if age >= 20 else "청소년"
print(grade, 0 <= age < 100)
```

```text
True True
95 70 81.66666666666667
회원입니다
True True
성인 True
```

- `any(조건 for ...)`: 하나라도 참이면 `True`. `all(...)`: 모두 참이어야 `True`. 둘 다 답이 정해지는 순간 멈춥니다(예: `any`는 첫 `True`에서 멈춤).
- `x == "a" or x == "b" or x == "c"`보다 `x in {"a", "b", "c"}`가 짧고 명확합니다.
- `0 <= age < 100`처럼 비교를 이어 쓸 수 있습니다(연쇄 비교). `0 <= age and age < 100`과 같습니다.
- `값1 if 조건 else 값2`(조건 표현식)는 간단한 두 갈래 선택에만 씁니다. 중첩하면 읽기 어려워지니 `if` 문으로 풉니다.

#### dict.get · setdefault · defaultdict · Counter

```python
# counting.py
from collections import Counter, defaultdict

stock = {}
for item in ["라테", "모카", "라테"]:
    stock[item] = stock.get(item, 0) + 1
print(stock)

orders = [("김하나", "라테"), ("이두리", "모카"), ("김하나", "모카")]
by_person = defaultdict(list)
for person, item in orders:
    by_person[person].append(item)
print(dict(by_person))
print(Counter(item for _, item in orders).most_common(1))
```

```text
{'라테': 2, '모카': 1}
{'김하나': ['라테', '모카'], '이두리': ['모카']}
[('모카', 2)]
```

- 개수 세기는 `dict.get(키, 0) + 1`, 더 짧게는 `Counter`([collections](../part3-collections/07-collections))를 씁니다.
- 키별로 리스트에 모으기는 `defaultdict(list)`가 `if 키 not in d: d[키] = []`를 대신합니다.
- 언패킹에서 쓰지 않는 값은 `_`(밑줄 하나)로 받는 것이 관례입니다.

#### 딕셔너리 순회는 items()

```python
# dict_items.py
prices = {"아메리카노": 4500, "라테": 5000}
for name in prices:
    print(name, prices[name])
for name, price in prices.items():
    print(name, price)
print({name: price * 1.1 for name, price in prices.items() if price > 4500})
```

```text
아메리카노 4500
라테 5000
아메리카노 4500
라테 5000
{'라테': 5500.0}
```

키로 다시 찾는 첫 번째 방식보다 `items()`로 키와 값을 함께 꺼내는 두 번째 방식이 의도가 분명합니다. 딕셔너리를 바꿔 새 딕셔너리를 만들 때는 딕셔너리 컴프리헨션을 씁니다.

#### with: 정리를 잊지 않게

```python
# with_file.py
f = open("memo.txt", "w", encoding="utf-8")
f.write("한빛 카페\n")
f.close()

with open("memo.txt", encoding="utf-8") as f:
    print(f.read().strip())
print(f.closed)
```

```text
한빛 카페
True
```

위쪽처럼 직접 `close()`를 부르면, 중간에 예외가 나서 `close()`까지 가지 못할 때 파일이 열린 채 남습니다. `with` 블록은 **블록을 벗어나는 순간(예외로 벗어나도) 자동으로 닫아 줍니다.** 마지막 줄의 `f.closed`가 `True`인 것이 그 증거입니다. 파일·잠금(lock)·DB 연결처럼 "열었으면 닫아야 하는 것"은 언제나 `with`로 다룹니다.

#### f-string 서식

```python
# fstring_format.py
name = "김하나"
total = 12345.678
print(f"{total:,.1f}원 | {name!r} | {total=}")
print(f"{0.25:.0%} | {7:03d} | {'왼쪽':<6}| {'가운데':^7}|")
```

```text
12,345.7원 | '김하나' | total=12345.678
25% | 007 | 왼쪽    |   가운데  |
```

| 서식 | 뜻 |
|---|---|
| `:,.1f` | 천 단위 쉼표 + 소수점 한 자리 |
| `!r` | `repr()`로 출력(문자열이면 따옴표가 보여 디버깅에 좋음) |
| `=` | `이름=값` 형태로 출력(3.8+) |
| `:.0%` | 백분율 |
| `:03d` | 세 자리, 빈자리는 0 |
| `:<6`, `:^7` | 폭 6 왼쪽 정렬, 폭 7 가운데 정렬 |

문자열을 만들 때 `+`로 이어 붙이거나 `%`·`format()`을 쓰는 것보다 f-string이 읽기 좋습니다. 단, `logging`에 넘길 메시지는 [logging 레슨](../part5-modules/05-logging)에서 배운 `%s` 방식이 권장됩니다(로그를 실제로 남길 때만 문자열을 만들기 때문).

#### 그 밖의 짧은 관용구

```python
# small_idioms.py
menu = ["아메리카노", "라테", "모카"]
items = []
print("비었음" if not items else "있음")
print(", ".join(menu))
print(sorted(menu, key=len, reverse=True))
for name in reversed(menu):
    print(name, end=" ")
print()
print(menu[::-1], menu[-1])
```

```text
비었음
아메리카노, 라테, 모카
['아메리카노', '라테', '모카']
모카 라테 아메리카노 
['모카', '라테', '아메리카노'] 모카
```

- 빈 리스트·빈 문자열·0·`None`은 거짓으로 취급됩니다. `if len(items) == 0:` 대신 `if not items:`라고 씁니다.
- 문자열 목록을 이어 붙일 때는 `구분자.join(목록)`.
- 마지막 원소는 `menu[len(menu) - 1]`이 아니라 `menu[-1]`.
- 거꾸로 순회는 `reversed()`(새 리스트를 만들지 않음), 뒤집은 복사본이 필요하면 `[::-1]`.

### 안티패턴 10가지

각 항목을 **나쁜 예 → 좋은 예 → 이유** 순서로 봅니다.

#### 1. range(len())로 인덱스 돌리기

```python
# 나쁜 예
menu = ["아메리카노", "라테", "모카"]
for i in range(len(menu)):
    print(i, menu[i])
```

```python
# 좋은 예
for i, name in enumerate(menu):
    print(i, name)
```

```text
0 아메리카노
1 라테
2 모카
```

**이유:** 두 코드의 출력은 같습니다. 하지만 인덱스가 필요 없다면 `for name in menu:`, 필요하면 `enumerate`가 의도를 바로 말합니다. 두 리스트를 함께 돌려고 `range(len())`을 썼다면 `zip`을 씁니다. 인덱스가 정말 필요한 경우(예: 이웃 원소와 비교 `menu[i]`와 `menu[i + 1]`)에만 `range(len())`을 씁니다.

#### 2. 가변 기본값(mutable default)

```python
# mutable_default.py — 나쁜 예
def add_item(item, cart=[]):
    cart.append(item)
    return cart

print(add_item("라테"))
print(add_item("모카"))
print(add_item.__defaults__)
```

```text
['라테']
['라테', '모카']
(['라테', '모카'],)
```

두 번째 호출에서 새 장바구니를 기대했는데 `'라테'`가 남아 있습니다. 기본값 `[]`는 **함수를 정의할 때 딱 한 번** 만들어져 함수 객체(`__defaults__`)에 보관되고, 호출할 때마다 **같은 리스트**를 다시 씁니다.

```python
# 좋은 예
def add_item_ok(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart

print(add_item_ok("라테"))
print(add_item_ok("모카"))
```

```text
['라테']
['모카']
```

**이유:** 리스트·딕셔너리·집합처럼 바뀔 수 있는(mutable) 값은 기본값으로 쓰지 않고, `None`을 기본값으로 둔 뒤 함수 안에서 새로 만듭니다. ruff는 이 패턴을 `B006` 규칙으로 찾아 줍니다. 자세한 원리는 [변경 가능성과 복사](../part3-collections/08-mutability-copy)를 보세요.

#### 3. 맨 except(bare except)

```python
# bare_except.py — 나쁜 예
def risky():
    return int("abc")

try:
    risky()
except:
    print("뭔가 실패했습니다")
```

```python
# 좋은 예
try:
    risky()
except ValueError as e:
    print(f"숫자로 바꿀 수 없습니다: {e}")
```

```text
뭔가 실패했습니다
숫자로 바꿀 수 없습니다: invalid literal for int() with base 10: 'abc'
```

**이유:** 예외 이름 없이 `except:`만 쓰면 **모든 예외**를 잡습니다. 오타로 생긴 `NameError`, 사용자가 Ctrl+C를 눌러 생긴 `KeyboardInterrupt`, `sys.exit()`가 일으키는 `SystemExit`까지 삼킵니다. 프로그램이 끝나지 않거나, 진짜 원인을 숨깁니다. 잡을 예외를 구체적으로 적고, 메시지(`e`)를 출력하거나 로그로 남깁니다. 정말로 "어떤 오류든 기록하고 계속"해야 하는 최상위 코드라면 `except Exception:`으로 쓰고 `logging.exception()`으로 트레이스백을 남깁니다.

#### 4. `== None`, `== True`

```python
# none_compare.py
class Weird:
    def __eq__(self, other):
        return True

w = Weird()
print(w == None, w is None)

flag = 1
print(flag == True, bool(flag), flag is True)
```

```text
True False
True True False
```

```python
# 나쁜 예
if result == None: ...
if is_open == True: ...

# 좋은 예
if result is None: ...
if is_open: ...
```

**이유:** `==`는 객체가 정의한 `__eq__` 메서드를 부르므로, 위의 `Weird`처럼 무엇과 비교해도 `True`라고 답하는 객체가 있을 수 있습니다. `None`은 프로그램 전체에 딱 하나뿐인 객체라서 **같은 객체인지**를 보는 `is`로 비교해야 정확합니다. 참/거짓은 `== True`로 비교하지 말고 값 자체를 조건에 씁니다. `flag == True`는 `1 == True`가 참이라서 `True`가 되지만, 의도가 흐려집니다.

#### 5. 반복문에서 문자열 += 로 이어 붙이기

```python
# 나쁜 예
words = ["한빛", "카페", "메뉴"]
s = ""
for w in words:
    s += w + " "
print(repr(s))

# 좋은 예
print(repr(" ".join(words)))
```

```text
'한빛 카페 메뉴 '
'한빛 카페 메뉴'
```

**이유:** 문자열은 바꿀 수 없는(immutable) 값이라 `+=`를 할 때마다 원칙적으로 새 문자열을 만듭니다. CPython은 이 경우를 일부 최적화해 주지만 다른 파이썬 구현에서는 보장되지 않고, 02 레슨의 측정에서도 `join`이 더 빨랐습니다. 또 `+=` 방식은 위처럼 **끝에 쓸데없는 공백**이 남기 쉽습니다. `join`은 구분자를 사이에만 넣습니다.

#### 6. 필요 없는 리스트 만들기

```python
# no_temp_list.py
prices = [4500, 5000, 5500]
print(sum([p * 2 for p in prices]), sum(p * 2 for p in prices))
print(len([p for p in prices if p >= 5000]), sum(1 for p in prices if p >= 5000))

names = []
for k in {"a": 1, "b": 2}.keys():
    names.append(k)
print(names, list({"a": 1, "b": 2}))
```

```text
30000 30000
2 2
['a', 'b'] ['a', 'b']
```

**이유:** `sum([...])`의 대괄호를 빼면 제너레이터 표현식(generator expression)이 되어, 값을 한 번에 다 만들지 않고 하나씩 흘려보냅니다. 결과는 같고 메모리를 아낍니다(02 레슨에서 38MB 대 0MB 차이를 측정합니다). 비슷하게 `append` 반복문으로 키 목록을 만들 필요 없이 `list(딕셔너리)`면 됩니다. 단, 결과를 **여러 번** 써야 한다면 리스트로 만들어야 합니다. 제너레이터는 한 번 쓰면 비어 버립니다(아래 "자주 하는 실수").

#### 7. 내장 이름 덮어쓰기(섀도잉)

```python
# 나쁜 예
list = [1, 2, 3]
try:
    print(list("abc"))
except TypeError as e:
    print("TypeError:", e)
del list
print(list("abc"))
```

```text
TypeError: 'list' object is not callable
['a', 'b', 'c']
```

**이유:** `list`, `dict`, `str`, `sum`, `max`, `id`, `type`, `input`, `file` 같은 이름에 값을 넣으면 그 이름의 내장 함수를 가려 버립니다(섀도잉, shadowing, 그림자로 가린다는 뜻). 오류는 **덮어쓴 줄이 아니라 한참 뒤에 내장 함수를 쓰는 줄**에서 나서 원인을 찾기 어렵습니다. `menu_list`, `price_dict`, `total`처럼 내용을 말하는 이름을 쓰세요. 파일 이름도 마찬가지로 `random.py`, `json.py`처럼 표준 라이브러리와 같은 이름을 쓰면 안 됩니다([오류 메시지 사전](./03-error-dictionary)의 모듈 이름 충돌 참고).

#### 8. `type(x) == 클래스`로 타입 확인

```python
# isinstance_check.py
class VipInt(int):
    pass

v = VipInt(3)
print(type(v) == int, isinstance(v, int))
```

```text
False True
```

**이유:** `type(x) == int`는 상속받은 자식 클래스를 인정하지 않습니다. `VipInt`는 `int`의 한 종류인데도 `False`가 나옵니다. 타입 확인은 `isinstance(x, int)`, 여러 타입은 `isinstance(x, (int, float))`로 씁니다. 더 나아가 파이썬에서는 타입을 확인하기보다 "필요한 메서드가 있으면 그냥 쓴다"는 **덕 타이핑**(duck typing, 오리처럼 걷고 꽥꽥거리면 오리로 본다)을 선호합니다. 타입 확인이 많아진다면 [Protocol](../part6-oop/07-abc-protocol)이나 타입 힌트를 고려하세요.

#### 9. `len(x) == 0`으로 비었는지 확인

```python
# empty_check.py
items = []
print(len(items) == 0, not items)
```

```text
True True
```

**이유:** 결과는 같지만 `if not items:`가 PEP 8(파이썬 공식 스타일 가이드)이 권하는 방식입니다. 리스트·문자열·딕셔너리·집합 모두 같은 방식으로 쓸 수 있어 일관됩니다. 단, `0`과 `None`을 구별해야 할 때(예: 재고가 0개인 것과 재고 정보가 없는 것)는 `if stock is None:`처럼 명시적으로 씁니다.

#### 10. 직접 닫는 파일, 직접 세는 반복

```python
# 나쁜 예
f = open("memo.txt", encoding="utf-8")
data = f.read()
f.close()

count = 0
for p in prices:
    if p >= 5000:
        count += 1

# 좋은 예
with open("memo.txt", encoding="utf-8") as f:
    data = f.read()

count = sum(1 for p in prices if p >= 5000)
```

**이유:** `with`는 예외가 나도 파일을 닫습니다. 단순 합계·개수·최댓값은 `sum`·`max`·`min`·`any`·`all` 같은 내장 함수로 한 줄에 의도를 드러낼 수 있습니다. 다만 반복문 안에서 하는 일이 여러 가지라면 억지로 한 줄로 줄이지 말고 반복문으로 둡니다.

### 안티패턴 한눈에 보기

| 나쁜 예 | 좋은 예 | ruff 규칙(참고) |
|---|---|---|
| `for i in range(len(xs)):` | `for i, x in enumerate(xs):` | — (직접 세는 `i += 1`은 `SIM113`) |
| `def f(x, items=[]):` | `def f(x, items=None):` | `B006` |
| `except:` | `except ValueError:` | `E722` |
| `if x == None:` | `if x is None:` | `E711` |
| `if flag == True:` | `if flag:` | `E712` |
| 반복문 안 `s += ...` | `"".join(...)` | — |
| `sum([x for x in xs])` | `sum(x for x in xs)` | `C419` |
| `list = [...]` | `menu_list = [...]` | `A001` |
| `type(x) == int` | `isinstance(x, int)` | `E721` |
| `if len(xs) == 0:` | `if not xs:` | `PLC1802`(미리 보기 규칙일 수 있음) |

규칙 번호는 ruff 0.17.6의 `ruff rule 번호`로 확인했습니다. ruff 규칙 번호는 버전에 따라 이름·분류가 바뀔 수 있으니 참고용으로 보고, 실제로는 `ruff check --select ALL`처럼 넓게 켠 뒤 [ruff 레슨](../part9-tools/03-ruff)에서 배운 대로 필요한 규칙을 고르세요.

### The Zen of Python

REPL에서 `import this`를 실행하면 "The Zen of Python, by Tim Peters"라는 제목으로 시작하는 19줄짜리 짧은 글이 나옵니다. 파이썬 설계 철학을 경구로 정리한 글이고, PEP 20으로도 등록되어 있습니다. 원문은 직접 실행해 읽어 보고, 여기서는 핵심 생각만 우리말로 요약합니다.

```python
>>> import this
```

| 요지 | 코드에서는 |
|---|---|
| 아름다운 것이 추한 것보다, 명시적인 것이 암시적인 것보다 낫다 | `from x import *` 대신 쓸 이름을 밝혀 가져오기, `is None`처럼 의도를 드러내기 |
| 단순함이 복잡함보다, 복잡함이 난해함보다 낫다 | 한 줄 묘기보다 읽히는 세 줄 |
| 평평한 것이 중첩된 것보다 낫다 | `if` 안에 `if` 안에 `for`가 깊어지면 함수로 나누거나 일찍 `return` |
| 가독성은 중요하다 | 이름 짓기, 빈 줄, PEP 8 |
| 오류는 조용히 지나가면 안 된다(명시적으로 막은 경우가 아니라면) | 맨 `except: pass` 금지, `zip(strict=True)` |
| 모호하면 추측하지 말라 | 인코딩을 추측하지 말고 `encoding="utf-8"`을 명시 |
| 분명한 방법이 하나, 가급적 하나만 있어야 한다 | 관용구를 익히는 이유 |
| 설명하기 어려운 구현은 나쁜 아이디어다 | 리뷰에서 설명이 길어지면 다시 설계 |
| 네임스페이스는 훌륭한 아이디어다 | 모듈·클래스로 이름을 묶기, 내장 이름 덮어쓰지 않기 |

## 자주 하는 실수

### 실수 1: 내장 이름을 덮어쓴 뒤 한참 뒤에 오류

```python
# shadow.py
list = ["아메리카노", "라테"]
print(list)

letters = list("abc")
```

```text
['아메리카노', '라테']
Traceback (most recent call last):
  File "C:\py-practice\shadow.py", line 4, in <module>
    letters = list("abc")
TypeError: 'list' object is not callable
```

**원인:** 1번 줄에서 `list`라는 이름에 리스트를 넣어 내장 함수 `list`를 가렸습니다. 오류는 4번 줄에서 납니다. 실제 코드에서는 두 줄이 수백 줄 떨어져 있기도 합니다.

**해결:** 변수 이름을 `menu_list`처럼 바꿉니다. REPL에서 이미 덮어썼다면 `del list`로 지우면 내장 함수가 다시 보입니다. `'xxx' object is not callable` 오류가 나면 "그 이름을 어딘가에서 덮어쓰지 않았나" 먼저 의심하세요.

### 실수 2: zip이 데이터를 조용히 버림

```python
# zip_strict.py
names = ["아메리카노", "라테", "모카"]
prices = [4500, 5000]
for name, price in zip(names, prices, strict=True):
    print(name, price)
```

```text
아메리카노 4500
라테 5000
Traceback (most recent call last):
  File "C:\py-practice\zip_strict.py", line 3, in <module>
    for name, price in zip(names, prices, strict=True):
                       ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: zip() argument 2 is shorter than argument 1
```

**원인:** 가격 목록에 모카 가격이 빠졌습니다. `strict=True`가 없었다면 오류 없이 두 줄만 출력하고 끝나서, 모카가 빠진 것을 모르고 지나갔을 것입니다.

**해결:** 길이가 같아야 하는 데이터에는 `strict=True`(3.10+)를 붙여 문제를 바로 드러냅니다. 오류가 났다면 데이터를 고칩니다. 일부러 긴 쪽에 맞추고 싶다면 `itertools.zip_longest`를 씁니다.

### 실수 3: EAFP의 try를 너무 넓게, except를 너무 넓게

```python
# wide_try.py
prices = {"아메리카노": 4500}

def get_price(name):
    try:
        return prices[nme]
    except Exception:
        return 0

print(get_price("아메리카노"))

def get_price2(name):
    try:
        return prices[nme]
    except KeyError:
        return 0

print(get_price2("아메리카노"))
```

```text
0
Traceback (most recent call last):
  File "C:\py-practice\wide_try.py", line 17, in <module>
    print(get_price2("아메리카노"))
          ~~~~~~~~~~^^^^^^^^^^^^^^
  File "C:\py-practice\wide_try.py", line 13, in get_price2
    return prices[nme]
                  ^^^
NameError: name 'nme' is not defined. Did you mean: 'name'?
```

**원인:** `name`을 `nme`로 잘못 쳤습니다. `except Exception:`은 이 `NameError`까지 잡아서 아메리카노 가격을 **0원**이라고 돌려줍니다. 오류가 나지 않으니 버그가 숨어 버립니다. `except KeyError:`로 좁힌 두 번째 함수는 오타를 바로 드러냅니다.

**해결:** `except`에는 예상한 예외만 적습니다. 이 경우에는 애초에 `prices.get(name, 0)`이 가장 좋습니다.

### 실수 4: 제너레이터를 두 번 쓰기

```python
# gen_twice.py
prices = (p for p in [4500, 5000, 5500])
print(sum(prices))
print(max(prices))
```

```text
15000
Traceback (most recent call last):
  File "C:\py-practice\gen_twice.py", line 3, in <module>
    print(max(prices))
          ~~~^^^^^^^^
ValueError: max() iterable argument is empty
```

**원인:** 안티패턴 6에서 "불필요한 리스트 대신 제너레이터"를 권했지만, 제너레이터는 **한 번 끝까지 읽으면 비어 버립니다**. `sum`이 값을 모두 꺼낸 뒤라 `max`는 빈 것을 받았습니다.

**해결:** 결과를 여러 번 쓸 거라면 리스트로 만듭니다(`prices = [p for p in ...]`). "리스트를 쓰지 말라"가 아니라 "**한 번만 쓰는 중간 결과**에 리스트를 만들지 말라"가 원칙입니다.

## 직접 해 보기

### 문제 1 ⭐ enumerate로 바꾸기

아래 코드를 `enumerate`로 고쳐 같은 결과를 내 보세요.

```python
members = ["김하나", "이두리", "박세나"]
for i in range(len(members)):
    print(f"{i + 1}번 {members[i]}")
```

::: details 정답 보기
```python
# ex1.py
members = ["김하나", "이두리", "박세나"]
for no, name in enumerate(members, start=1):
    print(f"{no}번 {name}")
```

```text
1번 김하나
2번 이두리
3번 박세나
```

`start=1`을 주면 `i + 1`을 계산할 필요가 없습니다.
:::

### 문제 2 ⭐ 개수 세기

`orders = ["라테", "모카", "라테", "아메리카노", "라테"]`에서 메뉴별 주문 수를 딕셔너리로 만드세요. `dict.get`을 쓰는 방법과 `Counter`를 쓰는 방법 두 가지로 해 보세요.

::: details 정답 보기
```python
# ex2.py
from collections import Counter

orders = ["라테", "모카", "라테", "아메리카노", "라테"]
count = {}
for item in orders:
    count[item] = count.get(item, 0) + 1
print(count)
print(Counter(orders))
```

```text
{'라테': 3, '모카': 1, '아메리카노': 1}
Counter({'라테': 3, '모카': 1, '아메리카노': 1})
```
:::

### 문제 3 ⭐⭐ 가변 기본값 버그 고치기

아래 함수를 두 번 부르면 두 번째 결과에 첫 번째 태그가 섞입니다. 고쳐 보세요.

```python
def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag("신메뉴"))
print(add_tag("할인"))
```

::: details 정답 보기
```python
# ex3.py
def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

print(add_tag("신메뉴"))
print(add_tag("할인"))
```

```text
['신메뉴']
['할인']
```

기본값은 함수를 정의할 때 한 번만 만들어지므로, 바뀌는 값은 `None`으로 두고 함수 안에서 새로 만듭니다.
:::

### 문제 4 ⭐⭐ zip과 딕셔너리 컴프리헨션

`names = ["아메리카노", "라테", "모카"]`, `prices = [4500, 5000, 5500]`에서 가격이 5000원 이상인 메뉴만 `{메뉴: 가격}` 딕셔너리로 만드세요. 두 리스트 길이가 다르면 오류가 나게 하세요.

::: details 정답 보기
```python
# ex4.py
names = ["아메리카노", "라테", "모카"]
prices = [4500, 5000, 5500]
menu = {name: price for name, price in zip(names, prices, strict=True) if price >= 5000}
print(menu)
```

```text
{'라테': 5000, '모카': 5500}
```
:::

### 문제 5 ⭐⭐⭐ 안티패턴 리팩터링

아래 함수에는 안티패턴이 여러 개 있습니다. 모두 찾아 고치고, 결과는 문자열과 합계를 함께 돌려주게 바꾸세요. 수량이 숫자가 아니면 "수량 오류", 없는 메뉴면 "없는 메뉴"라고 영수증에 적고 넘어갑니다.

```python
def make_receipt(lines, dict={"아메리카노": 4500, "라테": 5000}):
    s = ""
    total = 0
    for i in range(len(lines)):
        try:
            qty = int(lines[i][1])
            price = dict[lines[i][0]]
            total = total + price * qty
            s += lines[i][0] + " x" + str(qty) + " = " + str(price * qty) + "원\n"
        except:
            s += lines[i][0] + ": 오류\n"
    s += "합계 " + str(total) + "원"
    return s
```

::: details 정답 보기
찾은 안티패턴: 내장 이름 `dict` 덮어쓰기, 가변 기본값, `range(len())`, 맨 `except`(어떤 오류인지 구별 못 함), 넓은 `try`, 문자열 `+=` 반복.

```python
# ex5.py
def make_receipt(lines):
    """[(메뉴, 수량문자열), ...]를 받아 영수증 문자열과 합계를 돌려준다."""
    price_table = {"아메리카노": 4500, "라테": 5000}
    rows = []
    total = 0
    for name, qty_text in lines:
        try:
            qty = int(qty_text)
        except ValueError:
            rows.append(f"{name}: 수량 오류({qty_text!r})")
            continue
        price = price_table.get(name)
        if price is None:
            rows.append(f"{name}: 없는 메뉴")
            continue
        total += price * qty
        rows.append(f"{name} x{qty} = {price * qty:,}원")
    rows.append(f"합계 {total:,}원")
    return "\n".join(rows), total

text, total = make_receipt([("라테", "2"), ("모카", "1"), ("아메리카노", "세 잔"), ("아메리카노", "1")])
print(text)
print(total)
```

```text
라테 x2 = 10,000원
모카: 없는 메뉴
아메리카노: 수량 오류('세 잔')
아메리카노 x1 = 4,500원
합계 14,500원
14500
```

- 가격표는 함수 안의 지역 변수로 옮겼습니다(바꿀 필요가 있으면 `price_table=None` 인수로 받습니다).
- `try`는 실패할 수 있는 `int()` 한 줄만 감싸고 `ValueError`만 잡습니다.
- 없는 메뉴는 `dict.get`과 `is None`으로 처리했습니다.
- 줄은 리스트에 모았다가 마지막에 `"\n".join`으로 합칩니다.
:::

## 확인 퀴즈

1. EAFP와 LBYL은 각각 무엇의 약자이고, 어떤 태도인가요?
2. `def f(items=[])`가 위험한 이유를 "언제 만들어지는가"로 설명해 보세요.
3. `if x == None:` 대신 `if x is None:`을 쓰는 이유는 무엇인가요?
4. `zip(a, b)`에서 길이가 다를 때 일어나는 일과, 이를 막는 방법(3.10+)은 무엇인가요?
5. `sum([x * 2 for x in xs])`를 고친다면 어떻게 고치고, 고치면 안 되는 경우는 언제인가요?

::: details 정답 보기
1. EAFP는 Easier to Ask for Forgiveness than Permission(일단 하고 실패하면 처리), LBYL은 Look Before You Leap(먼저 확인하고 한다)입니다.
2. 기본값은 함수를 **정의할 때 한 번** 만들어지고, 이후 모든 호출이 같은 리스트를 공유하기 때문입니다.
3. `==`는 객체의 `__eq__`에 따라 결과가 달라질 수 있지만, `is`는 같은 객체인지만 보므로 하나뿐인 `None`을 정확히 판별합니다.
4. 짧은 쪽에 맞춰 조용히 잘립니다. `zip(a, b, strict=True)`로 길이가 다르면 `ValueError`를 내게 합니다.
5. `sum(x * 2 for x in xs)`로 대괄호를 뺍니다. 그 결과(리스트)를 다른 곳에서 여러 번 써야 하면 리스트로 둡니다.
:::

## 정리

- 파이썬다운 코드는 짧은 코드가 아니라 **의도가 그대로 드러나는 코드**입니다.
- 전용 도구(`dict.get`, `enumerate`, `zip`, `Counter`, `with`)가 있으면 먼저 씁니다.
- EAFP는 확인 조건과 실제 동작이 어긋날 때 강하고, `try`는 좁게 `except`는 구체적으로 씁니다.
- 가변 기본값, 맨 `except`, `== None`, 내장 이름 덮어쓰기는 **숨은 버그**를 만드는 대표 안티패턴입니다.
- 한 번만 쓰는 중간 결과는 제너레이터로, 여러 번 쓰는 결과는 리스트로 둡니다.
- 린터(ruff)를 켜 두면 이 레슨의 안티패턴 대부분을 자동으로 찾아 줍니다.

## 다음 단계

[성능: 측정 · 프로파일링 · 개선](./02-performance)에서 "더 빠르다"는 말을 실제로 측정해 확인하고, 느린 곳을 찾아 고치는 방법을 배웁니다.
