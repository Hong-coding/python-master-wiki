---
title: 이터레이터와 제너레이터
---

# 이터레이터와 제너레이터

<LessonMeta level="중급" :minutes="55" prev="추상 클래스와 Protocol, 덕 타이핑으로 객체 사이의 약속을 정하는 법을 배웠습니다." />

## 이번에 배울 것

- `for` 문이 속에서 실제로 하는 일: **이터러블(iterable)** 과 **이터레이터(iterator)** 의 차이
- `iter()`, `next()`, `StopIteration`으로 반복을 손으로 돌려 보기
- `__iter__`와 `__next__`로 이터레이터 클래스를 직접 만들기
- `yield`를 쓰는 **제너레이터 함수**로 같은 일을 훨씬 짧게 하기
- `yield from`으로 다른 이터러블에 반복을 넘기기
- 괄호로 쓰는 **제너레이터 표현식**과 리스트 컴프리헨션의 차이
- **지연 평가**(lazy evaluation)로 메모리에 다 올리지 않고 큰 파일을 한 줄씩 처리하기

## 먼저 알아 둘 것

- `for` 반복과 `range` · `enumerate` · `zip`([for 반복](../part2-flow/04-for-range))
- 리스트 컴프리헨션([컴프리헨션](../part3-collections/05-comprehension))
- 파일 열기와 `with`([파일 읽기 · 쓰기](../part4-files-errors/03-file-io))
- 특수 메서드 `__iter__`, `__len__`([특수 메서드](../part6-oop/04-dunder))

## 비유로 이해하기

**책**과 **책갈피**를 떠올려 봅니다.

- 책(이터러블)은 내용을 모두 갖고 있습니다. 같은 책을 여러 사람이 동시에 읽을 수 있습니다.
- 책갈피(이터레이터)는 "지금 어디까지 읽었는지"만 기억합니다. 한 장 넘기면(`next`) 다음 쪽을 보여 주고, 마지막 쪽을 넘기면 "끝났다"(`StopIteration`)고 알려 줍니다. 한 번 끝까지 간 책갈피는 되돌아가지 않습니다. 다시 읽으려면 새 책갈피를 꽂습니다(`iter`를 다시 부름).

**제너레이터**는 책이 아니라 **이야기꾼**에 가깝습니다. 이야기를 미리 다 써 두지 않고, "다음!" 하고 부탁할 때마다 한 문장씩 지어서 들려준 뒤 그 자리에서 잠시 멈춰 기다립니다. 이야기가 1만 문장이어도 이야기꾼이 기억하는 것은 "지금 어디까지 말했나"뿐이라 메모리를 거의 쓰지 않습니다.

## 개념 설명

### 이터러블과 이터레이터

| 용어 | 뜻 | 갖춘 메서드 | 예 |
|---|---|---|---|
| 이터러블(iterable) | `for`로 돌 수 있는 것. "하나씩 꺼낼 수 있는 묶음" | `__iter__` | 리스트, 튜플, 문자열, 딕셔너리, 집합, 파일, `range` |
| 이터레이터(iterator) | 꺼내는 위치를 기억하며 하나씩 내주는 것 | `__iter__`, `__next__` | `iter([1,2])`의 결과, 파일 객체, 제너레이터, `map`/`zip`의 결과 |

`iter(이터러블)`을 부르면 이터레이터를 얻고, `next(이터레이터)`를 부를 때마다 값을 하나씩 받습니다. 더 줄 값이 없으면 `StopIteration` 예외가 납니다.

```python
>>> menu = ["아메리카노", "라테", "녹차"]
>>> it = iter(menu)
>>> it
<list_iterator object at 0x000001C29C62C880>
>>> next(it)
'아메리카노'
>>> next(it)
'라테'
>>> next(it)
'녹차'
>>> next(it)
Traceback (most recent call last):
  File "<python-input-6>", line 1, in <module>
    next(it)
    ~~~~^^^^
StopIteration
```

출력의 `0x...` 주소는 실행할 때마다 달라집니다.

### `for` 문이 속에서 하는 일

