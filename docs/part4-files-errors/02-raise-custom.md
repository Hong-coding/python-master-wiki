---
title: raise와 사용자 정의 예외
---

# raise와 사용자 정의 예외

<LessonMeta level="초급" :minutes="40" prev="try · except · else · finally로 예외를 잡고, 예외 계층과 맨 except를 쓰면 안 되는 이유를 배웠습니다." />

## 이번에 배울 것

- `raise`로 내 코드에서 예외를 직접 일으키는 법과 그 이유
- 어떤 상황에 `ValueError` · `TypeError` 같은 내장 예외를 고르는지
- `except` 안에서 `raise`만 써서 예외를 **다시 던지기**
- `raise ... from e`로 원인 예외를 연결하기, `from None`으로 숨기기
- `Exception`을 상속해 **나만의 예외 클래스** 만들기(예외 계층 설계, 속성 추가)
- 예외에 메모를 덧붙이는 `add_note()` (3.11+)
- 여러 예외를 한꺼번에 던지는 `ExceptionGroup`과 이를 잡는 `except*` (3.11+)
- `assert`가 무엇이고 왜 입력 검증에 쓰면 안 되는지

## 먼저 알아 둘 것

- `try` / `except` / `else` / `finally`와 예외 계층 → [예외 처리](./01-exceptions)
- 함수 정의와 `return` → [함수 만들기](../part2-flow/05-functions)
- 이 레슨에 `class` 문이 처음 나옵니다. 예외 클래스에 필요한 만큼만 그 자리에서 설명하고, 클래스 자체는 [Part 6 클래스와 인스턴스](../part6-oop/01-class-basics)에서 제대로 배웁니다.

## 비유로 이해하기

카페 주방을 떠올려 봅니다. 주방장(함수)은 주문서를 받아 음료를 만듭니다. 그런데 주문서에 "라떼 **-3잔**"이라고 적혀 있다면 어떻게 해야 할까요?

- 아무 말 없이 0잔을 만들거나 3잔을 만들어 버리면, 손님도 계산대도 무엇이 잘못됐는지 모릅니다.
- 주방장은 **주문서를 계산대로 돌려보내며 "수량이 음수예요"라고 외쳐야** 합니다.

이 "돌려보내며 외치기"가 `raise`입니다. 주방장은 손님에게 어떻게 사과할지 모릅니다. 그건 계산대(호출한 쪽)가 결정합니다. 주방장의 일은 **문제를 정확한 이름으로 알리는 것**까지입니다.

그리고 카페가 커지면 문제의 종류도 많아집니다. "재고 부족", "없는 메뉴", "쿠폰 만료"… 이것들을 **"카페 문제"라는 큰 상자**에 분류해 두면, 계산대는 "카페 문제면 일단 손님에게 안내"처럼 한 번에 처리할 수 있습니다. 이것이 사용자 정의 예외 계층입니다.

## 개념 설명

### raise: 예외를 직접 일으키기

`raise 예외클래스(메시지)` 모양으로 씁니다. 실행이 `raise`를 만나는 순간 함수는 **그 자리에서 멈추고**, 예외가 호출한 쪽으로 전달됩니다.

```python
# set_price.py
def set_price(name, price):
    if price < 0:
        raise ValueError(f"가격은 0 이상이어야 합니다: {price}")
    print(f"{name}의 가격을 {price}원으로 정했습니다.")

set_price("아메리카노", 4500)
set_price("라떼", -500)
print("여기는 실행되지 않습니다")
```

```text
아메리카노의 가격을 4500원으로 정했습니다.
Traceback (most recent call last):
  File "C:\py-practice\set_price.py", line 8, in <module>
    set_price("라떼", -500)
    ~~~~~~~~~^^^^^^^^^^^^^^
  File "C:\py-practice\set_price.py", line 4, in set_price
    raise ValueError(f"가격은 0 이상이어야 합니다: {price}")
ValueError: 가격은 0 이상이어야 합니다: -500
```

트레이스백을 아래에서 위로 읽어 봅니다. 맨 아래가 우리가 직접 쓴 메시지이고, 바로 위 줄이 `raise`를 실행한 4번 줄, 그 위가 그 함수를 부른 8번 줄입니다. 내장 함수 `int()`가 일으킨 예외와 **똑같은 모양**입니다. `int()`도 안에서 이렇게 `raise`를 하고 있을 뿐입니다.

호출한 쪽에서는 지난 레슨에서 배운 대로 잡아서 처리합니다.

```python
# set_price_catch.py
def set_price(name, price):
    if price < 0:
        raise ValueError(f"가격은 0 이상이어야 합니다: {price}")
    print(f"{name}의 가격을 {price}원으로 정했습니다.")

for name, price in [("아메리카노", 4500), ("라떼", -500), ("모카", 5500)]:
    try:
        set_price(name, price)
    except ValueError as e:
        print(f"[건너뜀] {name}: {e}")
```

```text
아메리카노의 가격을 4500원으로 정했습니다.
[건너뜀] 라떼: 가격은 0 이상이어야 합니다: -500
모카의 가격을 5500원으로 정했습니다.
```

```mermaid
flowchart LR
  caller["호출한 쪽<br/>for 반복"] -->|"set_price(라떼, -500)"| fn["set_price 함수"]
  fn -->|"price < 0 발견"| r["raise ValueError"]
  r -->|"예외가 거꾸로 전달됨"| caller
  caller -->|"except ValueError"| h["[건너뜀] 출력 후 다음 메뉴"]
```

함수는 문제를 발견하면 `raise`로 알리기만 하고, 그 예외는 함수를 부른 쪽으로 거꾸로 올라갑니다. 호출한 쪽은 `except`로 받아 "건너뛰고 다음 메뉴 처리"를 결정합니다. 이렇게 **문제 발견(함수)** 과 **문제 대응(호출한 쪽)** 이 나뉘는 것이 예외의 핵심 장점입니다.

