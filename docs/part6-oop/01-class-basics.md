---
title: 클래스와 인스턴스
---

# 클래스와 인스턴스

<LessonMeta level="중급" :minutes="50" prev="uv로 프로젝트를 만들고 패키지를 설치·관리했습니다." />

## 이번에 배울 것

- 클래스(class)가 무엇이고, 딕셔너리와 함수만으로 짤 때보다 무엇이 나아지는지
- `class` 문으로 클래스를 만들고, 클래스를 불러 **인스턴스(instance)** 를 만드는 법
- 인스턴스를 만들 때 자동으로 불리는 `__init__` 메서드와, 첫 매개변수 `self`의 정체
- **인스턴스 속성**과 **클래스 속성**의 차이, 그리고 리스트를 클래스 속성에 두었을 때 생기는 함정
- `type()`, `isinstance()`, `__dict__`로 객체 속을 들여다보는 법
- 처음 클래스를 만들 때 거의 모두가 한 번씩 겪는 오류 다섯 가지

## 먼저 알아 둘 것

- 함수를 만들고 부르는 법([함수 만들기: def · 매개변수 · return](../part2-flow/05-functions))
- 딕셔너리와 리스트([딕셔너리: 키로 찾는 자료](../part3-collections/03-dict))
- 변경 가능한 값과 이름표의 관계([변경 가능성과 복사](../part3-collections/08-mutability-copy)) — 클래스 속성 함정을 이해할 때 다시 씁니다.

이 파트의 예제는 표준 라이브러리만 씁니다. 실습 폴더 `C:\py-practice`(macOS/Linux는 `~/py-practice`)에 파일을 만들고 터미널에서 `python 파일이름.py`(Windows는 `py 파일이름.py`도 가능)로 실행합니다.

## 비유로 이해하기

클래스는 **붕어빵 틀**, 인스턴스는 **그 틀로 구운 붕어빵**입니다.

- 틀은 하나지만 붕어빵은 여러 개 구울 수 있습니다.
- 모든 붕어빵은 같은 모양(같은 속성 이름, 같은 메서드)을 갖지만, 속에 든 것(팥, 슈크림)은 하나하나 다를 수 있습니다. 이것이 **인스턴스마다 다른 속성 값**입니다.
- 틀에 새겨진 상표 "한빛 붕어빵"은 모든 붕어빵이 함께 씁니다. 이것이 **클래스 속성**입니다.

조금 더 실무에 가까운 비유로는 **주문서 양식**이 있습니다. 한빛 카페의 주문서 양식(클래스)에는 "손님 이름 · 메뉴 · 수량" 칸이 있고, 손님이 올 때마다 양식을 한 장 뜯어 칸을 채운 것(인스턴스)이 쌓입니다. 양식 아래에 인쇄된 "한빛 카페 · 영업시간 9시~21시"는 모든 주문서에 똑같이 찍혀 있습니다(클래스 속성).

## 개념 설명

### 왜 클래스가 필요할까: 딕셔너리로 짤 때의 불편

지금까지 배운 것만으로 카페 주문을 다루면 딕셔너리와 함수를 씁니다.

```python
# order_dict.py
def make_order(customer, menu, price, qty):
    return {"customer": customer, "menu": menu, "price": price, "qty": qty}


def order_total(order):
    return order["price"] * order["qty"]


o1 = make_order("김하나", "아메리카노", 4500, 2)
o2 = make_order("이두리", "카페라테", 5000, 1)
print(order_total(o1), order_total(o2))

o3 = {"customer": "박세나", "menu": "녹차", "prcie": 4800, "qty": 1}  # 키 오타
print(order_total(o3))
```

```text
9000 5000
Traceback (most recent call last):
  File "C:\py-practice\order_dict.py", line 15, in <module>
    print(order_total(o3))
          ~~~~~~~~~~~^^^^
  File "C:\py-practice\order_dict.py", line 7, in order_total
    return order["price"] * order["qty"]
           ~~~~~^^^^^^^^^
KeyError: 'price'
```

이 방식에는 세 가지 불편이 있습니다.

1. **모양을 강제할 수 없습니다.** `o3`처럼 키 이름을 잘못 써도(`prcie`) 만드는 순간에는 아무 일도 없고, 한참 뒤에 쓰는 곳에서 `KeyError`가 납니다.
2. **데이터와 동작이 흩어집니다.** "주문"이라는 데이터는 딕셔너리에, "합계 계산"이라는 동작은 따로 떨어진 함수에 있습니다. 파일이 커지면 어떤 함수가 어떤 딕셔너리를 위한 것인지 찾기 어렵습니다.
3. **이름이 겹칩니다.** 주문 합계, 장바구니 합계, 영수증 합계를 모두 `total`이라고 부르고 싶지만 함수 이름은 하나뿐이라 `order_total`, `cart_total`처럼 접두어를 붙여야 합니다.

