---
title: '메서드: 인스턴스 · 클래스 · 정적 메서드'
---

# 메서드: 인스턴스 · 클래스 · 정적 메서드

<LessonMeta level="중급" :minutes="40" prev="클래스와 인스턴스, 초기화 메서드와 self, 인스턴스 속성과 클래스 속성의 차이를 배웠습니다." />

## 이번에 배울 것

- 메서드의 세 종류: **인스턴스 메서드 · 클래스 메서드(`@classmethod`) · 정적 메서드(`@staticmethod`)**
- 각 메서드가 첫 인수로 무엇을 받는지(`self`, `cls`, 아무것도 없음)
- 클래스 메서드로 **대체 생성자**(문자열·딕셔너리에서 인스턴스를 만드는 또 다른 입구)를 만드는 패턴
- 정적 메서드를 쓸 때와 그냥 모듈 함수로 둘 때의 기준
- "바운드 메서드"가 무엇인지, 메서드를 변수에 담아 넘기는 법
- `self`를 돌려줘 메서드를 이어 부르는 **메서드 체이닝**

## 먼저 알아 둘 것

- 클래스 · 인스턴스 · `__init__` · `self`([클래스와 인스턴스](./01-class-basics))
- 데코레이터 문법 `@이름`은 이번 레슨에서 "함수 위에 붙이는 표시"로만 씁니다. 데코레이터를 직접 만드는 법은 [Part 7 데코레이터](../part7-intermediate/02-decorator)에서 배웁니다.

## 비유로 이해하기

한빛 카페 직원이 하는 일을 세 종류로 나눠 봅니다.

| 일 | 무엇이 필요한가 | 메서드 종류 |
|---|---|---|
| "이 주문서의 합계를 계산해 주세요" | **특정 주문서 한 장** | 인스턴스 메서드 (`self`) |
| "전화로 들은 주문을 새 주문서에 옮겨 적어 주세요" | **주문서 양식 자체**(새 장을 뜯어야 함) | 클래스 메서드 (`cls`) |
| "부가세 10%를 붙이면 얼마예요?" | 주문서도 양식도 필요 없는 **계산기** | 정적 메서드 (없음) |

첫째는 이미 있는 주문서를 들여다보고, 둘째는 양식에서 새 주문서를 만들고, 셋째는 주문서와 관계없이 카페 업무에 쓰이는 도구일 뿐입니다.

## 개념 설명

### 세 메서드 한눈에 보기

```python
# three_methods.py
class Order:
    tax_rate = 0.1                       # 클래스 속성

    def __init__(self, menu, price, qty):
        self.menu = menu
        self.price = price
        self.qty = qty

    def total(self):                     # 인스턴스 메서드: self를 받음
        return self.price * self.qty

    @classmethod
    def from_text(cls, text):            # 클래스 메서드: cls를 받음
        menu, price, qty = text.split(",")
        return cls(menu, int(price), int(qty))

    @staticmethod
    def with_tax(amount):                # 정적 메서드: 자동으로 받는 것 없음
        return round(amount * 1.1)


o = Order("아메리카노", 4500, 2)
print(o.total())

o2 = Order.from_text("카페라테,5000,3")
print(o2.menu, o2.price, o2.qty, o2.total())

print(Order.with_tax(9000))
print(o.with_tax(o.total()))             # 인스턴스로 불러도 됨
```

```text
9000
카페라테 5000 3 15000
9900
9900
```

| 종류 | 표시 | 첫 매개변수 | 자동으로 들어오는 것 | 할 수 있는 일 |
|---|---|---|---|---|
| 인스턴스 메서드 | 없음 | `self` | 점 앞의 인스턴스 | 인스턴스 속성 · 클래스 속성 읽고 쓰기 |
| 클래스 메서드 | `@classmethod` | `cls` | 클래스 자체 | 클래스 속성 읽고 쓰기, 새 인스턴스 만들기 |
| 정적 메서드 | `@staticmethod` | (자유) | 아무것도 없음 | 넘겨받은 인수로만 계산 |

```mermaid
flowchart TB
  call1["o.total()"] -->|"self = o"| m1["인스턴스 메서드"]
  call2["Order.from_text(...)<br/>o.from_text(...)"] -->|"cls = Order"| m2["클래스 메서드"]
  call3["Order.with_tax(...)<br/>o.with_tax(...)"] -->|"추가 인수 없음"| m3["정적 메서드"]
```