#### 왜 print나 return None이 아니라 raise인가요?

함수가 문제를 알리는 다른 방법도 있습니다. 화면에 `print("가격 오류")`를 찍거나, `return None`이나 `return -1` 같은 "특별한 값"을 돌려주는 방법입니다. 이 방법들은 이런 약점이 있습니다.

| 방법 | 약점 |
|---|---|
| `print`로 알리기 | 호출한 쪽 **코드**는 문제가 생긴 줄 모릅니다. 화면을 보는 사람만 압니다. |
| `return None` / `return -1` | 호출한 쪽이 확인을 깜빡하면 `None`이 계속 흘러가서 **엉뚱한 곳**에서 터집니다. |
| `raise` | 호출한 쪽이 처리하지 않으면 프로그램이 멈추고 **문제 지점**을 정확히 가리킵니다. 무시할 수 없습니다. |

"조용히 틀린 결과"보다 "시끄럽게 멈추는 것"이 훨씬 고치기 쉽습니다.

### 어떤 내장 예외를 고를까요?

새 예외 클래스를 만들기 전에 내장 예외로 충분한지 먼저 봅니다. 자주 쓰는 기준은 이렇습니다.

| 상황 | 고를 예외 | 예 |
|---|---|---|
| 자료형이 아예 틀렸다 | `TypeError` | 가격에 문자열 `"5000"`이 들어옴 |
| 자료형은 맞는데 값이 허용 범위 밖이다 | `ValueError` | 가격이 -500, 수량이 0 |
| 찾는 키가 없다 | `KeyError` | 회원 사전에 없는 회원 번호 |
| 아직 만들지 않은 기능이다 | `NotImplementedError` | 나중에 구현할 결제 수단 |
| 지금 상태에서는 할 수 없는 동작이다 | `RuntimeError` | 이미 마감한 주문을 또 마감 |

```python
# type_check.py
def set_price(name, price):
    if not isinstance(price, int):
        raise TypeError(f"가격은 int여야 합니다. 받은 값: {price!r} ({type(price).__name__})")
    if price < 0:
        raise ValueError(f"가격은 0 이상이어야 합니다: {price}")
    return {"name": name, "price": price}

print(set_price("아메리카노", 4500))
print(set_price("라떼", "5000"))
```

```text
{'name': '아메리카노', 'price': 4500}
Traceback (most recent call last):
  File "C:\py-practice\type_check.py", line 10, in <module>
    print(set_price("라떼", "5000"))
          ~~~~~~~~~^^^^^^^^^^^^^^^^
  File "C:\py-practice\type_check.py", line 4, in set_price
    raise TypeError(f"가격은 int여야 합니다. 받은 값: {price!r} ({type(price).__name__})")
TypeError: 가격은 int여야 합니다. 받은 값: '5000' (str)
```

`isinstance(값, 자료형)`은 "이 값이 그 자료형인가?"를 `True`/`False`로 알려 줍니다.

::: tip 좋은 예외 메시지 쓰는 법
메시지에는 **무엇이 잘못됐는지**와 **실제로 받은 값**을 함께 넣습니다. "잘못된 값"보다 "가격은 0 이상이어야 합니다: -500"이 몇 배 빨리 원인을 찾게 해 줍니다. 값을 `!r`로 찍으면 `'5000'`처럼 따옴표가 보여서 문자열인지 숫자인지도 구별됩니다. 단, 비밀번호 · 카드 번호 같은 민감한 값은 메시지에 넣지 않습니다.
:::

### raise만 쓰기: 예외 다시 던지기

`except` 블록 안에서 아무것도 붙이지 않고 `raise`만 쓰면, **지금 처리 중인 예외를 그대로 다시 던집니다.** "기록은 남기되, 처리는 위쪽에 맡기고 싶을 때" 씁니다.

```python
# reraise.py
def load_stock(text):
    try:
        return int(text)
    except ValueError:
        print(f"[기록] 재고 값을 읽지 못했습니다: {text!r}")
        raise

load_stock("열두 개")
```

```text
[기록] 재고 값을 읽지 못했습니다: '열두 개'
Traceback (most recent call last):
  File "C:\py-practice\reraise.py", line 9, in <module>
    load_stock("열두 개")
    ~~~~~~~~~~^^^^^^^^^^^
  File "C:\py-practice\reraise.py", line 4, in load_stock
    return int(text)
ValueError: invalid literal for int() with base 10: '열두 개'
```

기록을 찍은 뒤 원래 예외가 원래 트레이스백 그대로 올라갔습니다. 트레이스백이 `raise` 줄이 아니라 진짜 원인인 4번 줄(`int(text)`)을 가리키는 점이 중요합니다. `raise e`처럼 이름을 붙여 다시 던져도 동작은 비슷하지만, 아무것도 붙이지 않은 `raise`가 의도("그대로 다시 던진다")를 가장 분명히 보여 줍니다.

### raise ... from: 예외를 바꿔 던지며 원인 연결하기

낮은 수준의 예외(`KeyError`)를 그 함수의 사용자에게 더 의미 있는 예외(`ValueError`)로 **바꿔서** 던지고 싶을 때가 있습니다. 이때 원래 예외를 어떻게 다루는지에 따라 트레이스백이 세 가지로 달라집니다.

**① except 안에서 그냥 다른 예외를 raise**

