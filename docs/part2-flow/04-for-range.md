---
title: for 반복과 range · enumerate · zip
---

# for 반복과 range · enumerate · zip

<LessonMeta level="입문" :minutes="50" prev="while 반복과 break · continue로 조건이 맞는 동안 코드를 되풀이했습니다." />

## 이번에 배울 것

- `for` 문으로 묶음(문자열, 리스트 등)에서 값을 **하나씩 꺼내며** 반복하는 법
- `while`과 `for`를 언제 골라 쓰는지
- `range()`로 정해진 횟수만큼, 원하는 간격으로, 거꾸로 반복하는 법
- `enumerate()`로 값과 **번호**를 함께 받는 법(`start=`로 1부터 세기)
- `zip()`으로 **여러 묶음을 나란히** 도는 법, 길이가 다를 때의 함정과 `strict=True`(Python 3.10+)
- `for` 문에서의 `break` · `continue`, 그리고 `for ... else`
- 반복 안에 반복을 넣는 **중첩 반복**
- 반복하는 도중에 그 리스트를 고치면 생기는 문제(맛보기)

## 먼저 알아 둘 것

- 문자열 인덱싱(`word[0]`)과 `len()`: [문자열 기초: 인덱싱 · 슬라이싱 · 이스케이프](../part1-basics/04-strings)
- `while`, `break`, `continue`, `while ... else`: [while 반복과 break · continue](./03-while)
- 리스트(list)는 대괄호 안에 값을 쉼표로 늘어놓은 묶음입니다. `["아메리카노", "카페라테"]`처럼 씁니다. 이 레슨에서는 "값을 순서대로 담은 묶음" 정도로만 알면 충분하고, 만들고 고치는 법은 [리스트: 만들기 · 고치기 · 메서드](../part3-collections/01-list)에서 자세히 배웁니다.

이 레슨의 예제는 실습 폴더 `C:\py-practice`에 파일로 저장해 실행합니다.

::: code-group

```powershell [Windows]
cd C:\py-practice
py menu_for.py
```

```bash [macOS/Linux]
cd ~/py-practice
python3 menu_for.py
```

:::

`>>>`로 시작하는 예제는 REPL(대화형 실행 창)에 한 줄씩 입력한 것입니다. 터미널에서 `py`(macOS/Linux는 `python3`)만 입력하면 REPL이 열립니다.

## 비유로 이해하기

`for` 문은 **카페 출석 도장 카드에 손님 이름을 차례로 부르는 일**과 같습니다.

> 대기 명단에 있는 **각** 손님에 대해(for each) → 이름을 부르고 음료를 건넨다.

`while`은 "주문서가 **남아 있는 동안**"처럼 조건을 보고 계속할지 정했습니다. 그래서 언제 끝날지 내가 챙겨야 했습니다(조건 갱신). `for`는 "명단의 **처음부터 끝까지 한 명씩**"이라 명단이 끝나면 저절로 멈춥니다. 몇 번째 사람인지 세는 변수도, 다음 사람으로 넘기는 갱신도 필요 없습니다.

| 출석 부르기 | `for` 문 |
|---|---|
| 대기 명단 | 반복할 묶음(리스트, 문자열, `range` 등) |
| 지금 부르는 손님 한 명 | 반복 변수(`for name in ...`의 `name`) |
| 이름 부르고 음료 건네기 | 반복 본문 |
| 명단 마지막 사람까지 부르면 끝 | 묶음이 바닥나면 반복 끝 |
| 번호표와 함께 부르기 | `enumerate()` |
| 명단과 주문표를 나란히 보며 부르기 | `zip()` |

## 개념 설명

### for 문의 모양

```python
# menu_for.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
for menu in menus:
    print(f"오늘의 메뉴: {menu}")
print("메뉴 안내 끝")
```

```text
오늘의 메뉴: 아메리카노
오늘의 메뉴: 카페라테
오늘의 메뉴: 바닐라라테
메뉴 안내 끝
```

- `for 변수 in 묶음:` 모양으로 씁니다. 줄 끝 콜론(`:`)과 본문 들여쓰기는 `if`, `while`과 같습니다.
- `menu`를 **반복 변수**라고 부릅니다. 반복할 때마다 묶음의 다음 값이 자동으로 담깁니다. 첫 번째 반복에서는 `"아메리카노"`, 두 번째에서는 `"카페라테"`가 담기는 식입니다.
- 이름은 자유롭게 지을 수 있지만, 묶음 이름의 단수형(`menus` → `menu`, `prices` → `price`)으로 지으면 읽기 좋습니다.
- 묶음의 값을 다 꺼내면 반복이 끝나고 아래 줄(`print("메뉴 안내 끝")`)로 갑니다.

```mermaid
flowchart TD
  start["for menu in menus"] --> next{"꺼낼 값이<br/>남았나?"}
  next -->|"예"| take["다음 값을 menu에 담기"]
  take --> body["본문 실행"]
  body --> next
  next -->|"아니요"| after["반복 아래 줄"]
```

