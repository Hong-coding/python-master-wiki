---
title: 'match 문: 구조적 패턴 매칭 (3.10+)'
---

# match 문: 구조적 패턴 매칭 (3.10+)

<LessonMeta level="입문" :minutes="35" prev="if · elif · else로 조건에 따라 갈래를 나누고, 참·거짓으로 취급되는 값을 배웠습니다." />

## 이번에 배울 것

- 값 하나를 여러 후보와 비교해 갈래를 나누는 `match` · `case` 문 (**Python 3.10부터**)
- 리터럴 패턴(정해진 값), 와일드카드 `_`, OR 패턴(`|`)
- 값을 꺼내 이름에 담는 **캡처 패턴**과, 조건을 덧붙이는 **가드**(`case ... if ...`)
- 리스트 모양을 보고 고르는 **시퀀스 패턴**(`["주문", menu]`, `*rest`)
- 딕셔너리 모양을 보고 고르는 **매핑 패턴**(`{"type": "delivery", ...}`)
- 자료형으로 고르는 클래스 패턴 맛보기(`int()`, `str()`), `as`로 이름 붙이기
- `match`를 쓸 때와 `if`/`elif`를 쓸 때 고르는 기준, 대표적인 함정

## 먼저 알아 둘 것

- `if` / `elif` / `else`와 들여쓰기([조건문: if · elif · else](./01-if))
- 문자열 메서드 `.split()`(공백으로 잘라 리스트로 만들기), `.strip()`, `.upper()`([문자열 메서드와 f-string](../part1-basics/05-string-methods))
- 리스트(`[...]`)와 딕셔너리(`{키: 값}`)는 Part 3에서 자세히 배웁니다. 이 레슨에서는 "여러 값을 순서대로 담은 것"(리스트)과 "이름표(키)로 값을 찾는 것"(딕셔너리) 정도로만 알면 충분합니다.
- 반복문 `for`가 몇몇 예제에 나옵니다. "목록의 값을 하나씩 꺼내 같은 코드를 실행한다"는 뜻이며 [for 반복과 range · enumerate · zip](./04-for-range)에서 자세히 배웁니다.

::: warning 버전 확인
`match` 문은 **Python 3.10 이상**에서만 동작합니다. 3.9 이하에서 실행하면 `SyntaxError`가 납니다. 터미널에서 `python --version`(Windows는 `py --version`도 가능)으로 버전을 확인합니다. 이 위키의 예제는 Python 3.13에서 실행했습니다.
:::

## 비유로 이해하기

`if`/`elif`가 "조건을 하나씩 물어보는 직원"이라면, `match`는 **우편물 분류 선반**입니다.

선반의 칸마다 "이런 모양의 우편물은 여기"라는 견본(패턴)이 붙어 있습니다. 우편물을 위 칸의 견본부터 차례로 대 보고, **모양이 처음 맞는 칸**에 넣습니다. 맨 아래 칸에는 "그 밖의 모든 것" 견본이 붙어 있습니다.

견본은 값 하나("서울"이라고 적힌 봉투)일 수도 있고, 모양("받는 사람과 주소가 적힌 두 줄짜리 봉투")일 수도 있습니다. 모양이 맞으면 **봉투에 적힌 내용을 꺼내 메모지(변수)에 옮겨 적어** 줍니다. 이 "모양 맞추기 + 내용 꺼내기"가 match 문의 핵심이고, 그래서 이름이 **구조적 패턴 매칭(structural pattern matching)** 입니다.

## 개념 설명

### 기본 모양: 리터럴 패턴과 와일드카드

```python
# size.py
size = input("컵 크기(S/M/L): ").strip().upper()
match size:
    case "S":
        price = 4000
    case "M":
        price = 4500
    case "L":
        price = 5000
    case _:
        price = 0
if price:
    print(f"{size} 사이즈: {price}원")
else:
    print(f"알 수 없는 크기: {size}")
```

`m`, `L`, `xl`을 입력해 세 번 실행한 결과입니다.

```text
컵 크기(S/M/L): m
M 사이즈: 4500원
```

```text
컵 크기(S/M/L): L
L 사이즈: 5000원
```

```text
컵 크기(S/M/L): xl
알 수 없는 크기: XL
```

| 부분 | 설명 |
|---|---|
| `match size:` | 검사할 값(주제, subject)을 정합니다. 끝에 콜론. |
| `case "S":` | 패턴. 값이 `"S"`와 같으면 이 블록을 실행합니다. |
| `case _:` | **와일드카드**. 무엇이든 맞습니다. `if`의 `else`와 같은 역할. |

