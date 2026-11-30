---
title: dataclass로 짧게 쓰기
---

# dataclass로 짧게 쓰기

<LessonMeta level="중급" :minutes="40" prev="이름 관례(_x, __x), property와 setter 검증으로 캡슐화하는 법을 배웠습니다." />

## 이번에 배울 것

- `@dataclass` 하나로 `__init__`, `__repr__`, `__eq__`를 자동으로 만드는 법
- 필드(field)를 **타입 주석**으로 선언하는 문법과 기본값
- `field(default_factory=list)`로 변경 가능한 기본값을 안전하게 주기
- `frozen=True`(바꿀 수 없는 객체), `order=True`(크기 비교), `slots=True`(3.10+), `kw_only=True`(3.10+)
- `__post_init__`으로 검증하고 계산 필드 채우기
- `asdict`, `replace`로 딕셔너리 변환과 일부만 바꾼 사본 만들기
- dataclass · 일반 클래스 · `namedtuple` 중 무엇을 고를지

## 먼저 알아 둘 것

- `__init__`, `__repr__`, `__eq__`, `__hash__`의 역할([특수 메서드](./04-dunder))
- property와 검증([캡슐화와 property](./05-property))
- 타입 주석 `이름: 타입` 모양을 처음 봅니다. 여기서는 "이 필드에 어떤 값을 넣을지 적어 두는 표시"로만 이해하면 됩니다. 자세한 문법은 [타입 힌트와 mypy](../part7-intermediate/04-type-hints)에서 배웁니다.

## 비유로 이해하기

지금까지 클래스를 만드는 일은 **양식을 손으로 그리는 것**과 같았습니다. 칸(속성)을 정하면 `__init__`에 칸마다 `self.x = x`를 쓰고, `__repr__`에 칸 이름을 또 쓰고, `__eq__`에서 칸을 또 하나하나 비교했습니다. 칸이 하나 늘면 세 곳을 모두 고쳐야 합니다.

dataclass는 **양식 자동 생성기**입니다. "이 양식에는 이름(문자열), 가격(정수), 수량(정수, 기본 1) 칸이 있다"라고 **목록만 적어 주면**, 생성기가 빈 양식 채우기(`__init__`), 양식 보여 주기(`__repr__`), 두 양식 비교(`__eq__`)를 알아서 만들어 줍니다.

## 개념 설명

### 손으로 쓴 클래스 vs dataclass

```python
# by_hand.py
class MenuItem:
    def __init__(self, name, price, qty=1):
        self.name = name
        self.price = price
        self.qty = qty

    def __repr__(self):
        return f"MenuItem(name={self.name!r}, price={self.price!r}, qty={self.qty!r})"

    def __eq__(self, other):
        if not isinstance(other, MenuItem):
            return NotImplemented
        return (self.name, self.price, self.qty) == (other.name, other.price, other.qty)


print(MenuItem("라테", 5000))
print(MenuItem("라테", 5000) == MenuItem("라테", 5000))
```

```text
MenuItem(name='라테', price=5000, qty=1)
True
```

같은 일을 dataclass로 쓰면 이렇습니다.

```python
# first_dc.py
from dataclasses import dataclass


@dataclass
class MenuItem:
    name: str
    price: int
    qty: int = 1

    def total(self):                 # 보통 메서드도 그대로 쓸 수 있음
        return self.price * self.qty


a = MenuItem("라테", 5000)
b = MenuItem("라테", 5000)
print(a)
print(a == b, a is b)
print(MenuItem("아메리카노", 4500, 3).total())
print(MenuItem(name="스콘", price=3800, qty=2))
```

```text
MenuItem(name='라테', price=5000, qty=1)
True False
13500
MenuItem(name='스콘', price=3800, qty=2)
```

- `from dataclasses import dataclass`로 가져와 클래스 위에 `@dataclass`를 붙입니다(Python 3.7+).
- 클래스 본문의 `이름: 타입` 줄 하나하나가 **필드(field)** 가 됩니다. 이 순서대로 `__init__`의 매개변수가 만들어집니다.
- `qty: int = 1`처럼 기본값을 줄 수 있습니다.
- 자동으로 생긴 `__repr__`은 `MenuItem(name='라테', price=5000, qty=1)`처럼 필드를 모두 보여 주고, `__eq__`는 필드 값을 차례로 비교합니다.
- 일반 메서드, property, 클래스 메서드는 보통 클래스처럼 함께 쓸 수 있습니다.

### 자동으로 만들어지는 것