`for`는 매번 "꺼낼 값이 남았는가?"를 확인하고, 남았으면 다음 값을 반복 변수에 담아 본문을 실행합니다. 이렇게 값을 하나씩 꺼낼 수 있는 것을 **이터러블(iterable, 반복 가능한 것)** 이라고 부릅니다. 문자열, 리스트, 그리고 곧 배울 `range`가 모두 이터러블입니다. 이터러블이 내부에서 어떻게 동작하는지는 [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator)에서 배웁니다.

### 같은 일을 while로 쓰면

위 예제를 `while`로 쓰면 이렇습니다.

```python
# menu_while.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
i = 0
while i < len(menus):
    print(f"오늘의 메뉴: {menus[i]}")
    i += 1
```

```text
오늘의 메뉴: 아메리카노
오늘의 메뉴: 카페라테
오늘의 메뉴: 바닐라라테
```

결과는 같지만 위치 변수 `i`를 만들고(시작값), `len(menus)`와 비교하고(조건), 1씩 늘리는(갱신) 일을 내가 직접 챙겨야 합니다. 하나라도 틀리면 무한 루프나 빠진 항목이 생깁니다. **묶음을 처음부터 끝까지 도는 일에는 `for`가 더 짧고 안전합니다.**

| 상황 | 고를 반복문 |
|---|---|
| 리스트 · 문자열의 모든 값을 차례로 | `for` |
| 정해진 횟수만큼(10번, 100번) | `for` + `range` |
| 몇 번 반복할지 모름(올바른 입력이 올 때까지, 목표 금액에 닿을 때까지) | `while` |
| 사용자가 끝내라고 할 때까지 | `while True` + `break` |

### 문자열도 한 글자씩 꺼낼 수 있습니다

문자열은 글자들의 묶음이라 `for`로 한 글자씩 꺼낼 수 있습니다.

```python
# chars.py
word = "한빛카페"
for ch in word:
    print(ch)
```

```text
한
빛
카
페
```

반복 변수 이름 `ch`는 문자(character)의 줄임말로 자주 씁니다. 공백도 한 글자로 꺼내집니다.

### 반복하며 합계 구하기

반복 전에 합계 변수를 0으로 만들고, 반복할 때마다 더해 가는 모양은 실무에서 아주 많이 씁니다.

```python
# total.py
prices = [4500, 5000, 5500, 3000]
total = 0
for price in prices:
    total += price
print(f"합계: {total}원")
print(f"평균: {total / len(prices)}원")
```

```text
합계: 18000원
평균: 4500.0원
```

평균에 `.0`이 붙은 것은 `/` 나눗셈의 결과가 항상 `float`(실수)이기 때문입니다([자료형 레슨](../part1-basics/02-types)). 합계는 내장 함수 `sum(prices)`로도 구할 수 있지만, 반복으로 직접 만들어 보면 "조건에 맞는 것만 더하기"처럼 응용이 쉬워집니다.

### 반복이 끝난 뒤의 반복 변수

반복 변수는 반복이 끝난 뒤에도 **마지막 값**을 가진 채 남아 있습니다. 아래 `pass`는 "아무것도 하지 않는다"는 뜻의 자리 채움 문장입니다. 본문을 비워 둘 수 없을 때 씁니다.

```python
# loopvar_after.py
for menu in ["아메리카노", "라테"]:
    pass
print(menu)
```

```text
라테
```

이 성질에 기대는 코드는 읽는 사람을 헷갈리게 하므로, 반복 뒤에 값이 필요하면 별도 변수에 담아 두는 편이 좋습니다. 묶음이 비어 있으면 반복 변수에 아무 값도 담기지 않아, 반복 뒤에 그 변수를 쓰면 `NameError`가 날 수도 있습니다.

### range: 정해진 횟수만큼 반복하기

"인사를 3번 출력하라"처럼 **횟수**만 정해져 있을 때는 `range()`를 씁니다. `range(3)`은 0, 1, 2 세 개의 정수를 차례로 내놓습니다.

```python
# times.py
for i in range(3):
    print(f"{i}번째: 안녕하세요!")
```

```text
0번째: 안녕하세요!
1번째: 안녕하세요!
2번째: 안녕하세요!
```

`range(3)`은 **0부터 시작해서 3 바로 앞(2)에서 멈춥니다.** 3은 포함되지 않습니다. 개수가 정확히 3개라는 점을 기억하면 헷갈리지 않습니다. 횟수만 필요하고 반복 변수를 쓰지 않을 때는 이름을 `_`(밑줄 하나)로 지어 "이 값은 쓰지 않는다"는 뜻을 나타내기도 합니다.

`range`가 어떤 숫자를 내놓는지 REPL에서 확인해 봅니다. `range` 자체를 출력하면 범위만 보이므로, `list()`로 감싸 리스트로 바꿔 봅니다.

