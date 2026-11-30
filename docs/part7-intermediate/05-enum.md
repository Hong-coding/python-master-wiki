---
title: 'enum: 정해진 값 묶기'
---

# enum: 정해진 값 묶기

<LessonMeta level="중급" :minutes="30" prev="타입 힌트, X | None, TypedDict, 제네릭, mypy 실행과 오류 읽기를 배웠습니다." />

## 이번에 배울 것

- **열거형**(enumeration, enum)이 무엇이고, 문자열·숫자 상수보다 무엇이 나은지
- `Enum` 클래스로 열거형 만들기, 멤버의 `name`과 `value`
- 값이나 이름으로 멤버 찾기, 멤버 **순회**와 개수
- `auto()`로 값 자동 붙이기
- 숫자처럼 쓰는 `IntEnum`, 문자열처럼 쓰는 `StrEnum`(3.11+)
- `@unique`로 중복 값 막기, 열거형에 메서드 붙이기, `match` 문과 함께 쓰기
- 여러 개를 조합하는 `Flag` (간단히)

## 먼저 알아 둘 것

- 클래스와 클래스 속성([클래스와 인스턴스](../part6-oop/01-class-basics))
- `match` 문([match 문](../part2-flow/02-match))
- 타입 힌트와 mypy([타입 힌트와 mypy](./04-type-hints))

## 비유로 이해하기

카페 음료 사이즈를 주문서에 손글씨로 적게 하면 `"톨"`, `"tall"`, `"Tall "`, `"T"`처럼 제각각입니다. 그래서 주문서에 **체크 상자**를 인쇄해 둡니다. `□ Short □ Tall □ Grande`. 고를 수 있는 값이 정해져 있으니 오타가 생길 수 없습니다.

enum은 이 **체크 상자 목록**을 코드로 만든 것입니다. 정해진 몇 개의 값에 이름을 붙여 한 묶음으로 관리하고, 그 밖의 값은 들어올 수 없게 합니다.

## 개념 설명

### 문자열 상수의 문제

```python
# string_constants.py
def cup_price(size):
    if size == "tall":
        return 4500
    elif size == "grande":
        return 5000
    return 4000


print(cup_price("tall"))
print(cup_price("Tall"))      # 대소문자 실수
print(cup_price("grnade"))    # 오타
```

```text
4500
4000
4000
```

오타와 대소문자 실수가 **오류 없이** 기본 가격 4000원으로 처리되었습니다. 가능한 사이즈가 무엇무엇인지도 코드 어디에도 모여 있지 않습니다.

### `Enum` 만들기

```python
# enum_basic.py
from enum import Enum


class Size(Enum):
    SHORT = 1
    TALL = 2
    GRANDE = 3


print(Size.TALL)
print(repr(Size.TALL))
print(Size.TALL.name, Size.TALL.value)
print(type(Size.TALL))
print(Size.TALL is Size.TALL, Size.TALL == Size.GRANDE)
```

```text
Size.TALL
<Size.TALL: 2>
TALL 2
<enum 'Size'>
True False
```

- `Enum`을 상속한 클래스를 만들고, 클래스 속성처럼 `이름 = 값`을 적습니다. 각 줄이 **멤버**(member)가 됩니다.
- 멤버 이름은 상수라는 뜻으로 **모두 대문자**로 쓰는 것이 관례입니다.
- 멤버는 `name`(이름 문자열)과 `value`(값)를 가집니다.
- 멤버는 프로그램 안에 딱 하나씩만 존재하므로 `is`로 비교해도 됩니다.

이제 사이즈를 다루는 함수를 enum으로 바꿉니다.

