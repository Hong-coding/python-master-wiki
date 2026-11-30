---
title: 타입 힌트와 mypy
---

# 타입 힌트와 mypy

<LessonMeta level="중급" :minutes="55" prev="with 문과 컨텍스트 매니저, contextmanager · suppress · ExitStack을 배웠습니다." />

## 이번에 배울 것

- **타입 힌트**(type hint)가 무엇이고, Python이 실행할 때는 왜 검사하지 않는지
- 변수 · 함수 매개변수 · 반환값에 타입 적기, `None`을 돌려주는 함수
- 컬렉션 타입: `list[int]`, `dict[str, int]`, `tuple[str, int]`, `set[str]` (3.9+)
- "없을 수도 있음": `X | None` (3.10+)과 예전 표기 `Optional[X]`, `Union`
- `Any`, `Literal`, `Callable`, `Iterable`, `TypedDict`
- 제네릭 함수와 클래스: 새 문법 `def f[T](...)` (3.12+)와 예전 `TypeVar`
- 타입 별칭: `type` 문 (3.12+)
- Python 3.14의 **주석 지연 평가**(PEP 649)
- **mypy**를 실행해 실제 오류 메시지를 읽고 고치는 법, `reveal_type`, 설정 파일

## 먼저 알아 둘 것

- 함수 · 매개변수 · 기본값([인수 심화](../part2-flow/06-arguments))
- dataclass의 `이름: 타입` 필드 선언([dataclass](../part6-oop/06-dataclass))
- Protocol과 mypy를 처음 실행해 본 경험([추상 클래스와 Protocol](../part6-oop/07-abc-protocol))
- 가상 환경에 mypy 설치하기. 아직 설치하지 않았다면 실습 폴더에서 가상 환경을 켜고 설치합니다([pip와 가상 환경](../part5-modules/06-pip-venv)).

::: code-group
```powershell [Windows]
cd C:\py-practice
.venv\Scripts\Activate.ps1
python -m pip install mypy
mypy --version
```
```bash [macOS/Linux]
cd ~/py-practice
source .venv/bin/activate
python -m pip install mypy
mypy --version
```
:::

이 레슨의 mypy 출력은 mypy 2.4.1에서 확인했습니다. mypy 버전에 따라 메시지 문구가 조금 다를 수 있습니다.

## 비유로 이해하기

타입 힌트는 **택배 상자에 붙이는 내용물 표시**입니다. "유리 · 액체 · 300ml"라고 적어 두면 받는 사람과 배송 기사가 상자를 열지 않고도 무엇이 들었는지 압니다.

- 표시를 붙여도 택배 회사(Python 인터프리터)는 상자 속을 **검사하지 않습니다.** "책"이라고 적고 그릇을 넣어도 일단 배송은 됩니다.
- 대신 **물류 검수원**(mypy)을 두면, 출발 전에 "책 상자를 냉장 칸에 넣으려 한다", "액체 상자를 거꾸로 쌓는다" 같은 실수를 표시만 보고 찾아냅니다.
- 표시는 받는 사람(코드를 읽는 동료, 미래의 나, 편집기의 자동 완성)에게도 큰 도움이 됩니다.

## 개념 설명

### 타입 힌트의 기본 모양

```python
# basics.py
# 변수: 이름: 타입 = 값
shop: str = "한빛 카페"
price: int = 4500
rate: float = 0.1
is_open: bool = True


# 함수: 매개변수: 타입, 반환 타입은 -> 뒤에
def line_total(price: int, qty: int = 1) -> int:
    return price * qty


def greet(name: str) -> None:          # 값을 돌려주지 않는 함수는 -> None
    print(f"{name}님, 어서 오세요")


greet("김하나")
print(line_total(price, 2))
print(line_total.__annotations__)
```

```text
김하나님, 어서 오세요
9000
{'price': <class 'int'>, 'qty': <class 'int'>, 'return': <class 'int'>}
```

- 변수는 `이름: 타입 = 값`, 매개변수는 `이름: 타입`, 기본값이 있으면 `이름: 타입 = 기본값`입니다.
- 반환 타입은 괄호 뒤에 화살표(`-` 와 `>`를 붙여 쓴 기호)와 함께 적습니다.
- `return`이 없는(또는 `return`만 있는) 함수의 반환 타입은 `None`입니다.
- 타입 힌트는 함수의 `__annotations__`에 딕셔너리로 저장될 뿐, 실행에 영향을 주지 않습니다.

### Python은 타입 힌트를 검사하지 않는다

```python
# not_enforced.py
def line_total(price: int, qty: int = 1) -> int:
    return price * qty


print(line_total("라테", 3))         # str을 넣어도 실행됨
print(line_total(4500, 2.5))         # float도 실행됨
```

```text
라테라테라테
11250.0
```

`int`라고 적었지만 문자열이 들어가도 Python은 아무 말 없이 실행합니다. `"라테" * 3`은 문자열 반복이라 오류조차 나지 않습니다. 타입 힌트의 가치는 **실행 전에 검사 도구를 돌릴 때** 나옵니다. 같은 파일을 mypy로 검사해 봅니다.

```powershell
mypy not_enforced.py
```

```text
not_enforced.py:6: error: Argument 1 to "line_total" has incompatible type "str"; expected "int"  [arg-type]
not_enforced.py:7: error: Argument 2 to "line_total" has incompatible type "float"; expected "int"  [arg-type]
Found 2 errors in 1 file (checked 1 source file)
```

mypy는 코드를 실행하지 않고 읽기만 해서, 6번째 줄과 7번째 줄에 잘못된 타입의 인수가 들어갔다고 알려 줍니다. (줄 번호는 첫 줄의 파일 이름 주석 `# not_enforced.py`를 1번째 줄로 셉니다. 이 위키의 모든 예제가 같습니다.)