```python
>>> range(5)
range(0, 5)
>>> list(range(5))
[0, 1, 2, 3, 4]
>>> list(range(2, 6))
[2, 3, 4, 5]
>>> list(range(0, 10, 2))
[0, 2, 4, 6, 8]
>>> list(range(1, 10, 3))
[1, 4, 7]
```

`range`는 인수를 1~3개 받습니다.

| 모양 | 뜻 | 예 | 내놓는 값 |
|---|---|---|---|
| `range(stop)` | 0부터 stop 바로 앞까지 | `range(5)` | 0, 1, 2, 3, 4 |
| `range(start, stop)` | start부터 stop 바로 앞까지 | `range(2, 6)` | 2, 3, 4, 5 |
| `range(start, stop, step)` | start부터 step씩 건너뛰며 stop 바로 앞까지 | `range(0, 10, 2)` | 0, 2, 4, 6, 8 |

- **start**(시작)는 포함하고, **stop**(끝)은 포함하지 않습니다. 문자열 슬라이싱 `word[2:6]`과 같은 규칙입니다.
- **step**(간격)을 생략하면 1입니다.
- `range`는 숫자를 미리 다 만들어 두지 않고 필요할 때 하나씩 계산합니다. 그래서 `range(1000000)`도 메모리를 거의 쓰지 않습니다.

1부터 9까지 필요하면 `range(1, 10)`처럼 끝을 하나 더 크게 씁니다.

```python
# gugu.py
dan = 7
for i in range(1, 10):
    print(f"{dan} x {i} = {dan * i}")
```

```text
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
```

### range로 거꾸로 세기: 음수 step

step에 음수를 주면 큰 수에서 작은 수로 내려갑니다. 이때 start가 stop보다 **커야** 합니다.

```python
>>> list(range(5, 0, -1))
[5, 4, 3, 2, 1]
>>> list(range(10, 0, -3))
[10, 7, 4, 1]
>>> list(range(5, 0))
[]
>>> list(range(3, 3))
[]
>>> len(range(0, 100, 5))
20
```

- `range(5, 0, -1)`: 5부터 1씩 줄여 0 **바로 앞**(1)까지. 0은 포함되지 않습니다. 0까지 포함하려면 `range(5, -1, -1)`로 씁니다.
- `range(5, 0)`: step이 기본값 1인데 5에서 올라가며 0에 닿을 수 없으니 **빈 범위**입니다. 오류가 아니라 반복이 0번 일어날 뿐이라 더 찾기 어려운 실수입니다. 거꾸로 셀 때 `-1`을 빠뜨리지 않았는지 확인합니다.
- `range(3, 3)`: 시작과 끝이 같으면 빈 범위입니다.
- `len()`으로 `range`가 내놓을 개수를 셀 수 있습니다. 0, 5, 10, …, 95로 20개입니다.

```python
>>> for n in range(10, 0, -2):
...     print(n, end=" ")
...
10 8 6 4 2
```

::: warning range에는 정수만
`range(0, 1, 0.1)`처럼 실수를 넣으면 `TypeError`가 납니다. 0.1 간격이 필요하면 정수로 반복한 뒤 나눕니다(`for i in range(10): x = i / 10`). 아래 "자주 하는 실수"에서 실제 오류를 봅니다.
:::

### enumerate: 번호와 값을 함께

메뉴판처럼 "1. 아메리카노"라고 번호를 붙여 찍고 싶을 때, 처음 배우는 사람은 `range(len(...))`로 위치를 만든 뒤 인덱싱을 하곤 합니다.

```python
# enum_bad.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
for i in range(len(menus)):
    print(f"{i + 1}. {menus[i]}")
```

```text
1. 아메리카노
2. 카페라테
3. 바닐라라테
```

동작은 하지만 `menus[i]`, `i + 1`처럼 군더더기가 많습니다. Python에서는 `enumerate()`가 같은 일을 더 읽기 좋게 해 줍니다.

```python
# enum_good.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
for number, menu in enumerate(menus, start=1):
    print(f"{number}. {menu}")
```

```text
1. 아메리카노
2. 카페라테
3. 바닐라라테
```

`enumerate`가 무엇을 내놓는지 REPL에서 봅니다.

```python
>>> menus = ["아메리카노", "카페라테", "바닐라라테"]
>>> list(enumerate(menus))
[(0, '아메리카노'), (1, '카페라테'), (2, '바닐라라테')]
>>> list(enumerate(menus, start=1))
[(1, '아메리카노'), (2, '카페라테'), (3, '바닐라라테')]
```

- `enumerate(묶음)`은 `(번호, 값)` 쌍을 차례로 내놓습니다. 소괄호로 묶인 이 쌍을 **튜플(tuple)** 이라고 부릅니다([튜플과 언패킹](../part3-collections/02-tuple-unpacking)에서 자세히 배웁니다).
- 번호는 기본적으로 **0부터** 셉니다. 사람에게 보여 줄 번호는 `start=1`을 붙여 1부터 셉니다.
- `for number, menu in ...`처럼 반복 변수를 쉼표로 두 개 쓰면 쌍의 앞 값은 `number`에, 뒤 값은 `menu`에 나뉘어 담깁니다. 이것을 **언패킹(unpacking, 풀어 담기)** 이라고 부릅니다.