어느 쪽으로 부르든(클래스로 부르든 인스턴스로 부르든) 클래스 메서드에는 클래스가, 정적 메서드에는 아무것도 자동으로 들어가지 않습니다. 인스턴스 메서드만 "점 앞의 인스턴스"가 필요하므로 보통 인스턴스로 부릅니다.

### 인스턴스 메서드 다시 보기

지난 레슨의 메서드가 모두 인스턴스 메서드입니다. 인스턴스 메서드는 `self`로 **그 인스턴스의 상태**(속성 값들)를 읽고 바꿉니다. 메서드 대부분이 이 종류입니다.

```python
# instance_method.py
class Stamp:
    goal = 10                            # 스탬프 10개면 무료 음료

    def __init__(self, owner):
        self.owner = owner
        self.count = 0

    def add(self, n=1):
        self.count += n
        return self.count

    def remaining(self):
        # self로 인스턴스 속성, self(또는 클래스 이름)로 클래스 속성 모두 읽기 가능
        return max(self.goal - self.count, 0)


card = Stamp("김하나")
card.add()
card.add(3)
print(card.owner, card.count, "남은 개수:", card.remaining())
```

```text
김하나 4 남은 개수: 6
```

### 바운드 메서드: 인스턴스가 "묶인" 메서드

`card.add`처럼 괄호 없이 쓰면 메서드를 부르지 않고 **메서드 객체**를 얻습니다. 이 객체에는 `card`가 이미 묶여(bound) 있어서, 나중에 부를 때 `self`를 따로 넘기지 않아도 됩니다.

```python
# bound.py
class Stamp:
    def __init__(self, owner):
        self.owner = owner
        self.count = 0

    def add(self, n=1):
        self.count += n
        return self.count


card = Stamp("김하나")
f = card.add                # 부르지 않고 꺼내기만
print(f)
print(f.__self__ is card)   # 묶인 인스턴스
f()
f(2)
print(card.count)

print(Stamp.add)            # 클래스에서 꺼내면 그냥 함수
```

```text
<bound method Stamp.add of <__main__.Stamp object at 0x00000102F37F7230>>
True
3
<function Stamp.add at 0x00000102F3A53A60>
```

바운드 메서드는 함수를 인수로 받는 곳에 그대로 넘길 수 있습니다. 예를 들어 [정렬의 `key`](../part3-collections/06-sorting)나 `map`에 `str.upper`, `obj.method`를 넘기는 것이 이 원리입니다. 출력의 `0x...` 주소는 실행할 때마다 달라집니다.

### 클래스 메서드: 클래스를 받는 메서드

`@classmethod`를 붙이면 첫 인수로 **클래스 자체**가 들어옵니다. 관례상 이름은 `cls`(class가 예약어라 철자를 바꾼 것)입니다.

```python
# classmethod_basic.py
class Store:
    opened = 0

    def __init__(self, name):
        self.name = name
        Store.opened += 1

    @classmethod
    def how_many(cls):
        print("cls는", cls)
        return cls.opened


Store("한빛 카페 본점")
Store("한빛 카페 역점")
print(Store.how_many())
```

```text
cls는 <class '__main__.Store'>
2
```

클래스 메서드는 인스턴스가 없어도 부를 수 있고, `cls`로 클래스 속성을 읽거나 **`cls(...)`로 새 인스턴스를 만들 수** 있습니다. 이 마지막 능력이 클래스 메서드의 가장 중요한 쓰임새입니다.

### 대체 생성자 패턴

`__init__`은 클래스마다 하나뿐입니다. 그런데 실무에서는 같은 객체를 여러 형태의 입력에서 만들어야 할 때가 많습니다.

- CSV 한 줄 `"아메리카노,4500,2"`에서
- JSON에서 읽은 딕셔너리 `{"menu": ..., "price": ...}`에서
- 오늘 날짜 같은 "기본값으로 채운" 상태로

이럴 때 `__init__`에 `if`를 잔뜩 넣는 대신, **입구마다 클래스 메서드를 하나씩** 만듭니다. 이것을 대체 생성자(alternative constructor)라고 하고, 이름은 보통 `from_xxx`로 짓습니다.

