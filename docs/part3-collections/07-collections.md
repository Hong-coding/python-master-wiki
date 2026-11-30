---
title: 'collections: Counter · defaultdict · deque · namedtuple'
---

# collections: Counter · defaultdict · deque · namedtuple

<LessonMeta level="초급" :minutes="50" prev="sorted와 list.sort의 차이, key · lambda · 여러 기준 정렬 · 안정 정렬을 배웠습니다." />

## 이번에 배울 것

- 표준 라이브러리 `collections` 모듈이 무엇이고 어떻게 불러오는지
- **`Counter`**: 개수 세기, `most_common()`으로 순위 매기기, 카운터끼리 더하고 빼기
- **`defaultdict`**: 없는 키를 꺼내면 기본값을 자동으로 만들어 주는 딕셔너리(묶기 · 세기)
- **`deque`**: 양쪽 끝에서 빠르게 넣고 빼는 자료구조, `appendleft()` · `popleft()` · `maxlen`
- **`namedtuple`**: 항목에 이름이 붙은 튜플
- **`OrderedDict`**: 순서를 다루는 기능이 더 있는 딕셔너리(간단히)
- 각 도구를 **언제 고르는지**

## 먼저 알아 둘 것

- 리스트 · 튜플 · 딕셔너리 · 집합의 기본([리스트](./01-list), [튜플과 언패킹](./02-tuple-unpacking), [딕셔너리](./03-dict), [집합](./04-set))
- 딕셔너리의 `get()` · `setdefault()`와 `KeyError`([딕셔너리: 키로 찾는 자료](./03-dict))
- `key=`와 `lambda`([정렬: sorted · key · lambda](./06-sorting))
- `import`는 Part 5에서 자세히 배웁니다. 지금은 "`from 모듈 import 이름`이라고 쓰면 그 모듈의 도구를 꺼내 쓸 수 있다"는 것만 알면 됩니다.

## 비유로 이해하기

한빛 카페에 기본 그릇(리스트 · 딕셔너리 · 튜플)만 있다고 해 봅시다. 그릇만으로도 모든 일을 할 수 있지만, 일마다 손이 많이 갑니다. `collections`는 **특정 일에 맞게 개조한 전용 그릇 세트**입니다.

| 도구 | 비유 | 기본 그릇으로 하면 |
|---|---|---|
| `Counter` | 주문이 들어올 때마다 메뉴별로 숫자가 올라가는 **집계판** | 딕셔너리에 "있으면 +1, 없으면 1" 코드를 매번 작성 |
| `defaultdict` | 이름표를 붙이는 순간 **빈 바구니가 저절로 놓이는** 선반 | "키가 없으면 빈 리스트부터 넣기" 코드를 매번 작성 |
| `deque` | 앞뒤 양쪽 문이 다 열리는 **대기 줄** | 리스트 맨 앞에서 빼면 뒤 사람이 전부 한 칸씩 이동(느림) |
| `namedtuple` | 칸마다 **이름표가 붙은** 도시락 통 | 튜플의 `[0]`, `[1]`이 무엇인지 기억해야 함 |
| `OrderedDict` | 순서를 바꾸는 손잡이가 달린 서류함 | 순서 이동 기능이 없음 |

## 개념 설명

### collections 모듈 불러오기

`collections`는 Python을 설치하면 함께 들어 있는 **표준 라이브러리**입니다. 따로 설치하지 않고 불러오기만 하면 됩니다.

```python
from collections import Counter, defaultdict, deque, namedtuple, OrderedDict
```

필요한 것만 골라서 불러와도 됩니다. 이 레슨의 예제는 각 절에서 쓰는 것만 불러옵니다.

```mermaid
flowchart TD
  start{"무엇을 하려나요?"}
  start -->|"개수 세기 · 순위"| c["Counter"]
  start -->|"키별로 묶기<br/>(없는 키 자동 생성)"| dd["defaultdict"]
  start -->|"앞뒤에서 넣고 빼기<br/>최근 N개만 보관"| dq["deque"]
  start -->|"튜플 항목에 이름 붙이기"| nt["namedtuple"]
  start -->|"딕셔너리 순서를<br/>앞뒤로 옮기기"| od["OrderedDict"]
```

하려는 일에 따라 도구를 고릅니다. 개수를 세면 `Counter`, 키별로 묶으면 `defaultdict`, 양쪽에서 넣고 빼면 `deque`, 튜플 항목에 이름을 붙이면 `namedtuple`, 딕셔너리 순서를 옮기면 `OrderedDict`입니다.

### Counter: 개수를 세는 딕셔너리

주문 목록에서 메뉴별로 몇 잔씩 팔렸는지 세어 봅니다.

```python
>>> from collections import Counter
>>> orders = ["라떼", "모카", "라떼", "아메리카노", "모카", "라떼"]
>>> c = Counter(orders)
>>> c
Counter({'라떼': 3, '모카': 2, '아메리카노': 1})
```

반복 가능한 것을 `Counter()`에 넣으면, 각 값이 **몇 번 나왔는지** 세어 `{값: 개수}` 모양으로 담습니다. 출력은 개수가 많은 순서로 보여 줍니다.

`Counter`는 딕셔너리의 한 종류라서 대괄호로 개수를 꺼냅니다. **없는 값을 꺼내도 `KeyError`가 나지 않고 0**이 나옵니다.

```python
>>> c["라떼"]
3
>>> c["녹차"]
0
>>> isinstance(c, dict)
True
```

`isinstance(c, dict)`가 `True`이므로 `keys()`, `values()`, `items()`, `for` 반복처럼 딕셔너리에서 하던 것은 모두 됩니다.

문자열을 넣으면 **글자**를 셉니다.

