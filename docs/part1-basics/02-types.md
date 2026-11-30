---
title: '자료형: int · float · str · bool · None'
---

# 자료형: int · float · str · bool · None

<LessonMeta level="입문" :minutes="45" prev="변수를 만들고 값을 바꾸고, 규칙과 관례에 맞게 이름을 짓는 법을 배웠습니다." />

## 이번에 배울 것

- **자료형(type)** 이 무엇이고 왜 중요한지: `4500`과 `"4500"`은 다른 값
- `type()`으로 값의 자료형 확인하기
- 다섯 가지 기본 자료형
  - **int**(정수): 크기 제한이 없는 정수, `1_000_000` 표기
  - **float**(실수): 소수, 지수 표기, 그리고 **부동소수점 오차**(`0.1 + 0.2`)
  - **str**(문자열): 작은따옴표 · 큰따옴표
  - **bool**(불리언): `True` · `False`, 그리고 "참으로 여겨지는 값 · 거짓으로 여겨지는 값"
  - **None**: "값이 없음"
- **형 변환**: `int()` · `float()` · `str()` · `bool()`과 바꿀 수 없을 때의 `ValueError`
- `round()`의 반올림 규칙(`round(2.5)`가 2인 이유)
- `isinstance()`로 자료형 검사하기

## 먼저 알아 둘 것

- 변수를 만들고 값을 바꿀 수 있어야 합니다([변수 레슨](./01-variables)).
- REPL 예제가 많습니다. REPL을 열어 두고 따라 칩니다.

## 비유로 이해하기

자료형은 **그릇의 종류**와 같습니다.

한빛 카페 주방에는 컵, 접시, 국자가 있습니다. 컵에는 음료를 따르고, 접시에는 케이크를 올립니다. 케이크를 컵에 담거나 음료를 접시에 붓지 않습니다. 각 그릇마다 **할 수 있는 일**이 정해져 있기 때문입니다.

| 그릇 | Python 자료형 | 할 수 있는 일의 예 |
|---|---|---|
| 계산기에 넣는 숫자 카드 | `int`, `float` | 더하기 · 빼기 · 곱하기 · 나누기 |
| 메모지에 쓴 글자 | `str` | 이어 붙이기, 글자 수 세기, 일부 잘라 내기 |
| 스위치(켜짐 · 꺼짐) | `bool` | 조건 판단(참이면 이것, 거짓이면 저것) |
| 빈 접시 | `None` | "아직 아무것도 없음"을 표시 |

메모지에 "4500"이라고 쓴 것과 계산기 숫자 카드 4500은 생긴 모양은 같아도 다른 물건입니다. 메모지 두 장을 "더하면" 글자가 이어 붙고(`"4500" + "4500"` → `"45004500"`), 숫자 카드 두 장을 더하면 9000이 됩니다. Python이 `TypeError`를 내는 것은 "메모지와 숫자 카드를 더하라니, 어떻게 해야 할지 모르겠다"는 뜻입니다.

## 개념 설명

### 자료형과 type()

Python의 모든 값에는 **자료형(data type, 줄여서 type)** 이 있습니다. `type(값)`으로 확인합니다.

```python
>>> type(4500)
<class 'int'>
>>> type(4.5)
<class 'float'>
>>> type("4500")
<class 'str'>
>>> type(True)
<class 'bool'>
>>> type(None)
<class 'NoneType'>
```

`<class 'int'>`는 "`int`라는 종류(클래스)의 값"이라는 뜻입니다. 클래스는 [Part 6](../part6-oop/01-class-basics)에서 배우므로 지금은 "자료형의 이름이 `int`구나"로 읽으면 됩니다.

같은 모양이라도 자료형이 다르면 다른 값입니다.

```python
>>> 4500 == "4500"
False
>>> "4500" * 2
'45004500'
>>> 4500 * 2
9000
```

- `==`는 "같은가?"를 묻는 비교 연산자입니다. 정수 4500과 문자열 `"4500"`은 같지 않습니다.
- 문자열에 `* 2`를 하면 글자를 두 번 **반복**하고, 정수에 `* 2`를 하면 **곱하기**를 합니다. 같은 기호라도 자료형에 따라 하는 일이 다릅니다.

