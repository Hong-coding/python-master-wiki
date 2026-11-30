---
title: 튜플과 언패킹
---

# 튜플과 언패킹

<LessonMeta level="초급" :minutes="40" prev="리스트를 만들고, 인덱싱 · 슬라이싱으로 꺼내고, append · pop 같은 메서드로 고쳤습니다." />

## 이번에 배울 것

- 튜플(tuple)이 무엇이고 리스트와 무엇이 다른지
- 튜플 만들기: 괄호, 쉼표, 요소가 하나인 튜플 `(5,)`, `tuple()`
- 튜플에서 쓸 수 있는 것(인덱싱 · 슬라이싱 · `count` · `index`)과 쓸 수 없는 것(값 바꾸기)
- 언패킹(unpacking): 묶음을 변수 여러 개에 한 번에 나눠 담기
- 별표 언패킹 `first, *rest = ...`
- 임시 변수 없이 값 교환하기 `x, y = y, x`
- for 문에서 언패킹하기, 중첩 언패킹
- 함수에서 값 여러 개를 돌려받기
- 튜플을 딕셔너리 키로 쓸 수 있는 이유(해시 가능)

## 먼저 알아 둘 것

- [리스트](./01-list)의 인덱싱 · 슬라이싱 · `in` · `len`
- 함수의 `return`([함수 만들기](../part2-flow/05-functions))
- `for`와 `enumerate` · `zip`([for 반복과 range · enumerate · zip](../part2-flow/04-for-range))

## 비유로 이해하기

리스트가 **주문 대기표 꽂이**(계속 꽂고 빼는 것)였다면, 튜플은 **봉인된 택배 상자**입니다.

| 봉인된 택배 상자 | 튜플 |
|---|---|
| 포장할 때 넣은 물건이 정해져 있다 | 만들 때 넣은 값이 정해져 있다 |
| 테이프를 뜯지 않는 한 넣고 뺄 수 없다 | 요소를 추가 · 삭제 · 변경할 수 없다(불변) |
| 송장에 "1번 칸 책, 2번 칸 컵"이라 적혀 있어 안을 들여다볼 수는 있다 | 인덱싱 · 슬라이싱으로 꺼내 볼 수는 있다 |
| 받은 사람이 상자를 열어 물건을 각자 제자리에 둔다 | **언패킹**: 튜플을 변수 여러 개에 나눠 담는다 |

"한 사람의 이름 · 나이 · 가게"나 "위도 · 경도"처럼 **개수와 뜻이 정해진 묶음**은 튜플, "오늘 들어온 주문들"처럼 **개수가 변하는 같은 종류의 값 모음**은 리스트에 담는 것이 일반적인 습관입니다.

## 개념 설명

### 튜플 만들기

튜플은 값을 쉼표로 구분하고 소괄호 `()`로 감쌉니다.

```python
>>> point = (37.5, 127.0)
>>> point
(37.5, 127.0)
>>> type(point)
<class 'tuple'>
>>> member = ("김하나", 29, "한빛 카페")
>>> member[0]
'김하나'
>>> member[-1]
'한빛 카페'
>>> member[1:]
(29, '한빛 카페')
>>> len(member)
3
>>> "김하나" in member
True
```

인덱싱 · 음수 인덱스 · 슬라이싱 · `len` · `in`은 리스트와 똑같이 동작합니다. 튜플을 슬라이싱하면 결과도 튜플입니다.

빈 튜플과 **요소가 하나인 튜플**은 주의가 필요합니다.

```python
>>> empty = ()
>>> empty
()
>>> single = (5,)
>>> single
(5,)
>>> type(single)
<class 'tuple'>
>>> not_tuple = (5)
>>> type(not_tuple)
<class 'int'>
```

`(5)`는 수학 식의 괄호와 구별할 수 없어서 그냥 정수 5입니다. 요소가 하나인 튜플은 **뒤에 쉼표를 붙여** `(5,)`로 씁니다. 사실 튜플을 만드는 것은 괄호가 아니라 **쉼표**입니다. 괄호 없이도 튜플이 됩니다.