```python
# raise_in_except.py
menu = {"아메리카노": 4500, "라떼": 5000}

def get_price(name):
    try:
        return menu[name]
    except KeyError:
        raise ValueError(f"메뉴에 없는 음료입니다: {name}")

get_price("녹차")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\raise_in_except.py", line 6, in get_price
    return menu[name]
           ~~~~^^^^^^
KeyError: '녹차'

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "C:\py-practice\raise_in_except.py", line 10, in <module>
    get_price("녹차")
    ~~~~~~~~~^^^^^^^^
  File "C:\py-practice\raise_in_except.py", line 8, in get_price
    raise ValueError(f"메뉴에 없는 음료입니다: {name}")
ValueError: 메뉴에 없는 음료입니다: 녹차
```

가운데 문장 "During handling of the above exception, another exception occurred"는 "위 예외를 처리하는 **도중에 (뜻하지 않게)** 또 예외가 났다"는 뜻입니다. 읽는 사람은 "except 블록에 버그가 있나?"라고 오해하기 쉽습니다.

**② raise ... from e: 의도적으로 바꿨다고 밝히기**

```python
# raise_from.py
menu = {"아메리카노": 4500, "라떼": 5000}

def get_price(name):
    try:
        return menu[name]
    except KeyError as e:
        raise ValueError(f"메뉴에 없는 음료입니다: {name}") from e

get_price("녹차")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\raise_from.py", line 6, in get_price
    return menu[name]
           ~~~~^^^^^^
KeyError: '녹차'

The above exception was the direct cause of the following exception:

Traceback (most recent call last):
  File "C:\py-practice\raise_from.py", line 10, in <module>
    get_price("녹차")
    ~~~~~~~~~^^^^^^^^
  File "C:\py-practice\raise_from.py", line 8, in get_price
    raise ValueError(f"메뉴에 없는 음료입니다: {name}") from e
ValueError: 메뉴에 없는 음료입니다: 녹차
```

이번에는 "The above exception was the direct cause of the following exception", 즉 "위 예외가 아래 예외의 **직접 원인**이다"라고 나옵니다. "KeyError 때문에 일부러 ValueError로 바꿔 던졌다"는 의도가 분명히 전달됩니다. 원래 예외는 새 예외의 `__cause__` 속성에 저장되어, 코드에서도 꺼내 볼 수 있습니다.

**③ raise ... from None: 원인을 숨기기**

```python
# raise_from_none.py
menu = {"아메리카노": 4500, "라떼": 5000}

def get_price(name):
    try:
        return menu[name]
    except KeyError:
        raise ValueError(f"메뉴에 없는 음료입니다: {name}") from None

get_price("녹차")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\raise_from_none.py", line 10, in <module>
    get_price("녹차")
    ~~~~~~~~~^^^^^^^^
  File "C:\py-practice\raise_from_none.py", line 8, in get_price
    raise ValueError(f"메뉴에 없는 음료입니다: {name}") from None
ValueError: 메뉴에 없는 음료입니다: 녹차
```

원래의 `KeyError`가 트레이스백에서 사라졌습니다. 원래 예외가 내부 구현일 뿐이라 사용자에게 보여 줄 필요가 없을 때 씁니다. 다만 디버깅 정보가 줄어들므로, 확신이 없으면 `from e`를 기본으로 씁니다.

| 쓰는 법 | 트레이스백 가운데 문장 | 언제 |
|---|---|---|
| `except` 안에서 그냥 `raise 새예외` | During handling of the above exception, another exception occurred | 의도하지 않은 경우(대개 버그) |
| `raise 새예외 from e` | The above exception was the direct cause of the following exception | 예외를 **의도적으로 바꿀 때 기본** |
| `raise 새예외 from None` | (원래 예외가 안 보임) | 원래 예외가 사용자에게 의미 없을 때 |

### 사용자 정의 예외 클래스

내장 예외만으로는 "이 프로그램에서 생기는 문제"를 구별하기 어려울 때가 있습니다. 예를 들어 `ValueError`는 내 코드에서도, 내가 쓰는 라이브러리 안에서도 나므로 `except ValueError`로는 "재고 부족" 상황만 골라 잡을 수 없습니다. 이럴 때 **예외 클래스를 직접 만듭니다.**

가장 짧은 모양은 두 줄입니다.

```python
# simple_custom.py
class InvalidCouponError(Exception):
    pass

code = "HB-0000"
try:
    raise InvalidCouponError(f"사용할 수 없는 쿠폰입니다: {code}")
except InvalidCouponError as e:
    print(type(e).__name__, "-", e)
    print(isinstance(e, Exception))
```

```text
InvalidCouponError - 사용할 수 없는 쿠폰입니다: HB-0000
True
```

- `class 이름(Exception):`은 "`Exception`의 한 종류인 새 예외 `이름`을 만든다"는 뜻입니다. 괄호 안이 부모(상속받을 클래스)입니다.
- `pass`는 "추가로 할 일은 없다"는 뜻입니다. 부모(`Exception`)의 기능을 그대로 물려받으므로 메시지 저장 · 출력이 모두 됩니다.
- 이름은 관례상 **`Error`로 끝나는 대문자 시작 단어(CamelCase)** 로 짓습니다.
- 부모는 거의 항상 `Exception`(또는 그 자식)입니다. `BaseException`을 직접 상속하면 `except Exception`에 잡히지 않아 문제가 생깁니다(자주 하는 실수에서 다룹니다).

#### 예외 계층 설계하기

프로그램(또는 라이브러리)의 예외가 여러 개라면 **공통 부모 예외를 하나 두고** 그 아래에 구체적인 예외를 매답니다. 한빛 카페 주문 프로그램의 예외를 별도 파일 `cafe_errors.py`에 모아 봅니다.

