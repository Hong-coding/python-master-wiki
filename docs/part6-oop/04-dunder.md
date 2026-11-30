---
title: 특수 메서드(dunder)로 내 객체 꾸미기
---

# 특수 메서드(dunder)로 내 객체 꾸미기

<LessonMeta level="중급" :minutes="50" prev="상속과 오버라이드, super(), MRO, 상속보다 합성을 배웠습니다." />

## 이번에 배울 것

- 특수 메서드(dunder method)가 무엇이고, Python 문법과 어떻게 연결되는지
- 문자열 표현: `__str__`과 `__repr__`의 차이, `print`·f-string·REPL·리스트 안에서 각각 무엇이 쓰이는지
- 비교: `__eq__`, `__lt__`와 `functools.total_ordering`, 정렬과 `max`/`min`
- 해시: `__hash__`와 `__eq__`의 관계, 딕셔너리 키·집합에 넣을 수 있는 조건
- 컨테이너 흉내: `__len__`, `__getitem__`, `__contains__`, `__iter__`
- 연산자: `__add__`, `__radd__`, `__mul__`와 `NotImplemented`
- 참·거짓 판단: `__bool__`

## 먼저 알아 둘 것

- 클래스 · 인스턴스 · 상속 · `object`([상속 · super · 합성](./03-inheritance))
- 집합과 딕셔너리 키는 해시 가능한 값만 된다는 것([집합](../part3-collections/04-set))
- `sorted`와 `key`([정렬](../part3-collections/06-sorting))

## 비유로 이해하기

특수 메서드는 **콘센트 규격**과 같습니다. 벽의 콘센트(Python 문법: `print`, `==`, `len`, `+`, `for`)는 규격이 정해져 있고, 내 가전제품(클래스)에 그 규격에 맞는 플러그(특수 메서드)를 달면 어느 콘센트에나 꽂아 쓸 수 있습니다.

- `len(x)`라는 콘센트에 꽂으려면 `__len__` 플러그가 필요합니다.
- `a + b`라는 콘센트에 꽂으려면 `__add__` 플러그가 필요합니다.
- `for x in obj` 콘센트에 꽂으려면 `__iter__` 플러그가 필요합니다.

플러그를 달지 않은 클래스를 꽂으면 `TypeError`가 납니다. "규격이 맞지 않는다"는 뜻입니다.

## 개념 설명

### 특수 메서드란

이름 앞뒤에 밑줄이 두 개씩 붙은 메서드(`__init__`, `__len__`)를 **특수 메서드** 또는 **매직 메서드**라고 하고, 밑줄 두 개(double underscore)를 줄여 **dunder**(던더) 메서드라고도 부릅니다. 직접 부르는 일은 드물고, Python 문법이 대신 부릅니다.

| 내가 쓰는 코드 | Python이 실제로 부르는 것 |
|---|---|
| `Order(...)` | `__init__` |
| `str(o)`, `print(o)`, `f"{o}"` | `__str__` |
| `repr(o)`, REPL 표시, 리스트 안 표시 | `__repr__` |
| `a == b` | `a.__eq__(b)` |
| `a < b` | `a.__lt__(b)` |
| `len(o)` | `o.__len__()` |
| `o[i]` | `o.__getitem__(i)` |
| `x in o` | `o.__contains__(x)` |
| `for x in o` | `o.__iter__()` |
| `a + b` | `a.__add__(b)` |
| `if o:`, `bool(o)` | `o.__bool__()` |
| `hash(o)`, 딕셔너리 키, 집합 원소 | `o.__hash__()` |

이미 있는 타입도 같은 원리로 움직입니다.

```python
>>> len("한빛")
2
>>> "한빛".__len__()
2
>>> (3).__add__(4)
7
>>> [1, 2, 3].__contains__(2)
True
```

`len("한빛")`과 `"한빛".__len__()`이 같은 결과를 냅니다. 우리 클래스에도 이런 메서드를 정의하면 `len()`, `+`, `in` 같은 문법을 그대로 쓸 수 있습니다. 이 레슨 내내 쓸 예제는 한빛 마켓의 **금액(Money)** 과 **장바구니(Cart)** 입니다.