변수에는 자료형이 없고 **값에만** 있습니다. 같은 변수에 정수를 담았다가 문자열을 담아도 됩니다(동적 타이핑). 다만 이렇게 하면 읽는 사람이 헷갈리므로, 한 변수에는 한 종류의 값만 담는 것이 좋습니다.

```mermaid
flowchart TD
  v["Python의 기본 값"] --> num["숫자"]
  v --> s["str<br/>문자열 '한빛'"]
  v --> b["bool<br/>True · False"]
  v --> n["None<br/>값 없음"]
  num --> i["int<br/>정수 4500"]
  num --> f["float<br/>실수 4.5"]
```

이 레슨에서 다루는 기본 값은 숫자(정수 `int`, 실수 `float`), 문자열 `str`, 참 · 거짓 `bool`, 값 없음 `None`입니다. 여러 값을 묶는 리스트 · 딕셔너리 같은 자료형은 [Part 3](../part3-collections/)에서 배웁니다.

### int: 정수

**int**(integer, 정수)는 소수점이 없는 수입니다. 음수, 0, 양수 모두 됩니다.

```python
>>> -15
-15
>>> 2 ** 64
18446744073709551616
```

Python의 정수는 **크기 제한이 없습니다.** 메모리가 허락하는 한 아무리 큰 수도 정확히 계산합니다. 다른 많은 언어는 정수의 크기에 한계가 있어서 너무 커지면 엉뚱한 값이 되지만(오버플로), Python은 그런 걱정이 없습니다.

큰 수는 **밑줄(`_`)** 로 자릿수를 끊어 쓸 수 있습니다(3.6부터). 밑줄은 읽기 편하라고 쓰는 것이라 값에는 영향이 없습니다.

```python
>>> 1_000_000
1000000
```

쉼표(`1,000,000`)는 쓸 수 없습니다. Python에서 쉼표는 값을 나열하는 기호라서 `(1, 0, 0)` 같은 묶음이 되어 버립니다.

2진수 · 16진수도 쓸 수 있습니다. 당장 쓸 일은 없지만, 색상 코드(`0xFF`)나 비트 연산을 볼 때 만납니다.

```python
>>> 0b1010
10
>>> 0xFF
255
```

### float: 실수

**float**(floating-point number, 부동소수점 수)는 소수점이 있는 수입니다.

```python
>>> 3.14
3.14
>>> 1.5e3
1500.0
>>> 2.5e-4
0.00025
```

`1.5e3`은 1.5 × 10³(= 1500), `2.5e-4`는 2.5 × 10⁻⁴(= 0.00025)라는 **지수 표기**입니다. 아주 크거나 작은 수를 짧게 쓸 때 씁니다.

정수와 실수가 섞이면 결과는 실수가 됩니다. 그리고 **나누기(`/`)의 결과는 항상 실수**입니다. 나누어떨어져도 마찬가지입니다.

```python
>>> 10 / 2
5.0
>>> type(10 / 2)
<class 'float'>
>>> 3 + 2.0
5.0
```

`5.0`은 값으로는 5와 같지만 자료형이 `float`입니다. 정수 나눗셈(몫만 구하기)은 `//`로 하며, [연산자 레슨](./03-operators)에서 배웁니다.

실제 계산 예를 봅시다.

```python
# change.py
# 한빛 카페 거스름돈 계산
price = 13500       # 주문 금액(int)
paid = 20000        # 받은 돈(int)
change = paid - price

point_rate = 0.05   # 적립률 5%(float)
point = price * point_rate

print("거스름돈:", change, "원", type(change))
print("적립 포인트:", point, type(point))
print("적립 포인트(정수):", int(point), "점")
```

```text
거스름돈: 6500 원 <class 'int'>
적립 포인트: 675.0 <class 'float'>
적립 포인트(정수): 675 점
```

