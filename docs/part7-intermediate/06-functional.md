---
title: '함수형 도구: map · filter · functools · itertools'
---

# 함수형 도구: map · filter · functools · itertools

<LessonMeta level="중급" :minutes="45" prev="Enum · auto · IntEnum · StrEnum으로 정해진 값을 묶고 순회하는 법을 배웠습니다." />

## 이번에 배울 것

- **함수형 프로그래밍**의 생각: 값을 바꾸기보다 "함수를 적용해 새 값을 만든다"
- `map`, `filter`, `lambda`와, 같은 일을 하는 **컴프리헨션** 중 무엇을 고를지
- `any`, `all`, `sum`, `min`, `max`로 한 줄 판정·집계
- `functools`: `reduce`, `partial`, `lru_cache`, `cache`
- `operator` 모듈의 `itemgetter`, `attrgetter`
- `itertools`: `chain`, `groupby`, `islice`, `product`, `batched`(3.12+), `accumulate`, `pairwise`, `count`

## 먼저 알아 둘 것

- 컴프리헨션([컴프리헨션](../part3-collections/05-comprehension))과 `sorted`의 `key`·`lambda`([정렬](../part3-collections/06-sorting))
- 이터레이터와 지연 평가([이터레이터와 제너레이터](./01-iterator-generator))
- 함수는 일급 객체, 캐시 데코레이터([데코레이터](./02-decorator))

## 비유로 이해하기

함수형 도구는 **공장의 컨베이어 벨트에 다는 기계**입니다.

- `map`은 지나가는 물건마다 같은 작업을 하는 **가공기**(모든 컵에 뚜껑 씌우기)
- `filter`는 조건에 맞지 않는 물건을 빼내는 **선별기**(금 간 컵 골라내기)
- `reduce`는 물건을 하나로 합치는 **포장기**(컵 여러 개를 한 상자로)
- `itertools`는 벨트 자체를 잇고(`chain`), 묶고(`batched`), 같은 것끼리 모으고(`groupby`), 앞에서 몇 개만 자르는(`islice`) **벨트 부속품**

기계를 순서대로 이어 붙이면, 원재료가 하나씩 흘러가며 가공됩니다. 지난 레슨들의 제너레이터 파이프라인과 같은 모습입니다.

## 개념 설명

### `lambda`: 이름 없는 작은 함수

`lambda 매개변수: 식`은 한 줄짜리 함수를 그 자리에서 만듭니다. `def`로 쓴 함수와 같지만 이름이 없고 식 하나만 쓸 수 있습니다.

```python
# lambda_demo.py
def add_tax(price):
    return round(price * 1.1)


add_tax2 = lambda price: round(price * 1.1)      # 같은 일 (이렇게 이름에 넣는 건 권장하지 않음)

print(add_tax(4500), add_tax2(4500))

menu = [("라테", 5000), ("녹차", 4800), ("아메리카노", 4500)]
print(sorted(menu, key=lambda item: item[1]))      # 이런 '잠깐 쓰는 함수'에 알맞음
print(max(menu, key=lambda item: len(item[0])))
```

```text
4950 4950
[('아메리카노', 4500), ('녹차', 4800), ('라테', 5000)]
('아메리카노', 4500)
```

`lambda`는 `sorted`의 `key`처럼 **다른 함수에 잠깐 넘기는 짧은 함수**에 씁니다. 이름을 붙여 여러 번 쓸 함수라면 `def`로 만드는 것이 Python 스타일 가이드(PEP 8)의 권고입니다. 오류가 나면 트레이스백에 `<lambda>`라고만 찍혀 어떤 함수인지 알기 어렵기 때문입니다.

### `map`: 모든 원소에 같은 함수 적용

`map(함수, 이터러블)`은 각 원소에 함수를 적용한 결과를 **이터레이터**로 돌려줍니다.

```python
# map_demo.py
prices = ["4500", "5000", "4800"]

m = map(int, prices)
print(m)                                  # 아직 계산하지 않은 이터레이터
print(list(m))

print(list(map(lambda p: round(p * 1.1), [4500, 5000])))
print(list(map(str.strip, ["  라테 ", "녹차  "])))

names = ["라테", "녹차"]
qtys = [2, 3]
print(list(map(lambda n, q: f"{n} x{q}", names, qtys)))   # 이터러블 여러 개도 됨
```

```text
<map object at 0x000001C6F03E78B0>
[4500, 5000, 4800]
[4950, 5500]
['라테', '녹차']
['라테 x2', '녹차 x3']
```