```python
>>> Counter("banana")
Counter({'a': 3, 'n': 2, 'b': 1})
```

### most_common(): 많이 나온 순서로

`most_common(n)`은 개수가 많은 순서로 `(값, 개수)` 튜플을 **n개** 돌려줍니다. 인수를 생략하면 전부 돌려줍니다.

```python
>>> c.most_common(2)
[('라떼', 3), ('모카', 2)]
>>> c.most_common()[0]
('라떼', 3)
```

지난 레슨에서 `sorted(sales.items(), key=lambda kv: kv[1], reverse=True)`로 만들던 순위표가 `most_common()` 한 번으로 끝납니다. 개수가 같으면 **처음 나온 순서**를 유지합니다.

### Counter 늘리기와 합계

개수를 직접 더하거나, `update()`로 여러 값을 한꺼번에 더할 수 있습니다.

```python
>>> c["녹차"] += 2
>>> c
Counter({'라떼': 3, '모카': 2, '녹차': 2, '아메리카노': 1})
>>> c.update(["모카", "모카"])
>>> c
Counter({'모카': 4, '라떼': 3, '녹차': 2, '아메리카노': 1})
```

- `c["녹차"] += 2`: 일반 딕셔너리라면 `"녹차"` 키가 없어서 `KeyError`가 났겠지만, `Counter`는 없는 키를 0으로 보므로 `0 + 2`가 됩니다.
- `update(반복 가능한 것)`: 들어 있는 값마다 1씩 더합니다. 일반 딕셔너리의 `update()`는 값을 **덮어쓰지만**, `Counter`의 `update()`는 **더합니다.**

전체 개수의 합은 `total()`로 구합니다.

```python
>>> c.total()
10
>>> sum(c.values())
10
```

`total()`은 **Python 3.10부터** 있는 메서드입니다. 그 이전 버전에서는 `sum(c.values())`를 씁니다.

`elements()`는 개수만큼 값을 반복해서 돌려줍니다.

```python
>>> list(c.elements())[:5]
['라떼', '라떼', '라떼', '모카', '모카']
```

### Counter끼리 더하고 빼기

월요일과 화요일 판매량처럼 두 집계를 합치거나 비교할 때 `+`, `-`를 씁니다.

```python
>>> a = Counter(라떼=3, 모카=1)
>>> b = Counter(라떼=1, 모카=4, 녹차=2)
>>> a + b
Counter({'모카': 5, '라떼': 4, '녹차': 2})
>>> a - b
Counter({'라떼': 2})
>>> b - a
Counter({'모카': 3, '녹차': 2})
```

- `a + b`: 같은 키끼리 개수를 더합니다.
- `a - b`: 같은 키끼리 뺀 뒤, **0 이하가 된 항목은 빼 버립니다.** `모카`는 1 - 4 = -3이라 결과에 없습니다. "a가 b보다 얼마나 더 많은가"를 구하는 셈입니다.
- `Counter(라떼=3, 모카=1)`처럼 키워드 인수로 만들 수도 있습니다. 파이썬 3에서는 한글 이름도 키워드로 쓸 수 있습니다.

### 실전 예: 리뷰에서 많이 나온 단어

```python
# word_count.py
from collections import Counter

reviews = [
    "라떼 맛있어요 라떼 최고",
    "모카 달아요",
    "라떼 부드러워요 모카도 좋아요",
]
words = Counter()
for line in reviews:
    words.update(line.split())

for word, n in words.most_common(3):
    print(f"{word}: {n}번")
```

```text
라떼: 3번
맛있어요: 1번
최고: 1번
```

빈 `Counter()`를 만들고, 리뷰 한 줄마다 `split()`으로 단어를 나눠 `update()`로 더했습니다. `맛있어요`와 `최고`는 둘 다 1번인데, 1번 나온 단어 중 **먼저 등장한 순서**대로 나왔습니다. `모카`와 `모카도`는 글자가 달라 다른 단어로 셉니다. 한국어는 조사가 붙어서 단순한 `split()`만으로는 정확한 단어 세기가 어렵다는 점도 기억해 둡니다.

### defaultdict: 없는 키에 기본값을 만들어 주는 딕셔너리

사람별로 주문한 메뉴를 묶어 봅니다. 일반 딕셔너리로는 "키가 없으면 빈 리스트부터 넣는" 코드가 필요합니다. 세 가지 방법을 비교합니다.

```python
# dict_vs.py
orders = [("김하나", "라떼"), ("이두리", "모카"), ("김하나", "녹차")]

# 1) 일반 dict: 키가 있는지 직접 확인
d1 = {}
for name, menu in orders:
    if name not in d1:
        d1[name] = []
    d1[name].append(menu)

# 2) dict.setdefault: 없으면 기본값을 넣고 그 값을 돌려준다
d2 = {}
for name, menu in orders:
    d2.setdefault(name, []).append(menu)

# 3) defaultdict: 없는 키를 꺼내면 list()로 빈 리스트를 만들어 넣는다
from collections import defaultdict
d3 = defaultdict(list)
for name, menu in orders:
    d3[name].append(menu)

print(d1)
print(d2)
print(dict(d3))
```

```text
{'김하나': ['라떼', '녹차'], '이두리': ['모카']}
{'김하나': ['라떼', '녹차'], '이두리': ['모카']}
{'김하나': ['라떼', '녹차'], '이두리': ['모카']}
```

세 결과는 같습니다. `defaultdict(list)`는 **없는 키를 꺼내는 순간 `list()`를 호출해 빈 리스트를 만들고 그 키에 넣어 둔 뒤** 돌려줍니다. 그래서 곧바로 `.append()`를 할 수 있습니다.

