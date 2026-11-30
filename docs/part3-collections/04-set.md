---
title: '집합: 중복 제거와 집합 연산'
---

# 집합: 중복 제거와 집합 연산

<LessonMeta level="초급" :minutes="35" prev="딕셔너리로 키를 통해 값을 찾고, get · setdefault · items · 병합(|)을 써 봤습니다." />

## 이번에 배울 것

- 집합(set)이 무엇이고 리스트 · 딕셔너리와 무엇이 다른지
- 집합 만들기: `{1, 2}`, `set()`, 그리고 빈 집합은 `{}`가 아니라 `set()`이라는 것
- 중복 제거 한 줄: `set(리스트)`
- 추가 · 삭제: `add` · `update` · `remove` · `discard` · `pop` · `clear`
- 집합 연산: 합집합 `|` · 교집합 `&` · 차집합 `-` · 대칭 차집합 `^`와 메서드 이름
- 부분집합 · 상위집합 · 서로소 확인: `<=` · `>=` · `isdisjoint`
- 집합의 `in`이 빠른 이유
- 바꿀 수 없는 집합 `frozenset`
- 집합 요소는 해시 가능해야 한다는 것

## 먼저 알아 둘 것

- [리스트](./01-list)의 `in`, [딕셔너리](./03-dict)의 키와 해시 가능
- `sorted()`가 정렬된 새 리스트를 돌려준다는 것([리스트](./01-list)의 정렬 맛보기)

## 비유로 이해하기

집합은 **도장 쿠폰의 도장 칸**과 같습니다.

| 도장 쿠폰 | 집합 |
|---|---|
| 같은 날 두 번 와도 그날 도장은 한 번만 찍힌다 | 같은 값을 여러 번 넣어도 하나만 남는다 |
| 도장이 몇 번째 칸에 찍혔는지는 중요하지 않다 | 순서가 없고, 번호로 꺼낼 수 없다 |
| "이 날 왔었나?"는 칸을 보면 바로 안다 | `in` 확인이 아주 빠르다 |
| 두 사람의 쿠폰을 겹쳐 보면 "둘 다 온 날"을 알 수 있다 | 교집합 · 합집합 같은 집합 연산 |

학교 수학 시간에 배운 벤 다이어그램(동그라미 두 개를 겹쳐 그리는 그림)이 바로 집합입니다. 파이썬의 집합 연산은 그 그림을 코드로 옮긴 것입니다.

## 개념 설명

### 집합 만들기

중괄호 `{}` 안에 값을 쉼표로 구분해 적습니다. 딕셔너리와 같은 중괄호지만 **콜론(`:`)이 없습니다.**

```python
>>> tags = {"커피", "디저트", "커피", "케이크"}
>>> len(tags)
3
>>> type(tags)
<class 'set'>
>>> nums = set([3, 1, 3, 2, 1])
>>> nums
{1, 2, 3}
>>> set("바나나")
{'바', '나'}
>>> empty = set()
>>> empty
set()
>>> type({})
<class 'dict'>
>>> "커피" in tags
True
```

- `"커피"`를 두 번 넣었지만 `len(tags)`는 3입니다. 집합은 **중복을 허락하지 않습니다.**
- `set(이터러블)`은 이터러블의 요소를 모아 집합을 만듭니다. `set("바나나")`는 글자 세 개 중 중복된 "나"를 하나로 합쳐 두 개만 남깁니다.
- **빈 집합은 `set()`**입니다. `{}`는 빈 딕셔너리입니다. 딕셔너리가 먼저 중괄호를 차지했기 때문에 생긴 규칙입니다.