```python
# generated.py
from dataclasses import dataclass, fields
import inspect


@dataclass
class MenuItem:
    name: str
    price: int
    qty: int = 1


print(inspect.signature(MenuItem.__init__))
print([f.name for f in fields(MenuItem)])
print(MenuItem.__hash__)
```

```text
(self, name: str, price: int, qty: int = 1) -> None
['name', 'price', 'qty']
None
```

`inspect.signature`로 보면 `__init__(self, name: str, price: int, qty: int = 1)`이 실제로 만들어졌습니다. 마지막 줄의 `None`은 앞 레슨에서 본 규칙 그대로입니다. `__eq__`를 만들었으니 `__hash__`는 꺼졌습니다(아래 `frozen`에서 다시 봅니다).

`@dataclass(...)`의 괄호 안 옵션으로 무엇을 만들지 고릅니다.

| 옵션 | 기본값 | 켜면 |
|---|---|---|
| `init` | `True` | `__init__` 생성 |
| `repr` | `True` | `__repr__` 생성 |
| `eq` | `True` | `__eq__` 생성 |
| `order` | `False` | `__lt__`, `__le__`, `__gt__`, `__ge__` 생성 |
| `frozen` | `False` | 필드 대입 금지, `__hash__` 생성 |
| `slots` | `False` | `__slots__` 생성 (3.10+) |
| `kw_only` | `False` | 모든 필드를 키워드 전용 인수로 (3.10+) |

### 타입 주석은 "표시"일 뿐

필드의 타입은 **검사되지 않습니다.** dataclass는 타입 주석을 "이것이 필드다"라는 표시로만 씁니다.

```python
# no_check.py
from dataclasses import dataclass


@dataclass
class MenuItem:
    name: str
    price: int


print(MenuItem("라테", "오천원"))     # 오류 없이 들어감
```

```text
MenuItem(name='라테', price='오천원')
```

타입이 틀린 값을 미리 잡으려면 두 가지 방법이 있습니다. 실행 전에 [mypy](../part7-intermediate/04-type-hints)로 검사하거나, 실행 중에 아래의 `__post_init__`에서 직접 검증합니다. (외부 입력을 대량으로 검증해야 한다면 pydantic 같은 외부 라이브러리를 쓰기도 합니다.)

### 기본값과 `field(default_factory=...)`

[클래스 속성 함정](./01-class-basics)에서 본 것처럼, 리스트를 기본값으로 공유하면 데이터가 섞입니다. dataclass는 이 실수를 아예 막아 줍니다.

```python
# mutable_default.py
from dataclasses import dataclass


@dataclass
class Cart:
    owner: str
    items: list = []
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mutable_default.py", line 5, in <module>
    @dataclass
     ^^^^^^^^^
  File "C:\Python313\Lib\dataclasses.py", line 1305, in dataclass
    return wrap(cls)
  File "C:\Python313\Lib\dataclasses.py", line 1295, in wrap
    return _process_class(cls, init, repr, eq, order, unsafe_hash,
                          frozen, match_args, kw_only, slots,
                          weakref_slot)
  File "C:\Python313\Lib\dataclasses.py", line 1008, in _process_class
    cls_fields.append(_get_field(cls, name, type, kw_only))
                      ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\dataclasses.py", line 860, in _get_field
    raise ValueError(f'mutable default {type(f.default)} for field '
                     f'{f.name} is not allowed: use default_factory')
ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory
```

오류는 인스턴스를 만들 때가 아니라 **클래스를 정의하는 순간** 납니다. 트레이스백 중간의 `C:\Python313\Lib\dataclasses.py` 줄들은 표준 라이브러리 내부 코드라서(경로는 Python 설치 위치에 따라 다릅니다) 건너뛰고, 맨 위 내 파일 줄과 맨 마지막 오류 메시지만 읽으면 됩니다.

리스트·딕셔너리·집합 같은 변경 가능한 기본값은 `field(default_factory=...)`로 줍니다. `default_factory`에는 **인스턴스를 만들 때마다 불러서 새 기본값을 만들 함수**를 넘깁니다.

```python
# default_factory.py
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Cart:
    owner: str
    items: list[str] = field(default_factory=list)          # 매번 list()로 새 리스트
    coupons: dict[str, int] = field(default_factory=dict)
    created: datetime = field(default_factory=lambda: datetime(2026, 11, 30, 9, 0))


a = Cart("김하나")
b = Cart("이두리")
a.items.append("사과")
print(a)
print(b)
print(a.items is b.items)
```

```text
Cart(owner='김하나', items=['사과'], coupons={}, created=datetime.datetime(2026, 11, 30, 9, 0))
Cart(owner='이두리', items=[], coupons={}, created=datetime.datetime(2026, 11, 30, 9, 0))
False
```

