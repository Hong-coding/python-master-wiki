---
title: '함수 만들기: def · 매개변수 · return'
---

# 함수 만들기: def · 매개변수 · return

<LessonMeta level="입문" :minutes="50" prev="for 반복과 range · enumerate · zip으로 여러 값을 차례로 처리했습니다." />

## 이번에 배울 것

- 함수(function)가 무엇이고, 왜 코드를 함수로 묶는지
- `def`로 함수를 정의하고, 이름 뒤에 괄호를 붙여 **호출**하는 법
- 매개변수(parameter)와 인수(argument)의 차이
- `return`으로 결과를 돌려주는 법, 그리고 `print`와 `return`의 차이
- `return`이 없거나 비어 있을 때 돌아오는 `None`
- 함수 설명서인 docstring(독스트링)과 `help()`
- 여러 값을 한 번에 돌려주는 법(맛보기)
- 함수 안에서 다른 함수를 부르기, 아무것도 하지 않는 `pass`

## 먼저 알아 둘 것

- 변수에 값을 담고 f-string으로 출력하는 법([변수와 이름 짓기](../part1-basics/01-variables), [문자열 메서드와 f-string](../part1-basics/05-string-methods))
- `if`와 들여쓰기([조건문: if · elif · else](./01-if))
- `for` 반복([for 반복과 range · enumerate · zip](./04-for-range))

이 레슨의 예제는 실습 폴더 `C:\py-practice`에 파일로 저장해 실행합니다. 실행 방법은 [첫 프로그램: hello.py 만들고 실행하기](../part0-start/05-first-program)와 같습니다.

::: code-group

```powershell [Windows]
cd C:\py-practice
py add_tax.py
```

```bash [macOS/Linux]
cd ~/py-practice
python3 add_tax.py
```

:::

## 비유로 이해하기

함수는 **카페의 레시피 카드**와 같습니다.

| 레시피 카드 | 함수 |
|---|---|
| 카드 맨 위의 이름 "카페라테 만들기" | 함수 이름 `make_latte` |
| "재료: 우유 양" 칸 | 매개변수 `milk` |
| 실제로 넣은 우유 200ml | 인수 `200` |
| 카드에 적힌 순서(샷 내리기 → 우유 데우기 → 붓기) | 함수 본문 |
| 완성되어 손님에게 건네는 컵 | 반환값(`return`) |

레시피 카드를 한 번 써 두면, 바리스타는 주문이 들어올 때마다 "카페라테 만들기 카드대로 해 줘"라고만 하면 됩니다. 순서를 매번 처음부터 말할 필요가 없습니다. 카드에 실수가 있으면 **카드 한 장만 고치면** 모든 카페라테가 바뀝니다.

카드를 써 두는 것(정의, `def`)과 카드대로 만드는 것(호출)은 다른 일입니다. 카드를 서랍에 넣어 두기만 하면 커피는 한 잔도 나오지 않습니다.

## 개념 설명

### 함수가 필요한 순간: 같은 코드가 반복될 때

한빛 카페 영수증을 두 장 찍는 프로그램입니다.

```python
# receipt_before.py
print("=" * 20)
print("한빛 카페 영수증")
print("=" * 20)
print("아메리카노 4500원")

print("=" * 20)
print("한빛 카페 영수증")
print("=" * 20)
print("카페라테 5000원")
```

```text
====================
한빛 카페 영수증
====================
아메리카노 4500원
====================
한빛 카페 영수증
====================
카페라테 5000원
```

머리글 세 줄이 똑같이 두 번 나옵니다. 영수증이 100장이면 300줄을 복사해야 하고, 가게 이름이 "한빛 카페 본점"으로 바뀌면 100군데를 고쳐야 합니다. 한 군데라도 빠뜨리면 영수증마다 이름이 달라집니다.

반복되는 세 줄에 이름을 붙여 묶어 봅니다.

```python
# receipt_after.py
def print_header():
    print("=" * 20)
    print("한빛 카페 영수증")
    print("=" * 20)


print_header()
print("아메리카노 4500원")

print_header()
print("카페라테 5000원")
```

```text
====================
한빛 카페 영수증
====================
아메리카노 4500원
====================
한빛 카페 영수증
====================
카페라테 5000원
```

출력은 똑같습니다. 하지만 이제 가게 이름을 바꿀 때는 `print_header` 안의 한 줄만 고치면 됩니다.

함수로 묶으면 좋은 점을 정리하면 이렇습니다.

