---
title: '예외 처리: try · except · else · finally'
---

# 예외 처리: try · except · else · finally

<LessonMeta level="초급" :minutes="50" prev="list · tuple · dict · set을 고르고 컴프리헨션 · 정렬 · 복사로 데이터를 가공했습니다." />

## 이번에 배울 것

- **예외(exception)** 가 무엇이고, 예외가 나면 프로그램이 왜 멈추는지
- `try` / `except`로 예외를 잡아 프로그램을 계속 실행하는 법
- `else`와 `finally`가 각각 언제 실행되는지(실행 순서 그림 포함)
- 여러 종류의 예외를 따로 잡거나 한꺼번에 잡는 법
- `except ... as e`로 예외 객체를 받아 메시지 · 종류를 꺼내는 법
- 예외의 **계층 구조**: `BaseException` → `Exception` → `ValueError` …
- 맨 `except:`(아무 예외나 다 잡기)를 쓰면 안 되는 이유
- `traceback` 모듈로 예외를 잡으면서도 자세한 내용을 남기는 법

## 먼저 알아 둘 것

- 트레이스백(오류 메시지)을 아래에서 위로 읽는 법 → [에러 메시지(트레이스백) 읽는 법](../part0-start/06-read-traceback)
- `int("12")`처럼 문자열을 숫자로 바꾸는 형 변환 → [자료형](../part1-basics/02-types)
- `if` · `while` · `for` · 함수 정의(`def`) → [Part 2](../part2-flow/)
- 딕셔너리에서 없는 키를 찾으면 `KeyError`가 난다는 것 → [딕셔너리](../part3-collections/03-dict)

이 레슨의 모든 예제는 Python 3.13에서 실행했습니다. 실습 폴더는 `C:\py-practice`를 기준으로 적습니다.

## 비유로 이해하기

카페 계산대를 떠올려 봅니다. 손님이 "아메리카노 **세 잔**이요"라고 말했는데 계산원이 "세 잔은 숫자가 아니라서 계산할 수 없습니다"라며 그 자리에서 **가게 문을 닫아 버린다면** 어떨까요? 지금까지 우리가 만든 프로그램이 정확히 이렇게 동작했습니다. 예상하지 못한 값이 들어오면 트레이스백을 찍고 그대로 멈췄습니다.

실제 계산원은 이렇게 합니다.

| 계산대 | 파이썬 |
|---|---|
| 평소처럼 주문을 받아 계산해 본다 | `try:` 블록 |
| "세 잔"처럼 이상한 주문이면 "숫자로 다시 말씀해 주세요"라고 안내한다 | `except ValueError:` 블록 |
| 문제없이 계산되면 영수증을 출력한다 | `else:` 블록 |
| 계산이 됐든 안 됐든 다음 손님을 위해 계산대를 정리한다 | `finally:` 블록 |

**예외 처리**는 "문제가 생기면 어떻게 할지"를 미리 정해 두는 일입니다. 문제가 생겨도 가게(프로그램)는 문을 닫지 않고, 그 손님에게 맞는 안내를 한 뒤 다음 손님을 받습니다.

## 개념 설명

### 예외란 무엇인가요?

**예외(exception)** 는 "프로그램을 실행하는 도중에 생긴, 정상 흐름으로는 처리할 수 없는 상황"을 파이썬이 알려 주는 신호입니다. 문법이 틀려서 아예 실행조차 안 되는 `SyntaxError`와 달리, 예외는 **실행하는 도중에** 생깁니다.

```python
# order.py
price = 4500
count = int("세 잔")
print("합계:", price * count)
print("주문 완료")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\order.py", line 3, in <module>
    count = int("세 잔")
            ~~~^^^^^^^^^
ValueError: invalid literal for int() with base 10: '세 잔'
```

- 1번 줄 `price = 4500`은 실행됐습니다. 문법은 아무 문제가 없었습니다.
- 3번 줄에서 `int("세 잔")`이 "세 잔"을 10진수 정수로 바꿀 수 없어 `ValueError`라는 예외를 **일으켰습니다(raise)**.
- 아무도 이 예외를 **잡지(catch)** 않았기 때문에 파이썬은 트레이스백을 찍고 프로그램을 끝냈습니다. 그래서 4번 · 5번 줄의 `print`는 **실행되지 않았습니다.**

마지막 줄의 형식은 항상 `예외 이름: 설명`입니다. 여기서는 예외 이름이 `ValueError`, 설명이 "10진수 int()에 쓸 수 없는 글자: '세 잔'"입니다.

자주 만나는 예외를 표로 정리합니다. 지금 다 외울 필요는 없고, 트레이스백 마지막 줄에서 이 이름을 보면 "아, 그 상황이구나" 하고 떠올리면 됩니다.