- `list[str]`은 "문자열의 리스트"라는 타입 표시입니다(Python 3.9+).
- `default_factory=list`는 `list` 함수 자체를 넘깁니다(괄호 없음). 인스턴스마다 `list()`가 불려 새 빈 리스트가 생깁니다.
- 실무에서는 생성 시각을 `field(default_factory=datetime.now)`로 자주 줍니다. 여기서는 출력이 실행마다 달라지지 않도록 람다로 시각을 고정했습니다.

`field()`의 다른 옵션도 자주 씁니다.

```python
# field_options.py
from dataclasses import dataclass, field


@dataclass
class User:
    user_id: str
    name: str
    password_hash: str = field(repr=False)              # repr에 찍지 않음
    login_count: int = field(default=0, compare=False)  # == 비교에서 뺌
    tags: list[str] = field(default_factory=list)


u1 = User("hana01", "김하나", "pbkdf2$...생략...")
u2 = User("hana01", "김하나", "pbkdf2$...생략...", login_count=7)
print(u1)
print(u1 == u2)
```

```text
User(user_id='hana01', name='김하나', login_count=0, tags=[])
True
```

| `field()` 옵션 | 뜻 |
|---|---|
| `default=값` | 기본값(변경 불가능한 값) |
| `default_factory=함수` | 인스턴스마다 함수를 불러 기본값 생성 |
| `repr=False` | `__repr__`에서 숨김(비밀 값, 너무 긴 값) |
| `compare=False` | `==`·크기 비교에서 뺌 |
| `init=False` | `__init__` 매개변수에서 뺌(계산 필드) |
| `kw_only=True` | 이 필드만 키워드 전용(3.10+) |

::: danger 비밀 값은 repr=False
dataclass의 자동 `__repr__`은 모든 필드를 찍습니다. 로그에 `print(user)`나 `logger.info("%r", user)`를 남기는 순간 비밀번호 해시·토큰이 로그 파일에 그대로 남을 수 있습니다. 민감한 필드에는 반드시 `field(repr=False)`를 붙입니다.
:::

### 기본값 있는 필드는 뒤에

일반 함수처럼, 기본값이 있는 매개변수 뒤에 기본값 없는 매개변수가 올 수 없습니다.

```python
# order_fields.py
from dataclasses import dataclass


@dataclass
class MenuItem:
    name: str
    price: int = 0
    category: str
```

```text
Traceback (most recent call last):
  File "C:\py-practice\order_fields.py", line 5, in <module>
    @dataclass
     ^^^^^^^^^
  File "C:\Python313\Lib\dataclasses.py", line 1305, in dataclass
    return wrap(cls)
  File "C:\Python313\Lib\dataclasses.py", line 1295, in wrap
    return _process_class(cls, init, repr, eq, order, unsafe_hash,
                          frozen, match_args, kw_only, slots,
                          weakref_slot)
  File "C:\Python313\Lib\dataclasses.py", line 1078, in _process_class
    _init_fn(all_init_fields,
    ~~~~~~~~^^^^^^^^^^^^^^^^^
             std_init_fields,
             ^^^^^^^^^^^^^^^^
    ...<9 lines>...
             slots,
             ^^^^^^
             )
             ^
  File "C:\Python313\Lib\dataclasses.py", line 627, in _init_fn
    raise TypeError(f'non-default argument {f.name!r} '
                    f'follows default argument {seen_default.name!r}')
TypeError: non-default argument 'category' follows default argument 'price'
```

해결 방법은 두 가지입니다. 필드 순서를 바꾸거나(기본값 없는 것을 앞으로), 아래의 `kw_only`를 씁니다.

### `kw_only=True` (3.10+)

필드가 많으면 위치로 넘기는 인수는 헷갈립니다(`MenuItem("라테", 5000, 1, True, "커피")`에서 `True`가 무엇인지 알기 어렵습니다). `kw_only=True`를 주면 모든 필드를 **이름을 붙여서만** 넘기게 강제합니다. 키워드 전용이면 순서 제약도 사라집니다.

```python
# kw_only.py
from dataclasses import dataclass, KW_ONLY


@dataclass(kw_only=True)
class MenuItem:
    name: str
    price: int = 0
    category: str            # 기본값 없는 필드가 뒤에 와도 됨


print(MenuItem(name="라테", category="커피", price=5000))


@dataclass
class Order:
    menu: str                # 위치로 넘겨도 되는 필드
    _: KW_ONLY               # 이 줄 아래부터 키워드 전용
    qty: int = 1
    takeout: bool = False


print(Order("라테", qty=2, takeout=True))
Order("라테", 2, True)
```

