---
title: 문법 치트시트
---

# 문법 치트시트

자주 쓰는 문법을 주제별로 짧은 코드로 모았습니다. 각 코드의 주석 `# →` 뒤가 실제 실행 결과입니다(Python 3.13.3에서 확인). 자세한 설명은 각 절의 링크를 따라가세요.

## 기본 값과 변수

```python
name = "김하나"          # 문자열 str
age = 25                 # 정수 int
height = 162.5           # 실수 float
is_member = True         # 불리언 bool (True / False)
nickname = None          # 값 없음 None

print(type(age), type(height))   # → <class 'int'> <class 'float'>
a, b = 1, 2                      # 여러 변수에 한 번에
a, b = b, a                      # 값 맞바꾸기
print(a, b)                      # → 2 1
MAX_SEATS = 24                   # 상수는 대문자로 (관례)
```

자세히: [변수와 이름 짓기](../part1-basics/01-variables), [자료형](../part1-basics/02-types)

## 연산자

```python
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)   # → 3.5 3 1 1024
print(divmod(7, 2))                     # → (3, 1)
print(0.1 + 0.2 == 0.3, round(0.1 + 0.2, 2) == 0.3)   # → False True
print(3 > 2 and 2 > 1, not True)       # → True False
print(1 < 5 < 10)                      # → True  (연쇄 비교)
x = 10
x += 5                                 # x = x + 5
print(x)                               # → 15
print(None or "기본값", 0 or 100)       # → 기본값 100
```

자세히: [연산자](../part1-basics/03-operators)

## 문자열

```python
s = "Hanbit Cafe"
print(s[0], s[-1], s[0:6], s[::-1])   # → H e Hanbit efaC tibnaH
print(len(s), s.upper(), s.lower())    # → 11 HANBIT CAFE hanbit cafe
print(s.replace("Cafe", "Market"))     # → Hanbit Market
print("a,b,c".split(","))              # → ['a', 'b', 'c']
print("-".join(["2026", "11", "30"]))  # → 2026-11-30
print("  공백  ".strip() + "|")         # → 공백|
print(s.startswith("Han"), "Cafe" in s)   # → True True
print("라테".center(8, "*"))            # → ***라테***
print("줄1\n줄2\t탭")                    # 이스케이프: \n 줄바꿈, \t 탭
print(r"C:\new\table")                 # → C:\new\table  (raw 문자열)
```

## f-string 서식

```python
price, rate, name = 1234567.891, 0.256, "라테"
print(f"{price:,.0f}원")       # → 1,234,568원
print(f"{price:.2f}")          # → 1234567.89
print(f"{rate:.1%}")           # → 25.6%
print(f"{42:05d}")             # → 00042
print(f"[{name:<6}]")          # → [라테    ]
print(f"[{name:>6}]")          # → [    라테]
print(f"[{name:^6}]")          # → [  라테  ]
print(f"{name!r}")             # → '라테'
print(f"{price=:,.0f}")        # → price=1,234,568   (3.8+)
print(f"{255:x} {255:b}")      # → ff 11111111
```

중괄호 글자 자체를 출력하려면 중괄호를 두 번 겹쳐 씁니다.

```python
name = "라테"
print(f"{{name}} 자리에 {name}")   # → {name} 자리에 라테
```

자세히: [문자열 메서드와 f-string](../part1-basics/05-string-methods)

## 입력과 형 변환

```python
# text = input("수량: ")   # input()은 언제나 문자열을 돌려줍니다
text = "3"
qty = int(text)
print(qty * 4500, int("42"), float("3.5"), str(100))   # → 13500 42 3.5 100
print(int("ff", 16), bool(""), bool("0"))              # → 255 False True
```

자세히: [입력과 출력](../part1-basics/06-input-output)

## 조건문

```python
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"
print(grade)                                   # → B

label = "성인" if 25 >= 20 else "청소년"          # 조건 표현식
print(label)                                   # → 성인

items = []
if not items:                                  # 빈 리스트·0·""·None은 거짓
    print("비었습니다")                         # → 비었습니다
```

자세히: [조건문](../part2-flow/01-if)