```python
>>> t = 1, 2, 3
>>> t
(1, 2, 3)
>>> tuple([1, 2, 3])
(1, 2, 3)
>>> tuple("커피")
('커', '피')
```

`tuple()`은 `list()`처럼 이터러블을 튜플로 바꿉니다. 괄호를 생략할 수 있어도, 읽기 쉽도록 보통은 괄호를 씁니다. 함수 인수 안처럼 쉼표가 다른 뜻으로 쓰이는 곳에서는 괄호가 꼭 필요합니다.

### 튜플에서 쓸 수 있는 메서드

튜플은 바꿀 수 없으므로 `append`, `remove`, `sort` 같은 메서드가 없습니다. 값을 읽기만 하는 `count`와 `index` 두 개뿐입니다.

```python
>>> nums = (3, 1, 3, 2, 3)
>>> nums.count(3)
3
>>> nums.index(2)
3
>>> nums + (4, 5)
(3, 1, 3, 2, 3, 4, 5)
>>> nums * 2
(3, 1, 3, 2, 3, 3, 1, 3, 2, 3)
>>> sorted(nums)
[1, 2, 3, 3, 3]
>>> (1, 2) == (1, 2)
True
>>> (1, 2) < (1, 3)
True
```

- `+`와 `*`는 원래 튜플을 고치는 것이 아니라 **새 튜플**을 만듭니다.
- `sorted()`는 어떤 이터러블을 받아도 **리스트**를 돌려줍니다. 정렬된 튜플이 필요하면 `tuple(sorted(nums))`로 다시 감쌉니다.
- 비교는 리스트처럼 앞 요소부터 차례로 합니다.

### 리스트와 튜플 비교

| | 리스트 `list` | 튜플 `tuple` |
|---|---|---|
| 만들기 | `[1, 2]` | `(1, 2)` 또는 `1, 2` |
| 요소 하나 | `[5]` | `(5,)` |
| 값 바꾸기 · 추가 · 삭제 | 됨(가변) | 안 됨(불변) |
| 메서드 | `append`, `pop`, `sort` 등 많음 | `count`, `index`만 |
| 딕셔너리 키 · 집합 요소 | 안 됨 | 됨(안에 든 값도 불변이면) |
| 주로 쓰는 곳 | 개수가 변하는 같은 종류의 값 | 개수와 자리의 뜻이 정해진 묶음 |

### 튜플은 바꿀 수 없습니다

```python
# err_assign.py
point = (37.5, 127.0)
point[0] = 35.1
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_assign.py", line 3, in <module>
    point[0] = 35.1
    ~~~~~^^^
TypeError: 'tuple' object does not support item assignment
```

"바꿀 수 없다"는 것은 단점이 아니라 **약속**입니다. 함수에 튜플을 넘기면 그 함수가 내용을 몰래 바꾸지 않는다는 것이 보장됩니다. 값을 꼭 바꿔야 한다면 새 튜플을 만듭니다: `point = (35.1, point[1])`.

다만 튜플 안에 **리스트 같은 가변 객체**가 들어 있으면, 튜플의 칸은 그대로여도 그 리스트의 내용은 바뀔 수 있습니다.

```python
>>> t = ([1, 2], "고정")
>>> t[0].append(3)
>>> t
([1, 2, 3], '고정')
```

튜플이 기억하는 것은 "0번 칸에는 이 리스트"라는 사실뿐이고, 그 리스트 자체가 커지는 것은 막지 않습니다. 이 차이는 [변경 가능성과 복사](./08-mutability-copy)에서 그림으로 다시 봅니다.

### 언패킹: 한 번에 나눠 담기

**언패킹(unpacking, 풀기)**은 묶음의 요소를 왼쪽에 쓴 변수들에 차례로 나눠 담는 문법입니다.