| 예외 | 언제 나나요? | 예 |
|---|---|---|
| `ValueError` | 자료형은 맞는데 **값**이 이상할 때 | `int("세 잔")` |
| `TypeError` | 자료형 자체가 맞지 않을 때 | `"가격: " + 4500`, `int(None)` |
| `ZeroDivisionError` | 0으로 나눌 때 | `12000 // 0` |
| `KeyError` | 딕셔너리에 없는 키를 찾을 때 | `{"라떼": 5000}["녹차"]` |
| `IndexError` | 리스트 범위를 벗어난 위치를 찾을 때 | `[1, 2, 3][10]` |
| `NameError` | 정의하지 않은 이름(변수 · 함수)을 쓸 때 | 오타 `pirnt("hi")` |
| `AttributeError` | 객체에 없는 속성 · 메서드를 쓸 때 | `"abc".push("d")` |
| `FileNotFoundError` | 없는 파일을 열 때 | `open("없는파일.txt")` (03 레슨) |
| `KeyboardInterrupt` | 사용자가 Ctrl+C를 눌렀을 때 | 무한 반복 중 Ctrl+C |

### try와 except: 예외를 잡는 기본 모양

예외가 날 수 있는 코드를 `try:` 아래에 들여 쓰고, 그 예외가 났을 때 할 일을 `except 예외이름:` 아래에 씁니다.

```python
# order_safe.py
price = 4500
text = "세 잔"
try:
    count = int(text)
    print("합계:", price * count)
except ValueError:
    print(f"'{text}'은(는) 숫자가 아닙니다. 숫자로 다시 입력해 주세요.")
print("프로그램은 계속 실행됩니다.")
```

```text
'세 잔'은(는) 숫자가 아닙니다. 숫자로 다시 입력해 주세요.
프로그램은 계속 실행됩니다.
```

한 줄씩 따라가 봅니다.

1. `try:` 블록에 들어가 `int(text)`를 실행합니다.
2. `ValueError`가 나는 순간, `try` 블록의 **나머지 줄(합계 출력)은 건너뛰고** 바로 `except ValueError:` 블록으로 점프합니다.
3. 안내 문구를 출력합니다. 이것으로 예외는 "처리됨" 상태가 됩니다.
4. `try`/`except` 문 전체가 끝났으므로 그다음 줄 `print("프로그램은 계속 실행됩니다.")`가 실행됩니다.

`text`를 `"3"`으로 바꾸면 예외가 나지 않으므로 `except` 블록은 통째로 건너뛰고 "합계: 13500"이 찍힙니다.

::: tip 용어 정리
- **예외를 일으킨다(raise)**: 문제가 생겼다고 신호를 보내는 것. `int("세 잔")`이 안에서 하는 일입니다. 직접 일으키는 법은 [다음 레슨](./02-raise-custom)에서 배웁니다.
- **예외를 잡는다(catch, handle)**: 그 신호를 받아서 처리하는 것. `except`가 하는 일입니다.
- 아무도 잡지 않은 예외는 프로그램을 끝내고 트레이스백을 남깁니다. 이것을 "처리되지 않은 예외(unhandled exception)"라고 합니다.
:::

### else와 finally: 네 블록의 실행 순서

`try` 문에는 블록이 최대 네 개 붙습니다.

| 블록 | 언제 실행되나요? |
|---|---|
| `try:` | 항상 먼저 실행을 시도합니다 |
| `except 예외:` | `try`에서 **그 예외가 났을 때만** |
| `else:` | `try`가 예외 없이 **끝까지 성공했을 때만** |
| `finally:` | 예외가 났든 안 났든, 잡았든 못 잡았든 **항상 마지막에** |

```mermaid
flowchart TD
  t["try 블록 실행"] --> q{"예외가 났나요?"}
  q -->|"아니요"| el["else 블록"]
  q -->|"예, except와 종류가 맞음"| ex["except 블록"]
  q -->|"예, 맞는 except 없음"| fin2["finally 블록"]
  el --> fin["finally 블록"]
  ex --> fin
  fin --> next["try 문 다음 줄로 진행"]
  fin2 --> up["예외가 바깥으로 전달됨<br/>아무도 안 잡으면 프로그램 종료"]
```

`try`가 성공하면 `else` → `finally` 순서로, 예외가 나서 맞는 `except`가 있으면 `except` → `finally` 순서로 실행된 뒤 다음 줄로 넘어갑니다. 맞는 `except`가 없으면 `finally`만 실행되고 예외는 그대로 바깥으로 올라갑니다.

실제로 확인해 봅니다.

```python
# try_flow.py
def divide(total, people):
    print(f"--- {total}원을 {people}명이 나눕니다 ---")
    try:
        print("1) try 시작")
        share = total // people
        print("2) 계산 성공")
    except ZeroDivisionError:
        print("3) except: 0명으로는 나눌 수 없습니다")
    else:
        print(f"4) else: 한 사람당 {share}원")
    finally:
        print("5) finally: 항상 실행")

divide(12000, 3)
divide(12000, 0)
```

```text
--- 12000원을 3명이 나눕니다 ---
1) try 시작
2) 계산 성공
4) else: 한 사람당 4000원
5) finally: 항상 실행
--- 12000원을 0명이 나눕니다 ---
1) try 시작
3) except: 0명으로는 나눌 수 없습니다
5) finally: 항상 실행
```

- 3명일 때: 1 → 2 → 4 → 5. `except`(3)는 건너뜁니다.
- 0명일 때: 1 → 3 → 5. `12000 // 0`에서 예외가 나서 2는 실행되지 않고, `else`(4)도 건너뜁니다.

#### else는 왜 따로 있나요?