### `__str__`과 `__repr__`: 객체를 글자로

특수 메서드가 없으면 객체는 이렇게 보입니다.

```python
# no_repr.py
class Money:
    def __init__(self, amount):
        self.amount = amount


m = Money(4500)
print(m)
print([m, Money(5000)])
```

```text
<__main__.Money object at 0x000001C1BF5E7230>
[<__main__.Money object at 0x000001C1BF5E7230>, <__main__.Money object at 0x000001C1BF805450>]
```

`0x...` 주소(실행마다 달라짐)로는 아무것도 알 수 없습니다. 두 가지 문자열 표현을 정의해 봅니다.

```python
# str_repr.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __str__(self):
        # 사용자에게 보여 줄 모양
        return f"{self.amount:,}원"

    def __repr__(self):
        # 개발자가 디버깅할 때 볼 모양: 가능하면 다시 만들 수 있는 코드처럼
        return f"Money({self.amount!r})"


m = Money(4500)
print(m)                 # __str__
print(f"가격: {m}")      # __str__
print(str(m))            # __str__
print(repr(m))           # __repr__
print([m, Money(5000)])  # 리스트 안의 원소는 __repr__
print(f"{m!r}")          # f-string에서 !r을 붙이면 __repr__
```

```text
4,500원
가격: 4,500원
4,500원
Money(4500)
[Money(4500), Money(5000)]
Money(4500)
```

| | `__str__` | `__repr__` |
|---|---|---|
| 독자 | 사용자(화면, 영수증, 로그 메시지) | 개발자(디버깅, REPL) |
| 쓰이는 곳 | `print`, `str()`, f-string | `repr()`, REPL, 컨테이너 안, `!r` |
| 모양 | 읽기 좋게 `4,500원` | 정확하게 `Money(4500)` |
| 없으면 | `__repr__`을 대신 씀 | `<__main__.Money object at ...>` |

::: tip 하나만 만든다면 `__repr__`
`__str__`이 없으면 `print`도 `__repr__`을 씁니다. 반대로 `__repr__`이 없으면 리스트 안이나 REPL에서 여전히 주소가 보입니다. 그래서 **둘 중 하나만 만든다면 `__repr__`** 을 만드는 것이 좋습니다. `__repr__`은 `Money(4500)`처럼 "이 문자열을 코드에 붙여 넣으면 같은 객체가 만들어지는" 모양이 이상적입니다. 문자열 속성은 `!r`로 따옴표까지 찍어 두면 헷갈리지 않습니다.
:::

### `__eq__`: 값이 같으면 같다고 하기

[클래스와 인스턴스](./01-class-basics)에서 본 것처럼, 기본 `==`는 "같은 객체인가"를 비교합니다. 금액은 값이 같으면 같아야 합니다.

```python
# eq.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented        # 모르는 타입과는 비교를 넘김
        return self.amount == other.amount


a, b = Money(4500), Money(4500)
print(a == b, a is b)
print(a != Money(5000))                  # __ne__는 __eq__를 뒤집어 자동 제공
print(a == 4500)                         # 다른 타입: False
print(Money(4500) in [Money(1000), Money(4500)])   # in도 == 를 씀
```

```text
True False
True
False
True
```

- `other`가 `Money`가 아니면 `False` 대신 **`NotImplemented`** 를 돌려줍니다. "나는 이 타입과 비교하는 법을 모른다"는 신호입니다. 그러면 Python은 반대쪽(`4500 == a`처럼 상대의 `__eq__`)에 물어보고, 그래도 모르면 `is`로 비교해 `False`를 줍니다. `NotImplemented`는 예외가 아니라 특별한 값이며, 예외 `NotImplementedError`와 다른 것입니다.
- `!=`는 `__eq__`의 결과를 뒤집어 자동으로 제공되므로 `__ne__`를 따로 만들 필요가 없습니다.
- 리스트의 `in`, `list.index`, `list.count`, `remove`도 내부에서 `==`를 쓰므로 함께 동작합니다.