`map`의 결과는 [지난 레슨](./01-iterator-generator)에서 본 이터레이터라서 한 번만 쓸 수 있고, `list()`로 감싸야 내용이 보입니다(`0x...` 주소는 실행마다 달라짐). `int`, `str.strip`처럼 **이미 있는 함수를 그대로 넘길 때** `map`이 특히 깔끔합니다.

### `filter`: 조건에 맞는 원소만

`filter(함수, 이터러블)`은 함수가 참을 돌려준 원소만 남깁니다.

```python
# filter_demo.py
orders = [4500, 12000, 3000, 30000, 8000]

print(list(filter(lambda p: p >= 10000, orders)))

memos = ["얼음 적게", "", "시럽 추가", "", "샷 추가"]
print(list(filter(None, memos)))          # 함수 자리에 None: 참인 값만 남김
print(list(filter(str.isdigit, ["12", "a3", "45"])))
```

```text
[12000, 30000]
['얼음 적게', '시럽 추가', '샷 추가']
['12', '45']
```

함수 자리에 `None`을 주면 원소 자체의 참·거짓으로 거릅니다. 빈 문자열·0·`None`을 빼는 데 편합니다.

### `map`/`filter`와 컴프리헨션 비교

같은 일을 컴프리헨션으로도 할 수 있습니다.

```python
# vs_comprehension.py
orders = [("라테", 5000, 2), ("녹차", 4800, 0), ("스콘", 3800, 1)]

# map + filter + lambda
a = list(map(lambda o: o[1] * o[2], filter(lambda o: o[2] > 0, orders)))

# 리스트 컴프리헨션
b = [price * qty for _, price, qty in orders if qty > 0]

print(a)
print(b)

# 이미 있는 함수를 적용만 할 때는 map도 깔끔
print(list(map(str.upper, ["latte", "tea"])))
print([s.upper() for s in ["latte", "tea"]])
```

```text
[10000, 3800]
[10000, 3800]
['LATTE', 'TEA']
['LATTE', 'TEA']
```

| 상황 | 추천 |
|---|---|
| 이미 있는 함수 하나를 적용(`int`, `str.strip`) | `map(int, xs)` 또는 컴프리헨션 둘 다 좋음 |
| 변환과 조건이 함께 있음 | 컴프리헨션 `[f(x) for x in xs if cond(x)]` |
| `lambda`를 새로 써야 함 | 컴프리헨션이 더 읽기 쉬움 |
| 결과를 한 번만 흘려보냄(메모리 절약) | 제너레이터 표현식 `(f(x) for x in xs)` 또는 `map` |

Python 커뮤니티는 대체로 **컴프리헨션을 더 Python답다**고 봅니다. 변수 이름(`price`, `qty`)이 드러나 `o[1] * o[2]`보다 읽기 쉽기 때문입니다.

### `any`와 `all`: 하나라도 / 모두

```python
# any_all.py
stock = {"원두": 12, "우유": 0, "시럽": 5}

print(any(q == 0 for q in stock.values()))        # 하나라도 품절?
print(all(q > 0 for q in stock.values()))         # 모두 재고 있음?
print([name for name, q in stock.items() if q == 0])

print(any([]), all([]))                           # 빈 경우의 결과에 주의


def check(x):
    print("  검사:", x)
    return x > 10


print(any(check(x) for x in [3, 15, 7, 20]))      # 참을 찾자마자 멈춤
```

```text
True
False
['우유']
False True
  검사: 3
  검사: 15
True
```

- `any`는 하나라도 참이면 `True`, `all`은 모두 참이어야 `True`입니다.
- 빈 이터러블이면 `any`는 `False`, `all`은 `True`입니다("모두 참이다"를 깨는 반례가 없으므로). 빈 목록을 "모두 통과"로 처리해도 되는지 업무에 맞게 판단해야 합니다.
- 제너레이터 표현식과 함께 쓰면 답이 정해지는 순간 멈춥니다. 마지막 예에서 15를 만나자 7과 20은 검사하지 않았습니다.

### `functools.reduce`: 하나로 접기

`reduce(함수, 이터러블, 초기값)`은 원소를 앞에서부터 차례로 **두 개씩 합쳐 하나로 접습니다.**

