---
title: 캡슐화와 property
---

# 캡슐화와 property

<LessonMeta level="중급" :minutes="40" prev="특수 메서드로 문자열 표현·비교·해시·컨테이너·연산자를 내 클래스에 연결했습니다." />

## 이번에 배울 것

- **캡슐화(encapsulation)**: 객체의 속을 감추고 정해진 문으로만 드나들게 하는 생각
- Python의 이름 관례: 공개 이름 `x`, 내부용 `_x`, 이름 장식(name mangling)이 일어나는 `__x`
- `@property`로 **메서드를 속성처럼** 읽게 만들기(계산 속성, 읽기 전용 속성)
- `@이름.setter`로 **값을 넣을 때 검증하기**, `@이름.deleter`
- 처음엔 공개 속성으로 시작하고 나중에 property로 바꿔도 사용하는 코드가 그대로인 이유
- `functools.cached_property`로 무거운 계산을 한 번만 하기

## 먼저 알아 둘 것

- 클래스 · 인스턴스 속성 · 메서드([클래스와 인스턴스](./01-class-basics))
- 데코레이터 `@...` 표시([메서드](./02-methods)에서 `@classmethod`로 본 것)
- 예외 일으키기 `raise ValueError(...)`([raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom))

## 비유로 이해하기

은행 계좌를 생각해 봅니다. 잔액은 은행 금고(객체 속)에 있습니다. 손님은 금고에 직접 들어가 돈을 넣거나 빼지 않고, **창구**(메서드·property)를 거칩니다. 창구 직원은 "출금액이 잔액보다 많지 않은가", "음수 금액은 아닌가"를 확인한 뒤 처리합니다.

- 금고 = 내부 속성(`_balance`)
- 창구 = 공개 메서드·property(`deposit()`, `balance`)
- 창구의 확인 절차 = setter의 검증

Python은 다른 언어처럼 금고 문을 자물쇠로 잠그지(`private` 키워드) 않습니다. 대신 **"직원 전용"이라는 팻말**(밑줄 `_`)을 붙여 두고, 손님이 그것을 존중한다고 믿습니다. Python 사람들은 이것을 "우리는 모두 책임감 있는 어른이다(We are all consenting adults)"라고 표현합니다.

## 개념 설명

### 왜 감춰야 할까

검증 없이 공개된 속성은 아무 값이나 받습니다.

```python
# no_guard.py
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price


p = Product("사과", 3000)
p.price = -500            # 음수 가격
p.price = "삼천원"        # 문자열 가격
print(p.price * 2)        # 엉뚱한 결과가 조용히 나옴
```

```text
삼천원삼천원
```

`"삼천원" * 2`는 문자열 반복이라 오류 없이 `"삼천원삼천원"`이 나옵니다. 잘못된 값이 들어간 순간이 아니라 **한참 뒤 엉뚱한 곳에서** 문제가 드러나므로 원인을 찾기 어렵습니다. 캡슐화의 목표는 잘못된 값이 **들어오는 문에서** 막는 것입니다.

### 이름 관례: `x`, `_x`, `__x`

| 모양 | 뜻 | 밖에서 접근 | 예 |
|---|---|---|---|
| `price` | 공개(public). 누구나 써도 됨 | 가능 | `p.price` |
| `_price` | 내부용(internal). "직접 건드리지 마세요" 관례 | 가능하지만 하지 않기로 약속 | `p._price` |
| `__price` | 이름 장식(name mangling) 대상 | `p.__price`로는 안 됨 | `p._Product__price`로 바뀜 |
| `__price__` | Python이 정한 특수 이름 | 직접 만들지 않음 | `__init__`, `__len__` |

밑줄 하나 `_x`는 **순수한 관례**입니다. Python은 아무것도 막지 않지만, 이 이름을 밖에서 쓰는 코드는 "내부 구현에 기대므로 언제 깨져도 할 말 없음"으로 봅니다. 모듈에서도 같은 관례가 쓰여, `from 모듈 import *`는 밑줄로 시작하는 이름을 가져오지 않습니다.

```python
# underscore.py
class Product:
    def __init__(self, name, price):
        self.name = name
        self._price = price      # 내부용


p = Product("사과", 3000)
print(p._price)               # 동작은 함 (하지만 밖에서는 쓰지 않기로 약속)
p._price = 0                  # 막히지 않음
print(p.__dict__)
```

