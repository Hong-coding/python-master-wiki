---
title: '딕셔너리: 키로 찾는 자료'
---

# 딕셔너리: 키로 찾는 자료

<LessonMeta level="초급" :minutes="55" prev="튜플을 만들고, 언패킹 · 별표 언패킹 · 값 교환 · 함수의 여러 값 반환을 써 봤습니다." />

## 이번에 배울 것

- 딕셔너리(dict)가 무엇이고 리스트와 무엇이 다른지
- 딕셔너리 만들기: 중괄호 `{}`, `dict()`, `zip`과 함께 만들기
- 키로 꺼내기 `d[키]`, 없는 키의 `KeyError`
- 추가 · 수정 · 삭제: 대입, `del`, `pop`, `clear`
- 안전하게 꺼내기 `get`, 없으면 넣기 `setdefault`
- `in`으로 키 확인하기
- `keys()` · `values()` · `items()`와 딕셔너리 순회
- 병합하기: `|` · `|=` (3.9+), `update`
- 삽입 순서가 유지된다는 것(3.7+)
- 키가 될 수 있는 것과 없는 것(해시 가능)
- 중첩 딕셔너리, 개수 세기 · 묶기 같은 실전 패턴

## 먼저 알아 둘 것

- [리스트](./01-list)와 [튜플 · 언패킹](./02-tuple-unpacking)
- `for`와 `if`([Part 2](../part2-flow/))
- f-string([문자열 메서드와 f-string](../part1-basics/05-string-methods))

## 비유로 이해하기

리스트가 **번호표 순서대로 꽂힌 주문서**였다면, 딕셔너리는 **카페 메뉴판**입니다.

| 메뉴판 | 딕셔너리 |
|---|---|
| "카페라테"를 찾으면 옆에 "5000원"이 적혀 있다 | 키 `"카페라테"`로 값 `5000`을 찾는다 |
| 메뉴 이름은 겹치지 않는다 | 키는 중복될 수 없다 |
| 가격은 겹쳐도 된다 | 값은 중복되어도 된다 |
| 몇 번째 줄인지는 몰라도 이름으로 바로 찾는다 | 인덱스 없이 키로 바로 찾는다 |
| 새 메뉴를 적어 넣고, 가격을 고치고, 단종 메뉴를 지운다 | 추가 · 수정 · 삭제할 수 있다(가변) |

국어사전에서 단어(키)로 뜻(값)을 찾는 것과도 같아서 이름이 "딕셔너리(dictionary, 사전)"입니다. 다른 언어에서는 맵(map), 해시맵(hash map), 연관 배열이라고도 부릅니다.

## 개념 설명

### 딕셔너리가 왜 필요한가요?

메뉴와 가격을 리스트 두 개로 관리한다고 해 봅니다.

```python
names = ["아메리카노", "카페라테", "녹차라테"]
prices = [4500, 5000, 5500]
```

카페라테 가격을 알려면 `names.index("카페라테")`로 번호를 찾고, 그 번호로 `prices`에서 꺼내야 합니다. 메뉴를 하나 지우면 두 리스트를 똑같이 고쳐야 하고, 하나만 고치면 짝이 어긋납니다. 딕셔너리는 **이름과 값을 짝지어 한 덩어리로** 보관해 이 문제를 없앱니다.

### 딕셔너리 만들기

중괄호 `{}` 안에 `키: 값` 쌍을 쉼표로 구분해 적습니다. `키: 값` 한 쌍을 **항목(item)**이라고 합니다.

```python
>>> menu = {"아메리카노": 4500, "카페라테": 5000, "녹차라테": 5500}
>>> menu
{'아메리카노': 4500, '카페라테': 5000, '녹차라테': 5500}
>>> type(menu)
<class 'dict'>
>>> menu["카페라테"]
5000
>>> len(menu)
3
>>> member = {"name": "김하나", "age": 29, "vip": True}
>>> member["name"]
'김하나'
>>> empty = {}
>>> type(empty)
<class 'dict'>
```

```mermaid
flowchart LR
  k1["키 #quot;아메리카노#quot;"] --> v1["값 4500"]
  k2["키 #quot;카페라테#quot;"] --> v2["값 5000"]
  k3["키 #quot;녹차라테#quot;"] --> v3["값 5500"]
```

키 세 개가 각각 자기 값을 가리킵니다. `menu["카페라테"]`는 "키가 카페라테인 칸의 값"을 꺼냅니다. 리스트의 대괄호 안에는 번호가 들어갔지만, 딕셔너리의 대괄호 안에는 **키**가 들어갑니다.