::: warning 집합의 출력 순서는 믿지 마세요
집합에는 순서가 없습니다. 위의 `{'바', '나'}`는 이 위키를 쓸 때 실행한 결과일 뿐, 같은 코드를 다시 실행하면 `{'나', '바'}`로 나올 수도 있습니다. 실제로 같은 코드를 다섯 번 실행했더니 문자열 집합의 순서가 실행마다 바뀌었습니다. 파이썬이 보안을 위해 실행할 때마다 문자열의 해시값을 다르게 만들기 때문입니다(정수 집합 `{1, 2, 3}`은 작은 정수라 우연히 정렬된 것처럼 보일 뿐입니다). 그래서 이 레슨의 예제는 결과를 `sorted()`로 정렬해서 보여 줍니다. 순서가 필요하면 집합을 쓰지 말거나, 꺼낼 때 `sorted()`를 씁니다.
:::

### 중복 제거: 집합의 대표 용도

```python
>>> visitors = ["김하나", "이두리", "김하나", "박세나", "이두리"]
>>> unique = set(visitors)
>>> len(unique)
3
>>> sorted(unique)
['김하나', '박세나', '이두리']
>>> list(dict.fromkeys(visitors))
['김하나', '이두리', '박세나']
```

- `set(visitors)` 한 줄로 방문자 수(고유한 사람 수)를 구했습니다. [리스트 레슨](./01-list)의 문제 3에서 for와 `in`으로 하던 일입니다.
- `sorted(unique)`는 가나다순 리스트입니다. 처음 방문한 순서는 사라집니다.
- **처음 나온 순서를 지키며** 중복을 없애고 싶다면 `list(dict.fromkeys(visitors))`를 씁니다. `dict.fromkeys`는 리스트의 값들을 키로 하는 딕셔너리를 만들고, 딕셔너리는 키가 중복되지 않으면서 넣은 순서를 지키므로(3.7+) 원하는 결과가 나옵니다.

데이터를 정리할 때는 비교하기 전에 모양을 맞추는 일이 중요합니다. 대소문자와 앞뒤 공백이 다른 이메일을 같은 것으로 보려면 이렇게 합니다.

```python
# dedupe.py
emails = ["hana@example.com", "duri@example.com", "HANA@example.com ", "sena@example.com", "duri@example.com"]

cleaned = set()
for e in emails:
    cleaned.add(e.strip().lower())
print("고유 이메일 수:", len(cleaned))
for e in sorted(cleaned):
    print(e)
```

```text
고유 이메일 수: 3
duri@example.com
hana@example.com
sena@example.com
```

`"HANA@example.com "`은 그대로 넣으면 `"hana@example.com"`과 다른 값이지만, `strip()`(앞뒤 공백 제거)과 `lower()`(소문자로)를 거치면 같아져서 하나로 합쳐집니다.

### 추가와 삭제

```python
>>> s = {1, 2}
>>> s.add(3)
>>> s.add(2)
>>> s
{1, 2, 3}
>>> s.update([4, 5], (6,))
>>> s
{1, 2, 3, 4, 5, 6}
>>> s.remove(6)
>>> s
{1, 2, 3, 4, 5}
>>> s.discard(100)
>>> s
{1, 2, 3, 4, 5}
>>> s.pop() in {1, 2, 3, 4, 5}
True
>>> s.clear()
>>> s
set()
```

| 메서드 | 하는 일 | 없는 값일 때 |
|---|---|---|
| `add(x)` | `x` 하나 추가(이미 있으면 아무 일 없음) | — |
| `update(이터러블, ...)` | 여러 이터러블의 요소를 모두 추가 | — |
| `remove(x)` | `x` 삭제 | `KeyError` |
| `discard(x)` | `x` 삭제 | 아무 일 없음 |
| `pop()` | **아무 요소나** 하나 꺼내 돌려줌 | 빈 집합이면 `KeyError` |
| `clear()` | 전부 삭제 | — |

- 이미 있는 2를 `add`해도 오류 없이 그대로입니다.
- `remove`와 `discard`의 차이는 **없는 값을 지울 때**뿐입니다. "있으면 지우고 없으면 말고"라면 `discard`가 편합니다.
- 집합에는 순서가 없으니 `pop()`이 어떤 요소를 꺼낼지 정해져 있지 않습니다. 그래서 위 예제는 꺼낸 값을 직접 보여 주지 않고 "원래 집합 안의 값인가?"만 확인했습니다.
- 리스트의 `append`에 해당하는 것이 `add`, `extend`에 해당하는 것이 `update`입니다.