### mypy 출력 읽는 법

```text
not_enforced.py:6: error: Argument 1 to "line_total" has incompatible type "str"; expected "int"  [arg-type]
```

| 부분 | 뜻 |
|---|---|
| `not_enforced.py:6` | 파일 이름과 줄 번호 |
| `error` | 심각도(`error` 또는 `note`) |
| `Argument 1 to "line_total"` | `line_total`의 첫 번째 인수가 |
| `has incompatible type "str"; expected "int"` | 실제 타입은 `str`인데 `int`를 기대함 |
| `[arg-type]` | 오류 코드. 특정 오류만 무시하거나 검색할 때 씀 |
| `Found 2 errors in 1 file` | 맨 끝 요약 |

오류가 하나도 없으면 `Success: no issues found in 1 source file`이 나옵니다.

```mermaid
flowchart LR
  code["타입 힌트를 단 .py"] --> mypy["mypy 실행<br/>(코드를 실행하지 않음)"]
  mypy -->|"오류 있음"| fix["줄 번호 보고 수정"]
  fix --> mypy
  mypy -->|"Success"| run["python으로 실행<br/>(힌트는 무시됨)"]
```

mypy는 실행 전 검사 단계이고, 실제 실행할 때는 `python`이 힌트를 무시합니다. 커밋 전에 [pytest](../part9-tools/01-pytest), [ruff](../part9-tools/03-ruff)와 함께 돌리는 것이 일반적입니다.

### 컬렉션 타입 (3.9+)

리스트·딕셔너리처럼 안에 다른 값을 담는 타입은 **대괄호로 안의 타입**을 적습니다.

```python
# collections_hint.py
menu: list[str] = ["아메리카노", "라테"]
prices: dict[str, int] = {"아메리카노": 4500, "라테": 5000}
tags: set[str] = {"신메뉴", "추천"}
pair: tuple[str, int] = ("라테", 5000)          # 정확히 2개: str, int
scores: tuple[int, ...] = (90, 85, 77)          # int가 몇 개든
matrix: list[list[int]] = [[1, 2], [3, 4]]


def average(values: list[float]) -> float:
    return sum(values) / len(values)


def price_table(names: list[str], table: dict[str, int]) -> list[tuple[str, int]]:
    return [(n, table[n]) for n in names if n in table]


print(average([4500, 5000, 4800]))
print(price_table(menu, prices))
```

```text
4766.666666666667
[('아메리카노', 4500), ('라테', 5000)]
```

- `list[str]`: 문자열만 담는 리스트
- `dict[str, int]`: 키는 문자열, 값은 정수인 딕셔너리
- `tuple[str, int]`: 첫째는 문자열, 둘째는 정수인 **길이 2** 튜플. 길이가 정해지지 않은 같은 타입 튜플은 `tuple[int, ...]`
- `list[float]`에 `int` 값을 넣어도 됩니다. 타입 검사에서 `int`는 `float` 자리에 쓸 수 있는 것으로 취급합니다.

::: info Python 3.8 이하의 표기
Python 3.9 전에는 내장 타입에 대괄호를 쓸 수 없어서 `from typing import List, Dict, Tuple` 후 `List[str]`, `Dict[str, int]`처럼 대문자 이름을 썼습니다. 오래된 코드에서 이 모양을 자주 봅니다. 3.9 이상에서는 소문자 `list[str]`을 씁니다(대문자 버전은 지원 중단 예정으로 표시되어 있습니다).
:::

mypy는 컬렉션 안의 타입도 검사합니다.

```python
# collections_bug.py
prices: dict[str, int] = {"아메리카노": 4500}
prices["라테"] = "5000원"

menu: list[str] = ["아메리카노"]
menu.append(3)

total: int = sum(prices.values())
first: str = menu[0]
count: str = len(menu)
```

```powershell
mypy collections_bug.py
```

```text
collections_bug.py:3: error: Incompatible types in assignment (expression has type "str", target has type "int")  [assignment]
collections_bug.py:6: error: Argument 1 to "append" of "list" has incompatible type "int"; expected "str"  [arg-type]
collections_bug.py:10: error: Incompatible types in assignment (expression has type "int", variable has type "str")  [assignment]
Found 3 errors in 1 file (checked 1 source file)
```

딕셔너리 값에 문자열을 넣은 3번째 줄, 문자열 리스트에 정수를 `append`한 6번째 줄, `len`의 결과(`int`)를 `str` 변수에 넣은 10번째 줄을 모두 잡았습니다. 마지막 오류의 `[assignment]`처럼 오류 코드는 종류마다 다릅니다.

### 없을 수도 있는 값: `X | None` (3.10+)

"찾으면 가격(int), 없으면 `None`"처럼 값이 없을 수 있는 경우가 매우 흔합니다. 세로 막대 `|`로 "이것 또는 저것"을 적습니다.

```python
# optional.py
def find_price(menu: str, table: dict[str, int]) -> int | None:
    return table.get(menu)


table = {"아메리카노": 4500, "라테": 5000}
p = find_price("모카", table)
print(p)
print(p * 2)
```

```text
None
Traceback (most recent call last):
  File "C:\py-practice\optional.py", line 9, in <module>
    print(p * 2)
          ~~^~~
TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'
```

실행해 보면 `None * 2`에서 터집니다. mypy는 이것을 미리 잡습니다.

```powershell
mypy optional.py
```

```text
optional.py:9: error: Unsupported operand types for * ("None" and "int")  [operator]
optional.py:9: note: Left operand is of type "int | None"
Found 1 error in 1 file (checked 1 source file)
```

"`None`일 수도 있는 값에 `*`를 썼다"는 경고입니다. 해결은 `None`인 경우를 먼저 처리하는 것입니다. 그러면 mypy가 **그 아래에서는 `int`라고 좁혀서(narrowing)** 판단합니다.