- `case` 줄은 `match`보다 한 단계, 각 블록은 `case`보다 한 단계 더 들여 씁니다.
- 위의 `case`부터 차례로 대 보고 **처음 맞는 블록 하나만** 실행합니다. 다른 언어의 `switch`와 달리 다음 `case`로 흘러내려 가지 않으므로 `break`가 필요 없습니다.
- `"S"`처럼 정해진 값을 쓰는 패턴을 **리터럴 패턴(literal pattern)** 이라고 합니다. 문자열·숫자·`True`·`False`·`None`을 쓸 수 있습니다.

같은 일을 `if`/`elif`로 쓰면 이렇습니다.

```python
if size == "S":
    price = 4000
elif size == "M":
    price = 4500
elif size == "L":
    price = 5000
else:
    price = 0
```

이 정도 단순 비교라면 어느 쪽을 써도 괜찮습니다. `match`의 진짜 힘은 뒤에 나오는 **모양 맞추기와 꺼내기**에 있습니다.

### 맞는 case가 없으면

와일드카드 `case _:`가 없고 어떤 패턴도 맞지 않으면, 아무 블록도 실행하지 않고 `match` 문 다음 줄로 넘어갑니다. 오류는 나지 않습니다.

```python
# nomatch.py
size = "XL"
match size:
    case "S":
        print("작은 컵")
    case "M":
        print("중간 컵")
print("끝")
```

```text
끝
```

예상하지 못한 값을 조용히 무시하면 버그를 찾기 어려우므로, 실무에서는 대부분 마지막에 `case _:`를 두고 안내 문구를 출력하거나 오류를 냅니다.

### OR 패턴: 여러 값 중 하나

`|`(세로 막대)로 패턴을 이으면 "이 중 하나라도 맞으면"이라는 뜻입니다.

```python
# status.py
code = 404
match code:
    case 200 | 201:
        print("성공")
    case 400 | 404:
        print("요청을 확인하세요")
    case 500:
        print("서버 오류")
    case _:
        print("기타 코드")
```

```text
요청을 확인하세요
```

`case 400 | 404:`는 `if code == 400 or code == 404:`와 같습니다. `match` 안의 `|`는 비트 연산이 아니라 "또는"이라는 패턴 문법입니다.

### 캡처 패턴: 값을 이름에 담기

`case` 뒤에 따옴표 없는 **이름**을 쓰면, 그 이름은 비교 대상이 아니라 **"무엇이든 맞고, 그 값을 이 이름에 담아라"** 라는 뜻이 됩니다. 이것을 캡처 패턴(capture pattern)이라고 합니다.

```python
# capture.py
command = "환불"
match command:
    case "주문":
        print("주문을 받습니다.")
    case other:
        print(f"'{other}'은(는) 처리할 수 없는 명령입니다.")
```

```text
'환불'은(는) 처리할 수 없는 명령입니다.
```

`case other:`는 와일드카드처럼 무엇이든 맞지만, 맞은 값을 `other`라는 변수에 담아 블록 안에서 쓸 수 있게 해 줍니다. `_`는 "담지 않고 버린다"는 특별한 이름이라서 `_`에는 값이 담기지 않습니다.

::: warning 이름은 비교가 아니라 담기입니다
`case VIP:`라고 쓰면 "변수 `VIP`의 값과 같은가"가 아니라 "무엇이든 받아서 `VIP`에 담아라"가 됩니다. 이 함정은 "자주 하는 실수"에서 자세히 봅니다.
:::

### 가드: case에 조건 덧붙이기

패턴 뒤에 `if 조건`을 붙이면, 패턴이 맞고 **조건까지 참일 때만** 그 `case`를 고릅니다. 이 `if` 부분을 **가드(guard)** 라고 합니다.

```python
# guard.py
for total in [35000, 12000, 0, -500]:
    match total:
        case 0:
            msg = "주문 없음"
        case n if n < 0:
            msg = "금액 오류"
        case n if n >= 30000:
            msg = f"{n}원: 사은품 증정"
        case n:
            msg = f"{n}원: 일반 주문"
    print(msg)
```

```text
35000원: 사은품 증정
12000원: 일반 주문
주문 없음
금액 오류
```

`case n if n < 0:`은 "값을 `n`에 담고, `n < 0`이면 이 칸"이라는 뜻입니다. 가드가 거짓이면 다음 `case`로 넘어갑니다. `for total in [...]:`는 목록의 네 값을 하나씩 `total`에 넣으며 블록을 네 번 실행하는 반복문입니다.

이 예처럼 범위로 나누는 일만 한다면 `if`/`elif`가 더 자연스럽습니다. 가드는 다음에 나오는 **모양 패턴과 함께 쓸 때** 빛납니다.

### 시퀀스 패턴: 리스트 모양 맞추기