- `len()`은 **항목(쌍)의 개수**를 셉니다.
- `member`처럼 한 대상의 여러 속성(이름 · 나이 · 회원 여부)을 담을 때도 씁니다. 튜플 `("김하나", 29, True)`보다 각 값의 뜻이 키로 드러납니다.
- `{}`는 빈 **딕셔너리**입니다. 빈 집합이 아니라는 점은 [집합](./04-set)에서 다시 봅니다.

`dict()`로도 만들 수 있습니다.

```python
>>> dict(name="이두리", age=31)
{'name': '이두리', 'age': 31}
>>> dict([("a", 1), ("b", 2)])
{'a': 1, 'b': 2}
>>> dict(zip(["월", "화"], [120, 98]))
{'월': 120, '화': 98}
```

- 키워드 인수 방식 `dict(name=...)`은 키가 변수 이름처럼 생긴 문자열일 때만 됩니다.
- `(키, 값)` 튜플들의 리스트를 넘기면 그대로 딕셔너리가 됩니다.
- 리스트 두 개를 `zip`으로 짝지어 넘기는 방법이 앞의 "리스트 두 개" 문제를 해결하는 가장 짧은 길입니다.

### 추가 · 수정 · 삭제

딕셔너리에는 `append` 같은 메서드가 없습니다. **없는 키에 대입하면 추가, 있는 키에 대입하면 수정**입니다.

```python
>>> menu = {"아메리카노": 4500, "카페라테": 5000}
>>> menu["녹차라테"] = 5500
>>> menu
{'아메리카노': 4500, '카페라테': 5000, '녹차라테': 5500}
>>> menu["아메리카노"] = 4800
>>> menu
{'아메리카노': 4800, '카페라테': 5000, '녹차라테': 5500}
>>> del menu["카페라테"]
>>> menu
{'아메리카노': 4800, '녹차라테': 5500}
>>> price = menu.pop("녹차라테")
>>> price
5500
>>> menu
{'아메리카노': 4800}
>>> menu.pop("유자차", 0)
0
>>> menu.clear()
>>> menu
{}
```

| 하고 싶은 일 | 방법 | 없는 키일 때 |
|---|---|---|
| 추가 또는 수정 | `d[키] = 값` | 추가됨 |
| 삭제 | `del d[키]` | `KeyError` |
| 꺼내면서 삭제 | `d.pop(키)` | `KeyError` |
| 꺼내면서 삭제(기본값) | `d.pop(키, 기본값)` | 기본값을 돌려줌 |
| 전부 삭제 | `d.clear()` | 빈 딕셔너리여도 괜찮음 |

키는 겹칠 수 없으므로, 같은 키를 두 번 적으면 **나중 값이 앞 값을 덮어씁니다.**

```python
>>> {"a": 1, "a": 2}
{'a': 2}
```

### 없는 키를 꺼내면 KeyError

```python
# err_key.py
menu = {"아메리카노": 4500, "카페라테": 5000}
print(menu["유자차"])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_key.py", line 3, in <module>
    print(menu["유자차"])
          ~~~~^^^^^^^^^^
KeyError: '유자차'
```

`KeyError` 뒤에 **찾지 못한 키**가 그대로 찍힙니다. 딕셔너리를 다루다 가장 많이 만나는 오류이므로, 이 오류를 피하는 방법 세 가지를 차례로 봅니다: `in`으로 먼저 확인하기, `get`으로 기본값 받기, `setdefault`로 없으면 넣기. (`try`/`except`로 잡는 네 번째 방법은 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.)

### in으로 키 확인하기

```python
>>> menu = {"아메리카노": 4500, "카페라테": 5000}
>>> "아메리카노" in menu
True
>>> "유자차" in menu
False
>>> 4500 in menu
False
>>> 4500 in menu.values()
True
```

딕셔너리에 `in`을 쓰면 **키만** 확인합니다. `4500`은 값이지 키가 아니라서 `False`입니다. 값을 확인하려면 `menu.values()`에 대고 `in`을 씁니다.

딕셔너리의 `in`은 리스트와 달리 항목이 아무리 많아도 **거의 즉시** 답합니다. 딕셔너리는 키의 해시값(뒤에서 설명)으로 저장 위치를 바로 계산하기 때문입니다. 리스트의 `in`은 앞에서부터 하나씩 비교합니다.

### get: 없으면 기본값

```python
>>> menu.get("카페라테")
5000
>>> menu.get("유자차")
>>> print(menu.get("유자차"))
None
>>> menu.get("유자차", 0)
0
```