```python
# optional_fixed.py
def find_price(menu: str, table: dict[str, int]) -> int | None:
    return table.get(menu)


def double_price(menu: str, table: dict[str, int]) -> int:
    p = find_price(menu, table)
    if p is None:                    # 여기서 None을 걸러내면
        return 0
    return p * 2                     # 이 줄에서 p는 int로 좁혀짐


table = {"아메리카노": 4500}
print(double_price("아메리카노", table), double_price("모카", table))
```

```text
9000 0
```

```powershell
mypy optional_fixed.py
```

```text
Success: no issues found in 1 source file
```

`if p is None: return`, `if not p:`, `isinstance(p, int)`, `assert p is not None` 같은 검사 뒤에서 mypy는 타입을 좁힙니다.

| 쓰는 모양 | 지원 버전 | 비고 |
|---|---|---|
| `int \| None` | 3.10+ | 권장 |
| `Optional[int]` | 모든 버전 | `from typing import Optional`. `int \| None`과 같은 뜻 |
| `int \| str` | 3.10+ | 둘 중 하나 |
| `Union[int, str]` | 모든 버전 | `from typing import Union` |

`Optional`이라는 이름 때문에 "생략해도 되는 인수"로 오해하기 쉽지만, 뜻은 "**`None`일 수도 있음**"입니다. 기본값이 `None`인 매개변수는 `def f(memo: str | None = None)`처럼 적습니다.

### `Any`와 `object`

```python
# any_object.py
from typing import Any


def show_any(value: Any) -> None:
    print(value.upper())             # Any: 무엇이든 허용, 검사 포기


def show_object(value: object) -> None:
    print(value.upper())             # object: 모든 값이지만, object에 있는 기능만 허용


show_any("latte")
show_object("latte")
```

```text
LATTE
LATTE
```

```powershell
mypy any_object.py
```

```text
any_object.py:10: error: "object" has no attribute "upper"  [attr-defined]
Found 1 error in 1 file (checked 1 source file)
```

- `Any`는 "검사하지 않음"입니다. `Any` 값으로는 무엇을 해도 mypy가 통과시킵니다. 타입을 아직 정하기 어려울 때 임시로 쓰지만, 많이 쓰면 타입 힌트의 의미가 사라집니다.
- `object`는 "모든 값이 올 수 있지만, 모든 값이 공통으로 가진 기능만 쓸 수 있음"입니다. 그래서 `.upper()`를 막습니다. 정말 아무 값이나 받는 함수라면 `object`가 더 안전합니다.

실행 결과는 두 함수 모두 정상입니다. 실행 중에는 `"latte"`가 실제로 문자열이기 때문입니다.

### `Literal`: 정해진 값만

```python
# literal.py
from typing import Literal

Size = Literal["S", "M", "L"]


def cup_price(size: Size) -> int:
    return {"S": 4000, "M": 4500, "L": 5000}[size]


print(cup_price("M"))
print(cup_price("XL"))
```

```text
4500
Traceback (most recent call last):
  File "C:\py-practice\literal.py", line 12, in <module>
    print(cup_price("XL"))
          ~~~~~~~~~^^^^^^
  File "C:\py-practice\literal.py", line 8, in cup_price
    return {"S": 4000, "M": 4500, "L": 5000}[size]
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
KeyError: 'XL'
```

```powershell
mypy literal.py
```

```text
literal.py:12: error: Argument 1 to "cup_price" has incompatible type "Literal['XL']"; expected "Literal['S', 'M', 'L']"  [arg-type]
Found 1 error in 1 file (checked 1 source file)
```

`Literal["S", "M", "L"]`은 "이 세 문자열 중 하나"라는 뜻입니다. mypy가 `"XL"`을 실행 전에 잡아 줍니다. 정해진 값의 묶음을 실행 중에도 다루려면 [enum](./05-enum)을 씁니다.

### `Callable`: 함수를 받는 매개변수

[데코레이터](./02-decorator)처럼 함수를 인수로 받을 때는 `collections.abc.Callable[[매개변수 타입들], 반환 타입]`으로 적습니다.

```python
# callable_hint.py
from collections.abc import Callable


def apply_discount(prices: list[int], rule: Callable[[int], int]) -> list[int]:
    return [rule(p) for p in prices]


def ten_percent(p: int) -> int:
    return round(p * 0.9)


def label(p: int) -> str:
    return f"{p:,}원"


print(apply_discount([4500, 5000], ten_percent))
print(apply_discount([4500, 5000], lambda p: p - 500))
print(apply_discount([4500, 5000], label))
```

```text
[4050, 4500]
[4000, 4500]
['4,500원', '5,000원']
```

```powershell
mypy callable_hint.py
```

```text
callable_hint.py:19: error: Argument 2 to "apply_discount" has incompatible type "Callable[[int], str]"; expected "Callable[[int], int]"  [arg-type]
Found 1 error in 1 file (checked 1 source file)
```

`Callable[[int], int]`은 "int 하나를 받아 int를 돌려주는 함수"입니다. `label`은 `str`을 돌려주므로 mypy가 거부합니다. 실행은 되지만 결과가 문자열 리스트라, 이 결과를 숫자로 쓰는 다음 코드에서 문제가 터질 것입니다.

### 넓게 받고 좁게 돌려주기: `Iterable`, `Sequence`, `Mapping`

매개변수에 `list[str]`이라고 적으면 튜플이나 제너레이터를 넘길 때 mypy가 거부합니다. 함수가 "하나씩 꺼내기"만 한다면 [추상 클래스와 Protocol](../part6-oop/07-abc-protocol)에서 본 `collections.abc`의 타입으로 넓게 받습니다.