```python
# cafe_errors.py
class CafeError(Exception):
    """한빛 카페 프로그램의 모든 예외의 부모"""


class OutOfStockError(CafeError):
    """재고가 모자랄 때"""

    def __init__(self, item, requested, available):
        self.item = item
        self.requested = requested
        self.available = available
        super().__init__(f"{item} 재고 부족: 요청 {requested}개, 남은 {available}개")


class UnknownMenuError(CafeError):
    """메뉴에 없는 음료를 주문했을 때"""
```

```mermaid
flowchart TD
  ex["Exception"] --> ce["CafeError<br/>카페 프로그램 예외의 부모"]
  ce --> oos["OutOfStockError<br/>item · requested · available"]
  ce --> um["UnknownMenuError"]
```

`CafeError`가 카페 프로그램의 모든 예외를 묶는 부모이고, 그 아래에 재고 부족(`OutOfStockError`)과 없는 메뉴(`UnknownMenuError`)가 있습니다. `OutOfStockError`는 어떤 품목이 몇 개 모자란지 **속성**으로 들고 다닙니다.

새로 나온 문법을 짚어 봅니다.

- **세 따옴표 문자열(`"""..."""`)**: 클래스 바로 아래에 쓰면 그 클래스의 설명서(docstring)가 됩니다. 내용이 있으므로 `pass`가 없어도 됩니다.
- **`def __init__(self, ...)`**: 예외 객체가 만들어질 때 자동으로 실행되는 함수입니다. `OutOfStockError("라떼", 5, 2)`라고 부르면 `item="라떼"`, `requested=5`, `available=2`가 들어옵니다. `self`는 "지금 만들어지는 그 객체 자신"입니다.
- **`self.item = item`**: 받은 값을 객체에 붙여 둡니다. 나중에 `e.item`으로 꺼낼 수 있습니다.
- **`super().__init__(메시지)`**: 부모(`Exception`)의 초기화를 실행해서 **메시지를 등록**합니다. 이 줄이 있어야 `print(e)`가 사람이 읽을 메시지를 보여 줍니다.

`__init__`, `self`, `super()`는 [Part 6](../part6-oop/01-class-basics)에서 자세히 배웁니다. 지금은 "속성이 필요한 예외는 이 모양을 그대로 따라 쓴다"고 기억하면 충분합니다.

이제 주문 코드에서 써 봅니다. 다른 파일의 클래스를 가져오는 `from cafe_errors import ...`는 [import 레슨](../part5-modules/01-import)에서 배우며, 여기서는 두 파일을 **같은 폴더**에 두면 동작한다고만 알아 둡니다.

```python
# use_cafe_errors.py
from cafe_errors import CafeError, OutOfStockError, UnknownMenuError

stock = {"아메리카노": 10, "라떼": 2}

def order(item, qty):
    if item not in stock:
        raise UnknownMenuError(f"메뉴에 없는 음료입니다: {item}")
    if stock[item] < qty:
        raise OutOfStockError(item, qty, stock[item])
    stock[item] -= qty
    return f"{item} {qty}잔 주문 완료"

for item, qty in [("아메리카노", 3), ("라떼", 5), ("녹차", 1)]:
    try:
        print(order(item, qty))
    except OutOfStockError as e:
        print("재고 부족 →", e)
        print(f"  {e.item}은(는) {e.available}잔까지만 가능합니다.")
    except CafeError as e:
        print(f"주문 실패({type(e).__name__}) →", e)

print("남은 재고:", stock)
```

```text
아메리카노 3잔 주문 완료
재고 부족 → 라떼 재고 부족: 요청 5개, 남은 2개
  라떼은(는) 2잔까지만 가능합니다.
주문 실패(UnknownMenuError) → 메뉴에 없는 음료입니다: 녹차
남은 재고: {'아메리카노': 7, '라떼': 2}
```

- 재고 부족은 따로 잡아 **속성(`e.item`, `e.available`)** 으로 맞춤 안내를 만들었습니다. 메시지 문자열을 잘라 내 숫자를 찾을 필요가 없습니다.
- 나머지 카페 예외는 부모 `CafeError` 하나로 모두 잡았습니다. 나중에 `CouponExpiredError(CafeError)`를 추가해도 이 코드는 고치지 않아도 됩니다.
- `ValueError`나 `NameError` 같은 **카페와 상관없는 버그**는 `CafeError`에 잡히지 않으므로 숨겨지지 않습니다. 이것이 공통 부모를 두는 가장 큰 이유입니다.

잡지 않으면 트레이스백에 `모듈이름.예외이름` 모양으로 찍힙니다.

```python
# custom_uncaught.py
from cafe_errors import OutOfStockError

raise OutOfStockError("라떼", 5, 2)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\custom_uncaught.py", line 4, in <module>
    raise OutOfStockError("라떼", 5, 2)
cafe_errors.OutOfStockError: 라떼 재고 부족: 요청 5개, 남은 2개
```

::: tip 내장 예외를 부모로 삼기
"값이 잘못됐다"는 성격의 예외라면 `class InvalidPhoneError(ValueError):`처럼 **내장 예외를 부모로** 삼을 수도 있습니다. 그러면 `except InvalidPhoneError`로 정확히 잡을 수도 있고, 이 예외를 모르는 기존 코드의 `except ValueError`에도 잡힙니다. 직접 해 보기 문제 2에서 써 봅니다.
:::

### add_note: 예외에 메모 덧붙이기 (3.11+)

예외를 바꾸지 않고 **설명만 한 줄 더** 붙이고 싶을 때가 있습니다. 예를 들어 `int()`가 낸 `ValueError`에 "몇 번째 줄을 읽다가 났는지"를 덧붙이는 경우입니다. Python 3.11부터 모든 예외 객체에 `add_note(문자열)` 메서드가 생겼습니다.