## match 문 (3.10+)

```python
def http_status(code):
    match code:
        case 200 | 201:
            return "성공"
        case 404:
            return "없음"
        case int(n) if 500 <= n < 600:
            return "서버 오류"
        case _:
            return "기타"

print(http_status(201), http_status(503), http_status(302))   # → 성공 서버 오류 기타
```

자세히: [match 문](../part2-flow/02-match)

## 반복문

```python
for i in range(3):                      # 0, 1, 2
    print(i, end=" ")                   # → 0 1 2
print()
print(list(range(2, 11, 3)))            # → [2, 5, 8]

menu = ["아메리카노", "라테"]
prices = [4500, 5000]
for i, m in enumerate(menu, start=1):
    print(i, m)                         # → 1 아메리카노 / 2 라테
for m, p in zip(menu, prices):
    print(m, p)                         # → 아메리카노 4500 / 라테 5000

n = 0
while True:
    n += 1
    if n == 2:
        continue                        # 이번 바퀴 건너뛰기
    if n > 3:
        break                           # 반복 끝내기
    print(n, end=" ")                   # → 1 3
print()

for x in [1, 3, 5]:
    if x % 2 == 0:
        break
else:
    print("짝수 없음")                   # → 짝수 없음 (break 없이 끝나면 else 실행)
```

자세히: [while](../part2-flow/03-while), [for · range · enumerate · zip](../part2-flow/04-for-range)

## 함수

```python
def order(menu, size="M", *extras, hot=True, **options):
    """주문 문자열을 만든다."""
    return f"{menu}/{size}/{extras}/{hot}/{options}"

print(order("라테"))                            # → 라테/M/()/True/{}
print(order("모카", "L", "샷추가", hot=False, cup="텀블러"))
# → 모카/L/('샷추가',)/False/{'cup': '텀블러'}

def stats(nums):
    return min(nums), max(nums)                 # 여러 값 반환 = 튜플
low, high = stats([3, 9, 1])
print(low, high)                                # → 1 9

square = lambda x: x * x                        # 이름 없는 한 줄 함수
print(square(4))                                # → 16

def add(a: int, b: int = 0) -> int:             # 타입 힌트
    return a + b
print(add(2, 3))                                # → 5
```

자세히: [함수 만들기](../part2-flow/05-functions), [인수 심화](../part2-flow/06-arguments), [스코프](../part2-flow/07-scope)

## 리스트

```python
xs = [3, 1, 2]
xs.append(4)               # 끝에 추가
xs.insert(0, 9)            # 0번 자리에 추가
xs.extend([5, 6])          # 여러 개 추가
print(xs)                  # → [9, 3, 1, 2, 4, 5, 6]
xs.remove(9)               # 값으로 삭제 (첫 번째 것)
last = xs.pop()            # 끝에서 꺼내기
print(last, xs)            # → 6 [3, 1, 2, 4, 5]
print(xs[1:3], xs[-2:])    # → [1, 2] [4, 5]
xs.sort()                  # 원본 정렬 (None 반환)
print(xs, sorted(xs, reverse=True))   # → [1, 2, 3, 4, 5] [5, 4, 3, 2, 1]
print(xs.index(3), xs.count(3), 3 in xs, len(xs))   # → 2 1 True 5
copy1 = xs.copy()          # 얕은 복사 (xs[:]와 같음)
```

자세히: [리스트](../part3-collections/01-list)

## 튜플과 언패킹

```python
point = (3, 4)
x, y = point
first, *rest = [1, 2, 3, 4]
print(x, y, first, rest)        # → 3 4 1 [2, 3, 4]
single = (1,)                   # 원소 하나짜리 튜플은 쉼표 필수
print(type(single), type((1)))  # → <class 'tuple'> <class 'int'>
```

자세히: [튜플과 언패킹](../part3-collections/02-tuple-unpacking)

## 딕셔너리