```mermaid
flowchart LR
  get["by_person[name]"] --> q{"키가 있나?"}
  q -->|"있음"| v["저장된 값을 돌려줌"]
  q -->|"없음"| f["기본값 함수 호출<br/>list() → []"]
  f --> s["그 키에 저장"]
  s --> v2["만든 값을 돌려줌"]
```

키가 있으면 일반 딕셔너리처럼 값을 돌려주고, 없으면 기본값 함수를 호출해 값을 만들어 저장한 뒤 돌려줍니다.

### defaultdict에 넘기는 것은 "함수"

`defaultdict(list)`의 `list`는 리스트가 아니라 **리스트를 만드는 함수**입니다. 괄호를 붙이지 않습니다. 인수 없이 호출했을 때 무엇이 나오는지 보면 기본값을 알 수 있습니다.

```python
>>> int()
0
>>> list()
[]
```

| 쓰는 모양 | 기본값 | 쓰는 때 |
|---|---|---|
| `defaultdict(list)` | `[]` | 키별로 여러 값 **묶기** |
| `defaultdict(int)` | `0` | 키별로 **세기 · 합계** |
| `defaultdict(set)` | `set()` | 키별로 **중복 없이** 묶기 |
| `defaultdict(str)` | `""` | 키별로 문자열 이어 붙이기 |
| `defaultdict(lambda: 값)` | 원하는 값 | 위에 없는 기본값 |

여러 예를 실행해 봅니다.

```python
>>> from collections import defaultdict
>>> orders = [("김하나", "라떼"), ("이두리", "모카"), ("김하나", "녹차"), ("이두리", "라떼"), ("박세나", "모카")]
>>> by_person = defaultdict(list)
>>> for name, menu in orders:
...     by_person[name].append(menu)
...
>>> by_person
defaultdict(<class 'list'>, {'김하나': ['라떼', '녹차'], '이두리': ['모카', '라떼'], '박세나': ['모카']})
>>> dict(by_person)
{'김하나': ['라떼', '녹차'], '이두리': ['모카', '라떼'], '박세나': ['모카']}
```

출력 앞부분의 `defaultdict(<class 'list'>, ...)`는 "기본값 함수가 `list`인 defaultdict"라는 뜻입니다. 보기 좋게 출력하거나 다른 곳에 넘길 때는 `dict()`로 감싸 일반 딕셔너리로 바꿉니다.

`defaultdict(int)`로 세기를 할 수도 있습니다.

```python
>>> count = defaultdict(int)
>>> for name, menu in orders:
...     count[menu] += 1
...
>>> count
defaultdict(<class 'int'>, {'라떼': 2, '모카': 2, '녹차': 1})
```

세기만 할 거라면 `Counter`가 `most_common()` 같은 기능까지 있어서 더 편합니다. `defaultdict(int)`는 "개수"가 아니라 **금액 합계**처럼 1이 아닌 값을 더할 때 자연스럽습니다(`total[menu] += price`).

같은 사람이 같은 메뉴를 여러 번 시켜도 **종류만** 모으려면 `set`을 씁니다.

```python
>>> menus_by_person = defaultdict(set)
>>> for name, menu in orders + [("김하나", "라떼"), ("김하나", "라떼")]:
...     menus_by_person[name].add(menu)
...
>>> menus_by_person["김하나"]
{'녹차', '라떼'}
```

기본값이 `0`, `[]` 말고 다른 값이어야 하면 `lambda`로 함수를 만들어 넘깁니다.

```python
>>> d = defaultdict(lambda: "정보 없음")
>>> d["김하나"] = "VIP"
>>> d["이두리"]
'정보 없음'
>>> d
defaultdict(<function <lambda> at 0x000001E700A751C0>, {'김하나': 'VIP', '이두리': '정보 없음'})
```

`0x...`는 메모리 주소라 실행할 때마다 다릅니다.

### defaultdict 주의점: 꺼내기만 해도 키가 생긴다

```python
>>> by_person["최민수"]
[]
>>> by_person
defaultdict(<class 'list'>, {'김하나': ['라떼', '녹차'], '이두리': ['모카', '라떼'], '박세나': ['모카'], '최민수': []})
```

`최민수`의 주문을 **보기만** 했는데 `'최민수': []` 항목이 생겼습니다. 키가 있는지 확인만 하고 싶을 때는 대괄호 대신 `in`이나 `get()`을 씁니다. 이 둘은 키를 만들지 않습니다.

```python
>>> "정다은" in by_person
False
>>> by_person.get("정다은")
```

`get()`은 키가 없으면 `None`을 돌려주는데, REPL은 `None`을 화면에 찍지 않으므로 아무것도 나오지 않았습니다.

### deque: 양쪽 끝에서 넣고 빼는 대기 줄

**deque**(덱, double-ended queue: 양쪽 끝이 열린 큐)는 맨 앞과 맨 뒤 **양쪽에서** 값을 빠르게 넣고 뺄 수 있는 자료구조입니다. 이름은 "덱"이라고 읽습니다.

카페 대기 줄을 만들어 봅니다.

```python
>>> from collections import deque
>>> q = deque(["김하나", "이두리"])
>>> q.append("박세나")
>>> q
deque(['김하나', '이두리', '박세나'])
>>> q.popleft()
'김하나'
>>> q
deque(['이두리', '박세나'])
>>> q.appendleft("VIP 최민수")
>>> q
deque(['VIP 최민수', '이두리', '박세나'])
>>> q.pop()
'박세나'
>>> q
deque(['VIP 최민수', '이두리'])
>>> q[0]
'VIP 최민수'
>>> len(q)
2
```

