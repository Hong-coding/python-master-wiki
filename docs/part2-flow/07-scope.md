---
title: '스코프: 지역 · 전역 · global · nonlocal'
---

# 스코프: 지역 · 전역 · global · nonlocal

<LessonMeta level="입문" :minutes="40" prev="기본값 · 키워드 인수 · *args · **kwargs로 함수에 값을 넘기는 여러 방법을 배웠습니다." />

## 이번에 배울 것

- 스코프(scope)란 무엇인지: 변수 이름이 **어디서 보이는가**
- 지역 변수(local)와 전역 변수(global)의 차이
- 함수 안에서 바깥 변수를 **읽는 것**과 **바꾸는 것**이 다른 이유
- 입문자를 가장 당황하게 하는 `UnboundLocalError`의 정체
- `global`로 전역 변수 바꾸기, 그리고 되도록 쓰지 않는 이유
- 함수 안의 함수(중첩 함수)와 `nonlocal`
- 이름을 찾는 순서 **LEGB**(Local → Enclosing → Global → Built-in)
- 내장 함수 이름을 덮어쓰는 실수

## 먼저 알아 둘 것

- 함수 정의·호출·`return`([함수 만들기](./05-functions))
- 매개변수와 기본값([인수 심화](./06-arguments))
- `NameError`가 "그런 이름이 없다"는 뜻이라는 것([에러 메시지 읽는 법](../part0-start/06-read-traceback))

## 비유로 이해하기

변수 이름을 **건물 안의 게시판**에 붙은 쪽지라고 생각해 봅니다.

- 한빛 카페 건물 **로비 게시판**(전역)에는 "가게 이름: 한빛 카페"라는 쪽지가 붙어 있습니다. 건물 안 누구나 볼 수 있습니다.
- 주방에는 **주방 게시판**(지역)이 따로 있습니다. 주방에서 붙인 "오늘 우유 3통 남음" 쪽지는 주방 안에서만 보이고, 로비 사람들은 볼 수 없습니다.
- 주방 직원이 어떤 이름을 찾을 때는 **먼저 주방 게시판을 보고, 없으면 로비 게시판을 봅니다.** 그래도 없으면 건물 관리 규정집(내장 함수)을 봅니다.
- 주방 직원이 쪽지를 **새로 붙이면** 항상 주방 게시판에 붙습니다. 로비 게시판의 쪽지를 고치려면 "로비 게시판 것을 고치겠습니다(`global`)"라고 분명히 말해야 합니다.

함수 하나가 주방 하나입니다. 함수를 호출할 때마다 새 주방 게시판이 생기고, 함수가 끝나면 게시판은 치워집니다.

## 개념 설명

### 함수 안에서 만든 변수는 함수 안에서만 보입니다

```python
# local_var.py
def make_receipt():
    total = 4500 + 5000
    print("함수 안:", total)


make_receipt()
print("함수 밖:", total)
```

```text
함수 안: 9500
Traceback (most recent call last):
  File "C:\py-practice\local_var.py", line 8, in <module>
    print("함수 밖:", total)
                      ^^^^^
NameError: name 'total' is not defined
```

`total`은 `make_receipt` **안에서** 만들어졌습니다. 이런 변수를 **지역 변수(local variable)** 라고 합니다. 지역 변수는

- 함수가 호출될 때 생기고,
- 함수 본문 안에서만 보이며,
- 함수가 끝나면 사라집니다.

그래서 함수 밖 8번 줄에서는 `total`이라는 이름을 찾을 수 없습니다. 이름이 보이는 범위를 **스코프(scope, 유효 범위)** 라고 부릅니다. `total`의 스코프는 `make_receipt` 함수 안입니다.

매개변수도 지역 변수입니다.

```python
# param_local.py
def add_tax(price):
    tax = int(price * 0.1)
    return price + tax


print(add_tax(5000))
print(price)
```

```text
5500
Traceback (most recent call last):
  File "C:\py-practice\param_local.py", line 8, in <module>
    print(price)
          ^^^^^
NameError: name 'price' is not defined. Did you mean: 'print'?
```

`price`와 `tax`는 둘 다 `add_tax`의 지역 변수입니다. Python 3.10부터는 이름이 비슷한 다른 이름을 `Did you mean: 'print'?`처럼 추천해 주는데, 여기서는 엉뚱한 추천이니 무시합니다.

함수 안에서 계산한 값을 밖에서 쓰고 싶다면 **`return`으로 돌려주고, 부른 쪽에서 변수에 담는 것**이 정석입니다. 지역 변수를 밖에서 보려고 애쓰지 않습니다.

::: tip 지역 변수가 있어서 좋은 점
함수마다 자기만의 게시판이 있으니, 서로 다른 함수에서 `total`, `i`, `price` 같은 흔한 이름을 마음 놓고 써도 서로 덮어쓰지 않습니다. 프로그램이 커져도 함수 하나만 읽으면 그 함수를 이해할 수 있는 것은 지역 스코프 덕분입니다.
:::