### `__hash__`와 `__eq__`의 관계

`__eq__`를 정의하면 놀라운 일이 생깁니다.

```python
# hash_none.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount


print(Money.__hash__)
s = {Money(4500)}
```

```text
None
Traceback (most recent call last):
  File "C:\py-practice\hash_none.py", line 13, in <module>
    s = {Money(4500)}
        ^^^^^^^^^^^^^
TypeError: unhashable type: 'Money'
```

`__eq__`를 정의하고 `__hash__`를 정의하지 않으면 Python은 `__hash__`를 `None`으로 만들어 **해시 불가능(unhashable)** 하게 합니다. 해시(hash)는 객체를 정수 하나로 요약한 값으로, 딕셔너리와 집합이 빠르게 찾을 때 씁니다. 딕셔너리·집합은 다음 규칙을 믿고 동작합니다.

> **`a == b`이면 반드시 `hash(a) == hash(b)`여야 한다.**

기본 해시는 객체 주소로 계산되는데, `__eq__`로 "값이 같으면 같다"고 바꿨으니 주소 기반 해시는 이 규칙을 깹니다. 그래서 Python이 안전하게 꺼 버린 것입니다. 값이 같으면 해시도 같도록 `__hash__`를 직접 정의합니다.

```python
# hash_ok.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount

    def __hash__(self):
        # __eq__에서 비교하는 값과 같은 값으로 해시를 만든다
        return hash(self.amount)


prices = {Money(4500), Money(4500), Money(5000)}
print(prices)
stock = {Money(4500): "아메리카노"}
print(stock[Money(4500)])
```

```text
{Money(5000), Money(4500)}
아메리카노
```

::: warning 해시에 쓰는 값은 바뀌면 안 됩니다
집합에 넣은 뒤 `m.amount`를 바꾸면 해시가 달라져 집합이 그 객체를 다시 찾지 못합니다. 그래서 `__hash__`를 정의하는 클래스는 해시에 쓰는 속성을 **바꾸지 않는(불변, immutable)** 클래스로 만드는 것이 원칙입니다. [dataclass의 `frozen=True`](./06-dataclass)가 이것을 자동으로 해 줍니다. 값이 바뀌는 클래스라면 `__hash__`를 만들지 말고 해시 불가능한 채로 둡니다.
:::

### `__lt__`와 정렬: `total_ordering`

`sorted`, `max`, `min`, `<`를 쓰려면 크기 비교가 필요합니다. `sorted`는 `<`(`__lt__`)만 있으면 동작합니다.

```python
# lt.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __lt__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount < other.amount


prices = [Money(5000), Money(1500), Money(4500)]
print(sorted(prices))
print(max(prices), min(prices))
print(Money(1000) < Money(2000))
print(Money(3000) > Money(2000))      # 반대쪽 __lt__로 대신 계산
print(Money(3000) <= Money(3000))
```

```text
[Money(1500), Money(4500), Money(5000)]
Money(5000) Money(1500)
True
True
Traceback (most recent call last):
  File "C:\py-practice\lt.py", line 20, in <module>
    print(Money(3000) <= Money(3000))
          ^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: '<=' not supported between instances of 'Money' and 'Money'
```

`>`는 "상대의 `__lt__`를 뒤집어 쓰기"로 해결됐지만 `<=`는 `__le__`가 없어 실패했습니다. 비교 연산자 여섯 개(`==`, `!=`, `<`, `<=`, `>`, `>=`)를 모두 쓰고 싶을 때 하나하나 정의하는 대신 `functools.total_ordering`을 씁니다. `__eq__`와 `__lt__`(또는 `__le__`/`__gt__`/`__ge__` 중 하나)만 정의하면 나머지를 채워 줍니다.

```python
# total_ordering.py
from functools import total_ordering


@total_ordering
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount

    def __lt__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount < other.amount

    def __hash__(self):
        return hash(self.amount)


print(Money(3000) <= Money(3000), Money(3000) >= Money(5000), Money(1) > Money(0))
```