```python
>>> number, menu = (1, "아메리카노")
>>> number
1
>>> menu
'아메리카노'
```

`for` 문에서 일어나는 일도 이와 같습니다. 반복할 때마다 쌍 하나가 두 변수에 나뉘어 담깁니다.

### zip: 여러 묶음을 나란히

메뉴 이름과 가격이 각각 다른 리스트에 같은 순서로 들어 있다고 합시다. `zip()`은 두 묶음에서 **같은 위치의 값끼리** 짝지어 줍니다. 지퍼(zipper)의 양쪽 이가 하나씩 맞물리는 모습을 떠올리면 됩니다.

```python
# zip_demo.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
prices = [4500, 5000, 5500]
for menu, price in zip(menus, prices):
    print(f"{menu}: {price}원")
```

```text
아메리카노: 4500원
카페라테: 5000원
바닐라라테: 5500원
```

```python
>>> prices = [4500, 5000, 5500]
>>> list(zip(menus, prices))
[('아메리카노', 4500), ('카페라테', 5000), ('바닐라라테', 5500)]
```

```mermaid
flowchart LR
  m1["아메리카노"] --- p1["4500"]
  m2["카페라테"] --- p2["5000"]
  m3["바닐라라테"] --- p3["5500"]
  p1 --> r1["1번째 반복"]
  p2 --> r2["2번째 반복"]
  p3 --> r3["3번째 반복"]
```

같은 위치(0번끼리, 1번끼리, 2번끼리)의 값이 한 쌍이 되어 반복할 때마다 하나씩 나옵니다. 묶음은 세 개 이상도 넣을 수 있습니다.

```python
# zip_three.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
prices = [4500, 5000, 5500]
sold = [12, 7, 3]
for menu, price, count in zip(menus, prices, sold):
    print(f"{menu}: {count}잔 x {price}원 = {price * count}원")
```

```text
아메리카노: 12잔 x 4500원 = 54000원
카페라테: 7잔 x 5000원 = 35000원
바닐라라테: 3잔 x 5500원 = 16500원
```

### zip의 함정: 길이가 다르면 조용히 잘립니다

가격 하나를 빠뜨린 채 `zip`을 쓰면 어떻게 될까요?

```python
# zip_short.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
prices = [4500, 5000]
for menu, price in zip(menus, prices):
    print(f"{menu}: {price}원")
```

```text
아메리카노: 4500원
카페라테: 5000원
```

오류 없이 **짧은 쪽에 맞춰 멈춥니다.** `"바닐라라테"`는 아무 말 없이 빠졌습니다. 메뉴판이라면 메뉴 하나가 사라진 것이고, 정산이라면 금액이 틀린 것입니다. 이런 "조용한 실수"는 오류보다 위험합니다.

**Python 3.10부터** `zip(..., strict=True)`를 쓰면 길이가 다를 때 오류를 내 줍니다.

```python
# zip_strict.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
prices = [4500, 5000]
for menu, price in zip(menus, prices, strict=True):
    print(f"{menu}: {price}원")
```

```text
아메리카노: 4500원
카페라테: 5000원
Traceback (most recent call last):
  File "C:\py-practice\zip_strict.py", line 4, in <module>
    for menu, price in zip(menus, prices, strict=True):
                       ~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: zip() argument 2 is shorter than argument 1
```

- `argument 2 is shorter than argument 1`: 두 번째 인수(`prices`)가 첫 번째(`menus`)보다 짧다는 뜻입니다.
- 앞의 두 줄은 이미 출력된 뒤에 오류가 났습니다. `zip`은 길이를 미리 재지 않고, 짝을 하나씩 만들다가 한쪽이 먼저 바닥나는 순간 알아채기 때문입니다.

**길이가 같아야 하는 묶음을 `zip`할 때는 `strict=True`를 붙이는 습관**을 권합니다. Python 3.9 이하에서는 이 옵션이 없어 `TypeError`가 나므로, 오래된 환경에서는 반복 전에 `len()`으로 길이를 비교합니다.

### for에서도 break와 continue

`while`에서 배운 `break`(반복 끝내기)와 `continue`(이번 차례 건너뛰기)는 `for`에서도 똑같이 동작합니다.

```python
# continue_for.py
orders = ["아메리카노", "", "카페라테", "", "녹차"]
for order in orders:
    if order == "":
        continue
    print(f"{order} 만들기")
```

```text
아메리카노 만들기
카페라테 만들기
녹차 만들기
```

빈 주문(`""`)은 `continue`로 건너뛰었습니다. `while`과 달리 `for`는 다음 값을 **자동으로** 꺼내므로, `continue` 때문에 갱신을 건너뛰어 무한 루프가 되는 일은 없습니다.