```python
>>> member = ("김하나", 29, "한빛 카페")
>>> name, age, shop = member
>>> name
'김하나'
>>> age
29
>>> shop
'한빛 카페'
>>> x, y = 10, 20
>>> x, y
(10, 20)
>>> first, second = "가나"
>>> first
'가'
>>> a, b, c = [1, 2, 3]
>>> b
2
```

```mermaid
flowchart LR
  t["member<br/>(김하나, 29, 한빛 카페)"] -->|"0번"| n["name"]
  t -->|"1번"| a["age"]
  t -->|"2번"| s["shop"]
```

튜플의 0번 요소는 `name`에, 1번은 `age`에, 2번은 `shop`에 들어갑니다. `member[0]`, `member[1]`처럼 번호로 꺼내는 것보다 **각 값의 뜻이 이름으로 드러나** 코드가 읽기 쉬워집니다.

- 오른쪽은 튜플뿐 아니라 리스트 · 문자열 등 **이터러블이면 무엇이든** 됩니다.
- `x, y = 10, 20`은 오른쪽에서 튜플 `(10, 20)`을 만들고(패킹, packing), 왼쪽에서 바로 푸는(언패킹) 것입니다.
- 왼쪽 변수 개수와 오른쪽 요소 개수가 **정확히 같아야** 합니다. 다르면 `ValueError`가 납니다(자주 하는 실수 1번).

### 값 교환: x, y = y, x

두 변수의 값을 바꾸는 일은 생각보다 자주 나옵니다. 다른 언어에서 하던 방식대로 하면 이렇게 됩니다.

```python
# swap_wrong.py
x = 1
y = 2
x = y
y = x
print(x, y)

x = 1
y = 2
temp = x
x = y
y = temp
print(x, y)
```

```text
2 2
2 1
```

첫 시도는 `x = y`에서 원래 `x`의 값 1이 사라져 둘 다 2가 되었습니다. 그래서 임시 변수 `temp`에 잠깐 맡겨 두는 방법을 씁니다. 파이썬에서는 언패킹으로 한 줄에 끝납니다.

```python
>>> x = 1
>>> y = 2
>>> x, y = y, x
>>> x, y
(2, 1)
>>> a, b, c = "A", "B", "C"
>>> a, b, c = c, a, b
>>> a, b, c
('C', 'A', 'B')
```

파이썬은 **오른쪽을 먼저 전부 계산해 튜플 `(2, 1)`을 만든 뒤** 왼쪽에 나눠 담습니다. 그래서 값이 사라지지 않습니다. 변수가 셋 이상이어도 같은 원리입니다.

이 성질을 이용하면 피보나치 수열(앞의 두 수를 더해 다음 수를 만드는 수열)도 짧게 씁니다.

```python
# fib.py
a, b = 0, 1
for _ in range(10):
    print(a, end=" ")
    a, b = b, a + b
print()
```

```text
0 1 1 2 3 5 8 13 21 34
```

`a, b = b, a + b`의 오른쪽은 **바뀌기 전의** `a`와 `b`로 계산됩니다. 두 줄(`a = b`, `b = a + b`)로 나눠 쓰면 둘째 줄의 `a`가 이미 바뀐 값이라 결과가 틀어집니다. 변수 이름 `_`는 "이 값은 쓰지 않는다"는 관례입니다.

### 별표 언패킹: 나머지를 한꺼번에

요소 개수가 정해지지 않았거나 일부만 필요할 때는 변수 하나 앞에 별표(`*`)를 붙입니다. 별표가 붙은 변수가 **남는 요소를 모두 리스트로** 받습니다.

```python
>>> scores = [90, 85, 77, 64, 58]
>>> first, *rest = scores
>>> first
90
>>> rest
[85, 77, 64, 58]
>>> *front, last = scores
>>> front
[90, 85, 77, 64]
>>> last
58
>>> top, *middle, bottom = scores
>>> middle
[85, 77, 64]
>>> a, *b = [1]
>>> a, b
(1, [])
>>> head, *_ = "2026-11-30".split("-")
>>> head
'2026'
```