```python
# enum_use.py
from enum import Enum


class Size(Enum):
    SHORT = 1
    TALL = 2
    GRANDE = 3


PRICES = {Size.SHORT: 4000, Size.TALL: 4500, Size.GRANDE: 5000}


def cup_price(size: Size) -> int:
    return PRICES[size]


print(cup_price(Size.TALL))
print(cup_price(Size.TALLL))
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\enum_use.py", line 19, in <module>
    print(cup_price(Size.TALLL))
                    ^^^^^^^^^^
AttributeError: type object 'Size' has no attribute 'TALLL'. Did you mean: 'TALL'?
```

오타(`TALLL`)가 조용히 넘어가지 않고 그 자리에서 `AttributeError`가 납니다. 편집기도 `Size.`까지 치면 고를 수 있는 멤버를 자동 완성으로 보여 주고, mypy는 `cup_price("tall")`처럼 문자열을 넘기는 실수도 잡습니다.

### 값이나 이름으로 멤버 찾기

DB나 JSON에 저장된 값(숫자, 문자열)에서 멤버로 돌아올 때 씁니다.

```python
# lookup.py
from enum import Enum


class Size(Enum):
    SHORT = 1
    TALL = 2
    GRANDE = 3


print(Size(2))              # 값으로: 클래스를 함수처럼 부름
print(Size["GRANDE"])       # 이름으로: 대괄호
saved = Size.TALL.value     # 저장할 때는 value
print(saved, Size(saved))

try:
    Size(9)
except ValueError as e:
    print("ValueError:", e)
try:
    Size["VENTI"]
except KeyError as e:
    print("KeyError:", e)
```

```text
Size.TALL
Size.GRANDE
2 Size.TALL
ValueError: 9 is not a valid Size
KeyError: 'VENTI'
```

| 방법 | 예 | 없으면 |
|---|---|---|
| 값으로 | `Size(2)` | `ValueError` |
| 이름으로 | `Size["TALL"]` | `KeyError` |
| 속성으로 | `Size.TALL` | `AttributeError` |

### 멤버 순회와 개수

enum 클래스 자체가 이터러블이라, 모든 멤버를 정의한 순서대로 돌 수 있습니다.

```python
# iterate.py
from enum import Enum


class Size(Enum):
    SHORT = 1
    TALL = 2
    GRANDE = 3


for s in Size:
    print(s.name, s.value)
print(len(Size))
print(list(Size))
print([s.name.title() for s in Size])          # 화면 선택지 만들기
print(Size.TALL in Size)
print(Size.__members__.keys())
```

```text
SHORT 1
TALL 2
GRANDE 3
3
[<Size.SHORT: 1>, <Size.TALL: 2>, <Size.GRANDE: 3>]
['Short', 'Tall', 'Grande']
True
dict_keys(['SHORT', 'TALL', 'GRANDE'])
```

주문 화면의 선택지, 보고서의 열 목록처럼 "가능한 값 전체"가 필요할 때 따로 리스트를 관리하지 않아도 됩니다. 멤버를 추가하면 자동으로 따라옵니다.

### `auto()`: 값을 자동으로

값 자체에 의미가 없고 "서로 다르기만 하면" 될 때는 `auto()`를 씁니다. 기본 `Enum`에서는 1부터 차례로 정수가 붙습니다.

```python
# auto_demo.py
from enum import Enum, auto


class OrderStatus(Enum):
    RECEIVED = auto()
    BREWING = auto()
    READY = auto()
    PICKED_UP = auto()
    CANCELED = auto()


for st in OrderStatus:
    print(st.name, st.value)
```

```text
RECEIVED 1
BREWING 2
READY 3
PICKED_UP 4
CANCELED 5
```

::: warning 값을 저장한다면 직접 적는 편이 안전합니다
`auto()` 값은 **정의 순서**로 정해집니다. 중간에 멤버를 끼워 넣으면 뒤쪽 멤버의 값이 모두 바뀌어, DB에 저장해 둔 옛 값이 엉뚱한 멤버를 가리키게 됩니다. 파일·DB·API로 내보내는 값은 `RECEIVED = "received"`처럼 직접 적거나 아래의 `StrEnum`을 씁니다.
:::