```python
# iterable_hint.py
from collections.abc import Iterable, Mapping


def total(prices: Iterable[int]) -> int:          # 리스트·튜플·제너레이터 모두 OK
    return sum(prices)


def menu_names(table: Mapping[str, int]) -> list[str]:  # dict 계열이면 OK, 돌려줄 땐 구체적으로
    return sorted(table)


print(total([4500, 5000]), total((4500,)), total(p for p in range(3)))
print(menu_names({"라테": 5000, "녹차": 4800}))
```

```text
9500 4500 3
['녹차', '라테']
```

경험칙은 **"매개변수는 넓게(추상 타입), 반환값은 구체적으로(list, dict)"** 입니다.

### `TypedDict`: 딕셔너리 모양에 타입 붙이기

[JSON](../part4-files-errors/06-json)에서 읽은 데이터처럼 **딕셔너리 모양 그대로** 쓰면서 키마다 타입을 정하고 싶을 때 `TypedDict`를 씁니다.

```python
# typeddict.py
from typing import NotRequired, TypedDict


class MenuItem(TypedDict):
    name: str
    price: int
    hot: bool
    memo: NotRequired[str]              # 없어도 되는 키 (3.11+)


def label(item: MenuItem) -> str:
    return f"{item['name']} {item['price']:,}원"


latte: MenuItem = {"name": "라테", "price": 5000, "hot": True}
print(label(latte))
print(type(latte))                      # 실행 중에는 그냥 dict

bad: MenuItem = {"name": "녹차", "prcie": 4800, "hot": True}
print(bad["price"])
```

```text
라테 5,000원
<class 'dict'>
Traceback (most recent call last):
  File "C:\py-practice\typeddict.py", line 21, in <module>
    print(bad["price"])
          ~~~^^^^^^^^^
KeyError: 'price'
```

```powershell
mypy typeddict.py
```

```text
typeddict.py:20: error: Missing key "price" for TypedDict "MenuItem"  [typeddict-item]
typeddict.py:20: error: Extra key "prcie" for TypedDict "MenuItem"  [typeddict-unknown-key]
Found 2 errors in 1 file (checked 1 source file)
```

- `TypedDict`로 만든 값은 실행 중에는 **보통 딕셔너리**입니다(`type(latte)`가 `dict`). 클래스처럼 보이지만 인스턴스를 만드는 게 아닙니다.
- mypy는 키 오타(`prcie`), 빠진 필수 키(`price`)를 잡아 줍니다. [클래스와 인스턴스](../part6-oop/01-class-basics)의 첫 예제에서 본 "딕셔너리 키 오타" 문제를 타입 검사로 막는 셈입니다.
- `NotRequired`는 Python 3.11부터 `typing`에 있습니다. 데이터를 다루는 동작(메서드, 검증)까지 필요하면 [dataclass](../part6-oop/06-dataclass)가 더 알맞습니다.

### 제네릭: 타입을 매개변수로 받기

"리스트의 첫 원소를 돌려주는 함수"를 생각해 봅니다. `list[int]`를 넣으면 `int`가, `list[str]`을 넣으면 `str`이 나와야 합니다. `Any`로 적으면 이 관계가 사라집니다. **타입 변수**로 "들어온 타입과 같은 타입이 나간다"를 표현합니다.

Python 3.12부터는 함수 이름 뒤 대괄호에 타입 변수를 적는 새 문법을 씁니다.

```python
# generic_new.py
def first[T](items: list[T]) -> T:            # 3.12+ 새 문법
    return items[0]


def pair_up[K, V](keys: list[K], values: list[V]) -> dict[K, V]:
    return dict(zip(keys, values))


n = first([4500, 5000])
s = first(["라테", "녹차"])
table = pair_up(["라테", "녹차"], [5000, 4800])
reveal_type(n)
reveal_type(s)
reveal_type(table)
```

```powershell
mypy generic_new.py
```

```text
generic_new.py:13: note: Revealed type is "int"
generic_new.py:14: note: Revealed type is "str"
generic_new.py:15: note: Revealed type is "dict[str, int]"
Success: no issues found in 1 source file
```

`reveal_type(식)`은 mypy에게 "이 식의 타입이 뭐라고 생각하니?"라고 묻는 특별한 함수입니다. mypy가 `note`로 추론한 타입을 알려 줍니다. `first([4500, 5000])`은 `int`, `first(["라테", "녹차"])`는 `str`로 정확히 추론했습니다. (이 파일은 mypy 확인용입니다. `reveal_type`은 내장 함수가 아니라서 그대로 `python`으로 실행하면 `NameError`가 납니다. Python 3.11부터는 `from typing import reveal_type`으로 가져오면 실행 중에도 타입을 출력하지만, 확인이 끝나면 지우는 것이 원칙입니다.)

Python 3.11 이하에서는 `TypeVar`로 타입 변수를 먼저 만들어 씁니다. 같은 뜻입니다.

```python
# generic_old.py
from typing import TypeVar

T = TypeVar("T")


def first(items: list[T]) -> T:
    return items[0]


print(first([4500, 5000]), first(["라테"]))
```

```text
4500 라테
```

클래스도 제네릭으로 만들 수 있습니다. "무엇이든 담는 상자인데, 담은 타입이 유지되는" 컨테이너입니다.

```python
# generic_class.py
class Shelf[T]:                                   # 3.12+
    def __init__(self) -> None:
        self._items: list[T] = []

    def put(self, item: T) -> None:
        self._items.append(item)

    def take(self) -> T:
        return self._items.pop()


books: Shelf[str] = Shelf()
books.put("바다의 노래")
books.put(1234)
title = books.take()
reveal_type(title)
```

```powershell
mypy generic_class.py
```

```text
generic_class.py:15: error: Argument 1 to "put" of "Shelf" has incompatible type "int"; expected "str"  [arg-type]
generic_class.py:17: note: Revealed type is "str"
Found 1 error in 1 file (checked 1 source file)
```