```python
# break_for.py
temps = [21, 23, 26, 31, 28]
for day, temp in enumerate(temps, start=1):
    if temp >= 30:
        print(f"{day}일째에 처음으로 30도를 넘었습니다({temp}도).")
        break
    print(f"{day}일째: {temp}도")
```

```text
1일째: 21도
2일째: 23도
3일째: 26도
4일째에 처음으로 30도를 넘었습니다(31도).
```

30도 이상을 처음 만난 4일째에 `break`가 실행되어 5일째(28도)는 확인하지 않았습니다. "처음 나오는 것 찾기"는 `for` + `break`의 대표적인 쓰임입니다.

### for ... else: 끝까지 못 찾았을 때

`while ... else`와 규칙이 같습니다. `for`의 `else`는 **묶음을 끝까지 다 돌았을 때(break 없이)만** 실행됩니다.

```python
# for_else.py
stock = ["아메리카노", "카페라테", "녹차"]
wanted = "바닐라라테"
for menu in stock:
    if menu == wanted:
        print(f"{wanted} 주문 가능합니다.")
        break
else:
    print(f"죄송합니다. {wanted}는 오늘 없습니다.")
```

```text
죄송합니다. 바닐라라테는 오늘 없습니다.
```

`wanted`를 `"카페라테"`로 바꾸면 `break`가 실행되어 `카페라테 주문 가능합니다.`만 찍히고 `else`는 건너뜁니다. `else`가 `if`가 아니라 **`for`와 같은 깊이**에 있다는 점에 주의합니다. `if`와 같은 깊이로 들여쓰면 `if ... else`가 되어 "메뉴를 하나 볼 때마다" 실행되는 전혀 다른 코드가 됩니다.

::: tip 있는지만 알면 될 때는 in
값이 묶음 안에 **있는지만** 알면 될 때는 반복 없이 `in` 연산자를 쓸 수 있습니다. `"바닐라라테" in stock`은 `True`나 `False`가 됩니다. `for ... else`는 "찾은 값으로 무언가를 하거나, 조건이 복잡할 때" 씁니다.
:::

### 중첩 반복: 반복 안의 반복

반복 본문 안에 또 반복을 넣을 수 있습니다. 바깥 반복이 한 번 돌 때마다 **안쪽 반복은 처음부터 끝까지** 돕니다.

```python
# nested.py
for dan in range(2, 4):
    print(f"--- {dan}단 ---")
    for i in range(1, 4):
        print(f"{dan} x {i} = {dan * i}")
```

```text
--- 2단 ---
2 x 1 = 2
2 x 2 = 4
2 x 3 = 6
--- 3단 ---
3 x 1 = 3
3 x 2 = 6
3 x 3 = 9
```

바깥 반복은 2번(2단, 3단), 안쪽 반복은 그때마다 3번 돌아서 곱셈 줄은 모두 2 x 3 = 6줄입니다. 바깥이 100번, 안쪽이 100번이면 본문은 10,000번 실행되므로, 데이터가 커질수록 중첩 반복은 느려진다는 점을 기억해 둡니다.

좌석표처럼 줄과 칸이 있는 모양을 만들 때도 중첩 반복을 씁니다.

```python
# nested_seat.py
rows = ["A", "B", "C"]
for row in rows:
    for col in range(1, 5):
        print(f"{row}{col}", end=" ")
    print()
```

```text
A1 A2 A3 A4 
B1 B2 B3 B4 
C1 C2 C3 C4 
```

안쪽 반복은 `end=" "`로 한 줄에 이어 찍고, 안쪽 반복이 끝난 뒤(안쪽 `for`와 같은 깊이의) `print()`가 줄을 바꿉니다. `print()`를 한 단계 더 들여쓰면 칸마다 줄이 바뀝니다. **어떤 줄이 어느 반복에 속하는지는 들여쓰기 깊이로만 정해집니다.**

```mermaid
flowchart TD
  outer{"바깥: 다음 row?"} -->|"있음"| inner{"안쪽: 다음 col?"}
  inner -->|"있음"| seat["좌석 출력"]
  seat --> inner
  inner -->|"없음"| nl["print()로 줄 바꿈"]
  nl --> outer
  outer -->|"없음"| done["끝"]
```

### 중첩 반복에서 break는 한 겹만

`break`는 **자신이 들어 있는 가장 안쪽 반복 하나만** 끝냅니다. 바깥 반복까지 멈추려면 깃발 변수로 한 번 더 `break`합니다. 아래 `tables`는 리스트 안에 리스트가 든 **중첩 리스트**로, 테이블마다 앉은 손님 명단입니다.

```python
# nested_break.py
tables = [["김하나", "이두리"], ["박세나", "최한결", "정다온"], ["윤바다"]]
target = "최한결"
found = False
for t, people in enumerate(tables, start=1):
    for name in people:
        if name == target:
            print(f"{target} 님은 {t}번 테이블에 있습니다.")
            found = True
            break
    if found:
        break
print("찾기 끝")
```