```mermaid
flowchart LR
  s["[90, 85, 77, 64, 58]"] -->|"첫 칸"| t["top = 90"]
  s -->|"가운데 전부"| m["middle = [85, 77, 64]"]
  s -->|"끝 칸"| b["bottom = 58"]
```

별표가 없는 변수부터 앞뒤 자리를 채우고, 남은 것은 모두 별표 변수에 리스트로 들어갑니다.

- 별표 변수는 오른쪽이 튜플이어도 **항상 리스트**입니다.
- 남는 요소가 없으면 빈 리스트 `[]`가 됩니다(`a, *b = [1]`).
- 별표는 **한 번만** 쓸 수 있습니다. 두 개면 어디서 나눠야 할지 알 수 없어 문법 오류입니다(자주 하는 실수 3번).
- 필요 없는 나머지는 `*_`로 받아 버립니다.

### for 문에서 언패킹

튜플이 담긴 리스트를 돌 때, for의 변수 자리에서 바로 언패킹할 수 있습니다. 실무에서 언패킹을 가장 많이 쓰는 곳입니다.

```python
>>> pairs = [("아메리카노", 4500), ("카페라테", 5000), ("녹차라테", 5500)]
>>> for name, price in pairs:
...     print(f"{name}: {price}원")
...
아메리카노: 4500원
카페라테: 5000원
녹차라테: 5500원
>>> for i, (name, price) in enumerate(pairs, start=1):
...     print(i, name, price)
...
1 아메리카노 4500
2 카페라테 5000
3 녹차라테 5500
```

- 첫 번째 for는 매 바퀴 `("아메리카노", 4500)` 같은 튜플을 꺼내 `name`과 `price`에 나눠 담습니다.
- `enumerate`는 `(번호, 요소)` 튜플을 만들어 주는데, 요소가 다시 튜플이므로 `i, (name, price)`처럼 **괄호로 안쪽 구조를 맞춰** 풉니다. 이것을 **중첩 언패킹**이라고 합니다.

Part 2에서 `for i, item in enumerate(...)`와 `for a, b in zip(...)`을 써 봤다면, 사실 그때부터 언패킹을 쓰고 있었던 것입니다.

```python
>>> names = ["김하나", "이두리"]
>>> ages = [29, 31]
>>> list(zip(names, ages))
[('김하나', 29), ('이두리', 31)]
```

`zip`이 만들어 내는 것도 튜플들입니다.

중첩 언패킹은 for 밖에서도 됩니다.

```python
>>> data = ("김하나", (2026, 11, 30))
>>> name, (year, month, day) = data
>>> month
11
```

### 함수에서 여러 값 돌려받기

함수는 값을 하나만 돌려줄 수 있습니다. 그런데 `return a, b, c`라고 쓰면 쉼표가 튜플을 만들므로 **튜플 하나**를 돌려주게 되고, 호출한 쪽에서 언패킹하면 값 여러 개를 돌려받은 것처럼 쓸 수 있습니다.

```python
# stats.py
def summarize(scores):
    """점수 리스트의 최저 · 최고 · 평균을 한 번에 돌려준다."""
    low = min(scores)
    high = max(scores)
    avg = sum(scores) / len(scores)
    return low, high, avg


result = summarize([88, 92, 75, 64, 99])
print(result)
print(type(result))

low, high, avg = summarize([88, 92, 75, 64, 99])
print(f"최저 {low}점, 최고 {high}점, 평균 {avg:.1f}점")

_, high, _ = summarize([70, 80])
print("최고만:", high)
```

```text
(64, 99, 83.6)
<class 'tuple'>
최저 64점, 최고 99점, 평균 83.6점
최고만: 80
```

```mermaid
flowchart LR
  f["summarize(...)"] -->|"return low, high, avg"| t["튜플 (64, 99, 83.6)"]
  t -->|"언패킹"| v["low, high, avg"]
```