### 함수 밖에서 만든 변수는 전역 변수입니다

파일 맨 바깥(어느 함수에도 속하지 않은 곳)에서 만든 변수는 **전역 변수(global variable)** 입니다. 정확히는 "이 파일(모듈) 전체에서 보이는 변수"입니다. 함수 안에서도 **읽을 수** 있습니다.

```python
# read_global.py
shop_name = "한빛 카페"


def print_header():
    print(f"=== {shop_name} ===")


print_header()
shop_name = "한빛 카페 본점"
print_header()
```

```text
=== 한빛 카페 ===
=== 한빛 카페 본점 ===
```

- `print_header` 안에는 `shop_name`이 없습니다. 그래서 Python은 바깥(전역)에서 찾아 씁니다.
- 함수는 **호출되는 순간의** 전역 값을 읽습니다. 두 번째 호출 전에 `shop_name`을 바꿨으므로 바뀐 값이 찍힙니다.

전역 변수는 이처럼 여러 함수가 함께 쓰는 **설정값·상수**(바뀌지 않는 값)에 어울립니다. 상수는 관례상 `SHOP_NAME`, `TAX_RATE`처럼 대문자로 이름을 짓습니다.

### 같은 이름을 함수 안에서 대입하면 새 지역 변수가 됩니다

함수 안에서 전역 변수와 **같은 이름에 값을 대입**하면 어떻게 될까요?

```python
# shadow.py
count = 10


def show():
    count = 99
    print("함수 안 count:", count)


show()
print("함수 밖 count:", count)
```

```text
함수 안 count: 99
함수 밖 count: 10
```

전역 `count`는 바뀌지 않았습니다. 함수 안의 `count = 99`는 전역 변수를 고친 것이 아니라 **같은 이름의 지역 변수를 새로 만든 것**입니다. 이렇게 안쪽 이름이 바깥 이름을 가리는 것을 **가림(shadowing)** 이라고 합니다.

여기서 Python의 핵심 규칙이 나옵니다.

::: info 규칙: 함수 안에서 대입하는 이름은 그 함수의 지역 변수입니다
함수 본문 **어디에서든** 어떤 이름에 대입(`=`, `+=`, `for 이름 in`, 매개변수 등)하면, Python은 그 이름을 **함수 전체에서** 지역 변수로 취급합니다. 이 판단은 함수를 실행하기 전, 코드를 읽는 단계에서 이미 끝납니다.
:::

"대입이 아래쪽에 있어도 함수 전체에서 지역"이라는 점이 다음 절의 오류로 이어집니다.

### UnboundLocalError: 읽기 전에 대입한 것으로 판단된 변수

손님이 올 때마다 방문자 수를 1씩 늘리려고 합니다.

```python
# unbound.py
visitors = 0


def welcome():
    print(f"어서 오세요. 현재 방문자 {visitors}명")
    visitors = visitors + 1


welcome()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unbound.py", line 10, in <module>
    welcome()
    ~~~~~~~^^
  File "C:\py-practice\unbound.py", line 6, in welcome
    print(f"어서 오세요. 현재 방문자 {visitors}명")
                                      ^^^^^^^^
UnboundLocalError: cannot access local variable 'visitors' where it is not associated with a value
```

`print`는 전역 `visitors`를 읽으면 될 것 같은데 왜 오류일까요? 앞의 규칙 때문입니다.

1. Python은 `welcome`을 실행하기 전에 본문을 훑어보고 7번 줄의 `visitors = ...`(대입)을 발견합니다.
2. 그래서 `visitors`를 **함수 전체에서 지역 변수**로 정합니다. 전역 `visitors`는 이 함수 안에서 더 이상 보이지 않습니다.
3. 6번 줄에서 지역 변수 `visitors`를 읽으려 했지만, 아직 값이 담기지 않았습니다(대입은 7번 줄).
4. "지역 변수인데 아직 값이 연결되지(bound) 않았다" → `UnboundLocalError`.

오류 메시지를 그대로 읽으면 "값이 연결되지 않은 지역 변수 `visitors`에 접근할 수 없습니다"입니다. 트레이스백이 두 단계로 나온 것은 10번 줄의 호출 안으로 들어가 6번 줄에서 오류가 났기 때문입니다(아래쪽이 실제 오류 위치).

`+=`도 대입이므로 같은 오류가 납니다. 실무에서는 이 모양을 더 자주 만납니다.

```python
# unbound2.py
visitors = 0


def welcome():
    visitors += 1


welcome()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\unbound2.py", line 9, in <module>
    welcome()
    ~~~~~~~^^
  File "C:\py-practice\unbound2.py", line 6, in welcome
    visitors += 1
    ^^^^^^^^
UnboundLocalError: cannot access local variable 'visitors' where it is not associated with a value
```

