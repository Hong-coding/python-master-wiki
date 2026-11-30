---
title: '인수 심화: 기본값 · 키워드 · *args · **kwargs'
---

# 인수 심화: 기본값 · 키워드 · `*args` · `**kwargs`

<LessonMeta level="입문" :minutes="50" prev="def로 함수를 만들고, 매개변수로 값을 받아 return으로 돌려줬습니다." />

## 이번에 배울 것

- **기본값(default value)**: 인수를 생략할 수 있는 매개변수
- **키워드 인수(keyword argument)**: `size="L"`처럼 이름을 붙여 넘기는 인수
- 위치 인수와 키워드 인수를 섞을 때의 순서 규칙
- **키워드 전용 매개변수**(`*` 뒤): 반드시 이름을 붙여야 하는 매개변수
- **위치 전용 매개변수**(`/` 앞, 3.8+): 이름을 붙일 수 없는 매개변수
- `*args`: 개수가 정해지지 않은 위치 인수를 튜플로 받기
- `**kwargs`: 개수가 정해지지 않은 키워드 인수를 딕셔너리로 받기
- 호출할 때의 **인수 언패킹**: `함수(*리스트)`, `함수(**딕셔너리)`
- **가변 기본값 함정**: `def f(x=[])`가 위험한 이유와 `None` 관용구

## 먼저 알아 둘 것

- 함수 정의·호출, 매개변수와 인수, `return`([함수 만들기](./05-functions))
- `for` 반복([for 반복과 range · enumerate · zip](./04-for-range))
- 조건 표현식 `A if 조건 else B`([조건문](./01-if))

이 레슨에는 리스트(`[...]`), 튜플(`(...)`), 딕셔너리(`{"키": 값}`)가 잠깐씩 나옵니다. 각각 [리스트](../part3-collections/01-list), [튜플과 언패킹](../part3-collections/02-tuple-unpacking), [딕셔너리](../part3-collections/03-dict)에서 제대로 배우므로, 여기서는 "여러 값을 묶어 담는 그릇" 정도로 읽고 넘어가도 됩니다.

## 비유로 이해하기

카페 **주문서**를 떠올려 봅니다.

- 주문서에는 "메뉴 / 수량 / 사이즈" 칸이 있습니다. 손님이 수량과 사이즈를 비워 두면 직원은 "1잔, M 사이즈"로 받습니다. 이것이 **기본값**입니다.
- 손님이 "아메리카노, 사이즈는 L로요"라고 칸 이름을 말하면서 주문하면 순서를 몰라도 됩니다. 이것이 **키워드 인수**입니다.
- "샷 추가 여부는 꼭 '샷 추가'라고 말씀해 주세요"라는 규칙이 있는 칸은 **키워드 전용**입니다. "아메리카노, 2, 네" 하면 "네"가 무엇인지 헷갈리기 때문입니다.
- 장바구니에 "담고 싶은 만큼" 담는 칸은 `*args`, "기타 요청 사항(이름: 내용)"을 원하는 만큼 적는 칸은 `**kwargs`입니다.

## 개념 설명

### 기본값: 생략할 수 있는 매개변수

매개변수 이름 뒤에 `=값`을 붙이면, 호출할 때 그 인수를 생략할 수 있습니다. 생략하면 기본값이 쓰입니다.

```python
# default_value.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


order("아메리카노")
order("카페라테", 2)
order("바닐라라테", 3, "L")
```

```text
아메리카노 M 사이즈 1잔
카페라테 M 사이즈 2잔
바닐라라테 L 사이즈 3잔
```

- `order("아메리카노")`: `menu`만 넣었습니다. `count`는 기본값 `1`, `size`는 기본값 `"M"`이 쓰입니다.
- `order("카페라테", 2)`: 두 번째 인수 `2`가 `count`에 들어가고, `size`만 기본값입니다.
- `order("바닐라라테", 3, "L")`: 모든 매개변수에 값을 넣었으므로 기본값은 쓰이지 않습니다.

기본값이 없는 `menu`는 **필수 매개변수**, 기본값이 있는 `count`, `size`는 **선택 매개변수**입니다. 대부분의 손님이 같은 값을 고르는 칸에 기본값을 주면 호출하는 코드가 짧아집니다.

REPL에서 확인해 보면, 기본값은 함수의 `__defaults__` 속성에 튜플로 저장되어 있습니다.

```python
>>> def order(menu, count=1, size="M"):
...     return f"{menu} {size} {count}잔"
...
>>> order("아메리카노")
'아메리카노 M 1잔'
>>> order("아메리카노", 3)
'아메리카노 M 3잔'
>>> order("아메리카노", size="L")
'아메리카노 L 1잔'
>>> order.__defaults__
(1, 'M')
```

