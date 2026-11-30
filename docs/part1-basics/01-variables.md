---
title: 변수와 이름 짓기
---

# 변수와 이름 짓기

<LessonMeta level="입문" :minutes="35" prev="Part 0에서 Python을 설치하고, REPL과 파일로 코드를 실행하고, 트레이스백을 아래에서 위로 읽는 법을 익혔습니다." />

## 이번에 배울 것

- **변수**가 무엇인지: 값에 붙이는 **이름표**
- **대입문** `이름 = 값`의 뜻과, 수학의 등호와 다른 점
- 변수의 값을 **바꾸기**(재대입)와 자기 자신을 이용해 바꾸기(`total = total + 500`)
- 한 줄에 여러 변수 만들기: `a, b = 1, 2`, `a = b = 0`, 값 맞바꾸기 `a, b = b, a`
- **이름 규칙**(지키지 않으면 에러): 영문 · 숫자 · 밑줄, 숫자로 시작 금지, 대소문자 구별, **예약어** 금지
- **이름 관례**(지키면 읽기 좋음): `snake_case`, 상수는 `UPPER_CASE`, 의미 있는 이름
- `print`, `list` 같은 **내장 이름을 덮어쓰는** 실수
- `del`로 변수 지우기

## 먼저 알아 둘 것

- REPL을 열고(`python` 또는 `py`) 닫을 수 있어야 합니다([REPL 레슨](../part0-start/04-repl)).
- `NameError`가 무엇인지 알면 좋습니다([트레이스백 읽는 법](../part0-start/06-read-traceback)).

## 비유로 이해하기

변수는 **물건에 붙이는 이름표(라벨 스티커)** 입니다.

한빛 카페 진열대에 케이크가 있습니다. 케이크에 "오늘의 추천"이라는 스티커를 붙여 두면, 직원들은 "오늘의 추천 하나 주세요"라고 말할 수 있습니다. 내일 다른 케이크가 추천 메뉴가 되면 **스티커를 떼어 다른 케이크에 붙이면** 됩니다. 케이크 자체를 바꾸는 것이 아닙니다.

```python
today_pick = "치즈케이크"
today_pick = "티라미수"      # 스티커를 티라미수로 옮겨 붙임
```

- **값**(케이크): `"치즈케이크"`, `4500` 같은 실제 데이터
- **변수 이름**(스티커): `today_pick`, `price`
- **대입**(스티커 붙이기): `=`

한 케이크에 스티커를 여러 장 붙일 수도 있고(`best = today_pick`), 스티커를 떼어 버릴 수도 있습니다(`del`). 이 비유는 [변경 가능성과 복사](../part3-collections/08-mutability-copy) 레슨에서 다시 중요해집니다.

## 개념 설명

### 변수 만들기: 대입문

변수는 `이름 = 값` 모양의 **대입문(assignment statement)** 으로 만듭니다.

```python
>>> price = 4500
>>> price
4500
```

- `=`의 **오른쪽**(`4500`)을 먼저 계산하고, 그 값에 **왼쪽**의 이름(`price`)을 붙입니다.
- 대입문은 아무것도 출력하지 않습니다. REPL에서 `price`를 따로 쳐야 값이 보입니다.
- 다른 언어처럼 `int price = 4500;` 같은 **선언**이 필요 없습니다. 처음 대입하는 순간 변수가 생깁니다.

::: warning `=`는 "같다"가 아닙니다
수학에서 `x = 5`는 "x와 5는 같다"는 **사실**이지만, Python의 `=`는 "오른쪽 값에 왼쪽 이름을 붙여라"는 **명령**입니다. 그래서 `5 = x`처럼 거꾸로 쓰면 에러가 납니다. "같은지 비교"는 `==`(등호 두 개)로 하며, [연산자 레슨](./03-operators)에서 배웁니다.
:::

변수를 만든 뒤에는 값 대신 이름을 쓸 수 있습니다.

```python
# cart.py
# 한빛 마켓 장바구니 합계 계산
APPLE_PRICE = 1200      # 사과 1개 가격(원)
MILK_PRICE = 2800       # 우유 1개 가격(원)

apple_count = 3
milk_count = 2

apple_total = APPLE_PRICE * apple_count
milk_total = MILK_PRICE * milk_count
cart_total = apple_total + milk_total

print("사과:", apple_total, "원")
print("우유:", milk_total, "원")
print("합계:", cart_total, "원")
```