`for x in menu:`는 사실 다음 코드를 줄여 쓴 것입니다.

```python
# for_inside.py
menu = ["아메리카노", "라테", "녹차"]

# for item in menu: print(item) 과 같은 동작
it = iter(menu)                  # 1. 이터레이터를 얻는다
while True:
    try:
        item = next(it)          # 2. 하나 꺼낸다
    except StopIteration:        # 3. 다 꺼냈으면 멈춘다
        break
    print(item)                  # 4. 본문 실행
```

```text
아메리카노
라테
녹차
```

```mermaid
flowchart LR
  a["for x in 이터러블"] --> b["iter(이터러블)<br/>→ 이터레이터"]
  b --> c["next(이터레이터)"]
  c -->|"값"| d["x에 넣고 본문 실행"]
  d --> c
  c -->|"StopIteration"| e["반복 종료"]
```

`for`는 처음에 `iter()`를 한 번 부르고, 그 뒤로 `StopIteration`이 날 때까지 `next()`를 반복해 부릅니다. `StopIteration`은 오류가 아니라 "끝"을 알리는 신호라서 `for`가 조용히 처리합니다.

이 원리 덕분에 `for`뿐 아니라 `list()`, `sum()`, `max()`, `sorted()`, `in`, 언패킹(`a, b = ...`), `"".join()` 모두가 어떤 이터러블이든 받습니다.

### 이터레이터는 한 번만 쓸 수 있다

리스트는 여러 번 돌 수 있지만, 이터레이터는 한 번 끝까지 가면 비어 버립니다.

```python
# exhausted.py
prices = [4500, 5000, 4800]
it = iter(prices)

print(sum(it))        # 끝까지 소비
print(sum(it))        # 이미 끝났으므로 0
print(list(it))

print(sum(prices), sum(prices))   # 리스트는 매번 새 이터레이터를 만듦

it2 = iter(prices)
print(next(it2))                  # 하나 꺼낸 뒤
print(list(it2))                  # 나머지만 남음
print(iter(it2) is it2)           # 이터레이터의 iter()는 자기 자신
```

```text
14300
0
[]
14300 14300
4500
[5000, 4800]
True
```