마지막 줄은 이 레슨 끝의 "가변 기본값 함정"을 이해하는 열쇠이므로 기억해 둡니다. **기본값은 함수를 정의할 때 딱 한 번 만들어져 함수에 붙어 있습니다.**

::: warning 기본값이 있는 매개변수는 뒤에 둡니다
`def order(count=1, menu):`처럼 기본값 있는 매개변수 뒤에 기본값 없는 매개변수를 두면 `SyntaxError`가 납니다. 인수를 위치로 채울 때 어느 칸을 비운 것인지 알 수 없기 때문입니다. 아래 "자주 하는 실수"에서 실제 오류를 봅니다.
:::

### 키워드 인수: 이름을 붙여 넘기기

`order("아메리카노", size="L")`처럼 **매개변수 이름=값** 모양으로 넘기는 인수를 키워드 인수라고 합니다. 앞 레슨에서 쓴, 순서로 짝을 짓는 인수는 위치 인수입니다.

```python
# keyword_args.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


order("아메리카노", size="L")
order(size="S", menu="카페모카", count=2)
order("녹차라테", count=4)
```

```text
아메리카노 L 사이즈 1잔
카페모카 S 사이즈 2잔
녹차라테 M 사이즈 4잔
```

키워드 인수의 장점은 세 가지입니다.

1. **중간 칸을 건너뛸 수 있습니다.** `count`는 기본값으로 두고 `size`만 바꾸고 싶을 때 `order("아메리카노", size="L")`이라고 씁니다. 위치 인수만으로는 `order("아메리카노", 1, "L")`처럼 `count`를 굳이 적어야 합니다.
2. **순서를 몰라도 됩니다.** `order(size="S", menu="카페모카", count=2)`처럼 이름만 맞으면 어떤 순서로 써도 됩니다.
3. **읽기 쉽습니다.** `order("녹차라테", 4)`보다 `order("녹차라테", count=4)`가 4의 뜻을 바로 알려 줍니다. 특히 `True`, `False`, 숫자처럼 뜻이 드러나지 않는 값은 키워드로 넘기는 편이 좋습니다.

사실 여러분은 이미 키워드 인수를 써 왔습니다. `print`의 `sep`, `end`가 키워드 인수입니다.

```python
# builtin_kw.py
print("아메리카노", "카페라테", sep=" | ", end=" <끝>\n")
print(sorted([3, 1, 2], reverse=True))
```

```text
아메리카노 | 카페라테 <끝>
[3, 2, 1]
```

`sorted`의 `reverse=True`도 키워드 인수입니다(정렬은 [정렬: sorted · key · lambda](../part3-collections/06-sorting)에서 배웁니다).

### 위치 인수와 키워드 인수를 섞는 규칙

둘을 섞어 쓸 때는 규칙이 하나 있습니다. **위치 인수가 먼저, 키워드 인수가 나중**입니다.

```text
order("아메리카노", 2, size="L")     # 됨: 위치, 위치, 키워드
order("아메리카노", size="L", count=2)  # 됨: 위치, 키워드, 키워드
order(menu="아메리카노", 2)          # 안 됨: 키워드 뒤에 위치
```

또 한 매개변수에 값을 두 번 넣을 수 없습니다. `order("아메리카노", menu="카페라테")`는 첫 번째 위치 인수가 이미 `menu`를 채웠는데 키워드로 또 넣은 것이므로 오류입니다. 두 경우 모두 "자주 하는 실수"에서 실제 오류 메시지를 봅니다.

Python이 인수를 매개변수에 짝짓는 순서는 이렇습니다.

```mermaid
flowchart TD
  s["호출: order(#quot;아메리카노#quot;, size=#quot;L#quot;)"] --> p["1. 위치 인수를 앞에서부터 채움<br/>menu = #quot;아메리카노#quot;"]
  p --> k["2. 키워드 인수를 이름으로 채움<br/>size = #quot;L#quot;"]
  k --> d["3. 아직 빈 칸은 기본값으로<br/>count = 1"]
  d --> c{"4. 그래도 빈 칸이 있나?"}
  c -->|"예"| e["TypeError: missing ... argument"]
  c -->|"아니요"| run["함수 본문 실행"]
```

위치로 먼저 채우고, 이름으로 채우고, 남은 칸은 기본값으로 채운 뒤, 그래도 빈 필수 칸이 있으면 오류를 냅니다. 이미 찬 칸을 또 채우려 하거나, 없는 이름을 쓰면 그 자리에서 오류가 납니다.

### 키워드 전용 매개변수: `*` 뒤에 둔 매개변수

다음 함수를 호출한 코드를 봅니다.

```text
transfer_points("박세나", 100, True)
```