정수끼리 뺀 거스름돈은 `int`, 실수(`0.05`)를 곱한 포인트는 `float`입니다. `int()`로 소수점 아래를 버리고 정수로 바꿨습니다.

### 부동소수점 오차: 0.1 + 0.2

다음 결과를 보면 깜짝 놀랍니다.

```python
>>> 0.1 + 0.2
0.30000000000000004
>>> 0.1 + 0.2 == 0.3
False
```

**버그가 아닙니다.** Python만의 문제도 아니고, JavaScript · Java · C 등 거의 모든 언어에서 똑같이 일어납니다.

**이유**: 컴퓨터는 숫자를 2진수(0과 1)로 저장합니다. 10진수의 1/3이 0.3333...으로 끝없이 이어지듯, 10진수의 0.1은 2진수로 바꾸면 0.0001100110011...로 **끝없이 이어집니다.** 컴퓨터는 정해진 칸(64비트)에 들어가는 만큼만 저장하고 나머지를 잘라 내므로, `0.1`은 실제로는 0.1에 아주 가까운 다른 수로 저장됩니다. 그 작은 차이가 더하기에서 드러난 것이 `0.30000000000000004`입니다.

```mermaid
flowchart LR
  a["10진수 0.1"] -->|"2진수로 변환"| b["0.000110011001100...<br/>끝없이 반복"]
  b -->|"64비트에 맞게 자름"| c["0.1에 아주 가까운 수<br/>(정확히 0.1은 아님)"]
  c -->|"이런 수끼리 계산"| d["작은 오차가 드러남<br/>0.30000000000000004"]
```

10진수 0.1은 2진수로 정확히 나타낼 수 없어서, 64비트에 맞게 잘린 근삿값으로 저장됩니다. 근삿값끼리 계산하면 아주 작은 오차가 결과에 드러납니다.

**대처 방법**

1. **출력할 때 반올림합니다.** 대부분의 경우 이것으로 충분합니다.

```python
>>> round(0.1 + 0.2, 2)
0.3
```

2. **실수를 `==`로 비교하지 않습니다.** "충분히 가까운가"를 묻는 `math.isclose()`를 씁니다.

```python
>>> import math
>>> math.isclose(0.1 + 0.2, 0.3)
True
```

3. **돈 계산은 정수(원 단위)로 하거나 `decimal` 모듈을 씁니다.** 원화는 소수점이 없으니 정수로 계산하면 오차가 생기지 않습니다. 소수점이 꼭 필요한 금액(달러의 센트, 이자율)이라면 `Decimal`을 씁니다. 이때 **문자열로** 만들어야 정확합니다.

```python
>>> from decimal import Decimal
>>> Decimal("0.1") + Decimal("0.2")
Decimal('0.3')
```

반복해서 더하면 오차가 쌓이는 것도 확인해 봅시다.

```python
# sum_f.py
total = 0.0
total = total + 0.1
total = total + 0.1
total = total + 0.1
print(total)
print(total == 0.3)
print(round(total, 10) == 0.3)
```

```text
0.30000000000000004
False
True
```

::: tip 언제 신경 써야 하나요?
- 화면에 보여 줄 때: 반올림하거나 f-string의 `:.2f`([f-string 레슨](./05-string-methods))로 자릿수를 정하면 됩니다.
- 실수끼리 같은지 비교할 때: `==` 대신 `math.isclose()`.
- 돈 · 회계: 정수(최소 단위) 또는 `Decimal`.
:::

### round()의 반올림 규칙

`round(값, 자릿수)`는 반올림합니다. 자릿수를 빼면 정수로 반올림합니다.

```python
>>> round(1234.5678, 2)
1234.57
>>> round(1234.5678, -2)
1200.0
```

자릿수에 음수를 주면 소수점 **왼쪽**에서 반올림합니다(`-2`는 백의 자리).

그런데 정확히 가운데(`.5`)인 수는 학교에서 배운 반올림과 다르게 동작합니다.

```python
>>> round(2.5)
2
>>> round(3.5)
4
```