### 집합 연산

월요일과 화요일에 한빛 카페를 방문한 손님 집합으로 네 가지 연산을 해 봅니다.

```python
>>> monday = {"김하나", "이두리", "박세나"}
>>> tuesday = {"이두리", "박세나", "최우진"}
>>> sorted(monday | tuesday)
['김하나', '박세나', '이두리', '최우진']
>>> sorted(monday & tuesday)
['박세나', '이두리']
>>> sorted(monday - tuesday)
['김하나']
>>> sorted(tuesday - monday)
['최우진']
>>> sorted(monday ^ tuesday)
['김하나', '최우진']
```

```mermaid
flowchart LR
  subgraph only_m["monday - tuesday"]
    k["김하나"]
  end
  subgraph both["monday & tuesday"]
    l["이두리"]
    p["박세나"]
  end
  subgraph only_t["tuesday - monday"]
    c["최우진"]
  end
```

세 영역을 벤 다이어그램처럼 나누면, 왼쪽은 월요일에만 온 김하나, 가운데는 이틀 다 온 이두리 · 박세나, 오른쪽은 화요일에만 온 최우진입니다. 합집합은 세 영역 전부, 교집합은 가운데, 차집합은 한쪽 끝, 대칭 차집합은 가운데를 뺀 양쪽 끝입니다.

| 연산 | 기호 | 메서드 | 뜻 | 결과 |
|---|---|---|---|---|
| 합집합 | `a \| b` | `a.union(b)` | 하나라도 속한 것 | 김하나, 박세나, 이두리, 최우진 |
| 교집합 | `a & b` | `a.intersection(b)` | 둘 다 속한 것 | 박세나, 이두리 |
| 차집합 | `a - b` | `a.difference(b)` | `a`에만 있는 것 | 김하나 |
| 대칭 차집합 | `a ^ b` | `a.symmetric_difference(b)` | 한쪽에만 있는 것 | 김하나, 최우진 |

차집합은 순서가 중요합니다. `monday - tuesday`(김하나)와 `tuesday - monday`(최우진)는 결과가 다릅니다. 나머지 세 연산은 좌우를 바꿔도 같습니다.

기호와 메서드는 결과가 같지만 한 가지가 다릅니다. **기호는 양쪽 모두 집합이어야 하고, 메서드는 아무 이터러블이나 받습니다.**

```python
>>> sorted(monday.union(tuesday))
['김하나', '박세나', '이두리', '최우진']
>>> sorted(monday.intersection(["박세나", "한별"]))
['박세나']
>>> sorted(monday.difference(tuesday))
['김하나']
>>> sorted(monday.symmetric_difference(tuesday))
['김하나', '최우진']
```

`monday.intersection([...])`처럼 리스트를 바로 넘길 수 있습니다. `monday & ["박세나"]`라고 쓰면 `TypeError`가 납니다.

연산 결과를 원래 집합에 바로 반영하는 **복합 대입** 버전도 있습니다.

```python
>>> a = {1, 2, 3}
>>> a |= {4}
>>> a
{1, 2, 3, 4}
>>> a &= {2, 3, 4, 5}
>>> a
{2, 3, 4}
>>> a -= {2}
>>> a
{3, 4}
```

`a |= b`는 `a.update(b)`와 같고, `&=`, `-=`, `^=`도 같은 방식입니다. 딕셔너리의 `|`, `|=`(3.9+)는 집합의 이 기호를 본뜬 것입니다.

### 포함 관계: 부분집합 · 상위집합 · 서로소

레시피에 필요한 재료가 창고에 모두 있는지 확인해 봅니다.