**클래스**는 "이런 모양의 데이터와, 그 데이터로 할 수 있는 동작"을 한 덩어리로 정의하는 문법입니다. 같은 일을 클래스로 쓰면 이렇게 됩니다.

```python
# order_class.py
class Order:
    def __init__(self, customer, menu, price, qty):
        self.customer = customer
        self.menu = menu
        self.price = price
        self.qty = qty

    def total(self):
        return self.price * self.qty


o1 = Order("김하나", "아메리카노", 4500, 2)
o2 = Order("이두리", "카페라테", 5000, 1)
print(o1.total(), o2.total())
print(o1.customer, o1.menu)
```

```text
9000 5000
김하나 아메리카노
```

`Order(...)`를 부르면 정해진 칸(`customer`, `menu`, `price`, `qty`)을 모두 갖춘 주문 객체가 만들어지고, 합계는 `o1.total()`처럼 **객체에 점(`.`)을 찍어** 부릅니다. 이제 한 줄씩 뜯어봅니다.

### 용어 정리

| 용어 | 뜻 | 예 |
|---|---|---|
| 클래스(class) | 객체의 설계도. 어떤 속성과 메서드를 갖는지 정의 | `Order` |
| 인스턴스(instance) | 클래스로 만든 실제 객체 하나 | `o1`, `o2` |
| 객체(object) | Python에서 다루는 모든 값. 인스턴스도 객체 | `3`, `"a"`, `o1` |
| 속성(attribute) | 객체에 붙어 있는 값. `객체.이름`으로 읽음 | `o1.price` |
| 메서드(method) | 클래스 안에 정의된 함수. `객체.이름()`으로 부름 | `o1.total()` |
| 생성자 호출 | 클래스를 함수처럼 불러 인스턴스를 만드는 것 | `Order(...)` |

사실 여러분은 이미 클래스를 많이 써 왔습니다. `str`, `list`, `dict`도 클래스이고, `"abc".upper()`의 `upper`는 `str` 클래스의 메서드입니다.

```python
>>> type("abc")
<class 'str'>
>>> type([1, 2])
<class 'list'>
>>> s = str(123)
>>> s.zfill(5)
'00123'
```

`list(...)`, `str(...)`처럼 이름 뒤에 괄호를 붙여 값을 만드는 것이 바로 "클래스를 불러 인스턴스를 만드는" 동작입니다. 이번 레슨에서는 이런 클래스를 직접 만듭니다.

### 가장 작은 클래스

```python
# empty_class.py
class Cafe:
    pass


a = Cafe()
b = Cafe()
print(a)
print(b)
print(type(a))
print(a is b)
```

```text
<__main__.Cafe object at 0x0000024D8D3B7380>
<__main__.Cafe object at 0x0000024D8D5D5450>
<class '__main__.Cafe'>
False
```

- `class Cafe:`로 클래스를 정의합니다. 클래스 이름은 **단어 첫 글자를 대문자로 붙여 쓰는 방식**(CapWords, 예: `CafeOrder`, `MenuItem`)이 관례입니다. 함수·변수의 `snake_case`와 다릅니다.
- 본문이 비어 있으면 문법 오류가 나므로 "아무것도 하지 않음"을 뜻하는 `pass`를 씁니다.
- `Cafe()`처럼 괄호를 붙여 부를 때마다 **새 인스턴스**가 만들어집니다. `a`와 `b`는 서로 다른 객체이므로 `a is b`는 `False`입니다.
- 인스턴스를 `print`하면 `<__main__.Cafe object at 0x...>`처럼 나옵니다. `__main__`은 "지금 직접 실행한 파일"이라는 뜻이고, `0x...`는 객체가 놓인 메모리 위치를 16진수로 적은 것입니다. **이 주소는 실행할 때마다 달라집니다.** 이 모양을 보기 좋게 바꾸는 법은 [특수 메서드](./04-dunder)에서 배웁니다.

### `__init__`: 인스턴스가 만들어질 때 자동으로 불리는 메서드

빈 클래스는 쓸모가 없습니다. 인스턴스를 만들 때 필요한 값을 받아 저장하려면 `__init__`(이니트, initialize의 줄임말) 메서드를 정의합니다.

```python
# init_demo.py
class MenuItem:
    def __init__(self, name, price):
        print(f"__init__ 실행: name={name}, price={price}")
        self.name = name
        self.price = price


latte = MenuItem("카페라테", 5000)
print("만들어진 뒤:", latte.name, latte.price)
```

```text
__init__ 실행: name=카페라테, price=5000
만들어진 뒤: 카페라테 5000
```

`MenuItem("카페라테", 5000)`을 부르면 Python이 내부에서 다음 순서로 일합니다.

```mermaid
sequenceDiagram
  participant U as 내 코드
  participant C as MenuItem 클래스
  participant O as 새 인스턴스
  U->>C: MenuItem("카페라테", 5000)
  C->>O: 빈 인스턴스를 만든다
  C->>O: __init__(새 인스턴스, "카페라테", 5000)
  O-->>O: self.name, self.price 저장
  C-->>U: 채워진 인스턴스를 돌려준다
```