```text
최한결 님은 2번 테이블에 있습니다.
찾기 끝
```

안쪽 `break`는 2번 테이블의 명단 확인만 멈춥니다. 깃발 `found`를 보고 바깥 반복도 `break`해야 3번 테이블을 쓸데없이 뒤지지 않습니다. 이 모양이 길어지면 함수로 묶고 `return`으로 한 번에 빠져나가는 방법이 더 깔끔합니다. 다음 레슨 [함수 만들기](./05-functions)에서 배웁니다.

### 맛보기: 반복하는 리스트를 고치지 마세요

반복하는 도중에 **그 리스트에서 항목을 지우면** 일부를 건너뛰는 문제가 생깁니다. `cart.remove(item)`은 리스트에서 처음 나오는 `item`을 지우는 메서드입니다.

```python
# modify_bug.py
cart = ["커피", "품절", "품절", "케이크"]
for item in cart:
    if item == "품절":
        cart.remove(item)
print(cart)
```

```text
['커피', '품절', '케이크']
```

`"품절"` 두 개를 모두 지우려 했는데 하나가 남았습니다. `for`는 내부에서 "지금 몇 번째 칸을 보고 있는지"를 기억하며 다음 칸으로 넘어가는데, 1번 칸의 `"품절"`을 지우는 순간 뒤의 항목들이 한 칸씩 앞으로 당겨집니다. 그래서 원래 2번 칸에 있던 두 번째 `"품절"`이 1번 칸으로 오고, `for`는 다음 차례로 2번 칸(`"케이크"`)을 보게 되어 두 번째 `"품절"`을 건너뜁니다.

해결책은 두 가지입니다.

```python
# modify_ok.py
cart = ["커피", "품절", "품절", "케이크"]
result = []
for item in cart:
    if item != "품절":
        result.append(item)
print(result)
for item in cart[:]:
    if item == "품절":
        cart.remove(item)
print(cart)
```

```text
['커피', '케이크']
['커피', '케이크']
```