함수 안에서 쉼표로 묶어(패킹) 튜플 하나로 돌려주고, 바깥에서 풀어(언패킹) 변수 셋에 담습니다. 쓰지 않는 값은 `_`로 받습니다.

내장 함수 중에도 튜플을 돌려주는 것이 많습니다. `divmod(a, b)`는 몫과 나머지를 한 번에 줍니다.

```python
>>> divmod(17, 5)
(3, 2)
>>> q, r = divmod(17, 5)
>>> q
3
>>> r
2
```

문자열을 쪼개 돌려주는 함수와 언패킹을 연결하면 데이터 한 줄을 깔끔하게 처리할 수 있습니다.

```python
# split_name.py
def split_order(line):
    """'메뉴,수량,가격' 문자열을 (메뉴, 수량, 가격) 튜플로 바꾼다."""
    menu, qty, price = line.split(",")
    return menu, int(qty), int(price)


lines = ["아메리카노,2,4500", "카페라테,1,5000", "녹차라테,3,5500"]
total = 0
for line in lines:
    menu, qty, price = split_order(line)
    subtotal = qty * price
    total += subtotal
    print(f"{menu:<6} x{qty} = {subtotal:>6,}원")
print(f"합계 {total:,}원")
```

```text
아메리카노  x2 =  9,000원
카페라테   x1 =  5,000원
녹차라테   x3 = 16,500원
합계 30,500원
```

`split(",")`이 돌려준 리스트를 함수 안에서 언패킹하고, 형 변환한 뒤 다시 튜플로 돌려주며, 바깥 for에서 또 언패킹합니다. f-string의 `:<6`(왼쪽 정렬 6칸), `:>6,`(오른쪽 정렬 6칸, 천 단위 쉼표)는 [문자열 메서드와 f-string](../part1-basics/05-string-methods)에서 배운 서식입니다. 한글은 화면에서 영문 두 글자 폭을 차지하지만 파이썬은 한 글자로 세기 때문에 열이 살짝 어긋나 보입니다.

::: tip 돌려줄 값이 많아지면
`return` 값이 네다섯 개를 넘으면 "몇 번째가 무엇이었지?"를 기억하기 어려워집니다. 그럴 때는 이름으로 꺼낼 수 있는 [딕셔너리](./03-dict), [namedtuple](./07-collections), [dataclass](../part6-oop/06-dataclass)를 씁니다.
:::

### 함수 호출에서의 별표: 반대 방향 풀기

언패킹의 별표는 **함수를 부를 때** 인수 자리에서도 씁니다. 이때는 리스트를 풀어 인수 여러 개로 넘깁니다.

```python
>>> print(*names)
김하나 이두리
>>> print(*names, sep=", ")
김하나, 이두리
>>> nums = [3, 1, 2]
>>> print(max(*nums))
3
```

`print(*names)`는 `print("김하나", "이두리")`와 같습니다. 이 문법과 함수 정의 쪽의 `*args`는 [인수 심화](../part2-flow/06-arguments)에서 다뤘습니다.

### 튜플은 해시 가능합니다

불변인 튜플은 **해시 가능(hashable)**합니다. 해시 가능하다는 것은 "값이 절대 바뀌지 않아서 그 값으로 고정된 번호표(해시값)를 만들 수 있다"는 뜻이고, 그래서 딕셔너리의 키나 집합의 요소가 될 수 있습니다.

```python
>>> key = {("서울", "강남"): 12, ("부산", "해운대"): 7}
>>> key[("서울", "강남")]
12
```

(지역, 동네)처럼 **두 값을 합쳐서 하나의 키**로 쓰고 싶을 때 튜플이 딱 맞습니다. 리스트는 바뀔 수 있으므로 키가 될 수 없고, 튜플이라도 안에 리스트가 들어 있으면 마찬가지입니다(자주 하는 실수 5번). 딕셔너리는 [다음 레슨](./03-dict), 집합은 [집합](./04-set)에서 배웁니다.

