---
title: 추상 클래스와 Protocol
---

# 추상 클래스와 Protocol

<LessonMeta level="중급" :minutes="40" prev="dataclass의 field·frozen·order·slots·kw_only·post_init 검증을 배웠습니다." />

## 이번에 배울 것

- **인터페이스**(interface, "이런 메서드를 갖춰야 한다"는 약속)가 왜 필요한지
- `abc.ABC`와 `@abstractmethod`로 **추상 클래스**를 만들고, 구현을 빠뜨린 자식을 만들 때 바로 오류가 나게 하는 법
- 추상 클래스에 공통 흐름을 두고 세부만 자식이 채우는 **템플릿 메서드** 패턴
- Python다운 방식인 **덕 타이핑**(duck typing)과 EAFP
- `typing.Protocol`로 상속 없이 "모양만 맞으면 통과"하는 약속을 쓰고, mypy로 실행 전에 검사하기
- `@runtime_checkable`과 `collections.abc`(`Iterable`, `Sized` 등)

## 먼저 알아 둘 것

- 상속 · 오버라이드 · 다형성 · 합성([상속 · super · 합성](./03-inheritance))
- 특수 메서드 `__len__`, `__iter__`([특수 메서드](./04-dunder))
- 타입 주석을 dataclass에서 본 정도면 됩니다. mypy는 이 레슨에서 처음 실행해 보고, 자세한 사용법은 [타입 힌트와 mypy](../part7-intermediate/04-type-hints)에서 배웁니다.

이 레슨의 mypy 예제는 가상 환경에 mypy를 설치해야 따라 할 수 있습니다([pip와 가상 환경](../part5-modules/06-pip-venv)).

::: code-group
```powershell [Windows]
cd C:\py-practice
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install mypy
```
```bash [macOS/Linux]
cd ~/py-practice
python3 -m venv .venv
source .venv/bin/activate
python -m pip install mypy
```
:::

## 비유로 이해하기

한빛 카페가 결제 단말기를 고른다고 해 봅니다. 카페 계산대 프로그램은 단말기에 **"결제해 줘(pay)", "환불해 줘(refund)"** 두 가지만 부탁합니다. 어느 회사 단말기든 이 두 버튼만 있으면 계산대에 연결할 수 있습니다.

- **추상 클래스**는 "결제 단말기 협회의 공식 인증"입니다. 인증을 받으려면(상속하려면) 반드시 `pay`와 `refund`를 갖춰야 하고, 하나라도 빠지면 인증서가 발급되지 않습니다(인스턴스를 만들 수 없음).
- **Protocol**은 "버튼 모양 검사"입니다. 협회 인증이 없어도, 직접 만든 단말기라도, `pay`와 `refund` 버튼이 있으면 통과입니다.
- **덕 타이핑**은 "일단 눌러 본다"입니다. "오리처럼 걷고 오리처럼 꽥꽥거리면 오리다." 결제 버튼이 있는지 묻지 않고 누르고, 없으면 그때 오류를 처리합니다.

## 개념 설명

### 약속이 없으면 생기는 일

카페 계산대가 여러 결제 수단을 지원한다고 합니다.

```python
# no_contract.py
class CardPayment:
    def pay(self, amount):
        return f"카드로 {amount:,}원 결제"


class CashPayment:
    def pay_cash(self, amount):            # 이름을 다르게 지음
        return f"현금으로 {amount:,}원 받음"


def checkout(payment, amount):
    print(payment.pay(amount))


checkout(CardPayment(), 4500)
checkout(CashPayment(), 5000)
```

```text
카드로 4,500원 결제
Traceback (most recent call last):
  File "C:\py-practice\no_contract.py", line 17, in <module>
    checkout(CashPayment(), 5000)
    ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\no_contract.py", line 13, in checkout
    print(payment.pay(amount))
          ^^^^^^^^^^^
AttributeError: 'CashPayment' object has no attribute 'pay'
```

`CashPayment`를 만든 사람이 메서드 이름을 `pay_cash`로 지었습니다. 오류는 **실제로 현금 결제를 하는 순간**에야 납니다. 손님 앞에서요. 여러 사람이 결제 수단을 하나씩 맡아 만들 때 "모두 `pay(amount)`를 갖춰야 한다"는 약속을 코드로 적어 둘 방법이 필요합니다.

### `abc.ABC`와 `@abstractmethod`

표준 라이브러리 `abc`(Abstract Base Classes, 추상 기반 클래스) 모듈을 씁니다.