| 메서드 | 하는 일 | 리스트에서 비슷한 것 |
|---|---|---|
| `append(x)` | 오른쪽(뒤) 끝에 넣기 | `append(x)` |
| `appendleft(x)` | 왼쪽(앞) 끝에 넣기 | `insert(0, x)` (느림) |
| `pop()` | 오른쪽 끝에서 빼기 | `pop()` |
| `popleft()` | 왼쪽 끝에서 빼기 | `pop(0)` (느림) |
| `extend(xs)` | 오른쪽에 여러 개 | `extend(xs)` |
| `extendleft(xs)` | 왼쪽에 하나씩 차례로 | 없음 |
| `rotate(n)` | n칸 오른쪽으로 돌리기(음수면 왼쪽) | 없음 |

```mermaid
flowchart LR
  al["appendleft()"] --> L
  L["왼쪽 끝"] --> pl["popleft()"]
  subgraph dq["deque"]
    L --- m1["이두리"] --- m2["박세나"] --- R["오른쪽 끝"]
  end
  ar["append()"] --> R
  R --> pr["pop()"]
```

deque는 왼쪽 끝과 오른쪽 끝 모두에서 넣고(`appendleft`, `append`) 뺄 수 있습니다(`popleft`, `pop`).

**먼저 온 사람이 먼저 나가는** 구조를 **큐(queue, FIFO: First In First Out)** 라고 합니다. `append()`로 넣고 `popleft()`로 빼면 큐가 됩니다.

### 왜 리스트 대신 deque를 쓸까

리스트의 맨 앞에서 값을 빼면(`pop(0)`), 뒤에 있는 값들이 **전부 한 칸씩 앞으로 이동**해야 합니다. 값이 많을수록 느려집니다. deque는 양쪽 끝을 바로 다룰 수 있게 만들어져 있어서 개수와 상관없이 빠릅니다. 10만 개를 맨 앞에서 하나씩 꺼내는 시간을 비교해 봅니다.

```python
# speed.py
from collections import deque
from timeit import timeit

N = 100_000

def use_list():
    q = list(range(N))
    while q:
        q.pop(0)        # 맨 앞을 꺼낸다

def use_deque():
    q = deque(range(N))
    while q:
        q.popleft()     # 맨 앞을 꺼낸다

print(f"list.pop(0)    : {timeit(use_list, number=1):.3f}초")
print(f"deque.popleft(): {timeit(use_deque, number=1):.3f}초")
```

```text
list.pop(0)    : 4.392초
deque.popleft(): 0.009초
```

`timeit`은 함수를 실행하는 데 걸린 시간을 재는 표준 라이브러리입니다. **시간은 PC 성능과 실행할 때마다 달라지지만**, 몇백 배 차이가 난다는 경향은 같습니다. 맨 앞에서 넣고 빼는 일이 잦으면 deque를 씁니다.

반대로 deque는 **가운데 값을 인덱스로 꺼내는 일**은 리스트보다 느리고, 슬라이싱(`q[0:2]`)은 아예 지원하지 않습니다("자주 하는 실수" 3번). 앞뒤 끝을 주로 다루면 deque, 인덱스로 여기저기 꺼내면 리스트입니다.

### maxlen: 최근 N개만 보관하기

`deque(maxlen=N)`으로 만들면 **최대 N개까지만** 담습니다. 가득 찬 상태에서 오른쪽에 넣으면 왼쪽 끝의 가장 오래된 값이 **저절로 밀려나 사라집니다.** "최근 본 페이지 3개", "최근 로그 100줄"을 유지할 때 씁니다.

```python
>>> recent = deque(maxlen=3)
>>> for page in ["홈", "메뉴", "라떼", "장바구니", "결제"]:
...     recent.append(page)
...     print(list(recent))
...
['홈']
['홈', '메뉴']
['홈', '메뉴', '라떼']
['메뉴', '라떼', '장바구니']
['라떼', '장바구니', '결제']
>>> recent
deque(['라떼', '장바구니', '결제'], maxlen=3)
```

네 번째 `append("장바구니")` 때 이미 3개가 차 있으므로 가장 오래된 `홈`이 빠졌습니다. 반대로 `appendleft()`로 넣으면 오른쪽 끝이 밀려납니다.

### rotate와 extendleft

```python
>>> r = deque([1, 2, 3, 4, 5])
>>> r.rotate(2)
>>> r
deque([4, 5, 1, 2, 3])
>>> r.rotate(-1)
>>> r
deque([5, 1, 2, 3, 4])
>>> r.extend([6, 7])
>>> r.extendleft([0, -1])
>>> r
deque([-1, 0, 5, 1, 2, 3, 4, 6, 7])
```

- `rotate(2)`: 전체를 오른쪽으로 2칸 돌립니다. 오른쪽 끝에서 밀려난 값은 왼쪽으로 들어갑니다. 순서대로 돌아가며 차례를 정하는 일(당번 순서)에 쓸 수 있습니다.
- `extendleft([0, -1])`: 0을 왼쪽에 넣고, 그다음 -1을 왼쪽에 넣으므로 결과는 `-1, 0` 순서입니다. **넣은 순서가 뒤집혀 보이는 점**에 주의합니다.

### namedtuple: 이름이 붙은 튜플

`("라떼", 5000, "M")` 같은 튜플은 `[1]`이 가격인지 크기인지 코드만 보고는 알기 어렵습니다. **namedtuple**은 각 칸에 이름을 붙인 튜플을 만드는 **틀(클래스)** 을 만들어 줍니다.

```python
>>> from collections import namedtuple
>>> Menu = namedtuple("Menu", ["name", "price", "size"])
>>> latte = Menu("라떼", 5000, "M")
>>> latte
Menu(name='라떼', price=5000, size='M')
>>> latte.name
'라떼'
>>> latte.price
5000
```