```python
# add_note.py
rows = ["아메리카노,4500", "라떼,오천", "모카,5500"]

def parse(line_no, row):
    name, price = row.split(",")
    try:
        return name, int(price)
    except ValueError as e:
        e.add_note(f"menu.csv {line_no}번째 줄: {row!r}")
        raise

for i, row in enumerate(rows, start=1):
    print(parse(i, row))
```

```text
('아메리카노', 4500)
Traceback (most recent call last):
  File "C:\py-practice\add_note.py", line 13, in <module>
    print(parse(i, row))
          ~~~~~^^^^^^^^
  File "C:\py-practice\add_note.py", line 7, in parse
    return name, int(price)
                 ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: '오천'
menu.csv 2번째 줄: '라떼,오천'
```

트레이스백 맨 아래, 예외 메시지 바로 다음 줄에 덧붙인 메모가 찍혔습니다. 예외 종류는 그대로 `ValueError`이므로 위쪽의 `except ValueError`도 그대로 동작합니다. 메모는 여러 번 붙일 수 있고, 붙인 메모들은 `e.__notes__` 리스트에 저장됩니다. 3.10 이하에서는 `add_note`가 없어 `AttributeError`가 납니다.

### ExceptionGroup과 except*: 여러 예외를 한꺼번에 (3.11+)

지금까지는 "예외는 한 번에 하나"였습니다. 그런데 주문서를 검증할 때 **문제가 세 군데** 있다면, 첫 번째 문제에서 멈추지 말고 세 가지를 모두 알려 주는 편이 친절합니다. 동시에 여러 작업을 돌릴 때([asyncio TaskGroup](../part8-advanced/05-asyncio-practice))도 여러 작업이 각각 실패할 수 있습니다. Python 3.11부터는 여러 예외를 하나로 묶는 **`ExceptionGroup`** 과, 묶음에서 종류별로 골라 잡는 **`except*`**(except 별표)가 생겼습니다.

```python
# exc_group.py
def validate(order):
    errors = []
    if order["qty"] < 1:
        errors.append(ValueError(f"수량은 1 이상: {order['qty']}"))
    if order["item"] not in ("아메리카노", "라떼"):
        errors.append(KeyError(order["item"]))
    if not isinstance(order["table"], int):
        errors.append(TypeError(f"테이블 번호는 int: {order['table']!r}"))
    if errors:
        raise ExceptionGroup("주문서 검증 실패", errors)
    return "통과"

try:
    validate({"item": "녹차", "qty": 0, "table": "3번"})
except* ValueError as eg:
    for e in eg.exceptions:
        print("값 오류:", e)
except* KeyError as eg:
    for e in eg.exceptions:
        print("메뉴 오류:", e)
except* TypeError as eg:
    for e in eg.exceptions:
        print("형식 오류:", e)
```

```text
값 오류: 수량은 1 이상: 0
메뉴 오류: '녹차'
형식 오류: 테이블 번호는 int: '3번'
```

- `ExceptionGroup("설명", [예외들])`: 예외 객체 여러 개를 리스트로 받아 하나로 묶습니다. 예외를 **만들기만** 하고(`ValueError(...)`) 바로 던지지 않은 채 리스트에 모은 점에 주목합니다.
- `except* ValueError as eg`: 묶음 안에서 `ValueError`인 것만 골라 **작은 묶음** `eg`로 받습니다. 실제 예외들은 `eg.exceptions` 튜플에 들어 있습니다.
- 일반 `except`와 달리 **여러 `except*` 블록이 차례로 모두 실행될 수 있습니다.** 세 종류가 다 들어 있었으므로 세 블록이 모두 실행됐습니다.

잡지 않은 `ExceptionGroup`은 트레이스백이 상자 모양으로 찍힙니다.

```python
# exc_group_uncaught.py
raise ExceptionGroup("주문서 검증 실패", [
    ValueError("수량은 1 이상: 0"),
    KeyError("녹차"),
])
```

```text
  + Exception Group Traceback (most recent call last):
  |   File "C:\py-practice\exc_group_uncaught.py", line 2, in <module>
  |     raise ExceptionGroup("주문서 검증 실패", [
  |     ...<2 lines>...
  |     ])
  | ExceptionGroup: 주문서 검증 실패 (2 sub-exceptions)
  +-+---------------- 1 ----------------
    | ValueError: 수량은 1 이상: 0
    +---------------- 2 ----------------
    | KeyError: '녹차'
    +------------------------------------
```

"2 sub-exceptions"는 하위 예외 2개라는 뜻이고, 아래에 번호를 붙여 하나씩 보여 줍니다.

일부만 `except*`로 잡으면 **나머지는 다시 묶여서 위로 올라갑니다.**

```python
# exc_group_partial.py
try:
    raise ExceptionGroup("주문서 검증 실패", [
        ValueError("수량은 1 이상: 0"),
        KeyError("녹차"),
    ])
except* ValueError as eg:
    print("값 오류만 처리:", eg.exceptions)
```

```text
값 오류만 처리: (ValueError('수량은 1 이상: 0'),)
  + Exception Group Traceback (most recent call last):
  |   File "C:\py-practice\exc_group_partial.py", line 3, in <module>
  |     raise ExceptionGroup("주문서 검증 실패", [
  |     ...<2 lines>...
  |     ])
  | ExceptionGroup: 주문서 검증 실패 (1 sub-exception)
  +-+---------------- 1 ----------------
    | KeyError: '녹차'
    +------------------------------------
```

`ValueError`는 처리됐고, 처리되지 않은 `KeyError`만 담긴 묶음이 프로그램을 멈췄습니다. 처음에는 "입력 검증에서 문제를 모아 한 번에 알리기", "동시 작업의 여러 실패 받기" 두 경우에 쓴다고 기억하면 됩니다. 한 `try` 문 안에서 `except`와 `except*`를 섞어 쓸 수는 없습니다.