```python
# abc_basic.py
from abc import ABC, abstractmethod


class Payment(ABC):                         # ABC를 상속하면 추상 클래스
    @abstractmethod
    def pay(self, amount):
        """amount원을 결제하고 결과 문구를 돌려준다"""

    @abstractmethod
    def refund(self, amount):
        """amount원을 환불한다"""


class CardPayment(Payment):
    def pay(self, amount):
        return f"카드로 {amount:,}원 결제"

    def refund(self, amount):
        return f"카드 {amount:,}원 취소"


card = CardPayment()
print(card.pay(4500), "/", card.refund(4500))
print(isinstance(card, Payment))

Payment()
```

```text
카드로 4,500원 결제 / 카드 4,500원 취소
True
Traceback (most recent call last):
  File "C:\py-practice\abc_basic.py", line 27, in <module>
    Payment()
    ~~~~~~~^^
TypeError: Can't instantiate abstract class Payment without an implementation for abstract methods 'pay', 'refund'
```

- `ABC`를 상속한 클래스에서 `@abstractmethod`를 붙인 메서드는 **추상 메서드**가 됩니다. 몸통은 설명(docstring)만 두거나 `...`(Ellipsis)로 비워 둡니다.
- 추상 메서드가 하나라도 남아 있는 클래스는 **인스턴스를 만들 수 없습니다.** `Payment()`가 `TypeError`를 냈습니다.
- 자식이 추상 메서드를 **모두** 구현해야 비로소 인스턴스를 만들 수 있습니다.

이제 구현을 빠뜨린 자식을 만들어 봅니다.

```python
# abc_missing.py
from abc import ABC, abstractmethod


class Payment(ABC):
    @abstractmethod
    def pay(self, amount): ...

    @abstractmethod
    def refund(self, amount): ...


class CashPayment(Payment):
    def pay_cash(self, amount):            # pay를 구현하지 않음
        return f"현금으로 {amount:,}원 받음"


cash = CashPayment()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\abc_missing.py", line 18, in <module>
    cash = CashPayment()
TypeError: Can't instantiate abstract class CashPayment without an implementation for abstract methods 'pay', 'refund'
```

오류가 **결제하는 순간이 아니라 객체를 만드는 순간** 납니다. 메시지는 빠진 메서드 이름까지 정확히 알려 줍니다(이 문구는 Python 3.12부터 이렇게 바뀌었고, 이전 버전은 "Can't instantiate abstract class CashPayment with abstract methods pay, refund" 모양입니다). 문제를 훨씬 빨리, 훨씬 가까운 곳에서 발견하게 됩니다.

```mermaid
classDiagram
  class Payment {
    <<abstract>>
    pay(amount)*
    refund(amount)*
  }
  class CardPayment {
    pay(amount)
    refund(amount)
  }
  class PointPayment {
    pay(amount)
    refund(amount)
  }
  Payment <|-- CardPayment
  Payment <|-- PointPayment
```

`Payment`는 약속만 정의한 추상 클래스이고(별표가 추상 메서드), `CardPayment`와 `PointPayment`가 그 약속을 구현합니다. 계산대 코드는 `Payment`만 알면 됩니다.

### 추상 클래스에 공통 코드 두기: 템플릿 메서드

추상 클래스는 약속만 적는 곳이 아닙니다. **보통 메서드도 함께 둘 수 있고**, 그 메서드가 추상 메서드를 부르게 할 수 있습니다. 전체 흐름은 부모가 정하고, 달라지는 단계만 자식이 채우는 이 구조를 템플릿 메서드(template method) 패턴이라고 합니다.

```python
# template_method.py
from abc import ABC, abstractmethod


class Payment(ABC):
    def process(self, amount):              # 공통 흐름 (보통 메서드)
        if amount <= 0:
            raise ValueError("결제 금액은 0보다 커야 합니다")
        result = self.pay(amount)           # 달라지는 단계는 자식에게
        return f"[승인] {result} / 영수증 발행"

    @abstractmethod
    def pay(self, amount): ...


class CardPayment(Payment):
    def pay(self, amount):
        return f"카드 {amount:,}원"


class PointPayment(Payment):
    def __init__(self, points):
        self.points = points

    def pay(self, amount):
        if amount > self.points:
            raise ValueError(f"포인트 부족: {self.points:,}점")
        self.points -= amount
        return f"포인트 {amount:,}점 사용 (남은 {self.points:,}점)"


for p in (CardPayment(), PointPayment(10000)):
    print(p.process(4500))
```

```text
[승인] 카드 4,500원 / 영수증 발행
[승인] 포인트 4,500점 사용 (남은 5,500점) / 영수증 발행
```

검증과 영수증 발행은 `Payment.process` 한 곳에만 있고, 결제 수단마다 다른 부분(`pay`)만 각 클래스가 구현합니다. 새 결제 수단을 추가할 때도 `pay` 하나만 만들면 됩니다.

### 추상 property