`round(2.5)`가 3이 아니라 2입니다. Python의 `round()`는 정확히 가운데일 때 **짝수 쪽으로** 보냅니다(2.5 → 2, 3.5 → 4). 이것을 "은행가의 반올림(banker's rounding)"이라고 하며, 많은 값을 반올림해 더할 때 한쪽으로 치우치지 않게 하는 방법입니다. 또 `round(2.675, 2)`처럼 소수점 아래 자리를 지정할 때는 앞에서 본 부동소수점 오차 때문에 예상과 다른 결과가 나올 수 있습니다. 학교식 반올림(사사오입)이 꼭 필요하면 `decimal` 모듈의 `ROUND_HALF_UP`을 씁니다(이 위키 범위 밖이므로 공식 문서를 참고합니다).

### str: 문자열

**str**(string, 문자열)은 글자들의 나열입니다. 작은따옴표(`'`)나 큰따옴표(`"`)로 감쌉니다. 둘은 완전히 같습니다.

```python
>>> '한빛 카페'
'한빛 카페'
>>> "한빛 카페"
'한빛 카페'
```

REPL은 문자열을 보여 줄 때 기본으로 작은따옴표를 씁니다. 문자열 안에 따옴표가 들어가야 하면 **다른 종류의 따옴표로 감쌉니다.**

```python
>>> "It's me"
"It's me"
>>> '그는 "안녕"이라고 말했다'
'그는 "안녕"이라고 말했다'
```

글자가 하나도 없는 **빈 문자열**도 있습니다. 길이가 0입니다.

```python
>>> ""
''
>>> len("")
0
```

이 위키는 문자열에 주로 큰따옴표를 씁니다(코드 포맷터 ruff · black의 기본 스타일). 문자열은 이 파트에서 가장 많이 다루는 자료형이라 [문자열 기초](./04-strings)와 [문자열 메서드](./05-string-methods) 두 레슨에 걸쳐 자세히 배웁니다.

### bool: 참과 거짓

**bool**(boolean, 불리언)은 `True`(참)와 `False`(거짓) 두 값만 있는 자료형입니다. 영국의 수학자 조지 불(George Boole)의 이름에서 왔습니다. **첫 글자가 대문자**라는 점에 주의합니다(`true`라고 쓰면 `NameError`).

```python
>>> True
True
>>> False
False
>>> type(True)
<class 'bool'>
```

bool 값은 주로 **비교의 결과**로 만들어지고, 조건문에서 "이쪽으로 갈지 저쪽으로 갈지"를 정하는 데 씁니다.

```python
>>> 4500 > 4000
True
```

비교 연산자는 [연산자 레슨](./03-operators), 조건문은 [조건문 레슨](../part2-flow/01-if)에서 배웁니다.

::: info bool은 사실 정수의 한 종류입니다
Python에서 `True`는 1, `False`는 0처럼 계산됩니다. `bool`이 `int`의 하위 자료형이기 때문입니다.

```python
>>> True + True
2
>>> True == 1
True
```

나중에 "조건에 맞는 개수 세기"에 이 성질을 씁니다. 하지만 일부러 `True + True` 같은 코드를 쓰는 것은 읽기 어려우니 피합니다.
:::

### 참으로 여겨지는 값, 거짓으로 여겨지는 값

`bool(값)`은 어떤 값이든 `True`나 `False`로 바꿉니다. 규칙은 하나입니다. **"비어 있거나 0이면 False, 나머지는 모두 True"**.

```python
>>> bool(0)
False
>>> bool(42)
True
>>> bool(-1)
True
>>> bool(0.0)
False
>>> bool("")
False
>>> bool("0")
True
>>> bool(" ")
True
>>> bool(None)
False
```

| False로 여겨지는 값(falsy) | True로 여겨지는 값(truthy) |
|---|---|
| `False`, `None` | `True` |
| `0`, `0.0` | `0`이 아닌 모든 수(`-1`, `0.0001` 포함) |
| `""`(빈 문자열) | 글자가 하나라도 있는 문자열(`"0"`, `" "`, `"False"` 포함) |
| 빈 리스트 `[]`, 빈 딕셔너리 `{}` 등 | 요소가 하나라도 있는 묶음 |