- `get(키)`는 키가 있으면 값을, 없으면 **오류 대신 `None`**을 돌려줍니다. REPL은 `None`을 화면에 찍지 않아서 둘째 줄에 아무것도 나오지 않았습니다.
- `get(키, 기본값)`은 없을 때 `None` 대신 기본값을 돌려줍니다.
- `get`은 딕셔너리를 **바꾸지 않습니다.** 없는 키를 조회해도 키가 추가되지 않습니다.

주문 목록의 가격을 찾되, 메뉴에 없는 것은 건너뛰는 예입니다.

```python
# lookup.py
menu = {"아메리카노": 4500, "카페라테": 5000, "녹차라테": 5500}
order = ["아메리카노", "유자차", "카페라테"]

total = 0
for item in order:
    price = menu.get(item)
    if price is None:
        print(f"'{item}'은(는) 메뉴에 없습니다.")
        continue
    total += price
    print(f"{item} {price}원")
print(f"합계 {total}원")
```

```text
아메리카노 4500원
'유자차'은(는) 메뉴에 없습니다.
카페라테 5000원
합계 9500원
```

`if price is None:`으로 비교한 것에 주목합니다. `if not price:`로 쓰면 가격이 0원인 서비스 메뉴도 "없다"로 잘못 판단합니다. `None`인지 확인할 때는 `is None`을 씁니다.

### 개수 세기: get의 대표 활용

리스트에서 각 값이 몇 번 나왔는지 세는 일은 딕셔너리의 가장 흔한 용도입니다.

```python
# count.py
orders = ["아메리카노", "카페라테", "아메리카노", "녹차라테", "아메리카노", "카페라테"]

count = {}
for item in orders:
    count[item] = count.get(item, 0) + 1
print(count)

for item, n in count.items():
    print(f"{item}: {'*' * n} ({n}잔)")

best = max(count, key=count.get)
print("가장 많이 팔린 메뉴:", best)
```

```text
{'아메리카노': 3, '카페라테': 2, '녹차라테': 1}
아메리카노: *** (3잔)
카페라테: ** (2잔)
녹차라테: * (1잔)
가장 많이 팔린 메뉴: 아메리카노
```

`count.get(item, 0) + 1`은 "지금까지 센 수(처음이면 0)에 1을 더한다"입니다. 처음 보는 메뉴는 0 + 1 = 1로 들어가고, 이미 있는 메뉴는 1씩 늘어납니다.

`max(count, key=count.get)`은 "키들 중에서 `count.get(키)` 값이 가장 큰 키"를 고릅니다. `key=`에 함수를 넘겨 비교 기준을 정하는 방법은 [정렬](./06-sorting)에서 자세히 배웁니다. 개수 세기만 전문으로 하는 `Counter`도 있습니다([collections](./07-collections)).

### setdefault: 없으면 넣고, 있으면 그대로

```python
>>> stock = {"원두": 3}
>>> stock.setdefault("원두", 10)
3
>>> stock.setdefault("우유", 10)
10
>>> stock
{'원두': 3, '우유': 10}
```

`setdefault(키, 기본값)`은

- 키가 **있으면** 아무것도 바꾸지 않고 지금 값을 돌려줍니다(원두는 3 그대로).
- 키가 **없으면** 기본값을 넣은 뒤 그 값을 돌려줍니다(우유가 10으로 추가됨).

`get`은 없을 때 기본값을 **돌려주기만** 하고, `setdefault`는 기본값을 **딕셔너리에 넣기까지** 한다는 점이 다릅니다.

`setdefault`가 빛나는 곳은 "키별로 리스트에 모으기(그룹 짓기)"입니다.

```python
>>> groups = {}
>>> groups.setdefault("음료", []).append("아메리카노")
>>> groups.setdefault("음료", []).append("카페라테")
>>> groups.setdefault("디저트", []).append("쿠키")
>>> groups
{'음료': ['아메리카노', '카페라테'], '디저트': ['쿠키']}
```

첫 줄에서 "음료" 키가 없으니 빈 리스트를 넣고 그 리스트를 돌려주므로, 바로 `.append`가 그 리스트에 붙습니다. 둘째 줄에서는 이미 있는 리스트를 돌려주므로 거기에 이어 붙습니다. `if`로 쓴 버전과 비교해 봅니다.

```python
# group.py
staff = [("김하나", "음료"), ("이두리", "디저트"), ("박세나", "음료"), ("최우진", "계산")]

by_part = {}
for name, part in staff:
    if part not in by_part:
        by_part[part] = []
    by_part[part].append(name)
print(by_part)

by_part2 = {}
for name, part in staff:
    by_part2.setdefault(part, []).append(name)
print(by_part2 == by_part)
```

```text
{'음료': ['김하나', '박세나'], '디저트': ['이두리'], '계산': ['최우진']}
True
```