속성도 "반드시 갖춰야 한다"고 약속할 수 있습니다. `@property` 아래에 `@abstractmethod`를 겹쳐 씁니다(순서: `@property`가 바깥).

```python
# abstract_property.py
from abc import ABC, abstractmethod


class Payment(ABC):
    @property
    @abstractmethod
    def name(self): ...

    def describe(self):
        return f"결제 수단: {self.name}"


class CardPayment(Payment):
    @property
    def name(self):
        return "신용카드"


class GiftPayment(Payment):
    name = "상품권"                         # 클래스 속성으로 채워도 됨


print(CardPayment().describe())
print(GiftPayment().describe())
```

```text
결제 수단: 신용카드
결제 수단: 상품권
```

### 덕 타이핑: 상속 없이도 통한다

사실 Python은 원래 이런 약속 없이도 동작합니다. `checkout(payment, amount)`은 `payment`가 무슨 클래스인지 묻지 않고 `payment.pay(amount)`를 부를 뿐입니다. **`pay` 메서드만 있으면 어떤 객체든 됩니다.** 이것이 덕 타이핑입니다.

```python
# duck.py
class CardPayment:
    def pay(self, amount):
        return f"카드 {amount:,}원"


class KioskQR:                              # 아무것도 상속하지 않음
    def pay(self, amount):
        return f"QR {amount:,}원"


def checkout(payment, amount):
    print(payment.pay(amount))


for p in (CardPayment(), KioskQR()):
    checkout(p, 4500)
```

```text
카드 4,500원
QR 4,500원
```

여러분은 이미 덕 타이핑을 많이 썼습니다.

- `for x in 무엇`은 그것이 리스트인지 묻지 않고 `__iter__`가 있는지만 봅니다(리스트·튜플·문자열·파일·딕셔너리 모두 됨).
- `len(무엇)`은 `__len__`만 있으면 됩니다.
- `json.dump(data, f)`의 `f`는 실제 파일이 아니어도 `write` 메서드만 있으면 됩니다(`io.StringIO`처럼).

```python
# duck_file.py
import io
import json

buffer = io.StringIO()                      # 파일처럼 write가 있는 메모리 객체
json.dump({"menu": "라테"}, buffer, ensure_ascii=False)
print(buffer.getvalue())
```

```text
{"menu": "라테"}
```

### EAFP: 먼저 해 보고, 안 되면 처리

덕 타이핑과 짝을 이루는 Python 습관이 **EAFP**(Easier to Ask Forgiveness than Permission, 허락보다 용서를 구하는 편이 쉽다)입니다. "가능한지 먼저 확인"(LBYL, Look Before You Leap)하는 대신 **일단 해 보고 예외를 처리**합니다.

```python
# eafp.py
def checkout_lbyl(payment, amount):
    # LBYL: 먼저 확인
    if hasattr(payment, "pay") and callable(payment.pay):
        return payment.pay(amount)
    return "지원하지 않는 결제 수단"


def checkout_eafp(payment, amount):
    # EAFP: 먼저 시도
    try:
        pay = payment.pay
    except AttributeError:
        return "지원하지 않는 결제 수단"
    return pay(amount)


class Coupon:
    pass


class Card:
    def pay(self, amount):
        return f"카드 {amount:,}원"


for p in (Card(), Coupon()):
    print(checkout_lbyl(p, 4500), "|", checkout_eafp(p, 4500))
```

```text
카드 4,500원 | 카드 4,500원
지원하지 않는 결제 수단 | 지원하지 않는 결제 수단
```

`try` 범위는 `payment.pay`를 꺼내는 한 줄로 좁혔습니다. `pay(amount)` 호출까지 `try`로 감싸면, 결제 **도중에** 난 `AttributeError`(버그)까지 "지원하지 않는 결제 수단"으로 삼켜 버리기 때문입니다.

덕 타이핑의 약점은 앞에서 본 그대로입니다. 약속이 코드에 적혀 있지 않아 **실행해 봐야** 틀린 것을 압니다. 그래서 Python 3.8부터 덕 타이핑을 그대로 두면서 약속을 적는 방법이 생겼습니다. `typing.Protocol`입니다.

### `typing.Protocol`: 모양으로 약속하기

`Protocol`을 상속한 클래스에 메서드 모양(이름·매개변수·반환 타입)을 적어 두면, **그 모양을 갖춘 모든 클래스**가 이 약속을 지킨 것으로 인정됩니다. 구현하는 쪽은 Protocol을 상속할 필요도, 존재를 알 필요도 없습니다. 이것을 구조적 타이핑(structural typing)이라고 합니다. 반대로 ABC처럼 상속 관계로 판단하는 것은 명목적 타이핑(nominal typing)입니다.