```python
prices = {"아메리카노": 4500, "라테": 5000}
prices["모카"] = 5500                    # 추가·수정
print(prices.get("녹차"), prices.get("녹차", 0))   # → None 0
del prices["모카"]                       # 삭제
for name, price in prices.items():
    print(name, price)                   # → 아메리카노 4500 / 라테 5000
print(list(prices.keys()), list(prices.values()))   # → ['아메리카노', '라테'] [4500, 5000]
print("라테" in prices)                   # → True  (키 검사)
merged = prices | {"녹차": 4000}           # 합치기 (3.9+)
print(merged)                            # → {'아메리카노': 4500, '라테': 5000, '녹차': 4000}
print(prices.setdefault("유자차", 5500), prices.pop("유자차"))   # → 5500 5500
```

자세히: [딕셔너리](../part3-collections/03-dict)

## 집합

```python
a = {"라테", "모카", "녹차"}
b = {"모카", "유자차"}
print(sorted(a & b), sorted(a | b), sorted(a - b))   # → ['모카'] ['녹차', '라테', '모카', '유자차'] ['녹차', '라테']
print(sorted(set([3, 1, 3, 2, 1])))                   # → [1, 2, 3]  (중복 제거)
a.add("아메리카노")
a.discard("없는메뉴")                                  # 없어도 오류 없음
empty = set()                                         # {}는 빈 딕셔너리!
```

집합은 순서가 없어서 출력 순서가 실행마다 다를 수 있습니다. 위에서는 `sorted()`로 순서를 고정했습니다. 자세히: [집합](../part3-collections/04-set)

## 컴프리헨션

```python
nums = [1, 2, 3, 4, 5]
print([n * n for n in nums])                       # → [1, 4, 9, 16, 25]
print([n for n in nums if n % 2 == 0])             # → [2, 4]
print(["짝" if n % 2 == 0 else "홀" for n in nums])  # → ['홀', '짝', '홀', '짝', '홀']
print({n: n * n for n in nums if n > 3})           # → {4: 16, 5: 25}
print({len(w) for w in ["라테", "모카", "아메리카노"]})  # → {2, 5}
print(sum(n * n for n in nums))                    # → 55  (제너레이터 표현식)
```

자세히: [컴프리헨션](../part3-collections/05-comprehension)

## 정렬

```python
menu = [("라테", 5000), ("아메리카노", 4500), ("모카", 5500)]
print(sorted(menu, key=lambda m: m[1]))
# → [('아메리카노', 4500), ('라테', 5000), ('모카', 5500)]
print(sorted(menu, key=lambda m: m[1], reverse=True)[0])   # → ('모카', 5500)
print(max(menu, key=lambda m: m[1]))                       # → ('모카', 5500)
from operator import itemgetter
print(sorted(menu, key=itemgetter(0)))
# → [('라테', 5000), ('모카', 5500), ('아메리카노', 4500)]
```

자세히: [정렬](../part3-collections/06-sorting)

## collections

```python
from collections import Counter, defaultdict, deque, namedtuple

print(Counter("라테라테모카").most_common(1))   # → [('라', 2)]
groups = defaultdict(list)
groups["김하나"].append("라테")
print(dict(groups))                           # → {'김하나': ['라테']}
q = deque([1, 2, 3])
q.appendleft(0)
q.pop()
print(q)                                      # → deque([0, 1, 2])
Point = namedtuple("Point", "x y")
p = Point(3, 4)
print(p.x, p)                                 # → 3 Point(x=3, y=4)
```

자세히: [collections](../part3-collections/07-collections)

## 예외 처리

```python
def to_int(text):
    try:
        value = int(text)
    except ValueError as e:
        print("변환 실패:", e)
        return None
    else:
        return value             # 예외가 없을 때만
    finally:
        print("항상 실행")        # 예외가 있든 없든

print(to_int("12"))
# → 항상 실행
# → 12

class OutOfStockError(Exception):
    """재고 부족"""

try:
    raise OutOfStockError("라테 재고가 없습니다")
except (OutOfStockError, KeyError) as e:
    print(type(e).__name__, e)   # → OutOfStockError 라테 재고가 없습니다
```

자세히: [예외 처리](../part4-files-errors/01-exceptions), [raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom), [오류 메시지 사전](../part11-master/03-error-dictionary)

## 파일과 경로