`bool("0")`과 `bool(" ")`(공백 한 칸)이 `True`라는 점이 함정입니다. 글자 `"0"`은 숫자 0이 아니라 "0이라는 글자 하나가 든 문자열"이므로 비어 있지 않습니다. 이 성질은 조건문에서 `if name:`(이름이 입력되었으면)처럼 짧게 쓸 때 활용합니다.

### None: 값이 없음

**None**은 "값이 없음", "아직 정해지지 않음"을 나타내는 특별한 값입니다. `None`의 자료형은 `NoneType`이고, 이 자료형의 값은 `None` 하나뿐입니다.

```python
>>> None
>>> print(None)
None
>>> type(None)
<class 'NoneType'>
```

REPL에서 `None`만 치면 아무것도 표시되지 않습니다([REPL 레슨](../part0-start/04-repl)). `print`로 출력하면 `None`이라는 글자가 보입니다.

`None`은 이럴 때 씁니다.

- **아직 값이 없는 변수의 초깃값**: `winner = None`(아직 당첨자가 없음)
- **돌려줄 값이 없는 함수의 결과**: `print()` 같은 함수는 화면에 출력만 하고 `None`을 돌려줍니다.

```python
>>> type(print("hi"))
hi
<class 'NoneType'>
```

`print("hi")`가 먼저 실행되어 `hi`가 출력되고, `print`가 돌려준 값 `None`의 자료형이 `NoneType`으로 나왔습니다.

`None`인지 확인할 때는 `==` 대신 **`is`** 를 쓰는 것이 관례입니다.

```python
>>> result = None
>>> result is None
True
```

`is`는 "같은 값인가"가 아니라 "**바로 그** 객체인가"를 묻는 연산자입니다. `None`은 프로그램 안에 하나뿐이므로 `is`로 확인하는 것이 정확하고 빠릅니다. `0`, `""`, `None`은 모두 falsy지만 서로 다른 뜻(0이라는 값, 빈 글자, 값 없음)이라는 점도 기억해 둡니다.

### 형 변환: 자료형 바꾸기

자료형 이름을 함수처럼 쓰면 값을 그 자료형으로 바꿀 수 있습니다. 이것을 **형 변환(type conversion, casting)** 이라고 합니다.

| 함수 | 하는 일 | 예 |
|---|---|---|
| `int(x)` | 정수로 | `int("42")` → `42`, `int(3.99)` → `3` |
| `float(x)` | 실수로 | `float("3.5")` → `3.5`, `float(4500)` → `4500.0` |
| `str(x)` | 문자열로 | `str(4500)` → `'4500'` |
| `bool(x)` | 불리언으로 | `bool(0)` → `False` |

**문자열 → 숫자**

```python
>>> int("42")
42
>>> int(" 42 ")
42
>>> int("-7")
-7
>>> float("3.5")
3.5
>>> float("1e3")
1000.0
```

앞뒤 공백은 `int()`가 알아서 무시합니다. 부호(`-`)도 됩니다.

**실수 → 정수**: 소수점 아래를 **버립니다**(반올림이 아닙니다). 음수도 0 쪽으로 버립니다.

```python
>>> int(3.99)
3
>>> int(-3.99)
-3
```

반올림하고 싶으면 `round(3.99)`를 씁니다.

**숫자 · 기타 → 문자열**

```python
>>> str(4500)
'4500'
>>> str(3.5)
'3.5'
>>> str(True)
'True'
>>> str(None)
'None'
>>> float(4500)
4500.0
>>> int(True)
1
```

`str()`은 어떤 값이든 문자열로 바꿀 수 있습니다.

형 변환이 실제로 필요한 상황을 봅시다. 사용자 입력이나 파일에서 읽은 값은 문자열입니다. 계산하려면 숫자로 바꿔야 합니다.