1. `namedtuple("Menu", ["name", "price", "size"])`: `Menu`라는 이름의 틀을 만듭니다. 첫 인수는 틀 이름(출력에 보이는 이름), 둘째는 칸 이름 목록입니다. 틀 이름과 변수 이름은 보통 같게 짓고, 대문자로 시작합니다.
2. `Menu("라떼", 5000, "M")`: 틀로 실제 값을 만듭니다.
3. `latte.price`처럼 **점(`.`)과 이름**으로 꺼냅니다.

칸 이름은 공백으로 구분한 문자열로 줄 수도 있고, 값을 만들 때 키워드 인수를 써도 됩니다.

```python
>>> Point = namedtuple("Point", "x y")
>>> Point(3, 4)
Point(x=3, y=4)
>>> mocha = Menu(name="모카", price=5500, size="L")
>>> mocha
Menu(name='모카', price=5500, size='L')
```

namedtuple은 **진짜 튜플**이라서 튜플로 하던 일이 모두 됩니다. 인덱스, 언패킹, 비교, 딕셔너리 키로 쓰기 등.

```python
>>> latte[1]
5000
>>> name, price, size = latte
>>> price
5000
>>> isinstance(latte, tuple)
True
```

정렬할 때도 `key=lambda m: m[1]` 대신 `m.price`라고 쓸 수 있어 읽기 좋습니다.

```python
>>> menus = [latte, mocha, Menu("녹차", 4000, "S")]
>>> sorted(menus, key=lambda m: m.price)
[Menu(name='녹차', price=4000, size='S'), Menu(name='라떼', price=5000, size='M'), Menu(name='모카', price=5500, size='L')]
```

### namedtuple의 편의 메서드

이름이 밑줄(`_`)로 시작하는 메서드가 몇 개 있습니다. 칸 이름과 겹치지 않게 일부러 밑줄을 붙인 것이고, 마음 놓고 써도 됩니다.

```python
>>> latte._asdict()
{'name': '라떼', 'price': 5000, 'size': 'M'}
>>> cheaper = latte._replace(price=4500)
>>> cheaper
Menu(name='라떼', price=4500, size='M')
>>> latte
Menu(name='라떼', price=5000, size='M')
>>> Menu._fields
('name', 'price', 'size')
```

- `_asdict()`: 딕셔너리로 바꿉니다. JSON으로 저장할 때 편합니다.
- `_replace(칸=값)`: **일부 칸만 바꾼 새 namedtuple**을 돌려줍니다. 튜플은 바꿀 수 없으므로 원래 `latte`는 그대로입니다.
- `_fields`: 칸 이름 목록입니다.

::: tip namedtuple과 dataclass
값을 바꿀 수 있어야 하거나, 메서드를 붙이고 싶거나, 기본값 · 타입 정보를 깔끔하게 쓰고 싶다면 [dataclass로 짧게 쓰기](../part6-oop/06-dataclass)에서 배울 `dataclass`가 더 알맞습니다. namedtuple은 **바꿀 필요가 없는 작은 기록**(좌표, 한 줄짜리 데이터)에 좋습니다. 타입 힌트를 붙인 `typing.NamedTuple`도 있는데, 타입 힌트를 배운 뒤 [타입 힌트와 mypy](../part7-intermediate/04-type-hints)에서 다시 봅니다.
:::

### OrderedDict: 순서를 다루는 딕셔너리(간단히)

Python 3.7부터 일반 딕셔너리도 **넣은 순서를 기억**합니다. 그래서 예전처럼 "순서를 지키려고" `OrderedDict`를 쓸 일은 거의 없습니다. 지금은 **순서를 옮기는 기능**이 필요할 때 씁니다.

```python
>>> from collections import OrderedDict
>>> od = OrderedDict()
>>> od["라떼"] = 5000
>>> od["모카"] = 5500
>>> od["녹차"] = 4000
>>> od
OrderedDict({'라떼': 5000, '모카': 5500, '녹차': 4000})
>>> od.move_to_end("라떼")
>>> od
OrderedDict({'모카': 5500, '녹차': 4000, '라떼': 5000})
>>> od.move_to_end("녹차", last=False)
>>> od
OrderedDict({'녹차': 4000, '모카': 5500, '라떼': 5000})
>>> od.popitem(last=False)
('녹차', 4000)
>>> od
OrderedDict({'모카': 5500, '라떼': 5000})
```

- `move_to_end(키)`: 그 키를 맨 뒤로 옮깁니다. `last=False`면 맨 앞으로 옮깁니다.
- `popitem(last=False)`: 맨 앞 항목을 꺼냅니다(기본값 `last=True`는 맨 뒤).
- 출력 모양 `OrderedDict({...})`는 **Python 3.12부터**입니다. 3.11 이하에서는 `OrderedDict([('라떼', 5000), ...])`처럼 튜플 리스트 모양으로 찍힙니다.

또 하나의 차이는 **같음 비교**입니다. 일반 딕셔너리는 순서가 달라도 내용이 같으면 같다고 보지만, `OrderedDict`끼리는 순서까지 같아야 같다고 봅니다.

```python
>>> dict(a=1, b=2) == dict(b=2, a=1)
True
>>> OrderedDict(a=1, b=2) == OrderedDict(b=2, a=1)
False
```

"가장 오래 안 쓴 항목부터 버리는 캐시(LRU 캐시)"처럼 순서를 계속 옮겨야 하는 곳에서 쓰입니다. 입문 단계에서는 이름과 용도만 알아 두면 충분합니다.

### 한눈에 비교