`True`가 무엇을 뜻하는지 함수 정의를 열어 보지 않으면 알 수 없습니다. 이런 매개변수는 **반드시 이름을 붙여서만** 넘기도록 강제할 수 있습니다. 매개변수 목록에 `*`를 하나 쓰면, 그 뒤의 매개변수는 모두 키워드 전용(keyword-only)이 됩니다.

```python
# kwonly.py
def transfer_points(name, points, *, notify=False):
    print(f"{name}님에게 {points}점 적립")
    if notify:
        print("  → 문자 알림 발송")


transfer_points("김하나", 500, notify=True)
transfer_points("이두리", 300)
transfer_points("박세나", 100, True)
```

```text
김하나님에게 500점 적립
  → 문자 알림 발송
이두리님에게 300점 적립
Traceback (most recent call last):
  File "C:\py-practice\kwonly.py", line 10, in <module>
    transfer_points("박세나", 100, True)
    ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
TypeError: transfer_points() takes 2 positional arguments but 3 were given
```

- `*` 자체는 매개변수가 아니라 **"여기부터 키워드 전용"이라는 구분선**입니다.
- `notify=True`처럼 이름을 붙이면 됩니다. 생략하면 기본값 `False`입니다.
- 이름 없이 `True`를 세 번째 위치에 넣으면, 위치 인수는 2개(`name`, `points`)까지만 받는다는 오류가 납니다.

키워드 전용 매개변수에 기본값이 없으면 **필수 키워드 인수**가 됩니다.

```python
# kwonly_missing.py
def show(a, *, c):
    print(a, c)


show(1)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\kwonly_missing.py", line 6, in <module>
    show(1)
    ~~~~^^^
TypeError: show() missing 1 required keyword-only argument: 'c'
```

`show(1, c=3)`처럼 이름을 붙여 넘겨야 합니다. 키워드 전용 매개변수는 기본값 없는 것이 기본값 있는 것 뒤에 와도 됩니다(어차피 이름으로 채우니 순서 문제가 없습니다).

::: tip 언제 키워드 전용으로 만드나요?
`True`/`False` 스위치, 단위가 헷갈리는 숫자(`timeout=5`), 나중에 추가한 선택 옵션은 키워드 전용으로 두는 것이 좋습니다. 호출하는 코드가 스스로 설명이 되고, 나중에 매개변수 순서를 바꿔도 호출하는 쪽이 깨지지 않습니다. 표준 라이브러리의 `sorted(iterable, *, key=None, reverse=False)`도 이렇게 정의되어 있습니다.
:::

### 위치 전용 매개변수: `/` 앞에 둔 매개변수 (3.8+)

반대로 **이름을 붙일 수 없게** 막을 수도 있습니다. 매개변수 목록에 `/`를 쓰면 그 앞의 매개변수는 위치 전용(positional-only)이 됩니다. Python 3.8부터 쓸 수 있는 문법입니다.

```python
# posonly.py
def discount(price, rate, /):
    return int(price * (1 - rate))


print(discount(5000, 0.1))
print(discount(price=5000, rate=0.1))
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\posonly.py", line 7, in <module>
    print(discount(price=5000, rate=0.1))
          ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^
TypeError: discount() got some positional-only arguments passed as keyword arguments: 'price, rate'
```

왜 이름을 막을까요?

- **매개변수 이름을 나중에 바꿔도 안전합니다.** 아무도 `price=`라고 부를 수 없으니, 이름을 `amount`로 바꿔도 호출하는 코드가 깨지지 않습니다. 라이브러리를 만들어 남에게 줄 때 쓸모가 있습니다.
- **이름이 아무 뜻이 없을 때** 씁니다. 내장 함수 `len(obj, /)`, `abs(x, /)`가 그 예입니다. `len(obj=[1, 2])`라고 부를 이유가 없습니다.

입문 단계에서 `/`를 직접 쓸 일은 드뭅니다. 다만 `help(len)`이나 공식 문서에서 `/`를 보면 "이 앞은 이름 없이 순서대로 넣는 칸"이라고 읽을 줄 알면 됩니다.

### `/`와 `*`를 함께 쓰기

둘을 함께 쓰면 매개변수가 세 구역으로 나뉩니다.

```python
# slash_star.py
def make_drink(menu, /, size="M", *, ice=True):
    kind = "아이스" if ice else "따뜻한"
    print(f"{kind} {menu} {size}")


make_drink("아메리카노")
make_drink("카페라테", "L")
make_drink("카페라테", size="S", ice=False)
```

```text
아이스 아메리카노 M
아이스 카페라테 L
따뜻한 카페라테 S
```

```mermaid
flowchart LR
  a["menu<br/>위치 전용"] --- s1["/"]
  s1 --- b["size<br/>위치 또는 키워드"]
  b --- s2["*"]
  s2 --- c["ice<br/>키워드 전용"]
```