사용자가 입력한 명령을 `.split()`으로 잘라 리스트로 만들고, **단어 개수와 첫 단어**에 따라 처리하는 상황을 생각해 봅니다. `if`로 쓰면 길이 검사와 인덱스 꺼내기가 뒤섞이지만, 시퀀스 패턴(sequence pattern)을 쓰면 모양이 그대로 보입니다.

```python
# seq.py
for line in ["종료", "주문 아메리카노", "주문 라테 2", "취소 7", "주문", "도움말 하나 둘 셋"]:
    match line.split():
        case ["종료"]:
            print("프로그램을 끝냅니다.")
        case ["주문", menu]:
            print(f"{menu} 1잔 주문")
        case ["주문", menu, qty]:
            print(f"{menu} {qty}잔 주문")
        case ["취소", order_no]:
            print(f"{order_no}번 주문 취소")
        case ["도움말", *rest]:
            print(f"도움말 요청, 추가 단어: {rest}")
        case _:
            print(f"알 수 없는 명령: {line!r}")
```

```text
프로그램을 끝냅니다.
아메리카노 1잔 주문
라테 2잔 주문
7번 주문 취소
알 수 없는 명령: '주문'
도움말 요청, 추가 단어: ['하나', '둘', '셋']
```

- `["종료"]`: 항목이 **정확히 1개**이고 그 값이 `"종료"`인 리스트.
- `["주문", menu]`: 항목이 **정확히 2개**, 첫 항목이 `"주문"`. 두 번째 항목은 `menu`에 담깁니다.
- `["주문", menu, qty]`: 항목이 정확히 3개. 두 번째·세 번째를 각각 담습니다.
- `["도움말", *rest]`: 첫 항목이 `"도움말"`이고 **나머지는 몇 개든**(0개 포함) 리스트로 `rest`에 담습니다. 별표(`*`)의 뜻은 [튜플과 언패킹](../part3-collections/02-tuple-unpacking)의 별표 언패킹과 같습니다.
- `"주문"` 한 단어만 입력하면 항목이 1개라 `["주문", menu]`(2개)와 맞지 않아 와일드카드로 갑니다.
- `{line!r}`은 f-string에서 값을 `repr()` 모양(문자열이면 따옴표 포함)으로 찍는 표시입니다.

```mermaid
flowchart TD
  s["line.split() 결과"] --> p1{"[#quot;종료#quot;] ?"}
  p1 -->|"아니요"| p2{"[#quot;주문#quot;, menu] ?<br/>항목 2개"}
  p2 -->|"아니요"| p3{"[#quot;주문#quot;, menu, qty] ?<br/>항목 3개"}
  p3 -->|"아니요"| p4{"[#quot;취소#quot;, order_no] ?"}
  p4 -->|"아니요"| p5{"[#quot;도움말#quot;, *rest] ?"}
  p5 -->|"아니요"| p6["_ : 알 수 없는 명령"]
  p1 -->|"예"| a1["종료"]
  p2 -->|"예"| a2["menu 1잔"]
  p3 -->|"예"| a3["menu qty잔"]
  p4 -->|"예"| a4["order_no 취소"]
  p5 -->|"예"| a5["도움말"]
```

리스트를 위의 견본부터 하나씩 대 보며 **항목 수와 고정된 값이 모두 맞는** 첫 칸으로 갑니다. 맞는 칸이 정해지는 순간 이름 자리(`menu`, `qty` 등)에 해당 항목이 담깁니다.

::: tip 문자열은 시퀀스 패턴에 걸리지 않습니다
문자열도 글자의 나열이지만, `match "ab":`에 `case [a, b]:`를 써도 맞지 않습니다. 실수로 글자 단위로 쪼개지는 것을 막으려고 일부러 그렇게 정했습니다.

```python
# seq_str.py
match "ab":
    case [a, b]:
        print("시퀀스로 매칭", a, b)
    case str():
        print("문자열은 시퀀스 패턴에 걸리지 않습니다")
```

```text
문자열은 시퀀스 패턴에 걸리지 않습니다
```
:::

### 시퀀스 패턴 + 가드

모양은 맞지만 내용까지 확인해야 할 때 가드를 붙입니다.

```python
# seq_type.py
for line in ["주문 라테 2", "주문 라테 두"]:
    match line.split():
        case ["주문", menu, qty] if qty.isdigit():
            print(f"{menu} {int(qty)}잔 주문")
        case ["주문", menu, qty]:
            print(f"수량은 숫자로 입력하세요: {qty!r}")
```

```text
라테 2잔 주문
수량은 숫자로 입력하세요: '두'
```