```python
# reduce_demo.py
from functools import reduce

prices = [4500, 5000, 4800]
print(reduce(lambda acc, p: acc + p, prices, 0))     # ((0+4500)+5000)+4800
print(sum(prices))                                   # 같은 일은 sum이 더 명확

# 딕셔너리 여러 개를 하나로 합치기
configs = [{"tax": 0.1}, {"currency": "원"}, {"tax": 0.0}]
merged = reduce(lambda a, b: a | b, configs, {})     # dict | 는 3.9+
print(merged)

# 여러 할인 규칙을 차례로 적용
rules = [lambda p: p - 500, lambda p: round(p * 0.9), lambda p: max(p, 1000)]
print(reduce(lambda price, rule: rule(price), rules, 5000))
```

```text
14300
14300
{'tax': 0.0, 'currency': '원'}
4050
```

```mermaid
flowchart LR
  i["초기값 0"] --> s1["0 + 4500 = 4500"]
  s1 --> s2["4500 + 5000 = 9500"]
  s2 --> s3["9500 + 4800 = 14300"]
  s3 --> r["결과 14300"]
```

`reduce`는 누적값(`acc`)과 다음 원소를 받아 새 누적값을 돌려주는 함수를 반복 적용합니다. 강력하지만 읽기 어려워서, 합계는 `sum`, 최댓값은 `max`, 곱은 `math.prod`, 문자열 잇기는 `"".join`처럼 **전용 함수가 있으면 그것을 씁니다.** 초기값을 꼭 주는 습관도 중요합니다. 초기값 없이 빈 리스트를 넣으면 `TypeError`가 납니다(아래 "자주 하는 실수 3").

### `functools.partial`: 인수 일부를 미리 채운 함수

`partial(함수, 인수...)`은 일부 인수를 고정한 **새 함수**를 만듭니다.

```python
# partial_demo.py
from functools import partial


def price_with(rate, price):
    return round(price * (1 + rate))


with_vat = partial(price_with, 0.1)          # rate=0.1 고정
duty_free = partial(price_with, 0.0)
print(with_vat(4500), duty_free(4500))
print(list(map(with_vat, [4500, 5000])))

to_int_base2 = partial(int, base=2)          # 키워드 인수 고정
print(to_int_base2("1010"))

print_csv = partial(print, sep=",")
print_csv("라테", 5000, 2)
```

```text
4950 4500
[4950, 5500]
10
라테,5000,2
```

`map`, `sorted(key=...)`, 콜백처럼 "인수 하나를 받는 함수"가 필요한 곳에 여러 인수 함수를 맞춰 넣을 때 씁니다. `lambda p: price_with(0.1, p)`와 같지만, 의도가 더 분명하고 디버깅할 때 원래 함수 정보가 남습니다.

### `functools.lru_cache`와 `cache`

[데코레이터](./02-decorator)에서 직접 만들어 본 메모이제이션을 표준 라이브러리가 제공합니다.

```python
# cache_demo.py
import time
from functools import cache, lru_cache


@lru_cache(maxsize=256)                   # 최근 256개 결과만 기억 (오래된 것부터 버림)
def menu_detail(menu_id):
    time.sleep(0.1)                       # 느린 조회를 흉내
    return {"id": menu_id, "name": f"메뉴{menu_id}"}


start = time.perf_counter()
for _ in range(3):
    menu_detail(7)
print(f"3번 호출: {time.perf_counter() - start:.2f}초")
print(menu_detail.cache_info())
menu_detail.cache_clear()                 # 캐시 비우기
print(menu_detail.cache_info())


@cache                                    # 3.9+, 크기 제한 없음 = lru_cache(maxsize=None)
def ways(n):
    """계단을 1칸 또는 2칸씩 오르는 방법 수"""
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)


print(ways(100))
```

```text
3번 호출: 0.10초
CacheInfo(hits=2, misses=1, maxsize=256, currsize=1)
CacheInfo(hits=0, misses=0, maxsize=256, currsize=0)
573147844013817084101
```

- `lru_cache`의 LRU는 Least Recently Used(가장 오래 쓰지 않은 것부터 버림)의 줄임입니다. `maxsize`로 기억할 개수를 정합니다.
- `cache`(3.9+)는 크기 제한 없이 모두 기억합니다. 인수 종류가 한정된 함수에 씁니다. 종류가 끝없이 늘어나는 함수에 쓰면 메모리가 계속 늘어납니다.
- `cache_info()`로 적중(hits)·실패(misses) 횟수를 보고, `cache_clear()`로 비웁니다.
- 걸린 시간은 실행 환경마다 다르지만, 첫 호출만 느리고 나머지는 거의 0초입니다.