```python
# alt_constructor.py
from datetime import date


class Reservation:
    def __init__(self, name, people, day):
        self.name = name
        self.people = people
        self.day = day

    @classmethod
    def from_csv(cls, line):
        name, people, day = line.strip().split(",")
        return cls(name, int(people), date.fromisoformat(day))

    @classmethod
    def from_dict(cls, data):
        return cls(data["name"], data["people"], date.fromisoformat(data["day"]))

    @classmethod
    def today(cls, name, people):
        return cls(name, people, date(2026, 11, 30))   # 예제에서는 날짜를 고정

    def describe(self):
        return f"{self.day} {self.name} {self.people}명"


r1 = Reservation("김하나", 2, date(2026, 12, 24))
r2 = Reservation.from_csv("이두리,4,2026-12-25\n")
r3 = Reservation.from_dict({"name": "박세나", "people": 3, "day": "2026-12-31"})
r4 = Reservation.today("최한결", 1)
for r in (r1, r2, r3, r4):
    print(r.describe())
```

```text
2026-12-24 김하나 2명
2026-12-25 이두리 4명
2026-12-31 박세나 3명
2026-11-30 최한결 1명
```

표준 라이브러리에도 이 패턴이 많습니다. 방금 쓴 `date.fromisoformat("2026-12-25")`, `dict.fromkeys(...)`, `datetime.fromtimestamp(...)`, `int.from_bytes(...)`가 모두 클래스 메서드로 만든 대체 생성자입니다.

```python
>>> dict.fromkeys(["아메리카노", "라테"], 0)
{'아메리카노': 0, '라테': 0}
>>> int.from_bytes(b"\x01\x00", "big")
256
```

::: tip 왜 `Reservation(...)`이 아니라 `cls(...)`인가
`from_csv` 안에서 `return Reservation(...)`이라고 써도 지금은 동작합니다. 하지만 `cls(...)`로 쓰면 자식 클래스에서 `from_csv`를 불렀을 때 **자식 클래스의 인스턴스**가 만들어집니다. 클래스 이름을 직접 쓰면 항상 부모 인스턴스가 나옵니다. 아래 예제로 확인합니다.
:::

```python
# cls_vs_name.py
class Reservation:
    def __init__(self, name, people):
        self.name = name
        self.people = people

    @classmethod
    def from_csv(cls, line):
        name, people = line.split(",")
        return cls(name, int(people))

    @classmethod
    def from_csv_bad(cls, line):
        name, people = line.split(",")
        return Reservation(name, int(people))   # 클래스 이름을 박아 넣음


class GroupReservation(Reservation):          # 상속(다음 레슨)
    pass


print(type(GroupReservation.from_csv("한빛 동호회,12")).__name__)
print(type(GroupReservation.from_csv_bad("한빛 동호회,12")).__name__)
```

```text
GroupReservation
Reservation
```

`class GroupReservation(Reservation):`은 "Reservation을 물려받은 클래스"를 만드는 상속 문법입니다. [다음 레슨](./03-inheritance)에서 자세히 배우니 지금은 "자식 클래스"라는 말만 기억합니다.

### 정적 메서드: 클래스 안에 둔 보통 함수

`@staticmethod`를 붙이면 `self`도 `cls`도 자동으로 들어오지 않습니다. 넘겨준 인수만으로 일하는 **보통 함수**가 클래스 이름 아래에 놓인 것일 뿐입니다.

```python
# staticmethod_demo.py
class Price:
    @staticmethod
    def with_tax(amount, rate=0.1):
        return round(amount * (1 + rate))

    @staticmethod
    def is_valid(amount):
        return isinstance(amount, int) and amount >= 0


print(Price.with_tax(4500))
print(Price.is_valid(4500), Price.is_valid(-100), Price.is_valid("4500"))
```

```text
4950
True False False
```

정적 메서드는 "이 함수는 이 클래스와 관련된 도구다"라는 **소속을 보여 주는** 것 말고는 모듈 수준 함수와 차이가 없습니다. 그래서 Python에서는 의견이 갈립니다.

- 그 클래스 사용자만 쓰는 작은 도우미(검증, 변환)라면 정적 메서드로 두어 `Price.with_tax`처럼 소속을 드러냅니다.
- 여러 클래스가 함께 쓰거나 클래스와 무관한 계산이라면 **모듈 함수**(`def with_tax(...)`를 파일 맨 위에)가 더 Python다운 선택입니다. Java처럼 "모든 함수는 클래스 안에" 둘 필요가 없습니다.

### 어떤 메서드를 고를까