```python
# protocol_basic.py
from typing import Protocol


class Payable(Protocol):
    def pay(self, amount: int) -> str: ...


class CardPayment:                          # Payable을 상속하지 않음
    def pay(self, amount: int) -> str:
        return f"카드 {amount:,}원"


class KioskQR:
    def pay(self, amount: int) -> str:
        return f"QR {amount:,}원"


class CashDrawer:
    def pay_cash(self, amount: int) -> str:  # 모양이 다름
        return f"현금 {amount:,}원"


def checkout(payment: Payable, amount: int) -> None:
    print(payment.pay(amount))


checkout(CardPayment(), 4500)
checkout(KioskQR(), 5000)
checkout(CashDrawer(), 3000)
```

```text
카드 4,500원
QR 5,000원
Traceback (most recent call last):
  File "C:\py-practice\protocol_basic.py", line 30, in <module>
    checkout(CashDrawer(), 3000)
    ~~~~~~~~^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\protocol_basic.py", line 25, in checkout
    print(payment.pay(amount))
          ^^^^^^^^^^^
AttributeError: 'CashDrawer' object has no attribute 'pay'
```

실행해 보면 Protocol을 써도 **실행 결과는 덕 타이핑과 같습니다.** 마지막 줄은 여전히 실행 중에 `AttributeError`가 납니다. Python 인터프리터는 타입 주석을 검사하지 않기 때문입니다.

Protocol의 힘은 **mypy 같은 타입 검사기**로 실행 전에 검사할 때 드러납니다.

```powershell
mypy protocol_basic.py
```

```text
protocol_basic.py:30: error: Argument 1 to "checkout" has incompatible type "CashDrawer"; expected "Payable"  [arg-type]
Found 1 error in 1 file (checked 1 source file)
```

mypy가 코드를 실행하지 않고도 30번째 줄 `checkout(CashDrawer(), 3000)`에서 "인수 1의 타입 `CashDrawer`가 기대한 `Payable`과 맞지 않는다"고 알려 줍니다. 출력 모양은 `파일:줄: error: 설명  [오류 코드]`이고, 마지막 줄은 검사한 파일 수와 오류 수의 요약입니다. (이 위키는 mypy 2.4.1로 확인했습니다. 버전에 따라 문구가 조금 다를 수 있습니다.) VS Code의 Python 확장(Pylance)도 같은 검사를 해서 편집기에 빨간 밑줄을 그어 줍니다. 손님 앞에서가 아니라 **코드를 쓰는 순간** 알게 되는 것입니다.

```mermaid
flowchart LR
  subgraph nominal["ABC (명목적)"]
    p1["Payment(ABC)"] -->|"상속해야 인정"| c1["CardPayment(Payment)"]
  end
  subgraph structural["Protocol (구조적)"]
    p2["Payable(Protocol)<br/>pay(amount) -#gt; str"]
    c2["CardPayment<br/>pay 있음"] -.->|"모양이 맞아 인정"| p2
    c3["CashDrawer<br/>pay 없음"] -.->|"mypy 오류"| p2
  end
```

ABC는 "상속했는가"로, Protocol은 "필요한 메서드 모양을 갖췄는가"로 판단합니다. Protocol 쪽 클래스들은 Protocol을 상속하지 않았습니다.

### mypy는 매개변수 모양까지 봅니다

이름만 같고 매개변수나 반환 타입이 다르면 mypy가 잡아냅니다.

```python
# protocol_signature.py
from typing import Protocol


class Payable(Protocol):
    def pay(self, amount: int) -> str: ...


class LegacyTerminal:
    def pay(self, amount: str) -> bool:     # 이름은 같지만 모양이 다름
        return amount.isdigit()


def checkout(payment: Payable, amount: int) -> None:
    print(payment.pay(amount))


checkout(LegacyTerminal(), 4500)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\protocol_signature.py", line 18, in <module>
    checkout(LegacyTerminal(), 4500)
    ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\protocol_signature.py", line 15, in checkout
    print(payment.pay(amount))
          ~~~~~~~~~~~^^^^^^^^
  File "C:\py-practice\protocol_signature.py", line 11, in pay
    return amount.isdigit()
           ^^^^^^^^^^^^^^
AttributeError: 'int' object has no attribute 'isdigit'
```

```powershell
mypy protocol_signature.py
```

```text
protocol_signature.py:18: error: Argument 1 to "checkout" has incompatible type "LegacyTerminal"; expected "Payable"  [arg-type]
protocol_signature.py:18: note: Following member(s) of "LegacyTerminal" have conflicts:
protocol_signature.py:18: note:     Expected:
protocol_signature.py:18: note:         def pay(self, amount: int) -> str
protocol_signature.py:18: note:     Got:
protocol_signature.py:18: note:         def pay(self, amount: str) -> bool
Found 1 error in 1 file (checked 1 source file)
```