::: warning 캐시를 쓰면 안 되는 함수
현재 시각, 난수, 파일·DB 내용처럼 **같은 인수에도 결과가 바뀌는** 함수에 캐시를 쓰면 옛 결과가 계속 나옵니다. 그리고 캐시가 돌려주는 객체는 매번 **같은 객체**입니다. 위 `menu_detail(7)`이 돌려준 딕셔너리를 바깥에서 고치면 캐시 안의 값도 바뀌므로, 캐시된 결과는 고치지 않습니다.
:::

### `operator`: 자주 쓰는 lambda를 대신하는 함수

`lambda item: item[1]`, `lambda m: m.price`처럼 자주 쓰는 모양은 `operator` 모듈에 준비되어 있습니다.

```python
# operator_demo.py
from dataclasses import dataclass
from operator import attrgetter, itemgetter, mul
from functools import reduce

menu = [("라테", 5000), ("녹차", 4800), ("아메리카노", 4500)]
print(sorted(menu, key=itemgetter(1)))            # lambda x: x[1]
print(list(map(itemgetter(0), menu)))

rows = [{"name": "라테", "price": 5000, "qty": 2}, {"name": "녹차", "price": 4800, "qty": 1}]
print(sorted(rows, key=itemgetter("price")))
get_pair = itemgetter("name", "qty")              # 여러 개면 튜플로
print([get_pair(r) for r in rows])


@dataclass
class Item:
    name: str
    price: int


items = [Item("라테", 5000), Item("스콘", 3800)]
print(min(items, key=attrgetter("price")))        # lambda x: x.price
print(reduce(mul, [2, 3, 4], 1))                  # lambda a, b: a * b
```

```text
[('아메리카노', 4500), ('녹차', 4800), ('라테', 5000)]
['라테', '녹차', '아메리카노']
[{'name': '녹차', 'price': 4800, 'qty': 1}, {'name': '라테', 'price': 5000, 'qty': 2}]
[('라테', 2), ('녹차', 1)]
Item(name='스콘', price=3800)
24
```

`itemgetter`, `attrgetter`는 `lambda`보다 짧고 의도가 분명하며 조금 더 빠릅니다.

### `itertools`: 반복을 위한 부품 상자

`itertools`는 이터레이터를 만들고 조합하는 함수 모음입니다. 모두 **지연 평가 이터레이터**를 돌려주므로 큰 데이터나 무한 수열에도 씁니다.

#### `chain`: 여러 이터러블을 하나로 잇기

```python
# it_chain.py
from itertools import chain

coffee = ["아메리카노", "라테"]
tea = ("녹차", "얼그레이")
dessert = {"스콘"}

print(list(chain(coffee, tea, dessert)))

nested = [["라테", "모카"], ["녹차"], [], ["스콘", "쿠키"]]
print(list(chain.from_iterable(nested)))          # 한 단계 평평하게
```

```text
['아메리카노', '라테', '녹차', '얼그레이', '스콘']
['라테', '모카', '녹차', '스콘', '쿠키']
```

`coffee + list(tea) + list(dessert)`처럼 새 리스트를 만들지 않고 차례로 꺼내기만 합니다. 리스트의 리스트를 한 단계 펼칠 때는 `chain.from_iterable`을 씁니다.

#### `islice`: 이터레이터를 앞에서부터 자르기

이터레이터와 제너레이터는 `[0:5]` 슬라이싱이 안 됩니다. `islice(이터러블, 끝)` 또는 `islice(이터러블, 시작, 끝, 간격)`을 씁니다.

```python
# it_islice.py
from itertools import count, islice

ids = (f"ORD-{n:04d}" for n in count(1))          # count(1): 1, 2, 3, ... 무한
print(list(islice(ids, 3)))                       # 처음 3개
print(list(islice(ids, 2)))                       # 이어서 2개 (이터레이터는 위치를 기억)

print(list(islice(range(100), 10, 20, 3)))

with open("menu_list.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(f"메뉴{i}" for i in range(1, 1001)))
with open("menu_list.txt", encoding="utf-8") as f:
    for line in islice(f, 3):                     # 큰 파일의 앞 3줄만 보기
        print(line.rstrip())
```

```text
['ORD-0001', 'ORD-0002', 'ORD-0003']
['ORD-0004', 'ORD-0005']
[10, 13, 16, 19]
메뉴1
메뉴2
메뉴3
```