`visitors += 1`은 `visitors = visitors + 1`과 같습니다. 대입이 있으니 지역 변수이고, 오른쪽의 `visitors`를 읽는 순간 아직 값이 없습니다.

```mermaid
flowchart TD
  a["함수 본문을 미리 훑어봄"] --> b{"이 이름에 대입하는 줄이<br/>본문 어딘가에 있나?"}
  b -->|"아니요"| r["읽기만 함<br/>→ 바깥(전역)에서 찾음"]
  b -->|"예"| l["함수 전체에서 지역 변수"]
  l --> c{"읽는 시점에<br/>이미 값이 담겼나?"}
  c -->|"예"| ok["지역 값 사용"]
  c -->|"아니요"| err["UnboundLocalError"]
```

읽기만 하는 이름은 바깥에서 찾고, 대입이 하나라도 있는 이름은 지역 변수로 정해집니다. 지역 변수로 정해졌는데 값이 담기기 전에 읽으면 `UnboundLocalError`가 납니다. 해결 방법은 세 가지이고, 아래 절에서 차례로 봅니다.

1. **값을 매개변수로 받고 `return`으로 돌려준다** (가장 권장)
2. `global`로 "이 이름은 전역 변수"라고 선언한다
3. 중첩 함수라면 `nonlocal`로 "바깥 함수의 변수"라고 선언한다

### global: 전역 변수를 바꾸겠다는 선언

함수 맨 앞에 `global 이름`을 쓰면, 그 함수 안에서 그 이름은 지역 변수가 아니라 **전역 변수**를 가리킵니다.

```python
# global_kw.py
visitors = 0


def welcome(name):
    global visitors
    visitors += 1
    print(f"{name}님 어서 오세요. (오늘 {visitors}번째 손님)")


welcome("김하나")
welcome("이두리")
print("오늘 방문자 수:", visitors)
```

```text
김하나님 어서 오세요. (오늘 1번째 손님)
이두리님 어서 오세요. (오늘 2번째 손님)
오늘 방문자 수: 2
```

`global visitors` 덕분에 `visitors += 1`이 전역 `visitors`를 고쳤고, 함수 밖에서도 바뀐 값 `2`가 보입니다. `global` 선언은 그 이름을 쓰기 **전에**, 보통 함수 맨 첫 줄에 둡니다.

### global 대신 매개변수와 return을 쓰세요

`global`은 동작하지만, 되도록 쓰지 않는 것이 좋습니다.

- 함수 안을 읽지 않으면 그 함수가 **어떤 전역 변수를 몰래 바꾸는지** 알 수 없습니다.
- 여러 함수가 같은 전역 변수를 바꾸면, 값이 이상할 때 누가 바꿨는지 추적하기 어렵습니다.
- 같은 함수를 같은 인수로 불러도 전역 값에 따라 결과가 달라져 시험하기 어렵습니다.

같은 일을 매개변수와 `return`으로 해 봅니다.

```python
# return_instead.py
def welcome(name, visitors):
    visitors += 1
    print(f"{name}님 어서 오세요. (오늘 {visitors}번째 손님)")
    return visitors


visitors = 0
visitors = welcome("김하나", visitors)
visitors = welcome("이두리", visitors)
print("오늘 방문자 수:", visitors)
```

```text
김하나님 어서 오세요. (오늘 1번째 손님)
이두리님 어서 오세요. (오늘 2번째 손님)
오늘 방문자 수: 2
```

결과는 같지만 이제 `welcome`은 **받은 값으로 계산해 돌려줄 뿐** 바깥을 건드리지 않습니다. 함수 이름과 호출 줄만 봐도 `visitors`가 바뀐다는 것이 드러납니다. 함수 안의 `visitors`는 매개변수(지역 변수)이므로 `UnboundLocalError`도 나지 않습니다.

```mermaid
flowchart LR
  subgraph g["global 방식"]
    w1["welcome()"] -.->|"몰래 고침"| gv[("전역 visitors")]
  end
  subgraph r["return 방식"]
    v1["visitors = 0"] -->|"인수로 넘김"| w2["welcome(name, visitors)"]
    w2 -->|"return 새 값"| v2["visitors = 결과"]
  end
```

`global` 방식은 함수가 바깥 변수를 직접 고치므로 호출하는 줄에는 아무 흔적이 없습니다. `return` 방식은 값이 들어가고 나오는 길이 호출하는 줄에 모두 보입니다. 상태(계속 바뀌는 값)를 여러 함수가 함께 다뤄야 할 만큼 커지면 [클래스](../part6-oop/01-class-basics)로 묶는 것이 다음 단계입니다.

### 리스트는 고칠 수 있는데, 다시 대입하면 안 되는 이유

전역 리스트에 `append`하는 함수는 `global` 없이도 동작합니다. 그런데 같은 리스트를 비우려고 `= []`를 쓰면 동작하지 않습니다.