```python
from pathlib import Path

path = Path("memo.txt")
path.write_text("한빛 카페\n라테 5000\n", encoding="utf-8")

with open(path, encoding="utf-8") as f:     # 읽기
    for line in f:                          # 한 줄씩
        print(line.rstrip())                # → 한빛 카페 / 라테 5000

with open(path, "a", encoding="utf-8") as f:   # 이어 쓰기 ("w"는 덮어쓰기)
    f.write("모카 5500\n")

print(path.read_text(encoding="utf-8").splitlines())   # → ['한빛 카페', '라테 5000', '모카 5500']
print(path.exists(), path.suffix, path.stem)           # → True .txt memo
print(Path("data") / "2026" / "sales.csv")             # → data\2026\sales.csv  (Windows)
path.unlink()                                          # 파일 삭제
```

::: danger 덮어쓰기와 삭제
`open(..., "w")`와 `write_text()`는 기존 파일 내용을 지우고 새로 씁니다. `unlink()`는 파일을 지웁니다(휴지통으로 가지 않음). 경로를 꼭 확인하고 실행하세요.
:::

자세히: [파일 읽기 · 쓰기](../part4-files-errors/03-file-io), [pathlib](../part4-files-errors/04-pathlib)

## CSV와 JSON

```python
import csv, json
from pathlib import Path

rows = [{"메뉴": "라테", "가격": 5000}, {"메뉴": "모카", "가격": 5500}]
with open("menu.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["메뉴", "가격"])
    writer.writeheader()
    writer.writerows(rows)
with open("menu.csv", encoding="utf-8", newline="") as f:
    print(list(csv.DictReader(f))[0])        # → {'메뉴': '라테', '가격': '5000'}  (값은 문자열)

text = json.dumps(rows, ensure_ascii=False)
print(text)                                  # → [{"메뉴": "라테", "가격": 5000}, {"메뉴": "모카", "가격": 5500}]
print(json.loads(text)[1]["가격"])            # → 5500
with open("menu.json", "w", encoding="utf-8") as f:
    json.dump(rows, f, ensure_ascii=False, indent=2)
Path("menu.csv").unlink()
Path("menu.json").unlink()
```

자세히: [CSV](../part4-files-errors/05-csv), [JSON](../part4-files-errors/06-json)

## 모듈과 실행 진입점

```python
import math
from datetime import date
import random as rd

print(math.sqrt(16), math.pi > 3)       # → 4.0 True
print(date(2026, 11, 30).isoformat())   # → 2026-11-30

def main():
    print("프로그램 시작")

if __name__ == "__main__":              # 직접 실행할 때만 main() 실행
    main()                              # → 프로그램 시작
```

자세히: [import와 모듈 만들기](../part5-modules/01-import), [실행 진입점과 패키지 구조](../part5-modules/02-main-package)

## 가상 환경과 패키지 설치

::: code-group

```powershell [Windows]
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install requests
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
deactivate
```

```bash [macOS/Linux]
python3 -m venv .venv
source .venv/bin/activate
python -m pip install requests
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
deactivate
```

:::

uv를 쓰면: `uv init`(프로젝트 만들기) → `uv add requests`(의존성 추가) → `uv run main.py`(실행). 자세히: [pip와 가상 환경](../part5-modules/06-pip-venv), [uv](../part5-modules/07-uv)

## 클래스

```python
class Menu:
    tax_rate = 0.1                         # 클래스 변수 (모든 인스턴스가 공유)

    def __init__(self, name, price):       # 생성자
        self.name = name                   # 인스턴스 변수
        self._price = price                # _ 로 시작: 내부용이라는 관례

    @property
    def price(self):                       # 속성처럼 읽기
        return self._price

    @price.setter
    def price(self, value):                # 대입할 때 검증
        if value <= 0:
            raise ValueError("가격은 양수")
        self._price = value

    def with_tax(self):                    # 인스턴스 메서드
        return round(self._price * (1 + self.tax_rate))

    @classmethod
    def free_sample(cls, name):            # 대체 생성자
        return cls(name, 1)

    def __repr__(self):
        return f"Menu({self.name!r}, {self._price})"

class SeasonMenu(Menu):                    # 상속
    def __init__(self, name, price, season):
        super().__init__(name, price)
        self.season = season

m = Menu("라테", 5000)
m.price = 5200
print(m, m.with_tax(), Menu.free_sample("시음"))   # → Menu('라테', 5200) 5720 Menu('시음', 1)
s = SeasonMenu("딸기라테", 6000, "봄")
print(isinstance(s, Menu), s.season)               # → True 봄
```