실행 결과(`AttributeError: 'int' object has no attribute 'isdigit'`)는 문제가 터진 위치를 알려 주지만, mypy는 그보다 앞서 "왜 맞지 않는지"(기대한 모양과 실제 모양)를 나란히 보여 줍니다.

### `@runtime_checkable`: `isinstance`로도 확인하기

Protocol을 `isinstance`에 쓰려면 `@runtime_checkable`을 붙여야 합니다.

```python
# runtime_checkable.py
from typing import Protocol, runtime_checkable


@runtime_checkable
class Payable(Protocol):
    def pay(self, amount: int) -> str: ...


class Card:
    def pay(self, amount: int) -> str:
        return "카드"


class Odd:
    def pay(self):                          # 매개변수가 달라도
        return 123


class Coupon:
    pass


print(isinstance(Card(), Payable))
print(isinstance(Odd(), Payable))           # 실행 중 검사는 '이름'만 봄
print(isinstance(Coupon(), Payable))
```

```text
True
True
False
```

`runtime_checkable`의 `isinstance`는 **메서드 이름이 있는지만** 확인하고 매개변수·반환 타입은 보지 않습니다. 그래서 `Odd`도 통과합니다. 정확한 검사는 mypy에 맡기고, `isinstance` 확인은 "대충 이런 객체인가"를 가를 때만 씁니다.

### `collections.abc`: 표준 추상 클래스

표준 라이브러리 `collections.abc`에는 컨테이너 관련 추상 클래스가 준비되어 있습니다. 이들은 특수 메서드만 있으면 상속하지 않아도 `isinstance`가 `True`가 됩니다(Protocol과 비슷하게 동작).

```python
# collections_abc.py
from collections.abc import Iterable, Sized, Container, Sequence, Mapping


class Cart:
    def __init__(self):
        self._items = ["사과", "우유"]

    def __len__(self):
        return len(self._items)

    def __iter__(self):
        return iter(self._items)


c = Cart()
print(isinstance(c, Sized), isinstance(c, Iterable), isinstance(c, Container))
print(isinstance([1, 2], Sequence), isinstance("abc", Sequence), isinstance({1, 2}, Sequence))
print(isinstance({"a": 1}, Mapping))


def total_len(things: Iterable[str]) -> int:
    return sum(len(t) for t in things)


print(total_len(["라테", "녹차"]), total_len(("아메리카노",)), total_len(c))
```

```text
True True False
True True False
True
4 5 4
```

| 추상 클래스 | 필요한 메서드 | 예 |
|---|---|---|
| `Iterable` | `__iter__` | 리스트, 튜플, 문자열, 딕셔너리, 파일, 제너레이터 |
| `Sized` | `__len__` | 리스트, 딕셔너리, 집합 |
| `Container` | `__contains__` | 리스트, 집합, 문자열 |
| `Sequence` | `__getitem__`, `__len__` (+ 상속 등록) | 리스트, 튜플, 문자열, `range` |
| `Mapping` | `__getitem__`, `__len__`, `__iter__` (+ 상속 등록) | 딕셔너리 |

함수 매개변수의 타입을 `list[str]` 대신 `Iterable[str]`로 적으면 "리스트든 튜플이든 제너레이터든 하나씩 꺼낼 수만 있으면 된다"는 뜻이 되어 훨씬 유연해집니다. `Sequence`, `Mapping`은 특수 메서드만으로는 `isinstance`가 `True`가 되지 않고 상속하거나 등록해야 한다는 점이 `Iterable`, `Sized`와 다릅니다.

### ABC와 Protocol 고르기

| 기준 | `abc.ABC` | `typing.Protocol` |
|---|---|---|
| 판단 방식 | 상속했는가(명목적) | 모양이 맞는가(구조적) |
| 구현 쪽이 알아야 하나 | 예, 상속해야 함 | 아니요 |
| 빠뜨린 메서드 발견 | 실행 중, **인스턴스를 만들 때** | 실행 전, **mypy·편집기** |
| 공통 코드 공유 | 가능(템플릿 메서드) | 원칙적으로 약속만 |
| 남의 클래스(외부 라이브러리)에 적용 | 어려움(상속을 바꿀 수 없음) | 쉬움(모양만 맞으면) |
| 잘 맞는 곳 | 내 코드 안의 클래스 계층, 플러그인 기반 클래스 | 함수 매개변수 타입, 외부 객체를 받는 곳 |

실무에서는 "공통 코드를 물려줄 계층"이 있으면 ABC, "이런 메서드만 있으면 받겠다"는 매개변수 약속이면 Protocol을 씁니다. 둘을 함께 쓰기도 합니다.

## 자주 하는 실수