```python
# conv.py
cups_text = "3"
price_text = "4500"
weight_text = "2.5"

cups = int(cups_text)
price = int(price_text)
weight = float(weight_text)

print("합계:", cups * price, "원")
print("무게 두 배:", weight * 2, "kg")
print("문자열로 곱하면:", cups_text * 3)
```

```text
합계: 13500 원
무게 두 배: 5.0 kg
문자열로 곱하면: 333
```

마지막 줄을 보면, 바꾸지 않은 문자열 `"3"`에 `* 3`을 하니 `"333"`(글자 반복)이 되었습니다. 에러가 나지 않아서 더 위험한 실수입니다.

### 바꿀 수 없으면 ValueError

숫자 모양이 아닌 문자열은 숫자로 바꿀 수 없습니다.

```python
>>> int("3.5")
Traceback (most recent call last):
  File "<python-input-13>", line 1, in <module>
    int("3.5")
    ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: '3.5'
```

"10진수 `int()`에 쓸 수 없는 표기: `'3.5'`." `int()`는 **정수 모양의 문자열**만 받습니다. 소수점이 있으면 `float()`을 먼저 거칩니다.

```python
>>> int(float("3.5"))
3
```

쉼표나 단위가 붙어 있어도 안 됩니다.

```python
>>> int("4,500")
Traceback (most recent call last):
  File "<python-input-15>", line 1, in <module>
    int("4,500")
    ~~~^^^^^^^^^
ValueError: invalid literal for int() with base 10: '4,500'
>>> int("4500원")
Traceback (most recent call last):
  File "<python-input-16>", line 1, in <module>
    int("4500원")
    ~~~^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '4500원'
```

이런 문자열은 [문자열 메서드](./05-string-methods)의 `replace()`로 쉼표나 "원"을 지운 뒤 바꿉니다. 실수로 바꿀 때도 같은 종류의 에러가 납니다.

```python
>>> float("abc")
Traceback (most recent call last):
  File "<python-input-17>", line 1, in <module>
    float("abc")
    ~~~~~^^^^^^^
ValueError: could not convert string to float: 'abc'
```

자료형 자체가 맞지 않으면 `ValueError`가 아니라 `TypeError`가 납니다.

```python
>>> int(None)
Traceback (most recent call last):
  File "<python-input-19>", line 1, in <module>
    int(None)
    ~~~^^^^^^
TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'
```

"`int()`의 인수는 문자열 · 바이트열 · 실수여야 하는데 `NoneType`이 왔다."

| 에러 | 뜻 | 예 |
|---|---|---|
| `ValueError` | 자료형은 받을 수 있는 종류인데 **값**이 맞지 않음 | `int("3.5")`, `int("abc")` |
| `TypeError` | **자료형**부터 맞지 않음 | `int(None)`, `"4500" + 500` |

### isinstance(): 자료형 검사

`type(x) == int`처럼 비교할 수도 있지만, 보통은 `isinstance(값, 자료형)`을 씁니다.

```python
>>> isinstance(4500, int)
True
>>> isinstance(4.5, (int, float))
True
>>> isinstance(True, int)
True
```

두 번째처럼 괄호로 여러 자료형을 묶으면 "그중 하나인가"를 묻습니다. 세 번째에서 `True`가 `int`로 판정되는 것은 앞에서 본 것처럼 `bool`이 `int`의 하위 자료형이기 때문입니다. `isinstance()`는 나중에 함수에 들어온 값을 검사하거나 클래스를 다룰 때 자주 씁니다.

## 자주 하는 실수

### 실수 1: 문자열과 숫자를 + 로 이음

```python
>>> "4500" + 500
Traceback (most recent call last):
  File "<python-input-23>", line 1, in <module>
    "4500" + 500
    ~~~~~~~^~~~~
TypeError: can only concatenate str (not "int") to str
```

- **원인**: 문자열에는 문자열만 이어 붙일 수 있습니다.
- **해결**: 계산하려면 `int("4500") + 500`, 이어 붙이려면 `"4500" + str(500)`. 어느 쪽을 원하는지 먼저 정합니다.

### 실수 2: 소수점 있는 문자열을 int()로 바꿈