## 자주 하는 실수

### 1. 변수 개수와 요소 개수가 다르다

```python
# err_too_many.py
member = ("김하나", 29, "한빛 카페")
name, age = member
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_too_many.py", line 3, in <module>
    name, age = member
    ^^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

```python
# err_not_enough.py
member = ("김하나", 29)
name, age, shop = member
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_not_enough.py", line 3, in <module>
    name, age, shop = member
    ^^^^^^^^^^^^^^^
ValueError: not enough values to unpack (expected 3, got 2)
```

**원인**: "too many values"는 값이 변수보다 많을 때, "not enough values"는 값이 모자랄 때입니다. `expected 3, got 2`가 기대한 개수와 실제 개수를 알려 줍니다.

**해결**: 데이터의 실제 개수를 `print(len(member))`로 확인합니다. 개수가 줄마다 다를 수 있다면 별표 언패킹(`name, *others = member`)을 씁니다. CSV 한 줄을 `split(",")`해서 언패킹할 때 이 오류가 특히 자주 납니다(빈 줄이나 쉼표가 더 들어간 줄).

### 2. 언패킹할 수 없는 값을 풀었다

```python
# err_int_unpack.py
def get_price():
    return 4500

price, tax = get_price()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_int_unpack.py", line 5, in <module>
    price, tax = get_price()
    ^^^^^^^^^^
TypeError: cannot unpack non-iterable int object
```

**원인**: 함수가 값 하나(정수)만 돌려주는데 둘로 풀려고 했습니다. 정수는 이터러블이 아니어서 풀 수 없습니다. 함수가 `return`을 빠뜨려 `None`을 돌려줄 때도 `cannot unpack non-iterable NoneType object`가 납니다.

**해결**: 함수가 무엇을 돌려주는지 확인하고, 여러 값이 필요하면 `return price, tax`처럼 튜플로 돌려주게 고칩니다.

### 3. 별표를 두 번 썼다

```python
# err_two_star.py
scores = [90, 85, 77]
*a, *b = scores
```

```text
  File "C:\py-practice\err_two_star.py", line 3
    *a, *b = scores
    ^^^^^^
SyntaxError: multiple starred expressions in assignment
```

**원인**: 별표 변수가 둘이면 어디까지가 `a`이고 어디부터 `b`인지 정할 수 없습니다. 문법 오류라서 프로그램이 한 줄도 실행되지 않습니다(트레이스백에 `in <module>` 줄이 없는 것이 그 표시입니다).

**해결**: 별표는 하나만 씁니다. 정확히 나눠야 한다면 슬라이싱(`scores[:2]`, `scores[2:]`)을 씁니다.

### 4. 요소가 하나인 튜플에 쉼표를 빠뜨렸다

```python
# err_comma.py
colors = ("빨강")
for c in colors:
    print(c)
```

```text
빨
강
```

**원인**: `("빨강")`은 튜플이 아니라 문자열 `"빨강"`입니다. for가 문자열을 글자 단위로 돌아서 한 글자씩 찍혔습니다. 오류가 나지 않아 찾기 어려운 실수입니다.

**해결**: `("빨강",)`처럼 쉼표를 붙입니다. 반대로 `price = 4500,`처럼 실수로 줄 끝에 쉼표를 붙이면 `price`가 튜플 `(4500,)`이 되니 그것도 주의합니다.

### 5. 리스트가 든 튜플을 키로 썼다

```python
# err_hash.py
seats = {([1, 2], "창가"): "예약됨"}
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_hash.py", line 2, in <module>
    seats = {([1, 2], "창가"): "예약됨"}
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

**원인**: 튜플 자체는 불변이지만 안에 리스트가 들어 있으면 내용이 바뀔 수 있으므로 해시값을 만들 수 없습니다.

**해결**: 안쪽도 튜플로 바꿉니다: `((1, 2), "창가")`.

## 직접 해 보기

### 문제 1 ⭐ 가게 정보 풀기