### enum은 값과 비교되지 않는다

기본 `Enum` 멤버는 값과 같은 숫자·문자열과 `==`로 같지 않습니다. 이것은 실수를 막기 위한 의도된 설계입니다.

```python
# enum_compare.py
from enum import Enum


class Size(Enum):
    SHORT = 1
    TALL = 2


print(Size.TALL == 2)
print(Size.TALL.value == 2)
print(Size(2) == Size.TALL)
print(Size.TALL < Size.SHORT)
```

```text
False
True
True
Traceback (most recent call last):
  File "C:\py-practice\enum_compare.py", line 13, in <module>
    print(Size.TALL < Size.SHORT)
          ^^^^^^^^^^^^^^^^^^^^^^
TypeError: '<' not supported between instances of 'Size' and 'Size'
```

크기 비교(`<`)도 기본 `Enum`에는 없습니다. 숫자처럼 비교하고 계산해야 한다면 `IntEnum`을 씁니다.

### `IntEnum`: 정수처럼 쓰는 enum

`IntEnum` 멤버는 **진짜 `int`이기도 합니다.** 숫자와 비교·계산·정렬이 됩니다.

```python
# intenum.py
from enum import IntEnum


class Priority(IntEnum):
    LOW = 1
    NORMAL = 2
    HIGH = 3
    URGENT = 4


print(Priority.HIGH == 3, Priority.HIGH > Priority.NORMAL)
print(Priority.URGENT + 1, isinstance(Priority.LOW, int))
orders = [("라테", Priority.NORMAL), ("단체 주문", Priority.URGENT), ("녹차", Priority.LOW)]
for menu, pr in sorted(orders, key=lambda o: o[1], reverse=True):
    print(pr.name, menu)
print(max(Priority))
```

```text
True True
5 True
URGENT 단체 주문
NORMAL 라테
LOW 녹차
4
```

HTTP 상태 코드처럼 **숫자 자체가 의미 있는 표준 값**에 알맞습니다. 표준 라이브러리의 `http.HTTPStatus`가 바로 `IntEnum`입니다.

```python
# httpstatus.py
from http import HTTPStatus

print(HTTPStatus.NOT_FOUND, HTTPStatus.NOT_FOUND.value, HTTPStatus.NOT_FOUND.phrase)
print(HTTPStatus(200).name)
print(HTTPStatus.OK == 200)
```

```text
404 404 Not Found
OK
True
```

반대로 숫자와 섞여 비교되는 성질 때문에, 값이 같으면 **서로 다른 의미의 `IntEnum`끼리도 같다고** 나옵니다(예: 사이즈 `IntEnum`의 2와 우선순위 `IntEnum`의 2가 `==`로 `True`). 숫자 의미가 꼭 필요할 때만 `IntEnum`을 쓰고, 그 밖에는 기본 `Enum`을 씁니다.

### `StrEnum`: 문자열처럼 쓰는 enum (3.11+)

JSON·DB·URL에 문자열로 저장되는 값은 `StrEnum`이 편합니다. 멤버가 **진짜 `str`** 이라 문자열과 비교되고, f-string·`json.dumps`에 그대로 넣을 수 있습니다.

```python
# strenum.py
import json
from enum import StrEnum, auto


class Payment(StrEnum):
    CARD = "card"
    CASH = "cash"
    POINT = auto()           # StrEnum에서 auto()는 멤버 이름의 소문자


print(Payment.CARD == "card", Payment.POINT.value)
print(f"결제 수단: {Payment.CASH}")
print(json.dumps({"payment": Payment.CARD}))
print(Payment("cash") is Payment.CASH)
print([p.value for p in Payment])
print(Payment.CARD.upper())               # str 메서드도 그대로
```

```text
True point
결제 수단: cash
{"payment": "card"}
True
['card', 'cash', 'point']
CARD
```