### 1. `ABC`를 상속하지 않고 `@abstractmethod`만 붙였다

```python
# mistake_no_abc.py
from abc import abstractmethod


class Payment:                              # ABC를 상속하지 않음
    @abstractmethod
    def pay(self, amount): ...


class Cash(Payment):
    pass


p = Cash()                                  # 오류 없이 만들어짐
print(p.pay(4500))
```

```text
None
```

**원인**: `@abstractmethod`는 클래스가 `ABC`(정확히는 `ABCMeta`)를 바탕으로 만들어졌을 때만 효과가 있습니다. 일반 클래스에서는 아무 검사도 하지 않아, 몸통이 `...`인 메서드가 조용히 `None`을 돌려줍니다.

**해결**: `class Payment(ABC):`처럼 반드시 `ABC`를 상속합니다.

### 2. 추상 메서드 이름을 오타로 구현했다

```python
# mistake_typo_impl.py
from abc import ABC, abstractmethod


class Payment(ABC):
    @abstractmethod
    def refund(self, amount): ...


class Card(Payment):
    def refound(self, amount):              # 철자 오류
        return "환불"


Card()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_typo_impl.py", line 15, in <module>
    Card()
    ~~~~^^
TypeError: Can't instantiate abstract class Card without an implementation for abstract method 'refund'
```

**원인**: `refound`는 `refund`가 아니라 새 메서드일 뿐이라, 추상 메서드 `refund`가 여전히 구현되지 않았습니다.

**해결**: 오류 메시지에 적힌 이름(`'refund'`)대로 구현합니다. ABC를 쓰면 이런 오타가 **객체를 만드는 순간** 드러난다는 것이 장점입니다. Python 3.12부터는 `typing.override` 데코레이터를 붙여 "부모 메서드를 덮어쓰는 것"임을 표시하면, mypy가 부모에 그런 이름이 없을 때 알려 줍니다.

### 3. `runtime_checkable` 없이 Protocol을 `isinstance`에 썼다

```python
# mistake_protocol_isinstance.py
from typing import Protocol


class Payable(Protocol):
    def pay(self, amount: int) -> str: ...


class Card:
    def pay(self, amount: int) -> str:
        return "카드"


print(isinstance(Card(), Payable))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_protocol_isinstance.py", line 14, in <module>
    print(isinstance(Card(), Payable))
          ~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\typing.py", line 2117, in __instancecheck__
    raise TypeError("Instance and class checks can only be used with"
                    " @runtime_checkable protocols")
TypeError: Instance and class checks can only be used with @runtime_checkable protocols
```

**원인**: Protocol은 기본적으로 타입 검사기용이라 실행 중 `isinstance`를 막아 둡니다.

**해결**: 꼭 실행 중에 확인해야 하면 Protocol 위에 `@runtime_checkable`을 붙입니다. 단, 메서드 이름만 확인한다는 한계를 기억합니다.

### 4. Protocol을 쓰면 실행 중에도 검사될 거라고 믿었다

앞의 `protocol_basic.py`에서 본 것처럼, `def checkout(payment: Payable, ...)`이라고 적어도 Python은 실행 중에 아무것도 확인하지 않습니다.

**원인**: 타입 주석은 Python 인터프리터가 무시하는 "표시"입니다.

**해결**: mypy(또는 편집기의 타입 검사)를 개발 과정에 넣습니다. [pytest](../part9-tools/01-pytest)와 함께 커밋 전에 `mypy .`를 돌리는 것이 좋은 습관입니다.

## 직접 해 보기

### 문제 1 ⭐ 도형 추상 클래스

`Shape(ABC)`에 추상 메서드 `area()`를 두고, `Rectangle(w, h)`와 `Circle(r)`을 구현하세요(`math.pi` 사용, 소수 둘째 자리 반올림). `Shape()`를 만들면 오류가 나는지 확인하세요.

::: details 정답 보기
```python
# ex1_shape.py
import math
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self): ...


class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h

    def area(self):
        return self.w * self.h


class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return round(math.pi * self.r ** 2, 2)


for s in (Rectangle(3, 4), Circle(2)):
    print(type(s).__name__, s.area())
try:
    Shape()
except TypeError as e:
    print("TypeError:", e)
```

```text
Rectangle 12
Circle 12.57
TypeError: Can't instantiate abstract class Shape without an implementation for abstract method 'area'
```
:::

### 문제 2 ⭐ 알림 템플릿 메서드

`Notifier(ABC)`에 보통 메서드 `notify(user, message)`를 두어 `"[알림] "`을 앞에 붙인 문구를 만들고 추상 메서드 `send(user, text)`를 부르게 하세요. `EmailNotifier`, `SmsNotifier`는 `send`만 구현해 각각 `"이메일 → 김하나: ..."`, `"문자 → 김하나: ..."`를 출력합니다(실제로 보내지 않고 출력만).