1. **중복이 줄어듭니다.** 같은 코드를 한 번만 씁니다.
2. **고칠 곳이 한 군데입니다.** 실수를 고치거나 규칙을 바꿀 때 함수 하나만 고칩니다.
3. **읽기 쉬워집니다.** `print_header()`라는 이름만 봐도 무슨 일을 하는지 압니다. 긴 프로그램을 "머리글 찍기 → 메뉴 찍기 → 합계 찍기"처럼 큰 단계로 읽을 수 있습니다.
4. **따로 시험해 볼 수 있습니다.** 함수 하나만 떼어서 값을 넣어 보고 결과가 맞는지 확인할 수 있습니다. 나중에 배울 테스트([pytest 기초](../part9-tools/01-pytest))가 바로 이 일을 자동으로 합니다.

### def로 정의하고, 괄호로 호출하기

함수 정의의 모양을 하나씩 뜯어봅니다.

```python
def print_header():
    print("=" * 20)
    print("한빛 카페 영수증")
    print("=" * 20)
```

- `def`: "지금부터 함수를 정의(define)합니다"라는 키워드(keyword, Python이 특별한 뜻으로 예약해 둔 단어)입니다.
- `print_header`: 함수 이름입니다. 변수 이름과 같은 규칙(영문 소문자, 단어 사이 밑줄)을 따릅니다. 함수는 **동작**을 하므로 `print_header`, `add_tax`, `get_price`처럼 동사로 시작하는 이름이 읽기 좋습니다.
- `()`: 매개변수를 적는 괄호입니다. 받을 값이 없어도 괄호는 꼭 씁니다.
- `:`: 콜론. `if`, `for`와 마찬가지로 "여기서부터 본문이 시작됩니다"라는 표시입니다.
- 들여쓴 줄들: **함수 본문**입니다. 공백 4칸으로 들여씁니다. 들여쓰기가 끝나는 곳에서 함수도 끝납니다.

정의만 해서는 아무 일도 일어나지 않습니다. 함수 이름 뒤에 괄호를 붙여 **호출(call)** 해야 본문이 실행됩니다.

```python
print_header()   # 호출: 본문을 처음부터 끝까지 실행한 뒤 이 줄로 돌아옵니다.
```

프로그램이 실행되는 순서를 그림으로 보면 이렇습니다.

```mermaid
flowchart TD
  d["def print_header():<br/>함수를 기억해 둠(실행 안 함)"] --> c1["print_header() 호출 1"]
  c1 --> b1["본문 실행<br/>= 줄 / 가게 이름 / = 줄"]
  b1 --> m1["print(#quot;아메리카노 4500원#quot;)"]
  m1 --> c2["print_header() 호출 2"]
  c2 --> b2["본문 다시 실행"]
  b2 --> m2["print(#quot;카페라테 5000원#quot;)"]
```

Python은 위에서 아래로 읽어 내려가다가 `def`를 만나면 **함수를 만들어 이름에 붙여 두기만** 하고 본문은 건너뜁니다. 그 뒤 `print_header()`를 만날 때마다 본문으로 들어가 실행하고, 끝나면 호출한 줄의 다음으로 돌아옵니다.

::: tip 함수 정의 뒤의 빈 줄 두 개
`def` 블록 앞뒤에 빈 줄을 두 줄 두는 것은 Python 코드 스타일 지침인 PEP 8의 권장 사항입니다. 빈 줄이 없어도 실행은 되지만, 함수 경계가 눈에 잘 들어오도록 이 위키의 예제는 모두 두 줄을 둡니다. [ruff](../part9-tools/03-ruff) 같은 도구가 자동으로 맞춰 줍니다.
:::

### 매개변수와 인수: 함수에 값 넘기기

인사말을 찍는 함수입니다. 손님마다 이름이 다르므로 이름을 **받아서** 씁니다.

```python
# greet.py
def greet(name):
    print(f"{name}님, 한빛 카페에 오신 것을 환영합니다.")


greet("김하나")
greet("이두리")
```

```text
김하나님, 한빛 카페에 오신 것을 환영합니다.
이두리님, 한빛 카페에 오신 것을 환영합니다.
```

두 용어를 구별해 둡니다.

- **매개변수(parameter)**: 함수를 **정의할 때** 괄호 안에 적는 이름입니다. 여기서는 `name`. "이 자리에 값이 들어올 거예요"라는 빈칸입니다.
- **인수(argument)**: 함수를 **호출할 때** 괄호 안에 넣는 실제 값입니다. 여기서는 `"김하나"`, `"이두리"`.

`greet("김하나")`를 호출하면 Python은 함수 본문을 실행하기 전에 `name = "김하나"`를 한 것처럼 매개변수에 인수를 담습니다. 두 번째 호출에서는 `name = "이두리"`가 됩니다. 매개변수는 함수 안에서만 쓰는 변수입니다(이 이야기는 [스코프](./07-scope) 레슨에서 자세히 다룹니다).

매개변수가 여러 개면 쉼표로 나누고, 인수도 **같은 순서로** 넣습니다.