### assert: 개발 중의 자기 점검

`assert 조건, 메시지`는 "이 조건은 반드시 참이어야 한다"고 코드에 적어 두는 문장입니다. 조건이 거짓이면 `AssertionError`가 납니다.

```python
# assert_demo.py
def apply_discount(price, rate):
    assert 0 <= rate <= 1, f"할인율은 0~1 사이여야 합니다: {rate}"
    return int(price * (1 - rate))

print(apply_discount(5000, 0.1))
print(apply_discount(5000, 10))
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\assert_demo.py", line 7, in <module>
    print(apply_discount(5000, 10))
          ~~~~~~~~~~~~~~^^^^^^^^^^
  File "C:\py-practice\assert_demo.py", line 3, in apply_discount
    assert 0 <= rate <= 1, f"할인율은 0~1 사이여야 합니다: {rate}"
           ^^^^^^^^^^^^^^
AssertionError: 할인율은 0~1 사이여야 합니다: 10
```

그런데 파이썬을 **`-O`(최적화) 옵션**으로 실행하면 `assert` 문은 통째로 사라집니다.

```powershell
python -O assert_demo.py
```

```text
4500
-45000
```

검사가 빠져서 가격이 -45000원이 됐습니다. 그래서 규칙은 이렇습니다.

- 사용자 입력 · 파일 내용 · 외부 데이터처럼 **틀릴 수 있는 값**의 검증에는 `if` + `raise`를 씁니다.
- `assert`는 "내 코드가 맞다면 절대 일어나지 않을 일"을 개발 중에 점검하는 용도와 [pytest 테스트](../part9-tools/01-pytest)에서 씁니다.

## 자주 하는 실수

### 실수 1: 문자열을 raise하기

```python
# raise_string.py
raise "가격 오류"
```

```text
Traceback (most recent call last):
  File "C:\py-practice\raise_string.py", line 2, in <module>
    raise "가격 오류"
TypeError: exceptions must derive from BaseException
```

- **원인**: `raise` 뒤에는 예외 클래스나 예외 객체만 올 수 있습니다. "예외는 `BaseException`에서 파생되어야 한다"는 뜻의 오류입니다. 아주 오래된 Python 2 예제에 이런 모양이 남아 있습니다.
- **해결**: `raise ValueError("가격 오류")`처럼 예외 클래스로 감쌉니다.

### 실수 2: 메시지 없이 raise하기

```python
# raise_class.py
try:
    raise ValueError
except ValueError as e:
    print(repr(e), "| 메시지:", repr(str(e)))
```

```text
ValueError() | 메시지: ''
```

- **원인**: 클래스 이름만 쓰면 파이썬이 인수 없이 객체를 만들어 던집니다. 문법상 문제는 없지만 메시지가 빈 문자열이라 로그에 "ValueError"만 남고 무엇이 문제였는지 알 수 없습니다.
- **해결**: 항상 무엇이 왜 잘못됐는지와 실제 값을 메시지로 넣습니다. `raise ValueError(f"수량은 1 이상이어야 합니다: {qty}")`

### 실수 3: 사용자 정의 예외에서 `super().__init__` 빠뜨리기

```python
# forgot_super.py
class OutOfStockError(Exception):
    def __init__(self, item, requested, available):
        self.item = item
        self.requested = requested
        self.available = available

try:
    raise OutOfStockError("라떼", 5, 2)
except OutOfStockError as e:
    print("메시지:", e)
```

```text
메시지: ('라떼', 5, 2)
```

- **원인**: 부모의 초기화(`super().__init__(...)`)를 부르지 않아서 사람이 읽을 메시지가 등록되지 않았습니다. 파이썬은 대신 넘겨받은 인수들을 튜플 모양 그대로 보여 줍니다.
- **해결**: `__init__` 마지막에 `super().__init__(f"{item} 재고 부족: 요청 {requested}개, 남은 {available}개")`처럼 메시지를 넘깁니다. 속성이 필요 없다면 `__init__`을 아예 쓰지 말고 `pass`로 두는 편이 낫습니다.

### 실수 4: BaseException을 상속하기

```python
# base_inherit.py
class StopOrder(BaseException):
    pass

try:
    raise StopOrder("주문 중단")
except Exception:
    print("Exception으로 잡혔습니다")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\base_inherit.py", line 6, in <module>
    raise StopOrder("주문 중단")
StopOrder: 주문 중단
```

- **원인**: `BaseException`은 `Exception`의 **부모**입니다. 그 자식은 `except Exception`에 잡히지 않습니다. 프로그램 맨 바깥에서 `except Exception`으로 "모든 오류를 기록"하던 코드가 이 예외를 놓쳐 프로그램이 그냥 죽습니다.
- **해결**: 사용자 정의 예외는 항상 `Exception`(또는 `ValueError` 같은 그 자식)을 상속합니다. `BaseException`은 `KeyboardInterrupt`, `SystemExit`처럼 "프로그램을 끝내려는 신호"만을 위한 자리입니다.

### 실수 5: 예외로 바꿔 던지며 원인을 지우기

`except KeyError:` 안에서 `raise ValueError(...)`만 쓰면 "During handling…" 문구 때문에 except 블록의 버그로 오해받고, 반대로 습관처럼 `from None`을 붙이면 원래 원인이 사라져 디버깅이 어려워집니다.

- **해결**: 예외를 의도적으로 바꿀 때는 기본으로 `raise 새예외(...) from e`를 씁니다. 원래 예외가 정말 아무 정보도 주지 않을 때만 `from None`을 씁니다.

## 직접 해 보기

### 문제 1 ⭐ 수량 검증 함수