`qty.isdigit()`은 문자열이 숫자 글자로만 되어 있으면 `True`를 돌려주는 메서드입니다. 첫 `case`는 모양이 맞아도 가드가 거짓이라 건너뛰고, 같은 모양의 두 번째 `case`가 받습니다.

### as: 패턴의 일부에 이름 붙이기

OR 패턴으로 여러 값을 허용하면서 **실제로 어떤 값이 왔는지** 알고 싶을 때 `as 이름`을 붙입니다.

```python
# as_pat.py
for line in ["결제 카드", "결제 현금", "결제 포인트"]:
    match line.split():
        case ["결제", ("카드" | "현금") as method]:
            print(f"{method} 결제 진행")
        case ["결제", method]:
            print(f"{method} 결제는 지원하지 않습니다")
```

```text
카드 결제 진행
현금 결제 진행
포인트 결제는 지원하지 않습니다
```

`("카드" | "현금") as method`는 "두 번째 항목이 카드 또는 현금이면 맞고, 그 값을 `method`에 담아라"라는 뜻입니다.

### 매핑 패턴: 딕셔너리 모양 맞추기

딕셔너리(키로 값을 찾는 자료)는 `{키: 패턴}` 모양으로 맞춥니다. 주문 종류마다 들어 있는 정보가 다른 데이터를 나눌 때 특히 편합니다. 웹 API가 돌려주는 JSON 데이터가 이런 모양인 경우가 많습니다.

```python
# mapping.py
orders = [
    {"type": "dine_in", "table": 5, "menu": "라테"},
    {"type": "delivery", "address": "바다로 12", "menu": "아메리카노", "memo": "문 앞"},
    {"type": "takeout", "menu": "녹차"},
    {"type": "delivery", "menu": "모카"},
]
for order in orders:
    match order:
        case {"type": "dine_in", "table": table, "menu": menu}:
            print(f"{table}번 테이블에 {menu}")
        case {"type": "delivery", "address": addr, "menu": menu}:
            print(f"{addr}(으)로 {menu} 배달")
        case {"type": "takeout", "menu": menu}:
            print(f"{menu} 포장")
        case _:
            print(f"정보가 부족한 주문: {order}")
```

```text
5번 테이블에 라테
바다로 12(으)로 아메리카노 배달
녹차 포장
정보가 부족한 주문: {'type': 'delivery', 'menu': '모카'}
```

- `{"type": "delivery", "address": addr, "menu": menu}`: `"type"` 키의 값이 `"delivery"`이고, `"address"`와 `"menu"` 키가 **있으면** 맞습니다. 그 값이 각각 `addr`, `menu`에 담깁니다.
- 두 번째 주문에는 `"memo"` 키가 더 있지만 맞았습니다. 매핑 패턴은 **적힌 키만 확인하고, 나머지 키는 무시**합니다. 시퀀스 패턴이 항목 수까지 정확히 맞추는 것과 다른 점입니다.
- 네 번째 주문은 배달인데 `"address"` 키가 없어서 배달 패턴과 맞지 않고 와일드카드로 갔습니다. `if`로 쓰면 "키가 있는지" 검사를 일일이 해야 하는 부분을 패턴이 대신해 줍니다.

나머지 키를 모으고 싶다면 `**이름`을 씁니다.

```python
# mapping_rest.py
order = {"type": "delivery", "address": "바다로 12", "menu": "아메리카노", "memo": "문 앞"}
match order:
    case {"type": "delivery", **rest}:
        print("배달 주문, 나머지 정보:", rest)
```

```text
배달 주문, 나머지 정보: {'address': '바다로 12', 'menu': '아메리카노', 'memo': '문 앞'}
```

딕셔너리 자체는 [딕셔너리: 키로 찾는 자료](../part3-collections/03-dict)에서 자세히 배웁니다.

### 클래스 패턴 맛보기: 자료형으로 고르기

`int()`, `str()`처럼 자료형 이름 뒤에 빈 괄호를 쓰면 "이 자료형의 값이면"이라는 패턴이 됩니다(클래스 패턴, class pattern). 함수 호출처럼 보이지만 호출이 아니라 패턴 문법입니다.

```python
# classpat.py
for value in [3, 2.5, "3", [3], None, True]:
    match value:
        case bool():
            kind = "불리언"
        case int():
            kind = "정수"
        case float():
            kind = "실수"
        case str():
            kind = "문자열"
        case None:
            kind = "None"
        case _:
            kind = "그 밖의 것"
    print(f"{value!r}: {kind}")
```

```text
3: 정수
2.5: 실수
'3': 문자열
[3]: 그 밖의 것
None: None
True: 불리언
```