```python
# call_chain.py
def add_tax(price):
    return int(price * 1.1)


def order_total(price, count):
    subtotal = price * count
    return add_tax(subtotal)


print(order_total(4500, 3))
```

```text
14850
```

`order_total(4500, 3)`에서 첫 번째 인수 `4500`은 첫 번째 매개변수 `price`에, 두 번째 인수 `3`은 두 번째 매개변수 `count`에 들어갑니다. 이렇게 **위치(순서)로 짝을 짓는** 인수를 위치 인수(positional argument)라고 부릅니다. 이름을 붙여 넘기는 방법, 기본값을 주는 방법은 다음 레슨 [인수 심화](./06-arguments)에서 배웁니다.

이 예제는 함수 안에서 **다른 함수를 부를 수 있다**는 것도 보여 줍니다. `order_total`은 소계를 계산한 뒤 `add_tax`에게 부가세 계산을 맡깁니다. 작은 함수를 만들어 두고 큰 함수가 그것을 조합하는 방식이 실무 코드의 기본 모양입니다.

```mermaid
flowchart LR
  main["print(order_total(4500, 3))"] -->|"price=4500, count=3"| ot["order_total<br/>subtotal = 13500"]
  ot -->|"price=13500"| at["add_tax<br/>int(13500 * 1.1)"]
  at -->|"return 14850"| ot
  ot -->|"return 14850"| main
```

호출은 안쪽으로 들어갔다가, `return`으로 값을 들고 바깥으로 되돌아 나옵니다. `add_tax`가 돌려준 `14850`을 `order_total`이 그대로 다시 돌려주고, 맨 바깥의 `print`가 그것을 찍습니다.

### return: 결과를 돌려주기

`greet`처럼 화면에 찍기만 하는 함수도 있지만, 대부분의 함수는 **계산한 결과를 돌려줍니다.** 돌려줄 때 `return`을 씁니다.

```python
# add_tax.py
def add_tax(price):
    return int(price * 1.1)


total = add_tax(4500)
print(total)
print(add_tax(5000) + add_tax(3000))
```

```text
4950
8800
```

`return 값`을 만나면 함수는 **그 자리에서 끝나고**, 호출한 자리가 그 값으로 바뀝니다. `total = add_tax(4500)`은 결국 `total = 4950`과 같아집니다. 돌려받은 값은 변수에 담을 수도 있고, `add_tax(5000) + add_tax(3000)`처럼 곧바로 계산에 쓸 수도 있습니다.

REPL에서 함수를 만들고 불러 보면 돌려받은 값이 바로 보입니다.

```python
>>> def add_tax(price):
...     return int(price * 1.1)
...
>>> add_tax(4500)
4950
>>> type(add_tax)
<class 'function'>
>>> x = add_tax(1000)
>>> x
1100
>>> add_tax(add_tax(1000))
1210
```

- `type(add_tax)`가 `<class 'function'>`인 것에서 보듯, 함수도 숫자·문자열처럼 **값**입니다. 이름 `add_tax`에 함수 값이 붙어 있습니다.
- `add_tax(add_tax(1000))`처럼 함수의 결과를 다시 함수에 넣을 수 있습니다. 안쪽 `add_tax(1000)`이 먼저 `1100`이 되고, 바깥이 `add_tax(1100)`을 계산합니다.

::: info 부가세 계산의 int()와 실수 오차
`1000 * 1.1`은 컴퓨터 안에서 `1100.0000000000002`처럼 아주 조금 어긋난 실수가 됩니다([자료형](../part1-basics/02-types)에서 본 float 오차). `int()`는 소수점 아래를 버리므로 여기서는 `1100`이 나오지만, 금액 계산을 정확히 해야 하는 실무에서는 `price * 11 // 10`처럼 정수로만 계산하거나 `decimal` 모듈을 씁니다. 이 레슨은 함수 모양에 집중하려고 짧은 식을 씁니다.
:::

### print와 return은 다릅니다

입문자가 가장 많이 헷갈리는 부분입니다. 두 함수를 비교해 봅니다.

```python
# print_vs_return.py
def show_double(n):
    print(n * 2)


def get_double(n):
    return n * 2


a = show_double(10)
b = get_double(10)
print("a =", a)
print("b =", b)
```

```text
20
a = None
b = 20
```

- `show_double(10)`은 **화면에 20을 찍었을 뿐**, 돌려준 값이 없습니다. 그래서 `a`에는 `None`이 담깁니다. 첫 줄의 `20`은 `a = show_double(10)`을 실행하는 도중 함수 안의 `print`가 찍은 것입니다.
- `get_double(10)`은 화면에는 아무것도 찍지 않고, **20이라는 값을 돌려줬습니다.** 그래서 `b`에 20이 담깁니다.