`Shelf[str]`은 "문자열만 담는 선반"이 되어, 정수를 넣으려는 줄을 mypy가 거부하고 꺼낸 값은 `str`로 추론합니다. 타입 변수에 `def f[T: (int, float)]`처럼 허용 범위를 줄 수도 있지만, 이 위키에서는 기본 모양만 다룹니다.

### 타입 별칭: `type` 문 (3.12+)

긴 타입에 이름을 붙이면 읽기 쉬워집니다.

```python
# type_alias.py
type Price = int
type MenuTable = dict[str, Price]
type Pair[T] = tuple[T, T]                       # 제네릭 별칭도 가능


def cheapest(table: MenuTable) -> tuple[str, Price]:
    name = min(table, key=table.__getitem__)
    return name, table[name]


def swap[T](p: Pair[T]) -> Pair[T]:
    return p[1], p[0]


print(cheapest({"라테": 5000, "녹차": 4800}))
print(swap(("아메리카노", "라테")))
print(MenuTable, MenuTable.__value__)
```

```text
('녹차', 4800)
('라테', '아메리카노')
MenuTable dict[str, Price]
```

- `type 이름 = 타입`은 Python 3.12에 추가된 문법입니다. 별칭의 실제 내용은 사용할 때 계산(지연 평가)됩니다.
- 3.11 이하에서는 `MenuTable = dict[str, int]`처럼 그냥 변수에 대입하거나, `from typing import TypeAlias` 후 `MenuTable: TypeAlias = dict[str, int]`로 적습니다.

### 클래스 안에서 자기 자신 가리키기와 3.14의 지연 평가

클래스의 메서드가 **같은 클래스**를 반환한다고 적고 싶을 때, 3.13 이하에서는 문제가 있었습니다. 클래스 정의가 끝나기 전이라 이름이 아직 없기 때문입니다.

```python
# forward_ref.py
class Money:
    def __init__(self, amount: int) -> None:
        self.amount = amount

    def add(self, other: "Money") -> "Money":   # 문자열로 감싸 '나중에 해석'
        return Money(self.amount + other.amount)


class Node:
    def __init__(self, value: int, next_node: Node | None = None) -> None:   # 따옴표 없음
        self.value = value
        self.next_node = next_node
```

```text
Traceback (most recent call last):
  File "C:\py-practice\forward_ref.py", line 10, in <module>
    class Node:
    ...<2 lines>...
            self.next_node = next_node
  File "C:\py-practice\forward_ref.py", line 11, in Node
    def __init__(self, value: int, next_node: Node | None = None) -> None:   # 따옴표 없음
                                              ^^^^
NameError: name 'Node' is not defined. Did you mean: 'None'?
```

Python 3.13에서 실행하면 따옴표로 감싼 `Money`는 괜찮지만, 따옴표 없는 `Node`는 정의 중이라 아직 이름이 없어 `NameError`가 납니다. 3.13 이하에서 쓸 수 있는 해결책은 세 가지입니다.

1. 문자열로 감싸기: `"Money"` (위 예제)
2. 파일 맨 위에 `from __future__ import annotations`를 써서 모든 주석을 문자열처럼 취급하기
3. 자기 자신 타입이면 `from typing import Self`(3.11+) 후 `-> Self`