두 방법의 결과는 같습니다. 처음에는 `if` 버전이 읽기 쉽고, 익숙해지면 `setdefault` 버전이나 [defaultdict](./07-collections)를 씁니다.

### keys · values · items와 순회

```python
>>> menu = {"아메리카노": 4500, "카페라테": 5000, "녹차라테": 5500}
>>> menu.keys()
dict_keys(['아메리카노', '카페라테', '녹차라테'])
>>> menu.values()
dict_values([4500, 5000, 5500])
>>> menu.items()
dict_items([('아메리카노', 4500), ('카페라테', 5000), ('녹차라테', 5500)])
>>> list(menu.keys())
['아메리카노', '카페라테', '녹차라테']
```

| 메서드 | 돌려주는 것 | 요소 모양 |
|---|---|---|
| `keys()` | 키들 | `'아메리카노'` |
| `values()` | 값들 | `4500` |
| `items()` | (키, 값) 쌍들 | `('아메리카노', 4500)` |

세 메서드가 돌려주는 `dict_keys` 같은 객체를 **뷰(view)**라고 합니다. 리스트가 아니라 딕셔너리를 들여다보는 창이라서, 딕셔너리가 바뀌면 뷰에도 바로 반영됩니다. 인덱싱(`menu.keys()[0]`)은 안 되므로 필요하면 `list()`로 감쌉니다.

딕셔너리를 for로 돌리는 세 가지 방법입니다.

```python
>>> for name in menu:
...     print(name)
...
아메리카노
카페라테
녹차라테
>>> for name, price in menu.items():
...     print(f"{name}: {price}원")
...
아메리카노: 4500원
카페라테: 5000원
녹차라테: 5500원
>>> for price in menu.values():
...     print(price)
...
4500
5000
5500
```

- `for name in menu:`처럼 딕셔너리를 그냥 돌리면 **키**가 나옵니다(`menu.keys()`와 같음).
- 키와 값이 둘 다 필요하면 `items()`와 언패킹 `for 키, 값 in d.items():`를 씁니다. 가장 많이 쓰는 모양입니다.
- 값만 필요하면 `values()`입니다. 합계는 `sum(menu.values())`로 구합니다.

```python
>>> sum(menu.values())
15000
>>> max(menu, key=menu.get)
'녹차라테'
```

`items()`로 키와 값을 뒤집은 딕셔너리를 만들 수도 있습니다.

```python
# invert.py
code_to_name = {"A01": "아메리카노", "L02": "카페라테", "G03": "녹차라테"}
name_to_code = {}
for code, name in code_to_name.items():
    name_to_code[name] = code
print(name_to_code)
print(name_to_code["카페라테"])
```

```text
{'아메리카노': 'A01', '카페라테': 'L02', '녹차라테': 'G03'}
L02
```

값이 겹치는 딕셔너리를 뒤집으면, 겹친 값이 키가 되면서 나중 것이 앞 것을 덮어써 항목이 줄어든다는 점에 주의합니다.

### 병합: | · |= (3.9+) 와 update

두 딕셔너리를 합치는 방법입니다. 기본 메뉴판에 시즌 메뉴판을 합쳐 봅니다.

```python
>>> base = {"아메리카노": 4500, "카페라테": 5000}
>>> season = {"카페라테": 5200, "유자차": 5000}
>>> base | season
{'아메리카노': 4500, '카페라테': 5200, '유자차': 5000}
>>> season | base
{'카페라테': 5000, '유자차': 5000, '아메리카노': 4500}
>>> base
{'아메리카노': 4500, '카페라테': 5000}
>>> base |= season
>>> base
{'아메리카노': 4500, '카페라테': 5200, '유자차': 5000}
>>> base.update({"녹차라테": 5500}, 바닐라라테=5800)
>>> base
{'아메리카노': 4500, '카페라테': 5200, '유자차': 5000, '녹차라테': 5500, '바닐라라테': 5800}
```

```mermaid
flowchart LR
  a["base<br/>아메리카노 4500<br/>카페라테 5000"] --> m["base | season"]
  b["season<br/>카페라테 5200<br/>유자차 5000"] --> m
  m --> r["새 딕셔너리<br/>아메리카노 4500<br/>카페라테 5200 (오른쪽이 이김)<br/>유자차 5000"]
```

두 딕셔너리에 같은 키(카페라테)가 있으면 **오른쪽 딕셔너리의 값**이 남습니다. 그래서 `base | season`과 `season | base`의 카페라테 가격이 다릅니다.