- `StrEnum`은 Python 3.11에 추가되었습니다. 3.10 이하에서는 `class Payment(str, Enum):`처럼 `str`과 `Enum`을 함께 상속해 비슷하게 만듭니다(다만 f-string에 넣었을 때 표시가 다를 수 있습니다).
- `StrEnum`에서 `auto()`는 **멤버 이름을 소문자로 바꾼 문자열**을 값으로 줍니다.
- 바깥에서 들어온 문자열은 `Payment("cash")`로 멤버로 바꾸면서, 허용되지 않은 값(`"bitcoin"`)을 `ValueError`로 걸러 낼 수 있습니다.

### 세 종류 비교

| | `Enum` | `IntEnum` | `StrEnum` (3.11+) |
|---|---|---|---|
| 멤버가 int/str인가 | 아니요 | `int` | `str` |
| 값과 `==` 비교 | `False` | 숫자와 같음 | 문자열과 같음 |
| 크기 비교 `<` | 불가 | 가능 | 문자열 순서로 가능 |
| `auto()` 값 | 1, 2, 3, ... | 1, 2, 3, ... | 이름의 소문자 |
| 알맞은 곳 | 대부분의 상태·종류 | 우선순위, 표준 숫자 코드 | JSON·DB·API에 문자열로 저장되는 값 |

### `@unique`: 값 중복 막기

enum에서 같은 값을 두 이름에 주면, 뒤의 것은 앞 멤버의 **별칭**(alias)이 됩니다. 의도한 것이 아니라면 `@unique`로 막습니다.

```python
# unique_demo.py
from enum import Enum, unique


class Size(Enum):
    SHORT = 1
    TALL = 2
    REGULAR = 2              # TALL의 별칭이 됨


print(Size.REGULAR, Size.REGULAR is Size.TALL, list(Size))


@unique
class Size2(Enum):
    SHORT = 1
    TALL = 2
    REGULAR = 2
```

```text
Size.TALL True [<Size.SHORT: 1>, <Size.TALL: 2>]
Traceback (most recent call last):
  File "C:\py-practice\unique_demo.py", line 14, in <module>
    @unique
     ^^^^^^
  File "C:\Python313\Lib\enum.py", line 1666, in unique
    raise ValueError('duplicate values found in %r: %s' %
            (enumeration, alias_details))
ValueError: duplicate values found in <enum 'Size2'>: REGULAR -> TALL
```

별칭은 순회(`list(Size)`)에 나오지 않습니다. 옛 이름을 남겨 두고 싶을 때처럼 일부러 쓰는 경우가 아니라면 `@unique`를 붙여 복사·붙여넣기 실수를 막습니다.

### enum에 메서드와 속성 붙이기

enum도 클래스이므로 메서드와 property를 정의할 수 있습니다. 멤버마다 달라지는 동작을 한곳에 모읍니다.

```python
# enum_methods.py
from enum import Enum


class OrderStatus(Enum):
    RECEIVED = "received"
    BREWING = "brewing"
    READY = "ready"
    PICKED_UP = "picked_up"

    @property
    def label(self) -> str:
        return {"received": "접수", "brewing": "제조 중", "ready": "준비 완료", "picked_up": "수령"}[self.value]

    def next(self) -> "OrderStatus":
        members = list(OrderStatus)
        i = members.index(self)
        if i == len(members) - 1:
            raise ValueError(f"{self.label} 다음 단계는 없습니다")
        return members[i + 1]

    @classmethod
    def from_label(cls, text: str) -> "OrderStatus":
        for st in cls:
            if st.label == text:
                return st
        raise ValueError(f"알 수 없는 상태: {text}")


st = OrderStatus.RECEIVED
while True:
    print(st.label)
    try:
        st = st.next()
    except ValueError as e:
        print("→", e)
        break
print(OrderStatus.from_label("제조 중"))
```

```text
접수
제조 중
준비 완료
수령
→ 수령 다음 단계는 없습니다
OrderStatus.BREWING
```