```text
MenuItem(name='라테', price=5000, category='커피')
Order(menu='라테', qty=2, takeout=True)
Traceback (most recent call last):
  File "C:\py-practice\kw_only.py", line 24, in <module>
    Order("라테", 2, True)
    ~~~~~^^^^^^^^^^^^^^^^^
TypeError: Order.__init__() takes 2 positional arguments but 4 were given
```

`_: KW_ONLY`는 특별한 표시로, 그 아래 필드만 키워드 전용으로 만듭니다(3.10+). 앞의 필드는 위치로, 뒤의 옵션성 필드는 이름으로 넘기게 할 때 유용합니다.

### `__post_init__`: 검증과 계산 필드

자동 `__init__`이 필드를 다 채운 **직후**, 클래스에 `__post_init__` 메서드가 있으면 그것을 불러 줍니다. 검증과 계산 필드 채우기를 여기서 합니다.

```python
# post_init.py
from dataclasses import dataclass, field


@dataclass
class OrderLine:
    menu: str
    price: int
    qty: int = 1
    total: int = field(init=False)       # __init__ 매개변수가 아님

    def __post_init__(self):
        if self.price < 0:
            raise ValueError(f"가격은 0 이상: {self.price}")
        if not 1 <= self.qty <= 99:
            raise ValueError(f"수량은 1~99: {self.qty}")
        self.menu = self.menu.strip()
        self.total = self.price * self.qty


print(OrderLine("  아메리카노 ", 4500, 2))
OrderLine("라테", 5000, 0)
```

```text
OrderLine(menu='아메리카노', price=4500, qty=2, total=9000)
Traceback (most recent call last):
  File "C:\py-practice\post_init.py", line 22, in <module>
    OrderLine("라테", 5000, 0)
    ~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "<string>", line 6, in __init__
  File "C:\py-practice\post_init.py", line 16, in __post_init__
    raise ValueError(f"수량은 1~99: {self.qty}")
ValueError: 수량은 1~99: 0
```

`total`은 `field(init=False)`라 `__init__`에서 받지 않고, `__post_init__`에서 계산해 채웁니다. `repr`과 `==`에는 그대로 포함됩니다.

::: info 계산 필드 vs property
`total`을 `__post_init__`에서 한 번 계산하면, 나중에 `qty`를 바꿔도 `total`은 옛 값으로 남습니다. 필드가 바뀔 수 있다면 계산 필드 대신 `@property`로 만드는 편이 안전합니다. 아래 `frozen=True`로 아예 못 바꾸게 하면 계산 필드도 안심하고 쓸 수 있습니다.
:::

### `frozen=True`: 바꿀 수 없는 객체

`frozen=True`를 주면 인스턴스를 만든 뒤 필드에 대입할 수 없습니다. 그리고 "값이 바뀌지 않으니 해시를 만들어도 안전"하므로 `__hash__`도 자동으로 만들어 줍니다.

```python
# frozen.py
from dataclasses import dataclass


@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "KRW"


a = Money(4500)
print(a, hash(a) == hash(Money(4500)))
print({Money(4500), Money(4500), Money(1000)})
prices = {Money(4500): "아메리카노"}
print(prices[Money(4500)])
a.amount = 0
```

```text
Money(amount=4500, currency='KRW') True
{Money(amount=1000, currency='KRW'), Money(amount=4500, currency='KRW')}
아메리카노
Traceback (most recent call last):
  File "C:\py-practice\frozen.py", line 16, in <module>
    a.amount = 0
    ^^^^^^^^
  File "<string>", line 16, in __setattr__
dataclasses.FrozenInstanceError: cannot assign to field 'amount'
```

[특수 메서드](./04-dunder) 레슨에서 `__eq__`, `__hash__`를 손으로 맞추던 일을 `frozen=True` 한 단어가 대신합니다. 금액, 좌표, 설정 값, 딕셔너리 키로 쓸 객체처럼 **값 그 자체를 나타내는 객체(값 객체)** 는 frozen으로 만드는 것이 좋습니다.

frozen 객체에서 `__post_init__`으로 값을 고쳐야 한다면 일반 대입이 막히므로 `object.__setattr__(self, "이름", 값)`을 씁니다.

```python
# frozen_post.py
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Coupon:
    code: str
    rate: int
    label: str = field(init=False)

    def __post_init__(self):
        if not 0 < self.rate <= 50:
            raise ValueError("할인율은 1~50%")
        object.__setattr__(self, "code", self.code.upper())
        object.__setattr__(self, "label", f"{self.code.upper()} ({self.rate}% 할인)")


print(Coupon("welcome", 10))
```