```text
3000
{'name': '사과', '_price': 0}
```

### 이름 장식: `__x`

밑줄 **두 개**로 시작하고 두 개로 끝나지 않는 이름(`__secret`)은 클래스 안에서 쓰일 때 Python이 이름을 `_클래스이름__secret`으로 바꿔 저장합니다. 이것을 이름 장식(name mangling)이라고 합니다.

```python
# mangling.py
class Account:
    def __init__(self, owner, pin):
        self.owner = owner
        self.__pin = pin          # 이름 장식 대상

    def check(self, pin):
        return self.__pin == pin  # 클래스 안에서는 그대로 쓸 수 있음


acc = Account("김하나", "0000")
print(acc.check("0000"))
print(acc.__dict__)               # 저장된 실제 이름
print(acc._Account__pin)          # 바뀐 이름으로는 접근 가능
print(acc.__pin)
```

```text
True
{'owner': '김하나', '_Account__pin': '0000'}
0000
Traceback (most recent call last):
  File "C:\py-practice\mangling.py", line 15, in <module>
    print(acc.__pin)
          ^^^^^^^^^
AttributeError: 'Account' object has no attribute '__pin'
```

출력의 `__dict__`를 보면 `__pin`이 `_Account__pin`으로 저장되어 있습니다. 그래서 `acc.__pin`은 `AttributeError`가 나지만 `acc._Account__pin`으로는 여전히 읽힙니다. 즉 **이름 장식은 보안 장치가 아닙니다.**

이름 장식의 진짜 목적은 **상속할 때 이름 충돌을 막는 것**입니다.

```python
# mangling_why.py
class Base:
    def __init__(self):
        self.__id = "base-1"      # _Base__id 로 저장

    def base_id(self):
        return self.__id


class Child(Base):
    def __init__(self):
        super().__init__()
        self.__id = "child-9"     # _Child__id 로 저장 → 부모 것과 충돌하지 않음

    def child_id(self):
        return self.__id


c = Child()
print(c.base_id(), c.child_id())
print(c.__dict__)
```

```text
base-1 child-9
{'_Base__id': 'base-1', '_Child__id': 'child-9'}
```

부모와 자식이 우연히 같은 이름 `__id`를 써도, 각각 `_Base__id`와 `_Child__id`로 저장되어 서로 덮어쓰지 않습니다. 남이 상속해 쓸 라이브러리 클래스를 만들 때 유용하지만, 일상 코드에서는 **밑줄 하나 `_x`면 충분합니다.**

::: danger 비밀번호를 객체에 숨긴다고 안전해지지 않습니다
`__pin`처럼 이름을 장식해도, `__dict__`, `vars()`, 디버거, 로그 출력으로 값이 그대로 보입니다. 실제 비밀번호·API 키는 코드나 객체 속성에 평문으로 두지 말고, 환경 변수(`os.environ["CAFE_API_KEY"]`)로 받아 필요한 순간에만 쓰며, `__repr__`이나 로그에 찍히지 않게 합니다. 비밀번호는 저장할 때 해시(`hashlib`, 전용 라이브러리)로 바꿉니다.
:::

### `@property`: 메서드를 속성처럼 읽기

`@property`를 메서드 위에 붙이면, 그 메서드를 **괄호 없이 속성처럼** 읽을 수 있습니다.

```python
# property_basic.py
class Order:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    @property
    def total(self):
        return self.price * self.qty


o = Order(4500, 2)
print(o.total)            # 괄호 없이
o.qty = 3
print(o.total)            # 읽을 때마다 다시 계산
```

```text
9000
13500
```

`total`은 저장된 값이 아니라 **읽을 때마다 계산되는 값**입니다. `qty`가 바뀌면 자동으로 따라 바뀝니다. 만약 `__init__`에서 `self.total = price * qty`로 저장했다면 `qty`를 바꿔도 `total`은 옛 값으로 남았을 것입니다.

property는 기본적으로 **읽기 전용**입니다. 대입하면 오류가 납니다.

```python
# property_readonly.py
class Order:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    @property
    def total(self):
        return self.price * self.qty


o = Order(4500, 2)
o.total = 100
```

```text
Traceback (most recent call last):
  File "C:\py-practice\property_readonly.py", line 13, in <module>
    o.total = 100
    ^^^^^^^
AttributeError: property 'total' of 'Order' object has no setter
```