| 방법 | 원본을 바꾸나요? | 지원 버전 |
|---|---|---|
| `a \| b` | 아니요, 새 딕셔너리 | Python 3.9+ |
| `a \|= b` | 예, `a`를 바꿈 | Python 3.9+ |
| `a.update(b)` | 예, `a`를 바꾸고 `None` 반환 | 모든 버전 |
| `{**a, **b}` | 아니요, 새 딕셔너리 | 3.5+ |

`|`와 `|=`는 Python 3.9에서 추가되었습니다. 3.8 이하를 써야 하는 환경(오래된 서버 등)에서는 `update`나 별표 두 개 방식을 씁니다. 별표 두 개(`**`)는 딕셔너리를 풀어 넣는 문법으로, [인수 심화](../part2-flow/06-arguments)의 `**kwargs`와 같은 기호입니다.

```python
>>> merged = {**{"a": 1}, **{"b": 2}}
>>> merged
{'a': 1, 'b': 2}
```

### 삽입 순서가 유지됩니다 (3.7+)

```python
>>> d = {}
>>> d["c"] = 3
>>> d["a"] = 1
>>> d["b"] = 2
>>> d
{'c': 3, 'a': 1, 'b': 2}
>>> d["a"] = 100
>>> d
{'c': 3, 'a': 100, 'b': 2}
>>> del d["c"]
>>> d["c"] = 3
>>> d
{'a': 100, 'b': 2, 'c': 3}
>>> {"a": 1, "b": 2} == {"b": 2, "a": 1}
True
```

- 딕셔너리는 키를 **넣은 순서대로** 기억하고, 출력과 순회도 그 순서를 따릅니다. 가나다순으로 정렬되지는 않습니다.
- 있는 키의 값을 고쳐도 자리는 그대로입니다(`a`).
- 지웠다가 다시 넣으면 맨 뒤로 갑니다(`c`).
- 그래도 `==` 비교에서 순서는 따지지 않습니다. 같은 키에 같은 값이면 같은 딕셔너리입니다.

이 순서 유지는 Python 3.7부터 언어 규칙으로 보장됩니다. 오래된 자료에서 "딕셔너리는 순서가 없다"라고 적혀 있다면 3.6 이전 이야기입니다. 키 순서가 꼭 중요하고 순서까지 비교하고 싶다면 [OrderedDict](./07-collections)를 볼 수 있지만, 지금은 일반 딕셔너리로 충분합니다. 정렬된 순서로 보고 싶으면 `sorted(d)`나 `sorted(d.items())`를 씁니다([정렬](./06-sorting)).

### 키가 될 수 있는 것: 해시 가능한 값

딕셔너리는 키를 **해시 함수**(값을 넣으면 고정된 정수를 만들어 내는 함수)에 통과시켜 저장 위치를 정합니다. 그래서 키는 **해시 가능(hashable)**해야 하고, 쉽게 말해 **바뀌지 않는(불변) 값**이어야 합니다.

| 키로 쓸 수 있음 | 키로 쓸 수 없음 |
|---|---|
| 문자열, 정수, 실수, 불리언, `None` | 리스트 |
| 튜플(안에 든 것도 불변일 때) | 딕셔너리 |
| `frozenset` | 집합(`set`) |

```python
>>> {1: "하나", 2.5: "둘반", (0, 0): "원점", True: "참"}
{1: '참', 2.5: '둘반', (0, 0): '원점'}
```

결과에 `True` 키가 없고 `1`의 값이 `'참'`으로 바뀌었습니다. 파이썬에서 `True == 1`이고 해시값도 같아서 **같은 키로 취급**되기 때문입니다. 숫자 키와 불리언 키를 섞어 쓰지 않으면 만날 일이 없는 함정입니다.

키로 리스트를 쓰면 오류가 납니다.

```python
# err_unhash.py
visits = {}
visits[["김하나", "2026-11-30"]] = 1
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_unhash.py", line 3, in <module>
    visits[["김하나", "2026-11-30"]] = 1
    ~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

여러 값을 합쳐 키로 쓰려면 튜플을 씁니다: `visits[("김하나", "2026-11-30")] = 1`. **값**에는 아무 제한이 없어서 리스트 · 딕셔너리도 됩니다.

### 중첩 딕셔너리

값으로 리스트나 딕셔너리를 넣어 구조가 있는 데이터를 표현합니다. 웹 API가 주고받는 JSON 데이터가 바로 이런 모양입니다([JSON 다루기](../part4-files-errors/06-json)).

```python
>>> member = {"name": "김하나", "orders": [4500, 5000], "address": {"city": "서울", "zip": "04524"}}
>>> member["orders"][1]
5000
>>> member["address"]["city"]
'서울'
>>> member["orders"].append(5500)
>>> member["address"]["city"] = "부산"
>>> member
{'name': '김하나', 'orders': [4500, 5000, 5500], 'address': {'city': '부산', 'zip': '04524'}}
```

```mermaid
flowchart TD
  m["member"] --> n["name: 김하나"]
  m --> o["orders: 리스트"]
  m --> a["address: 딕셔너리"]
  o --> o1["[1] 5000"]
  a --> c["city: 서울"]
  a --> z["zip: 04524"]