```python
>>> need = {"원두", "우유"}
>>> have = {"원두", "우유", "시럽", "컵"}
>>> need <= have
True
>>> need.issubset(have)
True
>>> have >= need
True
>>> have.issuperset(need)
True
>>> need < have
True
>>> need < need
False
>>> need <= need
True
>>> {"얼음"}.isdisjoint(have)
True
>>> {1, 2} == {2, 1}
True
```

| 확인 | 기호 | 메서드 | 뜻 |
|---|---|---|---|
| 부분집합 | `a <= b` | `a.issubset(b)` | `a`의 모든 요소가 `b`에 있다 |
| 진부분집합 | `a < b` | — | 부분집합이면서 `a`와 `b`가 같지는 않다 |
| 상위집합 | `a >= b` | `a.issuperset(b)` | `b`의 모든 요소가 `a`에 있다 |
| 서로소 | — | `a.isdisjoint(b)` | 겹치는 요소가 하나도 없다 |
| 같음 | `a == b` | — | 요소가 모두 같다(순서 무관) |

집합의 `<`, `<=`는 숫자의 크기 비교가 아니라 **포함 관계**를 묻는다는 점이 처음에 헷갈립니다. `need <= have`는 "need가 have 안에 다 들어 있나?"로 읽습니다. 자기 자신은 자신의 부분집합이지만(`need <= need`는 `True`), 진부분집합은 아닙니다(`need < need`는 `False`).

### 집합의 in이 빠른 이유

집합은 딕셔너리의 키처럼 **해시값으로 저장 위치를 계산**합니다. 그래서 요소가 아무리 많아도 `in` 확인이 거의 즉시 끝납니다. 리스트는 앞에서부터 하나씩 비교합니다. 20만 개짜리 리스트와 집합에서 맨 마지막 값을 200번 찾아 봅니다.

```python
# speed.py
import time

names_list = []
for i in range(200_000):
    names_list.append(f"회원{i}")
names_set = set(names_list)

start = time.perf_counter()
for _ in range(200):
    "회원199999" in names_list
list_time = time.perf_counter() - start

start = time.perf_counter()
for _ in range(200):
    "회원199999" in names_set
set_time = time.perf_counter() - start

print(f"리스트 in 200번: {list_time:.4f}초")
print(f"집합 in 200번: {set_time:.6f}초")
print("집합이 더 빠른가?", set_time < list_time)
```

```text
리스트 in 200번: 0.4040초
집합 in 200번: 0.000017초
집합이 더 빠른가? True
```

걸린 시간은 PC 성능과 그때의 상황에 따라 **실행할 때마다 달라집니다**(같은 PC에서도 두 번 실행해 0.33초, 0.40초가 나왔습니다). 그래도 집합이 수천 배 이상 빠르다는 경향은 같습니다. `time.perf_counter()`는 시간 측정용 시계이고, `200_000`의 밑줄은 숫자를 읽기 쉽게 끊어 쓴 것으로 `200000`과 같습니다.

"이미 본 적 있나?"를 반복해서 묻는 코드는 집합을 쓰는 것이 정석입니다.

```python
# seen.py
log = ["A01", "B07", "A01", "C03", "B07", "D11"]
seen = set()
dupes = set()
for code in log:
    if code in seen:
        dupes.add(code)
    else:
        seen.add(code)
print("처음 본 코드:", sorted(seen))
print("중복된 코드:", sorted(dupes))
```

```text
처음 본 코드: ['A01', 'B07', 'C03', 'D11']
중복된 코드: ['A01', 'B07']
```

### 집합 요소는 해시 가능해야 합니다

집합의 요소는 딕셔너리의 키와 같은 규칙을 따릅니다. 문자열 · 숫자 · 튜플 · `None`처럼 **바뀌지 않는 값**만 넣을 수 있습니다.

```python
>>> {1, "커피", (0, 0), None, 2.5}
{None, 1, 2.5, (0, 0), '커피'}
```