| 도구 | 바탕 자료형 | 핵심 기능 | 대표 용도 |
|---|---|---|---|
| `Counter` | dict | 없는 키는 0, `most_common()`, `+` `-` | 개수 세기, 순위 |
| `defaultdict` | dict | 없는 키를 꺼내면 기본값 생성 | 키별로 묶기, 합계 |
| `deque` | (자체) | 양쪽 끝 넣기 · 빼기가 빠름, `maxlen` | 대기열, 최근 N개 |
| `namedtuple` | tuple | 칸에 이름, 점으로 꺼내기 | 바꾸지 않는 작은 기록 |
| `OrderedDict` | dict | `move_to_end()`, 순서까지 비교 | 순서 옮기기, LRU 캐시 |

## 자주 하는 실수

### 1. import 없이 썼다

```python
# err_import.py
orders = ["라떼", "모카", "라떼"]
print(Counter(orders))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_import.py", line 2, in <module>
    print(Counter(orders))
          ^^^^^^^
NameError: name 'Counter' is not defined
```

**원인**: `Counter`는 내장 함수가 아니라 `collections` 모듈 안에 있습니다. 불러오지 않으면 파이썬은 그 이름을 모릅니다.

**해결**: 파일 맨 위에 `from collections import Counter`를 씁니다. 또는 `import collections`로 모듈을 불러온 뒤 `collections.Counter(orders)`처럼 씁니다.

### 2. defaultdict에 함수가 아니라 값을 넘겼다

```python
# err_dd_call.py
from collections import defaultdict
by_person = defaultdict(list())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_dd_call.py", line 2, in <module>
    by_person = defaultdict(list())
TypeError: first argument must be callable or None
```

**원인**: `list()`는 빈 리스트 **값**입니다. defaultdict에는 기본값을 **만드는 함수**(callable, 호출할 수 있는 것)를 넘겨야 합니다. 빈 리스트 하나를 모든 키가 같이 쓰면 안 되기 때문에, 키마다 새 리스트를 만들 수 있도록 함수를 받습니다.

**해결**: 괄호를 뺍니다. `defaultdict(list)`. 특정 값이 기본값이어야 하면 `defaultdict(lambda: 100)`처럼 lambda로 감쌉니다.

### 3. deque를 슬라이싱했다

```python
# err_deque_slice.py
from collections import deque
q = deque(["김하나", "이두리", "박세나"])
print(q[0])
print(q[0:2])
```

```text
김하나
Traceback (most recent call last):
  File "C:\py-practice\err_deque_slice.py", line 4, in <module>
    print(q[0:2])
          ~^^^^^
TypeError: sequence index must be integer, not 'slice'
```

**원인**: deque는 인덱스 하나(`q[0]`)는 되지만 슬라이싱(`q[0:2]`)은 지원하지 않습니다.

**해결**: 앞의 몇 개가 필요하면 리스트로 바꿔 자르거나(`list(q)[:2]`), `itertools.islice(q, 2)`를 씁니다(itertools는 [함수형 도구](../part7-intermediate/06-functional)에서 배웁니다).

### 4. namedtuple의 값을 바꾸려 했다

```python
# err_nt_set.py
from collections import namedtuple
Menu = namedtuple("Menu", ["name", "price"])
latte = Menu("라떼", 5000)
latte.price = 4500
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_nt_set.py", line 4, in <module>
    latte.price = 4500
    ^^^^^^^^^^^
AttributeError: can't set attribute
```

**원인**: namedtuple은 튜플이라 만든 뒤에는 바꿀 수 없습니다(불변).

**해결**: `latte = latte._replace(price=4500)`로 새 값을 만들어 다시 담습니다. 값을 자주 바꿔야 한다면 딕셔너리나 dataclass를 씁니다.

### 5. 문장 문자열을 그대로 Counter에 넣었다

```python
# err_counter_str.py
from collections import Counter
text = "라떼 모카 라떼"
print(Counter(text))
print(Counter(text.split()))
```

```text
Counter({'라': 2, '떼': 2, ' ': 2, '모': 1, '카': 1})
Counter({'라떼': 2, '모카': 1})
```

**원인**: 오류는 나지 않지만 의도와 다릅니다. 문자열은 글자 단위로 반복되므로 `Counter(text)`는 **글자와 공백**을 셉니다.

**해결**: 단어를 세려면 `split()`으로 먼저 단어 리스트를 만들어 넣습니다.

### 6. defaultdict에서 확인만 하려다 키를 만들었다

```python
# err_dd_ghost.py
from collections import defaultdict
stock = defaultdict(int, {"라떼": 3, "모카": 0})
if stock["녹차"] > 0:
    print("녹차 있음")
print(stock)
print(len(stock), "가지 메뉴")
```

```text
defaultdict(<class 'int'>, {'라떼': 3, '모카': 0, '녹차': 0})
3 가지 메뉴
```

**원인**: 오류는 없지만, 재고를 **확인만** 했는데 메뉴에 없던 `녹차`가 0개로 추가되어 메뉴 수가 2에서 3이 되었습니다. `defaultdict(int, {...})`처럼 둘째 인수로 처음 값을 넣어 줄 수 있다는 것도 함께 보세요.

**해결**: 확인할 때는 `stock.get("녹차", 0) > 0` 또는 `"녹차" in stock`을 씁니다.

### 7. 빈 deque에서 꺼냈다

```python
# err_popleft_empty.py
from collections import deque
q = deque()
q.popleft()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_popleft_empty.py", line 3, in <module>
    q.popleft()
    ~~~~~~~~~^^
IndexError: pop from an empty deque
```

**원인**: 꺼낼 값이 없습니다. 리스트의 `pop()`도 같은 상황에서 `IndexError`를 냅니다.

**해결**: `if q:`로 비어 있지 않은지 먼저 확인합니다. 빈 deque는 거짓으로 취급됩니다.