`validate_qty(qty)`를 만드세요. 정수가 아니면 `TypeError`, 1~20 범위 밖이면 `ValueError`를 메시지와 함께 일으키고, 통과하면 그 값을 돌려줍니다. `[3, 0, 25, "2"]`로 확인하세요.

::: details 정답 보기
```python
# ex1_validate_qty.py
def validate_qty(qty):
    if not isinstance(qty, int):
        raise TypeError(f"수량은 정수여야 합니다: {qty!r}")
    if not 1 <= qty <= 20:
        raise ValueError(f"수량은 1~20 사이여야 합니다: {qty}")
    return qty

for q in [3, 0, 25, "2"]:
    try:
        print("통과:", validate_qty(q))
    except (TypeError, ValueError) as e:
        print(f"{type(e).__name__}: {e}")
```

```text
통과: 3
ValueError: 수량은 1~20 사이여야 합니다: 0
ValueError: 수량은 1~20 사이여야 합니다: 25
TypeError: 수량은 정수여야 합니다: '2'
```

`1 <= qty <= 20`처럼 비교를 이어 쓰면 "1 이상이고 20 이하"라는 뜻입니다.
:::

### 문제 2 ⭐⭐ ValueError를 부모로 하는 예외

`ValueError`를 상속한 `InvalidPhoneError`를 만들고, `check_phone(phone)`이 하이픈을 뺀 값이 "010으로 시작하는 숫자 11자리"가 아니면 이 예외를 일으키게 하세요. `["010-1234-5678", "02-123-4567", "010-12ab-5678"]`로 확인합니다. (예시 번호는 모두 가짜입니다.)

::: details 정답 보기
```python
# ex2_phone.py
class InvalidPhoneError(ValueError):
    pass

def check_phone(phone):
    digits = phone.replace("-", "")
    if not (digits.isdigit() and len(digits) == 11 and digits.startswith("010")):
        raise InvalidPhoneError(f"휴대폰 번호 형식이 아닙니다: {phone}")
    return digits

for p in ["010-1234-5678", "02-123-4567", "010-12ab-5678"]:
    try:
        print("저장:", check_phone(p))
    except InvalidPhoneError as e:
        print("거절:", e)
```

```text
저장: 01012345678
거절: 휴대폰 번호 형식이 아닙니다: 02-123-4567
거절: 휴대폰 번호 형식이 아닙니다: 010-12ab-5678
```

`InvalidPhoneError`는 `ValueError`의 자식이므로 `except ValueError`로도 잡힙니다. 실제 서비스에서 개인정보인 전화번호를 로그에 그대로 남길 때는 일부를 가리는(마스킹) 것이 좋습니다.
:::

### 문제 3 ⭐⭐ raise from으로 설정 오류 바꾸기

`settings = {"timeout": "30초", "retry": "3"}`에서 정수 설정을 읽는 `get_int_setting(key)`를 만드세요. 키가 없으면 `KeyError`를, 정수가 아니면 `ValueError`를 각각 `ConfigError`로 바꿔 `from e`로 던집니다. 호출한 쪽에서 `e.__cause__`로 원인 예외 종류도 출력하세요.

::: details 정답 보기
```python
# ex3_config.py
class ConfigError(Exception):
    pass

settings = {"timeout": "30초", "retry": "3"}

def get_int_setting(key):
    try:
        raw = settings[key]
        return int(raw)
    except KeyError as e:
        raise ConfigError(f"설정 항목이 없습니다: {key}") from e
    except ValueError as e:
        raise ConfigError(f"{key} 값은 정수여야 합니다: {raw!r}") from e

print("retry =", get_int_setting("retry"))
for key in ["timeout", "port"]:
    try:
        get_int_setting(key)
    except ConfigError as e:
        print(f"ConfigError: {e} (원인: {type(e.__cause__).__name__})")
```

```text
retry = 3
ConfigError: timeout 값은 정수여야 합니다: '30초' (원인: ValueError)
ConfigError: 설정 항목이 없습니다: port (원인: KeyError)
```

호출한 쪽은 `ConfigError` 하나만 알면 되고, 자세한 원인은 `__cause__`에 남아 있습니다.
:::

### 문제 4 ⭐⭐⭐ 포인트 예외 계층

한빛 마켓의 포인트 사용 기능을 만드세요.

- 부모 `PointError(Exception)`, 자식 `NotEnoughPointsError`(속성 `member`, `need`, `have`)와 `MemberNotFoundError`
- `points = {"김하나": 3000, "이두리": 500}`
- `use_points(member, amount)`: 회원이 없거나 포인트가 모자라면 알맞은 예외를 일으키고, 아니면 차감
- `[("김하나", 1000), ("이두리", 2000), ("박세찬", 100)]`을 처리하며, 포인트 부족이면 몇 포인트가 더 필요한지 속성으로 계산해 출력

::: details 정답 보기
```python
# ex4_points.py
class PointError(Exception):
    """포인트 관련 예외의 부모"""


class NotEnoughPointsError(PointError):
    def __init__(self, member, need, have):
        self.member = member
        self.need = need
        self.have = have
        super().__init__(f"{member}님 포인트 부족: 필요 {need}, 보유 {have}")


class MemberNotFoundError(PointError):
    pass


points = {"김하나": 3000, "이두리": 500}

def use_points(member, amount):
    if member not in points:
        raise MemberNotFoundError(f"회원이 아닙니다: {member}")
    if points[member] < amount:
        raise NotEnoughPointsError(member, amount, points[member])
    points[member] -= amount

for member, amount in [("김하나", 1000), ("이두리", 2000), ("박세찬", 100)]:
    try:
        use_points(member, amount)
    except NotEnoughPointsError as e:
        print(f"{e} → {e.need - e.have}포인트 더 필요")
    except PointError as e:
        print("포인트 사용 실패:", e)
    else:
        print(f"{member}님 {amount}포인트 사용, 남은 포인트 {points[member]}")
```