```python
# list_mutate.py
orders = []


def add_order(menu):
    orders.append(menu)


def reset_orders():
    orders = []


add_order("아메리카노")
add_order("카페라테")
reset_orders()
print(orders)
```

```text
['아메리카노', '카페라테']
```

- `add_order`의 `orders.append(menu)`는 `orders`라는 이름에 **대입하지 않습니다.** 이름 `orders`를 **읽어서** 전역 리스트를 찾은 뒤, 그 리스트 **안의 내용**을 바꿀 뿐입니다. 그래서 지역 변수가 생기지 않고 전역 리스트가 바뀝니다.
- `reset_orders`의 `orders = []`는 이름에 **대입**합니다. 그래서 새 지역 변수 `orders`가 생겨 빈 리스트를 담고, 함수가 끝나면 사라집니다. 전역 리스트는 그대로입니다.

"이름에 새 값을 붙이는 것(대입)"과 "이름이 가리키는 객체의 내용을 바꾸는 것(변경)"은 다릅니다. 이 구별은 [변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 자세히 다룹니다. 전역 리스트를 비우고 싶다면 `orders.clear()`처럼 내용을 바꾸는 메서드를 쓰면 됩니다. 다만 이 역시 함수가 바깥 데이터를 몰래 바꾸는 것이므로, 리스트를 인수로 넘겨받는 편이 읽기 좋습니다.

### 함수 안의 함수와 Enclosing 스코프

함수 안에서 또 함수를 정의할 수 있습니다. 이것을 **중첩 함수(nested function)** 라고 합니다. 안쪽 함수는 바깥 함수의 지역 변수를 **읽을 수** 있습니다.

```python
# nested.py
def make_report():
    shop = "한빛 카페"

    def line(menu, price):
        print(f"[{shop}] {menu}: {price}원")

    line("아메리카노", 4500)
    line("카페라테", 5000)


make_report()
```

```text
[한빛 카페] 아메리카노: 4500원
[한빛 카페] 카페라테: 5000원
```

`line` 안에는 `shop`이 없으므로 한 겹 바깥인 `make_report`의 지역 변수 `shop`을 찾아 씁니다. 안쪽 함수 입장에서 바깥 함수의 스코프를 **둘러싼 스코프(Enclosing scope)** 라고 부릅니다. `line`은 `make_report` 안에서만 쓰는 도우미 함수라서 밖에 꺼내 두지 않았습니다.

### nonlocal: 바깥 함수의 변수를 바꾸겠다는 선언

안쪽 함수에서 바깥 함수의 변수를 **바꾸려고** 하면, 전역 변수 때와 같은 이유로 `UnboundLocalError`가 납니다.

```python
# nonlocal_need.py
def make_counter():
    count = 0

    def increase():
        count += 1
        return count

    return increase()


print(make_counter())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\nonlocal_need.py", line 12, in <module>
    print(make_counter())
          ~~~~~~~~~~~~^^
  File "C:\py-practice\nonlocal_need.py", line 9, in make_counter
    return increase()
  File "C:\py-practice\nonlocal_need.py", line 6, in increase
    count += 1
    ^^^^^
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

트레이스백이 세 단계입니다. 12번 줄 → `make_counter` 9번 줄 → `increase` 6번 줄 순서로 들어가 맨 아래에서 오류가 났습니다. `count += 1`이 대입이므로 `count`는 `increase`의 지역 변수가 되었고, 값이 없는 상태에서 읽었습니다.

이번에는 `global`이 아니라 **`nonlocal`** 을 씁니다. "이 이름은 지역도 전역도 아닌, 나를 둘러싼 바깥 함수의 변수"라는 선언입니다.

```python
# nonlocal_kw.py
def count_orders(menus):
    total = 0

    def add(menu):
        nonlocal total
        total += 1
        print(f"{total}. {menu}")

    for m in menus:
        add(m)
    return total


n = count_orders(["아메리카노", "카페라테", "마들렌"])
print("주문 수:", n)
```

```text
1. 아메리카노
2. 카페라테
3. 마들렌
주문 수: 3
```

`nonlocal total` 덕분에 `add` 안의 `total += 1`이 `count_orders`의 `total`을 고쳤습니다.

`nonlocal`은 **바깥 함수의 변수**에만 쓸 수 있습니다. 전역 변수에 쓰면 문법 오류입니다.

```python
# nonlocal_global_err.py
count = 0


def increase():
    nonlocal count
    count += 1
```

```text
  File "C:\py-practice\nonlocal_global_err.py", line 6
    nonlocal count
    ^^^^^^^^^^^^^^
SyntaxError: no binding for nonlocal 'count' found
```

`increase`를 둘러싼 함수가 없으므로 "nonlocal `count`가 연결될 곳을 찾지 못했다"는 오류입니다. 전역 변수는 `global`, 바깥 함수의 변수는 `nonlocal`입니다.

| 선언 | 가리키는 곳 | 쓰는 곳 |
|---|---|---|
| (선언 없음) + 대입 | 지역 변수 | 어디서나 |
| `global 이름` | 모듈(파일)의 전역 변수 | 함수 안 |
| `nonlocal 이름` | 가장 가까운 바깥 함수의 변수 | 중첩 함수 안 |

### 맛보기: 상태를 기억하는 함수(클로저)

`nonlocal`이 진짜 쓸모 있는 곳은 **바깥 함수가 안쪽 함수를 돌려줄 때**입니다.

```python
# closure_counter.py
def make_counter():
    count = 0

    def increase():
        nonlocal count
        count += 1
        return count

    return increase


ticket = make_counter()
print(ticket())
print(ticket())
print(ticket())

other = make_counter()
print(other())
```

```text
1
2
3
1
```

- `make_counter()`는 `increase` 함수를 **호출하지 않고** 함수 그 자체를 돌려줍니다(`return increase`, 괄호 없음). 함수도 값이라는 것을 [함수 만들기](./05-functions)에서 봤습니다.
- `make_counter`는 이미 끝났는데도, 돌려받은 `ticket`은 `count`를 기억하고 부를 때마다 1씩 늘립니다. 안쪽 함수가 바깥 함수의 변수를 붙들고 있는 것을 **클로저(closure)** 라고 합니다.
- `other = make_counter()`는 `make_counter`를 새로 호출했으므로 **새 `count`** 를 가진 별개의 카운터입니다. 그래서 `1`부터 다시 셉니다.

클로저는 [데코레이터](../part7-intermediate/02-decorator)를 이해하는 바탕이 됩니다. 지금은 "안쪽 함수가 바깥 변수를 기억할 수 있고, 바꾸려면 `nonlocal`이 필요하다" 정도만 알아 둡니다.

### LEGB: 이름을 찾는 순서

지금까지 본 스코프를 모으면 네 겹입니다. Python은 어떤 이름을 **읽을 때** 안쪽부터 바깥쪽으로 이 순서대로 찾고, 처음 찾은 것을 씁니다.

| 순서 | 스코프 | 뜻 | 예 |
|---|---|---|---|
| L | Local(지역) | 지금 실행 중인 함수 안 | 함수 안의 변수, 매개변수 |
| E | Enclosing(둘러싼) | 바깥 함수들 안(안쪽부터) | 중첩 함수에서 본 바깥 함수의 변수 |
| G | Global(전역) | 이 파일(모듈)의 맨 바깥 | 파일 맨 위의 `shop_name` |
| B | Built-in(내장) | Python이 처음부터 준비해 둔 이름 | `print`, `len`, `sum`, `range` |

```mermaid
flowchart TB
  subgraph B["B: 내장 (print, len, sum ...)"]
    subgraph G["G: 전역 (파일 맨 바깥)"]
      subgraph E["E: 바깥 함수 outer"]
        L["L: 안쪽 함수 inner"]
      end
    end
  end
```

안쪽 상자에서는 바깥 상자의 이름이 보이지만, 바깥 상자에서는 안쪽 상자의 이름이 보이지 않습니다. 이름을 찾을 때는 L에서 시작해 E, G, B 순서로 한 겹씩 바깥으로 나가고, B에서도 없으면 `NameError`입니다.

네 겹에 모두 같은 이름이 있는 예입니다.

```python
# legb.py
name = "전역 G"


def outer():
    name = "바깥 함수 E"

    def inner():
        name = "지역 L"
        print("inner:", name)

    inner()
    print("outer:", name)


outer()
print("모듈:", name)
print("내장 B:", len("한빛"))
```

```text
inner: 지역 L
outer: 바깥 함수 E
모듈: 전역 G
내장 B: 2
```

각 위치에서 가장 가까운 `name`이 쓰였습니다. `len`은 어디에서도 정의하지 않았으므로 B(내장)까지 가서 찾았습니다.

안쪽에 이름이 없으면 바깥으로 나가며 찾습니다.

```python
# legb_lookup.py
name = "전역 G"


def outer():
    def inner():
        print("inner가 찾은 name:", name)

    inner()


outer()
```

```text
inner가 찾은 name: 전역 G
```

`inner`(L)에도 `outer`(E)에도 `name`이 없으므로 G까지 나가서 `"전역 G"`를 찾았습니다.

::: tip LEGB는 "읽기" 규칙, 대입은 언제나 L
LEGB는 이름을 **읽을 때** 찾는 순서입니다. 이름에 **대입할 때**는 찾지 않고 무조건 지역(L)에 만듭니다. 바깥에 대입하려면 `global`(G) 또는 `nonlocal`(E)로 미리 말해야 합니다. 이 한 문장이 이 레슨의 핵심입니다.
:::

### if와 for는 스코프를 만들지 않습니다

다른 언어(Java, C#, JavaScript의 `let`)를 배운 적이 있다면 놀랄 수 있는 부분입니다. Python에서 새 스코프를 만드는 것은 **함수**(그리고 나중에 배울 클래스)뿐입니다. `if`, `for`, `while` 블록은 스코프를 만들지 않습니다.

```python
# loop_var.py
for i in range(3):
    message = f"{i}번 주문"

print(i)
print(message)

if True:
    inside_if = "if 안에서 만든 변수"
print(inside_if)
```

```text
2
2번 주문
if 안에서 만든 변수
```

반복이 끝난 뒤에도 `i`와 `message`가 남아 있고, 마지막 반복의 값(`2`, `"2번 주문"`)을 담고 있습니다. `if` 안에서 만든 변수도 밖에서 보입니다. 단, `if` 조건이 거짓이어서 대입이 실행되지 않았다면 그 변수는 만들어지지 않으므로 `NameError`가 납니다. 블록 밖에서 쓸 변수는 블록 **앞에서** 먼저 만들어 두는 편이 안전합니다.

### 지금 보이는 이름 확인하기: locals와 globals

내장 함수 `locals()`는 현재 지역 스코프의 이름과 값을, `globals()`는 전역 스코프의 이름과 값을 딕셔너리로 돌려줍니다.

```python
# globals_locals.py
shop = "한빛 카페"


def show(menu):
    price = 4500
    print(locals())


show("아메리카노")
print("shop" in globals())
```

```text
{'menu': '아메리카노', 'price': 4500}
True
```

`show` 안의 지역 변수는 매개변수 `menu`와 `price` 두 개뿐이고, `shop`은 전역에 있습니다. 디버깅할 때 "이 시점에 어떤 변수가 있지?"가 궁금하면 잠깐 찍어 볼 수 있습니다. 프로그램의 동작을 `locals()`나 `globals()`에 의존하게 만들지는 않습니다.

## 자주 하는 실수

### 1. 함수 안 변수를 밖에서 쓰려 했다

```python
# q2_bug.py
def calc_total(prices):
    total = 0
    for p in prices:
        total += p


calc_total([4500, 5000])
print(total)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\q2_bug.py", line 9, in <module>
    print(total)
          ^^^^^
NameError: name 'total' is not defined
```

**원인**: `total`은 `calc_total`의 지역 변수라서 함수가 끝나면 사라집니다.

**해결**: 함수 끝에 `return total`을 쓰고, 부른 쪽에서 `total = calc_total([4500, 5000])`처럼 받습니다(직접 해 보기 문제 2).

### 2. 전역 변수를 함수 안에서 고치려다 UnboundLocalError가 났다

```python
# q3_bug.py
stock = 10


def sell(count):
    stock = stock - count
    print(f"{count}개 판매, 남은 재고 {stock}개")


sell(3)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\q3_bug.py", line 10, in <module>
    sell(3)
    ~~~~^^^
  File "C:\py-practice\q3_bug.py", line 6, in sell
    stock = stock - count
            ^^^^^
UnboundLocalError: cannot access local variable 'stock' where it is not associated with a value
```

**원인**: `stock = ...` 대입 때문에 `stock`은 `sell`의 지역 변수가 되었고, 오른쪽의 `stock`을 읽을 때 아직 값이 없습니다. 오류 위치 표시(`^^^^^`)가 오른쪽 `stock`을 가리키는 것을 보면 "읽다가" 난 오류임을 알 수 있습니다.

**해결**: 재고를 매개변수로 받고 `return`으로 돌려주는 것을 먼저 고려합니다. 꼭 전역을 고쳐야 한다면 함수 첫 줄에 `global stock`을 씁니다(직접 해 보기 문제 3).

### 3. 내장 함수 이름을 변수로 덮어썼다

```python
# builtin_shadow.py
prices = [4500, 5000, 3000]
sum = 0
for p in prices:
    sum += p
print("합계:", sum)

print(sum([1, 2, 3]))
```

```text
합계: 12500
Traceback (most recent call last):
  File "C:\py-practice\builtin_shadow.py", line 8, in <module>
    print(sum([1, 2, 3]))
          ~~~^^^^^^^^^^^
TypeError: 'int' object is not callable
```

**원인**: `sum = 0`으로 전역(G)에 `sum`이라는 변수를 만들었습니다. LEGB 순서상 G가 B보다 먼저 찾아지므로, 그 뒤의 `sum(...)`은 내장 함수가 아니라 정수 `12500`을 호출하려 한 것이 됩니다. "`'int'` 객체는 호출할 수 없다"는 뜻입니다.

**해결**: `total`, `price_sum`처럼 내장 이름과 겹치지 않는 이름을 씁니다. 자주 덮어쓰는 내장 이름은 `sum`, `max`, `min`, `list`, `dict`, `str`, `type`, `id`, `input`입니다. REPL에서 실수로 덮어썼다면 `del sum`으로 내가 만든 이름을 지우면 내장 함수가 다시 보입니다.

### 4. 전역 변수에 nonlocal을 썼다

앞의 `nonlocal_global_err.py`처럼 바깥 함수가 없는 곳에서 `nonlocal`을 쓰면 `SyntaxError: no binding for nonlocal 'count' found`가 납니다.

**원인**: `nonlocal`은 둘러싼 **함수**의 변수만 가리킬 수 있습니다.

**해결**: 전역 변수라면 `global`을 씁니다. 더 좋은 방법은 매개변수와 `return`으로 바꾸는 것입니다.

### 5. global 선언을 남발했다

오류는 나지 않지만 흔한 나쁜 습관입니다. 함수마다 `global`을 붙여 전역 변수를 고치면, 값이 이상해졌을 때 어느 함수가 언제 바꿨는지 찾기 어렵고 함수를 따로 떼어 시험할 수 없습니다.

**해결**: "함수는 인수로 받아 `return`으로 돌려준다"를 기본으로 삼습니다. 여러 함수가 같은 상태를 계속 고쳐야 한다면 [클래스](../part6-oop/01-class-basics)를 고려합니다. 읽기만 하는 설정값(`TAX_RATE = 0.1`)은 전역 상수로 두어도 괜찮습니다.

## 직접 해 보기

### 문제 1 ⭐ 출력 예상하기

실행하기 전에 출력을 예상해 보세요.

```python
# q1.py
menu = "아메리카노"


def change():
    menu = "카페라테"
    print("A:", menu)


change()
print("B:", menu)
```

::: details 정답 보기
```text
A: 카페라테
B: 아메리카노
```

함수 안의 `menu = "카페라테"`는 전역 `menu`를 바꾸지 않고 같은 이름의 **지역 변수**를 새로 만듭니다. 함수 밖의 `menu`는 그대로 `"아메리카노"`입니다.
:::

### 문제 2 ⭐ NameError 고치기

"자주 하는 실수 1"의 `q2_bug.py`가 합계 `9500`을 찍도록 고쳐 보세요. `global`은 쓰지 않습니다.

::: details 정답 보기
```python
# q2.py
def calc_total(prices):
    total = 0
    for p in prices:
        total += p
    return total


total = calc_total([4500, 5000])
print(total)
```

```text
9500
```

함수 안의 `total`과 함수 밖의 `total`은 이름만 같은 **서로 다른 변수**입니다. 값은 `return`을 통해 밖으로 전달됩니다.
:::

### 문제 3 ⭐⭐ 재고 차감 두 가지 방법

"자주 하는 실수 2"의 `q3_bug.py`를 (1) `global`을 써서, (2) 매개변수와 `return`을 써서 각각 고치고, `sell(3)`, `sell(2)`를 차례로 실행해 남은 재고가 7개, 5개가 되게 하세요.

::: details 정답 보기
(1) `global` 사용:

```python
# q3a.py
stock = 10


def sell(count):
    global stock
    stock = stock - count
    print(f"{count}개 판매, 남은 재고 {stock}개")


sell(3)
sell(2)
```

```text
3개 판매, 남은 재고 7개
2개 판매, 남은 재고 5개
```

(2) 매개변수와 `return` 사용:

```python
# q3b.py
def sell(stock, count):
    stock = stock - count
    print(f"{count}개 판매, 남은 재고 {stock}개")
    return stock


stock = 10
stock = sell(stock, 3)
stock = sell(stock, 2)
```

```text
3개 판매, 남은 재고 7개
2개 판매, 남은 재고 5개
```

결과는 같지만 (2)는 호출하는 줄에서 `stock`이 바뀐다는 것이 보이고, `sell`을 따로 떼어 `sell(10, 3)`처럼 시험할 수 있습니다. 이 위키는 (2)를 권장합니다.
:::

### 문제 4 ⭐⭐ LEGB 따라가기

출력을 예상하고, 각 줄의 `x`를 어느 스코프에서 찾았는지 말해 보세요.

```python
# q4.py
x = "G"


def outer():
    x = "E"

    def inner():
        print("1:", x)

    inner()
    print("2:", x)


outer()
print("3:", x)
```

::: details 정답 보기
```text
1: E
2: E
3: G
```

1. `inner`에는 `x`가 없으므로(L 없음) 바깥 함수 `outer`(E)에서 `"E"`를 찾았습니다.
2. `outer`에서는 자기 지역 변수(`outer` 입장에서는 L) `"E"`를 썼습니다.
3. 모듈 맨 바깥에서는 전역(G) `"G"`를 썼습니다.
:::

### 문제 5 ⭐⭐⭐ 도장 카드 만들기

손님 이름을 받아 **도장 찍는 함수**를 돌려주는 `make_stamp_card(name)`을 만드세요. 돌려받은 함수를 부를 때마다 도장이 하나 늘고, 10개가 되면 무료 음료 안내를 찍은 뒤 도장을 0개로 되돌립니다. 손님마다 도장 수가 따로 세어져야 합니다.

```text
김하나님 도장 1개
...
김하나님 도장 9개
김하나님, 도장 10개! 무료 음료를 드립니다.
이두리님 도장 1개
```

::: details 정답 보기
```python
# q5.py
def make_stamp_card(name):
    stamps = 0

    def stamp():
        nonlocal stamps
        stamps += 1
        if stamps == 10:
            print(f"{name}님, 도장 10개! 무료 음료를 드립니다.")
            stamps = 0
        else:
            print(f"{name}님 도장 {stamps}개")

    return stamp


hana = make_stamp_card("김하나")
duri = make_stamp_card("이두리")
for _ in range(10):
    hana()
duri()
```

```text
김하나님 도장 1개
김하나님 도장 2개
김하나님 도장 3개
김하나님 도장 4개
김하나님 도장 5개
김하나님 도장 6개
김하나님 도장 7개
김하나님 도장 8개
김하나님 도장 9개
김하나님, 도장 10개! 무료 음료를 드립니다.
이두리님 도장 1개
```

- `stamps`는 `make_stamp_card`의 지역 변수이고, 안쪽 `stamp`가 `nonlocal`로 고칩니다.
- `name`은 읽기만 하므로 `nonlocal`이 필요 없습니다(LEGB의 E에서 찾음).
- `make_stamp_card`를 두 번 호출했으므로 `hana`와 `duri`는 각자의 `stamps`를 가집니다. 그래서 이두리는 1개부터 시작합니다.
- `for _ in range(10)`의 `_`는 "반복 변수를 쓰지 않는다"는 관례적인 이름입니다.
:::

## 확인 퀴즈

1. 함수 안에서 만든 변수를 함수가 끝난 뒤 밖에서 읽으면 어떤 오류가 나나요?
2. 함수 안에서 전역 변수를 **읽기만** 할 때도 `global`이 필요한가요?
3. 다음 코드가 `UnboundLocalError`를 내는 이유를 한 문장으로 설명하세요.

   ```python
   n = 0
   def f():
       n += 1
   f()
   ```

4. LEGB의 네 글자는 각각 무엇을 뜻하고, 어느 순서로 찾나요?
5. `global`과 `nonlocal`은 각각 어떤 변수를 가리키나요?

::: details 정답 보기
1. `NameError: name '...' is not defined`. 지역 변수는 함수가 끝나면 사라집니다.
2. 필요 없습니다. 함수 안에 그 이름의 대입이 없으면 LEGB 순서로 전역까지 찾아 읽습니다. `global`은 전역 변수에 **대입**할 때만 필요합니다.
3. `n += 1`이 대입이라서 `n`이 `f`의 지역 변수로 정해졌는데, 값이 담기기 전에 `n`을 읽으려 했기 때문입니다.
4. Local(지역) → Enclosing(둘러싼 바깥 함수) → Global(전역, 모듈) → Built-in(내장) 순서로, 안쪽부터 바깥쪽으로 찾습니다.
5. `global`은 모듈(파일) 맨 바깥의 전역 변수를, `nonlocal`은 가장 가까운 바깥 함수의 지역 변수를 가리킵니다.
:::

## 정리

- 스코프는 이름이 보이는 범위입니다. 새 스코프를 만드는 것은 함수(와 클래스)뿐이고, `if`·`for`는 만들지 않습니다.
- 함수 안에서 대입한 이름(매개변수 포함)은 그 함수 **전체**에서 지역 변수이고, 함수가 끝나면 사라집니다.
- 이름을 읽을 때는 LEGB(지역 → 둘러싼 함수 → 전역 → 내장) 순서로 찾습니다. 대입은 언제나 지역에 합니다.
- 대입 때문에 지역 변수가 된 이름을 값이 담기기 전에 읽으면 `UnboundLocalError`가 납니다.
- 전역 변수를 고치려면 `global`, 바깥 함수의 변수를 고치려면 `nonlocal`을 씁니다. 하지만 기본은 **매개변수로 받고 `return`으로 돌려주기**입니다.
- `sum`, `list`, `max` 같은 내장 이름을 변수 이름으로 쓰지 않습니다.

## 다음 단계

Part 2를 마쳤습니다. 이제 조건·반복·함수로 프로그램의 흐름을 만들 수 있습니다. 다음 파트 [Part 3. 자료구조](../part3-collections/)에서는 이 레슨들에서 잠깐씩 만난 리스트·튜플·딕셔너리·집합을 제대로 배우고, 컴프리헨션과 정렬로 데이터를 짧고 정확하게 가공합니다.