```text
사과: 3600 원
우유: 5600 원
합계: 9200 원
```

`1200 * 3 + 2800 * 2`라고 한 줄로 쓸 수도 있지만, 변수에 이름을 붙이면 **각 숫자가 무엇인지** 코드만 보고 알 수 있습니다. 사과 가격이 바뀌면 `APPLE_PRICE` 한 곳만 고치면 됩니다. 변수를 쓰는 진짜 이유는 이 두 가지, **읽기 쉬움**과 **고치기 쉬움**입니다.

### 값 바꾸기: 재대입

이미 있는 변수에 다시 대입하면 이름표가 새 값으로 옮겨 갑니다.

```python
>>> price = 4500
>>> price
4500
>>> price = 5000
>>> price
5000
>>> price = price + 500
>>> price
5500
```

`price = price + 500`은 수학으로는 말이 안 되지만 Python에서는 자연스럽습니다. 순서대로 보면 이렇습니다.

```mermaid
flowchart LR
  a["1 오른쪽 계산<br/>price + 500"] --> b["2 지금 price의 값 5000을 꺼냄<br/>5000 + 500 = 5500"]
  b --> c["3 왼쪽 이름 price를<br/>5500에 붙임"]
```

오른쪽 `price + 500`을 먼저 계산하는데, 이때의 `price`는 지금 값인 5000입니다. 계산 결과 5500에 `price`라는 이름표를 다시 붙입니다. 이 패턴은 합계를 누적하거나 재고를 줄일 때 계속 씁니다.

```python
# stock.py
stock = 20
stock = stock - 3
stock = stock - 5
stock = stock + 10
print("현재 재고:", stock)
```

```text
현재 재고: 22
```

`stock = stock - 3`은 [연산자 레슨](./03-operators)에서 배울 `stock -= 3`으로 줄여 쓸 수 있습니다.

### 변수는 값을 "가리킨다"

다른 변수에 대입하면 어떻게 될까요?

```python
>>> x = 10
>>> y = x
>>> x = 20
>>> y
10
```

`y = x`는 "`x`가 지금 붙어 있는 값(10)에 `y`라는 이름표도 붙여라"라는 뜻입니다. 그 뒤 `x`를 20으로 옮겨 붙여도 `y`는 여전히 10에 붙어 있습니다. `y`가 `x`를 따라다니는 것이 아닙니다.

```mermaid
flowchart LR
  subgraph s1["y = x 직후"]
    x1["x"] --> v10a["10"]
    y1["y"] --> v10a
  end
  subgraph s2["x = 20 이후"]
    x2["x"] --> v20["20"]
    y2["y"] --> v10b["10"]
  end
```

`y = x` 직후에는 두 이름표가 같은 값 10에 붙어 있습니다. `x = 20`을 하면 `x` 이름표만 20으로 옮겨 가고 `y`는 10에 그대로 남습니다.

::: info 리스트는 조금 다르게 보입니다
숫자 · 문자열처럼 **바뀌지 않는 값**은 위처럼 동작합니다. 그런데 나중에 배울 리스트처럼 **안의 내용을 바꿀 수 있는 값**은 이름표 두 개가 같은 리스트에 붙어 있으면, 한쪽에서 내용을 바꿨을 때 다른 쪽에서도 바뀐 것이 보입니다.

```python
>>> a = [1, 2]
>>> b = a
>>> b.append(3)
>>> a
[1, 2, 3]
```