## 직접 해 보기

### 문제 1 ⭐ 인기 투표 1위

신메뉴 투표 결과에서 1위 메뉴와 표 수, 전체 순위를 출력하세요.

```python
votes = ["라떼", "모카", "녹차", "라떼", "라떼", "녹차", "아메리카노", "녹차", "라떼"]
```

::: details 정답 보기
```python
# q1.py
from collections import Counter

votes = ["라떼", "모카", "녹차", "라떼", "라떼", "녹차", "아메리카노", "녹차", "라떼"]
result = Counter(votes)
winner, count = result.most_common(1)[0]
print(f"1위: {winner} ({count}표)")
print("전체 순위:", result.most_common())
```

```text
1위: 라떼 (4표)
전체 순위: [('라떼', 4), ('녹차', 3), ('모카', 1), ('아메리카노', 1)]
```

`most_common(1)`은 튜플 하나를 담은 **리스트**이므로 `[0]`으로 튜플을 꺼낸 뒤 언패킹했습니다.
:::

### 문제 2 ⭐ 성씨별로 묶기

이름 목록을 성(첫 글자)별로 묶어 출력하세요.

```python
names = ["김하나", "이두리", "김세진", "박세나", "이민호", "김도윤"]
```

::: details 정답 보기
```python
# q2.py
from collections import defaultdict

names = ["김하나", "이두리", "김세진", "박세나", "이민호", "김도윤"]
by_family = defaultdict(list)
for name in names:
    by_family[name[0]].append(name)

for family, members in by_family.items():
    print(family, members)
```

```text
김 ['김하나', '김세진', '김도윤']
이 ['이두리', '이민호']
박 ['박세나']
```

성이 처음 나오는 순간 빈 리스트가 만들어지므로 `if` 검사가 필요 없습니다. 성은 처음 나온 순서(김 → 이 → 박)로 출력됩니다.
:::

### 문제 3 ⭐⭐ 최근 3개 평균(이동 평균)

온도 센서 측정값이 하나씩 들어올 때마다 **최근 3개**의 평균을 출력하세요. `deque(maxlen=3)`을 씁니다.

```python
temps = [21.5, 22.0, 23.1, 24.8, 25.0, 26.2, 24.9]
```

::: details 정답 보기
```python
# q3.py
from collections import deque

temps = [21.5, 22.0, 23.1, 24.8, 25.0, 26.2, 24.9]
window = deque(maxlen=3)
for t in temps:
    window.append(t)
    avg = sum(window) / len(window)
    print(f"측정 {t:>4} → 최근 {len(window)}개 평균 {avg:.2f}")
```

```text
측정 21.5 → 최근 1개 평균 21.50
측정 22.0 → 최근 2개 평균 21.75
측정 23.1 → 최근 3개 평균 22.20
측정 24.8 → 최근 3개 평균 23.30
측정 25.0 → 최근 3개 평균 24.30
측정 26.2 → 최근 3개 평균 25.33
측정 24.9 → 최근 3개 평균 25.37
```

처음 두 번은 아직 3개가 차지 않아 있는 만큼의 평균입니다. 4번째부터는 가장 오래된 값이 자동으로 빠집니다. 이렇게 "최근 N개 평균"을 **이동 평균(moving average)** 이라고 합니다.
:::

### 문제 4 ⭐⭐ namedtuple 책 목록

`Book(title, author, price)` namedtuple을 만들어 세 권을 담고, 가장 비싼 책의 제목과 가격, 그리고 모든 책을 10% 할인한 목록을 출력하세요. 원래 목록은 바꾸지 않습니다.

::: details 정답 보기
```python
# q4.py
from collections import namedtuple

Book = namedtuple("Book", ["title", "author", "price"])
books = [
    Book("파이썬 입문", "김하나", 18000),
    Book("자료구조", "이두리", 25000),
    Book("웹 개발", "박세나", 22000),
]
top = max(books, key=lambda b: b.price)
print("가장 비싼 책:", top.title, top.price)
sale = [b._replace(price=int(b.price * 0.9)) for b in books]
for b in sale:
    print(f"{b.title} / {b.author} / {b.price}원")
```

```text
가장 비싼 책: 자료구조 25000
파이썬 입문 / 김하나 / 16200원
자료구조 / 이두리 / 22500원
웹 개발 / 박세나 / 19800원
```

`_replace()`는 새 namedtuple을 돌려주므로 컴프리헨션으로 할인 목록을 새로 만들었습니다. `b.price`처럼 이름으로 꺼내서 `b[2]`보다 뜻이 분명합니다.
:::

### 문제 5 ⭐⭐⭐ 이틀치 판매 비교

월요일 · 화요일 판매 집계를 `Counter`로 만들고 (1) 이틀 합계 순위, (2) 화요일에 더 많이 팔린 메뉴와 차이, (3) 월요일에 더 많이 팔린 메뉴와 차이, (4) 이틀 총 판매 잔 수를 출력하세요.

```python
monday = {"라떼": 30, "모카": 12, "녹차": 8}
tuesday = {"라떼": 25, "모카": 18, "아메리카노": 10}
```

::: details 정답 보기
```python
# q5.py
from collections import Counter

monday = Counter({"라떼": 30, "모카": 12, "녹차": 8})
tuesday = Counter({"라떼": 25, "모카": 18, "아메리카노": 10})

total = monday + tuesday
print("이틀 합계:", total.most_common())
print("화요일에 늘어난 것:", tuesday - monday)
print("월요일에 더 많았던 것:", monday - tuesday)
print("이틀 총 판매:", total.total(), "잔")
```