자세히: [클래스와 인스턴스](../part6-oop/01-class-basics), [메서드](../part6-oop/02-methods), [상속](../part6-oop/03-inheritance), [property](../part6-oop/05-property)

## dataclass

```python
from dataclasses import dataclass, field

@dataclass(order=True)
class Item:
    price: int
    name: str = ""
    tags: list[str] = field(default_factory=list)   # 리스트 기본값은 이렇게

a = Item(5000, "라테")
b = Item(4500, "아메리카노", ["인기"])
print(a)              # → Item(price=5000, name='라테', tags=[])
print(a == Item(5000, "라테"), min(a, b).name)   # → True 아메리카노
```

자세히: [dataclass](../part6-oop/06-dataclass)

## 제너레이터와 이터레이터

```python
def countdown(n):
    while n > 0:
        yield n          # 값을 하나 내보내고 멈춤
        n -= 1

print(list(countdown(3)))          # → [3, 2, 1]
it = iter([10, 20])
print(next(it), next(it), next(it, "끝"))   # → 10 20 끝
gen = (x * 2 for x in range(3))    # 제너레이터 표현식
print(sum(gen))                    # → 6
```

자세히: [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)

## 데코레이터

```python
import functools

def log_call(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"{func.__name__} 호출: {args}")
        return func(*args, **kwargs)
    return wrapper

@log_call
def add(a, b):
    return a + b

print(add(2, 3))
# → add 호출: (2, 3)
# → 5
```

자세히: [데코레이터](../part7-intermediate/02-decorator)

## 컨텍스트 매니저

```python
from contextlib import contextmanager

@contextmanager
def section(title):
    print(f"[{title} 시작]")
    try:
        yield
    finally:
        print(f"[{title} 끝]")

with section("마감"):
    print("정산 중")
# → [마감 시작]
# → 정산 중
# → [마감 끝]
```

자세히: [컨텍스트 매니저와 with](../part7-intermediate/03-context-manager)

## 타입 힌트

```python
from typing import Protocol

def find(prices: dict[str, int], name: str) -> int | None:   # X | None 은 3.10+
    return prices.get(name)

type Matrix = list[list[float]]          # type 문은 3.12+

def first[T](items: list[T]) -> T:       # 제네릭 문법은 3.12+
    return items[0]

class HasPrice(Protocol):
    price: int

print(find({"라테": 5000}, "모카"), first([3, 1]))   # → None 3
```

타입 힌트는 실행에 영향을 주지 않습니다. 검사는 `mypy`로 합니다. 자세히: [타입 힌트와 mypy](../part7-intermediate/04-type-hints)

## enum

```python
from enum import Enum, auto

class Size(Enum):
    SMALL = auto()
    MEDIUM = auto()
    LARGE = auto()

print(Size.MEDIUM, Size.MEDIUM.name, Size.MEDIUM.value)   # → Size.MEDIUM MEDIUM 2
print(Size["LARGE"], [s.name for s in Size])              # → Size.LARGE ['SMALL', 'MEDIUM', 'LARGE']
```

자세히: [enum](../part7-intermediate/05-enum)

## 함수형 도구

```python
from functools import reduce, lru_cache
from itertools import chain, groupby, islice

print(list(map(str.upper, ["a", "b"])))                # → ['A', 'B']
print(list(filter(lambda x: x > 2, [1, 3, 5])))        # → [3, 5]
print(reduce(lambda a, b: a * b, [1, 2, 3, 4]))        # → 24
print(list(chain([1, 2], [3])))                        # → [1, 2, 3]
print(list(islice(range(100), 3)))                     # → [0, 1, 2]
data = ["라테", "라임", "모카", "망고"]
print({k: list(g) for k, g in groupby(sorted(data), key=lambda s: s[0])})
# → {'라': ['라임', '라테'], '망': ['망고'], '모': ['모카']}
```