| | `print` | `return` |
|---|---|---|
| 하는 일 | 사람이 보도록 화면에 글자를 찍음 | 호출한 코드에게 값을 넘겨줌 |
| 결과를 변수에 담기 | 안 됨(`None`이 담김) | 됨 |
| 결과로 계속 계산하기 | 안 됨 | 됨 |
| 함수가 끝나는가 | 아니요, 다음 줄로 계속 | 예, 그 자리에서 끝남 |

REPL에서는 둘의 차이가 더 헷갈립니다. REPL이 돌려받은 값도 화면에 보여 주기 때문입니다.

```python
>>> def show_double(n):
...     print(n * 2)
...
>>> show_double(10)
20
>>> result = show_double(10)
20
>>> print(result)
None
```

`show_double(10)`의 `20`은 함수 안의 `print`가 찍은 것이지 돌려받은 값이 아닙니다. `result`를 찍어 보면 `None`입니다.

::: tip 어느 쪽을 써야 하나요?
**계산하는 함수는 `return`으로 값을 돌려주고, 출력은 함수를 부른 쪽에서 합니다.** 이렇게 나눠 두면 같은 계산 결과를 화면에 찍든, 파일에 쓰든, 다른 계산에 쓰든 마음대로 할 수 있습니다. 함수 안에서 `print`만 하면 그 결과는 화면으로 흘러가 버리고 다시 쓸 수 없습니다.
:::

### return을 만나면 함수는 바로 끝납니다

`return`은 값을 돌려주는 동시에 **함수를 끝내는** 명령입니다. 이 성질을 이용하면 조건에 따라 일찍 빠져나올 수 있습니다.

```python
# early_return.py
def grade(score):
    if score < 0 or score > 100:
        return "잘못된 점수"
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    return "C"


print(grade(95))
print(grade(85))
print(grade(42))
print(grade(120))
```

```text
A
B
C
잘못된 점수
```

- `grade(95)`: 첫 `if`는 거짓, 두 번째 `if score >= 90`이 참이라 `"A"`를 돌려주고 **끝납니다.** 아래의 `score >= 80` 검사는 실행되지 않습니다. 그래서 `elif`를 쓰지 않아도 순서대로 하나만 걸립니다.
- `grade(120)`: 맨 처음 검사에서 걸러져 `"잘못된 점수"`를 돌려줍니다.
- 잘못된 입력을 함수 맨 앞에서 먼저 걸러 내고 일찍 `return`하는 방식을 **조기 반환(early return)** 이라고 합니다. 들여쓰기가 깊어지지 않아 읽기 좋습니다.

`return` 아래에 코드를 써 두면 그 줄은 영영 실행되지 않습니다.

```python
# after_return.py
def check(n):
    return n * 2
    print("이 줄은 실행되지 않습니다.")


print(check(3))
```

```text
6
```

오류는 나지 않지만 `print`는 한 번도 실행되지 않았습니다. 이런 코드를 "도달할 수 없는 코드(unreachable code)"라고 부르며, 대개 실수입니다.

### return이 없으면 None을 돌려줍니다

모든 함수는 무언가를 돌려줍니다. `return`을 쓰지 않았거나, `return` 뒤에 값을 쓰지 않으면 `None`(값이 없음을 뜻하는 특별한 값, [자료형](../part1-basics/02-types)에서 배움)을 돌려줍니다.

```python
# none_return.py
def no_return():
    x = 1 + 1


def bare_return():
    return


r1 = no_return()
r2 = bare_return()
print(r1, r2)
print(r1 is None)
```

```text
None None
True
```