| 구역 | 매개변수 | 넘기는 방법 |
|---|---|---|
| `/` 앞 | `menu` | 위치로만: `make_drink("카페라테")` |
| `/`와 `*` 사이 | `size` | 위치 또는 키워드: `"L"` 또는 `size="L"` |
| `*` 뒤 | `ice` | 키워드로만: `ice=False` |

`/`도 `*`도 없는 보통 매개변수는 가운데 구역, 즉 위치와 키워드 둘 다 됩니다. 지금까지 만든 함수는 모두 이 구역만 썼습니다.

### `*args`: 개수가 정해지지 않은 위치 인수

가격을 몇 개 넣을지 모르는 합계 함수를 만들어 봅니다. 매개변수 이름 앞에 별표 `*`를 하나 붙이면, 남는 위치 인수를 **모두 모아 튜플 하나로** 받습니다.

```python
# args_demo.py
def total_price(*prices):
    print("prices =", prices)
    total = 0
    for p in prices:
        total += p
    return total


print(total_price(4500))
print(total_price(4500, 5000, 3000))
print(total_price())
```

```text
prices = (4500,)
4500
prices = (4500, 5000, 3000)
12500
prices = ()
0
```

- 인수가 1개면 `(4500,)`처럼 요소 하나짜리 튜플입니다. 끝의 쉼표는 "괄호로 감싼 숫자가 아니라 튜플"이라는 표시입니다.
- 인수가 없으면 빈 튜플 `()`가 되어 `for`가 한 번도 돌지 않고 `0`을 돌려줍니다.
- 튜플은 `for`로 하나씩 꺼낼 수 있습니다.

이름은 무엇이든 되지만 관례상 `args`(arguments의 줄임)라고 짓습니다. 뜻이 분명하면 `*prices`, `*names`처럼 써도 좋습니다. 중요한 것은 이름이 아니라 **별표 하나**입니다.

`*args`는 보통 매개변수와 함께 쓸 수 있습니다. `*args` 뒤에 오는 매개변수는 자동으로 **키워드 전용**이 됩니다. 앞에서 본 `*` 구분선과 같은 효과입니다.

```python
# args_mix.py
def print_receipt(customer, *items, sep=" / "):
    print(f"[{customer}] " + sep.join(items))


print_receipt("김하나", "아메리카노", "치즈케이크")
print_receipt("이두리", "카페라테", "마들렌", "쿠키", sep=", ")
```

```text
[김하나] 아메리카노 / 치즈케이크
[이두리] 카페라테, 마들렌, 쿠키
```

첫 번째 인수는 `customer`가 가져가고, 나머지 위치 인수는 모두 `items`에 모입니다. `sep`은 `*items` 뒤에 있으므로 `sep=", "`처럼 이름을 붙여야만 넘길 수 있습니다. 이름 없이 넣으면 `items`에 함께 빨려 들어갑니다. `print`가 바로 이런 모양(`print(*objects, sep=' ', end='\n', ...)`)입니다.

### `**kwargs`: 개수가 정해지지 않은 키워드 인수

별표를 두 개 붙이면, 정해 두지 않은 이름의 키워드 인수를 **모두 모아 딕셔너리로** 받습니다.

```python
# kwargs_demo.py
def make_profile(name, **options):
    print("options =", options)
    print(f"이름: {name}")
    for key, value in options.items():
        print(f"  {key}: {value}")


make_profile("김하나", grade="골드", points=1200)
make_profile("이두리")
```

```text
options = {'grade': '골드', 'points': 1200}
이름: 김하나
  grade: 골드
  points: 1200
options = {}
이름: 이두리
```

- `grade="골드", points=1200`이 `{'grade': '골드', 'points': 1200}`이라는 딕셔너리로 모였습니다. 키워드 이름이 문자열 **키**가 되고, 값이 **값**이 됩니다.
- 키워드 인수가 없으면 빈 딕셔너리 `{}`입니다.
- `options.items()`는 딕셔너리의 (키, 값) 쌍을 하나씩 꺼내 줍니다. 딕셔너리 순회는 [딕셔너리](../part3-collections/03-dict)에서 자세히 배웁니다.

관례상 이름은 `kwargs`(keyword arguments)입니다. `**kwargs`는 "설정 옵션을 원하는 만큼 받는" 함수, 받은 옵션을 다른 함수에 그대로 넘겨주는 함수에서 자주 봅니다.

### 모든 종류를 한 함수에: 매개변수 순서

지금까지 본 것을 모두 쓰면 매개변수는 이 순서로 적어야 합니다.

```text
def 함수(위치전용, /, 보통, 기본값있는보통=값, *args, 키워드전용, 키워드전용=값, **kwargs):
```

```python
# all_kinds.py
def show(a, b=2, *args, c, d=4, **kwargs):
    print(f"a={a} b={b} args={args} c={c} d={d} kwargs={kwargs}")


show(1, c=3)
show(1, 20, 30, 40, c=3, e=5, f=6)
```