`shop = ("바다 서점", "부산", 2015)`를 언패킹해 `바다 서점은(는) 부산에서 2015년에 문을 열었습니다.`를 출력하고, 항목 수도 출력하세요.

::: details 정답 보기
```python
# ex1.py
shop = ("바다 서점", "부산", 2015)
name, city, year = shop
print(f"{name}은(는) {city}에서 {year}년에 문을 열었습니다.")
print("항목 수:", len(shop))
```

```text
바다 서점은(는) 부산에서 2015년에 문을 열었습니다.
항목 수: 3
```
:::

### 문제 2 ⭐ 세 사람 자리 돌리기

`first`, `second`, `third`에 각각 `"김하나"`, `"이두리"`, `"박세나"`를 한 줄로 담고, 임시 변수 없이 한 칸씩 앞으로 돌려(둘째가 첫째로, 셋째가 둘째로, 첫째가 셋째로) 출력하세요.

::: details 정답 보기
```python
# ex2.py
first, second, third = "김하나", "이두리", "박세나"
print("처음:", first, second, third)
first, second, third = second, third, first
print("한 칸 회전:", first, second, third)
```

```text
처음: 김하나 이두리 박세나
한 칸 회전: 이두리 박세나 김하나
```
:::

### 문제 3 ⭐⭐ 최솟값과 최댓값을 함께 돌려주는 함수

`min`, `max`를 쓰지 않고 for 문으로 리스트의 최솟값과 최댓값을 찾아 **튜플로 돌려주는** 함수 `min_max(numbers)`를 만드세요. 호출한 쪽에서 언패킹해 최소 · 최대 · 범위(최대 − 최소)를 출력합니다. 입력: `[7, 3, 9, 1, 5]`

::: details 정답 보기
```python
# ex3.py
def min_max(numbers):
    """가장 작은 값과 가장 큰 값을 튜플로 돌려준다."""
    smallest = numbers[0]
    largest = numbers[0]
    for n in numbers[1:]:
        if n < smallest:
            smallest = n
        if n > largest:
            largest = n
    return smallest, largest


lo, hi = min_max([7, 3, 9, 1, 5])
print(f"최소 {lo}, 최대 {hi}, 범위 {hi - lo}")
```

```text
최소 1, 최대 9, 범위 8
```

빈 리스트를 넘기면 `numbers[0]`에서 `IndexError`가 납니다. 실무 코드라면 빈 리스트일 때 어떻게 할지(예외를 낼지, `None, None`을 돌려줄지) 정해 둡니다.
:::

### 문제 4 ⭐⭐ 과목 수가 다른 성적 처리

`"이름,점수,점수,..."` 모양의 줄들이 있는데 사람마다 과목 수가 다릅니다. 별표 언패킹으로 이름과 점수들을 나누고, 과목 수와 평균(소수 첫째 자리)을 출력하세요.

```python
records = ["김하나,90,85,77", "이두리,60,95", "박세나,88"]
```

::: details 정답 보기
```python
# ex4.py
records = ["김하나,90,85,77", "이두리,60,95", "박세나,88"]
for line in records:
    name, *scores = line.split(",")
    total = 0
    for s in scores:
        total += int(s)
    print(f"{name}: 과목 {len(scores)}개, 평균 {total / len(scores):.1f}")
```

```text
김하나: 과목 3개, 평균 84.0
이두리: 과목 2개, 평균 77.5
박세나: 과목 1개, 평균 88.0
```

`scores`는 문자열 리스트(`['90', '85', '77']`)이므로 더하기 전에 `int()`로 바꿉니다. 컴프리헨션을 배우면 `sum(int(s) for s in scores)` 한 줄로 줄어듭니다.
:::

### 문제 5 ⭐⭐⭐ 판매 기록 분석

(이름, 파트, 매출) 튜플 리스트에서 전체 매출과 최고 판매자를 구하세요. for 문에서 언패킹하고, 최고 기록을 갱신할 때도 언패킹 대입을 씁니다. 마지막으로 별표 언패킹으로 첫 기록과 마지막 기록의 이름을 출력합니다.