```

`member["address"]["city"]`는 왼쪽부터 한 단계씩 들어갑니다. `member["address"]`가 안쪽 딕셔너리를 꺼내고, 거기서 `["city"]`를 꺼냅니다. 중간 단계 키가 없을 수도 있다면 `member.get("address", {}).get("city")`처럼 `get`을 이어 쓰면 `KeyError` 없이 `None`을 얻습니다.

### 리스트 · 튜플 · 딕셔너리 비교

| | 리스트 | 튜플 | 딕셔너리 |
|---|---|---|---|
| 꺼내는 방법 | 번호 `a[0]` | 번호 `t[0]` | 키 `d["이름"]` |
| 순서 | 있음 | 있음 | 넣은 순서 유지(3.7+) |
| 바꾸기 | 됨 | 안 됨 | 됨 |
| 중복 | 값 중복 가능 | 값 중복 가능 | 키는 중복 불가, 값은 가능 |
| `in`이 확인하는 것 | 값 | 값 | 키 |
| `in` 속도 | 길수록 느림 | 길수록 느림 | 거의 일정 |

## 자주 하는 실수

### 1. 키 이름의 대소문자나 철자가 다르다

```python
# err_key2.py
member = {"name": "김하나", "age": 29}
print(member["Name"])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_key2.py", line 3, in <module>
    print(member["Name"])
          ~~~~~~^^^^^^^^
KeyError: 'Name'
```

**원인**: 키는 정확히 같아야 찾습니다. `"name"`과 `"Name"`, `"카페라테"`와 `"카페 라테"`는 서로 다른 키입니다.

**해결**: `print(member.keys())`로 실제 키를 확인합니다. 외부에서 들어오는 키라면 `.strip()`, `.lower()`로 모양을 맞춘 뒤 찾거나 `get`으로 기본값을 줍니다.

### 2. 개수를 세면서 처음 키를 고려하지 않았다

```python
# err_count.py
orders = ["아메리카노", "카페라테", "아메리카노"]
count = {}
for item in orders:
    count[item] += 1
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_count.py", line 5, in <module>
    count[item] += 1
    ~~~~~^^^^^^
KeyError: '아메리카노'
```

**원인**: `count[item] += 1`은 `count[item] = count[item] + 1`입니다. 처음 나온 메뉴는 오른쪽의 `count[item]`을 읽을 수 없어 `KeyError`가 납니다.

**해결**: `count[item] = count.get(item, 0) + 1`로 씁니다. 또는 `Counter`나 `defaultdict(int)`를 씁니다([collections](./07-collections)).

### 3. 순회하면서 딕셔너리 크기를 바꿨다

```python
# err_iter.py
stock = {"원두": 0, "우유": 5, "시럽": 0}
for item in stock:
    if stock[item] == 0:
        del stock[item]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_iter.py", line 3, in <module>
    for item in stock:
                ^^^^^
RuntimeError: dictionary changed size during iteration
```

**원인**: 딕셔너리를 for로 도는 중에 항목을 지우거나 추가하면 파이썬이 순회를 멈추고 오류를 냅니다. 리스트에서는 조용히 요소를 건너뛰었던 것([리스트](./01-list)의 자주 하는 실수 5번)과 달리, 딕셔너리는 아예 오류로 알려 줍니다.

**해결**: 키 목록의 사본(`list(stock)`)을 돌거나, 남길 것만 새 딕셔너리로 만듭니다.

```python
# fix_iter.py
stock = {"원두": 0, "우유": 5, "시럽": 0}
for item in list(stock):  # 키 목록의 사본을 돈다
    if stock[item] == 0:
        del stock[item]
print(stock)
```

```text
{'우유': 5}
```

값만 바꾸는 것(`stock[item] = 10`)은 크기가 변하지 않으므로 순회 중에 해도 괜찮습니다. 새 딕셔너리로 거르는 방법은 [딕셔너리 컴프리헨션](./05-comprehension)에서 한 줄로 씁니다.

### 4. 점(.)으로 키를 꺼내려 했다

```python
# err_attr.py
member = {"name": "김하나", "age": 29}
print(member.name)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_attr.py", line 3, in <module>
    print(member.name)
          ^^^^^^^^^^^