오류 메시지 "property 'total' of 'Order' object has no setter"는 Python 3.11부터 이렇게 자세하게 나옵니다(3.10 이전에는 "can't set attribute"). 이 성질을 이용해 **바꾸면 안 되는 값을 읽기 전용으로 공개**할 수 있습니다.

```python
# readonly_id.py
class Member:
    def __init__(self, member_id, name):
        self._member_id = member_id   # 실제 값은 내부용 이름에
        self.name = name              # 이름은 바꿔도 됨

    @property
    def member_id(self):              # 읽기만 열어 줌
        return self._member_id


m = Member("hana01", "김하나")
print(m.member_id)
m.name = "김하나(개명)"
print(m.name)
m.member_id = "other"
```

```text
hana01
김하나(개명)
Traceback (most recent call last):
  File "C:\py-practice\readonly_id.py", line 16, in <module>
    m.member_id = "other"
    ^^^^^^^^^^^
AttributeError: property 'member_id' of 'Member' object has no setter
```

### setter: 넣을 때 검증하기

값을 넣을 때도 property를 거치게 하려면 `@이름.setter`를 붙인 같은 이름의 메서드를 하나 더 만듭니다.

```python
# setter.py
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price            # 여기서도 setter를 거침

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if not isinstance(value, int):
            raise TypeError(f"가격은 정수여야 합니다: {value!r}")
        if value < 0:
            raise ValueError(f"가격은 0 이상이어야 합니다: {value}")
        self._price = value           # 실제 저장은 _price 에


p = Product("사과", 3000)
p.price = 3500
print(p.price, p.__dict__)

for bad in (-500, "삼천원"):
    try:
        p.price = bad
    except (TypeError, ValueError) as e:
        print(type(e).__name__, e)

Product("배", -1)
```

```text
3500 {'name': '사과', '_price': 3500}
ValueError 가격은 0 이상이어야 합니다: -500
TypeError 가격은 정수여야 합니다: '삼천원'
Traceback (most recent call last):
  File "C:\py-practice\setter.py", line 30, in <module>
    Product("배", -1)
    ~~~~~~~^^^^^^^^^^
  File "C:\py-practice\setter.py", line 5, in __init__
    self.price = price            # 여기서도 setter를 거침
    ^^^^^^^^^^
  File "C:\py-practice\setter.py", line 16, in price
    raise ValueError(f"가격은 0 이상이어야 합니다: {value}")
ValueError: 가격은 0 이상이어야 합니다: -1
```

```mermaid
flowchart LR
  w["p.price = 3500"] --> s["@price.setter<br/>검증"]
  s -->|"통과"| st["self._price에 저장"]
  s -->|"실패"| err["TypeError / ValueError"]
  r["p.price 읽기"] --> g["@property price"]
  g --> ld["self._price 돌려줌"]
```

대입 `p.price = 값`은 setter를, 읽기 `p.price`는 getter(property 메서드)를 부르고, 실제 값은 `_price`라는 내부 이름에 저장됩니다. 핵심 포인트:

1. getter와 setter는 **같은 이름**(`price`)이어야 합니다. setter 데코레이터는 `@price.setter`처럼 getter 이름을 씁니다.
2. 실제 값은 **다른 이름**(`_price`)에 저장합니다. 같은 이름(`self.price = value`)에 저장하면 setter가 자기 자신을 끝없이 부릅니다(아래 "자주 하는 실수 1").
3. `__init__`에서도 `self.price = price`로 쓰면 setter를 거치므로, **처음 만들 때부터 검증**됩니다. 마지막 줄 `Product("배", -1)`가 그래서 실패했습니다.

### deleter

드물지만 `del obj.이름`을 처리할 때는 `@이름.deleter`를 씁니다.

```python
# deleter.py
class Profile:
    def __init__(self, nickname):
        self.nickname = nickname       # setter를 거쳐 앞뒤 공백 제거

    @property
    def nickname(self):
        return self._nickname or "(별명 없음)"

    @nickname.setter
    def nickname(self, value):
        self._nickname = value.strip()

    @nickname.deleter
    def nickname(self):
        print("별명을 지웁니다")
        self._nickname = ""


p = Profile("  바다  ")
print(repr(p.nickname))
del p.nickname
print(p.nickname)
```

```text
'바다'
별명을 지웁니다
(별명 없음)
```