```text
이틀 합계: [('라떼', 55), ('모카', 30), ('아메리카노', 10), ('녹차', 8)]
화요일에 늘어난 것: Counter({'아메리카노': 10, '모카': 6})
월요일에 더 많았던 것: Counter({'녹차': 8, '라떼': 5})
이틀 총 판매: 103 잔
```

`Counter(딕셔너리)`로 이미 센 결과를 그대로 넣을 수 있습니다. 뺄셈은 0 이하인 항목을 버리므로 "더 많은 쪽"만 남습니다. `total()`은 3.10부터이며, 그 이전 버전에서는 `sum(total.values())`를 씁니다.
:::

### 문제 6 ⭐⭐⭐ 카페 대기 번호 시뮬레이션

다음 이벤트를 차례로 처리하는 대기 줄을 `deque`로 만드세요. `"도착"`은 줄 끝에, `"VIP"`는 줄 맨 앞에 넣고, `"호출"`은 맨 앞 손님을 꺼냅니다. 줄이 비어 있으면 "대기 손님 없음"을 출력합니다.

```python
events = [
    ("도착", "김하나"), ("도착", "이두리"), ("호출", None),
    ("VIP", "최민수"), ("도착", "박세나"), ("호출", None),
    ("호출", None), ("호출", None), ("호출", None),
]
```

::: details 정답 보기
```python
# q6.py
from collections import deque

waiting = deque()
events = [
    ("도착", "김하나"), ("도착", "이두리"), ("호출", None),
    ("VIP", "최민수"), ("도착", "박세나"), ("호출", None),
    ("호출", None), ("호출", None), ("호출", None),
]
for kind, name in events:
    if kind == "도착":
        waiting.append(name)
        print(f"{name} 대기 등록 → {list(waiting)}")
    elif kind == "VIP":
        waiting.appendleft(name)
        print(f"{name} VIP 맨 앞 등록 → {list(waiting)}")
    elif kind == "호출":
        if waiting:
            print(f"호출: {waiting.popleft()} → 남은 대기 {list(waiting)}")
        else:
            print("호출: 대기 손님 없음")
```

```text
김하나 대기 등록 → ['김하나']
이두리 대기 등록 → ['김하나', '이두리']
호출: 김하나 → 남은 대기 ['이두리']
최민수 VIP 맨 앞 등록 → ['최민수', '이두리']
박세나 대기 등록 → ['최민수', '이두리', '박세나']
호출: 최민수 → 남은 대기 ['이두리', '박세나']
호출: 이두리 → 남은 대기 ['박세나']
호출: 박세나 → 남은 대기 []
호출: 대기 손님 없음
```

`if waiting:`으로 빈 줄을 먼저 확인했기 때문에 마지막 호출에서 `IndexError`가 나지 않았습니다. f-string 안의 `waiting.popleft()`는 값을 꺼내면서 출력하므로, 같은 줄의 `list(waiting)`에는 이미 꺼낸 뒤의 상태가 찍힙니다(f-string은 왼쪽부터 계산합니다).
:::

## 확인 퀴즈

1. `Counter(["a", "b", "a"])["z"]`의 결과는 무엇인가요? 일반 딕셔너리라면 어떻게 되나요?
2. `Counter(a=1) - Counter(a=3)`의 결과는?
3. `defaultdict(list)`와 `defaultdict(list())`의 차이는?
4. 리스트 대신 deque를 고르는 상황과, deque 대신 리스트를 고르는 상황을 하나씩 말해 보세요.
5. `deque([1, 2, 3], maxlen=3)`에 `append(4)`를 하면 결과는?

::: details 정답 보기
1. `0`입니다. 일반 딕셔너리는 `KeyError`가 납니다.
2. `Counter()` (빈 카운터). 1 - 3 = -2는 0 이하라 버려집니다.
3. `defaultdict(list)`는 빈 리스트를 만드는 **함수**를 넘긴 올바른 사용이고, `defaultdict(list())`는 빈 리스트 **값**을 넘겨 `TypeError`가 납니다.
4. 맨 앞에서 넣고 빼는 일이 잦은 대기열 · 최근 N개 보관 → deque. 인덱스로 가운데 값을 자주 꺼내거나 슬라이싱이 필요 → 리스트.
5. `deque([2, 3, 4], maxlen=3)`. 왼쪽 끝의 1이 밀려납니다.
:::

## 정리

- `collections`는 설치 없이 쓰는 표준 라이브러리로, 기본 자료구조를 특정 일에 맞게 개조한 도구들을 담고 있습니다.
- `Counter`는 개수 세기 전용 딕셔너리입니다. 없는 키는 0, `most_common()`으로 순위, `+` `-`로 집계 비교를 합니다.
- `defaultdict(함수)`는 없는 키를 꺼낼 때 기본값을 만들어 넣습니다. 확인만 할 때는 `in`이나 `get()`을 씁니다.
- `deque`는 양쪽 끝에서 빠르게 넣고 빼며, `maxlen`으로 최근 N개만 유지합니다. 슬라이싱은 안 됩니다.
- `namedtuple`은 칸에 이름이 붙은 불변 튜플이고, 바꿀 때는 `_replace()`로 새 값을 만듭니다.
- `OrderedDict`는 순서 옮기기(`move_to_end`)가 필요할 때만 씁니다. 순서 기억은 일반 dict도 합니다(3.7+).

## 다음 단계

[변경 가능성과 복사: 얕은 복사 · 깊은 복사](./08-mutability-copy)에서 리스트를 다른 변수에 담았더니 원본까지 바뀌는 현상, `is`와 `==`의 차이, 그리고 `copy`와 `deepcopy`로 안전하게 복사하는 법을 배웁니다. `defaultdict`에 왜 "값"이 아니라 "함수"를 넘겨야 하는지도 거기서 더 분명해집니다.