(이 출력의 순서도 실행마다 달라질 수 있습니다.) 리스트 · 딕셔너리 · 집합은 넣을 수 없습니다(자주 하는 실수 4번).

### frozenset: 바꿀 수 없는 집합

`frozenset`(얼린 집합)은 만든 뒤에 바꿀 수 없는 집합입니다. 리스트와 튜플의 관계가 집합과 frozenset의 관계입니다.

```python
>>> fs = frozenset(["커피", "녹차"])
>>> fs
frozenset({'녹차', '커피'})
>>> "커피" in fs
True
>>> fs | {"우유"}
frozenset({'우유', '녹차', '커피'})
>>> combo_price = {frozenset(["커피", "쿠키"]): 6000}
>>> combo_price[frozenset(["쿠키", "커피"])]
6000
>>> groups = {frozenset({1, 2}), frozenset({2, 1}), frozenset({3})}
>>> len(groups)
2
```

- `in`, 집합 연산, 포함 관계 확인은 일반 집합과 똑같이 됩니다. 연산 결과는 새 frozenset입니다.
- `add`, `remove` 같은 바꾸는 메서드는 없습니다.
- 불변이라 **해시 가능**하므로 딕셔너리의 키나 다른 집합의 요소가 될 수 있습니다.
- `combo_price` 예처럼 "순서와 상관없는 묶음"을 키로 쓸 때 알맞습니다. "커피 + 쿠키"와 "쿠키 + 커피"를 같은 세트로 봅니다. 튜플을 키로 쓰면 `("커피", "쿠키")`와 `("쿠키", "커피")`가 다른 키가 됩니다.
- `groups`에는 frozenset이 셋 들어갔지만 `{1, 2}`와 `{2, 1}`이 같은 값이라 2개만 남았습니다.

### 리스트 · 튜플 · 딕셔너리 · 집합 고르기

| 상황 | 고를 자료형 |
|---|---|
| 순서대로 모으고, 늘리고 줄이고, 중복도 있을 수 있다 | 리스트 |
| 개수와 자리의 뜻이 정해진 묶음, 바꾸지 않는다 | 튜플 |
| 이름(키)으로 값을 찾는다 | 딕셔너리 |
| 중복 없이 모으고, "들어 있나?"를 자주 묻는다 | 집합 |
| 두 묶음의 공통점 · 차이를 구한다 | 집합 |
| 순서 없는 묶음을 키로 쓴다 | frozenset |

```mermaid
flowchart TD
  q1{"이름(키)으로 찾나요?"} -->|"예"| d["dict"]
  q1 -->|"아니요"| q2{"중복을 없애거나<br/>포함 여부를 자주 묻나요?"}
  q2 -->|"예"| s["set"]
  q2 -->|"아니요"| q3{"만든 뒤 바꾸나요?"}
  q3 -->|"예"| l["list"]
  q3 -->|"아니요"| t["tuple"]
```

이름으로 찾으면 딕셔너리, 중복 제거나 포함 확인이 중심이면 집합, 바꿀 일이 있으면 리스트, 고정된 묶음이면 튜플입니다. 실무에서는 이 넷을 섞어 씁니다. 예를 들어 "회원별 방문 날짜 집합"은 값이 집합인 딕셔너리입니다.

## 자주 하는 실수

### 1. 빈 집합을 {}로 만들었다

```python
# err_empty.py
seen = {}
seen.add("김하나")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_empty.py", line 3, in <module>
    seen.add("김하나")
    ^^^^^^^^
AttributeError: 'dict' object has no attribute 'add'
```

**원인**: `{}`는 빈 **딕셔너리**입니다. 딕셔너리에는 `add` 메서드가 없습니다.

**해결**: 빈 집합은 `seen = set()`으로 만듭니다.

### 2. 집합에서 번호로 꺼내려 했다

```python
# err_index.py
tags = {"커피", "디저트"}
print(tags[0])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_index.py", line 3, in <module>
    print(tags[0])
          ~~~~^^^
TypeError: 'set' object is not subscriptable
```