```text
True False True
```

::: tip 정렬 기준이 여러 개라면 `key`가 더 낫습니다
`__lt__`는 그 클래스의 "자연스러운 순서"가 하나로 정해질 때(금액, 날짜, 버전 번호) 정의합니다. 상품을 가격순으로도, 이름순으로도 정렬해야 한다면 `__lt__` 대신 `sorted(items, key=lambda p: p.price)`처럼 [`key`](../part3-collections/06-sorting)를 쓰는 편이 명확합니다.
:::

### 컨테이너 흉내: `__len__`, `__getitem__`, `__contains__`, `__iter__`

장바구니처럼 **여러 개를 담는 객체**는 리스트처럼 쓸 수 있으면 편합니다. 지난 레슨의 합성 원칙대로 안에 리스트를 갖고, 필요한 문법만 열어 줍니다.

```python
# container.py
class Cart:
    def __init__(self):
        self._items = []

    def add(self, name, price):
        self._items.append((name, price))

    def __len__(self):
        return len(self._items)

    def __getitem__(self, index):
        return self._items[index]          # 인덱스·슬라이스 처리를 리스트에 맡김

    def __contains__(self, name):
        return any(n == name for n, _ in self._items)

    def __iter__(self):
        return iter(self._items)


cart = Cart()
cart.add("사과", 3000)
cart.add("우유", 2500)
cart.add("식빵", 4200)

print(len(cart))
print(cart[0], cart[-1])
print(cart[0:2])
print("우유" in cart, "치즈" in cart)
for name, price in cart:
    print(f"- {name}: {price:,}원")
print(sorted(cart, key=lambda item: item[1]))
print(list(cart))
```

```text
3
('사과', 3000) ('식빵', 4200)
[('사과', 3000), ('우유', 2500)]
True False
- 사과: 3,000원
- 우유: 2,500원
- 식빵: 4,200원
[('우유', 2500), ('사과', 3000), ('식빵', 4200)]
[('사과', 3000), ('우유', 2500), ('식빵', 4200)]
```

- `__len__`은 `len()`을, `__getitem__`은 대괄호 `cart[0]`을 지원합니다. `__getitem__`에 정수 대신 `slice` 객체가 들어와도 리스트에 그대로 넘기니 슬라이싱도 됩니다.
- `__contains__`는 `in`을 지원합니다. 여기서는 "상품 이름이 들어 있나"로 의미를 정했습니다.
- `__iter__`는 `for`, `list()`, `sorted()`, 언패킹 등 "하나씩 꺼내기"가 필요한 모든 곳을 지원합니다. 안쪽 리스트의 이터레이터를 돌려주는 것으로 충분합니다. 이터레이터와 `iter()`의 원리는 [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)에서 자세히 다룹니다.

::: info `__iter__`가 없어도 `for`가 될 때
`__iter__`가 없고 `__getitem__`만 있어도 Python은 0, 1, 2, ... 인덱스로 `IndexError`가 날 때까지 꺼내는 옛 방식으로 `for`를 돌립니다. 하지만 의도를 분명히 하려면 `__iter__`를 직접 정의합니다.
:::

### `__bool__`: 참·거짓 판단

`if cart:`처럼 객체를 조건에 쓰면 Python은 `__bool__`을 부르고, 없으면 `__len__`이 0인지 봅니다. 둘 다 없으면 항상 참입니다.

```python
# bool_demo.py
class Cart:
    def __init__(self):
        self._items = []

    def add(self, name):
        self._items.append(name)

    def __len__(self):
        return len(self._items)


class Coupon:
    def __init__(self, code, used):
        self.code = code
        self.used = used

    def __bool__(self):
        return not self.used               # 아직 안 쓴 쿠폰만 '참'


cart = Cart()
print("비었나:", not cart)                 # __len__ == 0 이라 거짓
cart.add("사과")
if cart:
    print("장바구니에", len(cart), "개")

for c in [Coupon("WELCOME", False), Coupon("SPRING", True)]:
    print(c.code, "사용 가능" if c else "사용 완료")
```