[캡슐화와 property](../part6-oop/05-property) 레슨 마지막 문제의 "상태 기계"를 enum으로 만든 모양입니다. 문자열 상태와 달리 오타가 들어올 틈이 없습니다.

### `match` 문과 함께 쓰기

[match 문](../part2-flow/02-match)의 `case`에 enum 멤버를 쓰면 상태별 처리가 읽기 좋아집니다. 멤버는 점이 들어간 이름(`Size.TALL`)이라 값 패턴으로 비교됩니다.

```python
# enum_match.py
from enum import Enum, auto


class Size(Enum):
    SHORT = auto()
    TALL = auto()
    GRANDE = auto()


def cup_ml(size: Size) -> int:
    match size:
        case Size.SHORT:
            return 237
        case Size.TALL:
            return 355
        case Size.GRANDE:
            return 473


for s in Size:
    print(s.name, cup_ml(s))
```

```text
SHORT 237
TALL 355
GRANDE 473
```

mypy는 enum의 모든 멤버를 `case`로 다뤘는지도 확인합니다. 새 멤버 `VENTI`를 추가하고 `case`를 빠뜨리면, 함수 끝에서 `None`을 돌려줄 수 있다는 "Missing return statement" 오류가 납니다.

```python
# enum_match_missing.py
from enum import Enum, auto


class Size(Enum):
    SHORT = auto()
    TALL = auto()
    GRANDE = auto()
    VENTI = auto()                  # 새로 추가


def cup_ml(size: Size) -> int:
    match size:
        case Size.SHORT:
            return 237
        case Size.TALL:
            return 355
        case Size.GRANDE:
            return 473
```

```powershell
mypy enum_match_missing.py
```

```text
enum_match_missing.py:12: error: Missing return statement  [return]
Found 1 error in 1 file (checked 1 source file)
```

멤버를 추가할 때 처리하지 않은 곳을 mypy가 찾아 주는 것이 enum과 타입 검사를 함께 쓰는 큰 장점입니다.

### `Flag`: 여러 개를 조합하기 (간단히)

"얼음 추가 + 시럽 추가"처럼 **여러 선택을 동시에** 가질 수 있는 값은 `Flag`를 씁니다. 비트 OR 연산자 `|`로 묶습니다.

```python
# flag_demo.py
from enum import Flag, auto


class Option(Flag):
    ICE = auto()
    SYRUP = auto()
    EXTRA_SHOT = auto()
    WHIP = auto()


order = Option.ICE | Option.EXTRA_SHOT
print(order)
print(Option.ICE in order, Option.WHIP in order)
print([o.name for o in order])
order |= Option.WHIP
print(order, order.value)
```

```text
Option.ICE|EXTRA_SHOT
True False
['ICE', 'EXTRA_SHOT']
Option.ICE|EXTRA_SHOT|WHIP 13
```

`auto()`가 `Flag`에서는 1, 2, 4, 8처럼 2의 거듭제곱을 붙여, 하나의 정수에 여러 선택을 비트로 담습니다. 선택이 적다면 `set[Option]`(일반 `Enum`의 집합)으로 표현해도 충분합니다.

## 자주 하는 실수

### 1. 기본 `Enum`을 값과 직접 비교했다

```python
# mistake_compare.py
from enum import Enum


class Size(Enum):
    TALL = "tall"
    GRANDE = "grande"


user_input = "tall"
if user_input == Size.TALL:
    print("톨 사이즈")
else:
    print("일치하지 않음")
```

```text
일치하지 않음
```

**원인**: 기본 `Enum` 멤버는 값(`"tall"`)과 같지 않습니다. 오류 없이 `False`가 나와 잘못된 분기로 갑니다.

**해결**: 바깥 값을 먼저 멤버로 바꿉니다. `Size(user_input) == Size.TALL`. 문자열과 직접 비교해야 하는 코드가 많다면 `StrEnum`(3.11+)을 씁니다.