```mermaid
flowchart TD
  s["메서드를 만든다"] --> q1{"인스턴스 속성<br/>(self.xxx)을 쓰나?"}
  q1 -->|"예"| a1["인스턴스 메서드"]
  q1 -->|"아니요"| q2{"클래스 자체<br/>(cls, 새 인스턴스 생성,<br/>클래스 속성)가 필요한가?"}
  q2 -->|"예"| a2["@classmethod"]
  q2 -->|"아니요"| q3{"이 클래스와 강하게<br/>관련된 도우미인가?"}
  q3 -->|"예"| a3["@staticmethod"]
  q3 -->|"아니요"| a4["모듈 함수로 밖에 둔다"]
```

`self.`을 쓰면 인스턴스 메서드, 새 인스턴스를 만들거나 클래스 속성만 다루면 클래스 메서드, 둘 다 아니고 클래스와 깊이 관련된 도우미면 정적 메서드, 관련이 약하면 클래스 밖의 함수로 둡니다.

### 메서드 체이닝: `self`를 돌려주기

상태를 바꾸는 메서드가 `return self`를 하면 `obj.a().b().c()`처럼 이어 부를 수 있습니다. 설정이나 조립을 여러 단계로 할 때 읽기 좋습니다.

```python
# chaining.py
class OrderBuilder:
    def __init__(self, customer):
        self.customer = customer
        self.lines = []
        self.memo = ""

    def add(self, menu, price, qty=1):
        self.lines.append((menu, price, qty))
        return self                      # 자기 자신을 돌려줌

    def note(self, text):
        self.memo = text
        return self

    def total(self):
        return sum(p * q for _, p, q in self.lines)


order = (
    OrderBuilder("김하나")
    .add("아메리카노", 4500, 2)
    .add("스콘", 3800)
    .note("얼음 적게")
)
print(order.customer, order.total(), order.memo)
```

```text
김하나 12800 얼음 적게
```

괄호로 전체를 감싸면 줄을 나눠도 한 문장으로 읽힙니다. 다만 Python 표준 라이브러리는 **제자리에서 바꾸는 메서드는 `None`을 돌려주는** 쪽을 택했습니다(`list.sort()`, `list.append()`). "바꾼다"와 "새 값을 만든다"를 헷갈리지 않게 하려는 설계입니다. 체이닝은 빌더(builder, 객체를 단계별로 조립하는 클래스)처럼 목적이 분명할 때만 씁니다.

### 메서드와 같은 이름의 속성을 만들지 않기

메서드도 클래스의 속성 하나일 뿐입니다. 그래서 인스턴스에 같은 이름의 속성을 대입하면 메서드가 가려집니다(지난 레슨의 "가리기"와 같습니다).

```python
# shadow_method.py
class Cart:
    def __init__(self):
        self.items = []
        self.total = 0          # 아래 total 메서드를 가림

    def total(self):
        return len(self.items)


c = Cart()
print(c.total)
print(c.total())
```

```text
0
Traceback (most recent call last):
  File "C:\py-practice\shadow_method.py", line 13, in <module>
    print(c.total())
          ~~~~~~~^^
TypeError: 'int' object is not callable
```

속성 이름과 메서드 이름을 겹치지 않게 짓습니다. 속성은 명사(`total_price`), 메서드는 동사나 계산을 드러내는 이름(`calc_total`, `total()`)으로 구별하면 좋습니다. "괄호 없이 속성처럼 읽히는 계산 값"이 필요하면 [property](./05-property)를 씁니다.

## 자주 하는 실수

### 1. `@classmethod`를 빠뜨렸다

```python
# mistake_no_classmethod.py
class Reservation:
    def __init__(self, name, people):
        self.name = name
        self.people = people

    def from_csv(cls, line):          # @classmethod가 없음
        name, people = line.split(",")
        return cls(name, int(people))


r = Reservation.from_csv("김하나,2")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_classmethod.py", line 12, in <module>
    r = Reservation.from_csv("김하나,2")
        ~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
TypeError: Reservation.from_csv() missing 1 required positional argument: 'line'
```

**원인**: 표시가 없으면 보통 인스턴스 메서드입니다. 클래스로 직접 불렀으니 첫 매개변수 `cls`에 `"김하나,2"`가 들어가고, `line`이 비었습니다.

**해결**: 메서드 위에 `@classmethod`를 붙입니다. 매개변수 이름을 `cls`로 썼다고 클래스 메서드가 되지는 않습니다.

### 2. 정적 메서드 안에서 `self`를 썼다

```python
# mistake_static_self.py
class Order:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    @staticmethod
    def total():
        return self.price * self.qty


print(Order(4500, 2).total())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_static_self.py", line 12, in <module>
    print(Order(4500, 2).total())
          ~~~~~~~~~~~~~~~~~~~~^^
  File "C:\py-practice\mistake_static_self.py", line 9, in total
    return self.price * self.qty
           ^^^^
NameError: name 'self' is not defined
```