```python
>>> int("3.5")
Traceback (most recent call last):
  File "<python-input-13>", line 1, in <module>
    int("3.5")
    ~~~^^^^^^^
ValueError: invalid literal for int() with base 10: '3.5'
```

- **원인**: `int()`는 정수 모양의 문자열만 바꿉니다.
- **해결**: `float("3.5")`로 바꾸거나, 정수가 필요하면 `int(float("3.5"))`(버림) 또는 `round(float("3.5"))`(반올림).

### 실수 3: 실수를 == 로 비교

```python
>>> 0.1 + 0.2 == 0.3
False
```

- **원인**: 부동소수점 오차로 `0.1 + 0.2`는 `0.30000000000000004`입니다.
- **해결**: `math.isclose(0.1 + 0.2, 0.3)`을 쓰거나 반올림 후 비교합니다. 돈은 정수(원 단위)나 `Decimal`로 계산합니다.

### 실수 4: 숫자가 아닌 값의 길이를 구함

```python
>>> len(4500)
Traceback (most recent call last):
  File "<python-input-24>", line 1, in <module>
    len(4500)
    ~~~^^^^^^
TypeError: object of type 'int' has no len()
```

- **원인**: "`int` 자료형의 객체에는 길이(len)가 없다." `len()`은 문자열 · 리스트처럼 여러 항목이 든 값에만 쓸 수 있습니다.
- **해결**: 자릿수를 알고 싶다면 문자열로 바꿔 `len(str(4500))`(결과 4)처럼 씁니다.

### 실수 5: `True`를 소문자로 씀

- **증상**: `is_open = true`라고 썼더니 `NameError: name 'true' is not defined. Did you mean: 'True'?`가 납니다.
- **원인**: Python의 불리언 값은 첫 글자가 대문자인 `True`, `False`입니다. `None`도 마찬가지입니다. JavaScript · Java에서는 소문자 `true`를 써서 헷갈리기 쉽습니다.
- **해결**: `True`, `False`, `None`으로 씁니다.

## 직접 해 보기

### 문제 1 ⭐ 자료형 맞히기

다음 값의 자료형을 예상한 뒤 REPL에서 `type()`으로 확인해 보세요.

`10`, `10.0`, `"10"`, `10 / 5`, `10 > 5`, `print("hi")`

::: details 정답 보기
```python
>>> type(10)
<class 'int'>
>>> type(10.0)
<class 'float'>
>>> type("10")
<class 'str'>
>>> type(10 / 5)
<class 'float'>
>>> type(10 > 5)
<class 'bool'>
>>> type(print("hi"))
hi
<class 'NoneType'>
```

나누기 결과는 나누어떨어져도 `float`, 비교 결과는 `bool`, `print()`가 돌려주는 값은 `None`입니다.
:::

### 문제 2 ⭐ 형 변환으로 계산하기

문자열 `"12"`(수량)와 `"2800"`(단가)을 숫자로 바꿔 합계를 출력하는 `order_total.py`를 써 보세요. 출력은 `합계: 33600 원`입니다.

::: details 정답 보기
```python
# order_total.py
count_text = "12"
price_text = "2800"
total = int(count_text) * int(price_text)
print("합계:", total, "원")
```

```text
합계: 33600 원
```
:::

### 문제 3 ⭐⭐ 평균 구하기

세 과목 점수 85, 92, 79의 평균을 구해 (1) 그대로, (2) 소수점 첫째 자리까지 반올림해서, (3) 정수 부분만 출력해 보세요.

::: details 정답 보기
```python
# avg.py
scores_total = 85 + 92 + 79
average = scores_total / 3
print("평균:", average)
print("반올림:", round(average, 1))
print("정수 부분:", int(average))
```

```text
평균: 85.33333333333333
반올림: 85.3
정수 부분: 85
```

나누기 결과는 `float`입니다. `int()`는 반올림이 아니라 버림이라는 점을 기억합니다.
:::

### 문제 4 ⭐⭐ 부동소수점 관찰