"계산 성공 뒤에 할 일은 `try` 블록 맨 끝에 써도 되지 않나요?"라는 질문이 자연스럽습니다. 차이는 **그 코드에서 난 예외까지 잡히느냐**입니다. `try` 블록 안에 넣은 코드에서 우연히 같은 종류의 예외가 나면, 원래 의도와 다른 `except`가 그것을 잡아 엉뚱한 안내를 합니다. `else`에 둔 코드는 `except`의 보호 범위 밖이므로 그 코드의 실수는 숨겨지지 않습니다.

규칙으로 정리하면 이렇습니다. **`try` 블록에는 예외가 날 것으로 예상하는 줄만 최소한으로 넣고, 성공했을 때 이어서 할 일은 `else`에 둡니다.**

#### finally는 언제 쓰나요?

`finally`는 "무슨 일이 있어도 반드시 해야 하는 마무리"를 둡니다. 파일 닫기, 네트워크 연결 끊기, 잠가 둔 자원 풀기 같은 일입니다. 파일은 [03 레슨](./03-file-io)의 `with` 문이 대신 닫아 주므로 실제로는 `finally`를 직접 쓸 일이 생각보다 적습니다. 그래도 `with`가 안에서 하는 일이 바로 이 `finally`라는 점을 알아 두면 좋습니다.

`finally`는 `try` 안에서 `return`으로 함수를 빠져나갈 때도 실행됩니다.

```python
# finally_return.py
def f():
    try:
        return "try의 return"
    finally:
        print("finally는 return 직전에도 실행됩니다")

print(f())
```

```text
finally는 return 직전에도 실행됩니다
try의 return
```

`return`을 만나 함수를 끝내려는 순간 `finally`가 먼저 실행되고, 그다음에 값이 호출한 쪽으로 돌아갑니다.

::: warning finally 안에서 return하지 마세요
`finally` 블록 안에 `return`을 쓰면 `try`에서 난 예외가 **조용히 사라집니다.** 오류가 났는데도 아무 일 없었던 것처럼 보이므로 찾기 아주 어려운 버그가 됩니다. Python 3.14부터는 `finally` 안의 `return` · `break` · `continue`에 대해 `SyntaxWarning`(문법 경고)을 띄웁니다(PEP 765). 이 위키의 기준 버전 3.13에서는 경고가 나오지 않으므로 더 조심해야 합니다.
:::

### 여러 종류의 예외 따로 잡기

`except`는 여러 개 이어 붙일 수 있습니다. 위에서부터 차례로 비교해서 **처음 맞는 하나만** 실행합니다.

```python
# multi_except.py
menu = {"아메리카노": 4500, "라떼": 5000}

def order(name, qty_text):
    try:
        price = menu[name]
        qty = int(qty_text)
        print(f"{name} {qty}잔 = {price * qty}원")
    except KeyError:
        print(f"메뉴에 없는 음료입니다: {name}")
    except ValueError:
        print(f"수량은 숫자로 입력해 주세요: {qty_text}")

order("라떼", "2")
order("녹차", "1")
order("아메리카노", "두")
```

```text
라떼 2잔 = 10000원
메뉴에 없는 음료입니다: 녹차
수량은 숫자로 입력해 주세요: 두
```

- `"녹차"`는 `menu["녹차"]`에서 `KeyError`가 나서 첫 번째 `except`로 갑니다.
- `"두"`는 `int("두")`에서 `ValueError`가 나서 두 번째 `except`로 갑니다.

원인별로 다른 안내를 할 수 있다는 것이 핵심입니다. "주문에 실패했습니다" 한 마디보다 "메뉴에 없는 음료"와 "수량은 숫자로"를 구별해 주는 편이 사용자에게 훨씬 친절합니다.

### 여러 예외를 한꺼번에 잡기: 튜플

처리 방법이 같다면 예외 이름을 **괄호로 묶은 튜플**로 한 번에 적습니다.

```python
# tuple_except.py
def to_int(value):
    try:
        return int(value)
    except (ValueError, TypeError):
        print(f"정수로 바꿀 수 없습니다: {value!r}")
        return 0

print(to_int("12"))
print(to_int("열두"))
print(to_int(None))
```

```text
12
정수로 바꿀 수 없습니다: '열두'
0
정수로 바꿀 수 없습니다: None
0
```

`int("열두")`는 `ValueError`, `int(None)`은 `TypeError`입니다. 둘 다 "0으로 처리"하고 싶으므로 하나의 `except`로 묶었습니다. f-string의 `!r`은 값을 `repr()` 모양(문자열이면 따옴표 포함)으로 찍어서 빈 문자열이나 공백도 눈에 보이게 해 줍니다.

::: info Python 3.14에서 바뀐 점
Python 3.14부터는 `as`를 쓰지 않을 때 괄호 없이 `except ValueError, TypeError:`처럼 써도 됩니다(PEP 758). 3.13 이하에서는 이렇게 쓰면 `SyntaxError`가 나므로, 이 위키는 어느 버전에서나 동작하는 **괄호 쓰는 방식**으로 적습니다. (이 위키는 3.14에서 직접 실행해 확인하지는 못했습니다.)
:::

### except ... as e: 예외 객체 받기