**원인**: 정적 메서드에는 `self`가 들어오지 않습니다. `self`라는 이름이 어디에도 정의되지 않았습니다.

**해결**: 인스턴스 값을 쓰는 메서드라면 `@staticmethod`를 지우고 `def total(self):`로 씁니다. 메서드가 `self.`을 쓰는 순간 그것은 인스턴스 메서드입니다.

### 3. 메서드를 괄호 없이 썼다

```python
# mistake_no_paren.py
class Order:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    def total(self):
        return self.price * self.qty


o = Order(4500, 2)
print("합계:", o.total)
print(o.total + 1000)
```

```text
합계: <bound method Order.total of <__main__.Order object at 0x000001D352467380>>
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_paren.py", line 13, in <module>
    print(o.total + 1000)
          ~~~~~~~~^~~~~~
TypeError: unsupported operand type(s) for +: 'method' and 'int'
```

**원인**: `o.total`은 메서드 객체(바운드 메서드)이지 계산 결과가 아닙니다. (출력의 `0x...` 주소는 실행할 때마다 달라집니다.) 출력에는 `<bound method ...>`가 찍히고, 숫자와 더하면 `TypeError`가 납니다.

**해결**: `o.total()`처럼 괄호를 붙여 부릅니다. 괄호 없이 값처럼 읽고 싶다면 [property](./05-property)로 만듭니다.

### 4. 클래스 메서드 안에서 클래스 이름을 박아 넣었다

오류는 나지 않지만 자식 클래스에서 잘못된 타입이 만들어집니다(앞의 `cls_vs_name.py` 참고). 대체 생성자에서는 항상 `cls(...)`를 씁니다.

## 직접 해 보기

### 문제 1 ⭐ 온도 변환 도우미

`Temperature` 클래스에 정적 메서드 `c_to_f(c)`와 `f_to_c(f)`를 만드세요. 결과는 소수 첫째 자리로 반올림합니다(섭씨→화씨: `c * 9 / 5 + 32`).

::: details 정답 보기
```python
# ex1_temp.py
class Temperature:
    @staticmethod
    def c_to_f(c):
        return round(c * 9 / 5 + 32, 1)

    @staticmethod
    def f_to_c(f):
        return round((f - 32) * 5 / 9, 1)


print(Temperature.c_to_f(36.5))
print(Temperature.f_to_c(100))
```

```text
97.7
37.8
```
:::

### 문제 2 ⭐ 회원 대체 생성자

`Member(name, grade)` 클래스에 클래스 메서드 `from_text(text)`를 만드세요. `"김하나:gold"` 같은 문자열을 받아 인스턴스를 돌려줍니다.

::: details 정답 보기
```python
# ex2_member.py
class Member:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    @classmethod
    def from_text(cls, text):
        name, grade = text.split(":")
        return cls(name.strip(), grade.strip())


m = Member.from_text("김하나:gold")
print(m.name, m.grade)
```

```text
김하나 gold
```
:::

### 문제 3 ⭐⭐ 여러 줄에서 한꺼번에

문제 2의 `Member`에 클래스 메서드 `many_from_lines(text)`를 더하세요. 여러 줄 문자열에서 빈 줄은 건너뛰고 `Member` 리스트를 돌려줍니다. 안에서 `from_text`를 재사용합니다.

::: details 정답 보기
```python
# ex3_many.py
class Member:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    @classmethod
    def from_text(cls, text):
        name, grade = text.split(":")
        return cls(name.strip(), grade.strip())

    @classmethod
    def many_from_lines(cls, text):
        return [cls.from_text(line) for line in text.splitlines() if line.strip()]


data = """
김하나:gold
이두리:silver

박세나:bronze
"""
for m in Member.many_from_lines(data):
    print(m.name, m.grade)
```

```text
김하나 gold
이두리 silver
박세나 bronze
```
:::

### 문제 4 ⭐⭐ 만든 개수와 초기화

`Ticket` 클래스는 만들어질 때마다 `"T-001"`, `"T-002"`처럼 번호를 받습니다. 클래스 메서드 `reset()`은 번호를 처음부터 다시 시작하게 합니다.