```text
비었나: True
장바구니에 1 개
WELCOME 사용 가능
SPRING 사용 완료
```

`__bool__`은 반드시 `True`나 `False`를 돌려줘야 합니다. 의미가 애매한 클래스에 `__bool__`을 정의하면 오히려 읽기 어려워지므로, "비었다/찼다"처럼 누구나 예상할 수 있는 의미일 때만 씁니다. 대개는 `__len__`으로 충분합니다.

### 연산자: `__add__`, `__radd__`, `__mul__`

`Money + Money`가 `Money`가 되게 해 봅니다.

```python
# add.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __add__(self, other):
        if isinstance(other, Money):
            return Money(self.amount + other.amount)   # 새 객체를 돌려줌
        return NotImplemented

    def __radd__(self, other):
        # sum()은 0 + 첫 원소 부터 시작하므로 0을 받아 줘야 한다
        if other == 0:
            return self
        return self.__add__(other)

    def __mul__(self, times):
        if isinstance(times, int):
            return Money(self.amount * times)
        return NotImplemented

    __rmul__ = __mul__                                 # 3 * Money 도 같게


a, b = Money(4500), Money(5000)
print(a + b)
print(a * 2, 3 * a)
print(sum([a, b, Money(1500)]))
print(a + 100)
```

```text
Money(9500)
Money(9000) Money(13500)
Money(11000)
Traceback (most recent call last):
  File "C:\py-practice\add.py", line 32, in <module>
    print(a + 100)
          ~~^~~~~
TypeError: unsupported operand type(s) for +: 'Money' and 'int'
```

- 연산자 메서드는 원래 객체를 바꾸지 않고 **새 객체를 돌려주는 것**이 관례입니다(`3 + 4`가 3을 바꾸지 않는 것처럼).
- `a + b`에서 `a.__add__(b)`가 `NotImplemented`를 돌려주면 Python은 `b.__radd__(a)`(오른쪽 버전, reflected)를 시도합니다. 둘 다 모르면 `TypeError`입니다. 마지막 줄 `a + 100`이 그 경우입니다.
- `sum()`은 `0 + 첫째 + 둘째 + ...`로 계산하기 때문에 `0 + Money`를 처리하려면 `__radd__`가 0을 받아 줘야 합니다.
- `__rmul__ = __mul__`처럼 메서드를 다른 이름에 그대로 대입해 재사용할 수 있습니다.

자주 쓰는 연산자 메서드를 모아 두면 다음과 같습니다.

| 연산 | 메서드 | 오른쪽 버전 | 제자리 버전 |
|---|---|---|---|
| `a + b` | `__add__` | `__radd__` | `__iadd__` (`+=`) |
| `a - b` | `__sub__` | `__rsub__` | `__isub__` |
| `a * b` | `__mul__` | `__rmul__` | `__imul__` |
| `a / b` | `__truediv__` | `__rtruediv__` | `__itruediv__` |
| `a // b` | `__floordiv__` | `__rfloordiv__` | `__ifloordiv__` |
| `-a` | `__neg__` | | |
| `abs(a)` | `__abs__` | | |

`+=`는 `__iadd__`가 없으면 `a = a + b`로 대신 계산됩니다.

::: warning 연산자 오버로딩은 의미가 뻔할 때만
`Money + Money`처럼 수학적 의미가 분명할 때만 연산자를 정의합니다. `Cart + "사과"`가 장바구니에 상품을 넣는 동작이라면, 읽는 사람이 짐작하기 어렵습니다. 그럴 때는 `cart.add("사과")` 메서드가 낫습니다.
:::

### 한데 모은 완성 예제