AttributeError: 'dict' object has no attribute 'name'
```

**원인**: JavaScript의 객체처럼 점으로 꺼내는 문법은 파이썬 딕셔너리에 없습니다. 점 뒤에는 메서드나 속성(attribute) 이름이 옵니다.

**해결**: `member["name"]`으로 씁니다. 점으로 꺼내는 모양이 필요하면 [namedtuple](./07-collections)이나 [dataclass](../part6-oop/06-dataclass)를 씁니다.

### 5. 리스트를 키로 썼다

앞의 `err_unhash.py`처럼 `TypeError: unhashable type: 'list'`가 납니다.

**원인**: 키는 해시 가능(불변)해야 합니다.

**해결**: 리스트 대신 튜플을 키로 씁니다. 리스트는 값으로는 얼마든지 쓸 수 있습니다.

## 직접 해 보기

### 문제 1 ⭐ 연락처 고치기

`phone = {"김하나": "010-0000-1111", "이두리": "010-0000-2222"}`에 박세나(`010-0000-3333`)를 추가하고, 이두리의 번호를 `010-0000-9999`로 바꾸고, 김하나를 지운 뒤 전체 목록과 사람 수를 출력하세요.

::: details 정답 보기
```python
# ex1.py
phone = {"김하나": "010-0000-1111", "이두리": "010-0000-2222"}
phone["박세나"] = "010-0000-3333"
phone["이두리"] = "010-0000-9999"
del phone["김하나"]
for name, number in phone.items():
    print(name, number)
print("등록된 사람:", len(phone))
```

```text
이두리 010-0000-9999
박세나 010-0000-3333
등록된 사람: 2
```

이두리의 번호를 고쳤어도 자리는 그대로이고, 박세나는 넣은 순서대로 뒤에 있습니다.
:::

### 문제 2 ⭐ 재고 조회

`stock = {"원두": 12, "우유": 0, "시럽": 4}`에서 `["원두", "우유", "컵", "시럽"]`을 차례로 조회해 `원두: 12개 (있음)`처럼 출력하세요. 재고표에 없는 품목은 0개로 봅니다. `KeyError`가 나면 안 됩니다.

::: details 정답 보기
```python
# ex2.py
stock = {"원두": 12, "우유": 0, "시럽": 4}
for item in ["원두", "우유", "컵", "시럽"]:
    qty = stock.get(item, 0)
    status = "있음" if qty > 0 else "없음"
    print(f"{item}: {qty}개 ({status})")
```

```text
원두: 12개 (있음)
우유: 0개 (없음)
컵: 0개 (없음)
시럽: 4개 (있음)
```
:::

### 문제 3 ⭐⭐ 단어 세기

`text = "커피 한 잔 커피 두 잔 녹차 한 잔"`에서 단어(공백 기준)마다 몇 번 나왔는지 딕셔너리로 세고, 두 번 이상 나온 단어만 출력하세요.

::: details 정답 보기
```python
# ex3.py
text = "커피 한 잔 커피 두 잔 녹차 한 잔"
count = {}
for word in text.split():
    count[word] = count.get(word, 0) + 1
print(count)
for word, n in count.items():
    if n >= 2:
        print(f"{word}: {n}번")
```

```text
{'커피': 2, '한': 2, '잔': 3, '두': 1, '녹차': 1}
커피: 2번
한: 2번
잔: 3번
```
:::

### 문제 4 ⭐⭐ 메뉴판 병합과 변경 내역

기본 메뉴판과 시즌 메뉴판을 `|`로 합친 새 메뉴판을 만들고, 기본 메뉴판과 비교해 새로 생긴 메뉴와 가격이 바뀐 메뉴를 출력하세요.

```python
base = {"아메리카노": 4500, "카페라테": 5000, "녹차라테": 5500}
season = {"카페라테": 5200, "유자차": 5000}
```

::: details 정답 보기
```python
# ex4.py
base = {"아메리카노": 4500, "카페라테": 5000, "녹차라테": 5500}
season = {"카페라테": 5200, "유자차": 5000}
new_menu = base | season
print(new_menu)
for name, price in new_menu.items():
    if name not in base:
        print(f"신메뉴: {name} {price}원")
    elif base[name] != price:
        print(f"가격 변경: {name} {base[name]}원 → {price}원")