```text
a=1 b=2 args=() c=3 d=4 kwargs={}
a=1 b=20 args=(30, 40) c=3 d=4 kwargs={'e': 5, 'f': 6}
```

두 번째 호출을 짝지어 보면 이렇습니다.

| 인수 | 들어간 곳 | 이유 |
|---|---|---|
| `1` | `a` | 첫 번째 위치 |
| `20` | `b` | 두 번째 위치(기본값 2를 덮어씀) |
| `30, 40` | `args` | 남은 위치 인수는 모두 `*args`로 |
| `c=3` | `c` | 키워드 전용, 이름이 맞음 |
| (없음) | `d` | 기본값 4 |
| `e=5, f=6` | `kwargs` | 정해 둔 이름이 아니므로 `**kwargs`로 |

실무에서 한 함수에 이 모든 종류를 다 쓰는 일은 드뭅니다. 대부분은 "보통 매개변수 + 기본값" 조합이고, 필요할 때 `*`나 `*args`/`**kwargs`를 하나 더하는 정도입니다.

### 인수 언패킹: 호출할 때 `*`와 `**`

별표는 **호출하는 쪽**에서도 씁니다. 이때는 뜻이 반대로, 묶여 있는 값을 **풀어서** 인수로 넘깁니다.

```python
# unpack_call.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


item = ["카페라테", 2, "L"]
order(*item)

options = {"menu": "아메리카노", "size": "S"}
order(**options)

order("녹차라테", **{"count": 3})
```

```text
카페라테 L 사이즈 2잔
아메리카노 S 사이즈 1잔
녹차라테 M 사이즈 3잔
```

- `order(*item)`은 `order("카페라테", 2, "L")`과 같습니다. 리스트(또는 튜플)의 요소를 순서대로 **위치 인수**로 풉니다.
- `order(**options)`는 `order(menu="아메리카노", size="S")`와 같습니다. 딕셔너리의 키를 이름으로, 값을 값으로 하는 **키워드 인수**로 풉니다.
- 보통 인수와 섞어 쓸 수도 있습니다.

`print`와 함께 쓰면 리스트의 내용을 대괄호 없이 찍을 수 있습니다.

```python
# unpack_print.py
prices = [4500, 5000, 3000]
print(prices)
print(*prices)
print(*prices, sep=" + ")
```

```text
[4500, 5000, 3000]
4500 5000 3000
4500 + 5000 + 3000
```

`print(*prices)`는 `print(4500, 5000, 3000)`과 같아서 값 사이에 공백이 하나씩 들어갑니다.

| 위치 | `*` | `**` |
|---|---|---|
| 정의(`def` 줄) | 남는 위치 인수를 튜플로 **모음** | 남는 키워드 인수를 딕셔너리로 **모음** |
| 호출(괄호 안) | 리스트·튜플을 위치 인수로 **풂** | 딕셔너리를 키워드 인수로 **풂** |

별표가 `def` 줄에 있으면 "모은다", 호출 괄호 안에 있으면 "푼다"로 읽습니다. 언패킹은 [튜플과 언패킹](../part3-collections/02-tuple-unpacking)에서 변수 대입으로도 다시 만납니다.

### 가변 기본값 함정

이 레슨에서 가장 중요한 경고입니다. 장바구니에 메뉴를 담는 함수를 만들었습니다. 장바구니를 넘기지 않으면 빈 장바구니에서 시작하려고 기본값을 `[]`로 줬습니다.

```python
# mutable_default.py
def add_item(item, cart=[]):
    cart.append(item)
    return cart


print(add_item("아메리카노"))
print(add_item("카페라테"))
print(add_item("마들렌"))
```

```text
['아메리카노']
['아메리카노', '카페라테']
['아메리카노', '카페라테', '마들렌']
```

매번 빈 장바구니에서 시작할 줄 알았는데, **앞 손님의 메뉴가 계속 쌓입니다.** 김하나의 장바구니에 이두리의 주문이 들어간 셈입니다.

원인은 앞에서 본 "기본값은 함수를 정의할 때 **딱 한 번** 만들어진다"는 규칙입니다. 기본값을 직접 들여다보면 확인할 수 있습니다.

```python
# default_eval_once.py
def add_item(item, cart=[]):
    cart.append(item)
    return cart


print(add_item.__defaults__)
add_item("아메리카노")
add_item("카페라테")
print(add_item.__defaults__)
```

```text
([],)
(['아메리카노', '카페라테'],)
```

```mermaid
flowchart LR
  def["def 실행 시점<br/>빈 리스트 1개 생성"] --> L[("기본값 리스트<br/>(함수에 붙어 있음)")]
  c1["add_item(#quot;아메리카노#quot;)"] -->|"cart가 같은 리스트를 가리킴"| L
  c2["add_item(#quot;카페라테#quot;)"] -->|"또 같은 리스트"| L
  c3["add_item(#quot;마들렌#quot;)"] -->|"또 같은 리스트"| L
```