**원인**: 집합에는 순서가 없으므로 "0번째"라는 개념도 없습니다. "subscriptable"은 대괄호로 꺼낼 수 있다는 뜻입니다.

**해결**: 모든 요소는 for로 돌며 꺼내고, 순서가 필요하면 `sorted(tags)[0]`처럼 정렬한 리스트에서 꺼냅니다.

### 3. 없는 값을 remove했다

```python
# err_remove.py
tags = {"커피", "디저트"}
tags.remove("주스")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_remove.py", line 3, in <module>
    tags.remove("주스")
    ~~~~~~~~~~~^^^^^^^^
KeyError: '주스'
```

**원인**: 집합의 `remove`는 없는 값이면 `KeyError`를 냅니다(리스트의 `remove`는 `ValueError`였습니다).

**해결**: 없어도 괜찮다면 `tags.discard("주스")`를 씁니다.

### 4. 리스트를 집합에 넣었다

```python
# err_unhash.py
pairs = {["김하나", "이두리"], ["박세나", "최우진"]}
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_unhash.py", line 2, in <module>
    pairs = {["김하나", "이두리"], ["박세나", "최우진"]}
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

**원인**: 집합의 요소는 해시 가능(불변)해야 합니다.

**해결**: 순서가 중요한 짝이면 튜플 `("김하나", "이두리")`, 순서가 상관없는 짝이면 `frozenset(["김하나", "이두리"])`로 넣습니다.

`add`와 `update`를 바꿔 쓰는 실수도 이 오류와 엮여 나옵니다.

```python
# err_add_list.py
s = set()
s.add("커피")
s.update("녹차")
print(s == {"커피", "녹", "차"})
s.add(["우유", "시럽"])
```

```text
True
Traceback (most recent call last):
  File "C:\py-practice\err_add_list.py", line 6, in <module>
    s.add(["우유", "시럽"])
    ~~~~~^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

`update("녹차")`는 문자열을 글자로 풀어 `"녹"`, `"차"`를 넣었고(오류 없이 의도와 다른 결과), `add([...])`는 리스트를 통째로 넣으려다 오류가 났습니다. 값 하나는 `add`, 여러 값은 `update(리스트)`입니다.

### 5. frozenset을 고치려 했다

```python
# err_frozen.py
fs = frozenset(["커피", "녹차"])
fs.add("우유")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\err_frozen.py", line 3, in <module>
    fs.add("우유")
    ^^^^^^
AttributeError: 'frozenset' object has no attribute 'add'
```

**원인**: frozenset은 불변이라 바꾸는 메서드가 없습니다.

**해결**: 새 frozenset을 만듭니다: `fs = fs | {"우유"}`. 자주 바꿔야 한다면 일반 집합을 씁니다.

## 직접 해 보기

### 문제 1 ⭐ 고유 태그 세기

`tags = ["커피", "라테", "커피", "디저트", "라테", "커피", "케이크"]`에서 전체 태그 수, 고유 태그 수, 고유 태그를 가나다순으로 출력하세요.

::: details 정답 보기
```python
# ex1.py
tags = ["커피", "라테", "커피", "디저트", "라테", "커피", "케이크"]
unique = set(tags)
print("태그 수:", len(tags))
print("고유 태그 수:", len(unique))
print("가나다순:", sorted(unique))
```

```text
태그 수: 7
고유 태그 수: 4
가나다순: ['디저트', '라테', '커피', '케이크']
```
:::

### 문제 2 ⭐ 동아리 회원 비교

독서 동아리 `{"김하나", "이두리", "박세나", "한별"}`과 등산 동아리 `{"이두리", "최우진", "한별", "정다온"}`에서 (1) 둘 다 가입한 사람 (2) 하나라도 가입한 사람 (3) 독서만 가입한 사람 (4) 한쪽에만 가입한 사람을 가나다순으로 출력하세요.