- `no_return`: 본문을 끝까지 실행하고 끝났습니다. `return`이 없으므로 `None`.
- `bare_return`: `return`만 있고 값이 없습니다. 이것도 `None`. 값 없는 `return`은 "여기서 함수를 끝낸다"는 뜻으로만 씁니다.
- 어떤 값이 `None`인지 검사할 때는 `== None` 대신 `is None`을 씁니다. `is`는 "같은 객체인가"를 묻는 연산자로, [변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 자세히 다룹니다.

`None`은 "찾지 못했다", "해당 없음"을 알릴 때 일부러 쓰기도 합니다.

```python
# find_price.py
def find_price(menu_name):
    if menu_name == "아메리카노":
        return 4500
    if menu_name == "카페라테":
        return 5000


price = find_price("녹차")
print(price)
if price is None:
    print("메뉴에 없습니다.")
```

```text
None
메뉴에 없습니다.
```

`"녹차"`는 두 `if`에 모두 걸리지 않아 함수 끝까지 내려가고, `return`이 없으니 `None`이 돌아옵니다. 부른 쪽은 `price is None`으로 "못 찾음"을 알아챕니다.

::: warning 일부 경로에서만 return하는 함수
위 `find_price`처럼 어떤 경우엔 숫자를, 어떤 경우엔 `None`을 돌려주는 함수를 쓸 때는 **부른 쪽에서 반드시 `None`을 검사**해야 합니다. 검사 없이 `find_price("녹차") + 500`을 계산하면 아래 "자주 하는 실수"의 `NoneType` 오류가 납니다. 의도적으로 `None`을 돌려줄 때는 마지막 줄에 `return None`을 적어 두면 읽는 사람이 "깜빡한 게 아니라 일부러구나"를 알 수 있습니다.
:::

### pass: 아직 비워 둔 함수

함수 이름과 모양만 먼저 정해 두고 본문은 나중에 쓰고 싶을 때가 있습니다. 그런데 본문을 아예 비우면 `IndentationError`가 납니다. 이때 "아무것도 하지 않음"을 뜻하는 `pass`를 씁니다.

```python
# pass_demo.py
def send_coupon(name):
    pass


print(send_coupon("김하나"))
```

```text
None
```

`pass`는 자리만 채우는 문장입니다. 함수는 아무 일도 하지 않고 `None`을 돌려줍니다. `if`, `for`, `while` 블록에서도 같은 목적으로 쓸 수 있습니다.

### docstring: 함수 설명서

함수 본문 **첫 줄에 쓴 문자열**은 특별한 대접을 받습니다. 이것을 docstring(documentation string, 문서 문자열)이라고 부르고, 함수가 무슨 일을 하는지 적어 둡니다. 여러 줄을 쓸 수 있도록 보통 큰따옴표 세 개(`"""`)로 감쌉니다.

```python
# docstring_demo.py
def add_tax(price):
    """가격에 부가세 10%를 더한 금액을 정수로 돌려줍니다.

    price: 부가세가 빠진 가격(원)
    """
    return int(price * 1.1)


print(add_tax.__doc__)
help(add_tax)
```

```text
가격에 부가세 10%를 더한 금액을 정수로 돌려줍니다.

price: 부가세가 빠진 가격(원)

Help on function add_tax in module __main__:

add_tax(price)
    가격에 부가세 10%를 더한 금액을 정수로 돌려줍니다.

    price: 부가세가 빠진 가격(원)

```

- docstring은 함수의 `__doc__` 속성(attribute, 객체에 딸린 값)에 저장됩니다.
- `help(함수)`는 docstring을 보기 좋게 보여 줍니다. REPL에서 `help(print)`, `help(len)`처럼 내장 함수의 설명도 같은 방법으로 볼 수 있습니다(REPL에서는 화면이 넘어가는 페이지 보기로 열리며, `q`를 눌러 닫습니다).
- 출력의 `in module __main__`은 "지금 직접 실행한 파일에 있는 함수"라는 뜻입니다. `__main__`은 [실행 진입점과 패키지 구조](../part5-modules/02-main-package)에서 배웁니다.
- VS Code에서는 함수 이름에 마우스를 올리면 docstring이 말풍선으로 뜹니다. 동료(그리고 몇 달 뒤의 나)가 코드를 읽지 않고도 함수를 쓸 수 있게 해 주는 것이 docstring의 목적입니다.

docstring 작성 요령은 다음과 같습니다.

- 첫 줄은 **한 문장 요약**입니다. "~를 돌려줍니다", "~를 출력합니다"처럼 무엇을 하는지 씁니다.
- 더 쓸 말이 있으면 빈 줄 하나를 두고 매개변수, 돌려주는 값, 주의할 점을 적습니다.
- 코드를 그대로 말로 옮긴 설명("price에 1.1을 곱함")보다 **왜, 무엇을** 하는지("부가세 포함 금액")를 적습니다.

### 여러 값을 돌려주기(맛보기)

`return` 뒤에 값을 쉼표로 나열하면 여러 값을 한 번에 돌려줄 수 있습니다.

```python
# min_max.py
def min_max(prices):
    low = prices[0]
    high = prices[0]
    for p in prices:
        if p < low:
            low = p
        if p > high:
            high = p
    return low, high


result = min_max([4500, 5000, 3000, 6500])
print(result)
cheap, expensive = min_max([4500, 5000, 3000, 6500])
print(f"가장 싼 메뉴 {cheap}원, 가장 비싼 메뉴 {expensive}원")
```

```text
(3000, 6500)
가장 싼 메뉴 3000원, 가장 비싼 메뉴 6500원
```

- 실제로는 두 값을 묶은 **튜플(tuple)** `(3000, 6500)` 하나를 돌려준 것입니다. 괄호로 둘러싸인 출력이 튜플의 모양입니다.
- `cheap, expensive = ...`처럼 왼쪽에 변수를 같은 개수만큼 쓰면 튜플이 풀려서 하나씩 담깁니다. 이것을 **언패킹(unpacking)** 이라고 합니다.
- `[4500, 5000, ...]`는 여러 값을 담는 리스트(list)입니다. 리스트는 [리스트](../part3-collections/01-list)에서, 튜플과 언패킹은 [튜플과 언패킹](../part3-collections/02-tuple-unpacking)에서 제대로 배웁니다. 여기서는 "쉼표로 여러 값을 돌려주고, 받을 때 쉼표로 나눠 받는다" 정도만 기억합니다.
- 실제 코드에서는 내장 함수 `min()`, `max()`가 이 일을 해 줍니다. 위 함수는 `return` 연습용입니다.

### 함수 이름 짓기와 크기

좋은 함수를 만드는 습관 몇 가지를 정리합니다.

- **한 함수는 한 가지 일**을 합니다. "가격 계산하고, 영수증 찍고, 파일에 저장하는" 함수보다 세 함수로 나누는 편이 고치고 시험하기 쉽습니다.
- **이름에 하는 일을 드러냅니다.** `calc()`, `do_it()`보다 `add_tax()`, `print_receipt()`가 낫습니다. 참/거짓을 돌려주는 함수는 `is_even()`, `has_stock()`처럼 `is_`/`has_`로 시작하면 `if is_even(n):`처럼 문장처럼 읽힙니다.
- **내장 함수 이름을 덮어쓰지 않습니다.** `def print():`, `def len():`, `def sum():`처럼 정의하면 원래 내장 함수를 그 파일에서 쓸 수 없게 됩니다.
- 함수 본문이 화면 한 쪽(대략 30~50줄)을 넘어가면 나눌 곳이 없는지 살펴봅니다.

## 자주 하는 실수

### 1. 정의하기 전에 호출했다

```python
# call_before_def.py
greet("김하나")


def greet(name):
    print(f"{name}님 안녕하세요.")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\call_before_def.py", line 2, in <module>
    greet("김하나")
    ^^^^^
NameError: name 'greet' is not defined
```

**원인**: Python은 위에서 아래로 실행합니다. 2번 줄을 실행하는 시점에는 아직 `def greet`를 읽지 않았으므로 `greet`라는 이름이 없습니다.

**해결**: `def`를 호출보다 위에 둡니다. 보통 파일 위쪽에 함수 정의를 모아 두고, 맨 아래에서 호출합니다. 단, 함수 **본문 안에서** 다른 함수를 부르는 것은 정의 순서와 상관없습니다. 본문은 호출될 때 실행되기 때문입니다.

### 2. 인수 개수가 맞지 않는다

인수를 빠뜨린 경우입니다.

```python
# missing_arg.py
def add_tax(price):
    return int(price * 1.1)


print(add_tax())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\missing_arg.py", line 6, in <module>
    print(add_tax())
          ~~~~~~~^^
TypeError: add_tax() missing 1 required positional argument: 'price'
```

인수를 너무 많이 넣은 경우입니다.

```python
# too_many_arg.py
def add_tax(price):
    return int(price * 1.1)


print(add_tax(4500, 5000))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\too_many_arg.py", line 6, in <module>
    print(add_tax(4500, 5000))
          ~~~~~~~^^^^^^^^^^^^
TypeError: add_tax() takes 1 positional argument but 2 were given
```

**원인**: 매개변수가 하나(`price`)인데 인수를 0개 또는 2개 넣었습니다. 오류 메시지에 함수 이름, 빠진 매개변수 이름(`'price'`), 받는 개수와 받은 개수(`takes 1 ... but 2 were given`)가 그대로 적혀 있습니다.

**해결**: `def` 줄을 보고 매개변수 개수만큼 인수를 넣습니다. 인수를 생략할 수 있게 하려면 다음 레슨의 **기본값**을 씁니다. 여러 값을 한꺼번에 처리하고 싶었다면 함수를 두 번 부르거나 리스트로 넘깁니다.

### 3. return을 깜빡했다

```python
# forgot_return.py
def add_tax(price):
    int(price * 1.1)


total = add_tax(4500) + 500
print(total)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\forgot_return.py", line 6, in <module>
    total = add_tax(4500) + 500
            ~~~~~~~~~~~~~~^~~~~
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

**원인**: 함수 안에서 계산은 했지만 `return`이 없어 결과가 버려졌습니다. 함수는 `None`을 돌려줬고, `None + 500`을 계산하려다 오류가 났습니다. `'NoneType'`은 `None`의 자료형 이름입니다.

**해결**: 계산 결과 앞에 `return`을 붙입니다(`return int(price * 1.1)`). 오류 메시지에서 `NoneType`을 보면 **"어떤 함수가 값을 돌려주지 않았구나"** 를 먼저 의심합니다. `print`로 찍어 놓고 돌려줬다고 착각하는 경우도 같은 오류가 납니다.

### 4. 괄호를 빼먹고 함수 이름만 썼다

```python
# forgot_paren.py
def get_menu():
    return "아메리카노"


print(get_menu)
print(get_menu())
```

```text
<function get_menu at 0x000001F7E41C1440>
아메리카노
```

**원인**: `get_menu`는 함수 **그 자체**이고, `get_menu()`가 함수를 **호출한 결과**입니다. 괄호가 없으면 함수를 실행하지 않고 함수 객체를 그대로 찍습니다. `0x000001F7E41C1440`은 함수가 놓인 메모리 주소로, **실행할 때마다 달라집니다.**

**해결**: 호출하려면 매개변수가 없어도 괄호 `()`를 붙입니다. 출력에 `<function ... at 0x...>`가 보이면 괄호를 빠뜨린 것입니다. 이 실수는 오류가 나지 않아 더 찾기 어렵습니다.

### 5. 본문을 들여쓰지 않았다

```python
# indent_err.py
def greet(name):
print(f"{name}님 안녕하세요.")
```

```text
  File "C:\py-practice\indent_err.py", line 3
    print(f"{name}님 안녕하세요.")
    ^^^^^
IndentationError: expected an indented block after function definition on line 2
```

**원인**: `def` 줄 다음에는 들여쓴 본문이 와야 합니다. 들여쓰지 않으면 함수 본문이 비어 있는 것으로 보고 오류를 냅니다. 이 오류는 **실행하기 전**(문법 검사 단계)에 나므로 `Traceback` 줄 없이 바로 파일과 줄 번호가 나옵니다.

**해결**: 본문을 공백 4칸 들여씁니다. 본문을 아직 쓰지 않았다면 `pass`를 넣어 둡니다.

## 직접 해 보기

### 문제 1 ⭐ 인사 함수

매개변수 없이 호출하면 아래 두 줄을 찍는 함수 `open_message()`를 만들고 두 번 호출해 보세요.

```text
한빛 카페 영업을 시작합니다.
오늘도 좋은 하루 되세요!
```

::: details 정답 보기
```python
# q1.py
def open_message():
    print("한빛 카페 영업을 시작합니다.")
    print("오늘도 좋은 하루 되세요!")


open_message()
open_message()
```

```text
한빛 카페 영업을 시작합니다.
오늘도 좋은 하루 되세요!
한빛 카페 영업을 시작합니다.
오늘도 좋은 하루 되세요!
```

정의 한 번, 호출 두 번이므로 두 줄이 두 번 나옵니다.
:::

### 문제 2 ⭐ 제곱 함수

숫자 하나를 받아 제곱한 값을 **돌려주는** 함수 `square(n)`을 만들고, `square(3)`과 `square(12) + square(5)`를 출력해 보세요.

::: details 정답 보기
```python
# q2.py
def square(n):
    return n * n


print(square(3))
print(square(12) + square(5))
```

```text
9
169
```

`print`가 아니라 `return`으로 돌려줘야 `square(12) + square(5)`처럼 결과끼리 더할 수 있습니다.
:::

### 문제 3 ⭐⭐ 짝수 판별 함수

정수를 받아 짝수면 `True`, 홀수면 `False`를 돌려주는 `is_even(n)`을 만들고, `[3, 8, 15, 20]`의 각 수가 짝수인지 홀수인지 출력해 보세요.

::: details 정답 보기
```python
# q3.py
def is_even(n):
    return n % 2 == 0


for number in [3, 8, 15, 20]:
    if is_even(number):
        print(number, "짝수")
    else:
        print(number, "홀수")
```

```text
3 홀수
8 짝수
15 홀수
20 짝수
```

`n % 2 == 0`은 그 자체가 `True`나 `False`인 식이므로, `if ...: return True else: return False`라고 길게 쓸 필요 없이 식을 바로 돌려주면 됩니다.
:::

### 문제 4 ⭐⭐ 컵 크기별 가격

컵 크기 `"S"`, `"M"`, `"L"`을 받아 각각 4000, 4500, 5000을 돌려주고, 그 밖의 크기면 `None`을 돌려주는 `cup_price(size)`를 만드세요. docstring도 한 줄 적고, `"S"`, `"L"`, `"XL"`로 시험해 보세요.

::: details 정답 보기
```python
# q4.py
def cup_price(size):
    """컵 크기(S, M, L)에 따른 아메리카노 가격을 돌려줍니다. 모르는 크기면 None."""
    if size == "S":
        return 4000
    elif size == "M":
        return 4500
    elif size == "L":
        return 5000


for size in ["S", "L", "XL"]:
    price = cup_price(size)
    if price is None:
        print(f"{size}: 없는 크기입니다.")
    else:
        print(f"{size}: {price}원")
```

```text
S: 4000원
L: 5000원
XL: 없는 크기입니다.
```

`"XL"`은 어느 조건에도 맞지 않아 함수 끝에 도달하고, `return`이 없으므로 `None`이 돌아옵니다. 부른 쪽에서 `is None`으로 검사했습니다. 앞에서 배운 [match 문](./02-match)으로 써도 됩니다.
:::

### 문제 5 ⭐⭐⭐ 점수 요약

점수 리스트를 받아 **(평균, 최고점, 최저점)** 세 값을 돌려주는 `score_summary(scores)`를 만드세요. 내장 함수 `max()`, `min()`, `sum()`은 쓰지 말고 `for`로 직접 구합니다. `[88, 72, 95, 60]`으로 시험해 평균은 소수 첫째 자리까지 찍습니다.

::: details 정답 보기
```python
# q5.py
def score_summary(scores):
    """점수 리스트를 받아 (평균, 최고점, 최저점)을 돌려줍니다."""
    total = 0
    high = scores[0]
    low = scores[0]
    for s in scores:
        total += s
        if s > high:
            high = s
        if s < low:
            low = s
    average = total / len(scores)
    return average, high, low


avg, high, low = score_summary([88, 72, 95, 60])
print(f"평균 {avg:.1f}점, 최고 {high}점, 최저 {low}점")
```

```text
평균 78.8점, 최고 95점, 최저 60점
```

- 최고·최저의 시작값을 `0`이 아니라 **첫 번째 점수**로 잡았습니다. 최저점 시작값을 `0`으로 두면 모든 점수가 `0`보다 커서 최저점이 영영 `0`으로 남습니다.
- `return average, high, low`로 세 값을 튜플로 돌려주고, 받는 쪽에서 세 변수로 나눠 받았습니다.
- 빈 리스트를 넣으면 `scores[0]`에서 오류가 납니다. 이런 경우를 미리 막는 방법은 [예외 처리](../part4-files-errors/01-exceptions)에서 배웁니다.
:::

## 확인 퀴즈

1. 함수를 **정의**하는 키워드와, 정의한 함수를 **호출**하는 방법은 무엇인가요?
2. `def greet(name):`과 `greet("김하나")`에서 매개변수와 인수는 각각 무엇인가요?
3. 다음 코드의 출력은 무엇인가요?

   ```python
   def f(n):
       print(n + 1)

   x = f(1)
   print(x)
   ```

4. `return` 아래에 쓴 코드는 언제 실행되나요?
5. 함수 본문 첫 줄에 쓴 `"""..."""` 문자열을 무엇이라 부르고, 어떻게 볼 수 있나요?

::: details 정답 보기
1. `def 이름(매개변수):`로 정의하고, `이름(인수)`처럼 이름 뒤에 괄호를 붙여 호출합니다. 인수가 없어도 괄호는 써야 합니다.
2. 매개변수는 `name`(정의할 때의 빈칸), 인수는 `"김하나"`(호출할 때 넣은 실제 값)입니다.
3. 첫 줄에 `2`(함수 안의 `print`), 둘째 줄에 `None`(함수가 `return`하지 않아 `x`에 `None`이 담김)이 찍힙니다.
4. 실행되지 않습니다. `return`을 만나면 함수가 그 자리에서 끝나기 때문입니다.
5. docstring(문서 문자열)입니다. `help(함수)`나 `함수.__doc__`로 볼 수 있고, VS Code에서는 함수 이름에 마우스를 올리면 보입니다.
:::

## 정리

- 함수는 코드 묶음에 이름을 붙인 것입니다. 중복을 줄이고, 고칠 곳을 한 군데로 모으고, 프로그램을 읽기 쉽게 만듭니다.
- `def 이름(매개변수):`로 정의하고 `이름(인수)`로 호출합니다. 정의만으로는 실행되지 않습니다.
- `return 값`은 값을 돌려주고 함수를 즉시 끝냅니다. 돌려받은 값은 변수에 담거나 계산에 이어 쓸 수 있습니다.
- `print`는 화면에 찍을 뿐 값을 돌려주지 않습니다. 계산 함수는 `return`하고, 출력은 부른 쪽에서 합니다.
- `return`이 없거나 값 없이 `return`하면 `None`이 돌아옵니다. 오류에 `NoneType`이 보이면 `return` 누락을 의심합니다.
- 본문 첫 줄의 docstring으로 함수 설명을 남기고, `help()`로 봅니다.
- `return a, b`로 여러 값을 튜플로 돌려주고, `x, y = 함수()`로 나눠 받습니다.

## 다음 단계

[인수 심화: 기본값 · 키워드 · `*args` · `**kwargs`](./06-arguments)에서 인수를 생략할 수 있게 하는 기본값, 이름을 붙여 넘기는 키워드 인수, 개수가 정해지지 않은 인수를 받는 법을 배웁니다.