`bool()`을 `int()`보다 **위에** 둔 이유가 있습니다. Python에서 `True`/`False`는 `int`의 한 종류(하위 클래스)라서, `int()`를 먼저 두면 `True`가 "정수"로 분류됩니다. 클래스와 상속은 [상속 · super · 합성](../part6-oop/03-inheritance)에서 배우고, 내가 만든 클래스를 패턴에 쓰는 법(`Point(x=0, y=y)` 같은 모양)은 Part 6을 마친 뒤 공식 튜토리얼 PEP 636을 읽어 보면 좋습니다.

### 패턴 종류 한눈에 보기

| 패턴 | 예 | 맞는 경우 | 이름에 담기 |
|---|---|---|---|
| 리터럴 | `case "S":` | 값이 같을 때 | 없음 |
| 와일드카드 | `case _:` | 항상 | 없음 |
| 캡처 | `case other:` | 항상 | 값 전체 |
| OR | `case 200 \| 201:` | 하나라도 맞을 때 | 없음 |
| 가드 | `case n if n < 0:` | 패턴이 맞고 조건이 참일 때 | 패턴에 따름 |
| 시퀀스 | `case ["주문", menu]:` | 리스트·튜플의 길이와 고정값이 맞을 때 | 이름 자리의 항목 |
| 별표 | `case ["도움말", *rest]:` | 나머지 길이는 상관없음 | 나머지를 리스트로 |
| 매핑 | `case {"type": "t", "menu": m}:` | 적힌 키가 모두 있고 값이 맞을 때 | 이름 자리의 값 |
| 클래스 | `case int():` | 그 자료형일 때 | 없음 |
| as | `case ("카드" \| "현금") as m:` | 안쪽 패턴이 맞을 때 | 맞은 값 |
| 점 이름 | `case Grade.VIP:` | 그 상수의 값과 같을 때 | 없음 |

### match와 if, 언제 무엇을 쓰나요?

| 상황 | 권장 |
|---|---|
| 범위 비교(`>=`, `<`), 여러 변수를 섞은 조건 | `if` / `elif` |
| 값 하나를 정해진 후보들과 비교 | 둘 다 가능(후보가 많으면 `match`가 읽기 좋음) |
| 리스트의 길이·첫 항목에 따라 나누고 내용을 꺼냄 | `match` |
| 딕셔너리의 특정 키 유무·값에 따라 나누고 꺼냄 | `match` |
| Python 3.9 이하에서도 돌아가야 함 | `if` / `elif` |

::: info match와 case는 "약한 키워드"입니다
`if`, `for` 같은 키워드는 변수 이름으로 쓸 수 없지만, `match`와 `case`는 3.10 이전 코드와 충돌하지 않도록 **문장 맨 앞에서 match 문 모양일 때만** 키워드로 취급합니다(soft keyword). 그래서 아래 코드도 실행됩니다. 그렇다고 일부러 이런 이름을 쓰는 것은 권하지 않습니다(정규식의 `re.match()` 같은 함수 이름은 그대로 씁니다).

```python
# match_var.py
match = "경기 결과"
case = 3
print(match, case)
```

```text
경기 결과 3
```
:::

## 자주 하는 실수

### 1. 변수 이름을 비교 대상으로 썼다 (상수 함정)

```python
# const_trap.py
VIP = "VIP"
grade = "일반"
match grade:
    case VIP:
        print("VIP 혜택 적용")
```

```text
VIP 혜택 적용
```

등급이 "일반"인데 VIP 혜택이 적용되었습니다. 오류 메시지조차 없습니다.

- **원인**: `case VIP:`는 "변수 `VIP`와 비교"가 아니라 **캡처 패턴**입니다. 무엇이든 맞고, `grade`의 값 `"일반"`을 `VIP`라는 이름에 **덮어써서** 담습니다. 이 아래에 다른 `case`가 있으면 Python이 문법 오류로 알려 줍니다.

```python
# const_trap2.py
VIP = "VIP"
match "일반":
    case VIP:
        print("VIP 혜택 적용")
    case _:
        print("일반 혜택")
```

```text
  File "C:\py-practice\const_trap2.py", line 4
    case VIP:
         ^^^
SyntaxError: name capture 'VIP' makes remaining patterns unreachable
```

"이름 캡처 `VIP` 때문에 나머지 패턴에 절대 도달할 수 없다"는 뜻입니다.

- **해결**: 값을 직접 쓰거나(`case "VIP":`), **점(`.`)이 들어간 이름**을 씁니다. 점이 들어간 이름은 캡처가 아니라 값 비교로 취급됩니다. 클래스로 상수를 묶어 두면 됩니다(실무에서는 [enum](../part7-intermediate/05-enum)을 많이 씁니다).