```text
Coupon(code='WELCOME', rate=10, label='WELCOME (10% 할인)')
```

### `replace`: 일부만 바꾼 사본

frozen 객체는 고칠 수 없으니, 값을 바꾸고 싶으면 **일부만 바꾼 새 객체**를 만듭니다.

```python
# replace_demo.py
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class MenuItem:
    name: str
    price: int
    hot: bool = True


latte = MenuItem("라테", 5000)
iced = replace(latte, hot=False, price=5300)
print(latte)
print(iced)
```

```text
MenuItem(name='라테', price=5000, hot=True)
MenuItem(name='라테', price=5300, hot=False)
```

`dataclasses.replace`는 모든 Python 3.7+에서 씁니다. Python 3.13에는 같은 일을 하는 범용 함수 `copy.replace(obj, ...)`도 추가되었습니다(dataclass, namedtuple, `datetime` 등에서 동작).

```python
# copy_replace.py
import copy
from dataclasses import dataclass


@dataclass(frozen=True)
class MenuItem:
    name: str
    price: int


print(copy.replace(MenuItem("라테", 5000), price=5500))
```

```text
MenuItem(name='라테', price=5500)
```

### `order=True`: 크기 비교

`order=True`를 주면 `<`, `<=`, `>`, `>=`가 생깁니다. 비교는 **필드를 선언한 순서대로** 튜플처럼 합니다.

```python
# order_true.py
from dataclasses import dataclass, field


@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int
    patch: int = 0
    label: str = field(default="", compare=False)    # 비교에서 뺌


vs = [Version(3, 13, 1, "stable"), Version(3, 9), Version(3, 13), Version(3, 10, 4)]
print(sorted(vs))
print(Version(3, 9) < Version(3, 13))
print(max(vs).label)
```

```text
[Version(major=3, minor=9, patch=0, label=''), Version(major=3, minor=10, patch=4, label=''), Version(major=3, minor=13, patch=0, label=''), Version(major=3, minor=13, patch=1, label='stable')]
True
stable
```

비교 순서가 필드 순서에 묶이므로, 정렬 기준이 되는 필드를 위에 둬야 합니다. 정렬 기준이 상황마다 다르면 `order=True` 대신 `sorted(..., key=...)`를 씁니다.

### `slots=True` (3.10+)

보통 인스턴스는 속성을 `__dict__`(딕셔너리)에 저장합니다. `slots=True`를 주면 정해진 칸(`__slots__`)에만 저장해 **메모리를 덜 쓰고 속성 접근이 조금 빨라지며, 오타로 새 속성을 붙이는 실수를 막아 줍니다.**

```python
# slots.py
from dataclasses import dataclass
import sys


@dataclass
class PointA:
    x: int
    y: int


@dataclass(slots=True)
class PointB:
    x: int
    y: int


a, b = PointA(1, 2), PointB(1, 2)
print(hasattr(a, "__dict__"), hasattr(b, "__dict__"))
print(PointB.__slots__)
print(sys.getsizeof(a) + sys.getsizeof(a.__dict__), sys.getsizeof(b))
a.z = 3              # 오타든 아니든 새 속성이 붙음
print(a)
b.z = 3              # slots는 막아 줌
```

```text
True False
('x', 'y')
344 48
PointA(x=1, y=2)
Traceback (most recent call last):
  File "C:\py-practice\slots.py", line 24, in <module>
    b.z = 3              # slots는 막아 줌
    ^^^
AttributeError: 'PointB' object has no attribute 'z' and no __dict__ for setting new attributes
```

`a.z = 3`은 오류 없이 붙었지만 자동 `__repr__`에는 필드만 찍히므로 출력에서도 드러나지 않습니다. 오타로 붙인 속성이 이렇게 조용히 숨어 버립니다. `sys.getsizeof`로 잰 바이트 수는 Python 버전과 운영체제에 따라 다를 수 있습니다. 숫자 자체보다 "slots 쪽이 작다"는 경향만 보면 됩니다. 인스턴스를 수십만 개 만드는 데이터 처리에서 효과가 큽니다. 단, slots 클래스에는 `cached_property`처럼 `__dict__`가 필요한 기능을 쓸 수 없습니다.

### `asdict`와 `astuple`: JSON으로 보내기

```python
# asdict_demo.py
import json
from dataclasses import dataclass, field, asdict, astuple


@dataclass
class OrderLine:
    menu: str
    price: int
    qty: int = 1


@dataclass
class Order:
    order_id: int
    customer: str
    lines: list[OrderLine] = field(default_factory=list)


o = Order(1001, "김하나", [OrderLine("라테", 5000, 2), OrderLine("스콘", 3800)])
d = asdict(o)                      # 안쪽 dataclass까지 딕셔너리로
print(d)
print(json.dumps(d, ensure_ascii=False))
print(astuple(OrderLine("라테", 5000)))

back = Order(d["order_id"], d["customer"], [OrderLine(**x) for x in d["lines"]])
print(back == o)
```