예외는 사실 **객체(object, 값과 기능을 함께 가진 데이터)** 입니다. `as 이름`을 붙이면 그 객체를 변수로 받아 메시지와 종류를 꺼낼 수 있습니다. 관례상 이름은 `e`나 `exc`, `err`를 씁니다.

```python
# except_as.py
try:
    int("abc")
except ValueError as e:
    print("메시지:", e)
    print("종류:", type(e))
    print("종류 이름:", type(e).__name__)
    print("args:", e.args)
```

```text
메시지: invalid literal for int() with base 10: 'abc'
종류: <class 'ValueError'>
종류 이름: ValueError
args: ("invalid literal for int() with base 10: 'abc'",)
```

- `print(e)` 또는 `str(e)`: 트레이스백 마지막 줄의 **설명 부분**이 나옵니다.
- `type(e)`: 예외의 클래스(종류)입니다. `type(e).__name__`은 그 이름을 문자열로 줍니다.
- `e.args`: 예외를 만들 때 넘긴 값들의 튜플입니다.

로그나 화면에 "어떤 예외가 왜 났는지"를 남길 때 `f"{type(e).__name__}: {e}"` 모양을 자주 씁니다.

```python
# catch_exception.py
values = ["10", "0", "abc", None]
for v in values:
    try:
        print(100 // int(v))
    except Exception as e:
        print(f"{type(e).__name__}: {e}")
```

```text
10
ZeroDivisionError: integer division or modulo by zero
ValueError: invalid literal for int() with base 10: 'abc'
TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'
```

여기서는 `Exception`으로 넓게 잡았습니다. `Exception`이 무엇인지는 바로 다음 절에서 설명합니다.

### 예외의 계층 구조

예외들은 **가족 관계(계층, hierarchy)** 를 이룹니다. `ZeroDivisionError`는 "산술 오류(`ArithmeticError`)"의 한 종류이고, `ArithmeticError`는 "일반 예외(`Exception`)"의 한 종류입니다. 이런 관계를 **상속(inheritance)** 이라고 하며 [Part 6](../part6-oop/03-inheritance)에서 자세히 배웁니다. 지금은 "큰 분류와 작은 분류가 있다"고만 이해하면 충분합니다.

```mermaid
flowchart TD
  be["BaseException<br/>모든 예외의 뿌리"] --> ki["KeyboardInterrupt<br/>Ctrl+C"]
  be --> se["SystemExit<br/>sys.exit()"]
  be --> ex["Exception<br/>일반적인 오류 전부"]
  ex --> ar["ArithmeticError"]
  ar --> zd["ZeroDivisionError"]
  ex --> lk["LookupError"]
  lk --> ke["KeyError"]
  lk --> ie["IndexError"]
  ex --> ve["ValueError"]
  ex --> te["TypeError"]
  ex --> os["OSError"]
  os --> fnf["FileNotFoundError"]
```

모든 예외의 뿌리는 `BaseException`입니다. 그 아래에 프로그램을 **끝내려는 신호**인 `KeyboardInterrupt`(Ctrl+C)와 `SystemExit`(`sys.exit()` 호출)가 있고, 우리가 보통 "오류"라고 부르는 것들은 모두 `Exception` 아래에 있습니다. `KeyError`와 `IndexError`는 "찾기 실패"라는 뜻의 `LookupError`로 묶이고, `FileNotFoundError`는 운영체제 관련 오류인 `OSError` 아래에 있습니다.

예외 클래스의 `__mro__` 속성(조상 목록)을 찍어 보면 이 관계를 직접 확인할 수 있습니다.

```python
# hierarchy.py
print(ZeroDivisionError.__mro__)
print(FileNotFoundError.__mro__)
print(KeyboardInterrupt.__mro__)
print(issubclass(KeyError, LookupError))
print(issubclass(KeyboardInterrupt, Exception))
```

```text
(<class 'ZeroDivisionError'>, <class 'ArithmeticError'>, <class 'Exception'>, <class 'BaseException'>, <class 'object'>)
(<class 'FileNotFoundError'>, <class 'OSError'>, <class 'Exception'>, <class 'BaseException'>, <class 'object'>)
(<class 'KeyboardInterrupt'>, <class 'BaseException'>, <class 'object'>)
True
False
```

`issubclass(A, B)`는 "A가 B의 한 종류인가?"를 묻습니다. `KeyError`는 `LookupError`의 한 종류(`True`)이지만, `KeyboardInterrupt`는 `Exception`의 한 종류가 **아닙니다**(`False`). 이 차이가 아래의 "맨 except 금지" 이유와 이어집니다.

#### except는 자식까지 함께 잡습니다

`except LookupError:`는 `LookupError`뿐 아니라 그 아래의 `KeyError`, `IndexError`도 잡습니다. 그래서 **`except`를 여러 개 쓸 때는 좁은(구체적인) 것을 위에, 넓은 것을 아래에** 둡니다. 순서를 거꾸로 쓰면 아래쪽 블록은 영영 실행되지 않습니다.

```python
# order_matters.py
data = {"a": 1}
try:
    data["b"]
except LookupError:
    print("LookupError가 먼저 잡았습니다")
except KeyError:
    print("KeyError 블록 (여기는 오지 않음)")
```

```text
LookupError가 먼저 잡았습니다
```