```text
김하나님 1000포인트 사용, 남은 포인트 2000
이두리님 포인트 부족: 필요 2000, 보유 500 → 1500포인트 더 필요
포인트 사용 실패: 회원이 아닙니다: 박세찬
```

구체적인 `NotEnoughPointsError`를 위에, 부모 `PointError`를 아래에 둔 순서가 중요합니다.
:::

### 문제 5 ⭐⭐⭐ 회원 가입 검증을 ExceptionGroup으로 (3.11+)

회원 가입 양식(딕셔너리)을 검사해 문제를 **모두** 모은 뒤 `ExceptionGroup`으로 던지는 `validate_signup(form)`을 만드세요. 이름이 2글자 미만이거나 이메일에 `@`가 없으면 `ValueError`, 나이가 정수가 아니면 `TypeError`입니다. `except*`로 종류별 건수와 메시지를 출력하세요.

::: details 정답 보기
```python
# ex5_signup.py
def validate_signup(form):
    problems = []
    if len(form["name"]) < 2:
        problems.append(ValueError("이름은 2글자 이상"))
    if "@" not in form["email"]:
        problems.append(ValueError(f"이메일 형식 오류: {form['email']}"))
    if not isinstance(form["age"], int):
        problems.append(TypeError(f"나이는 정수: {form['age']!r}"))
    if problems:
        raise ExceptionGroup("회원 가입 검증 실패", problems)
    print("가입 완료:", form["name"])

forms = [
    {"name": "김하나", "email": "hana@example.com", "age": 28},
    {"name": "이", "email": "dooriexample.com", "age": "스물"},
]
for form in forms:
    try:
        validate_signup(form)
    except* ValueError as eg:
        print(f"값 오류 {len(eg.exceptions)}건:", [str(e) for e in eg.exceptions])
    except* TypeError as eg:
        print(f"형식 오류 {len(eg.exceptions)}건:", [str(e) for e in eg.exceptions])
```

```text
가입 완료: 김하나
값 오류 2건: ['이름은 2글자 이상', '이메일 형식 오류: dooriexample.com']
형식 오류 1건: ["나이는 정수: '스물'"]
```

두 번째 양식은 문제가 세 개였지만, 첫 문제에서 멈추지 않고 모두 한 번에 보고했습니다.
:::

## 확인 퀴즈

**1.** 함수에서 문제가 생겼을 때 `return None` 대신 `raise`를 쓰면 좋은 점은 무엇인가요?

::: details 정답
호출한 쪽이 확인을 깜빡해도 문제가 묻히지 않습니다. 처리하지 않으면 프로그램이 멈추고 트레이스백이 문제 지점을 정확히 가리킵니다. `None`은 확인하지 않으면 엉뚱한 곳까지 흘러가서 원인을 찾기 어렵게 만듭니다.
:::

**2.** `except` 블록 안에서 아무것도 붙이지 않은 `raise` 한 단어는 무엇을 하나요?

::: details 정답
지금 처리 중인 예외를 원래 트레이스백 그대로 다시 던집니다. 기록만 남기고 처리는 위쪽에 맡길 때 씁니다.
:::

**3.** 트레이스백에 "The above exception was the direct cause of the following exception"이 보였습니다. 코드는 어떻게 쓰여 있었을까요?

::: details 정답
`raise 새예외(...) from 원래예외` 모양으로, 예외를 의도적으로 바꿔 던졌습니다. 그냥 `except` 안에서 `raise`했다면 "During handling of the above exception, another exception occurred"가 나옵니다.
:::

**4.** 사용자 정의 예외들 위에 `CafeError` 같은 공통 부모를 두면 좋은 점은 무엇인가요?

::: details 정답
`except CafeError` 하나로 카페 프로그램의 예외를 모두 잡을 수 있고, 새 예외를 추가해도 그 코드를 고칠 필요가 없습니다. 동시에 `NameError` 같은 상관없는 버그는 잡지 않아 숨겨지지 않습니다.
:::

**5.** 입력값 검증에 `assert`를 쓰면 안 되는 이유는 무엇인가요?

::: details 정답
`python -O`로 실행하면 `assert` 문이 통째로 빠져서 검증이 사라집니다. 틀릴 수 있는 외부 값은 `if`와 `raise`로 검사해야 합니다.
:::

## 정리

- `raise 예외(메시지)`로 문제를 직접 알립니다. 메시지에는 무엇이 잘못됐는지와 실제 값을 넣습니다.
- 자료형이 틀리면 `TypeError`, 값이 범위 밖이면 `ValueError`처럼 내장 예외를 먼저 고려합니다.
- `except` 안의 `raise`는 그대로 다시 던지고, `raise 새예외 from e`는 원인을 연결해 바꿔 던지며, `from None`은 원인을 숨깁니다.
- 사용자 정의 예외는 `Exception`을 상속하고, 공통 부모를 두어 계층을 만듭니다. 속성이 필요하면 `__init__`에서 `super().__init__(메시지)`를 부릅니다.
- 3.11부터 `add_note()`로 예외에 메모를 붙이고, `ExceptionGroup`과 `except*`로 여러 예외를 한꺼번에 다룹니다.
- `assert`는 개발 중 자기 점검용이며 입력 검증에는 쓰지 않습니다.

## 다음 단계

예외를 다룰 줄 알게 됐으니, 예외가 가장 자주 나는 곳 중 하나인 **파일**을 다뤄 봅니다. 파일을 열고 읽고 쓰는 법과, Windows에서 한글이 깨지는 인코딩 함정을 배웁니다. → [파일 읽기 · 쓰기: open · with · 인코딩](./03-file-io)