::: details 정답 보기
```python
# ex2_notifier.py
from abc import ABC, abstractmethod


class Notifier(ABC):
    def notify(self, user, message):
        self.send(user, f"[알림] {message}")

    @abstractmethod
    def send(self, user, text): ...


class EmailNotifier(Notifier):
    def send(self, user, text):
        print(f"이메일 → {user}: {text}")


class SmsNotifier(Notifier):
    def send(self, user, text):
        print(f"문자 → {user}: {text}")


for n in (EmailNotifier(), SmsNotifier()):
    n.notify("김하나", "주문하신 라테가 준비되었습니다")
```

```text
이메일 → 김하나: [알림] 주문하신 라테가 준비되었습니다
문자 → 김하나: [알림] 주문하신 라테가 준비되었습니다
```
:::

### 문제 3 ⭐⭐ Protocol과 mypy

`HasPrice` Protocol(`price` property: `int`)을 만들고, `total(items: list[HasPrice]) -> int` 함수를 쓰세요. `price` 속성이 있는 dataclass `Drink`와 `Dessert`로 동작을 확인하고, `price`가 없는 클래스를 넘겼을 때 mypy가 무엇이라고 하는지 확인하세요.

::: details 정답 보기
```python
# ex3_hasprice.py
from dataclasses import dataclass
from typing import Protocol


class HasPrice(Protocol):
    @property
    def price(self) -> int: ...


@dataclass
class Drink:
    name: str
    price: int


@dataclass
class Dessert:
    name: str
    price: int


@dataclass
class Napkin:
    count: int


def total(items: list[HasPrice]) -> int:
    return sum(i.price for i in items)


print(total([Drink("라테", 5000), Dessert("스콘", 3800)]))
print(total([Napkin(3)]))
```

```text
8800
Traceback (most recent call last):
  File "C:\py-practice\ex3_hasprice.py", line 33, in <module>
    print(total([Napkin(3)]))
          ~~~~~^^^^^^^^^^^^^
  File "C:\py-practice\ex3_hasprice.py", line 29, in total
    return sum(i.price for i in items)
  File "C:\py-practice\ex3_hasprice.py", line 29, in <genexpr>
    return sum(i.price for i in items)
               ^^^^^^^
AttributeError: 'Napkin' object has no attribute 'price'
```

```powershell
mypy ex3_hasprice.py
```

```text
ex3_hasprice.py:33: error: List item 0 has incompatible type "Napkin"; expected "HasPrice"  [list-item]
Found 1 error in 1 file (checked 1 source file)
```

실행 중에는 `Napkin`에서 `AttributeError`가 나고, mypy는 실행 전에 그 줄을 짚어 줍니다. Protocol에 `price: int`처럼 속성으로 적을 수도 있지만, 그러면 "읽고 쓸 수 있는 속성"이 요구되어 frozen dataclass나 읽기 전용 property가 통과하지 못합니다. 읽기만 필요하면 이렇게 `@property`로 적는 편이 유연합니다.
:::

### 문제 4 ⭐⭐ EAFP로 바꾸기

다음 LBYL 코드를 EAFP로 바꾸세요. `prices`는 딕셔너리, `menu`는 키입니다.

```python
def price_of(prices, menu):
    if menu in prices:
        return prices[menu]
    return None
```

::: details 정답 보기
```python
# ex4_eafp.py
def price_of(prices, menu):
    try:
        return prices[menu]
    except KeyError:
        return None


prices = {"라테": 5000, "녹차": 4800}
print(price_of(prices, "라테"), price_of(prices, "모카"))
```

```text
5000 None
```

이 경우는 사실 `prices.get(menu)` 한 줄이 가장 좋습니다. EAFP는 "확인과 실행 사이에 상황이 바뀔 수 있을 때"(파일 열기, 네트워크 등)와 "확인 방법이 복잡할 때" 특히 빛납니다. 예를 들어 `os.path.exists(path)`로 확인한 뒤 파일을 여는 사이에 다른 프로그램이 파일을 지울 수 있으므로, 바로 `open`하고 `FileNotFoundError`를 처리하는 편이 정확합니다.
:::

### 문제 5 ⭐⭐⭐ 저장소 추상화

주문을 저장하는 `OrderRepository(ABC)`를 설계하세요. 추상 메서드 `save(order_id, data)`와 `load(order_id)`, 보통 메서드 `exists(order_id)`(load가 `KeyError`를 내면 `False`)를 두세요. 메모리에 저장하는 `MemoryRepository`와, JSON 파일 하나에 저장하는 `JsonFileRepository(path)`를 구현하고, 같은 테스트 함수로 둘 다 확인하세요.