`KeyError`는 `LookupError`의 자식이므로 첫 번째 블록에서 이미 잡혔습니다. 파이썬은 이 실수를 오류로 알려 주지 않으므로 직접 순서를 신경 써야 합니다.

### 맨 except:를 쓰면 안 되는 이유

`except` 뒤에 아무 예외 이름도 적지 않은 것을 **맨 except(bare except)** 라고 합니다. 이것은 `except BaseException:`과 같아서 **세상의 모든 예외**를 잡습니다. 편해 보이지만 버그를 숨깁니다.

```python
# bare_except.py
def load_price(text):
    try:
        return int(txt)   # 오타: text가 아니라 txt
    except:
        return 0

print(load_price("4500"))
print(load_price("abc"))
```

```text
0
0
```

`"4500"`을 넣었는데 0이 나왔습니다. 원인은 `txt`라는 **오타**입니다. 원래라면 `NameError`가 나서 바로 알아챌 버그인데, 맨 `except`가 그것까지 삼켜 버렸습니다. 프로그램은 멀쩡히 돌아가는 것처럼 보이지만 모든 가격이 0원으로 계산됩니다.

잡을 예외를 정확히 적으면 이 오타는 즉시 드러납니다.

```python
# narrow_except.py
def load_price(text):
    try:
        return int(txt)   # 같은 오타
    except ValueError:
        return 0

print(load_price("4500"))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\narrow_except.py", line 8, in <module>
    print(load_price("4500"))
          ~~~~~~~~~~^^^^^^^^
  File "C:\py-practice\narrow_except.py", line 4, in load_price
    return int(txt)   # 같은 오타
               ^^^
NameError: name 'txt' is not defined. Did you mean: 'text'?
```

파이썬이 "`text`를 말한 것 아닌가요?"라고 제안까지 해 줍니다. 트레이스백이 나오는 것은 나쁜 일이 아닙니다. **버그를 일찍 알려 주는 고마운 신호**입니다.

맨 `except`의 문제는 하나 더 있습니다. `KeyboardInterrupt`(Ctrl+C)와 `SystemExit`까지 잡기 때문에, 반복문 안에 맨 `except`가 있으면 사용자가 Ctrl+C를 눌러도 프로그램이 멈추지 않고 계속 돕니다.

정리하면 이렇습니다.

| 쓰는 법 | 잡는 범위 | 판단 |
|---|---|---|
| `except ValueError:` | 그 예외와 자식만 | 가장 좋음. 예상한 예외만 정확히 처리 |
| `except (ValueError, KeyError):` | 나열한 것들 | 좋음 |
| `except Exception as e:` | 일반 오류 전부(Ctrl+C · 종료 신호는 제외) | 프로그램 맨 바깥에서 "알 수 없는 오류를 기록하고 계속"할 때만 |
| `except:` / `except BaseException:` | 종료 신호까지 전부 | 쓰지 않음 |

::: tip 코드 검사 도구도 잡아 줍니다
[ruff](../part9-tools/03-ruff) 같은 검사 도구는 맨 `except`를 `E722` 규칙으로 경고합니다. 습관이 잡히기 전에는 도구의 도움을 받는 것이 좋습니다.
:::

### 예외를 잡으면서 자세한 내용 남기기

`except`로 잡으면 트레이스백이 사라집니다. 사용자에게는 짧은 안내만 보여 주더라도, 개발자는 나중에 원인을 찾을 수 있어야 합니다. 표준 라이브러리의 `traceback` 모듈이 이때 쓰입니다.

```python
# keep_traceback.py
import traceback

try:
    {"a": 1}["b"]
except KeyError:
    print("키가 없습니다. 자세한 내용:")
    traceback.print_exc()
print("계속 실행")
```

```text
키가 없습니다. 자세한 내용:
Traceback (most recent call last):
  File "C:\py-practice\keep_traceback.py", line 5, in <module>
    {"a": 1}["b"]
    ~~~~~~~~^^^^^
KeyError: 'b'
계속 실행
```

`traceback.print_exc()`는 지금 처리 중인 예외의 트레이스백을 화면(표준 오류)에 찍어 주지만 프로그램은 멈추지 않습니다. "계속 실행"까지 찍힌 것을 볼 수 있습니다. 실무에서는 화면 대신 로그 파일에 남기는데, 그 방법은 [logging 레슨](../part5-modules/05-logging)의 `logger.exception()`에서 배웁니다.

### 실전 모양: 올바른 값이 들어올 때까지 다시 묻기

예외 처리가 가장 많이 쓰이는 곳은 **사용자 입력 검증**입니다. 아래 코드는 `input()`으로 수량을 받다가 숫자가 아니면 다시 묻습니다.

```python
# order_input.py
while True:
    text = input("몇 잔 주문하시겠어요? ")
    try:
        qty = int(text)
    except ValueError:
        print("숫자로 입력해 주세요.")
    else:
        print(f"{qty}잔 주문 완료")
        break
```

입력을 파이프로 넣어 실행해 보았습니다. "두 잔"을 먼저, 그다음 "2"를 넣었습니다.