```python
# money_full.py
from functools import total_ordering


@total_ordering
class Money:
    def __init__(self, amount):
        if not isinstance(amount, int):
            raise TypeError("금액은 정수(원)로 넣습니다")
        self._amount = amount

    @property
    def amount(self):
        return self._amount

    def __repr__(self):
        return f"Money({self._amount})"

    def __str__(self):
        return f"{self._amount:,}원"

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self._amount == other._amount

    def __lt__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self._amount < other._amount

    def __hash__(self):
        return hash(self._amount)

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self._amount + other._amount)

    def __radd__(self, other):
        return self if other == 0 else self.__add__(other)

    def __bool__(self):
        return self._amount != 0


menu = {"아메리카노": Money(4500), "라테": Money(5000), "스콘": Money(3800)}
order = ["아메리카노", "아메리카노", "스콘"]
total = sum(menu[m] for m in order)
print("합계:", total)
print("가장 비싼 메뉴:", max(menu, key=menu.get), max(menu.values()))
print("가격 종류:", sorted(set(menu.values())))
print("0원인가:", not Money(0))
```

```text
합계: 12,800원
가장 비싼 메뉴: 라테 5,000원
가격 종류: [Money(3800), Money(4500), Money(5000)]
0원인가: True
```

`@property`는 다음 레슨 [캡슐화와 property](./05-property)에서 배웁니다. 여기서는 "`amount`를 읽기 전용으로 공개"하는 장치로만 보고 넘어갑니다.

## 자주 하는 실수

### 1. `__eq__`만 만들고 집합·딕셔너리에 넣었다

```python
# mistake_unhashable.py
class Member:
    def __init__(self, member_id):
        self.member_id = member_id

    def __eq__(self, other):
        return isinstance(other, Member) and self.member_id == other.member_id


visited = {Member("hana"), Member("duri")}
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_unhashable.py", line 10, in <module>
    visited = {Member("hana"), Member("duri")}
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'Member'
```

**원인**: `__eq__`를 정의하면 `__hash__`가 `None`이 되어 해시 불가능해집니다.

**해결**: 비교에 쓰는 값으로 `__hash__`를 정의합니다(`return hash(self.member_id)`). 그 값은 바뀌지 않게 설계하거나 [dataclass(frozen=True)](./06-dataclass)를 씁니다.

### 2. `__str__`/`__repr__`에서 문자열이 아닌 값을 돌려줬다

```python
# mistake_str_type.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __str__(self):
        return self.amount          # int를 그대로 돌려줌


print(Money(4500))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_str_type.py", line 10, in <module>
    print(Money(4500))
    ~~~~~^^^^^^^^^^^^^
TypeError: __str__ returned non-string (type int)
```

**원인**: `__str__`과 `__repr__`은 반드시 `str`을 돌려줘야 합니다.

**해결**: `return f"{self.amount:,}원"`처럼 문자열로 만듭니다. `__len__`은 0 이상의 `int`, `__bool__`은 `bool`만 돌려줘야 하는 것도 같은 규칙입니다.

### 3. 모르는 타입에 `NotImplemented` 대신 오류를 내거나 `False`를 돌려줬다

```python
# mistake_eq_attr.py
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __eq__(self, other):
        return self.amount == other.amount   # other가 Money라고 가정


print(Money(4500) == Money(4500))
print(Money(4500) == None)
```

```text
True
Traceback (most recent call last):
  File "C:\py-practice\mistake_eq_attr.py", line 11, in <module>
    print(Money(4500) == None)
          ^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\mistake_eq_attr.py", line 7, in __eq__
    return self.amount == other.amount   # other가 Money라고 가정
                          ^^^^^^^^^^^^
AttributeError: 'NoneType' object has no attribute 'amount'
```

**원인**: `None`에는 `amount`가 없습니다. `==`는 어떤 값과 비교해도 오류 없이 `True`/`False`가 나와야 한다는 것이 모두의 기대입니다(`if x == None:` 같은 코드가 흔합니다).

**해결**: `if not isinstance(other, Money): return NotImplemented`를 첫 줄에 둡니다. 연산자 메서드(`__add__` 등)도 마찬가지로, 모르는 타입이면 `NotImplemented`를 돌려줘야 Python이 반대쪽 객체에 기회를 주고 최종적으로 알맞은 `TypeError`를 냅니다.

### 4. `len()`을 지원하지 않는 객체에 썼다