큰 로그 파일의 앞부분만 확인할 때, 무한 제너레이터에서 몇 개만 꺼낼 때 유용합니다. `count(시작)`은 끝없이 증가하는 수를 내주는 이터레이터입니다.

#### `groupby`: 연속한 같은 키끼리 묶기

`groupby(이터러블, key=함수)`는 **이웃한** 원소 중 키가 같은 것끼리 묶어 `(키, 그룹 이터레이터)`를 내줍니다.

```python
# it_groupby.py
from itertools import groupby
from operator import itemgetter

sales = [
    ("커피", "라테", 2), ("차", "녹차", 1), ("커피", "아메리카노", 3),
    ("디저트", "스콘", 1), ("차", "얼그레이", 2), ("커피", "모카", 1),
]

print("정렬 없이:")
for cat, group in groupby(sales, key=itemgetter(0)):
    print(" ", cat, [g[1] for g in group])

print("정렬 후:")
sales_sorted = sorted(sales, key=itemgetter(0))
for cat, group in groupby(sales_sorted, key=itemgetter(0)):
    rows = list(group)
    print(" ", cat, [r[1] for r in rows], "합계", sum(r[2] for r in rows))
```

```text
정렬 없이:
  커피 ['라테']
  차 ['녹차']
  커피 ['아메리카노']
  디저트 ['스콘']
  차 ['얼그레이']
  커피 ['모카']
정렬 후:
  디저트 ['스콘'] 합계 1
  차 ['녹차', '얼그레이'] 합계 3
  커피 ['라테', '아메리카노', '모카'] 합계 6
```

**`groupby`는 연속한 것만 묶습니다.** 정렬하지 않으면 "커피"가 세 번 따로 나옵니다. 반드시 **같은 키로 먼저 정렬**한 뒤 씁니다. 또 각 그룹은 이터레이터라, 다음 그룹으로 넘어가면 사라지니 필요하면 `list(group)`으로 받아 둡니다. 정렬이 부담스럽거나 순서가 상관없다면 [`defaultdict(list)`](../part3-collections/07-collections)로 묶는 편이 단순합니다.

#### `product`: 모든 조합

```python
# it_product.py
from itertools import product, permutations, combinations

sizes = ["Tall", "Grande"]
temps = ["HOT", "ICE"]
menus = ["라테", "모카"]

for m, s, t in product(menus, sizes, temps):          # 중첩 for 3개와 같음
    print(m, s, t)
print(len(list(product(menus, sizes, temps))))

print(list(product([0, 1], repeat=3))[:4])            # 같은 것을 여러 번
print(list(combinations(["김하나", "이두리", "박세나"], 2)))   # 순서 없는 2명 조합
print(len(list(permutations("ABC"))))                 # 순서 있는 나열
```

```text
라테 Tall HOT
라테 Tall ICE
라테 Grande HOT
라테 Grande ICE
모카 Tall HOT
모카 Tall ICE
모카 Grande HOT
모카 Grande ICE
8
[(0, 0, 0), (0, 0, 1), (0, 1, 0), (0, 1, 1)]
[('김하나', '이두리'), ('김하나', '박세나'), ('이두리', '박세나')]
6
```

`product(a, b, c)`는 `for x in a: for y in b: for z in c:` 중첩 반복과 같습니다. 옵션 조합 표, 테스트 입력 조합을 만들 때 씁니다. 함께 쓰는 `combinations`(조합), `permutations`(순열)도 알아 둡니다. 조합 수는 금방 커지므로 결과 개수를 먼저 계산해 봅니다.

#### `batched`: n개씩 묶기 (3.12+)

```python
# it_batched.py
from itertools import batched

order_ids = [f"ORD-{n}" for n in range(1, 11)]
for batch in batched(order_ids, 4):              # 4개씩 튜플로
    print(batch)

print(list(batched("한빛카페입니다", 3)))
```

```text
('ORD-1', 'ORD-2', 'ORD-3', 'ORD-4')
('ORD-5', 'ORD-6', 'ORD-7', 'ORD-8')
('ORD-9', 'ORD-10')
[('한', '빛', '카'), ('페', '입', '니'), ('다',)]
```

`batched`는 Python 3.12에 추가되었습니다. API에 한 번에 100건씩 보내기, DB에 1000행씩 넣기처럼 **묶음 처리**에 씁니다. 마지막 묶음은 개수가 모자랄 수 있습니다. 3.11 이하에서는 [이터레이터와 제너레이터](./01-iterator-generator)의 직접 해 보기 문제 3처럼 직접 만들거나 `islice`로 구현합니다. (Python 3.13부터는 `batched(..., strict=True)`로 마지막 묶음이 모자라면 오류를 내게 할 수도 있습니다.)