**Python 3.14부터는 주석을 정의 시점에 바로 계산하지 않고, 필요할 때 계산(지연 평가)합니다**(PEP 649, PEP 749). 그래서 위 `Node`처럼 따옴표 없이 아직 정의되지 않은 이름을 써도 오류가 나지 않습니다. 공식 문서(What's New in Python 3.14)는 이제 앞쪽 참조를 문자열로 감쌀 필요가 "더 이상 없다"고 설명하며, 주석을 실행 중에 읽는 코드를 위해 `annotationlib` 모듈이 새로 추가되었습니다. **이 위키의 예제는 3.13에서 확인했으므로 3.14의 동작은 직접 실행해 확인하지 못했습니다.** 3.13 이하도 지원해야 하는 코드라면 지금처럼 따옴표나 `Self`를 쓰는 것이 안전합니다.

mypy는 어느 버전이든 따옴표 없는 앞쪽 참조를 이해하므로, 이 문제는 "실행할 때"만의 문제입니다.

### mypy 실전: 오류 여러 개 고치기

작은 주문 처리 모듈을 mypy로 검사하고 하나씩 고쳐 봅니다.

```python
# shop_v1.py
from dataclasses import dataclass


@dataclass
class Item:
    name: str
    price: int
    qty: int = 1


def parse_line(line: str) -> Item:
    name, price, qty = line.split(",")
    return Item(name, price, int(qty))


def find(items: list[Item], name: str) -> Item | None:
    for it in items:
        if it.name == name:
            return it


def total(items: list[Item]) -> int:
    return sum(i.price * i.qty for i in items)


def receipt(items: list[Item]) -> str:
    lines = [f"{i.name} x{i.qty}" for i in items]
    lines.append("합계: " + total(items))
    return "\n".join(lines)


items = [parse_line("라테,5000,2"), parse_line("스콘,3800,1")]
print(find(items, "라테").price)
print(receipt(items))
```

```text
5000
Traceback (most recent call last):
  File "C:\py-practice\shop_v1.py", line 35, in <module>
    print(receipt(items))
          ~~~~~~~^^^^^^^
  File "C:\py-practice\shop_v1.py", line 29, in receipt
    lines.append("합계: " + total(items))
                            ~~~~~^^^^^^^
  File "C:\py-practice\shop_v1.py", line 24, in total
    return sum(i.price * i.qty for i in items)
TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

실행하면 첫 번째 문제(문자열 가격)는 그 자리에서 드러나지 않고, 한참 뒤 `receipt` → `total`에서 `sum`이 `0 + '50005000'`을 계산하려다 `TypeError`가 납니다. 트레이스백이 가리키는 곳(24번째 줄)과 진짜 원인(14번째 줄)이 멀리 떨어져 있습니다. mypy로 검사합니다.

```powershell
mypy shop_v1.py
```

```text
shop_v1.py:14: error: Argument 2 to "Item" has incompatible type "str"; expected "int"  [arg-type]
shop_v1.py:17: error: Missing return statement  [return]
shop_v1.py:29: error: Unsupported operand types for + ("str" and "int")  [operator]
shop_v1.py:34: error: Item "None" of "Item | None" has no attribute "price"  [union-attr]
Found 4 errors in 1 file (checked 1 source file)
```

네 가지를 알려 줍니다.

1. 14번째 줄: `Item`의 `price`에 `str`을 넣었다 → `int(price)`로 바꿉니다.
2. 17번째 줄: `find`는 반환 타입을 적었는데, 끝까지 못 찾는 경로에 `return`이 없다 → 마지막에 `return None`을 적습니다.
3. 29번째 줄: `"합계: " + int`는 안 된다 → f-string으로 바꿉니다.
4. 34번째 줄: `find`는 `None`을 돌려줄 수 있는데 바로 `.price`를 썼다 → `None` 검사를 넣습니다.

고친 버전입니다.

```python
# shop_v2.py
from dataclasses import dataclass


@dataclass
class Item:
    name: str
    price: int
    qty: int = 1


def parse_line(line: str) -> Item:
    name, price, qty = line.split(",")
    return Item(name, int(price), int(qty))


def find(items: list[Item], name: str) -> Item | None:
    for it in items:
        if it.name == name:
            return it
    return None


def total(items: list[Item]) -> int:
    return sum(i.price * i.qty for i in items)


def receipt(items: list[Item]) -> str:
    lines = [f"{i.name} x{i.qty}" for i in items]
    lines.append(f"합계: {total(items):,}원")
    return "\n".join(lines)


items = [parse_line("라테,5000,2"), parse_line("스콘,3800,1")]
latte = find(items, "라테")
if latte is not None:
    print(latte.price)
print(receipt(items))
```

```text
5000
라테 x2
스콘 x1
합계: 13,800원
```

```powershell
mypy shop_v2.py
```

```text
Success: no issues found in 1 source file
```

`find`의 끝에 `return None`을 명시해 mypy의 "Missing return statement"를 없애고, "못 찾으면 `None`"이라는 의도도 분명히 했습니다.

### 타입 힌트가 없는 함수와 `--strict`

mypy는 기본 설정에서 **타입 힌트가 하나도 없는 함수의 본문은 검사하지 않습니다.** 기존 코드에 조금씩 힌트를 붙여 갈 수 있게 하려는 설계입니다.

```python
# untyped.py
def add_tax(price):                    # 힌트 없음
    return price * "1.1"               # 명백한 버그


def add_tax2(price: int) -> float:
    return price * "1.1"
```

```powershell
mypy untyped.py
```

```text
untyped.py:7: error: Incompatible return value type (got "str", expected "float")  [return-value]
Found 1 error in 1 file (checked 1 source file)
```

```powershell
mypy --strict untyped.py
```

```text
untyped.py:2: error: Function is missing a type annotation  [no-untyped-def]
untyped.py:7: error: Incompatible return value type (got "str", expected "float")  [return-value]
Found 2 errors in 1 file (checked 1 source file)
```

`--strict`를 주면 힌트 없는 함수도 오류로 보고("Function is missing a type annotation"), 그 밖의 여러 엄격한 검사를 켭니다. 새 프로젝트는 처음부터 `--strict`로 시작하는 것이 좋고, 기존 프로젝트는 기본 설정으로 시작해 점차 엄격하게 바꿉니다. 매번 옵션을 치는 대신 `pyproject.toml`에 적어 둘 수 있습니다([패키징](../part9-tools/05-packaging)에서 이 파일을 자세히 다룹니다).

```toml
[tool.mypy]
python_version = "3.13"
strict = true
# 타입 정보가 없는 외부 라이브러리 import 오류를 줄이고 싶을 때
ignore_missing_imports = true
```

설정 파일이 있으면 `mypy .`(현재 폴더 전체)처럼 실행합니다.

### 특정 줄만 무시하기

외부 라이브러리 문제처럼 당장 고칠 수 없는 오류는 그 줄 끝에 `# type: ignore[오류코드]`를 붙여 무시할 수 있습니다.

```python
# ignore.py
import json

data = json.loads('{"price": 5000}')
price: int = data["price"]
label: str = 5000  # type: ignore[assignment]
```

```powershell
mypy ignore.py
```

```text
Success: no issues found in 1 source file
```

`json.loads`의 결과는 `Any`라서 `data["price"]`를 어떤 타입 변수에 넣어도 통과합니다(그래서 외부에서 받은 데이터는 `TypedDict`나 직접 검증으로 모양을 확인해야 합니다). `# type: ignore`는 오류 코드까지 적어 **무엇을 왜 무시하는지** 남기고, 남용하지 않습니다.

## 자주 하는 실수

### 1. `None`이 올 수 있는데 바로 썼다

```python
# mistake_none.py
def find_member(name: str, members: dict[str, str]) -> str | None:
    return members.get(name)


grade = find_member("박세나", {"김하나": "gold"})
print(grade.upper())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_none.py", line 7, in <module>
    print(grade.upper())
          ^^^^^^^^^^^
AttributeError: 'NoneType' object has no attribute 'upper'
```

```powershell
mypy mistake_none.py
```

```text
mistake_none.py:7: error: Item "None" of "str | None" has no attribute "upper"  [union-attr]
Found 1 error in 1 file (checked 1 source file)
```

**원인**: 반환 타입이 `str | None`인데 `None`인 경우를 처리하지 않았습니다. 실행해도 `AttributeError: 'NoneType' object has no attribute 'upper'`가 납니다.

**해결**: `if grade is None: ...`로 먼저 처리합니다. 기본값이 자연스럽다면 `members.get(name, "basic")`처럼 `None`이 나오지 않게 만들고 반환 타입을 `str`로 바꿉니다.

### 2. 빈 컬렉션의 타입을 mypy가 모른다

```python
# mistake_empty.py
orders = []
orders.append(("라테", 5000))
counts = {}
```

```powershell
mypy mistake_empty.py
```

```text
mistake_empty.py:4: error: Need type annotation for "counts" (hint: "counts: dict[<type>, <type>] = ...")  [var-annotated]
Found 1 error in 1 file (checked 1 source file)
```

**원인**: 빈 리스트는 `append` 덕분에 추론되었지만, 빈 딕셔너리 `counts`는 무엇을 담을지 단서가 없습니다.

**해결**: 빈 컬렉션은 처음 만들 때 타입을 적습니다. `counts: dict[str, int] = {}`.

### 3. 반환 타입을 적었는데 어떤 경로에서 `return`이 없다

```python
# mistake_missing_return.py
def grade_of(points: int) -> str:
    if points >= 1000:
        return "gold"
    elif points >= 500:
        return "silver"
```

```powershell
mypy mistake_missing_return.py
```

```text
mistake_missing_return.py:2: error: Missing return statement  [return]
Found 1 error in 1 file (checked 1 source file)
```

**원인**: `points`가 500 미만이면 함수가 끝까지 가서 암묵적으로 `None`을 돌려주는데, 반환 타입은 `str`입니다.

**해결**: 모든 경로에서 `return`하게 합니다(`return "basic"`을 마지막에 추가). 정말 `None`이 나올 수 있으면 반환 타입을 `str | None`으로 바꿉니다.

### 4. 타입 힌트가 실행 중에 검사해 줄 거라고 믿었다

앞의 `not_enforced.py`에서 본 대로, `price: int`라고 적어도 실행 중에는 아무것도 확인하지 않습니다.

**원인**: 타입 힌트는 문서이자 검사 도구용 정보일 뿐입니다.

**해결**: 실행 전에 mypy를 돌리고, 사용자 입력·파일·네트워크처럼 **바깥에서 들어오는 값**은 실행 중에 직접 검증합니다(`isinstance`, `int(...)` 변환과 예외 처리, [dataclass의 `__post_init__`](../part6-oop/06-dataclass)).

## 직접 해 보기

### 문제 1 ⭐ 힌트 달기

아래 함수에 알맞은 타입 힌트를 다세요. `names`는 문자열 리스트, 반환값은 이름별 글자 수 딕셔너리입니다. mypy로 검사해 `Success`가 나오게 하세요.

```python
def name_lengths(names):
    return {n: len(n) for n in names}
```

::: details 정답 보기
```python
# ex1_lengths.py
def name_lengths(names: list[str]) -> dict[str, int]:
    return {n: len(n) for n in names}


print(name_lengths(["김하나", "이두리"]))
```

```text
{'김하나': 3, '이두리': 3}
```

```powershell
mypy --strict ex1_lengths.py
```

```text
Success: no issues found in 1 source file
```

매개변수를 넓게 받고 싶다면 `names: Iterable[str]`(`collections.abc`)도 좋습니다.
:::

### 문제 2 ⭐ mypy 오류 읽기

다음 파일을 mypy로 검사하고, 각 오류가 무슨 뜻인지 말한 뒤 고치세요.

```python
def discount(price: int, rate: float) -> int:
    return price * (1 - rate)

print(discount("5000", 0.1))
```

::: details 정답 보기
```text
Traceback (most recent call last):
  File "C:\py-practice\ex2_before.py", line 5, in <module>
    print(discount("5000", 0.1))
          ~~~~~~~~^^^^^^^^^^^^^
  File "C:\py-practice\ex2_before.py", line 3, in discount
    return price * (1 - rate)
           ~~~~~~^~~~~~~~~~~~
TypeError: can't multiply sequence by non-int of type 'float'
```

위는 실행 결과입니다(문자열 × 실수라 실행 중에도 오류). mypy 결과는 다음과 같습니다.

```powershell
mypy ex2_before.py
```

```text
ex2_before.py:3: error: Incompatible return value type (got "float", expected "int")  [return-value]
ex2_before.py:5: error: Argument 1 to "discount" has incompatible type "str"; expected "int"  [arg-type]
Found 2 errors in 1 file (checked 1 source file)
```

- 3번째 줄: `int * float`의 결과는 `float`인데 반환 타입은 `int`입니다 → `round(...)`로 정수를 만듭니다.
- 5번째 줄: `price`에 문자열을 넣었습니다 → `5000`(정수)로 넘깁니다.

```python
# ex2_after.py
def discount(price: int, rate: float) -> int:
    return round(price * (1 - rate))


print(discount(5000, 0.1))
```

```text
4500
```

```powershell
mypy ex2_after.py
```

```text
Success: no issues found in 1 source file
```
:::

### 문제 3 ⭐⭐ Optional 처리

`parse_qty(text: str) -> int | None`을 만드세요. 숫자로 바꿀 수 있으면 정수를, 아니면 `None`을 돌려줍니다. 이를 써서 `"3"`, `"세 개"`를 처리하고 수량이 없으면 1로 보는 `qty_or_one(text) -> int`를 만드세요. mypy `--strict`를 통과해야 합니다.

::: details 정답 보기
```python
# ex3_qty.py
def parse_qty(text: str) -> int | None:
    try:
        return int(text)
    except ValueError:
        return None


def qty_or_one(text: str) -> int:
    q = parse_qty(text)
    return 1 if q is None else q


print(qty_or_one("3"), qty_or_one("세 개"))
```

```text
3 1
```

```powershell
mypy --strict ex3_qty.py
```

```text
Success: no issues found in 1 source file
```
:::

### 문제 4 ⭐⭐ TypedDict로 JSON 다루기

주문 JSON `{"order_id": 1, "customer": "김하나", "lines": [{"menu": "라테", "qty": 2}]}`의 모양을 `Order`, `Line` TypedDict로 정의하고, 총 수량을 구하는 `total_qty(order: Order) -> int`를 쓰세요.

::: details 정답 보기
```python
# ex4_typeddict.py
import json
from typing import TypedDict


class Line(TypedDict):
    menu: str
    qty: int


class Order(TypedDict):
    order_id: int
    customer: str
    lines: list[Line]


def total_qty(order: Order) -> int:
    return sum(line["qty"] for line in order["lines"])


text = '{"order_id": 1, "customer": "김하나", "lines": [{"menu": "라테", "qty": 2}, {"menu": "스콘", "qty": 1}]}'
order: Order = json.loads(text)
print(total_qty(order))
```

```text
3
```

```powershell
mypy --strict ex4_typeddict.py
```

```text
Success: no issues found in 1 source file
```

`json.loads`는 `Any`를 돌려주므로 `order: Order`로 받는 순간 mypy는 그 모양을 믿습니다. 실제 JSON이 그 모양인지는 실행 중에 확인해야 한다는 점을 기억합니다.
:::

### 문제 5 ⭐⭐⭐ 제네릭 함수

3.12+ 제네릭 문법으로 `group_by[T, K](items: list[T], key: Callable[[T], K]) -> dict[K, list[T]]`를 만드세요. 주문 리스트를 메뉴별로 묶는 데 써 보고, `reveal_type`으로 결과 타입을 확인한 뒤 `reveal_type` 줄을 지운 버전을 실행하세요.

::: details 정답 보기
```python
# ex5_groupby.py
from collections.abc import Callable


def group_by[T, K](items: list[T], key: Callable[[T], K]) -> dict[K, list[T]]:
    groups: dict[K, list[T]] = {}
    for item in items:
        groups.setdefault(key(item), []).append(item)
    return groups


orders = [("라테", 2), ("녹차", 1), ("라테", 1)]
by_menu = group_by(orders, lambda o: o[0])
reveal_type(by_menu)
```

```powershell
mypy ex5_groupby.py
```

```text
ex5_groupby.py:14: note: Revealed type is "dict[str, list[tuple[str, int]]]"
Success: no issues found in 1 source file
```

`reveal_type` 줄은 mypy 확인용이므로 지우고 실행합니다.

```python
# ex5_groupby_run.py
from collections.abc import Callable


def group_by[T, K](items: list[T], key: Callable[[T], K]) -> dict[K, list[T]]:
    groups: dict[K, list[T]] = {}
    for item in items:
        groups.setdefault(key(item), []).append(item)
    return groups


orders = [("라테", 2), ("녹차", 1), ("라테", 1)]
print(group_by(orders, lambda o: o[0]))
```

```text
{'라테': [('라테', 2), ('라테', 1)], '녹차': [('녹차', 1)]}
```
:::

## 확인 퀴즈

1. `def f(x: int) -> int`에 문자열을 넘기면 Python은 실행 중에 오류를 냅니까?
2. `int | None`과 `Optional[int]`의 차이는? 각각 몇 버전부터 씁니까?
3. 매개변수 타입으로 `list[str]`보다 `Iterable[str]`이 나은 경우는?
4. `def first[T](items: list[T]) -> T`에 `["a", "b"]`를 넣으면 mypy는 반환 타입을 무엇으로 추론합니까?
5. mypy 기본 설정에서 타입 힌트가 하나도 없는 함수 본문은 어떻게 처리됩니까?

::: details 정답 보기
1. 아니요. 타입 힌트는 실행 중에 검사되지 않습니다. mypy가 실행 전에 잡습니다.
2. 뜻은 같습니다. `int | None`은 3.10+, `Optional[int]`는 모든 버전(`typing`에서 가져옴).
3. 함수가 하나씩 꺼내기만 할 때. 리스트·튜플·제너레이터 등을 모두 받을 수 있습니다.
4. `str`.
5. 검사하지 않습니다. `--strict`(또는 `check_untyped_defs`)를 켜면 검사합니다.
:::

## 정리

- 타입 힌트는 `이름: 타입`, 반환은 화살표 뒤에 적으며, Python 인터프리터는 실행 중에 검사하지 않습니다.
- mypy는 코드를 실행하지 않고 힌트를 읽어 잘못된 인수·대입·`None` 처리 누락을 찾습니다. 출력은 `파일:줄: error: 설명 [코드]`입니다.
- 컬렉션은 `list[int]`·`dict[str, int]`(3.9+), 없을 수도 있는 값은 `X | None`(3.10+)으로 적고 `None` 검사로 타입을 좁힙니다.
- `Callable`, `Iterable`, `Literal`, `TypedDict`로 함수·컬렉션·정해진 값·딕셔너리 모양을 표현합니다.
- 제네릭 `def f[T]`과 `type` 별칭은 3.12+, 그 이전은 `TypeVar`와 일반 대입을 씁니다.
- Python 3.14부터 주석은 지연 평가되어 앞쪽 참조에 따옴표가 필요 없습니다(이 위키는 3.13에서 확인).

## 다음 단계

`Literal["S", "M", "L"]`처럼 정해진 값의 묶음을 실행 중에도 이름으로 다루고, 순회하고, 비교하는 법을 [enum: 정해진 값 묶기](./05-enum)에서 배웁니다.