`groupby`는 **이웃한** 같은 키만 묶으므로 먼저 정렬합니다. 자세히: [함수형 도구](../part7-intermediate/06-functional)

## 정규식

```python
import re

text = "주문 12번 라테 2잔, 주문 7번 모카 1잔"
print(re.findall(r"\d+", text))                    # → ['12', '2', '7', '1']
for m in re.finditer(r"주문 (?P<no>\d+)번 (?P<menu>\w+)", text):
    print(m["no"], m["menu"])                      # → 12 라테 / 7 모카
print(re.sub(r"\d+잔", "N잔", text))                 # → 주문 12번 라테 N잔, 주문 7번 모카 N잔
print(bool(re.fullmatch(r"010-\d{4}-\d{4}", "010-1234-5678")))   # → True
```

자세히: [정규식 기초](../part5-modules/04-re-basics), [정규식 심화](../part8-advanced/06-regex-advanced)

## 날짜와 시간

```python
from datetime import datetime, date, timedelta

d = date(2026, 11, 30)
print(d + timedelta(days=1), d.weekday())          # → 2026-12-01 0  (월요일=0)
dt = datetime.strptime("2026-11-30 14:05", "%Y-%m-%d %H:%M")
print(dt.strftime("%Y년 %m월 %d일 %H시"))           # → 2026년 11월 30일 14시
# datetime.now() 는 실행할 때마다 다른 값을 돌려줍니다
```

자세히: [표준 라이브러리 투어](../part5-modules/03-stdlib-tour)

## 동시성

```python
import asyncio
from concurrent.futures import ThreadPoolExecutor

def work(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:       # I/O 대기 작업에
    print(list(ex.map(work, [1, 2, 3])))            # → [1, 4, 9]

async def fetch(n):
    await asyncio.sleep(0.1)
    return n

async def main():
    return await asyncio.gather(fetch(1), fetch(2))

print(asyncio.run(main()))                          # → [1, 2]
```

자세히: [threading과 concurrent.futures](../part8-advanced/02-threading), [asyncio 기초](../part8-advanced/04-asyncio-basics)

## 테스트

```python
# test_calc.py — 실행: python -m pytest -q
import pytest

def add(a, b):
    return a + b

def test_add():
    assert add(2, 3) == 5

@pytest.mark.parametrize("a, b, expected", [(1, 1, 2), (0, 0, 0)])
def test_add_many(a, b, expected):
    assert add(a, b) == expected

def test_error():
    with pytest.raises(ZeroDivisionError):
        1 / 0
```

자세히: [pytest](../part9-tools/01-pytest), [pytest 심화](../part9-tools/02-pytest-advanced)

## 자주 쓰는 터미널 명령

| 하고 싶은 일 | Windows (PowerShell) | macOS/Linux |
|---|---|---|
| 버전 확인 | `py --version` / `python --version` | `python3 --version` |
| 파일 실행 | `python hello.py` | `python3 hello.py` |
| REPL 열기 | `python` (나가기: `exit`) | `python3` |
| 모듈 실행 | `python -m 모듈이름` | `python3 -m 모듈이름` |
| 가상 환경 만들기 | `py -m venv .venv` | `python3 -m venv .venv` |
| 활성화 | `.\.venv\Scripts\Activate.ps1` | `source .venv/bin/activate` |
| 패키지 설치 | `python -m pip install 이름` | `python -m pip install 이름` |
| 설치 목록 | `python -m pip list` | `python -m pip list` |
| 테스트 | `python -m pytest` | `python -m pytest` |
| 스타일 검사 | `ruff check .` / `ruff format .` | `ruff check .` / `ruff format .` |
| 타입 검사 | `mypy .` | `mypy .` |
| 프로파일 | `python -m cProfile -s cumulative x.py` | 같음 |
| 시간 재기 | `python -m timeit "코드"` | 같음 |
| UTF-8 모드로 실행 | `python -X utf8 x.py` | 같음 |