### 공개 속성으로 시작해도 되는 이유

Java에서는 처음부터 모든 필드를 `private`로 두고 `getPrice()`/`setPrice()`를 만드는 습관이 있습니다. Python에서는 그러지 않습니다. **처음에는 공개 속성 `self.price`로 시작하고, 검증이 필요해지면 그때 property로 바꿉니다.** 사용하는 코드(`p.price`, `p.price = 3500`)는 한 글자도 바뀌지 않기 때문입니다.

```python
# evolve.py
# 1단계: 처음에는 공개 속성
class ProductV1:
    def __init__(self, price):
        self.price = price


# 2단계: 검증이 필요해져 property로 교체 (사용법은 그대로)
class ProductV2:
    def __init__(self, price):
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("가격은 0 이상")
        self._price = value


for cls in (ProductV1, ProductV2):
    p = cls(3000)          # 사용하는 코드는 완전히 같음
    p.price = p.price + 500
    print(cls.__name__, p.price)
```

```text
ProductV1 3500
ProductV2 3500
```

그래서 Python에서는 `get_price()`, `set_price()` 같은 메서드를 만들지 않습니다. 의미 없는 getter/setter는 코드만 길게 만듭니다.

### 계산 속성 vs 메서드: 언제 property로 만들까

| property가 어울림 | 메서드가 어울림 |
|---|---|
| 값처럼 느껴지는 것(`total`, `full_name`, `is_empty`) | 동작처럼 느껴지는 것(`save()`, `send()`) |
| 계산이 가볍다 | 오래 걸리거나 네트워크·파일을 쓴다 |
| 부를 때마다 결과가 같다(부작용 없음) | 부를 때마다 상태를 바꾼다 |
| 인수가 필요 없다 | 인수가 필요하다 |

`o.total`처럼 괄호 없이 쓰는 코드를 보면 사람은 "가벼운 값 읽기"라고 기대합니다. 그 안에서 DB를 조회하거나 파일을 쓰면 기대를 배신하게 됩니다.

### `functools.cached_property`: 한 번만 계산

계산이 무겁지만 결과가 바뀌지 않는다면, 처음 읽을 때 한 번 계산해 저장하는 `cached_property`(3.8+)를 씁니다.

```python
# cached.py
from functools import cached_property


class Report:
    def __init__(self, sales):
        self.sales = sales

    @cached_property
    def summary(self):
        print("  (요약 계산 중...)")
        return {"합계": sum(self.sales), "평균": sum(self.sales) / len(self.sales)}


r = Report([12000, 8000, 15500])
print(r.summary)
print(r.summary)              # 두 번째는 계산하지 않음
print("summary" in r.__dict__)
del r.summary                 # 지우면 다음에 다시 계산
r.sales.append(4500)
print(r.summary)
```

```text
  (요약 계산 중...)
{'합계': 35500, '평균': 11833.333333333334}
{'합계': 35500, '평균': 11833.333333333334}
True
  (요약 계산 중...)
{'합계': 40000, '평균': 10000.0}
```

`cached_property`는 첫 계산 결과를 인스턴스 `__dict__`에 같은 이름으로 넣어 두고, 이후로는 그 값을 바로 읽습니다. 원본(`sales`)이 바뀌어도 자동으로 다시 계산하지 않으므로, **원본이 바뀌지 않는 객체**에만 씁니다.

### 종합 예제: 은행 계좌

```python
# bank.py
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = 0
        self._history = []
        if balance:
            self.deposit(balance)

    @property
    def balance(self):                 # 읽기 전용: 잔액은 deposit/withdraw로만 바뀜
        return self._balance

    @property
    def history(self):
        return tuple(self._history)    # 바깥에서 고칠 수 없게 튜플 사본

    def deposit(self, amount):
        self._check(amount)
        self._balance += amount
        self._history.append(("입금", amount))

    def withdraw(self, amount):
        self._check(amount)
        if amount > self._balance:
            raise ValueError(f"잔액 부족: 잔액 {self._balance:,}원, 요청 {amount:,}원")
        self._balance -= amount
        self._history.append(("출금", amount))

    @staticmethod
    def _check(amount):                # 내부 도우미는 밑줄로
        if not isinstance(amount, int) or amount <= 0:
            raise ValueError(f"금액은 양의 정수여야 합니다: {amount!r}")


acc = Account("김하나", 10000)
acc.deposit(5000)
acc.withdraw(3000)
print(acc.balance, acc.history)
try:
    acc.withdraw(50000)
except ValueError as e:
    print(e)
acc.balance = 1_000_000
```