::: details 정답 보기
```python
# ex5_repository.py
import json
from abc import ABC, abstractmethod
from pathlib import Path


class OrderRepository(ABC):
    @abstractmethod
    def save(self, order_id, data): ...

    @abstractmethod
    def load(self, order_id): ...

    def exists(self, order_id):
        try:
            self.load(order_id)
        except KeyError:
            return False
        return True


class MemoryRepository(OrderRepository):
    def __init__(self):
        self._data = {}

    def save(self, order_id, data):
        self._data[order_id] = dict(data)

    def load(self, order_id):
        return dict(self._data[order_id])


class JsonFileRepository(OrderRepository):
    def __init__(self, path):
        self.path = Path(path)

    def _read_all(self):
        if not self.path.exists():
            return {}
        return json.loads(self.path.read_text(encoding="utf-8"))

    def save(self, order_id, data):
        all_data = self._read_all()
        all_data[str(order_id)] = data
        self.path.write_text(json.dumps(all_data, ensure_ascii=False, indent=2), encoding="utf-8")

    def load(self, order_id):
        return self._read_all()[str(order_id)]


def check(repo):
    repo.save(1, {"menu": "라테", "qty": 2})
    print(type(repo).__name__, repo.load(1), repo.exists(1), repo.exists(99))


check(MemoryRepository())
path = Path("orders_test.json")
path.unlink(missing_ok=True)               # 이전 실습 파일 정리
check(JsonFileRepository(path))
print(path.read_text(encoding="utf-8"))
```

```text
MemoryRepository {'menu': '라테', 'qty': 2} True False
JsonFileRepository {'menu': '라테', 'qty': 2} True False
{
  "1": {
    "menu": "라테",
    "qty": 2
  }
}
```

::: danger 파일을 지우는 코드
`path.unlink(missing_ok=True)`는 `orders_test.json` 파일을 지웁니다. 실습 폴더(`C:\py-practice`)에서만 실행하고, 같은 이름의 중요한 파일이 없는지 확인하세요.
:::

`check` 함수는 저장소가 메모리인지 파일인지 모르고 `OrderRepository`의 약속만 씁니다. 나중에 DB 저장소를 추가해도 `check`와 이를 쓰는 코드는 그대로입니다. JSON 키는 항상 문자열이라 `str(order_id)`로 맞췄습니다.
:::

## 확인 퀴즈

1. 추상 메서드가 하나라도 구현되지 않은 클래스로 인스턴스를 만들면 어떻게 됩니까?
2. `@abstractmethod`가 효과를 내려면 클래스가 무엇을 상속해야 합니까?
3. Protocol을 매개변수 타입으로 적으면 Python이 실행 중에 검사해 줍니까?
4. `@runtime_checkable` Protocol의 `isinstance`는 무엇까지 확인합니까?
5. 외부 라이브러리의 클래스(상속 관계를 바꿀 수 없음)도 받아야 하는 함수의 매개변수 약속에는 ABC와 Protocol 중 무엇이 알맞습니까?

::: details 정답 보기
1. `TypeError: Can't instantiate abstract class ...`가 납니다(빠진 메서드 이름이 메시지에 나옴).
2. `abc.ABC`.
3. 아니요. mypy 같은 타입 검사기가 실행 전에 검사합니다.
4. 필요한 메서드(속성) 이름이 있는지만. 매개변수·반환 타입은 보지 않습니다.
5. Protocol. 모양만 맞으면 상속 없이 인정됩니다.
:::

## 정리

- 추상 클래스(`ABC` + `@abstractmethod`)는 "이 메서드를 반드시 구현하라"는 약속이며, 빠뜨리면 인스턴스를 만들 때 `TypeError`가 납니다.
- 추상 클래스에 공통 흐름을 두고 달라지는 단계만 자식이 구현하는 것이 템플릿 메서드 패턴입니다.
- 덕 타이핑은 "필요한 메서드가 있으면 통과", EAFP는 "먼저 해 보고 예외 처리"입니다.
- `typing.Protocol`은 상속 없이 모양으로 약속하며, mypy·편집기가 실행 전에 검사합니다.
- `collections.abc`의 `Iterable`, `Sized` 등을 타입으로 쓰면 함수가 유연해집니다.

## 다음 단계

Part 6을 마쳤습니다. 클래스를 설계하고 꾸미는 법을 익혔으니, 이제 `for`문 뒤에서 일하는 이터레이터, 함수를 감싸는 데코레이터, `with` 뒤의 컨텍스트 매니저처럼 Python을 한 단계 깊이 쓰는 문법으로 넘어갑니다. [Part 7. 중급 문법](../part7-intermediate/)으로 갑니다.