#### `accumulate`, `pairwise`: 누적과 이웃 쌍

```python
# it_accumulate.py
from itertools import accumulate, pairwise
import operator

daily = [120000, 95000, 143000, 88000, 156000]
print(list(accumulate(daily)))                       # 누적 합계
print(list(accumulate(daily, max)))                  # 지금까지의 최고 매출
print(list(accumulate([1, 2, 3, 4], operator.mul)))  # 누적 곱

for prev, cur in pairwise(daily):                    # 3.10+: (1,2), (2,3), ...
    diff = cur - prev
    print(f"{prev:,} → {cur:,} ({diff:+,})")
```

```text
[120000, 215000, 358000, 446000, 602000]
[120000, 120000, 143000, 143000, 156000]
[1, 2, 6, 24]
120,000 → 95,000 (-25,000)
95,000 → 143,000 (+48,000)
143,000 → 88,000 (-55,000)
88,000 → 156,000 (+68,000)
```

- `accumulate`는 `reduce`의 중간 결과를 모두 내줍니다(누적 매출, 잔고 변화).
- `pairwise`(3.10+)는 이웃한 두 원소의 쌍을 내줍니다. 전날 대비 증감 같은 계산에 씁니다.

### 함수형 도구로 만든 작은 보고서

```python
# report.py
from functools import reduce
from itertools import groupby, islice
from operator import itemgetter

sales = [
    ("2026-11-28", "라테", 5000, 12), ("2026-11-28", "녹차", 4800, 5),
    ("2026-11-29", "라테", 5000, 15), ("2026-11-29", "스콘", 3800, 9),
    ("2026-11-30", "라테", 5000, 10), ("2026-11-30", "녹차", 4800, 0),
    ("2026-11-30", "스콘", 3800, 7),
]

valid = [row for row in sales if row[3] > 0]                     # 판매 0건 제외
amount = lambda row: row[2] * row[3]

print("일별 매출")
for day, rows in groupby(valid, key=itemgetter(0)):              # 날짜순으로 이미 정렬됨
    print(f"  {day}: {sum(map(amount, rows)):,}원")

by_menu = {}
for menu, rows in groupby(sorted(valid, key=itemgetter(1)), key=itemgetter(1)):
    by_menu[menu] = sum(map(amount, rows))
top = sorted(by_menu.items(), key=itemgetter(1), reverse=True)
print("메뉴 순위 상위 2개:", list(islice(top, 2)))
print("전체:", f"{reduce(lambda a, r: a + amount(r), valid, 0):,}원")
print("모든 날 라테가 팔렸나:", all(any(r[1] == "라테" for r in rows) for _, rows in groupby(valid, key=itemgetter(0))))
```

```text
일별 매출
  2026-11-28: 84,000원
  2026-11-29: 109,200원
  2026-11-30: 76,600원
메뉴 순위 상위 2개: [('라테', 185000), ('스콘', 60800)]
전체: 269,800원
모든 날 라테가 팔렸나: True
```

실무에서 이 정도 표 계산은 [pandas](../part10-practice/04-pandas)로 하기도 하지만, 표준 라이브러리만으로도 충분히 정확하게 처리할 수 있습니다. 다만 마지막 줄처럼 한 줄에 너무 많이 넣으면 읽기 어려워지므로, 실제 코드에서는 중간 결과에 이름을 붙여 나눠 씁니다.

## 자주 하는 실수

### 1. `map`·`filter` 결과를 리스트처럼 썼다

```python
# mistake_map_index.py
prices = map(int, ["4500", "5000"])
print(prices[0])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_map_index.py", line 3, in <module>
    print(prices[0])
          ~~~~~~^^^
TypeError: 'map' object is not subscriptable
```

**원인**: `map`·`filter`의 결과는 이터레이터라 인덱스·`len()`이 없고 한 번만 쓸 수 있습니다(Python 2에서는 리스트였기 때문에 옛 자료를 보고 헷갈리기 쉽습니다).

**해결**: `list(map(...))`로 바꾸거나 처음부터 리스트 컴프리헨션을 씁니다.

### 2. 정렬하지 않고 `groupby`를 썼다

앞의 `it_groupby.py` "정렬 없이" 출력처럼 같은 키가 여러 그룹으로 쪼개집니다. 오류가 나지 않아 집계가 조용히 틀립니다.