```text
12000 (('입금', 10000), ('입금', 5000), ('출금', 3000))
잔액 부족: 잔액 12,000원, 요청 50,000원
Traceback (most recent call last):
  File "C:\py-practice\bank.py", line 44, in <module>
    acc.balance = 1_000_000
    ^^^^^^^^^^^
AttributeError: property 'balance' of 'Account' object has no setter
```

- `balance`는 읽기 전용 property라, 잔액을 바꾸는 유일한 길은 검증이 들어간 `deposit`/`withdraw`입니다.
- `history`는 내부 리스트 대신 **튜플 사본**을 돌려줍니다. 리스트를 그대로 돌려주면 바깥에서 `acc.history.append(...)`로 기록을 조작할 수 있기 때문입니다.
- 내부 도우미 `_check`도 밑줄로 시작해 "밖에서 부르지 말 것"을 알립니다.

## 자주 하는 실수

### 1. setter 안에서 같은 이름에 대입했다

```python
# mistake_recursion.py
class Product:
    def __init__(self, price):
        self.price = price

    @property
    def price(self):
        return self.price          # 자기 자신을 다시 읽음

    @price.setter
    def price(self, value):
        self.price = value         # 자기 자신에 다시 대입


Product(3000)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_recursion.py", line 15, in <module>
    Product(3000)
    ~~~~~~~^^^^^^
  File "C:\py-practice\mistake_recursion.py", line 4, in __init__
    self.price = price
    ^^^^^^^^^^
  File "C:\py-practice\mistake_recursion.py", line 12, in price
    self.price = value         # 자기 자신에 다시 대입
    ^^^^^^^^^^
  File "C:\py-practice\mistake_recursion.py", line 12, in price
    self.price = value         # 자기 자신에 다시 대입
    ^^^^^^^^^^
  File "C:\py-practice\mistake_recursion.py", line 12, in price
    self.price = value         # 자기 자신에 다시 대입
    ^^^^^^^^^^
  [Previous line repeated 995 more times]
RecursionError: maximum recursion depth exceeded
```

출력은 중간 부분을 Python이 직접 `[Previous line repeated 995 more times]`로 줄여서 보여 줍니다(반복 횟수는 환경에 따라 다를 수 있습니다).

**원인**: setter 안의 `self.price = value`는 다시 setter를 부르고, 그 setter가 또 setter를 부르는 무한 반복이 됩니다. Python은 호출이 너무 깊어지면(기본 약 1000단계) `RecursionError`로 멈춥니다. getter의 `return self.price`도 같은 문제입니다.

**해결**: 실제 값은 밑줄 붙은 다른 이름(`self._price`)에 저장하고 읽습니다.

### 2. setter 데코레이터 이름이나 메서드 이름을 다르게 썼다

```python
# mistake_setter_name.py
class Product:
    def __init__(self, price):
        self._price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def set_price(self, value):    # 메서드 이름이 price가 아님
        self._price = value


p = Product(3000)
p.price = 3500
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_setter_name.py", line 16, in <module>
    p.price = 3500
    ^^^^^^^
AttributeError: property 'price' of 'Product' object has no setter
```

**원인**: `@price.setter`로 만든 새 property가 `set_price`라는 **다른 이름**에 저장되었습니다. `price`에는 여전히 setter 없는 property가 남아 있습니다.

**해결**: getter와 setter 메서드 이름을 똑같이 `price`로 씁니다. 처음 보면 "같은 이름의 메서드를 두 번 정의한다"가 이상해 보이지만, 데코레이터가 하나의 property로 합쳐 주는 정상적인 문법입니다.

### 3. 이름 장식된 속성을 밖이나 자식 클래스에서 읽었다

```python
# mistake_mangled_child.py
class Account:
    def __init__(self, balance):
        self.__balance = balance


class SavingAccount(Account):
    def interest(self):
        return self.__balance * 0.03     # _SavingAccount__balance 를 찾음


SavingAccount(10000).interest()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_mangled_child.py", line 12, in <module>
    SavingAccount(10000).interest()
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^
  File "C:\py-practice\mistake_mangled_child.py", line 9, in interest
    return self.__balance * 0.03     # _SavingAccount__balance 를 찾음
           ^^^^^^^^^^^^^^
AttributeError: 'SavingAccount' object has no attribute '_SavingAccount__balance'. Did you mean: '_Account__balance'?
```