리스트에 `iter()`를 부르면 매번 **새** 이터레이터가 나오지만, 이터레이터에 `iter()`를 부르면 **자기 자신**이 나옵니다. 그래서 이터레이터는 처음부터 다시 돌릴 수 없습니다. `map`, `filter`, `zip`, 파일 객체, 제너레이터가 모두 이렇게 "한 번 쓰고 끝"입니다. 이 함정은 [자주 하는 실수](#자주-하는-실수)에서 다시 봅니다.

### `next()`의 기본값

`next(it, 기본값)`처럼 두 번째 인수를 주면, 끝났을 때 `StopIteration` 대신 기본값을 돌려줍니다. "조건에 맞는 첫 번째 것 찾기"에 자주 씁니다.

```python
# next_default.py
orders = [("김하나", 4500), ("이두리", 12000), ("박세나", 30000)]

big = next((o for o in orders if o[1] >= 10000), None)
huge = next((o for o in orders if o[1] >= 100000), None)
print(big)
print(huge)
```

```text
('이두리', 12000)
None
```

괄호 안의 `(o for o in orders if ...)`는 아래에서 배울 제너레이터 표현식입니다. 조건에 맞는 첫 원소를 찾자마자 멈추므로 나머지는 검사하지 않습니다.

### 이터레이터 클래스 직접 만들기

이터레이터가 되려면 두 메서드가 필요합니다.

- `__iter__`: 자기 자신(`self`)을 돌려줌
- `__next__`: 다음 값을 돌려주고, 끝이면 `raise StopIteration`

한빛 카페의 대기 번호표를 만들어 봅니다.

```python
# countdown_class.py
class TicketNumbers:
    """start부터 end까지 번호표를 하나씩 내주는 이터레이터"""

    def __init__(self, start, end):
        self.current = start
        self.end = end

    def __iter__(self):
        return self

    def __next__(self):
        if self.current > self.end:
            raise StopIteration
        number = self.current
        self.current += 1
        return f"A-{number:03d}"


tickets = TicketNumbers(1, 3)
for t in tickets:
    print(t)

print(list(TicketNumbers(7, 9)))
print(list(tickets))            # 이미 다 쓴 이터레이터
```

```text
A-001
A-002
A-003
['A-007', 'A-008', 'A-009']
[]
```

상태(`self.current`)를 직접 관리하고, 끝 조건을 확인하고, `StopIteration`을 일으키는 코드가 필요합니다. 이것을 훨씬 짧게 쓰는 방법이 제너레이터입니다.

### 제너레이터 함수: `yield`

함수 안에 `return` 대신 **`yield`** 가 하나라도 있으면, 그 함수는 **제너레이터 함수**가 됩니다. 제너레이터 함수를 부르면 본문이 바로 실행되지 않고 **제너레이터 객체**(이터레이터의 한 종류)가 돌아옵니다.

```python
# gen_basic.py
def ticket_numbers(start, end):
    for number in range(start, end + 1):
        yield f"A-{number:03d}"


g = ticket_numbers(1, 3)
print(g)
print(next(g))
print(list(g))          # 남은 것
print(list(ticket_numbers(7, 9)))
```

```text
<generator object ticket_numbers at 0x000001C72789C2E0>
A-001
['A-002', 'A-003']
['A-007', 'A-008', 'A-009']
```

앞의 `TicketNumbers` 클래스 열몇 줄이 함수 세 줄이 되었습니다. `__iter__`, `__next__`, `StopIteration`, 상태 저장을 Python이 알아서 해 줍니다. 출력의 `0x...` 주소는 실행마다 달라집니다.

### `yield`는 "값을 내주고 그 자리에서 멈춘다"

`return`은 값을 돌려주고 함수를 **끝냅니다.** `yield`는 값을 내주고 함수를 **잠시 멈춥니다.** 다음 `next()`가 오면 멈췄던 바로 그 자리부터 이어서 실행합니다. 지역 변수도 그대로 남아 있습니다.

```python
# gen_pause.py
def brew_steps():
    print("  [원두 가는 중]")
    yield "1. 분쇄"
    print("  [물 붓는 중]")
    yield "2. 추출"
    print("  [잔에 담는 중]")
    yield "3. 완성"
    print("  [함수 끝]")


g = brew_steps()
print("제너레이터를 만들었지만 아직 아무것도 실행되지 않음")
print(next(g))
print(next(g))
print(next(g))
try:
    next(g)
except StopIteration:
    print("StopIteration: 더 이상 없음")
```

```text
제너레이터를 만들었지만 아직 아무것도 실행되지 않음
  [원두 가는 중]
1. 분쇄
  [물 붓는 중]
2. 추출
  [잔에 담는 중]
3. 완성
  [함수 끝]
StopIteration: 더 이상 없음
```

```mermaid
sequenceDiagram
  participant C as 호출하는 쪽
  participant G as 제너레이터 brew_steps
  C->>G: g = brew_steps()
  Note over G: 아직 실행 안 함
  C->>G: next(g)
  G-->>C: yield "1. 분쇄" 후 멈춤
  C->>G: next(g)
  G-->>C: yield "2. 추출" 후 멈춤
  C->>G: next(g)
  G-->>C: yield "3. 완성" 후 멈춤
  C->>G: next(g)
  G-->>C: 함수 끝 → StopIteration
```

`g = brew_steps()`만으로는 첫 `print`조차 실행되지 않았습니다. `next`를 부를 때마다 다음 `yield`까지만 실행되고, 함수가 끝까지 실행되면 `StopIteration`이 납니다. 이처럼 **필요할 때까지 계산을 미루는 것**을 지연 평가(lazy evaluation)라고 합니다.

### 제너레이터 안의 `return`

제너레이터 함수 안에서 `return`을 만나면 반복이 끝납니다(`StopIteration`). 조건에 따라 일찍 끝낼 때 씁니다.

```python
# gen_return.py
def read_until_blank(lines):
    for line in lines:
        if not line.strip():
            return                  # 빈 줄을 만나면 끝
        yield line.strip()


data = ["아메리카노", "라테", "", "이 줄은 나오지 않음"]
print(list(read_until_blank(data)))
```

```text
['아메리카노', '라테']
```

### 무한 제너레이터

제너레이터는 다음 값을 그때그때 만들기 때문에 **끝이 없는** 수열도 표현할 수 있습니다. 쓰는 쪽에서 필요한 만큼만 꺼내면 됩니다.

```python
# gen_infinite.py
def order_ids(prefix="ORD"):
    n = 1
    while True:                     # 끝없이
        yield f"{prefix}-{n:05d}"
        n += 1


ids = order_ids()
print(next(ids), next(ids), next(ids))

for i, oid in enumerate(order_ids("HB")):
    if i == 2:
        break
    print(oid)
```

```text
ORD-00001 ORD-00002 ORD-00003
HB-00001
HB-00002
```

`list(order_ids())`처럼 끝까지 모으려고 하면 영원히 끝나지 않으니 주의합니다. 앞에서 몇 개만 자르는 `itertools.islice`는 [함수형 도구](./06-functional)에서 배웁니다.

### `yield from`: 다른 이터러블에 맡기기

제너레이터 안에서 다른 이터러블의 값을 하나씩 그대로 내보내려면 `for x in 다른것: yield x`라고 써야 합니다. 이것을 줄인 것이 **`yield from`** 입니다.

```python
# yield_from.py
def coffee():
    yield "아메리카노"
    yield "라테"


def tea():
    yield from ["녹차", "얼그레이"]        # 리스트도 됨


def full_menu():
    yield from coffee()                   # 제너레이터에 맡김
    yield from tea()
    yield "스콘"


print(list(full_menu()))
```

```text
['아메리카노', '라테', '녹차', '얼그레이', '스콘']
```

`yield from`은 중첩된 구조를 평평하게 펼칠 때 특히 편합니다.

```python
# flatten.py
def flatten(items):
    """중첩 리스트를 평평하게 펼친다"""
    for x in items:
        if isinstance(x, list):
            yield from flatten(x)         # 재귀 호출 결과를 그대로 내보냄
        else:
            yield x


nested = ["커피", ["아메리카노", ["아이스", "핫"]], "차", ["녹차"]]
print(list(flatten(nested)))
```

```text
['커피', '아메리카노', '아이스', '핫', '차', '녹차']
```

### 제너레이터 표현식

리스트 컴프리헨션의 대괄호 `[]`를 소괄호 `()`로 바꾸면 **제너레이터 표현식**이 됩니다. 결과를 리스트로 한꺼번에 만들지 않고, 하나씩 꺼낼 때마다 계산합니다.

```python
# genexpr.py
import sys

prices = range(1, 1_000_001)

as_list = [p * 2 for p in prices]         # 백만 개를 한꺼번에 만듦
as_gen = (p * 2 for p in prices)          # 아직 아무것도 계산하지 않음

print(type(as_list).__name__, sys.getsizeof(as_list))
print(type(as_gen).__name__, sys.getsizeof(as_gen))
print(sum(as_gen))
print(sum(as_gen))                        # 이미 소비함
```

```text
list 8448728
generator 200
1000001000000
0
```

리스트는 백만 개의 값을 담느라 메가바이트 단위의 메모리를 쓰지만, 제너레이터 객체는 크기가 작고 일정합니다(바이트 수는 Python 버전과 운영체제에 따라 조금 다를 수 있습니다). 대신 한 번만 쓸 수 있습니다.

함수에 인수로 하나만 넘길 때는 괄호를 한 겹 생략할 수 있습니다.

```python
# genexpr_arg.py
orders = [("라테", 5000, 2), ("스콘", 3800, 1), ("녹차", 4800, 3)]

total = sum(price * qty for _, price, qty in orders)       # 괄호 한 겹
has_big = any(qty >= 3 for _, _, qty in orders)
names = ", ".join(name for name, _, _ in orders)
print(total, has_big, names)
```

```text
28200 True 라테, 스콘, 녹차
```

| | 리스트 컴프리헨션 `[...]` | 제너레이터 표현식 `(...)` |
|---|---|---|
| 계산 시점 | 즉시, 전부 | 꺼낼 때마다 하나씩 |
| 메모리 | 원소 수에 비례 | 거의 일정 |
| 여러 번 사용 | 가능 | 한 번만 |
| 인덱스 `[0]`, `len()` | 가능 | 불가능 |
| 알맞은 곳 | 결과를 여러 번 쓰거나 저장할 때 | `sum`·`max`·`any`·`join`에 바로 넘길 때, 데이터가 클 때 |

### 지연 평가로 큰 파일 처리하기

제너레이터가 가장 빛나는 곳은 **큰 파일**입니다. 파일 객체 자체가 한 줄씩 내주는 이터레이터라서, `for line in f:`는 파일 전체를 메모리에 올리지 않습니다. 반면 `f.read()`나 `f.readlines()`는 파일 전체를 한꺼번에 읽습니다.

먼저 연습용 판매 로그 파일을 만듭니다.

```python
# make_log.py
import random

random.seed(7)                     # 실습용: 매번 같은 데이터가 나오게 고정
menus = ["아메리카노", "라테", "녹차", "스콘", "케이크"]
with open("sales.log", "w", encoding="utf-8") as f:
    f.write("# 한빛 카페 판매 로그\n")
    for i in range(1, 200_001):
        menu = random.choice(menus)
        qty = random.randint(1, 3)
        if i % 50_000 == 0:
            f.write("잘못된 줄\n")  # 가끔 깨진 줄
        f.write(f"2026-11-30,{menu},{qty}\n")
print("sales.log 작성 완료")
```

```text
sales.log 작성 완료
```

이제 **단계별 제너레이터**를 이어 붙여 처리 파이프라인(pipeline, 앞 단계의 출력이 다음 단계의 입력이 되는 연결)을 만듭니다.

```python
# pipeline.py
from collections import Counter


def read_lines(path):
    """1단계: 파일을 한 줄씩"""
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n")


def skip_comments(lines):
    """2단계: 주석과 빈 줄 버리기"""
    for line in lines:
        if line and not line.startswith("#"):
            yield line


def parse(lines):
    """3단계: 쉼표로 나눠 (날짜, 메뉴, 수량)으로. 깨진 줄은 건너뜀"""
    for line in lines:
        parts = line.split(",")
        if len(parts) != 3:
            continue
        day, menu, qty = parts
        yield day, menu, int(qty)


rows = parse(skip_comments(read_lines("sales.log")))   # 아직 아무것도 읽지 않음
counter = Counter()
for _, menu, qty in rows:                               # 이제 한 줄씩 흘러감
    counter[menu] += qty

for menu, qty in counter.most_common():
    print(f"{menu}: {qty:,}잔")
```

```text
스콘: 80,665잔
아메리카노: 79,918잔
녹차: 79,841잔
케이크: 79,789잔
라테: 79,637잔
```

```mermaid
flowchart LR
  f[("sales.log<br/>20만 줄")] --> r["read_lines<br/>한 줄씩 읽기"]
  r --> s["skip_comments<br/>주석 버리기"]
  s --> p["parse<br/>쪼개고 변환"]
  p --> c["Counter<br/>집계"]
```

`rows = parse(skip_comments(read_lines(...)))` 줄에서는 파일을 한 줄도 읽지 않습니다. 맨 끝의 `for`가 `next`를 부를 때마다 한 줄이 세 단계를 거쳐 흘러 나옵니다. 어느 순간에도 메모리에는 **한 줄**만 있으므로, 파일이 20만 줄이든 2억 줄이든 메모리 사용량이 거의 같습니다. 각 단계가 작은 함수라 따로 테스트하기도 쉽습니다.

메모리 차이를 직접 재 볼 수 있습니다. 표준 라이브러리 `tracemalloc`은 Python이 할당한 메모리의 최고치를 알려 줍니다.

```python
# memory_compare.py
import tracemalloc


def total_with_list(path):
    with open(path, encoding="utf-8") as f:
        lines = f.readlines()                     # 전체를 리스트로
    return sum(int(l.rsplit(",", 1)[1]) for l in lines if l.count(",") == 2)


def total_with_gen(path):
    with open(path, encoding="utf-8") as f:
        return sum(int(l.rsplit(",", 1)[1]) for l in f if l.count(",") == 2)


for func in (total_with_list, total_with_gen):
    tracemalloc.start()
    result = func("sales.log")
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(f"{func.__name__}: 합계 {result:,}, 최고 메모리 약 {peak / 1024 / 1024:.1f} MB")
```

```text
total_with_list: 합계 399,850, 최고 메모리 약 19.0 MB
total_with_gen: 합계 399,850, 최고 메모리 약 0.0 MB
```

결과(합계)는 같지만 최고 메모리 사용량이 크게 다릅니다. 메모리 숫자는 실행 환경에 따라 달라질 수 있으니 "차이가 크다"는 것만 확인하면 됩니다.

### 제너레이터의 다른 기능 (참고)

제너레이터는 값을 받아들일 수도 있습니다(`g.send(값)`, `yield`가 식으로 쓰일 때 그 값을 받음). 또 `g.close()`로 중간에 닫을 수 있습니다. 이 기능은 예전에 비동기 처리를 만드는 데 쓰였지만, 지금은 [asyncio](../part8-advanced/04-asyncio-basics)의 `async`/`await`가 그 역할을 맡습니다. 일상 코드에서 `send`를 쓸 일은 드뭅니다. 반면 `yield` 하나로 "준비 → 사용 → 정리"를 표현하는 기법은 [컨텍스트 매니저](./03-context-manager)에서 다시 만납니다.

## 자주 하는 실수

### 1. 이터레이터를 두 번 쓰려고 했다

```python
# mistake_twice.py
prices = map(int, ["4500", "5000", "4800"])     # map 결과는 이터레이터

print("최댓값:", max(prices))
print("합계:", sum(prices))                      # 이미 소비됨
print("평균:", sum(prices) / len(list(prices)))
```

```text
최댓값: 5000
합계: 0
Traceback (most recent call last):
  File "C:\py-practice\mistake_twice.py", line 6, in <module>
    print("평균:", sum(prices) / len(list(prices)))
                   ~~~~~~~~~~~~^~~~~~~~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

**원인**: `map`의 결과는 이터레이터라 `max`에서 끝까지 소비되었습니다. `sum`은 빈 이터레이터를 받아 0을 돌려주고, 마지막 줄은 0을 0으로 나눴습니다. 오류 없이 틀린 값이 나오는 단계(합계 0)가 가장 위험합니다.

**해결**: 여러 번 쓸 값은 처음에 `list(...)`로 바꿔 둡니다. `prices = list(map(int, [...]))`. 데이터가 커서 리스트로 만들 수 없다면 한 번의 반복에서 필요한 값을 모두 계산합니다.

### 2. 제너레이터에 `len()`이나 인덱스를 썼다

```python
# mistake_gen_len.py
squares = (n * n for n in range(5))
print(len(squares))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_gen_len.py", line 3, in <module>
    print(len(squares))
          ~~~^^^^^^^^^
TypeError: object of type 'generator' has no len()
```

**원인**: 제너레이터는 끝까지 가 보기 전에는 몇 개인지 모르고, 앞에서부터 하나씩만 꺼낼 수 있습니다. `squares[0]`도 `'generator' object is not subscriptable` 오류가 납니다.

**해결**: 길이나 인덱스가 필요하면 리스트 컴프리헨션 `[n * n for n in range(5)]`을 쓰거나 `list(...)`로 바꿉니다. 개수만 필요하면 `sum(1 for _ in gen)`으로 셀 수 있지만 그 과정에서 제너레이터는 소비됩니다.

### 3. 제너레이터 함수를 부르고 결과를 쓰지 않았다

```python
# mistake_gen_not_run.py
def save_orders(orders):
    for o in orders:
        print("저장:", o)
        yield o


save_orders(["라테", "녹차"])       # 아무것도 출력되지 않음
print("끝")
```

```text
끝
```

**원인**: `yield`가 들어간 순간 함수는 제너레이터 함수가 되어, 부르기만 해서는 본문이 실행되지 않습니다. 출력에 "저장:"이 한 줄도 없습니다.

**해결**: 결과를 `for`로 돌리거나 `list(...)`로 소비합니다. 애초에 값을 내줄 필요가 없는 함수라면 `yield`를 지우고 보통 함수로 만듭니다. 디버깅용 `print` 대신 `yield`를 실수로 남긴 경우도 이 증상이 납니다.

### 4. `with` 블록 밖에서 파일 줄을 읽으려 했다

```python
# mistake_closed_file.py
def get_lines(path):
    with open(path, encoding="utf-8") as f:
        return (line.strip() for line in f)   # 제너레이터 표현식을 돌려줌


lines = get_lines("sales.log")
print(next(lines))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_closed_file.py", line 8, in <module>
    print(next(lines))
          ~~~~^^^^^^^
  File "C:\py-practice\mistake_closed_file.py", line 4, in <genexpr>
    return (line.strip() for line in f)   # 제너레이터 표현식을 돌려줌
                                     ^
ValueError: I/O operation on closed file.
```

**원인**: 제너레이터 표현식은 지연 평가라서, 함수가 `return`하고 `with`가 파일을 닫은 **뒤에** 처음으로 줄을 읽으려 합니다. 닫힌 파일은 읽을 수 없습니다.

**해결**: 앞의 `read_lines`처럼 함수 자체를 제너레이터 함수로 만들어 `with` 블록 **안에서** `yield`합니다. 그러면 마지막 줄을 내줄 때까지 파일이 열려 있습니다.

## 직접 해 보기

### 문제 1 ⭐ 손으로 돌리기

`iter()`와 `next()`만으로 `["김하나", "이두리", "박세나"]`의 첫 두 이름을 출력하고, 세 번째 `next` 뒤 네 번째에서 `StopIteration`이 나는 대신 `"없음"`이 나오게 하세요.

::: details 정답 보기
```python
# ex1_manual.py
names = ["김하나", "이두리", "박세나"]
it = iter(names)
print(next(it))
print(next(it))
print(next(it))
print(next(it, "없음"))
```

```text
김하나
이두리
박세나
없음
```
:::

### 문제 2 ⭐ 짝수만 내주는 제너레이터

`evens(limit)` 제너레이터 함수를 만들어 0부터 `limit` 이하의 짝수를 차례로 내주게 하세요. `list(evens(10))`의 결과를 확인하세요.

::: details 정답 보기
```python
# ex2_evens.py
def evens(limit):
    n = 0
    while n <= limit:
        yield n
        n += 2


print(list(evens(10)))
print(sum(evens(100)))
```

```text
[0, 2, 4, 6, 8, 10]
2550
```
:::

### 문제 3 ⭐⭐ 묶음으로 나누기

리스트를 `size`개씩 묶어 내주는 제너레이터 `chunks(items, size)`를 만드세요. `chunks([1,2,3,4,5,6,7], 3)` → `[1,2,3]`, `[4,5,6]`, `[7]`. (Python 3.12부터는 `itertools.batched`가 같은 일을 합니다. [함수형 도구](./06-functional)에서 봅니다.)

::: details 정답 보기
```python
# ex3_chunks.py
def chunks(items, size):
    for start in range(0, len(items), size):
        yield items[start:start + size]


for part in chunks([1, 2, 3, 4, 5, 6, 7], 3):
    print(part)
```

```text
[1, 2, 3]
[4, 5, 6]
[7]
```
:::

### 문제 4 ⭐⭐ 이터레이터 클래스

`Countdown(n)` 이터레이터 클래스를 `__iter__`/`__next__`로 만드세요. `n`부터 1까지 내준 뒤 끝납니다. 같은 일을 하는 제너레이터 함수 `countdown(n)`도 만들어 결과를 비교하세요.

::: details 정답 보기
```python
# ex4_countdown.py
class Countdown:
    def __init__(self, n):
        self.n = n

    def __iter__(self):
        return self

    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        value = self.n
        self.n -= 1
        return value


def countdown(n):
    while n > 0:
        yield n
        n -= 1


print(list(Countdown(5)))
print(list(countdown(5)))
```

```text
[5, 4, 3, 2, 1]
[5, 4, 3, 2, 1]
```
:::

### 문제 5 ⭐⭐⭐ 로그 파이프라인 확장

본문의 `sales.log` 파이프라인에 단계를 하나 더해 보세요. `only_menu(rows, names)`는 메뉴 이름이 `names` 집합에 든 행만 내줍니다. 커피(`{"아메리카노", "라테"}`)만 골라 총 몇 잔이 팔렸는지 출력하세요. 파일은 한 줄씩만 읽어야 합니다.

::: details 정답 보기
```python
# ex5_pipeline.py
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n")


def parse(lines):
    for line in lines:
        if line.startswith("#"):
            continue
        parts = line.split(",")
        if len(parts) == 3:
            yield parts[0], parts[1], int(parts[2])


def only_menu(rows, names):
    for row in rows:
        if row[1] in names:
            yield row


coffee = only_menu(parse(read_lines("sales.log")), {"아메리카노", "라테"})
print("커피 판매량:", f"{sum(qty for _, _, qty in coffee):,}잔")
```

```text
커피 판매량: 159,555잔
```

본문 `make_log.py`를 먼저 실행해 `sales.log`를 만들어 두어야 합니다.
:::

## 확인 퀴즈

1. 이터러블과 이터레이터의 차이를 한 문장으로 말해 보세요.
2. `for`는 반복이 끝났다는 것을 어떻게 압니까?
3. 함수에 `yield`가 들어 있으면, 그 함수를 불렀을 때 무엇이 돌아옵니까?
4. `[x * 2 for x in data]`와 `(x * 2 for x in data)` 중 데이터가 아주 클 때 `sum`에 넘기기 알맞은 것은? 이유는?
5. `zip` 결과를 `list()`로 한 번 바꾼 뒤 다시 `list()`로 바꾸면 무엇이 나옵니까?

::: details 정답 보기
1. 이터러블은 `for`로 돌 수 있는 묶음(`__iter__`)이고, 이터레이터는 위치를 기억하며 `next()`로 하나씩 내주는 객체(`__iter__` + `__next__`)입니다.
2. `next()`가 `StopIteration` 예외를 일으키면 끝으로 봅니다.
3. 본문이 실행되지 않은 제너레이터 객체.
4. 제너레이터 표현식. 값을 한꺼번에 만들지 않아 메모리를 거의 쓰지 않습니다.
5. 빈 리스트 `[]`. `zip` 결과는 이터레이터라 한 번 소비되면 끝입니다.
:::

## 정리

- 이터러블은 `iter()`로 이터레이터를 내주고, 이터레이터는 `next()`로 값을 하나씩 내주다 끝나면 `StopIteration`을 일으킵니다.
- `for`, `sum`, `list`, `in`, 언패킹은 모두 이 프로토콜 위에서 동작합니다.
- 이터레이터(파일, `map`, `zip`, 제너레이터)는 한 번 쓰면 끝입니다. 여러 번 쓸 값은 리스트로 만듭니다.
- `yield`가 있는 함수는 제너레이터 함수이며, 값을 내주고 멈췄다가 다음 `next`에서 이어서 실행됩니다.
- `yield from`은 다른 이터러블의 값을 그대로 넘기고, 제너레이터 표현식은 `()`로 쓰는 지연 컴프리헨션입니다.
- 큰 파일은 제너레이터 단계를 이어 붙인 파이프라인으로 한 줄씩 처리합니다.

## 다음 단계

함수를 다른 함수에 넘기고, 함수 안에서 함수를 만들어 돌려주는 기법을 이용해, 기존 함수를 고치지 않고 기능을 덧입히는 [데코레이터](./02-decorator)를 배웁니다.