```text
{'order_id': 1001, 'customer': '김하나', 'lines': [{'menu': '라테', 'price': 5000, 'qty': 2}, {'menu': '스콘', 'price': 3800, 'qty': 1}]}
{"order_id": 1001, "customer": "김하나", "lines": [{"menu": "라테", "price": 5000, "qty": 2}, {"menu": "스콘", "price": 3800, "qty": 1}]}
('라테', 5000, 1)
True
```

`asdict`는 안에 든 dataclass·리스트·딕셔너리까지 재귀적으로 딕셔너리로 바꿉니다. 그래서 [JSON](../part4-files-errors/06-json)으로 저장하거나 API로 보내기 좋습니다. 반대로 딕셔너리에서 객체로 돌아올 때는 `OrderLine(**x)`처럼 딕셔너리 언패킹을 씁니다.

### 무엇을 고를까

| 상황 | 추천 |
|---|---|
| 데이터 묶음이 주목적, 필드가 정해져 있음 | `@dataclass` |
| 값 객체(바꾸지 않음, 딕셔너리 키) | `@dataclass(frozen=True)` |
| 인스턴스가 아주 많음 | `@dataclass(slots=True)` |
| 튜플처럼 언패킹·인덱스 접근도 필요, 아주 가벼움 | `typing.NamedTuple` / `collections.namedtuple` |
| JSON 딕셔너리 모양에 타입만 붙이고 싶음 | `typing.TypedDict`([타입 힌트](../part7-intermediate/04-type-hints)) |
| 동작(메서드)이 중심, 내부 상태를 감춰야 함 | 일반 클래스 + property |
| 외부 입력 대량 검증·변환 | pydantic 같은 외부 라이브러리 검토 |

```mermaid
flowchart TD
  s["새 클래스"] --> q1{"주로 데이터를<br/>담는가?"}
  q1 -->|"아니요(동작 중심)"| plain["일반 클래스"]
  q1 -->|"예"| q2{"만든 뒤 값이<br/>바뀌나?"}
  q2 -->|"아니요"| fz["@dataclass(frozen=True)"]
  q2 -->|"예"| dc["@dataclass"]
  fz --> q3{"인스턴스가<br/>매우 많나?"}
  dc --> q3
  q3 -->|"예"| sl["slots=True 추가"]
```

## 자주 하는 실수

### 1. 타입 주석을 빠뜨려 필드가 되지 않았다

```python
# mistake_no_annotation.py
from dataclasses import dataclass


@dataclass
class MenuItem:
    name: str
    price = 0               # 타입 주석이 없음 → 필드가 아니라 클래스 속성


print(MenuItem("라테"))
MenuItem("라테", 5000)
```

```text
MenuItem(name='라테')
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_annotation.py", line 12, in <module>
    MenuItem("라테", 5000)
    ~~~~~~~~^^^^^^^^^^^^^^
TypeError: MenuItem.__init__() takes 2 positional arguments but 3 were given
```

**원인**: dataclass는 `이름: 타입` 모양의 줄만 필드로 봅니다. `price = 0`은 평범한 클래스 속성이라 `__init__`에도 `__repr__`에도 들어가지 않습니다.

**해결**: `price: int = 0`처럼 타입 주석을 붙입니다. 타입을 정하기 어렵다면 `from typing import Any` 후 `price: Any = 0`.

### 2. 변경 가능한 기본값을 직접 줬다

앞의 `mutable_default.py`에서 본 `ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory`가 이 실수입니다.

**원인**: 모든 인스턴스가 리스트 하나를 공유하는 사고를 dataclass가 미리 막은 것입니다.

**해결**: `items: list[str] = field(default_factory=list)`. 딕셔너리는 `default_factory=dict`, 집합은 `default_factory=set`.

### 3. frozen 객체에 대입했다

앞의 `frozen.py` 마지막 줄 `a.amount = 0`이 `FrozenInstanceError: cannot assign to field 'amount'`를 냈습니다.

**원인**: `frozen=True`는 만든 뒤의 대입을 모두 막습니다.

**해결**: `replace(a, amount=0)`으로 새 객체를 만듭니다. 정말로 바뀌어야 하는 값이라면 frozen을 쓰지 않습니다.

### 4. 기본 dataclass를 집합·딕셔너리 키로 썼다