`def` 줄이 실행될 때 빈 리스트 **하나**가 만들어져 함수에 붙습니다. 그 뒤 `cart`를 생략한 모든 호출은 **같은 리스트 하나**를 함께 씁니다. `append`는 리스트 자체를 바꾸므로(리스트는 변경 가능한(mutable) 자료형입니다) 바뀐 내용이 다음 호출까지 남습니다. 숫자·문자열·`None`처럼 바꿀 수 없는(immutable) 값은 기본값으로 써도 이런 문제가 없습니다. 변경 가능성은 [변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 자세히 다룹니다.

**해결: 기본값을 `None`으로 두고, 함수 안에서 새로 만듭니다.**

```python
# mutable_default_fix.py
def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart


print(add_item("아메리카노"))
print(add_item("카페라테"))
my_cart = ["쿠키"]
print(add_item("마들렌", my_cart))
```

```text
['아메리카노']
['카페라테']
['쿠키', '마들렌']
```

`cart = []`가 함수 **본문 안**에 있으므로 호출할 때마다 새 리스트가 만들어집니다. 장바구니를 직접 넘기면(`my_cart`) 그것을 그대로 씁니다. 이 `None` 관용구는 Python 코드에서 매우 자주 보이므로 모양을 통째로 외워 둡니다.

::: danger 기본값에 리스트·딕셔너리·집합을 쓰지 마세요
`def f(x=[])`, `def f(x={})`, `def f(x=set())`는 모두 같은 함정에 빠집니다. 오류 메시지가 나지 않고 결과만 조용히 틀어지기 때문에, 실제 서비스에서 "다른 사용자의 데이터가 섞여 보이는" 심각한 버그로 이어질 수 있습니다. 변경 가능한 값이 기본값으로 필요하면 항상 `None`을 기본값으로 두고 본문에서 만듭니다. [ruff](../part9-tools/03-ruff)의 `B006` 규칙이 이 실수를 자동으로 찾아 줍니다.
:::

## 자주 하는 실수

### 1. 기본값 있는 매개변수 뒤에 기본값 없는 매개변수를 뒀다

```python
# default_order_err.py
def order(count=1, menu):
    print(f"{menu} {count}잔")
```

```text
  File "C:\py-practice\default_order_err.py", line 2
    def order(count=1, menu):
                       ^^^^
SyntaxError: parameter without a default follows parameter with a default
```

**원인**: `order("아메리카노")`라고 부르면 `"아메리카노"`가 첫 칸 `count`에 들어갈지, 기본값을 쓰고 `menu`에 들어갈지 정할 수 없습니다. 그래서 Python은 정의 단계에서 막습니다.

**해결**: 필수 매개변수를 앞에, 기본값 있는 매개변수를 뒤에 둡니다: `def order(menu, count=1):`.

### 2. 키워드 인수 뒤에 위치 인수를 썼다

```python
# positional_after_kw.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


order(menu="아메리카노", 2)
```

```text
  File "C:\py-practice\positional_after_kw.py", line 6
    order(menu="아메리카노", 2)
                         ^
SyntaxError: positional argument follows keyword argument
```

**원인**: 키워드 인수 뒤에 위치 인수가 오면 그 값이 몇 번째 칸인지 정할 수 없습니다.

**해결**: 위치 인수를 모두 앞에 씁니다: `order("아메리카노", 2)` 또는 `order("아메리카노", count=2)`.

### 3. 같은 매개변수에 값을 두 번 넣었다

```python
# dup_arg.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


order("아메리카노", menu="카페라테")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\dup_arg.py", line 6, in <module>
    order("아메리카노", menu="카페라테")
    ~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: order() got multiple values for argument 'menu'
```

**원인**: 첫 번째 위치 인수 `"아메리카노"`가 이미 `menu`를 채웠는데, `menu="카페라테"`로 또 넣었습니다.

**해결**: 한 매개변수에는 위치나 키워드 중 한 가지로만 값을 넣습니다.

### 4. 매개변수 이름을 잘못 썼다

```python
# unknown_kw.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


order("아메리카노", cnt=2)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unknown_kw.py", line 6, in <module>
    order("아메리카노", cnt=2)
    ~~~~~^^^^^^^^^^^^^^^^^^^^^
TypeError: order() got an unexpected keyword argument 'cnt'
```

**원인**: `order`에는 `cnt`라는 매개변수가 없습니다. 키워드 인수의 이름은 `def` 줄의 매개변수 이름과 글자 하나까지 같아야 합니다.

**해결**: `count=2`로 고칩니다. VS Code에서 함수 이름 뒤에 괄호를 열면 매개변수 이름 목록이 말풍선으로 뜨므로 그것을 보고 씁니다.

### 5. 언패킹한 요소 개수가 맞지 않는다

```python
# unpack_err.py
def order(menu, count=1, size="M"):
    print(f"{menu} {size} 사이즈 {count}잔")


item = ["카페라테", 2, "L", "샷 추가"]
order(*item)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unpack_err.py", line 7, in <module>
    order(*item)
    ~~~~~^^^^^^^
TypeError: order() takes from 1 to 3 positional arguments but 4 were given
```

**원인**: `*item`이 요소 4개를 위치 인수 4개로 풀었는데, `order`는 1~3개만 받습니다(`takes from 1 to 3`).

**해결**: 리스트의 요소 수를 매개변수에 맞추거나, 함수에 `*args`를 더해 남는 값을 받게 합니다.

### 6. 가변 기본값을 썼다

앞의 [가변 기본값 함정](#가변-기본값-함정)이 이 실수입니다. 오류 없이 결과만 틀어지므로 가장 위험합니다. 기본값으로 `[]`, `{}`를 쓰고 싶어지면 `None` 관용구를 떠올립니다.

## 직접 해 보기

### 문제 1 ⭐ 기본값이 있는 인사

`greet(name, greeting="안녕하세요")`를 만들어 `"인사말, 이름님!"`을 찍게 하고, 인사말을 생략·위치 인수·키워드 인수로 각각 호출해 보세요.

::: details 정답 보기
```python
# q1.py
def greet(name, greeting="안녕하세요"):
    print(f"{greeting}, {name}님!")


greet("김하나")
greet("이두리", "반갑습니다")
greet("박세나", greeting="또 오셨네요")
```

```text
안녕하세요, 김하나님!
반갑습니다, 이두리님!
또 오셨네요, 박세나님!
```
:::

### 문제 2 ⭐ 키워드 인수로 골라 넘기기

아래 함수를 그대로 두고, (1) 샷만 2로 바꾼 아메리카노, (2) 아이스·L 사이즈 카페라테를 주문하는 호출을 **키워드 인수**로 써 보세요.

```python
def make_coffee(menu, size="M", shot=1, ice=False):
    kind = "아이스" if ice else "따뜻한"
    print(f"{kind} {menu} {size} (샷 {shot})")
```

::: details 정답 보기
```python
# q2.py
def make_coffee(menu, size="M", shot=1, ice=False):
    kind = "아이스" if ice else "따뜻한"
    print(f"{kind} {menu} {size} (샷 {shot})")


make_coffee("아메리카노", shot=2)
make_coffee("카페라테", ice=True, size="L")
```

```text
따뜻한 아메리카노 M (샷 2)
아이스 카페라테 L (샷 1)
```

`shot`만 바꾸고 싶을 때 위치 인수로는 `size`까지 적어야 하지만(`make_coffee("아메리카노", "M", 2)`), 키워드 인수는 원하는 칸만 고를 수 있습니다. 키워드 인수끼리는 순서가 상관없습니다.
:::

### 문제 3 ⭐⭐ 몇 개든 받는 평균

점수를 몇 개든 받아 평균을 돌려주는 `average(*scores)`를 만드세요. 점수가 하나도 없으면 `0`을 돌려줍니다.

::: details 정답 보기
```python
# q3.py
def average(*scores):
    if len(scores) == 0:
        return 0
    total = 0
    for s in scores:
        total += s
    return total / len(scores)


print(average(80, 90, 100))
print(average(75))
print(average())
```

```text
90.0
75.0
0
```

인수가 없으면 `scores`는 빈 튜플이고 `len(scores)`는 0입니다. 이 검사 없이 나누면 `ZeroDivisionError`가 납니다. `/` 나눗셈은 항상 실수를 돌려주므로 `90.0`처럼 찍힙니다.
:::

### 문제 4 ⭐⭐ 주문 요약

주문자 이름, 메뉴 여러 개, 기타 옵션 여러 개를 받는 `order_summary(customer, *items, **options)`를 만들어 아래처럼 찍어 보세요.

```text
주문자: 김하나
메뉴 2개: 아메리카노, 마들렌
  takeout = True
  cup = 텀블러
```

::: details 정답 보기
```python
# q4.py
def order_summary(customer, *items, **options):
    print(f"주문자: {customer}")
    print(f"메뉴 {len(items)}개: {', '.join(items)}")
    for key, value in options.items():
        print(f"  {key} = {value}")


order_summary("김하나", "아메리카노", "마들렌", takeout=True, cup="텀블러")
```

```text
주문자: 김하나
메뉴 2개: 아메리카노, 마들렌
  takeout = True
  cup = 텀블러
```

첫 위치 인수는 `customer`, 나머지 위치 인수는 `items` 튜플, 키워드 인수는 `options` 딕셔너리에 모입니다. `", ".join(items)`는 문자열들을 쉼표로 이어 붙입니다([문자열 메서드와 f-string](../part1-basics/05-string-methods)).
:::

### 문제 5 ⭐⭐⭐ 로그 함수 버그 고치기

아래 함수는 날마다 새 로그를 만들려고 했는데 결과가 이상합니다. 원인을 설명하고, (1) 버그를 고치고, (2) 로그 앞에 붙는 말머리 `prefix`를 **키워드 전용** 매개변수(기본값 `"[LOG]"`)로 추가하세요.

```python
# q5_bug.py
def add_log(message, logs=[]):
    logs.append(message)
    return logs


day1 = add_log("오픈")
day2 = add_log("오픈")
print(day1)
print(day2)
```

```text
['오픈', '오픈']
['오픈', '오픈']
```

::: details 정답 보기
**원인**: 기본값 `[]`는 `def`가 실행될 때 한 번만 만들어지므로, `logs`를 생략한 두 호출이 같은 리스트를 함께 썼습니다. `day1`과 `day2`는 **같은 리스트**를 가리키므로 둘 다 `['오픈', '오픈']`으로 보입니다.

```python
# q5.py
def add_log(message, logs=None, *, prefix="[LOG]"):
    if logs is None:
        logs = []
    logs.append(f"{prefix} {message}")
    return logs


day1 = add_log("오픈")
day2 = add_log("오픈", prefix="[INFO]")
add_log("마감", day1)
print(day1)
print(day2)
```

```text
['[LOG] 오픈', '[LOG] 마감']
['[INFO] 오픈']
```

- 기본값을 `None`으로 바꾸고 본문에서 새 리스트를 만들었습니다.
- `*` 뒤의 `prefix`는 `prefix="[INFO]"`처럼 이름을 붙여야만 넘길 수 있습니다.
- `add_log("마감", day1)`은 기존 로그 리스트를 넘겼으므로 거기에 이어 붙습니다.
:::

## 확인 퀴즈

1. `def f(a, b=10):`에서 `f(1)`을 부르면 `b`의 값은 무엇인가요?
2. `f(x=1, 2)`가 오류인 이유는 무엇인가요?
3. `def f(a, *, b):`에서 `*`는 무슨 뜻인가요? `f(1, 2)`는 동작하나요?
4. `def f(*args, **kwargs):`를 `f(1, 2, x=3)`으로 부르면 `args`와 `kwargs`에는 각각 무엇이 들어가나요?
5. `def add(item, cart=[]):`가 위험한 이유와 고치는 방법은 무엇인가요?

::: details 정답 보기
1. `10`. 생략한 인수는 기본값이 쓰입니다.
2. 키워드 인수 뒤에 위치 인수가 올 수 없기 때문입니다(`SyntaxError: positional argument follows keyword argument`).
3. "여기부터 키워드 전용"이라는 구분선입니다. `b`는 `f(1, b=2)`처럼 이름을 붙여야 하므로 `f(1, 2)`는 `TypeError`가 납니다.
4. `args`는 튜플 `(1, 2)`, `kwargs`는 딕셔너리 `{'x': 3}`입니다.
5. 기본값 리스트가 정의할 때 한 번만 만들어져 모든 호출이 같은 리스트를 공유하므로, 앞 호출의 값이 남아 섞입니다. `cart=None`으로 두고 본문에서 `if cart is None: cart = []`로 새로 만듭니다.
:::

## 정리

- `매개변수=값`으로 기본값을 주면 인수를 생략할 수 있습니다. 기본값 있는 매개변수는 뒤에 둡니다.
- 키워드 인수(`size="L"`)는 순서와 상관없이 원하는 칸만 채우고, 코드의 뜻을 드러냅니다. 위치 인수가 먼저, 키워드 인수가 나중입니다.
- `*` 뒤는 키워드 전용, `/` 앞은 위치 전용(3.8+)입니다. 스위치·옵션은 키워드 전용이 안전합니다.
- `*args`는 남는 위치 인수를 튜플로, `**kwargs`는 남는 키워드 인수를 딕셔너리로 모읍니다.
- 호출할 때 `*리스트`는 위치 인수로, `**딕셔너리`는 키워드 인수로 풉니다.
- 기본값은 정의할 때 한 번만 만들어집니다. 리스트·딕셔너리를 기본값으로 쓰지 말고 `None` 관용구를 씁니다.

## 다음 단계

[스코프: 지역 · 전역 · global · nonlocal](./07-scope)에서 함수 안에서 만든 변수와 밖에서 만든 변수가 서로 어떻게 보이는지, 함수 안에서 바깥 변수를 바꾸려면 어떻게 해야 하는지 배웁니다.