::: details 정답 보기
```python
# ex4_ticket.py
class Ticket:
    _next = 1

    def __init__(self, menu):
        self.menu = menu
        self.code = f"T-{Ticket._next:03d}"
        Ticket._next += 1

    @classmethod
    def reset(cls):
        cls._next = 1


print(Ticket("라테").code, Ticket("녹차").code)
Ticket.reset()
print(Ticket("스콘").code)
```

```text
T-001 T-002
T-001
```

`cls._next = 1`은 클래스 속성에 대입하므로 모든 인스턴스가 보는 값이 바뀝니다. 이름 앞의 밑줄 하나는 "안에서만 쓰는 값"이라는 관례이며 [캡슐화와 property](./05-property)에서 다룹니다.
:::

### 문제 5 ⭐⭐⭐ 쿼리 빌더

메서드 체이닝으로 간단한 검색 조건 문자열을 만드는 `Query` 클래스를 만드세요. `Query("menu").where("price < 5000").where("hot = 1").order_by("price").build()`가 `"menu WHERE price < 5000 AND hot = 1 ORDER BY price"`를 돌려줘야 합니다. 조건이 없으면 `WHERE`를, 정렬이 없으면 `ORDER BY`를 빼세요.

::::: details 정답 보기
```python
# ex5_query.py
class Query:
    def __init__(self, table):
        self.table = table
        self.conditions = []
        self.order = None

    def where(self, cond):
        self.conditions.append(cond)
        return self

    def order_by(self, column):
        self.order = column
        return self

    def build(self):
        parts = [self.table]
        if self.conditions:
            parts.append("WHERE " + " AND ".join(self.conditions))
        if self.order:
            parts.append(f"ORDER BY {self.order}")
        return " ".join(parts)


print(Query("menu").where("price < 5000").where("hot = 1").order_by("price").build())
print(Query("menu").build())
```

```text
menu WHERE price < 5000 AND hot = 1 ORDER BY price
menu
```

::: warning 실제 SQL에는 쓰지 마세요
연습용 문자열 조립입니다. 사용자 입력을 SQL 문자열에 직접 이어 붙이면 SQL 인젝션(입력으로 SQL 문을 끼워 넣는 공격)에 뚫립니다. 실제 DB에는 드라이버의 매개변수 바인딩(`?`, `%s` 자리 표시)을 씁니다.
:::
:::::

## 확인 퀴즈

1. `@classmethod`의 첫 인수와 `@staticmethod`의 첫 인수에는 각각 무엇이 자동으로 들어옵니까?
2. 문자열이나 딕셔너리에서 인스턴스를 만드는 메서드는 보통 어떤 종류로, 어떤 이름으로 만듭니까?
3. 대체 생성자 안에서 `return cls(...)` 대신 클래스 이름을 쓰면 어떤 문제가 생깁니까?
4. `o.total`과 `o.total()`의 차이는?
5. `self.`을 하나도 쓰지 않고 클래스와 관련도 약한 계산 함수는 어디에 두는 것이 좋습니까?

::: details 정답 보기
1. 클래스 메서드는 클래스 자체(`cls`), 정적 메서드는 아무것도 들어오지 않습니다.
2. 클래스 메서드, `from_csv`·`from_dict`처럼 `from_xxx`.
3. 자식 클래스에서 불러도 부모 클래스의 인스턴스가 만들어집니다.
4. `o.total`은 `o`가 묶인 메서드 객체(부르지 않음), `o.total()`은 메서드를 불러 얻은 결과 값입니다.
5. 클래스 밖, 모듈 수준 함수로 둡니다.
:::

## 정리

- 인스턴스 메서드는 `self`(인스턴스), 클래스 메서드는 `cls`(클래스)를 받고, 정적 메서드는 아무것도 자동으로 받지 않습니다.
- 클래스 메서드의 대표 용도는 `from_xxx` 대체 생성자이며, 안에서는 `cls(...)`로 인스턴스를 만듭니다.
- 정적 메서드는 클래스에 소속을 보여 주는 도우미 함수입니다. 관련이 약하면 모듈 함수로 둡니다.
- `obj.method`는 인스턴스가 묶인 바운드 메서드이며, 함수처럼 넘겨줄 수 있습니다.
- 체이닝은 `return self`로 만들되, 목적이 분명한 빌더에만 씁니다.

## 다음 단계

`class GroupReservation(Reservation):`처럼 이미 있는 클래스를 물려받아 새 클래스를 만드는 법, 그리고 물려받기보다 "가지고 있기"가 나은 경우를 [상속 · super · 합성](./03-inheritance)에서 배웁니다.