```powershell
"두 잔`n2" | python order_input.py
```

```text
몇 잔 주문하시겠어요? 숫자로 입력해 주세요.
몇 잔 주문하시겠어요? 2잔 주문 완료
```

파이프로 넣은 입력은 화면에 다시 찍히지 않아서 질문과 답이 한 줄에 붙어 보입니다. 직접 키보드로 입력하면 내가 친 "두 잔"과 "2"가 질문 뒤에 보이고 줄이 바뀝니다. `try`에는 예외가 날 수 있는 `int(text)` 한 줄만 두고, 성공했을 때의 일(출력과 `break`)은 `else`에 둔 점을 눈여겨봅니다.

입력값 목록으로 같은 흐름을 흉내 내면 화면을 그대로 확인할 수 있습니다. `continue`로 "1 이하" 같은 업무 규칙도 함께 검사합니다.

```python
# input_loop.py
inputs = ["두 잔", "-1", "3"]   # 사용자가 차례로 입력했다고 가정

for text in inputs:
    print(f"입력: {text}")
    try:
        qty = int(text)
        if qty <= 0:
            print("  1잔 이상 입력해 주세요.")
            continue
    except ValueError:
        print("  숫자로 입력해 주세요.")
        continue
    print(f"  {qty}잔 주문을 받았습니다.")
    break
```

```text
입력: 두 잔
  숫자로 입력해 주세요.
입력: -1
  1잔 이상 입력해 주세요.
입력: 3
  3잔 주문을 받았습니다.
```

`"-1"`은 `int()`로는 문제없이 바뀌므로 예외가 나지 않습니다. "숫자 모양은 맞지만 업무상 허용되지 않는 값"은 예외 처리와 별개로 `if`로 검사해야 합니다. 이런 값을 예외로 만들어 알리는 방법은 [다음 레슨](./02-raise-custom)의 `raise`에서 배웁니다.

### 예외 처리 vs 미리 검사하기

예외를 피하는 방법은 두 가지입니다.

```python
>>> menu = {"라떼": 5000}
>>> # 방법 1: 미리 검사하기 (LBYL: Look Before You Leap, 뛰기 전에 살펴라)
>>> if "녹차" in menu:
...     print(menu["녹차"])
... else:
...     print("메뉴에 없음")
...
메뉴에 없음
>>> # 방법 2: 일단 해 보고 실패하면 처리 (EAFP: 허락보다 용서를 구하는 게 쉽다)
>>> try:
...     print(menu["녹차"])
... except KeyError:
...     print("메뉴에 없음")
...
메뉴에 없음
```

파이썬 커뮤니티는 **EAFP(일단 시도하고 예외를 처리)** 를 더 파이썬다운 방식으로 여깁니다. 검사와 실행 사이에 상황이 바뀌는 문제(예: 파일이 있는지 확인한 직후 다른 프로그램이 지움)를 피할 수 있기 때문입니다. 다만 딕셔너리처럼 `menu.get("녹차", 0)` 같은 전용 메서드가 있으면 그쪽이 더 짧고 읽기 좋습니다. 상황에 맞게 고르면 됩니다.

## 자주 하는 실수

### 실수 1: 예외 이름 오타

```python
# wrong_name.py
try:
    x = int("abc")
except ValueErorr:
    print("숫자가 아닙니다")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\wrong_name.py", line 3, in <module>
    x = int("abc")
ValueError: invalid literal for int() with base 10: 'abc'

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "C:\py-practice\wrong_name.py", line 4, in <module>
    except ValueErorr:
           ^^^^^^^^^^
NameError: name 'ValueErorr' is not defined. Did you mean: 'ValueError'?
```

- **원인**: `except` 뒤의 이름은 실제로 **예외가 났을 때 비로소** 평가됩니다. `ValueError`가 나서 `except ValueErorr`를 확인하려는 순간 그런 이름이 없어 `NameError`가 겹쳐 났습니다. "During handling of the above exception, another exception occurred"는 "위 예외를 처리하는 도중에 또 다른 예외가 났다"는 뜻입니다.
- **해결**: 예외 이름을 정확히 씁니다(`ValueError`). 예외가 안 나면 이 오타는 숨어 있다가 나중에 터지므로, 일부러 잘못된 값을 넣어 `except` 블록까지 한 번씩 실행해 봅니다.

### 실수 2: except 블록 밖에서 e를 쓰기

```python
# e_scope.py
try:
    int("abc")
except ValueError as e:
    print("잡음:", e)
print(e)
```

```text
잡음: invalid literal for int() with base 10: 'abc'
Traceback (most recent call last):
  File "C:\py-practice\e_scope.py", line 6, in <module>
    print(e)
          ^
NameError: name 'e' is not defined
```

- **원인**: `as e`로 받은 변수는 `except` 블록이 끝나면 파이썬이 **자동으로 지웁니다.** 예외 객체가 트레이스백을 통해 메모리를 오래 붙잡고 있는 것을 막기 위해서입니다.
- **해결**: 블록 밖에서도 필요하면 다른 변수에 담아 둡니다. 예: `except ValueError as e: last_error = e`

### 실수 3: try 블록을 너무 넓게 잡기

```python
# too_wide_try.py
prices = {"라떼": 5000}
try:
    name = "라떼"
    price = prices[name]
    total = price * 2
    print("합계:", totl)
except Exception:
    print("메뉴가 없습니다")