```python
# mistake_dc_unhashable.py
from dataclasses import dataclass


@dataclass
class Seat:
    row: str
    no: int


booked = {Seat("A", 1)}
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_dc_unhashable.py", line 11, in <module>
    booked = {Seat("A", 1)}
             ^^^^^^^^^^^^^^
TypeError: unhashable type: 'Seat'
```

**원인**: `eq=True`(기본)이고 `frozen=False`이면 `__hash__`가 `None`입니다. 바뀔 수 있는 객체에 해시를 주면 위험하다는, 앞 레슨의 규칙 그대로입니다.

**해결**: `@dataclass(frozen=True)`. (`unsafe_hash=True` 옵션도 있지만, 이름 그대로 안전하지 않으므로 이유를 설명할 수 있을 때만 씁니다.)

## 직접 해 보기

### 문제 1 ⭐ 책 dataclass

`Book` dataclass를 만드세요. `title: str`, `author: str`, `price: int`, `tags: list[str]`(기본값 빈 리스트). 두 권을 만들어 한 권에만 태그를 추가하고, 다른 책의 태그가 비어 있는지 확인하세요.

::: details 정답 보기
```python
# ex1_book.py
from dataclasses import dataclass, field


@dataclass
class Book:
    title: str
    author: str
    price: int
    tags: list[str] = field(default_factory=list)


a = Book("파이썬 첫걸음", "김하나", 18000)
b = Book("바다의 노래", "이두리", 13500)
a.tags.append("입문")
print(a)
print(b)
```

```text
Book(title='파이썬 첫걸음', author='김하나', price=18000, tags=['입문'])
Book(title='바다의 노래', author='이두리', price=13500, tags=[])
```
:::

### 문제 2 ⭐ 좌표 값 객체

`Point(x: int, y: int)`를 frozen dataclass로 만들고, 집합에 중복 좌표를 넣어 하나로 합쳐지는지, `replace`로 x만 바꾼 새 점을 만들 수 있는지 확인하세요.

::: details 정답 보기
```python
# ex2_point.py
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Point:
    x: int
    y: int


ps = {Point(1, 2), Point(1, 2), Point(3, 4)}
print(len(ps))
p = Point(1, 2)
print(replace(p, x=10), p)
```

```text
2
Point(x=10, y=2) Point(x=1, y=2)
```
:::

### 문제 3 ⭐⭐ 검증하는 상품

`Product(name: str, price: int, stock: int = 0)` dataclass를 만들고 `__post_init__`에서 다음을 검증하세요. 이름은 공백만이면 안 됨(앞뒤 공백은 제거해 저장), 가격과 재고는 0 이상의 정수.

::: details 정답 보기
```python
# ex3_product.py
from dataclasses import dataclass


@dataclass
class Product:
    name: str
    price: int
    stock: int = 0

    def __post_init__(self):
        self.name = self.name.strip()
        if not self.name:
            raise ValueError("상품명이 비었습니다")
        for field_name in ("price", "stock"):
            value = getattr(self, field_name)
            if not isinstance(value, int) or value < 0:
                raise ValueError(f"{field_name}은(는) 0 이상의 정수: {value!r}")


print(Product("  사과 ", 3000, 5))
for args in [("   ", 1000), ("배", -1), ("귤", 500, "많음")]:
    try:
        Product(*args)
    except ValueError as e:
        print("오류:", e)
```

```text
Product(name='사과', price=3000, stock=5)
오류: 상품명이 비었습니다
오류: price은(는) 0 이상의 정수: -1
오류: stock은(는) 0 이상의 정수: '많음'
```

`getattr(self, "price")`는 문자열로 속성을 읽는 내장 함수입니다. 같은 검증을 여러 필드에 반복할 때 씁니다.
:::

### 문제 4 ⭐⭐ 주문 정렬

`Order(priority: int, created: str, menu: str)`을 `order=True`로 만들어, 우선순위가 작은 것 → 같으면 접수 시각이 이른 것 순으로 정렬되게 하세요. `menu`는 비교에서 빼세요.

::: details 정답 보기
```python
# ex4_order.py
from dataclasses import dataclass, field


@dataclass(order=True)
class Order:
    priority: int
    created: str
    menu: str = field(compare=False)


orders = [
    Order(2, "09:05", "라테"),
    Order(1, "09:10", "아메리카노"),
    Order(2, "09:01", "녹차"),
    Order(1, "09:02", "스콘"),
]
for o in sorted(orders):
    print(o.priority, o.created, o.menu)
```

```text
1 09:02 스콘
1 09:10 아메리카노
2 09:01 녹차
2 09:05 라테
```