**원인**: 자식 클래스 안의 `self.__balance`는 `self._SavingAccount__balance`로 바뀌는데, 실제로 저장된 이름은 `_Account__balance`입니다. 메시지의 `Did you mean: '_Account__balance'?`가 이것을 알려 줍니다.

**해결**: 자식도 써야 하는 값이면 밑줄 하나(`self._balance`)를 쓰거나, 부모에 읽기용 property를 만듭니다. `__x`는 "자식도 건드리지 말았으면 하는 값"에만 씁니다.

### 4. property에 괄호를 붙여 불렀다

```python
# mistake_property_call.py
class Order:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

    @property
    def total(self):
        return self.price * self.qty


print(Order(4500, 2).total())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_property_call.py", line 12, in <module>
    print(Order(4500, 2).total())
          ~~~~~~~~~~~~~~~~~~~~^^
TypeError: 'int' object is not callable
```

**원인**: `o.total`이 이미 메서드를 불러 `9000`(정수)을 돌려줍니다. 거기에 `()`를 붙이면 `9000()`을 부르는 셈이 됩니다.

**해결**: property는 괄호 없이 `o.total`. 메서드에서 property로 바꿨다면 부르던 곳의 괄호를 모두 지워야 합니다.

## 직접 해 보기

### 문제 1 ⭐ 전체 이름

`Person(family, given)`에 `full_name` property를 만드세요. `Person("김", "하나").full_name`이 `"김하나"`입니다.

::: details 정답 보기
```python
# ex1_person.py
class Person:
    def __init__(self, family, given):
        self.family = family
        self.given = given

    @property
    def full_name(self):
        return self.family + self.given


p = Person("김", "하나")
print(p.full_name)
p.given = "두리"
print(p.full_name)
```

```text
김하나
김두리
```
:::

### 문제 2 ⭐ 나이 검증

`Member(name, age)`의 `age`를 property로 만들어, 0~150 사이 정수만 받게 하세요. 범위 밖이면 `ValueError`.

::: details 정답 보기
```python
# ex2_age.py
class Member:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    @property
    def age(self):
        return self._age

    @age.setter
    def age(self, value):
        if not isinstance(value, int) or not 0 <= value <= 150:
            raise ValueError(f"나이는 0~150 정수: {value!r}")
        self._age = value


m = Member("김하나", 30)
m.age += 1
print(m.age)
try:
    m.age = 200
except ValueError as e:
    print(e)
```

```text
31
나이는 0~150 정수: 200
```
:::

### 문제 3 ⭐⭐ 섭씨와 화씨

`Thermometer`는 내부에 섭씨(`_celsius`)만 저장합니다. `celsius`와 `fahrenheit` 둘 다 property로 읽고 쓸 수 있게 하세요. 화씨로 넣으면 섭씨로 바꿔 저장합니다. 절대 영도(-273.15℃)보다 낮으면 `ValueError`.

::: details 정답 보기
```python
# ex3_thermo.py
class Thermometer:
    def __init__(self, celsius=0.0):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("절대 영도보다 낮을 수 없습니다")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9     # 검증은 celsius setter에 맡김


t = Thermometer(25)
print(t.celsius, t.fahrenheit)
t.fahrenheit = 212
print(t.celsius, t.fahrenheit)
try:
    t.fahrenheit = -500
except ValueError as e:
    print(e)
```

```text
25 77.0
100.0 212.0
절대 영도보다 낮을 수 없습니다
```

화씨 setter가 섭씨 setter를 거치므로 검증 코드가 한 곳에만 있습니다.
:::

### 문제 4 ⭐⭐ 바깥에서 못 고치는 목록

`Course(title)`에 `enroll(name)`과 `students` property를 만드세요. `students`는 바깥에서 `append`로 고칠 수 없어야 합니다. 같은 학생을 두 번 등록하면 무시합니다.

::: details 정답 보기
```python
# ex4_course.py
class Course:
    def __init__(self, title):
        self.title = title
        self._students = []

    def enroll(self, name):
        if name not in self._students:
            self._students.append(name)

    @property
    def students(self):
        return tuple(self._students)


c = Course("파이썬 중급")
c.enroll("김하나")
c.enroll("이두리")
c.enroll("김하나")
print(c.students)
try:
    c.students.append("몰래")
except AttributeError as e:
    print("막힘:", e)
```