::: details 정답 보기
```python
# ex2.py
reading = {"김하나", "이두리", "박세나", "한별"}
hiking = {"이두리", "최우진", "한별", "정다온"}
print("둘 다:", sorted(reading & hiking))
print("하나라도:", sorted(reading | hiking))
print("독서만:", sorted(reading - hiking))
print("한쪽만:", sorted(reading ^ hiking))
```

```text
둘 다: ['이두리', '한별']
하나라도: ['김하나', '박세나', '이두리', '정다온', '최우진', '한별']
독서만: ['김하나', '박세나']
한쪽만: ['김하나', '박세나', '정다온', '최우진']
```
:::

### 문제 3 ⭐⭐ 레시피 재료 확인

레시피 재료 `{"에스프레소", "우유", "바닐라시럽"}`이 창고 `{"에스프레소", "우유", "초코시럽", "얼음"}`에 모두 있으면 `바로 만들 수 있습니다.`, 아니면 부족한 재료를 출력하세요. 부분집합 확인과 차집합을 씁니다.

::: details 정답 보기
```python
# ex3.py
recipe = {"에스프레소", "우유", "바닐라시럽"}
pantry = {"에스프레소", "우유", "초코시럽", "얼음"}
if recipe <= pantry:
    print("바로 만들 수 있습니다.")
else:
    missing = recipe - pantry
    print("부족한 재료:", ", ".join(sorted(missing)))
```

```text
부족한 재료: 바닐라시럽
```
:::

### 문제 4 ⭐⭐ 수강 과목 분석

학생별 수강 과목이 집합으로 있습니다. (1) 모든 학생이 듣는 과목 (2) 한 명만 듣는 과목 (3) 전체 과목을 출력하세요.

```python
classes = {
    "김하나": {"파이썬", "통계", "영어"},
    "이두리": {"파이썬", "영어", "디자인"},
    "박세나": {"파이썬", "영어", "통계", "회계"},
}
```

::: details 정답 보기
```python
# ex4.py
classes = {
    "김하나": {"파이썬", "통계", "영어"},
    "이두리": {"파이썬", "영어", "디자인"},
    "박세나": {"파이썬", "영어", "통계", "회계"},
}

everyone = None
count = {}
for name, subjects in classes.items():
    if everyone is None:
        everyone = set(subjects)
    else:
        everyone &= subjects
    for s in subjects:
        count[s] = count.get(s, 0) + 1

only_one = set()
for s, n in count.items():
    if n == 1:
        only_one.add(s)

print("모두 듣는 과목:", sorted(everyone))
print("한 명만 듣는 과목:", sorted(only_one))
print("전체 과목:", sorted(set().union(*classes.values())))
```

```text
모두 듣는 과목: ['영어', '파이썬']
한 명만 듣는 과목: ['디자인', '회계']
전체 과목: ['디자인', '영어', '통계', '파이썬', '회계']
```

- 첫 학생의 과목으로 `everyone`을 시작하고, 다음 학생마다 `&=`로 교집합을 좁혀 갑니다. `set(subjects)`로 사본을 만든 이유는, 그냥 `everyone = subjects`라고 쓰면 `&=`가 김하나의 과목 집합 자체를 줄여 버리기 때문입니다([변경 가능성과 복사](./08-mutability-copy)).
- `set().union(*classes.values())`는 빈 집합에 모든 학생의 과목 집합을 풀어 넘겨 한 번에 합집합을 구합니다. `union`은 이터러블을 여러 개 받을 수 있습니다.
:::

### 문제 5 ⭐⭐⭐ 순서와 상관없는 세트 메뉴

세트 메뉴 가격표를 frozenset 키로 만들어, 손님이 어떤 순서로 주문해도 세트 가격이 적용되게 하세요. 세트가 아니면 단품 가격을 더합니다.