**원인**: `groupby`는 이웃한 원소만 비교합니다.

**해결**: `sorted(data, key=같은_키_함수)` 뒤에 `groupby(..., key=같은_키_함수)`. 두 곳의 키 함수가 같아야 합니다.

### 3. 빈 이터러블에 초기값 없는 `reduce`를 썼다

```python
# mistake_reduce_empty.py
from functools import reduce

today_sales = []
print(reduce(lambda a, b: a + b, today_sales))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_reduce_empty.py", line 5, in <module>
    print(reduce(lambda a, b: a + b, today_sales))
          ~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: reduce() of empty iterable with no initial value
```

**원인**: 초기값이 없으면 첫 원소를 초기값으로 쓰는데, 원소가 하나도 없습니다.

**해결**: 초기값을 줍니다. `reduce(lambda a, b: a + b, today_sales, 0)`. 합계라면 `sum(today_sales)`가 빈 리스트에서 0을 돌려주므로 더 좋습니다.

### 4. 반복문 안에서 `lambda`가 변수를 늦게 읽었다

```python
# mistake_late_binding.py
discounts = []
for rate in [0.1, 0.2, 0.3]:
    discounts.append(lambda price: round(price * (1 - rate)))

print([f(10000) for f in discounts])
```

```text
[7000, 7000, 7000]
```

**원인**: `lambda`(클로저)는 `rate`의 **값**이 아니라 **변수**를 기억합니다. 람다를 부르는 시점에는 반복이 끝나 `rate`가 0.3이라, 세 함수 모두 30% 할인을 합니다(늦은 바인딩, late binding).

**해결**: 기본값으로 그 순간의 값을 붙잡거나(`lambda price, rate=rate: ...`), `partial`을 씁니다.

```python
# mistake_late_binding_fix.py
from functools import partial


def apply_rate(rate, price):
    return round(price * (1 - rate))


fixed1 = [lambda price, rate=rate: round(price * (1 - rate)) for rate in [0.1, 0.2, 0.3]]
fixed2 = [partial(apply_rate, rate) for rate in [0.1, 0.2, 0.3]]
print([f(10000) for f in fixed1])
print([f(10000) for f in fixed2])
```

```text
[9000, 8000, 7000]
[9000, 8000, 7000]
```

## 직접 해 보기

### 문제 1 ⭐ map과 filter

`["  라테", "", "녹차 ", "  ", "스콘"]`에서 앞뒤 공백을 지우고 빈 문자열을 뺀 리스트를 `map`과 `filter`로 만들고, 같은 결과를 컴프리헨션으로도 만드세요.

::: details 정답 보기
```python
# ex1_clean.py
raw = ["  라테", "", "녹차 ", "  ", "스콘"]

a = list(filter(None, map(str.strip, raw)))
b = [s.strip() for s in raw if s.strip()]
print(a)
print(b)
```

```text
['라테', '녹차', '스콘']
['라테', '녹차', '스콘']
```
:::

### 문제 2 ⭐ any와 all

학생 점수 `{"김하나": 82, "이두리": 59, "박세나": 95}`에서 "한 명이라도 60점 미만인가", "모두 50점 이상인가"를 `any`/`all`로 판정하세요.

::: details 정답 보기
```python
# ex2_scores.py
scores = {"김하나": 82, "이두리": 59, "박세나": 95}
print(any(s < 60 for s in scores.values()))
print(all(s >= 50 for s in scores.values()))
```

```text
True
True
```
:::

### 문제 3 ⭐⭐ partial로 단위 변환

`convert(value, factor, unit)`이 `f"{value * factor:.1f}{unit}"`을 돌려주게 만들고, `partial`로 `km_to_mile`(factor 0.621371, unit "mi")과 `kg_to_lb`(factor 2.20462, unit "lb")를 만드세요. 키워드 인수로 고정합니다.

::: details 정답 보기
```python
# ex3_partial.py
from functools import partial


def convert(value, factor, unit):
    return f"{value * factor:.1f}{unit}"


km_to_mile = partial(convert, factor=0.621371, unit="mi")
kg_to_lb = partial(convert, factor=2.20462, unit="lb")
print(km_to_mile(42.195), kg_to_lb(70))
print(list(map(km_to_mile, [5, 10])))
```

```text
26.2mi 154.3lb
['3.1mi', '6.2mi']
```
:::

### 문제 4 ⭐⭐ 카테고리별 집계