```text
('김하나', '이두리')
막힘: 'tuple' object has no attribute 'append'
```
:::

### 문제 5 ⭐⭐⭐ 상태가 있는 주문

`Order`의 `status`는 `"접수" → "제조" → "완료"` 순서로만 바뀔 수 있습니다. setter에서 허용되지 않는 변경(건너뛰기, 되돌리기, 없는 상태)은 `ValueError`를 내고, 변경 기록을 `history` property(튜플)로 공개하세요.

::: details 정답 보기
```python
# ex5_status.py
class Order:
    _FLOW = ["접수", "제조", "완료"]

    def __init__(self, menu):
        self.menu = menu
        self._status = "접수"
        self._history = ["접수"]

    @property
    def status(self):
        return self._status

    @status.setter
    def status(self, new):
        if new not in self._FLOW:
            raise ValueError(f"없는 상태: {new}")
        now = self._FLOW.index(self._status)
        if self._FLOW.index(new) != now + 1:
            raise ValueError(f"{self._status} → {new} 변경은 허용되지 않습니다")
        self._status = new
        self._history.append(new)

    @property
    def history(self):
        return tuple(self._history)


o = Order("카페라테")
o.status = "제조"
for bad in ("접수", "배달", "완료"):
    try:
        o.status = bad
        print("변경:", bad)
    except ValueError as e:
        print("거부:", e)
print(o.status, o.history)
```

```text
거부: 제조 → 접수 변경은 허용되지 않습니다
거부: 없는 상태: 배달
변경: 완료
완료 ('접수', '제조', '완료')
```

이렇게 정해진 순서로만 상태가 바뀌는 구조를 상태 기계(state machine)라고 합니다. 상태 이름을 문자열 대신 [enum](../part7-intermediate/05-enum)으로 만들면 오타도 막을 수 있습니다.
:::

## 확인 퀴즈

1. `_price`와 `__price`의 차이는 무엇입니까? 둘 중 어느 것이 실제로 접근을 막습니까?
2. property를 읽기 전용으로 만들려면 어떻게 합니까?
3. setter 안에서 `self.price = value`라고 쓰면 무슨 일이 생깁니까?
4. 공개 속성 `self.price`를 나중에 property로 바꾸면, 사용하던 코드 `p.price = 100`을 고쳐야 합니까?
5. `cached_property`를 쓰면 안 되는 상황은?

::: details 정답 보기
1. `_price`는 "내부용" 관례일 뿐이고, `__price`는 `_클래스이름__price`로 이름이 바뀝니다. 둘 다 접근을 완전히 막지는 못합니다(이름 장식된 이름으로 여전히 접근 가능).
2. `@property`만 정의하고 setter를 만들지 않습니다.
3. setter가 자기 자신을 계속 불러 `RecursionError`가 납니다.
4. 아니요. 읽기·쓰기 문법이 같으므로 그대로 동작합니다.
5. 계산의 바탕이 되는 값이 나중에 바뀌는 경우. 처음 계산한 옛 값이 계속 쓰입니다.
:::

## 정리

- 캡슐화는 객체 속을 감추고 정해진 문(메서드·property)으로만 드나들게 하는 설계입니다.
- `_x`는 내부용 관례, `__x`는 상속 시 이름 충돌을 막는 이름 장식입니다. 어느 것도 보안 장치가 아닙니다.
- `@property`는 메서드를 괄호 없이 읽게 하고, setter가 없으면 읽기 전용입니다.
- `@이름.setter`에서 검증하고, 실제 값은 `_이름`에 저장합니다.
- 처음엔 공개 속성으로 시작하고 검증이 필요할 때 property로 바꿔도 사용하는 코드는 그대로입니다.
- 무거운 계산을 한 번만 하려면 `cached_property`를 쓰되, 원본이 바뀌지 않을 때만 씁니다.

## 다음 단계

`__init__`, `__repr__`, `__eq__`를 매번 손으로 쓰는 일이 지겨워졌다면, [dataclass로 짧게 쓰기](./06-dataclass)에서 데코레이터 하나로 이 모두를 자동으로 만드는 법을 배웁니다.