REPL에서 `1.1 * 3`을 계산해 보고, 결과를 소수점 둘째 자리로 반올림한 값과, 정수로 바꿔 계산한 `110 * 3 / 100`의 결과를 비교해 보세요.

::: details 정답 보기
```python
>>> 1.1 * 3
3.3000000000000003
>>> round(1.1 * 3, 2)
3.3
>>> 110 * 3 / 100
3.3
```

`1.1`도 2진수로 정확히 저장할 수 없어서 오차가 보입니다. 정수로 계산한 뒤 마지막에 한 번만 나누면 이 경우에는 오차가 드러나지 않습니다. 돈 계산을 원 단위 정수로 하라는 이유입니다.
:::

### 문제 5 ⭐⭐⭐ 참 · 거짓 판정

다음 값을 `bool()`로 바꾸면 각각 `True`와 `False` 중 무엇이 될지 예상하고 확인해 보세요. 특히 첫 번째를 주의 깊게 봅니다.

`"False"`, `0`, `""`, `[]`, `0.0001`, `None`

::: details 정답 보기
```python
>>> bool("False")
True
>>> bool(0)
False
>>> bool("")
False
>>> bool([])
False
>>> bool(0.0001)
True
>>> bool(None)
False
```

`"False"`는 `False`라는 **글자 다섯 개가 든 문자열**이라 비어 있지 않으므로 `True`입니다. 사용자가 "False"라고 입력해도 `bool()`로는 거짓이 되지 않으므로, 문자열 비교(`answer == "False"`)로 판단해야 합니다. `[]`는 빈 리스트로, [리스트 레슨](../part3-collections/01-list)에서 배웁니다.
:::

## 확인 퀴즈

1. `type(10 / 2)`의 결과는 무엇이고, 왜 그런가요?
2. `0.1 + 0.2 == 0.3`이 `False`인 이유를 한 문장으로 설명해 보세요.
3. `int(3.99)`와 `round(3.99)`의 결과는 각각 무엇인가요?
4. `bool("0")`과 `bool(0)`의 결과는 각각 무엇인가요?
5. `int("4,500")`에서 나는 에러의 종류는 `ValueError`와 `TypeError` 중 무엇인가요?

::: details 정답 보기
1. `<class 'float'>`. `/` 나누기의 결과는 나누어떨어져도 항상 `float`입니다.
2. 0.1과 0.2는 2진수로 정확히 나타낼 수 없어서 근삿값으로 저장되고, 그 근삿값끼리 더한 결과가 0.3의 근삿값과 아주 조금 다르기 때문입니다.
3. `int(3.99)`는 `3`(버림), `round(3.99)`는 `4`(반올림)입니다.
4. `bool("0")`은 `True`(글자가 있는 문자열), `bool(0)`은 `False`입니다.
5. `ValueError`. 문자열은 `int()`가 받을 수 있는 자료형이지만, 쉼표가 들어간 값이 정수 모양이 아니기 때문입니다.
:::

## 정리

- 모든 값에는 **자료형**이 있고 `type()`으로 확인합니다. `4500`(int)과 `"4500"`(str)은 다른 값입니다.
- **int**는 크기 제한이 없는 정수, **float**는 소수이며 `/`의 결과는 항상 float입니다.
- float에는 **부동소수점 오차**가 있습니다. 출력은 반올림, 비교는 `math.isclose()`, 돈은 정수나 `Decimal`로 다룹니다. `round()`는 가운데 값을 짝수 쪽으로 보냅니다.
- **bool**은 `True` · `False`(대문자 시작)이고, 0 · 빈 값 · `None`은 거짓으로, 나머지는 참으로 여겨집니다.
- **None**은 "값 없음"이며 `is None`으로 확인합니다.
- `int()` · `float()` · `str()` · `bool()`로 형 변환하고, 값이 맞지 않으면 `ValueError`, 자료형이 맞지 않으면 `TypeError`가 납니다.

## 다음 단계

[연산자: 산술 · 비교 · 논리 · 대입](./03-operators)에서 값으로 계산하고, 비교하고, 조건을 조합하는 연산자를 배웁니다.