`"09:01"`처럼 자릿수가 고정된 시각 문자열은 문자열 비교로도 시간 순서가 맞습니다. 실제로는 `datetime`을 쓰는 것이 안전합니다.
:::

### 문제 5 ⭐⭐⭐ JSON 왕복

아래 JSON 문자열을 `Receipt`(`receipt_no: int`, `store: str`, `items: list[Item]`)와 `Item`(`name: str`, `price: int`, `qty: int = 1`) dataclass로 바꾸는 클래스 메서드 `Receipt.from_json(text)`을 만들고, `asdict`로 다시 JSON을 만들어 원래와 같은 내용인지 확인하세요. 영수증 합계는 property로 만드세요.

```json
{"receipt_no": 7, "store": "한빛 마켓", "items": [{"name": "사과", "price": 3000, "qty": 2}, {"name": "우유", "price": 2500}]}
```

::: details 정답 보기
```python
# ex5_receipt.py
import json
from dataclasses import dataclass, field, asdict


@dataclass
class Item:
    name: str
    price: int
    qty: int = 1


@dataclass
class Receipt:
    receipt_no: int
    store: str
    items: list[Item] = field(default_factory=list)

    @classmethod
    def from_json(cls, text):
        data = json.loads(text)
        items = [Item(**x) for x in data.pop("items", [])]
        return cls(**data, items=items)

    @property
    def total(self):
        return sum(i.price * i.qty for i in self.items)


text = '{"receipt_no": 7, "store": "한빛 마켓", "items": [{"name": "사과", "price": 3000, "qty": 2}, {"name": "우유", "price": 2500}]}'
r = Receipt.from_json(text)
print(r)
print("합계:", r.total)
again = json.dumps(asdict(r), ensure_ascii=False)
print(again)
print(Receipt.from_json(again) == r)
```

```text
Receipt(receipt_no=7, store='한빛 마켓', items=[Item(name='사과', price=3000, qty=2), Item(name='우유', price=2500, qty=1)])
합계: 8500
{"receipt_no": 7, "store": "한빛 마켓", "items": [{"name": "사과", "price": 3000, "qty": 2}, {"name": "우유", "price": 2500, "qty": 1}]}
True
```

원래 JSON의 우유에는 `qty`가 없었지만, 객체로 바꾸며 기본값 1이 채워졌으므로 다시 만든 JSON에는 `"qty": 1`이 들어 있습니다. 객체끼리 비교하면 같습니다.
:::

## 확인 퀴즈

1. dataclass는 무엇을 보고 필드를 정합니까?
2. `items: list = []`가 오류인 이유와 올바른 쓰기는?
3. 기본 `@dataclass`의 인스턴스를 집합에 넣을 수 없는 이유는? 어떻게 바꿔야 합니까?
4. `__post_init__`은 언제 불립니까?
5. `slots=True`, `kw_only=True`는 Python 몇 버전부터 쓸 수 있습니까?

::: details 정답 보기
1. 클래스 본문의 타입 주석(`이름: 타입`) 줄.
2. 모든 인스턴스가 리스트 하나를 공유하게 되므로 dataclass가 막습니다. `items: list = field(default_factory=list)`.
3. `eq=True`이고 frozen이 아니면 `__hash__`가 `None`이 됩니다. `@dataclass(frozen=True)`로 만듭니다.
4. 자동 생성된 `__init__`이 필드를 모두 채운 직후.
5. 둘 다 3.10부터.
:::

## 정리

- `@dataclass`는 타입 주석으로 선언한 필드로 `__init__`, `__repr__`, `__eq__`를 자동으로 만듭니다.
- 변경 가능한 기본값은 `field(default_factory=list)`로 주고, 비밀 값은 `field(repr=False)`로 숨깁니다.
- 검증과 계산 필드는 `__post_init__`에서 처리합니다. 타입 주석 자체는 실행 중 검사되지 않습니다.
- `frozen=True`는 대입을 막고 해시를 만들어 값 객체에 알맞으며, 바꾼 사본은 `replace`로 만듭니다.
- `order=True`는 필드 순서대로 크기 비교, `slots=True`(3.10+)는 메모리 절약, `kw_only=True`(3.10+)는 키워드 전용 인수를 만듭니다.
- `asdict`로 딕셔너리·JSON 변환이 쉽습니다.

## 다음 단계

여러 클래스가 "같은 메서드를 갖춰야 한다"는 약속을 코드로 표현하는 법, 그리고 상속 없이도 모양만 맞으면 통과시키는 Python다운 방식(덕 타이핑)을 [추상 클래스와 Protocol](./07-abc-protocol)에서 배웁니다.