```python
# const_ok.py
class Grade:
    VIP = "VIP"
    GOLD = "골드"

grade = "일반"
match grade:
    case Grade.VIP:
        print("VIP 혜택 적용")
    case Grade.GOLD:
        print("골드 혜택 적용")
    case _:
        print("일반 혜택")
```

```text
일반 혜택
```

`class`는 [클래스와 인스턴스](../part6-oop/01-class-basics)에서 배웁니다. 지금은 "상수를 묶어 두는 상자"로만 봅니다.

### 2. 와일드카드를 위에 두었다

```python
# order_trap.py
match "M":
    case _:
        print("기타")
    case "M":
        print("M 사이즈")
```

```text
  File "C:\py-practice\order_trap.py", line 3
    case _:
         ^
SyntaxError: wildcard makes remaining patterns unreachable
```

- **원인**: `case _:`는 무엇이든 맞으므로 그 아래의 `case`는 영원히 실행될 수 없습니다. Python이 이것을 실행 전에 문법 오류로 잡아 줍니다.
- **해결**: 와일드카드(와 가드 없는 캡처 패턴)는 항상 **맨 마지막**에 둡니다. 일반적으로 **구체적인 패턴을 위에, 넓은 패턴을 아래에** 둡니다.

### 3. OR 패턴의 양쪽에서 다른 이름을 담았다

```python
# or_capture_err.py
match ["주문", "라테"]:
    case ["주문", menu] | ["취소", order_no]:
        print(menu)
```

```text
  File "C:\py-practice\or_capture_err.py", line 3
    case ["주문", menu] | ["취소", order_no]:
         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
SyntaxError: alternative patterns bind different names
```

- **원인**: `|`로 이은 패턴은 어느 쪽이 맞든 **같은 이름들**이 채워져야 합니다. 왼쪽이 맞으면 `order_no`가, 오른쪽이 맞으면 `menu`가 비어 버리기 때문입니다.
- **해결**: 하는 일이 다르면 `case`를 둘로 나눕니다. 같은 일을 한다면 양쪽에서 같은 이름을 씁니다(예: `case ["주문", item] | ["포장", item]:`).

### 4. match 줄에 콜론을 빠뜨렸다

```python
# no_colon.py
size = "M"
match size
    case "M":
        print("M 사이즈")
```

```text
  File "C:\py-practice\no_colon.py", line 3
    match size
              ^
SyntaxError: expected ':'
```

- **원인**: `match` 줄과 각 `case` 줄 끝에는 콜론이 필요합니다.
- **해결**: `match size:`로 고칩니다. 같은 코드를 Python 3.9 이하에서 실행하면 콜론을 붙여도 `SyntaxError: invalid syntax`가 납니다. 이때는 버전을 3.10 이상으로 올려야 합니다.

### 5. 매핑 패턴이 "키가 정확히 이것뿐"이라고 착각했다 (오류 없이 틀리는 실수)

```python
# dict_extra.py
match {"menu": "라테", "size": "L", "shot": 2}:
    case {"menu": menu}:
        print(f"{menu} 주문 (다른 키는 무시)")
```

```text
라테 주문 (다른 키는 무시)
```

- **원인**: 매핑 패턴은 적힌 키가 **있는지만** 봅니다. 키가 더 있어도 맞습니다. 그래서 키가 적은(넓은) 패턴을 위에 두면 키가 많은(구체적인) 패턴까지 가로챕니다.
- **해결**: 키가 **많은** 패턴을 위에 둡니다. 다른 키가 없어야 한다면 `case {"menu": menu, **rest} if not rest:`처럼 가드로 확인합니다.

## 직접 해 보기

### 문제 1 ⭐ 요일별 메뉴

요일(`월`~`일`)을 입력받아 한빛 카페의 오늘의 디저트를 출력하세요. 월·수·금은 "치즈케이크", 화·목은 "마카롱", 토·일은 "와플", 그 밖의 입력은 "요일을 다시 입력하세요."를 출력합니다. OR 패턴을 쓰세요.

::: details 정답 보기
```python
# ex1.py
day = input("요일(월~일): ").strip()
match day:
    case "월" | "수" | "금":
        print("오늘의 디저트: 치즈케이크")
    case "화" | "목":
        print("오늘의 디저트: 마카롱")
    case "토" | "일":
        print("오늘의 디저트: 와플")
    case _:
        print("요일을 다시 입력하세요.")
```

`수`, `일`, `월요일`을 입력했을 때:

```text
요일(월~일): 수
오늘의 디저트: 치즈케이크
```

```text
요일(월~일): 일
오늘의 디저트: 와플
```

```text
요일(월~일): 월요일
요일을 다시 입력하세요.
```
:::