```

```text
{'아메리카노': 4500, '카페라테': 5200, '녹차라테': 5500, '유자차': 5000}
가격 변경: 카페라테 5000원 → 5200원
신메뉴: 유자차 5000원
```

`|`는 3.9 이상에서 동작합니다. 3.8 이하라면 `new_menu = dict(base)` 뒤에 `new_menu.update(season)`으로 씁니다.
:::

### 문제 5 ⭐⭐⭐ 학생 성적 분석

중첩 딕셔너리로 된 학생 정보에서 (1) 학생별 평균, (2) 평균 1등, (3) 학년별 학생 이름을 출력하세요.

```python
students = {
    "김하나": {"grade": 1, "scores": [90, 85, 77]},
    "이두리": {"grade": 2, "scores": [60, 95, 80]},
    "박세나": {"grade": 1, "scores": [88, 92, 95]},
    "최우진": {"grade": 2, "scores": [70, 65, 90]},
}
```

::: details 정답 보기
```python
# ex5.py
students = {
    "김하나": {"grade": 1, "scores": [90, 85, 77]},
    "이두리": {"grade": 2, "scores": [60, 95, 80]},
    "박세나": {"grade": 1, "scores": [88, 92, 95]},
    "최우진": {"grade": 2, "scores": [70, 65, 90]},
}

averages = {}
by_grade = {}
for name, info in students.items():
    avg = sum(info["scores"]) / len(info["scores"])
    averages[name] = avg
    by_grade.setdefault(info["grade"], []).append(name)

for name, avg in averages.items():
    print(f"{name}: 평균 {avg:.1f}")

top = max(averages, key=averages.get)
print(f"1등: {top} ({averages[top]:.1f})")
for grade, names in by_grade.items():
    print(f"{grade}학년: {', '.join(names)}")
```

```text
김하나: 평균 84.0
이두리: 평균 78.3
박세나: 평균 91.7
최우진: 평균 75.0
1등: 박세나 (91.7)
1학년: 김하나, 박세나
2학년: 이두리, 최우진
```

- `info`는 안쪽 딕셔너리이므로 `info["scores"]`로 점수 리스트를 꺼냅니다.
- 학년(정수)도 키가 될 수 있습니다.
- 평균 동점자가 있으면 `max`는 먼저 나온 키를 돌려줍니다.
:::

## 확인 퀴즈

1. `d = {"a": 1}`일 때 `d["b"]`와 `d.get("b")`의 결과는 각각 무엇인가요?
2. `"a" in {"a": 1, "b": 2}`와 `1 in {"a": 1, "b": 2}`의 결과는 무엇인가요?
3. `get(키, 기본값)`과 `setdefault(키, 기본값)`의 차이는 무엇인가요?
4. `{"x": 1, "y": 2} | {"y": 20, "z": 3}`의 결과는 무엇인가요? 몇 버전부터 쓸 수 있나요?
5. 리스트는 딕셔너리의 키가 될 수 없는데 값은 될 수 있는 이유는 무엇인가요?

::: details 정답 보기
1. `d["b"]`는 `KeyError: 'b'`, `d.get("b")`는 `None`.
2. `True`, `False`. 딕셔너리의 `in`은 키만 확인합니다.
3. 둘 다 키가 없을 때 기본값을 돌려주지만, `setdefault`는 그 기본값을 딕셔너리에 **넣기까지** 합니다. `get`은 딕셔너리를 바꾸지 않습니다.
4. `{'x': 1, 'y': 20, 'z': 3}`. 겹치는 키는 오른쪽 값이 남습니다. Python 3.9부터 쓸 수 있습니다.
5. 키는 해시값으로 저장 위치를 정하므로 바뀌지 않는(해시 가능한) 값이어야 합니다. 값에는 이런 제한이 없습니다.
:::

## 정리

- 딕셔너리는 `키: 값` 쌍의 모음이며, 번호 대신 **키**로 값을 찾습니다. 키는 중복될 수 없습니다.
- `d[키] = 값`은 없으면 추가, 있으면 수정입니다. 삭제는 `del` · `pop` · `clear`.
- 없는 키를 `d[키]`로 꺼내면 `KeyError`. `in`으로 확인하거나 `get(키, 기본값)`, `setdefault`를 씁니다.
- 순회는 `for 키 in d`, `for 키, 값 in d.items()`, `for 값 in d.values()`.
- 병합은 `a | b`(새 딕셔너리), `a |= b`(제자리, 둘 다 3.9+), `a.update(b)`. 겹치는 키는 오른쪽이 이깁니다.
- Python 3.7부터 넣은 순서가 유지됩니다.
- 키는 해시 가능(불변)해야 합니다. 여러 값을 합친 키는 튜플로 씁니다.

## 다음 단계

[집합: 중복 제거와 집합 연산](./04-set)에서 값 없이 키만 모아 둔 것 같은 자료형인 집합으로 중복을 없애고, 교집합 · 합집합을 구합니다.