이것은 [변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 자세히 다룹니다. 지금은 "변수는 값을 담는 상자가 아니라 값에 붙는 이름표"라는 그림만 기억합니다.
:::

### 한 줄에 여러 변수

쉼표로 여러 변수에 한꺼번에 대입할 수 있습니다.

```python
>>> menu, cups = "라테", 2
>>> menu
'라테'
>>> cups
2
```

왼쪽 이름의 개수와 오른쪽 값의 개수가 같아야 합니다. 이렇게 값을 나눠 담는 것을 **언패킹(unpacking)** 이라고 하며, [튜플과 언패킹](../part3-collections/02-tuple-unpacking)에서 자세히 배웁니다.

같은 값을 여러 변수에 붙일 때는 `=`를 이어 씁니다.

```python
>>> a = b = 0
>>> a, b
(0, 0)
```

REPL에서 `a, b`처럼 쉼표로 이어 치면 두 값을 괄호로 묶어(튜플) 한꺼번에 보여 줍니다.

**두 변수의 값 맞바꾸기**도 한 줄이면 됩니다. 다른 언어에서는 임시 변수가 필요하지만 Python은 이렇게 씁니다.

```python
# swap.py
morning = "김하나"
evening = "이두리"
print("오전:", morning, "/ 오후:", evening)
morning, evening = evening, morning
print("오전:", morning, "/ 오후:", evening)
```

```text
오전: 김하나 / 오후: 이두리
오전: 이두리 / 오후: 김하나
```

오른쪽 `evening, morning`이 먼저 계산되어 `("이두리", "김하나")`가 만들어진 뒤, 왼쪽 이름에 차례로 붙습니다.

### 변수 지우기: del

`del 이름`은 이름표를 떼어 버립니다. 지운 뒤에 그 이름을 쓰면 `NameError`가 납니다.

```python
# del_demo.py
coupon = "WELCOME10"
print(coupon)
del coupon
print(coupon)
```

```text
WELCOME10
Traceback (most recent call last):
  File "C:\py-practice\del_demo.py", line 5, in <module>
    print(coupon)
          ^^^^^^
NameError: name 'coupon' is not defined
```

실제 프로그램에서 변수를 `del`로 지울 일은 많지 않습니다. 함수가 끝나면 그 안의 변수는 저절로 정리되기 때문입니다([스코프 레슨](../part2-flow/07-scope)).

### 이름 규칙: 지키지 않으면 에러

변수 이름(정식으로는 **식별자, identifier**)에는 지켜야 할 규칙이 있습니다.

| 규칙 | 되는 예 | 안 되는 예 |
|---|---|---|
| 글자(영문 · 한글 등), 숫자, 밑줄(`_`)만 쓸 수 있음 | `menu_name`, `price2` | `my-name`, `my name`, `price$` |
| 숫자로 시작할 수 없음 | `place1`, `_1st` | `1st_place` |
| 대문자와 소문자를 구별함 | `Price`와 `price`는 다른 변수 | |
| **예약어**는 쓸 수 없음 | `class_name`, `if_ok` | `class`, `if`, `for` |

규칙을 어기면 **문법 에러**가 납니다. 실제로 쳐 봅니다.

```python
>>> 1st_place = "김하나"
  File "<python-input-0>", line 1
    1st_place = "김하나"
    ^
SyntaxError: invalid decimal literal
```

"잘못된 10진수 표기." Python은 숫자로 시작하는 것을 숫자로 읽으려 하는데 `1st`는 숫자가 아니라서 에러가 납니다.

```python
>>> my-name = "김하나"
  File "<python-input-1>", line 1
    my-name = "김하나"
    ^^^^^^^
SyntaxError: cannot assign to expression here. Maybe you meant '==' instead of '='?
```

하이픈(`-`)은 빼기 기호라서 Python은 `my - name`이라는 **계산식**으로 읽습니다. "계산식에는 대입할 수 없다"는 에러입니다. 단어를 이을 때는 밑줄을 씁니다(`my_name`).

```python
>>> my name = "김하나"
  File "<python-input-3>", line 1
    my name = "김하나"
       ^^^^
SyntaxError: invalid syntax
```

이름 안에 공백을 넣을 수 없습니다.

대소문자를 구별하므로 아래 두 변수는 완전히 다릅니다.

```python
>>> Price = 4500
>>> price = 5000
>>> Price, price
(4500, 5000)
```

### 예약어(키워드)

**예약어(reserved word, keyword)** 는 Python 문법에 쓰려고 미리 정해 둔 단어라서 변수 이름으로 쓸 수 없습니다. `keyword` 모듈로 목록을 볼 수 있습니다.

```python
>>> import keyword
>>> keyword.kwlist
['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield']
>>> len(keyword.kwlist)
35
```

Python 3.13에는 예약어가 35개 있습니다. 외울 필요는 없습니다. 이 위키를 따라가다 보면 모두 한 번씩 문법으로 만나게 되고, VS Code에서는 예약어가 다른 색으로 칠해져서 바로 알아볼 수 있습니다.

```python
>>> class = "A반"
  File "<python-input-2>", line 1
    class = "A반"
          ^
SyntaxError: invalid syntax
```

`class`는 클래스를 만드는 예약어라서 이름으로 쓸 수 없습니다. 꼭 그 단어를 쓰고 싶으면 `class_name`이나 `klass`처럼 바꾸거나, 관례대로 끝에 밑줄을 붙여 `class_`라고 씁니다.

어떤 단어가 예약어인지 확인할 수도 있습니다.

```python
>>> keyword.iskeyword("class")
True
>>> keyword.iskeyword("print")
False
```

`print`는 예약어가 아닙니다. 그래서 변수 이름으로 쓸 수는 있지만, 아래 "내장 이름 덮어쓰기"에서 보듯 **쓰면 안 됩니다.**

::: info 소프트 키워드
`match`, `case`, `type`, `_`는 **소프트 키워드(soft keyword)** 입니다. 특정 문법 안에서만 예약어처럼 동작하고, 다른 곳에서는 변수 이름으로 쓸 수 있습니다. `match` · `case`는 3.10부터([match 문 레슨](../part2-flow/02-match)), `type`은 3.12부터 소프트 키워드가 되었습니다.

```python
>>> keyword.softkwlist
['_', 'case', 'match', 'type']
```
:::

### 한글 변수 이름

Python 3는 한글로도 변수 이름을 지을 수 있습니다.

```python
>>> 가격 = 4500
>>> 가격 * 2
9000
```

동작은 하지만 **권하지 않습니다.** 한글과 영문 입력을 계속 전환해야 해서 오타가 늘고, 다른 나라 개발자와 협업하거나 오래된 도구를 쓸 때 문제가 될 수 있으며, Python 커뮤니티의 관례도 영문 이름입니다. 대신 주석과 출력 문자열에는 한글을 마음껏 씁니다.

### 이름 관례: 지키면 읽기 좋음

규칙은 아니지만 Python 개발자들이 함께 지키는 **관례(convention)** 가 있습니다. Python 공식 스타일 지침인 **PEP 8**에 정리되어 있으며, [코드 스타일 레슨](../part9-tools/03-ruff)에서 자동으로 검사하는 법을 배웁니다.

| 대상 | 관례 | 예 |
|---|---|---|
| 변수 · 함수 | `snake_case`: 소문자, 단어 사이에 밑줄 | `menu_name`, `total_price` |
| 상수(바꾸지 않을 값) | `UPPER_CASE`: 대문자, 단어 사이에 밑줄 | `MAX_CUPS`, `TAX_RATE` |
| 클래스 | `PascalCase`: 단어 첫 글자 대문자 | `MenuItem`, `CafeOrder` |
| 내부용 이름 | 앞에 밑줄 하나 | `_cache` |

- `snake_case`는 단어 사이의 밑줄이 뱀처럼 바닥을 기어가는 모양이라 붙은 이름입니다. Java · JavaScript에서 쓰는 `menuName`(camelCase)은 Python에서는 변수 이름으로 쓰지 않습니다.
- **상수(constant)**: Python에는 "절대 바꿀 수 없는 변수"를 만드는 문법이 없습니다. 대신 이름을 모두 대문자로 지어서 "이 값은 바꾸지 마세요"라고 **약속**합니다. `MAX_CUPS = 10`이라고 써도 `MAX_CUPS = 20`으로 바꾸는 것은 막히지 않습니다.

```python
>>> MAX_CUPS = 10
>>> MAX_CUPS
10
```

**좋은 이름 짓기 요령**

| 나쁜 이름 | 좋은 이름 | 이유 |
|---|---|---|
| `a`, `b`, `x1` | `price`, `cups` | 이름만 보고 무엇인지 알 수 있어야 합니다. |
| `data`, `temp`, `value` | `order_list`, `today_sales` | 너무 일반적인 이름은 무엇을 담는지 알려 주지 않습니다. |
| `ttl_prc` | `total_price` | 줄임말은 쓴 사람만 압니다. |
| `l`, `O`, `I` | `line`, `order` | 숫자 1, 0과 헷갈립니다(PEP 8도 피하라고 권합니다). |
| `price_list`(실제로는 숫자 하나) | `price` | 이름과 내용이 다르면 읽는 사람을 속입니다. |

반복문의 순번처럼 아주 짧게 쓰고 버리는 변수는 `i`, `n` 같은 한 글자 이름도 관례적으로 씁니다([for 반복 레슨](../part2-flow/04-for-range)).

### 내장 이름 덮어쓰기

`print`, `len`, `list`, `str`, `input`, `max`, `sum` 같은 이름은 Python이 미리 만들어 둔 **내장 함수(built-in function)** 의 이름입니다. 예약어가 아니라서 변수 이름으로 쓸 수 있는데, 그러면 원래 기능을 **가려 버립니다.**

```python
>>> print = "출력"
>>> print("안녕")
Traceback (most recent call last):
  File "<python-input-1>", line 1, in <module>
    print("안녕")
    ~~~~~^^^^^^^^
TypeError: 'str' object is not callable
```

`print = "출력"`으로 `print`라는 이름표를 문자열 `"출력"`에 옮겨 붙였습니다. 그다음 `print("안녕")`은 "문자열 `"출력"`을 함수처럼 불러라"가 되어 "`str` 객체는 부를 수 없다(not callable)"는 에러가 납니다. REPL을 다시 시작하면 원래대로 돌아옵니다.

파일에서도 마찬가지입니다.

```python
# shadow.py
list = ["아메리카노", "라테"]
print(list)
numbers = list(range(3))
```

```text
['아메리카노', '라테']
Traceback (most recent call last):
  File "C:\py-practice\shadow.py", line 4, in <module>
    numbers = list(range(3))
TypeError: 'list' object is not callable
```

변수 이름을 `list`로 지었더니 4번째 줄에서 리스트를 만드는 `list()` 함수를 쓸 수 없게 되었습니다. `menu_list`, `menus`처럼 다른 이름을 씁니다. 자주 덮어쓰는 이름은 `list`, `dict`, `str`, `input`, `sum`, `max`, `min`, `id`, `type`입니다. 전체 목록은 [내장 함수 표](../appendix/02-builtins)에 있습니다.

### 맛보기: 타입 힌트

변수 이름 뒤에 콜론과 자료형을 적어 "이 변수에는 이런 값을 담을 예정"이라고 표시할 수 있습니다. 이것을 **타입 힌트(type hint)** 라고 합니다(3.6부터).

```python
# hint.py
price: int = 4500
shop: str = "한빛 카페"
print(shop, price)
```

```text
한빛 카페 4500
```

타입 힌트는 **실행에 영향을 주지 않는 메모**입니다. VS Code나 검사 도구가 실수를 미리 찾는 데 씁니다. 지금은 이런 모양이 있다는 것만 알아 두고, [타입 힌트와 mypy](../part7-intermediate/04-type-hints)에서 자세히 배웁니다.

## 자주 하는 실수

### 실수 1: 만들기 전에 사용

```python
# before.py
print(total)
total = 14000
```

```text
Traceback (most recent call last):
  File "C:\py-practice\before.py", line 2, in <module>
    print(total)
          ^^^^^
NameError: name 'total' is not defined
```

- **원인**: Python은 위에서 아래로 실행합니다. 2번째 줄을 실행할 때는 아직 3번째 줄의 대입이 일어나지 않았습니다.
- **해결**: 대입문을 사용하는 줄보다 위로 옮깁니다.

### 실수 2: 하이픈 · 공백 · 숫자로 시작하는 이름

```python
>>> my-name = "김하나"
  File "<python-input-1>", line 1
    my-name = "김하나"
    ^^^^^^^
SyntaxError: cannot assign to expression here. Maybe you meant '==' instead of '='?
```

- **원인**: `-`는 빼기 연산자라서 `my - name`이라는 계산식으로 읽혔습니다. 공백이 들어가거나(`my name`) 숫자로 시작하는 이름(`1st_place`)도 `SyntaxError`가 납니다.
- **해결**: 단어는 밑줄로 잇고(`my_name`), 숫자는 뒤에 붙입니다(`place1`, `first_place`).

### 실수 3: 내장 이름을 변수로 씀

```python
>>> print = "출력"
>>> print("안녕")
Traceback (most recent call last):
  File "<python-input-1>", line 1, in <module>
    print("안녕")
    ~~~~~^^^^^^^^
TypeError: 'str' object is not callable
```

- **원인**: `print`라는 이름이 내장 함수 대신 문자열을 가리키게 되었습니다.
- **해결**: REPL이라면 `del print`로 내 변수를 지우면 내장 함수가 다시 보입니다(REPL을 다시 시작해도 됩니다). 파일이라면 변수 이름을 바꿉니다. `'xxx' object is not callable`이라는 에러를 보면 "함수 이름을 변수로 덮어쓰지 않았나?"를 먼저 의심합니다.

### 실수 4: 언패킹할 때 개수가 맞지 않음

```python
# unpack_err.py
menu, price = "아메리카노", 4500, "HOT"
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unpack_err.py", line 2, in <module>
    menu, price = "아메리카노", 4500, "HOT"
    ^^^^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

- **원인**: "풀어 담을 값이 너무 많다(2개를 기대함)." 이름은 2개인데 값이 3개입니다. 반대로 값이 모자라면 `not enough values to unpack`이 납니다.
- **해결**: 이름과 값의 개수를 맞춥니다(`menu, price, temp = "아메리카노", 4500, "HOT"`).

### 실수 5: 대소문자를 다르게 씀

- **증상**: `Price = 4500`으로 만들고 `print(price)`를 했더니 `NameError: name 'price' is not defined. Did you mean: 'Price'?`가 납니다.
- **원인**: Python은 `Price`와 `price`를 다른 이름으로 봅니다.
- **해결**: 변수 이름은 관례대로 **모두 소문자**(`price`)로 통일하면 이런 실수가 줄어듭니다.

## 직접 해 보기

### 문제 1 ⭐ 이름 규칙 판별

다음 중 변수 이름으로 쓸 수 **없는** 것을 모두 고르고 이유를 말해 보세요.

`total_price`, `2nd_menu`, `menu-name`, `_count`, `for`, `Price`, `cafe name`, `price2`

::: details 정답 보기
쓸 수 없는 것:

- `2nd_menu`: 숫자로 시작합니다.
- `menu-name`: 하이픈(`-`)은 쓸 수 없습니다(빼기로 읽힘).
- `for`: 예약어입니다.
- `cafe name`: 공백이 들어 있습니다.

`_count`, `Price`, `price2`, `total_price`는 쓸 수 있습니다. 다만 `Price`는 관례상 클래스 이름 모양이라 변수라면 `price`가 더 좋습니다.
:::

### 문제 2 ⭐ 재고 계산

`stock = 50`에서 시작해 오전에 12개 판매, 오후에 7개 판매, 저녁에 20개 입고된 뒤의 재고를 출력하는 프로그램 `stock2.py`를 써 보세요. 매번 `stock = stock ...` 모양으로 바꿉니다.

::: details 정답 보기
```python
# stock2.py
stock = 50
stock = stock - 12
stock = stock - 7
stock = stock + 20
print("저녁 재고:", stock)
```

```text
저녁 재고: 51
```
:::

### 문제 3 ⭐⭐ 이름 고치기

다음 코드는 동작하지만 이름이 나쁩니다. PEP 8 관례와 "좋은 이름 짓기 요령"에 맞게 이름을 바꿔 다시 써 보세요(출력은 그대로).

```python
# bad_names.py
a = 5000
B = 3
TotalPrice = a * B
print("합계:", TotalPrice, "원")
```

::: details 정답 보기
```python
# good_names.py
latte_price = 5000
cups = 3
total_price = latte_price * cups
print("합계:", total_price, "원")
```

```text
합계: 15000 원
```

`a`, `B`는 무엇인지 알 수 없고, `TotalPrice`는 클래스 이름 모양입니다. 라테 가격이 바뀌지 않는 값이라면 `LATTE_PRICE`처럼 상수 이름으로 써도 좋습니다.
:::

### 문제 4 ⭐⭐ 값 맞바꾸기

`first = "김하나"`, `second = "이두리"`일 때 한 줄로 두 값을 맞바꾸고 출력해 보세요. 그다음, 같은 일을 **임시 변수 `temp`를 써서** 세 줄로 해 보세요.

::: details 정답 보기
```python
# swap2.py
first = "김하나"
second = "이두리"

first, second = second, first
print(first, second)

temp = first
first = second
second = temp
print(first, second)
```

```text
이두리 김하나
김하나 이두리
```

첫 번째 맞바꾸기로 순서가 바뀌고, 두 번째 맞바꾸기(임시 변수 방식)로 다시 원래 순서가 됩니다. Python에서는 한 줄 방식을 씁니다.
:::

### 문제 5 ⭐⭐⭐ 에러 세 개 고치기

다음 코드에는 에러가 세 개 있습니다. 한 번 실행할 때마다 에러 하나씩만 보이므로, 실행 → 읽기 → 고치기를 반복해서 모두 고쳐 보세요. 목표 출력은 `한빛 카페 아메리카노 2 잔: 9000 원`입니다.

```python
# fix_me.py
shop name = "한빛 카페"
menu = "아메리카노"
cups = 2
price = 4500
total = Price * cups
print(shop_name, menu, cups, "잔:", totl, "원")
```

::: details 정답 보기
첫 실행: 2번째 줄의 공백 때문에 `SyntaxError: invalid syntax`가 납니다. `shop_name`으로 고칩니다.

둘째 실행: 6번째 줄에서 `NameError: name 'Price' is not defined. Did you mean: 'price'?`가 납니다. `price`로 고칩니다.

셋째 실행: 7번째 줄에서 `NameError: name 'totl' is not defined. Did you mean: 'total'?`이 납니다. `total`로 고칩니다.

```python
# fix_me.py
shop_name = "한빛 카페"
menu = "아메리카노"
cups = 2
price = 4500
total = price * cups
print(shop_name, menu, cups, "잔:", total, "원")
```

```text
한빛 카페 아메리카노 2 잔: 9000 원
```

`print`가 값 사이에 공백을 넣으므로 `2 잔`으로 출력됩니다. 공백 없이 `2잔`으로 만드는 방법은 [f-string 레슨](./05-string-methods)에서 배웁니다.
:::

## 확인 퀴즈

1. `price = price + 500`은 어떤 순서로 실행되나요?
2. `x = 10`, `y = x`, `x = 20`을 차례로 실행하면 `y`의 값은 무엇인가요?
3. 변수 이름에 쓸 수 있는 글자 종류 세 가지와, 이름의 첫 글자로 쓸 수 없는 것은 무엇인가요?
4. Python 관례에서 상수 이름은 어떻게 쓰나요?
5. `TypeError: 'str' object is not callable`이 났다면 무엇을 먼저 의심해야 하나요?

::: details 정답 보기
1. 오른쪽 `price + 500`을 지금의 `price` 값으로 먼저 계산하고, 그 결과에 `price`라는 이름을 다시 붙입니다.
2. `10`. `y`는 `x`가 그때 가리키던 값(10)에 붙어 있고, `x`를 옮겨도 따라가지 않습니다.
3. 글자(영문 등), 숫자, 밑줄. 숫자로 시작할 수 없습니다.
4. 모두 대문자로, 단어 사이에 밑줄(`MAX_CUPS`).
5. 함수 이름(`print`, `input` 등)을 같은 이름의 변수로 덮어쓰지 않았는지 의심합니다.
:::

## 정리

- 변수는 값에 붙이는 **이름표**이고, `이름 = 값`(대입문)으로 만듭니다. `=`는 "같다"가 아니라 "오른쪽 값에 왼쪽 이름을 붙여라"입니다.
- 재대입하면 이름표가 새 값으로 옮겨 가고, `total = total + 500`처럼 자기 값을 이용해 바꿀 수 있습니다.
- `a, b = 1, 2`, `a = b = 0`, `a, b = b, a`로 여러 변수를 한 줄에 다룹니다.
- 이름 규칙: 글자 · 숫자 · 밑줄만, 숫자로 시작 금지, 대소문자 구별, 예약어(3.13 기준 35개) 금지.
- 관례: 변수는 `snake_case`, 상수는 `UPPER_CASE`, 이름만 보고 내용을 알 수 있게 짓습니다.
- `print`, `list`, `input` 같은 내장 이름은 변수로 쓰지 않습니다.

## 다음 단계

[자료형: int · float · str · bool · None](./02-types)에서 변수에 담는 값의 다섯 가지 기본 종류와, 종류를 확인하고 바꾸는 법을 배웁니다.