```python
# mistake_no_len.py
class Cart:
    def __init__(self):
        self.items = ["사과", "우유"]


print(len(Cart()))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_len.py", line 7, in <module>
    print(len(Cart()))
          ~~~^^^^^^^^
TypeError: object of type 'Cart' has no len()
```

**원인**: `len()`이라는 콘센트에 맞는 `__len__` 플러그가 없습니다. `has no len()`이 이 뜻입니다. `for`에 쓰면 `'Cart' object is not iterable`, 대괄호에 쓰면 `'Cart' object is not subscriptable`이 같은 종류의 오류입니다.

**해결**: 필요한 특수 메서드(`__len__`, `__iter__`, `__getitem__`)를 정의하거나, `len(cart.items)`처럼 안쪽 리스트를 직접 씁니다.

## 직접 해 보기

### 문제 1 ⭐ 좌석 표시

`Seat(row, no)` 클래스에 `__str__`(예: `"B열 7번"`)과 `__repr__`(예: `"Seat('B', 7)"`)을 만들고, `print(seat)`와 `print([seat])`의 차이를 확인하세요.

::: details 정답 보기
```python
# ex1_seat.py
class Seat:
    def __init__(self, row, no):
        self.row = row
        self.no = no

    def __str__(self):
        return f"{self.row}열 {self.no}번"

    def __repr__(self):
        return f"Seat({self.row!r}, {self.no!r})"


s = Seat("B", 7)
print(s)
print([s])
```

```text
B열 7번
[Seat('B', 7)]
```
:::

### 문제 2 ⭐ 값으로 비교하기

`Point(x, y)`에 `__eq__`와 `__hash__`를 정의해, 좌표가 같은 점이 집합에서 하나로 합쳐지게 하세요.

::: details 정답 보기
```python
# ex2_point.py
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))


print({Point(1, 2), Point(1, 2), Point(3, 4)})
```

```text
{Point(1, 2), Point(3, 4)}
```

여러 속성을 비교할 때는 튜플로 묶어 비교·해시하는 것이 가장 짧고 안전합니다.
:::

### 문제 3 ⭐⭐ 버전 번호 정렬

`Version("3.13.1")`처럼 문자열을 받는 클래스를 만들고, `total_ordering`으로 크기 비교가 되게 하세요. 문자열 비교가 아니라 숫자 비교여야 합니다(`"3.9" < "3.13"`이 참이 되어야 함).

::: details 정답 보기
```python
# ex3_version.py
from functools import total_ordering


@total_ordering
class Version:
    def __init__(self, text):
        self.text = text
        self.parts = tuple(int(p) for p in text.split("."))

    def __repr__(self):
        return f"Version({self.text!r})"

    def __eq__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts == other.parts

    def __lt__(self, other):
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts < other.parts

    def __hash__(self):
        return hash(self.parts)


vs = [Version("3.13.1"), Version("3.9"), Version("3.13"), Version("3.10.4")]
print(sorted(vs))
print(Version("3.9") < Version("3.13"), "3.9" < "3.13")
```

```text
[Version('3.9'), Version('3.10.4'), Version('3.13'), Version('3.13.1')]
True False
```

튜플은 앞 원소부터 차례로 비교하므로 `(3, 9) < (3, 13)`이 참입니다. 문자열은 글자 단위로 비교해 `"9"`가 `"1"`보다 커서 `"3.9" < "3.13"`이 거짓입니다.
:::

### 문제 4 ⭐⭐ 플레이리스트

`Playlist`를 만들어 `add(title)`, `len()`, 인덱스 접근, `in`, `for` 순회, 그리고 비었을 때 거짓이 되게 하세요.

::: details 정답 보기
```python
# ex4_playlist.py
class Playlist:
    def __init__(self, name):
        self.name = name
        self._songs = []

    def add(self, title):
        self._songs.append(title)

    def __len__(self):
        return len(self._songs)

    def __getitem__(self, index):
        return self._songs[index]

    def __contains__(self, title):
        return title in self._songs

    def __iter__(self):
        return iter(self._songs)


p = Playlist("출근길")
print("빈 목록인가:", not p)
p.add("바다의 노래")
p.add("한빛 왈츠")
print(len(p), p[0], "한빛 왈츠" in p)
for i, song in enumerate(p, 1):
    print(i, song)
```