### 문제 2 ⭐ 계산기 명령

`"3 + 4"`처럼 공백으로 구분된 식을 입력받아 계산하세요. `+`, `-`, `*`, `/`를 지원하고, 모양이 다르면 "형식: 숫자 연산자 숫자"를 출력합니다. 힌트: `.split()` 결과를 시퀀스 패턴으로 받고, 숫자는 `float()`로 바꿉니다.

::: details 정답 보기
```python
# ex2.py
expr = input("식: ")
match expr.split():
    case [a, "+", b]:
        print(float(a) + float(b))
    case [a, "-", b]:
        print(float(a) - float(b))
    case [a, "*", b]:
        print(float(a) * float(b))
    case [a, "/", b]:
        print(float(a) / float(b))
    case _:
        print("형식: 숫자 연산자 숫자")
```

`3 + 4`, `10 / 4`, `3+4`를 입력했을 때:

```text
식: 3 + 4
7.0
```

```text
식: 10 / 4
2.5
```

```text
식: 3+4
형식: 숫자 연산자 숫자
```

`3+4`처럼 공백 없이 쓰면 `.split()` 결과가 `['3+4']` 한 항목이라 어떤 3항목 패턴과도 맞지 않습니다. `0`으로 나누거나 숫자가 아닌 글자를 넣었을 때의 처리는 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.
:::

### 문제 3 ⭐⭐ 가드로 할인 정하기

`["회원", 32000]`, `["회원", 8000]`, `["비회원", 50000]` 같은 리스트(구분, 금액)를 받아 할인율을 출력하세요. 회원이면서 3만 원 이상은 10%, 회원은 5%, 비회원은 0%입니다. 시퀀스 패턴과 가드를 함께 쓰세요.

::: details 정답 보기
```python
# ex3.py
for order in [["회원", 32000], ["회원", 8000], ["비회원", 50000]]:
    match order:
        case ["회원", total] if total >= 30000:
            rate = 10
        case ["회원", total]:
            rate = 5
        case ["비회원", total]:
            rate = 0
    print(f"{order[0]} {total}원: {rate}% 할인")
```

```text
회원 32000원: 10% 할인
회원 8000원: 5% 할인
비회원 50000원: 0% 할인
```

가드가 있는 `case`를 같은 모양의 가드 없는 `case`보다 **위에** 두어야 합니다. 순서를 바꾸면 회원은 모두 5%가 됩니다.
:::

### 문제 4 ⭐⭐ 결제 정보 분류

아래 결제 정보 딕셔너리들을 매핑 패턴으로 분류해 출력하세요.

- `method`가 `"card"`이고 `card_no`가 있으면 → "카드 끝자리 1234 결제"(카드 번호의 마지막 4글자만 출력)
- `method`가 `"cash"`이고 `received`(받은 돈)와 `amount`(결제액)가 있으면 → "거스름돈 N원"
- 그 밖 → "처리할 수 없는 결제"

```python
payments = [
    {"method": "card", "card_no": "0000-1111-2222-1234", "amount": 4500},
    {"method": "cash", "received": 10000, "amount": 4500},
    {"method": "cash", "amount": 4500},
]
```

::: details 정답 보기
```python
# ex4.py
payments = [
    {"method": "card", "card_no": "0000-1111-2222-1234", "amount": 4500},
    {"method": "cash", "received": 10000, "amount": 4500},
    {"method": "cash", "amount": 4500},
]
for p in payments:
    match p:
        case {"method": "card", "card_no": card_no}:
            print(f"카드 끝자리 {card_no[-4:]} 결제")
        case {"method": "cash", "received": received, "amount": amount}:
            print(f"거스름돈 {received - amount}원")
        case _:
            print("처리할 수 없는 결제")
```

```text
카드 끝자리 1234 결제
거스름돈 5500원
처리할 수 없는 결제
```

카드 번호 전체를 화면이나 로그에 찍지 않고 끝자리만 보여 주는 것은 실무에서 개인정보 보호를 위해 꼭 지키는 습관입니다(예시 번호는 가상의 값입니다).
:::

### 문제 5 ⭐⭐⭐ 미니 주문 셸

명령을 여러 개 담은 목록을 처리하는 프로그램을 만드세요. 장바구니는 빈 리스트 `cart = []`로 시작하고, 리스트에 항목을 더할 때는 `cart.append(값)`, 개수는 `len(cart)`를 씁니다.

- `담기 메뉴` → 장바구니에 메뉴 추가, "메뉴 담음"
- `담기 메뉴 수량`(수량은 숫자) → 수량만큼 추가, "메뉴 N개 담음"
- `보기` → 장바구니 내용과 개수 출력
- `비우기` 또는 `초기화` → 장바구니 비우기(`cart.clear()`)
- 그 밖 → "모르는 명령: ..."