1. 빈 인스턴스를 하나 만듭니다.
2. 그 인스턴스를 **첫 번째 인수**로, 괄호 안에 쓴 값들을 나머지 인수로 넣어 `__init__`을 부릅니다.
3. `__init__`이 끝나면 채워진 인스턴스를 돌려줍니다. 그래서 `latte`에 인스턴스가 담깁니다.

`__init__`은 값을 `return`하지 않습니다(정확히는 `None`만 돌려줘야 합니다). 인스턴스를 돌려주는 일은 Python이 알아서 합니다.

::: info 생성자라는 말
다른 언어(Java, C#)에서는 이런 메서드를 **생성자(constructor)** 라고 부릅니다. Python에서도 흔히 `__init__`을 생성자라고 부르지만, 엄밀히는 객체를 "만드는" 일은 `__new__`라는 다른 메서드가 하고 `__init__`은 만들어진 객체를 "초기화"합니다. 실무에서 `__new__`를 직접 쓸 일은 드물므로 지금은 "`__init__` = 초기 값 넣는 곳"으로 기억하면 충분합니다.
:::

### `self`: "지금 이 인스턴스"를 가리키는 이름

`__init__(self, name, price)`의 첫 매개변수 `self`에는 **방금 만들어진 그 인스턴스**가 들어옵니다. 그래서 `self.name = name`은 "이 인스턴스에 `name`이라는 속성을 만들고 매개변수 `name`의 값을 넣어라"라는 뜻입니다.

같은 일이 메서드를 부를 때도 일어납니다. `o1.total()`이라고 쓰면 Python은 이것을 `Order.total(o1)`로 바꿔 부릅니다. 점 앞의 객체가 `self`로 들어가는 것입니다.

```python
# self_demo.py
class Order:
    def __init__(self, customer, price, qty):
        self.customer = customer
        self.price = price
        self.qty = qty

    def total(self):
        print(f"self는 {self.customer}님의 주문")
        return self.price * self.qty


o1 = Order("김하나", 4500, 2)
o2 = Order("이두리", 5000, 1)

print(o1.total())          # 보통 이렇게 씁니다
print(Order.total(o1))     # Python이 속으로 바꾸는 모양
print(o2.total())
```

```text
self는 김하나님의 주문
9000
self는 김하나님의 주문
9000
self는 이두리님의 주문
5000
```

두 호출 결과가 같습니다. 메서드가 "어느 인스턴스의 값"을 읽어야 하는지 아는 방법이 바로 `self`입니다. `o1.total()`이면 `self`가 `o1`, `o2.total()`이면 `self`가 `o2`입니다.

::: tip self는 예약어가 아닙니다
`self`라는 이름은 문법이 아니라 **관례**입니다. `def total(me):`라고 써도 동작합니다. 하지만 Python 개발자 모두가 `self`를 쓰므로, 다른 이름을 쓰면 읽는 사람이 헷갈립니다. 반드시 `self`를 씁니다.
:::

### 인스턴스 속성: 인스턴스마다 따로 갖는 값

`self.이름 = 값`으로 만든 속성은 **그 인스턴스에만** 붙습니다. 인스턴스 속성은 `__init__` 밖에서도 읽고, 바꾸고, 새로 붙일 수 있습니다.

```python
# instance_attr.py
class MenuItem:
    def __init__(self, name, price):
        self.name = name
        self.price = price


americano = MenuItem("아메리카노", 4500)
latte = MenuItem("카페라테", 5000)

latte.price = 5500            # 값 바꾸기
americano.size = "Tall"       # 새 속성 붙이기 (권장하지 않음)

print(americano.name, americano.price, americano.size)
print(latte.name, latte.price)
print(americano.__dict__)
print(latte.__dict__)
print(latte.size)
```

```text
아메리카노 4500 Tall
카페라테 5500
{'name': '아메리카노', 'price': 4500, 'size': 'Tall'}
{'name': '카페라테', 'price': 5500}
Traceback (most recent call last):
  File "C:\py-practice\instance_attr.py", line 18, in <module>
    print(latte.size)
          ^^^^^^^^^^
AttributeError: 'MenuItem' object has no attribute 'size'
```

- 인스턴스 속성은 인스턴스 안의 딕셔너리 `__dict__`에 저장됩니다. 출력에서 보듯 `americano`에만 `size`가 있습니다.
- `latte.size`는 `latte`에 없는 속성이라 `AttributeError`가 납니다. 오류 메시지 마지막의 `Did you mean: ...?`는 비슷한 이름이 있을 때 Python 3.10부터 붙는 힌트입니다(여기서는 비슷한 이름이 없어 나오지 않았습니다).
- `americano.size = "Tall"`처럼 `__init__` 밖에서 속성을 새로 붙이는 것은 **문법상 허용되지만 피해야 합니다.** 어떤 인스턴스에는 `size`가 있고 어떤 인스턴스에는 없으면, 딕셔너리의 키 오타 문제가 그대로 돌아옵니다. **모든 속성은 `__init__`에서 한 번씩 만들어 두는 것**이 규칙입니다. 값이 아직 없으면 `None`을 넣어 둡니다.

### 메서드: 인스턴스의 값을 쓰는 함수

메서드는 클래스 안에 들여 써서 정의한 함수입니다. 첫 매개변수는 항상 `self`입니다. 메서드 안에서 다른 속성과 메서드에 접근할 때도 `self.`을 붙입니다.

```python
# methods.py
class Cart:
    def __init__(self, owner):
        self.owner = owner
        self.items = []          # 인스턴스마다 새 리스트

    def add(self, name, price, qty=1):
        self.items.append((name, price, qty))

    def total(self):
        return sum(price * qty for _, price, qty in self.items)

    def summary(self):
        # 다른 메서드를 부를 때도 self. 을 붙입니다
        return f"{self.owner}님 장바구니: {len(self.items)}종, {self.total():,}원"


cart = Cart("김하나")
cart.add("아메리카노", 4500, 2)
cart.add("치즈케이크", 6500)
print(cart.summary())

other = Cart("이두리")
print(other.summary())
```

```text
김하나님 장바구니: 2종, 15,500원
이두리님 장바구니: 0종, 0원
```

`cart`와 `other`는 각자 자기 `items` 리스트를 가집니다. `__init__`에서 `self.items = []`를 실행할 때마다 **새 빈 리스트**가 만들어지기 때문입니다. 이 점이 아래 클래스 속성 함정과 대비됩니다.

메서드의 종류(인스턴스 메서드 · 클래스 메서드 · 정적 메서드)는 [다음 레슨](./02-methods)에서 자세히 다룹니다.

### 클래스 속성: 모든 인스턴스가 함께 쓰는 값

클래스 본문에 **`self` 없이** 바로 쓴 변수는 클래스 속성이 됩니다. 클래스 속성은 클래스 자체에 하나만 있고, 모든 인스턴스가 함께 읽습니다.

```python
# class_attr.py
class MenuItem:
    shop = "한빛 카페"        # 클래스 속성
    count = 0                 # 만들어진 메뉴 수

    def __init__(self, name, price):
        self.name = name      # 인스턴스 속성
        self.price = price
        MenuItem.count += 1   # 클래스 속성을 바꿀 때는 클래스 이름으로


a = MenuItem("아메리카노", 4500)
b = MenuItem("카페라테", 5000)

print(a.shop, b.shop, MenuItem.shop)
print("만든 메뉴 수:", MenuItem.count)
print("a.__dict__:", a.__dict__)
print("shop이 MenuItem.__dict__에 있나:", "shop" in MenuItem.__dict__)
```

```text
한빛 카페 한빛 카페 한빛 카페
만든 메뉴 수: 2
a.__dict__: {'name': '아메리카노', 'price': 4500}
shop이 MenuItem.__dict__에 있나: True
```

`a.shop`을 읽으면 Python은 다음 순서로 찾습니다.

```mermaid
flowchart LR
  q["a.shop 읽기"] --> i{"a.__dict__에<br/>shop이 있나?"}
  i -->|"있다"| r1["인스턴스 값 사용"]
  i -->|"없다"| c{"MenuItem.__dict__에<br/>shop이 있나?"}
  c -->|"있다"| r2["클래스 값 사용"]
  c -->|"없다"| e["부모 클래스 확인 →<br/>끝까지 없으면 AttributeError"]
```

먼저 인스턴스의 `__dict__`를 보고, 없으면 클래스의 `__dict__`를 봅니다(부모 클래스는 [상속](./03-inheritance)에서 다룹니다). 그래서 `a.__dict__`에는 `shop`이 없어도 `a.shop`이 읽힙니다.

### 함정 1: 인스턴스를 통해 대입하면 클래스 속성이 "가려진다"

읽기는 클래스까지 찾아 올라가지만, **대입은 항상 인스턴스에** 합니다.

```python
# shadow.py
class MenuItem:
    shop = "한빛 카페"

    def __init__(self, name):
        self.name = name


a = MenuItem("아메리카노")
b = MenuItem("카페라테")

a.shop = "바다 카페"           # a에 인스턴스 속성이 새로 생김
print(a.shop, "/", b.shop, "/", MenuItem.shop)
print(a.__dict__)

MenuItem.shop = "한빛 카페 본점"  # 클래스 속성을 바꾸면
print(a.shop, "/", b.shop)      # a는 자기 값에 가려서 안 바뀜

del a.shop                      # 인스턴스 속성을 지우면
print(a.shop)                   # 다시 클래스 값이 보임
```

```text
바다 카페 / 한빛 카페 / 한빛 카페
{'name': '아메리카노', 'shop': '바다 카페'}
바다 카페 / 한빛 카페 본점
한빛 카페 본점
```

`a.shop = "바다 카페"`는 클래스 속성을 바꾸지 않고 `a`에 같은 이름의 인스턴스 속성을 **새로 만듭니다.** 그 뒤로 `a.shop`은 인스턴스 값에 가려 클래스 값이 보이지 않습니다. 앞 예제의 `MenuItem.count += 1`을 `self.count += 1`로 쓰면 안 되는 이유가 이것입니다. `self.count += 1`은 "클래스 값 0을 읽고 1을 더해 **인스턴스에** 저장"이 되어, 클래스의 `count`는 계속 0으로 남습니다.

```python
# count_bug.py
class MenuItem:
    count = 0

    def __init__(self, name):
        self.name = name
        self.count += 1       # 잘못: 인스턴스 속성이 생김


a = MenuItem("아메리카노")
b = MenuItem("카페라테")
print(MenuItem.count, a.count, b.count)
```

```text
0 1 1
```

### 함정 2: 변경 가능한 값을 클래스 속성에 두면 모두가 공유한다

더 흔하고 더 위험한 함정입니다. 리스트나 딕셔너리처럼 **안의 내용을 바꿀 수 있는 값**을 클래스 속성에 두면, 모든 인스턴스가 **같은 리스트 하나**를 함께 씁니다.

```python
# shared_list_bug.py
class Cart:
    items = []                # 잘못: 클래스 속성에 리스트

    def __init__(self, owner):
        self.owner = owner

    def add(self, name):
        self.items.append(name)   # 대입이 아니라 '내용 변경'이라 클래스의 리스트가 바뀜


hana = Cart("김하나")
duri = Cart("이두리")
hana.add("아메리카노")
duri.add("녹차")

print(hana.owner, hana.items)
print(duri.owner, duri.items)
print(hana.items is duri.items)
```

```text
김하나 ['아메리카노', '녹차']
이두리 ['아메리카노', '녹차']
True
```

김하나의 장바구니에 이두리가 담은 녹차가 들어 있습니다. `self.items.append(...)`는 대입(`self.items = ...`)이 아니라 **이미 있는 리스트의 내용을 바꾸는** 동작입니다. `self.items`를 읽는 순간 인스턴스에 없으니 클래스의 리스트를 찾아오고, 그 하나뿐인 리스트에 `append`합니다.

해결은 `__init__`에서 인스턴스마다 새 리스트를 만드는 것입니다.

```python
# shared_list_fix.py
class Cart:
    def __init__(self, owner):
        self.owner = owner
        self.items = []       # 인스턴스마다 새 리스트

    def add(self, name):
        self.items.append(name)


hana = Cart("김하나")
duri = Cart("이두리")
hana.add("아메리카노")
duri.add("녹차")
print(hana.items, duri.items, hana.items is duri.items)
```

```text
['아메리카노'] ['녹차'] False
```

::: warning 클래스 속성에는 "바뀌지 않는 값"만
클래스 속성은 상수(가게 이름, 세율, 기본값처럼 모든 인스턴스가 같은 값을 읽기만 하는 것)에 씁니다. 리스트 · 딕셔너리 · 집합처럼 내용이 바뀌는 값은 반드시 `__init__`에서 `self.이름 = []`로 만듭니다. 이것은 [함수 기본값에 리스트를 쓰면 안 되는 이유](../part2-flow/06-arguments)와 같은 원리입니다.
:::

### 인스턴스 속성과 클래스 속성 비교

| 구분 | 인스턴스 속성 | 클래스 속성 |
|---|---|---|
| 만드는 곳 | 메서드 안에서 `self.이름 = 값` | 클래스 본문에 `이름 = 값` |
| 저장 위치 | 인스턴스의 `__dict__` | 클래스의 `__dict__` |
| 개수 | 인스턴스마다 하나씩 | 클래스에 하나 |
| 읽기 | `obj.이름` | `obj.이름` 또는 `Class.이름` |
| 바꾸기 | `obj.이름 = 값` | `Class.이름 = 값` (`obj.이름 = 값`은 가리기만 함) |
| 알맞은 용도 | 손님 이름, 가격, 장바구니 내용 | 가게 이름, 세율, 만든 개수 같은 공통 값 |

### 객체는 이름표로 가리킨다

[변경 가능성과 복사](../part3-collections/08-mutability-copy)에서 본 것처럼, 변수는 객체에 붙인 이름표입니다. 인스턴스도 마찬가지입니다.

```python
# reference.py
class MenuItem:
    def __init__(self, name, price):
        self.name = name
        self.price = price


a = MenuItem("아메리카노", 4500)
b = a                       # 같은 객체에 이름표를 하나 더
b.price = 4800
print(a.price)              # a로 봐도 바뀌어 있음
print(a is b)

c = MenuItem("아메리카노", 4800)
print(a is c)               # 값은 같아도 다른 객체
print(a == c)               # 기본 == 은 '같은 객체인가'를 비교
```

```text
4800
True
False
False
```

- `b = a`는 인스턴스를 복사하지 않습니다. 같은 객체에 이름표가 둘 붙을 뿐이라 `b.price`를 바꾸면 `a.price`도 바뀌어 보입니다.
- 직접 만든 클래스는 기본적으로 `==`도 `is`처럼 "같은 객체인가"를 비교합니다. 이름과 가격이 같아도 `a == c`가 `False`입니다. 값이 같으면 같다고 판단하게 하려면 `__eq__`를 정의해야 하며, 이것은 [특수 메서드](./04-dunder)와 [dataclass](./06-dataclass)에서 다룹니다.

### `type()`과 `isinstance()`

```python
# type_check.py
class MenuItem:
    def __init__(self, name, price):
        self.name = name
        self.price = price


item = MenuItem("녹차", 4800)
print(type(item))
print(type(item) is MenuItem)
print(isinstance(item, MenuItem))
print(isinstance(item, str))
print(isinstance(4800, (int, float)))   # 여러 클래스 중 하나인지
print(type(item).__name__)              # 클래스 이름 문자열
```

```text
<class '__main__.MenuItem'>
True
True
False
True
MenuItem
```

- `type(obj)`는 객체를 만든 클래스를 돌려줍니다.
- `isinstance(obj, 클래스)`는 "obj가 그 클래스(또는 그 자식 클래스)의 인스턴스인가"를 `True`/`False`로 알려 줍니다. 두 번째 인수에 튜플을 주면 그중 하나라도 맞는지 봅니다.
- 실무에서 타입을 확인할 때는 `type(x) is ...`보다 `isinstance`를 씁니다. 상속한 자식 클래스도 맞다고 판단해 주기 때문입니다([상속](./03-inheritance)에서 다시 봅니다).

### 클래스로 설계할 때의 기본 습관

1. **명사는 클래스, 동사는 메서드.** "주문을 합산한다" → `Order` 클래스의 `total()` 메서드.
2. **모든 속성은 `__init__`에서 만든다.** 나중에 붙이지 않습니다.
3. **변경 가능한 값은 인스턴스 속성으로.** 클래스 속성은 공통 상수에만.
4. **클래스 하나는 한 가지 개념만.** `CafeManager`처럼 모든 것을 떠안은 클래스는 쪼갭니다.
5. **데이터만 묶을 때는 dataclass를 고려.** `__init__`을 손으로 쓰는 반복은 [dataclass](./06-dataclass)가 줄여 줍니다.

## 자주 하는 실수

### 1. 메서드에 `self`를 빠뜨렸다

```python
# mistake_noself.py
class MenuItem:
    def __init__(self, name):
        self.name = name

    def show():
        print("메뉴를 보여 줍니다")


item = MenuItem("녹차")
item.show()
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_noself.py", line 11, in <module>
    item.show()
    ~~~~~~~~~^^
TypeError: MenuItem.show() takes 0 positional arguments but 1 was given
```

**원인**: `item.show()`는 속으로 `MenuItem.show(item)`이 되어 인수 1개(`item`)를 넘기는데, `show`는 인수를 하나도 받지 않게 정의했습니다. 메시지의 "takes 0 positional arguments but 1 was given"(인수 0개를 받는데 1개가 들어왔다)이 이 뜻입니다.

**해결**: 인스턴스 메서드의 첫 매개변수로 `self`를 씁니다. `def show(self):`

### 2. 메서드 안에서 `self.`을 빠뜨렸다

```python
# mistake_noprefix.py
class MenuItem:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{name}: {price}원"


print(MenuItem("녹차", 4800).label())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_noprefix.py", line 11, in <module>
    print(MenuItem("녹차", 4800).label())
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^
  File "C:\py-practice\mistake_noprefix.py", line 8, in label
    return f"{name}: {price}원"
              ^^^^
NameError: name 'name' is not defined. Did you mean: 'self.name'?
```

**원인**: 메서드 안에서 `name`이라고만 쓰면 Python은 지역 변수나 전역 변수 `name`을 찾습니다. 인스턴스 속성은 자동으로 보이지 않습니다. 메시지 끝의 `Did you mean: 'self.name'?`은 Python이 "혹시 `self.name`을 뜻했나요?"라고 고칠 곳까지 알려 주는 힌트입니다(Python 3.12부터).

**해결**: `self.name`, `self.price`처럼 반드시 `self.`을 붙입니다. Java·C#처럼 `this`를 생략할 수 있는 언어에서 왔다면 특히 자주 하는 실수입니다.

### 3. `__init__`의 철자를 틀렸다

```python
# mistake_init_typo.py
class MenuItem:
    def __int__(self, name, price):     # init이 아니라 int
        self.name = name
        self.price = price


item = MenuItem("녹차", 4800)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_init_typo.py", line 8, in <module>
    item = MenuItem("녹차", 4800)
           ~~~~~~~~^^^^^^^^^^^^^^
TypeError: MenuItem() takes no arguments
```

**원인**: `__int__`는 `int(obj)`를 부를 때 쓰이는 전혀 다른 특수 메서드입니다. `__init__`이 없으니 기본 초기화가 쓰이는데, 기본 초기화는 인수를 받지 않으므로 "takes no arguments"가 납니다. `_init_`(밑줄 하나), `__init`(뒤 밑줄 없음)도 같은 결과가 납니다.

**해결**: 앞뒤 밑줄 두 개씩, `__init__`. VS Code에서 `def __in`까지 치면 자동 완성이 맞는 철자를 제안합니다.

### 4. 리스트를 클래스 속성으로 두었다

증상은 앞의 [함정 2](#함정-2-변경-가능한-값을-클래스-속성에-두면-모두가-공유한다)와 같습니다. 오류가 나지 않고 **조용히 데이터가 섞이므로** 가장 위험합니다.

**원인**: 클래스 본문의 `items = []`는 클래스가 정의될 때 단 한 번 실행되어 리스트 하나를 만듭니다.

**해결**: `__init__` 안에서 `self.items = []`. 클래스 본문에 리스트 · 딕셔너리 · 집합이 보이면 의심합니다.

### 5. 인스턴스를 만들지 않고 클래스로 메서드를 불렀다

```python
# mistake_class_call.py
class Cart:
    def __init__(self):
        self.items = []

    def add(self, name):
        self.items.append(name)


Cart.add("아메리카노")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_class_call.py", line 10, in <module>
    Cart.add("아메리카노")
    ~~~~~~~~^^^^^^^^^^^^^^
TypeError: Cart.add() missing 1 required positional argument: 'name'
```

**원인**: `Cart.add(...)`는 인스턴스 없이 클래스에서 함수를 직접 꺼내 부른 것이라 `self`가 자동으로 채워지지 않습니다. `"아메리카노"`가 `self` 자리에 들어가고 `name`이 비었습니다.

**해결**: 먼저 인스턴스를 만들고(`cart = Cart()`) 인스턴스로 부릅니다(`cart.add("아메리카노")`). 괄호를 빠뜨린 `cart = Cart`도 같은 오류를 냅니다. `Cart`는 클래스, `Cart()`는 인스턴스입니다.

## 직접 해 보기

### 문제 1 ⭐ 책 클래스

바다 서점의 책을 나타내는 `Book` 클래스를 만드세요. 제목(`title`), 저자(`author`), 가격(`price`)을 받아 저장하고, `info()` 메서드는 `"제목 / 저자 / 가격원"` 문자열을 돌려줍니다. 가격은 천 단위 쉼표를 찍습니다.

::: details 정답 보기
```python
# ex1_book.py
class Book:
    def __init__(self, title, author, price):
        self.title = title
        self.author = author
        self.price = price

    def info(self):
        return f"{self.title} / {self.author} / {self.price:,}원"


b1 = Book("파이썬 첫걸음", "김하나", 18000)
b2 = Book("바다의 노래", "이두리", 13500)
print(b1.info())
print(b2.info())
```

```text
파이썬 첫걸음 / 김하나 / 18,000원
바다의 노래 / 이두리 / 13,500원
```
:::

### 문제 2 ⭐ 계좌 입출금

`Account` 클래스를 만드세요. `owner`와 처음 잔액 `balance`(기본값 0)를 받습니다. `deposit(amount)`는 잔액을 늘리고, `withdraw(amount)`는 잔액이 모자라면 `"잔액 부족"`을 출력하고 아무것도 바꾸지 않습니다. 둘 다 처리 후 잔액을 돌려줍니다.

::: details 정답 보기
```python
# ex2_account.py
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount > self.balance:
            print("잔액 부족")
            return self.balance
        self.balance -= amount
        return self.balance


acc = Account("김하나", 10000)
print(acc.deposit(5000))
print(acc.withdraw(20000))
print(acc.withdraw(3000))
```

```text
15000
잔액 부족
15000
12000
```
:::

### 문제 3 ⭐⭐ 만든 개수 세기

`Member` 클래스는 이름을 받고, 만들어질 때마다 1부터 회원 번호를 붙입니다(`self.no`). 클래스 속성 `next_no`를 써서 다음 번호를 관리하세요. 함정 1에 빠지지 않게 주의합니다.

::: details 정답 보기
```python
# ex3_member.py
class Member:
    next_no = 1

    def __init__(self, name):
        self.name = name
        self.no = Member.next_no      # 클래스 속성 읽기
        Member.next_no += 1           # 클래스 이름으로 바꿔야 공유 값이 바뀜


members = [Member("김하나"), Member("이두리"), Member("박세나")]
for m in members:
    print(m.no, m.name)
print("다음 번호:", Member.next_no)
```

```text
1 김하나
2 이두리
3 박세나
다음 번호: 4
```

`self.next_no += 1`로 쓰면 각 인스턴스에 `next_no`가 따로 생기고 클래스 값은 1에 머물러 모든 회원이 1번이 됩니다.
:::

### 문제 4 ⭐⭐ 버그 찾기

다음 코드는 두 사람의 쿠폰함이 섞입니다. 이유를 설명하고 고치세요.

```python
class CouponBox:
    coupons = {}

    def __init__(self, owner):
        self.owner = owner

    def give(self, code, rate):
        self.coupons[code] = rate
```

::: details 정답 보기
`coupons = {}`가 클래스 속성이라 모든 인스턴스가 딕셔너리 하나를 공유하고, `self.coupons[code] = rate`는 그 딕셔너리의 내용을 바꿉니다.

```python
# ex4_coupon.py
class CouponBox:
    def __init__(self, owner):
        self.owner = owner
        self.coupons = {}             # 인스턴스마다 새 딕셔너리

    def give(self, code, rate):
        self.coupons[code] = rate


a = CouponBox("김하나")
b = CouponBox("이두리")
a.give("WELCOME", 10)
print(a.coupons, b.coupons)
```

```text
{'WELCOME': 10} {}
```
:::

### 문제 5 ⭐⭐⭐ 재고 관리

`Inventory` 클래스를 만드세요.

- `__init__`에서 빈 딕셔너리 `stock`을 만듭니다.
- `add(name, qty)`: 재고를 더합니다(없던 상품이면 새로 만듦).
- `remove(name, qty)`: 재고를 뺍니다. 상품이 없거나 수량이 모자라면 `ValueError`를 일으킵니다(메시지는 자유).
- `report()`: 상품명을 가나다순으로 `"상품: 수량개"` 줄들을 출력합니다.

::: details 정답 보기
```python
# ex5_inventory.py
class Inventory:
    def __init__(self):
        self.stock = {}

    def add(self, name, qty):
        self.stock[name] = self.stock.get(name, 0) + qty

    def remove(self, name, qty):
        have = self.stock.get(name, 0)
        if qty > have:
            raise ValueError(f"{name} 재고 부족: {have}개 있음, {qty}개 요청")
        self.stock[name] = have - qty

    def report(self):
        for name in sorted(self.stock):
            print(f"{name}: {self.stock[name]}개")


inv = Inventory()
inv.add("원두", 10)
inv.add("우유", 5)
inv.add("원두", 3)
inv.remove("우유", 2)
inv.report()
try:
    inv.remove("시럽", 1)
except ValueError as e:
    print("오류:", e)
```

```text
우유: 3개
원두: 13개
오류: 시럽 재고 부족: 0개 있음, 1개 요청
```
:::

## 확인 퀴즈

1. `o.total()`을 Python은 속으로 어떤 호출로 바꿉니까?
2. `__init__`이 `return self`를 해야 합니까?
3. 클래스 본문에 `count = 0`이 있을 때, 메서드 안에서 `self.count += 1`을 하면 클래스의 `count`는 어떻게 됩니까?
4. 다음 중 클래스 속성으로 두기 알맞은 것은? (가) 손님 이름 (나) 세율 0.1 (다) 주문 목록 리스트
5. 직접 만든 클래스의 인스턴스 두 개가 속성 값이 모두 같을 때, 아무것도 정의하지 않았다면 `a == b`의 결과는?

::: details 정답 보기
1. `Order.total(o)`. 점 앞의 객체가 `self`로 들어갑니다.
2. 아니요. `__init__`은 `None`만 돌려줘야 하며, 인스턴스를 돌려주는 일은 Python이 합니다.
3. 바뀌지 않습니다. 인스턴스에 `count` 속성이 새로 생겨 클래스 값을 가립니다. 클래스 값을 바꾸려면 `클래스이름.count += 1`.
4. (나). 모든 인스턴스가 같은 값을 읽기만 합니다. (다)는 함정 2에 걸립니다.
5. `False`. 기본 `==`는 같은 객체인지를 봅니다. `__eq__`를 정의하면 바꿀 수 있습니다.
:::

## 정리

- 클래스는 데이터(속성)와 동작(메서드)을 한 덩어리로 묶는 설계도이고, 클래스를 불러 만든 객체가 인스턴스입니다.
- `__init__`은 인스턴스가 만들어진 직후 자동으로 불려 초기 값을 넣습니다.
- `self`는 "지금 이 인스턴스"입니다. `obj.method()`는 `Class.method(obj)`로 바뀌어 불립니다.
- 속성 읽기는 인스턴스 → 클래스 순으로 찾고, 대입은 항상 인스턴스에 합니다.
- 리스트 · 딕셔너리 같은 변경 가능한 값은 클래스 속성이 아니라 `__init__`에서 인스턴스 속성으로 만듭니다.
- 타입 확인은 `isinstance`를 씁니다.

## 다음 단계

메서드에는 `self`를 받는 인스턴스 메서드 말고도 클래스 자체를 받는 메서드, 아무것도 받지 않는 메서드가 있습니다. [메서드: 인스턴스 · 클래스 · 정적 메서드](./02-methods)에서 배웁니다.