```text
빈 목록인가: True
2 바다의 노래 True
1 바다의 노래
2 한빛 왈츠
```

`__bool__`이 없으니 `__len__`이 0인지로 참·거짓이 정해집니다.
:::

### 문제 5 ⭐⭐⭐ 2차원 벡터

`Vector(x, y)`에 `+`, `-`, 정수배(`v * 3`, `3 * v`), `abs(v)`(길이, `math.hypot` 사용), `==`, `__repr__`을 정의하세요. 모르는 타입이면 `NotImplemented`를 돌려주고, `Vector(1, 2) + 5`가 `TypeError`를 내는지 확인하세요.

::: details 정답 보기
```python
# ex5_vector.py
import math


class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x - other.x, self.y - other.y)

    def __mul__(self, k):
        if not isinstance(k, (int, float)):
            return NotImplemented
        return Vector(self.x * k, self.y * k)

    __rmul__ = __mul__

    def __abs__(self):
        return math.hypot(self.x, self.y)


a, b = Vector(3, 4), Vector(1, 2)
print(a + b, a - b, a * 2, 3 * b)
print(abs(a), a == Vector(3, 4))
try:
    a + 5
except TypeError as e:
    print("TypeError:", e)
```

```text
Vector(4, 6) Vector(2, 2) Vector(6, 8) Vector(3, 6)
5.0 True
TypeError: unsupported operand type(s) for +: 'Vector' and 'int'
```
:::

## 확인 퀴즈

1. `print(obj)`와 `[obj]`를 REPL에 표시할 때 각각 어떤 특수 메서드가 쓰입니까?
2. `__eq__`만 정의하고 `__hash__`를 정의하지 않으면 어떻게 됩니까? 왜 그렇게 동작합니까?
3. `__add__`가 모르는 타입을 만났을 때 `False`나 예외 대신 무엇을 돌려줘야 합니까?
4. `sum([Money(1), Money(2)])`가 동작하려면 어떤 특수 메서드가 무엇을 처리해야 합니까?
5. `__bool__`이 없고 `__len__`만 있는 객체를 `if obj:`에 쓰면 어떻게 판단됩니까?

::: details 정답 보기
1. `print`는 `__str__`(없으면 `__repr__`), 리스트 안의 원소는 `__repr__`.
2. `__hash__`가 `None`이 되어 집합·딕셔너리 키에 넣을 수 없습니다. "같으면 해시도 같다"는 규칙을 주소 기반 기본 해시가 깨기 때문입니다.
3. `NotImplemented`.
4. `__radd__`가 `0 + Money`의 `0`을 받아 자신을 돌려줘야 합니다(그리고 `__add__`가 `Money + Money`를 처리).
5. `len(obj)`가 0이면 거짓, 아니면 참.
:::

## 정리

- 특수 메서드는 Python 문법(`print`, `==`, `len`, `[]`, `in`, `for`, `+`, `if`)에 내 클래스를 연결하는 플러그입니다.
- 하나만 만든다면 `__repr__`, 사용자용 모양이 따로 필요하면 `__str__`을 더합니다.
- `__eq__`를 정의하면 `__hash__`가 꺼지므로, 해시가 필요하면 같은 값으로 `__hash__`를 정의하고 그 값을 바꾸지 않습니다.
- 크기 비교는 `__eq__` + `__lt__` + `@total_ordering`, 여러 기준 정렬은 `key`로 합니다.
- 모르는 타입에는 `NotImplemented`를 돌려줍니다.
- 연산자는 의미가 뻔할 때만, 새 객체를 돌려주도록 정의합니다.

## 다음 단계

`Money`의 `_amount` 앞 밑줄과 `@property`는 "밖에서 함부로 바꾸지 못하게" 하는 장치였습니다. [캡슐화와 property](./05-property)에서 이름 관례와 property, setter 검증을 배웁니다.