1. **새 리스트에 남길 것만 담습니다.** `append`는 리스트 끝에 항목을 붙이는 메서드입니다. 가장 권하는 방법이며, [컴프리헨션](../part3-collections/05-comprehension)을 배우면 한 줄로 쓸 수 있습니다.
2. **복사본을 반복하면서 원본을 고칩니다.** `cart[:]`는 리스트 전체를 슬라이싱한 복사본입니다. 반복은 복사본으로, 삭제는 원본에서 하므로 칸이 당겨져도 반복에 영향이 없습니다. 복사에 대해서는 [변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 자세히 배웁니다.

## 자주 하는 실수

### 1. 정수를 그대로 for에 넣었다

```python
# int_iter.py
count = 5
for i in count:
    print(i)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\int_iter.py", line 3, in <module>
    for i in count:
             ^^^^^
TypeError: 'int' object is not iterable
```

**원인**: `for`는 값을 하나씩 꺼낼 수 있는 묶음(이터러블)을 받습니다. 정수 `5`는 묶음이 아니라 숫자 하나라서 꺼낼 것이 없습니다. `not iterable`은 "반복할 수 없다"는 뜻입니다.

**해결**: 5번 반복하려면 `for i in range(count):`처럼 `range`로 감쌉니다.

### 2. range의 끝이 포함된다고 생각했다

```python
# index_err.py
menus = ["아메리카노", "카페라테", "바닐라라테"]
for i in range(1, len(menus) + 1):
    print(menus[i])
```

```text
카페라테
바닐라라테
Traceback (most recent call last):
  File "C:\py-practice\index_err.py", line 4, in <module>
    print(menus[i])
          ~~~~~^^^
IndexError: list index out of range
```

**원인**: "1번부터 3번까지"를 만들려고 `range(1, 4)`를 썼지만, 리스트의 위치(인덱스)는 0부터 시작해 0, 1, 2만 있습니다. 첫 메뉴(0번)는 빠지고, 마지막에 없는 3번 칸을 읽으려다 `IndexError`(위치 범위를 벗어남)가 났습니다.

**해결**: 값만 필요하면 `for menu in menus:`로 위치를 아예 쓰지 않습니다. 사람이 볼 번호가 필요하면 `enumerate(menus, start=1)`을 씁니다. 위치와 번호를 섞어 계산하지 않는 것이 가장 확실한 예방법입니다.

### 3. 반복 변수 개수가 맞지 않았다

```python
# unpack_err.py
menus = ["아메리카노", "카페라테"]
for number, menu in menus:
    print(number, menu)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unpack_err.py", line 3, in <module>
    for number, menu in menus:
        ^^^^^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

**원인**: `enumerate`를 빠뜨렸습니다. 그래서 반복할 때마다 `"아메리카노"`라는 문자열 하나를 두 변수에 나눠 담으려 했고, 문자열은 글자 5개짜리 묶음이라 "값이 너무 많다(2개를 기대했다)"는 오류가 났습니다.

**해결**: 번호와 값을 함께 받으려면 `for number, menu in enumerate(menus, start=1):`처럼 `enumerate`로 감쌉니다. 반복 변수의 개수는 반복할 때마다 나오는 값의 개수와 같아야 합니다.

### 4. range에 실수를 넣었다

```python
# range_float.py
for x in range(0, 1, 0.1):
    print(x)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\range_float.py", line 2, in <module>
    for x in range(0, 1, 0.1):
             ~~~~~^^^^^^^^^^^
TypeError: 'float' object cannot be interpreted as an integer
```

**원인**: `range`는 정수만 받습니다. `0.1`은 `float`라서 "정수로 해석할 수 없다"는 오류가 났습니다.

**해결**: 정수로 반복하고 반복 안에서 나눕니다.

```python
for i in range(10):
    x = i / 10
    print(x)
```

### 5. for 줄 끝의 콜론을 빠뜨렸다

```python
# colon_for.py
for i in range(3)
    print(i)
```

```text
  File "C:\py-practice\colon_for.py", line 2
    for i in range(3)
                     ^
SyntaxError: expected ':'
```

**원인과 해결**: `while`과 같습니다. `for i in range(3):`처럼 줄 끝에 콜론을 붙입니다.

### 6. zip으로 짝지은 묶음의 길이가 달랐다

앞의 `zip_short.py`처럼 오류 없이 마지막 항목이 사라집니다. 원인을 찾기 가장 어려운 실수이므로, 길이가 같아야 하는 묶음에는 `zip(..., strict=True)`(Python 3.10+)를 붙여 `ValueError`로 바로 알아채게 합니다.

## 직접 해 보기

### 문제 1 ⭐ 짝수만 range로

`range`의 step을 써서 2부터 10까지의 짝수를 한 줄에 공백으로 이어 찍으세요. `if`는 쓰지 않습니다.

::: details 정답 보기
```python
# p1_even.py
for n in range(2, 11, 2):
    print(n, end=" ")
print()
```

```text
2 4 6 8 10 
```

10을 포함하려면 stop을 10보다 크게(11) 씁니다.
:::

### 문제 2 ⭐ 글자 세기

문자열 `"바나나 우유와 나나 바"`에 `"나"`가 몇 번 나오는지 `for`로 세어 출력하세요.

::: details 정답 보기
```python
# p2_count_char.py
word = "바나나 우유와 나나 바"
count = 0
for ch in word:
    if ch == "나":
        count += 1
print(f"'나'는 {count}번 나옵니다.")
```

```text
'나'는 4번 나옵니다.
```

문자열 메서드 `word.count("나")`로도 같은 답을 얻을 수 있습니다. 반복으로 직접 세 보면 "나 또는 바" 같은 조건도 쉽게 바꿀 수 있습니다.
:::

### 문제 3 ⭐⭐ 거꾸로 세고 발사

`range`로 10부터 1까지 거꾸로 한 줄에 찍고, 이어서 `발사!`를 찍으세요.

::: details 정답 보기
```python
# p3_countdown.py
for n in range(10, 0, -1):
    print(n, end=" ")
print("발사!")
```

```text
10 9 8 7 6 5 4 3 2 1 발사!
```

stop이 `0`이라 1까지 내려옵니다. step `-1`을 빠뜨리면 빈 범위가 되어 `발사!`만 찍힙니다.
:::

### 문제 4 ⭐⭐ 순위표

이름 리스트 `["김하나", "이두리", "박세나"]`와 점수 리스트 `[95, 88, 76]`을 받아 `1위 김하나 95점`처럼 출력하세요. 두 리스트의 길이가 다르면 오류가 나게 하세요.

::: details 정답 보기
순위 변수를 직접 늘리는 방법입니다.

```python
# p4_ranking_simple.py
names = ["김하나", "이두리", "박세나"]
scores = [95, 88, 76]
rank = 1
for name, score in zip(names, scores, strict=True):
    print(f"{rank}위 {name} {score}점")
    rank += 1
```

`enumerate`와 `zip`을 함께 쓰면 순위 변수를 따로 늘리지 않아도 됩니다. `zip`이 내놓는 `(이름, 점수)` 쌍을 다시 소괄호로 묶어 풀어 담습니다.

```python
# p4_ranking.py
names = ["김하나", "이두리", "박세나"]
scores = [95, 88, 76]
for rank, (name, score) in enumerate(zip(names, scores, strict=True), start=1):
    print(f"{rank}위 {name} {score}점")
```

두 코드의 출력은 같습니다.

```text
1위 김하나 95점
2위 이두리 88점
3위 박세나 76점
```

`strict=True`는 Python 3.10 이상에서 동작합니다.
:::

### 문제 5 ⭐⭐⭐ 별 계단

중첩 반복으로 아래 모양을 찍으세요. 문자열 곱셈(`"*" * 3`)은 쓰지 말고, 안쪽 반복으로 별을 하나씩 붙이세요.

```text
*
**
***
****
*****
```

::: details 정답 보기
```python
# p5_stairs.py
for i in range(1, 6):
    line = ""
    for j in range(i):
        line += "*"
    print(line)
```

```text
*
**
***
****
*****
```

바깥 반복의 `i`가 1, 2, 3, 4, 5로 바뀌고, 안쪽 반복은 그때마다 `i`번 돌며 별을 붙입니다. `line = ""`는 바깥 반복 안에 있어야 줄마다 새로 시작합니다. 바깥 반복 밖(위)에 두면 별이 계속 쌓여 1, 3, 6, 10, 15개가 찍힙니다.
:::

### 문제 6 ⭐⭐⭐ 처음 나오는 15의 배수

숫자 리스트에서 3과 5로 모두 나누어떨어지는 첫 번째 수를 찾아 출력하고, 없으면 "15의 배수가 없습니다."를 출력하세요. `for ... else`를 쓰고, `[4, 9, 22, 30, 41, 45]`와 `[4, 9, 22, 41]` 두 리스트로 확인하세요.

::: details 정답 보기
```python
# p6_find.py
numbers = [4, 9, 22, 30, 41, 45]
for n in numbers:
    if n % 3 == 0 and n % 5 == 0:
        print(f"처음 찾은 15의 배수: {n}")
        break
else:
    print("15의 배수가 없습니다.")

numbers = [4, 9, 22, 41]
for n in numbers:
    if n % 3 == 0 and n % 5 == 0:
        print(f"처음 찾은 15의 배수: {n}")
        break
else:
    print("15의 배수가 없습니다.")
```

```text
처음 찾은 15의 배수: 30
15의 배수가 없습니다.
```

첫 리스트는 30에서 `break`해 45는 보지 않았고 `else`도 건너뛰었습니다. 두 번째 리스트는 끝까지 못 찾아 `else`가 실행되었습니다. 같은 코드를 두 번 쓴 것이 번거롭게 느껴진다면 그것이 바로 다음 레슨에서 함수를 배우는 이유입니다.
:::

## 확인 퀴즈

1. `list(range(2, 10, 3))`의 결과는 무엇인가요?
2. 다음 코드의 출력은 무엇인가요?

   ```python
   for i, ch in enumerate("abc", start=10):
       print(i, ch)
   ```

3. `list(zip([1, 2, 3], "가나"))`의 결과는 무엇이고, 길이가 다를 때 오류를 내게 하려면 무엇을 붙이나요(지원 버전 포함)?
4. `for ... else`의 `else` 블록은 언제 실행되나요?
5. 중첩 반복의 안쪽 반복에서 `break`를 실행하면 어느 반복이 끝나나요?

::: details 정답 보기
1. 실제 실행 결과입니다.

   ```text
   [2, 5, 8]
   ```

   2부터 3씩 건너뛰며 10 바로 앞까지입니다(11은 넘어가므로 포함되지 않습니다).

2. 실제 실행 결과입니다.

   ```text
   10 a
   11 b
   12 c
   ```

3. 실제 실행 결과는 아래와 같습니다. 짧은 쪽(`"가나"`, 2글자)에 맞춰 3은 조용히 버려집니다. `strict=True`를 붙이면 `ValueError`가 나며, Python 3.10부터 쓸 수 있습니다.

   ```text
   [(1, '가'), (2, '나')]
   ```

4. 묶음을 끝까지 다 돌아 `break` 없이 반복이 끝났을 때만 실행됩니다(묶음이 비어 있어도 실행됩니다).
5. `break`가 들어 있는 가장 안쪽 반복 하나만 끝나고, 바깥 반복은 다음 차례로 계속됩니다.
:::

## 정리

- `for 변수 in 묶음:`은 묶음의 값을 하나씩 꺼내 반복하며, 값이 바닥나면 저절로 끝납니다. 묶음을 도는 일에는 `while`보다 `for`가 안전합니다.
- `range(start, stop, step)`은 start부터 stop **바로 앞**까지의 정수를 내놓습니다. 거꾸로 셀 때는 음수 step을 쓰고 start를 더 크게 둡니다.
- 번호가 필요하면 `range(len(...))` 대신 `enumerate(묶음, start=1)`을 씁니다.
- `zip`은 여러 묶음을 같은 위치끼리 짝짓고, 길이가 다르면 짧은 쪽에 맞춰 **조용히** 잘립니다. Python 3.10+에서는 `strict=True`로 막습니다.
- `break` · `continue` · `else`는 `while`과 같은 규칙으로 `for`에서도 동작합니다. 중첩 반복의 `break`는 한 겹만 빠져나갑니다.
- 반복하는 리스트를 그 반복 안에서 지우지 말고, 새 리스트에 담거나 복사본을 반복합니다.

## 다음 단계

[함수 만들기: def · 매개변수 · return](./05-functions)에서 문제 6처럼 여러 번 쓰는 코드를 이름 붙은 함수로 묶고, 값을 넘겨받아 결과를 돌려주는 법을 배웁니다.