```python
single = {"커피": 4500, "쿠키": 2500, "케이크": 5500, "우유": 3000}
orders = [["쿠키", "커피"], ["케이크", "커피"], ["우유", "쿠키"], ["커피"]]
```

세트: 커피 + 쿠키 6000원, 커피 + 케이크 9000원

::: details 정답 보기
```python
# ex5.py
single = {"커피": 4500, "쿠키": 2500, "케이크": 5500, "우유": 3000}
combo = {
    frozenset(["커피", "쿠키"]): 6000,
    frozenset(["커피", "케이크"]): 9000,
}

orders = [["쿠키", "커피"], ["케이크", "커피"], ["우유", "쿠키"], ["커피"]]
for items in orders:
    key = frozenset(items)
    if key in combo:
        print(f"{' + '.join(items)}: 세트 {combo[key]}원")
    else:
        total = 0
        for item in items:
            total += single[item]
        print(f"{' + '.join(items)}: 단품 합계 {total}원")
```

```text
쿠키 + 커피: 세트 6000원
케이크 + 커피: 세트 9000원
우유 + 쿠키: 단품 합계 5500원
커피: 단품 합계 4500원
```

주문은 `["쿠키", "커피"]` 순서였지만 frozenset으로 바꾸면 순서가 사라지므로 세트 키 `frozenset(["커피", "쿠키"])`와 같은 값이 됩니다. 단, 같은 메뉴를 두 개 주문하면(`["커피", "커피"]`) 집합에서는 하나로 합쳐진다는 한계가 있습니다. 개수까지 따지려면 [Counter](./07-collections)를 씁니다.
:::

## 확인 퀴즈

1. `type({})`와 `type(set())`의 결과는 각각 무엇인가요?
2. `len({1, 2, 2, 3, 3, 3})`은 얼마인가요?
3. `{1, 2, 3} - {2, 4}`와 `{2, 4} - {1, 2, 3}`의 결과는 무엇인가요?
4. `remove`와 `discard`는 어떤 경우에 다르게 동작하나요?
5. 집합을 딕셔너리의 키로 쓰고 싶을 때는 어떻게 해야 하나요?

::: details 정답 보기
1. `<class 'dict'>`와 `<class 'set'>`. 빈 집합은 `set()`으로만 만듭니다.
2. 3. 중복이 하나로 합쳐집니다.
3. `{1, 3}`과 `{4}`. 차집합은 순서에 따라 결과가 다릅니다.
4. 없는 값을 지울 때, `remove`는 `KeyError`를 내고 `discard`는 아무 일도 하지 않습니다.
5. 일반 집합은 가변이라 해시할 수 없으므로 `frozenset`으로 바꿔 키로 씁니다.
:::

## 정리

- 집합은 **중복 없고 순서 없는** 값 모음입니다. `{1, 2}` 또는 `set(이터러블)`로 만들고, 빈 집합은 `set()`입니다.
- `set(리스트)`로 중복을 없앱니다. 순서를 지키려면 `list(dict.fromkeys(리스트))`를 씁니다.
- 추가는 `add`(하나) · `update`(여러 개), 삭제는 `remove`(없으면 `KeyError`) · `discard`(없어도 조용히).
- 합집합 `|`, 교집합 `&`, 차집합 `-`, 대칭 차집합 `^`. 포함 관계는 `<=` · `>=` · `isdisjoint`.
- 집합의 `in`은 해시 덕분에 요소 수와 상관없이 빠릅니다.
- 요소는 해시 가능해야 하고, 바꿀 수 없는 집합이 필요하면 `frozenset`을 씁니다.
- 출력 순서는 실행마다 달라질 수 있으니, 보여 줄 때는 `sorted()`를 씁니다.

## 다음 단계

[컴프리헨션: 리스트 · 딕셔너리 · 집합](./05-comprehension)에서 지금까지 for와 `append` · `add` · 대입으로 여러 줄에 걸쳐 만들던 리스트 · 딕셔너리 · 집합을 한 줄로 만드는 방법을 배웁니다.