```

```text
메뉴가 없습니다
```

- **원인**: "라떼"는 메뉴에 **있습니다.** 실제 원인은 마지막 줄의 오타(`totl`)로 난 `NameError`입니다. `try`가 여러 줄을 감싸고 `except Exception`으로 넓게 잡았기 때문에, 전혀 다른 원인이 "메뉴가 없습니다"라는 거짓 안내로 바뀌었습니다.
- **해결**: `try`에는 예외가 예상되는 줄(`prices[name]`)만 두고, 잡는 예외도 좁힙니다(`except KeyError`). 나머지는 `else`로 옮깁니다.

  ```python
  try:
      price = prices[name]
  except KeyError:
      print("메뉴가 없습니다")
  else:
      total = price * 2
      print("합계:", total)
  ```

### 실수 4: 예외를 잡고 아무것도 안 하기

```python
try:
    price = int(text)
except ValueError:
    pass
```

- **원인**: `pass`(아무것도 하지 않음)로 예외를 삼키면 `price`가 만들어지지 않은 채 다음 줄로 넘어갑니다. 그 아래에서 `price`를 쓰는 순간 `NameError`가 나거나, 이전 반복의 값이 그대로 쓰이는 조용한 버그가 됩니다.
- **해결**: 기본값을 넣거나(`price = 0`), 사용자에게 알리거나, 로그를 남깁니다. 정말 무시해도 되는 예외라면 "왜 무시해도 되는지"를 주석으로 남깁니다.

## 직접 해 보기

### 문제 1 ⭐ 안전한 정수 변환

문자열을 받아 정수로 바꾸되, 바꿀 수 없으면 기본값을 돌려주는 함수 `safe_int(text, default=0)`을 만드세요.

::: details 정답 보기
```python
# ex1_safe_int.py
def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default

print(safe_int("42"))
print(safe_int("사십이"))
print(safe_int("사십이", -1))
```

```text
42
0
-1
```

`ValueError`만 잡았기 때문에 함수 이름 오타 같은 다른 버그는 숨겨지지 않습니다.
:::

### 문제 2 ⭐⭐ 더치페이 계산기

`(총액 문자열, 인원 문자열)` 목록을 돌며 한 사람당 금액을 출력하세요. 숫자가 아니면 "숫자로 입력해 주세요.", 인원이 0이면 "인원은 1명 이상이어야 합니다."를 출력합니다. 성공했을 때의 출력은 `else`에 두세요.

```python
cases = [("30000", "4"), ("30000", "0"), ("삼만", "2")]
```

::: details 정답 보기
```python
# ex2_split_bill.py
cases = [("30000", "4"), ("30000", "0"), ("삼만", "2")]

for total_text, people_text in cases:
    try:
        total = int(total_text)
        people = int(people_text)
        share = total // people
    except ValueError:
        print(f"{total_text}, {people_text}: 숫자로 입력해 주세요.")
    except ZeroDivisionError:
        print(f"{total_text}, {people_text}: 인원은 1명 이상이어야 합니다.")
    else:
        print(f"{total_text}, {people_text}: 한 사람당 {share}원")
```

```text
30000, 4: 한 사람당 7500원
30000, 0: 인원은 1명 이상이어야 합니다.
삼만, 2: 숫자로 입력해 주세요.
```
:::

### 문제 3 ⭐⭐ 재고 확인과 finally

재고 딕셔너리 `stock = {"원두": 12, "우유": 0, "시럽": 5}`에서 `["원두", "얼음", "우유"]`를 차례로 확인하세요. 없는 품목은 안내하고, 0개면 "품절", 아니면 "N개 남음"을 출력합니다. 성공 · 실패와 관계없이 확인한 품목 수를 `finally`에서 세고, 마지막에 출력하세요.

::: details 정답 보기
```python
# ex3_stock.py
stock = {"원두": 12, "우유": 0, "시럽": 5}
checked = 0

for item in ["원두", "얼음", "우유"]:
    try:
        qty = stock[item]
    except KeyError:
        print(f"{item}: 재고 목록에 없는 품목입니다.")
    else:
        status = "품절" if qty == 0 else f"{qty}개 남음"
        print(f"{item}: {status}")
    finally:
        checked += 1

print(f"확인한 품목 수: {checked}")
```

```text
원두: 12개 남음
얼음: 재고 목록에 없는 품목입니다.
우유: 품절
확인한 품목 수: 3
```
:::

### 문제 4 ⭐⭐⭐ 지저분한 데이터에서 평균 구하기

`raw = ["4500", "5000", "오천", "", "5500", None]`에서 정수로 바꿀 수 있는 값만 모아 평균을 구하세요. 건너뛴 값은 `'오천' → ValueError`처럼 값과 예외 종류를 함께 모아 마지막에 출력합니다.

::: details 정답 보기
```python
# ex4_average.py
raw = ["4500", "5000", "오천", "", "5500", None]
prices = []
errors = []

for value in raw:
    try:
        prices.append(int(value))
    except (ValueError, TypeError) as e:
        errors.append(f"{value!r} → {type(e).__name__}")

print("읽은 가격:", prices)
print("평균:", sum(prices) / len(prices))
print("건너뛴 값:")
for msg in errors:
    print(" ", msg)
```

```text
읽은 가격: [4500, 5000, 5500]
평균: 5000.0
건너뛴 값:
  '오천' → ValueError
  '' → ValueError
  None → TypeError