명령 목록: `["담기 라테", "담기 쿠키 2", "담기 쿠키 둘", "보기", "초기화", "보기", "주문"]`

::: details 정답 보기
```python
# ex5.py
cart = []
commands = ["담기 라테", "담기 쿠키 2", "담기 쿠키 둘", "보기", "초기화", "보기", "주문"]
for line in commands:
    match line.split():
        case ["담기", menu]:
            cart.append(menu)
            print(f"{menu} 담음")
        case ["담기", menu, qty] if qty.isdigit():
            for _ in range(int(qty)):
                cart.append(menu)
            print(f"{menu} {qty}개 담음")
        case ["보기"]:
            print(f"장바구니: {cart} ({len(cart)}개)")
        case ["비우기" | "초기화"]:
            cart.clear()
            print("장바구니를 비웠습니다.")
        case _:
            print(f"모르는 명령: {line}")
```

```text
라테 담음
쿠키 2개 담음
모르는 명령: 담기 쿠키 둘
장바구니: ['라테', '쿠키', '쿠키'] (3개)
장바구니를 비웠습니다.
장바구니: [] (0개)
모르는 명령: 주문
```

- `["비우기" | "초기화"]`처럼 시퀀스 패턴 **안에서도** OR 패턴을 쓸 수 있습니다.
- `for _ in range(int(qty)):`는 "qty번 반복"입니다. 반복 변수를 쓰지 않을 때 이름을 `_`로 두는 관례는 [for 반복과 range](./04-for-range)에서 다룹니다.
- "담기 쿠키 둘"은 가드가 거짓이라 건너뛰고, 가드 없는 3항목 `담기` 패턴이 없으므로 와일드카드로 갔습니다.
:::

## 확인 퀴즈

1. `match` 문은 Python 몇 버전부터 쓸 수 있나요?
2. `case _:`와 `case other:`의 공통점과 차이점은 무엇인가요?
3. `match ["주문", "라테", "2"]:`에 `case ["주문", menu]:`는 맞나요? 이유도 말해 보세요.
4. `match {"menu": "라테", "size": "L"}:`에 `case {"menu": m}:`는 맞나요?
5. `MAX = 3` 뒤에 `case MAX:`라고 쓰면 어떤 일이 생기나요? 어떻게 고치나요?

::: details 정답 보기
1. Python 3.10부터입니다.
2. 둘 다 **어떤 값이든** 맞습니다. `_`는 값을 담지 않고 버리고, `other`는 맞은 값을 `other`라는 변수에 담습니다.
3. 맞지 않습니다. 시퀀스 패턴은 **항목 수까지** 정확히 맞아야 하는데, 값은 3개이고 패턴은 2개입니다. 나머지를 허용하려면 `case ["주문", menu, *rest]:`처럼 별표를 씁니다.
4. 맞습니다. 매핑 패턴은 적힌 키(`"menu"`)가 있는지만 확인하고 나머지 키(`"size"`)는 무시합니다. `m`에는 `"라테"`가 담깁니다.
5. `MAX`는 값 비교가 아니라 캡처 패턴이 되어 무엇이든 맞고, 그 값으로 `MAX`를 덮어씁니다(아래에 다른 case가 있으면 `SyntaxError`). `case 3:`처럼 값을 직접 쓰거나 `Limit.MAX`처럼 점이 들어간 이름을 씁니다.
:::

## 정리

- `match 값:` 아래 `case 패턴:`을 위에서부터 대 보고 **처음 맞는 블록 하나만** 실행합니다. 3.10 이상에서 동작합니다.
- 리터럴(`"S"`), 와일드카드(`_`), OR(`|`), 가드(`if`)로 값을 고르고, 맨 끝에는 보통 `case _:`를 둡니다.
- 따옴표 없는 이름은 **비교가 아니라 담기**(캡처)입니다. 상수와 비교하려면 `Grade.VIP`처럼 점이 들어간 이름을 씁니다.
- 시퀀스 패턴은 길이까지 맞추고(`*rest`로 나머지 허용), 매핑 패턴은 적힌 키만 확인합니다.
- 구체적인 패턴을 위에, 넓은 패턴을 아래에 둡니다. 범위 비교 위주라면 `if`/`elif`가 더 자연스럽습니다.

## 다음 단계

[while 반복과 break · continue](./03-while)에서 조건이 참인 동안 같은 코드를 되풀이하는 반복문을 배웁니다. 이 레슨의 명령 처리 예제를 "사용자가 `종료`를 입력할 때까지 계속 받기"로 바꿀 수 있게 됩니다.