### 2. 멤버에 대입하려 했다

```python
# mistake_assign.py
from enum import Enum


class Size(Enum):
    TALL = 2


Size.TALL = 5
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_assign.py", line 9, in <module>
    Size.TALL = 5
    ^^^^^^^^^
  File "C:\Python313\Lib\enum.py", line 837, in __setattr__
    raise AttributeError('cannot reassign member %r' % (name, ))
AttributeError: cannot reassign member 'TALL'
```

**원인**: enum 멤버는 상수라 다시 대입할 수 없습니다. 멤버의 `value`도 바꿀 수 없습니다.

**해결**: 값을 바꿔야 한다면 enum 정의 자체를 고칩니다. 실행 중에 바뀌는 값이라면 enum이 아니라 딕셔너리나 설정 파일이 알맞습니다.

### 3. 저장된 값에서 멤버를 만들다 없는 값을 만났다

```python
# mistake_bad_value.py
from enum import StrEnum


class Payment(StrEnum):
    CARD = "card"
    CASH = "cash"


saved = ["card", "cash", "bitcoin"]
methods = [Payment(v) for v in saved]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_bad_value.py", line 11, in <module>
    methods = [Payment(v) for v in saved]
               ~~~~~~~^^^
  File "C:\Python313\Lib\enum.py", line 726, in __call__
    return cls.__new__(cls, value)
           ~~~~~~~~~~~^^^^^^^^^^^^
  File "C:\Python313\Lib\enum.py", line 1201, in __new__
    raise ve_exc
ValueError: 'bitcoin' is not a valid Payment
```

**원인**: 허용 목록에 없는 값 `"bitcoin"`이 들어왔습니다. 오히려 enum이 잘못된 데이터를 일찍 잡아 준 것입니다.

**해결**: 바깥 데이터는 `try`/`except ValueError`로 감싸 오류 행을 기록하고 건너뛰거나, 정책에 따라 기본값으로 바꿉니다.

## 직접 해 보기

### 문제 1 ⭐ 요일 enum

`Weekday` enum을 `MON`부터 `SUN`까지 `auto()`로 만들고, 모든 멤버의 이름과 값을 출력하세요. 주말(`SAT`, `SUN`)인지 알려 주는 property `is_weekend`도 만드세요.

::: details 정답 보기
```python
# ex1_weekday.py
from enum import Enum, auto


class Weekday(Enum):
    MON = auto()
    TUE = auto()
    WED = auto()
    THU = auto()
    FRI = auto()
    SAT = auto()
    SUN = auto()

    @property
    def is_weekend(self) -> bool:
        return self in (Weekday.SAT, Weekday.SUN)


for d in Weekday:
    print(d.name, d.value, "주말" if d.is_weekend else "평일")
```

```text
MON 1 평일
TUE 2 평일
WED 3 평일
THU 4 평일
FRI 5 평일
SAT 6 주말
SUN 7 주말
```
:::

### 문제 2 ⭐ 문자열에서 멤버로

`StrEnum`으로 `Grade`(`"basic"`, `"silver"`, `"gold"`)를 만들고, 사용자가 입력한 문자열 리스트 `["gold", "Silver", "vip"]`를 멤버로 바꾸세요. 대소문자는 무시하고, 없는 값은 `"알 수 없는 등급: vip"`를 출력하고 건너뜁니다.

::: details 정답 보기
```python
# ex2_grade.py
from enum import StrEnum


class Grade(StrEnum):
    BASIC = "basic"
    SILVER = "silver"
    GOLD = "gold"


for text in ["gold", "Silver", "vip"]:
    try:
        g = Grade(text.lower())
    except ValueError:
        print(f"알 수 없는 등급: {text}")
        continue
    print(g.name, g == "gold")
```

```text
GOLD True
SILVER False
알 수 없는 등급: vip
```
:::

### 문제 3 ⭐⭐ 할인율이 붙은 등급