```

빈 문자열 `""`도 `int()`로 바꿀 수 없어 `ValueError`가 납니다. `None`은 문자열이 아니라서 `TypeError`입니다. 두 예외를 튜플로 묶어 한 번에 잡았습니다.
:::

### 문제 5 ⭐⭐⭐ 세 번까지만 다시 묻기

가짜 입력 `["", "열", "0", "7"]`을 차례로 받아 수량을 묻되, **최대 3번**까지만 묻고 3번 모두 틀리면 "입력을 3번 잘못해서 주문을 취소합니다."를 출력하세요. 0 이하도 잘못된 입력으로 칩니다.

힌트: `while ... else`의 `else`는 `break` 없이 반복이 끝났을 때 실행됩니다. 0 이하를 `ValueError`로 바꾸는 `raise`는 다음 레슨에서 자세히 배우지만 여기서 미리 써 봅니다.

::: details 정답 보기
```python
# ex5_retry.py
answers = iter(["", "열", "0", "7"])   # input() 대신 차례로 꺼낼 가짜 입력

def ask(prompt):
    value = next(answers)
    print(f"{prompt}{value}")
    return value

attempts = 0
while attempts < 3:
    attempts += 1
    text = ask("몇 잔 주문하시겠어요? ")
    try:
        qty = int(text)
        if qty < 1:
            raise ValueError("1잔 이상")
    except ValueError:
        print(f"  잘못된 입력입니다. ({attempts}/3)")
    else:
        print(f"  {qty}잔 주문 완료")
        break
else:
    print("입력을 3번 잘못해서 주문을 취소합니다.")
```

```text
몇 잔 주문하시겠어요? 
  잘못된 입력입니다. (1/3)
몇 잔 주문하시겠어요? 열
  잘못된 입력입니다. (2/3)
몇 잔 주문하시겠어요? 0
  잘못된 입력입니다. (3/3)
입력을 3번 잘못해서 주문을 취소합니다.
```

네 번째 입력 "7"은 3번 제한에 걸려 읽히지 않았습니다. `iter()`와 `next()`는 목록에서 값을 하나씩 꺼내는 도구로, [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)에서 자세히 배웁니다.
:::

## 확인 퀴즈

**1.** 다음 코드의 출력은 무엇인가요?

```python
try:
    print("A")
    x = 1 / 0
    print("B")
except ZeroDivisionError:
    print("C")
else:
    print("D")
finally:
    print("E")
```

::: details 정답
`A`, `C`, `E`가 차례로 찍힙니다. `1 / 0`에서 예외가 나서 `B`는 건너뛰고, 예외가 났으므로 `else`(D)도 실행되지 않습니다. `finally`(E)는 항상 실행됩니다.
:::

**2.** `except LookupError:` 블록은 `IndexError`를 잡나요?

::: details 정답
잡습니다. `IndexError`와 `KeyError`는 모두 `LookupError`의 자식이기 때문입니다.
:::

**3.** 맨 `except:`를 쓰면 안 되는 이유 두 가지를 말해 보세요.

::: details 정답
(1) 오타로 생긴 `NameError` 같은 예상하지 못한 버그까지 삼켜서 숨깁니다. (2) `KeyboardInterrupt`(Ctrl+C)와 `SystemExit`까지 잡아서 프로그램을 멈추지 못하게 할 수 있습니다.
:::

**4.** `try` 블록 끝에 쓰지 않고 `else` 블록에 코드를 두는 이유는 무엇인가요?

::: details 정답
`else`에 둔 코드에서 난 예외는 앞의 `except`가 잡지 않습니다. 그래서 그 코드의 버그가 엉뚱한 안내 문구에 가려지지 않고 그대로 드러납니다.
:::

**5.** `except ValueError as e:` 블록이 끝난 뒤 `print(e)`를 하면 어떻게 되나요?

::: details 정답
`NameError: name 'e' is not defined`가 납니다. `as`로 받은 변수는 블록이 끝나면 자동으로 지워집니다.
:::

## 정리

- 예외는 실행 도중 생긴 문제를 알리는 신호이고, 아무도 잡지 않으면 트레이스백을 찍고 프로그램이 끝납니다.
- `try`에서 예외가 나면 남은 줄을 건너뛰고 종류가 맞는 첫 `except`로 갑니다. 성공하면 `else`, 무조건 마지막에 `finally`가 실행됩니다.
- 여러 예외는 `except`를 여러 개 쓰거나 튜플 `(A, B)`로 묶고, `as e`로 메시지와 종류를 꺼냅니다.
- 모든 예외는 `BaseException` 아래에 있고, 일반 오류는 `Exception` 아래에 있습니다. 좁은 예외를 위에, 넓은 예외를 아래에 둡니다.
- 맨 `except:`는 버그와 Ctrl+C까지 삼키므로 쓰지 않습니다. `try`는 좁게, 잡는 예외도 좁게 씁니다.

## 다음 단계

예외를 **잡는** 법을 배웠으니, 이번에는 내 코드에서 예외를 직접 **일으키고** 나만의 예외 종류를 만드는 법을 배웁니다. → [raise와 사용자 정의 예외](./02-raise-custom)