```python
sales = [
    ("김하나", "음료", 320000),
    ("이두리", "디저트", 180000),
    ("박세나", "음료", 410000),
    ("최우진", "디저트", 250000),
]
```

::: details 정답 보기
```python
# ex5.py
sales = [
    ("김하나", "음료", 320000),
    ("이두리", "디저트", 180000),
    ("박세나", "음료", 410000),
    ("최우진", "디저트", 250000),
]

best_name, best_amount = "", 0
total = 0
for name, part, amount in sales:
    total += amount
    if amount > best_amount:
        best_name, best_amount = name, amount

print(f"전체 매출: {total:,}원")
print(f"최고 판매: {best_name} ({best_amount:,}원)")

first, *_, last = sales
print("첫 기록:", first[0], "/ 마지막 기록:", last[0])
```

```text
전체 매출: 1,160,000원
최고 판매: 박세나 (410,000원)
첫 기록: 김하나 / 마지막 기록: 최우진
```

`part`는 이 문제에서 쓰지 않으므로 `for name, _, amount in sales:`로 써도 됩니다. 파트별 합계를 내려면 [딕셔너리](./03-dict)가 필요합니다.
:::

## 확인 퀴즈

1. `type((5))`와 `type((5,))`의 결과는 각각 무엇인가요?
2. `a, b = b, a`가 임시 변수 없이 값을 바꿀 수 있는 이유는 무엇인가요?
3. `first, *rest = (1, 2, 3)`일 때 `rest`의 값과 자료형은 무엇인가요?
4. `return x, y`라고 쓴 함수는 실제로 몇 개의 값을 돌려주나요?
5. 튜플은 딕셔너리 키가 될 수 있는데 리스트는 안 되는 이유는 무엇인가요?

::: details 정답 보기
1. `<class 'int'>`와 `<class 'tuple'>`. 튜플을 만드는 것은 괄호가 아니라 쉼표입니다.
2. 오른쪽 `b, a`를 먼저 계산해 튜플을 만든 뒤 왼쪽에 나눠 담기 때문에, 대입 도중에 원래 값이 사라지지 않습니다.
3. `[2, 3]`, 리스트입니다. 별표 변수는 오른쪽이 튜플이어도 항상 리스트입니다.
4. 튜플 하나입니다. 쉼표가 `(x, y)` 튜플을 만들고, 호출한 쪽에서 언패킹해 두 값처럼 씁니다.
5. 키는 해시 가능(값이 바뀌지 않아 고정된 해시값을 가짐)해야 합니다. 튜플은 불변이라 해시 가능하고, 리스트는 가변이라 해시할 수 없습니다.
:::

## 정리

- 튜플은 순서가 있고 **바꿀 수 없는** 묶음입니다. 만드는 것은 쉼표이고, 요소 하나면 `(5,)`처럼 씁니다.
- 읽기(인덱싱 · 슬라이싱 · `in` · `len` · `count` · `index`)는 리스트와 같고, 바꾸기는 `TypeError`입니다.
- 언패킹 `a, b, c = 묶음`은 개수가 정확히 같아야 하며, 다르면 `ValueError`입니다.
- `first, *rest = ...`의 별표 변수는 나머지를 리스트로 받고, 한 번만 쓸 수 있습니다.
- `x, y = y, x`로 값을 바꾸고, for 문 · `enumerate` · `zip`에서 언패킹을 자주 씁니다.
- 함수는 `return a, b`로 튜플을 돌려주고, 호출한 쪽에서 풀어 씁니다.
- 튜플은 해시 가능해서 딕셔너리 키 · 집합 요소가 될 수 있습니다(안에 가변 객체가 없을 때).

## 다음 단계

[딕셔너리: 키로 찾는 자료](./03-dict)에서 번호 대신 이름(키)으로 값을 찾는 딕셔너리를 배웁니다.