`[("커피", 5000), ("차", 4800), ("커피", 4500), ("디저트", 3800), ("차", 5200)]`를 `sorted` + `groupby`로 카테고리별 합계 딕셔너리로 만드세요.

::: details 정답 보기
```python
# ex4_group.py
from itertools import groupby
from operator import itemgetter

items = [("커피", 5000), ("차", 4800), ("커피", 4500), ("디저트", 3800), ("차", 5200)]
key = itemgetter(0)
totals = {cat: sum(price for _, price in grp) for cat, grp in groupby(sorted(items, key=key), key=key)}
print(totals)
```

```text
{'디저트': 3800, '차': 10000, '커피': 9500}
```
:::

### 문제 5 ⭐⭐⭐ 묶음 전송과 옵션 조합

1. 주문 번호 `1`~`23`을 `batched`(3.12+)로 5개씩 나눠 `"묶음 1: (1, 2, 3, 4, 5)"`처럼 출력하세요(`enumerate` 사용).
2. 메뉴 `["라테", "모카"]`, 사이즈 `["Tall", "Grande"]`, 옵션 `["기본", "샷 추가"]`의 모든 조합 수를 `product`로 구하고, 그중 `"샷 추가"`가 들어간 조합만 `islice`로 앞 3개 출력하세요.

::: details 정답 보기
```python
# ex5_batch_product.py
from itertools import batched, islice, product

for i, batch in enumerate(batched(range(1, 24), 5), start=1):
    print(f"묶음 {i}: {batch}")

combos = product(["라테", "모카"], ["Tall", "Grande"], ["기본", "샷 추가"])
all_combos = list(combos)
print("조합 수:", len(all_combos))
with_shot = (c for c in all_combos if c[2] == "샷 추가")
for c in islice(with_shot, 3):
    print(c)
```

```text
묶음 1: (1, 2, 3, 4, 5)
묶음 2: (6, 7, 8, 9, 10)
묶음 3: (11, 12, 13, 14, 15)
묶음 4: (16, 17, 18, 19, 20)
묶음 5: (21, 22, 23)
조합 수: 8
('라테', 'Tall', '샷 추가')
('라테', 'Grande', '샷 추가')
('모카', 'Tall', '샷 추가')
```
:::

## 확인 퀴즈

1. `map(int, ["1", "2"])`의 결과를 `print`하면 왜 숫자가 보이지 않습니까?
2. `lambda`를 변수에 넣어 이름을 붙이는 대신 무엇을 쓰는 것이 권장됩니까?
3. `all([])`의 결과는?
4. `groupby`를 쓰기 전에 꼭 해야 할 일은?
5. 같은 인수에도 결과가 달라지는 함수에 `lru_cache`를 쓰면 어떤 문제가 생깁니까?

::: details 정답 보기
1. 결과가 아직 계산하지 않은 이터레이터(`map` 객체)이기 때문입니다. `list()`로 감싸야 합니다.
2. `def`로 정의한 함수.
3. `True`.
4. 묶을 키와 같은 키로 정렬하기.
5. 처음 계산한 옛 결과가 계속 돌아옵니다.
:::

## 정리

- `map`은 모든 원소 변환, `filter`는 선별이며 결과는 이터레이터입니다. `lambda`가 필요하면 컴프리헨션이 더 읽기 쉽습니다.
- `any`/`all`은 참을 찾거나 거짓을 찾는 순간 멈추며, 빈 경우 각각 `False`/`True`입니다.
- `reduce`는 하나로 접기(초기값 필수), `partial`은 인수 일부 고정, `lru_cache`/`cache`는 결과 기억입니다.
- `itemgetter`/`attrgetter`는 자주 쓰는 `lambda`를 대신합니다.
- `itertools`의 `chain`(잇기), `islice`(자르기), `groupby`(정렬 후 묶기), `product`(조합), `batched`(3.12+, n개씩), `accumulate`(누적), `pairwise`(3.10+, 이웃 쌍)로 반복을 짧고 정확하게 씁니다.

## 다음 단계

Part 7을 마쳤습니다. 제너레이터 · 데코레이터 · 컨텍스트 매니저 · 타입 힌트 · enum · 함수형 도구까지 중급 문법을 갖췄으니, 이제 여러 일을 동시에 처리하는 스레드 · 프로세스 · asyncio와 정규식 심화로 넘어갑니다. [Part 8. 고급: 동시성과 정규식 심화](../part8-advanced/)로 갑니다.