문제 2의 `Grade`에 `discount_rate` property(basic 0%, silver 5%, gold 10%)와 `apply(price: int) -> int` 메서드를 더하세요. 각 등급으로 10000원에 할인을 적용해 출력합니다.

::: details 정답 보기
```python
# ex3_discount.py
from enum import StrEnum


class Grade(StrEnum):
    BASIC = "basic"
    SILVER = "silver"
    GOLD = "gold"

    @property
    def discount_rate(self) -> float:
        return {"basic": 0.0, "silver": 0.05, "gold": 0.10}[self.value]

    def apply(self, price: int) -> int:
        return round(price * (1 - self.discount_rate))


for g in Grade:
    print(f"{g}: {g.apply(10000):,}원")
```

```text
basic: 10,000원
silver: 9,500원
gold: 9,000원
```
:::

### 문제 4 ⭐⭐⭐ 신호등 상태 기계

`Light` enum(`RED`, `GREEN`, `YELLOW`)에 `next()` 메서드를 만들어 RED → GREEN → YELLOW → RED 순서로 순환하게 하고, `match` 문으로 각 상태의 대기 시간(초)을 돌려주는 `duration(light)` 함수를 쓰세요. RED에서 시작해 6번 바뀌는 동안의 상태와 시간을 출력하세요.

::: details 정답 보기
```python
# ex4_light.py
from enum import Enum, auto


class Light(Enum):
    RED = auto()
    GREEN = auto()
    YELLOW = auto()

    def next(self) -> "Light":
        members = list(Light)
        return members[(members.index(self) + 1) % len(members)]


def duration(light: Light) -> int:
    match light:
        case Light.RED:
            return 30
        case Light.GREEN:
            return 25
        case Light.YELLOW:
            return 3


light = Light.RED
for _ in range(6):
    print(light.name, duration(light))
    light = light.next()
```

```text
RED 30
GREEN 25
YELLOW 3
RED 30
GREEN 25
YELLOW 3
```

`% len(members)`로 마지막 다음을 처음으로 돌립니다.
:::

## 확인 퀴즈

1. 기본 `Enum`의 `Size.TALL == 2`는 값이 2여도 무엇이 나옵니까?
2. 값 `2`에서 멤버를, 이름 `"TALL"`에서 멤버를 얻는 방법은?
3. `auto()`의 값을 DB에 저장할 때 조심해야 하는 이유는?
4. JSON에 문자열로 저장되는 결제 수단에 알맞은 enum 종류와, 그것을 쓸 수 있는 버전은?
5. 같은 값을 가진 멤버가 두 개 생기는 실수를 막는 데코레이터는?

::: details 정답 보기
1. `False`.
2. `Size(2)`, `Size["TALL"]`.
3. 정의 순서로 값이 정해져, 중간에 멤버를 추가하면 뒤 멤버들의 값이 바뀌기 때문입니다.
4. `StrEnum`, Python 3.11+.
5. `@unique`.
:::

## 정리

- enum은 정해진 값의 묶음에 이름을 붙여, 오타와 허용되지 않은 값을 막습니다.
- 멤버는 `name`과 `value`를 가지며, `Size(값)`·`Size["이름"]`으로 찾고, `for s in Size`로 순회합니다.
- `auto()`는 값을 자동으로 붙이지만, 바깥에 저장하는 값은 직접 적는 편이 안전합니다.
- 기본 `Enum`은 값과 비교되지 않고, `IntEnum`은 정수처럼, `StrEnum`(3.11+)은 문자열처럼 동작합니다.
- `@unique`로 중복 값을 막고, 메서드·property로 멤버별 동작을 모으며, `match`와 mypy로 빠진 경우를 찾습니다.

## 다음 단계

`map`, `filter`, `lambda`, `functools`, `itertools`로 반복과 데이터 가공을 짧고 정확하게 쓰는 법을 [함수형 도구](./06-functional)에서 배웁니다.
