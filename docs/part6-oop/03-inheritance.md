---
title: 상속 · super · 합성
---

# 상속 · super · 합성

<LessonMeta level="중급" :minutes="50" prev="인스턴스 · 클래스 · 정적 메서드와 from_xxx 대체 생성자 패턴을 배웠습니다." />

## 이번에 배울 것

- **상속(inheritance)**: 이미 있는 클래스(부모)를 물려받아 새 클래스(자식)를 만드는 법
- **오버라이드(override)**: 물려받은 메서드를 자식에서 다시 정의하는 법
- `super()`로 부모의 메서드(특히 `__init__`)를 이어서 부르는 법
- `isinstance`와 `issubclass`로 관계 확인하기, 모든 클래스의 조상 `object`
- 다중 상속과 **MRO**(메서드를 찾는 순서)를 읽는 법
- "상속보다 합성": 물려받기 대신 **다른 객체를 속성으로 갖는** 설계가 나은 경우

## 먼저 알아 둘 것

- 클래스 · `__init__` · `self` · 속성 찾는 순서([클래스와 인스턴스](./01-class-basics))
- 클래스 메서드와 `cls`([메서드](./02-methods))
- 예외 클래스를 상속해 사용자 정의 예외를 만든 경험([raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom))이 있으면 이번 레슨이 훨씬 익숙합니다. 그때 `class MyError(Exception):`이 바로 상속이었습니다.

## 비유로 이해하기

한빛 카페의 메뉴판을 떠올려 봅니다.

- **"음료"** 라는 큰 분류가 있고, 모든 음료에는 이름 · 가격 · 사이즈가 있습니다.
- **"커피"** 는 음료의 한 종류입니다. 음료가 가진 것을 모두 갖고, 추가로 원두 종류와 샷 수가 있습니다.
- **"차"** 도 음료의 한 종류이고, 추가로 우리는 시간이 있습니다.

"커피는 음료이다(is-a)"가 자연스럽게 말이 되면 상속이 어울립니다. 반대로 "카페는 커피 머신이다"는 말이 안 됩니다. "카페는 커피 머신을 **가지고 있다**(has-a)"가 맞습니다. 이 경우는 상속이 아니라 **합성**(composition, 다른 객체를 부품으로 넣어 두는 것)을 씁니다. 이번 레슨의 마지막에서 이 구분을 다시 다룹니다.

## 개념 설명

### 상속의 기본 문법

클래스 이름 뒤 괄호에 부모 클래스를 적으면 상속입니다.

```python
# inherit_basic.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"

    def total(self, qty):
        return self.price * qty


class Coffee(Drink):        # Drink를 물려받음
    pass


c = Coffee("아메리카노", 4500)
print(c.label())
print(c.total(3))
print(isinstance(c, Coffee), isinstance(c, Drink))
```

```text
아메리카노 4,500원
13500
True True
```

`Coffee`에는 아무것도 쓰지 않았는데 `__init__`, `label`, `total`이 모두 동작합니다. `c.label()`을 부르면 Python은 `Coffee`에서 `label`을 찾고, 없으니 부모 `Drink`에서 찾아 씁니다.

| 용어 | 같은 뜻의 다른 말 | 예 |
|---|---|---|
| 부모 클래스(parent) | 기반 클래스(base), 상위 클래스(superclass) | `Drink` |
| 자식 클래스(child) | 파생 클래스(derived), 하위 클래스(subclass) | `Coffee` |

```mermaid
classDiagram
  class Drink {
    name
    price
    label()
    total(qty)
  }
  class Coffee {
    shots
    label()
  }
  class Tea {
    steep_minutes
  }
  Drink <|-- Coffee
  Drink <|-- Tea
```

도식의 빈 삼각형 화살표는 "자식 → 부모" 방향의 상속을 뜻합니다. `Coffee`와 `Tea`는 `Drink`의 속성과 메서드를 모두 물려받고, 각자 필요한 것을 더합니다.

### 자식에서 기능 더하기

자식 클래스에 새 메서드를 정의하면 그 자식만 갖는 기능이 됩니다.

```python
# inherit_add.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"


class Tea(Drink):
    def steep_guide(self):
        return f"{self.name}: 80도 물에 3분"


t = Tea("녹차", 4800)
print(t.label())          # 물려받은 메서드
print(t.steep_guide())    # 자식이 더한 메서드

d = Drink("생수", 1500)
print(d.steep_guide())    # 부모에는 없음
```

```text
녹차 4,800원
녹차: 80도 물에 3분
Traceback (most recent call last):
  File "C:\py-practice\inherit_add.py", line 21, in <module>
    print(d.steep_guide())    # 부모에는 없음
          ^^^^^^^^^^^^^
AttributeError: 'Drink' object has no attribute 'steep_guide'
```

상속은 한쪽 방향입니다. 자식은 부모의 것을 쓰지만, 부모는 자식이 더한 것을 모릅니다.

### 오버라이드: 물려받은 메서드 바꾸기

자식에 부모와 **같은 이름**의 메서드를 정의하면 자식의 것이 먼저 찾아지므로 부모 것을 덮어씁니다. 이것을 오버라이드(override, 재정의)라고 합니다.

```python
# override.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"


class Coffee(Drink):
    def label(self):                        # 오버라이드
        return f"[커피] {self.name} {self.price:,}원"


menu = [Drink("생수", 1500), Coffee("아메리카노", 4500)]
for item in menu:
    print(item.label())                     # 같은 호출, 다른 동작
```

```text
생수 1,500원
[커피] 아메리카노 4,500원
```

반복문은 `item`이 `Drink`인지 `Coffee`인지 신경 쓰지 않고 `item.label()`만 부릅니다. 그런데 객체의 실제 클래스에 따라 알맞은 `label`이 실행됩니다. 이렇게 **같은 호출이 객체에 따라 다르게 동작하는 성질**을 다형성(polymorphism)이라고 합니다. `if type(item) is Coffee:` 같은 분기를 쓰지 않아도 되는 것이 객체지향의 큰 장점입니다.

### `super()`: 부모의 메서드를 이어서 부르기

자식이 메서드를 오버라이드하면서 **부모의 동작도 그대로 쓰고 거기에 조금 더하고** 싶을 때가 많습니다. 이때 `super()`를 씁니다. `super().메서드()`는 "부모 쪽에서 이 메서드를 찾아 불러라"라는 뜻입니다.

```python
# super_method.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"


class Coffee(Drink):
    def label(self):
        base = super().label()        # 부모의 label 결과를 받아서
        return f"☕ {base}"            # 앞에 표시만 더함


print(Coffee("카페라테", 5000).label())
```

```text
☕ 카페라테 5,000원
```

부모 코드를 복사해 오지 않으므로, 나중에 부모의 `label` 모양이 바뀌어도 자식은 자동으로 따라갑니다.

### 자식에 `__init__`을 만들 때는 `super().__init__()`

가장 중요한 쓰임은 `__init__`입니다. 자식이 속성을 더 가지려면 자식에 `__init__`을 만들어야 하는데, 그러면 부모의 `__init__`이 가려집니다. 그래서 자식의 `__init__` 안에서 `super().__init__(...)`으로 부모 초기화를 먼저 부르고, 자식만의 속성을 더합니다.

```python
# super_init.py
class Drink:
    def __init__(self, name, price):
        print("Drink.__init__ 실행")
        self.name = name
        self.price = price


class Coffee(Drink):
    def __init__(self, name, price, shots=1):
        super().__init__(name, price)   # 부모가 name, price를 채움
        print("Coffee.__init__ 실행")
        self.shots = shots              # 자식만의 속성


c = Coffee("아메리카노", 4500, shots=2)
print(c.__dict__)
```

```text
Drink.__init__ 실행
Coffee.__init__ 실행
{'name': '아메리카노', 'price': 4500, 'shots': 2}
```

```mermaid
sequenceDiagram
  participant U as 내 코드
  participant C as Coffee.__init__
  participant D as Drink.__init__
  U->>C: Coffee("아메리카노", 4500, shots=2)
  C->>D: super().__init__(name, price)
  D-->>C: self.name, self.price 저장 완료
  C-->>C: self.shots 저장
  C-->>U: 인스턴스
```

`super().__init__`을 빠뜨리면 어떻게 되는지는 아래 "자주 하는 실수 1"에서 봅니다.

::: info 예전 문법 `super(Coffee, self)`
Python 2 시절 코드나 오래된 책에는 `super(Coffee, self).__init__(...)`처럼 클래스와 `self`를 직접 넘기는 모양이 나옵니다. Python 3에서는 클래스 안의 메서드라면 괄호 안을 비운 `super()`가 같은 일을 합니다. 새 코드는 `super()`로 씁니다.
:::

### `isinstance`, `issubclass`, 그리고 `object`

```python
# relations.py
class Drink:
    pass


class Coffee(Drink):
    pass


class Latte(Coffee):
    pass


l = Latte()
print(isinstance(l, Latte), isinstance(l, Coffee), isinstance(l, Drink))
print(type(l) is Coffee)                  # type은 정확히 그 클래스인지만 봄
print(issubclass(Latte, Drink), issubclass(Drink, Latte))
print(Latte.__bases__)                    # 바로 위 부모
print(Drink.__bases__)                    # 부모를 안 적으면 object
print(isinstance(l, object), isinstance(3, object))
```

```text
True True True
False
True False
(<class '__main__.Coffee'>,)
(<class 'object'>,)
True True
```

- `isinstance(obj, 클래스)`는 자식·손자 클래스의 인스턴스도 `True`입니다. `type(obj) is 클래스`는 정확히 일치할 때만 `True`이므로, 타입을 확인할 때는 `isinstance`를 씁니다.
- `issubclass(자식, 부모)`는 클래스끼리의 관계를 봅니다.
- 부모를 적지 않은 클래스는 자동으로 **`object`** 를 물려받습니다. `object`는 Python의 모든 클래스의 맨 위 조상이라, 숫자 `3`도 `object`의 인스턴스입니다. 모든 객체가 `__init__`, `__str__`, `__eq__` 같은 기본 메서드를 갖는 것은 `object`에서 물려받았기 때문입니다.

### 상속이 여러 단계일 때 메서드 찾는 순서

```python
# multilevel.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"

    def size_options(self):
        return ["Regular"]


class Coffee(Drink):
    def size_options(self):
        return ["Tall", "Grande"]


class Latte(Coffee):
    def label(self):
        return "🥛 " + super().label()


l = Latte("바닐라라테", 5500)
print(l.label())          # Latte → (super) Coffee에 없음 → Drink
print(l.size_options())   # Latte에 없음 → Coffee에서 찾음
print([cls.__name__ for cls in Latte.__mro__])
```

```text
🥛 바닐라라테 5,500원
['Tall', 'Grande']
['Latte', 'Coffee', 'Drink', 'object']
```

`Latte.__mro__`가 찾는 순서입니다. `Latte → Coffee → Drink → object` 순서로 보면서 처음 발견한 메서드를 씁니다. `super()`도 "지금 클래스 다음 순서"부터 찾기 때문에, `Latte`의 `super().label()`은 `Coffee`를 거쳐 `Drink.label`에 닿습니다.

### 다중 상속과 MRO 간단히

Python은 부모를 여럿 두는 **다중 상속**을 허용합니다. 괄호 안에 쉼표로 여러 부모를 적습니다.

```python
# multiple.py
class Hot:
    def serve(self):
        return "뜨겁게"

    def note(self):
        return "Hot의 note"


class Iced:
    def serve(self):
        return "얼음 가득"

    def note(self):
        return "Iced의 note"


class HalfHalf(Hot, Iced):     # 왼쪽 부모가 우선
    pass


h = HalfHalf()
print(h.serve(), "/", h.note())
print([c.__name__ for c in HalfHalf.mro()])
```

```text
뜨겁게 / Hot의 note
['HalfHalf', 'Hot', 'Iced', 'object']
```

MRO(Method Resolution Order, 메서드 결정 순서)는 "자식 먼저, 그다음 부모는 괄호에 적은 왼쪽부터" 규칙(C3 선형화라는 알고리즘)으로 정해집니다. 같은 이름이 여러 부모에 있으면 MRO에서 먼저 나오는 것이 이깁니다.

다중 상속이 실무에서 가장 자주 쓰이는 모양은 **믹스인(mixin)** 입니다. 믹스인은 혼자 쓰지 않고 "기능 한 조각"만 다른 클래스에 섞어 주려고 만든 작은 클래스입니다.

```python
# mixin.py
import json


class JsonMixin:
    """__dict__를 JSON 문자열로 바꿔 주는 기능 조각"""

    def to_json(self):
        return json.dumps(self.__dict__, ensure_ascii=False)


class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price


class Coffee(JsonMixin, Drink):
    pass


print(Coffee("아메리카노", 4500).to_json())
```

```text
{"name": "아메리카노", "price": 4500}
```

::: warning 다중 상속은 아껴 씁니다
부모가 여럿이면 어떤 메서드가 어디서 왔는지 추적하기 어렵고, 각 부모의 `__init__`을 모두 제대로 부르려면 모든 클래스가 `super()`를 협력적으로 써야 합니다. 이 위키에서는 "작고 상태가 없는 믹스인" 정도로만 쓰기를 권합니다. 대부분은 아래의 합성이 더 낫습니다.
:::

### 상속보다 합성

상속은 강력하지만 부모와 자식을 **강하게 묶습니다.** 부모를 고치면 모든 자식이 영향을 받고, 자식은 원치 않는 부모 메서드까지 물려받습니다. 잘못 쓴 상속의 대표 예를 봅니다.

```python
# bad_inherit.py
class OrderList(list):           # "주문 목록은 리스트이다"?
    def total(self):
        return sum(price for _, price in self)


orders = OrderList()
orders.append(("아메리카노", 4500))
orders.append(("라테", 5000))
print(orders.total())

orders.append("아무거나")         # list의 모든 메서드가 열려 있어 검증이 안 됨
orders.sort(key=str)              # 원치 않는 정렬도 가능
print(orders)
print(orders.total())
```

```text
9500
[('라테', 5000), ('아메리카노', 4500), '아무거나']
Traceback (most recent call last):
  File "C:\py-practice\bad_inherit.py", line 15, in <module>
    print(orders.total())
          ~~~~~~~~~~~~^^
  File "C:\py-practice\bad_inherit.py", line 4, in total
    return sum(price for _, price in self)
  File "C:\py-practice\bad_inherit.py", line 4, in <genexpr>
    return sum(price for _, price in self)
                         ^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

`list`를 물려받았기 때문에 `append`, `sort`, `clear`, `+` 등 수십 개의 메서드가 모두 열려 있고, 이상한 값을 막을 방법이 없습니다. "주문 목록은 리스트를 **가지고 있다**"로 바꿔 봅니다.

```python
# composition.py
class OrderList:
    def __init__(self):
        self._items = []          # 리스트를 '부품'으로 가짐 (합성)

    def add(self, menu, price):
        if not isinstance(price, int) or price < 0:
            raise ValueError(f"가격이 올바르지 않습니다: {price!r}")
        self._items.append((menu, price))

    def total(self):
        return sum(price for _, price in self._items)

    def count(self):
        return len(self._items)


orders = OrderList()
orders.add("아메리카노", 4500)
orders.add("라테", 5000)
print(orders.count(), orders.total())
orders.add("아무거나", "공짜")
```

```text
2 9500
Traceback (most recent call last):
  File "C:\py-practice\composition.py", line 22, in <module>
    orders.add("아무거나", "공짜")
    ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\composition.py", line 8, in add
    raise ValueError(f"가격이 올바르지 않습니다: {price!r}")
ValueError: 가격이 올바르지 않습니다: '공짜'
```

이제 바깥에서 할 수 있는 일은 `add`, `total`, `count` 세 가지뿐이고, 잘못된 값은 들어오는 문에서 막힙니다. 내부를 리스트에서 딕셔너리나 DB로 바꿔도 바깥 코드는 바뀌지 않습니다.

합성은 여러 부품을 조립할 때 더 빛납니다.

```python
# cafe_composition.py
class CoffeeMachine:
    def brew(self, menu):
        return f"{menu} 추출 완료"


class ReceiptPrinter:
    def print_receipt(self, menu, price):
        return f"[영수증] {menu} {price:,}원"


class Cafe:
    def __init__(self, name, machine, printer):
        self.name = name
        self.machine = machine        # 카페는 커피 머신을 가지고 있다
        self.printer = printer        # 카페는 영수증 프린터를 가지고 있다

    def sell(self, menu, price):
        return [self.machine.brew(menu), self.printer.print_receipt(menu, price)]


class FakePrinter:
    """테스트용: 종이를 쓰지 않는 가짜 프린터"""

    def print_receipt(self, menu, price):
        return "(출력 생략)"


cafe = Cafe("한빛 카페", CoffeeMachine(), ReceiptPrinter())
print(cafe.sell("아메리카노", 4500))

test_cafe = Cafe("테스트 매장", CoffeeMachine(), FakePrinter())
print(test_cafe.sell("라테", 5000))
```

```text
['아메리카노 추출 완료', '[영수증] 아메리카노 4,500원']
['라테 추출 완료', '(출력 생략)']
```

부품을 바꿔 끼울 수 있다는 점이 합성의 큰 장점입니다. 테스트할 때 진짜 프린터 대신 가짜 프린터를 넣는 것처럼요. 이 기법은 [pytest 심화의 mock](../part9-tools/02-pytest-advanced)에서 다시 만납니다.

### 상속과 합성 고르기

```mermaid
flowchart TD
  q0["두 클래스 A, B의 관계"] --> q1{"'B는 A이다'가<br/>어색함 없이 말이 되나?"}
  q1 -->|"아니요"| comp["합성: B가 A를 속성으로 가짐"]
  q1 -->|"예"| q2{"B가 A의 모든 메서드를<br/>그대로 써도 괜찮은가?"}
  q2 -->|"아니요"| comp
  q2 -->|"예"| q3{"A가 상속을 염두에 두고<br/>만든 클래스인가?<br/>(예외, 추상 클래스 등)"}
  q3 -->|"예"| inh["상속"]
  q3 -->|"애매함"| comp
```

| 기준 | 상속 | 합성 |
|---|---|---|
| 관계 | is-a ("커피는 음료다") | has-a ("카페는 머신을 가진다") |
| 결합 정도 | 강함(부모 변경이 자식에 퍼짐) | 약함(부품만 바꿔 끼움) |
| 노출 | 부모의 모든 메서드가 열림 | 필요한 메서드만 골라 공개 |
| 잘 맞는 곳 | 예외 계층, 추상 클래스 구현, 프레임워크가 요구하는 기반 클래스 | 그 밖의 대부분 |

"고민되면 합성"이 실무의 경험칙입니다.

## 자주 하는 실수

### 1. 자식 `__init__`에서 `super().__init__()`을 빠뜨렸다

```python
# mistake_no_super.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def label(self):
        return f"{self.name} {self.price:,}원"


class Coffee(Drink):
    def __init__(self, name, price, shots):
        self.shots = shots            # 부모 초기화를 안 부름


c = Coffee("아메리카노", 4500, 2)
print(c.label())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_no_super.py", line 17, in <module>
    print(c.label())
          ~~~~~~~^^
  File "C:\py-practice\mistake_no_super.py", line 8, in label
    return f"{self.name} {self.price:,}원"
              ^^^^^^^^^
AttributeError: 'Coffee' object has no attribute 'name'
```

**원인**: 자식에 `__init__`을 정의하면 부모의 `__init__`은 자동으로 불리지 않습니다. 그래서 `name`, `price` 속성이 만들어지지 않았습니다. 오류는 인스턴스를 만들 때가 아니라 **나중에 그 속성을 쓸 때** 나서 원인을 찾기 어렵습니다.

**해결**: 자식 `__init__`의 첫 줄에 `super().__init__(name, price)`.

### 2. `super().__init__`에 인수를 잘못 넘겼다

```python
# mistake_super_args.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price


class Coffee(Drink):
    def __init__(self, name, price, shots):
        super().__init__(self, name, price)   # self를 또 넘김
        self.shots = shots


Coffee("아메리카노", 4500, 2)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_super_args.py", line 14, in <module>
    Coffee("아메리카노", 4500, 2)
    ~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\mistake_super_args.py", line 10, in __init__
    super().__init__(self, name, price)   # self를 또 넘김
    ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^
TypeError: Drink.__init__() takes 3 positional arguments but 4 were given
```

**원인**: `super().__init__`은 이미 `self`가 묶인 바운드 메서드입니다. `self`를 또 넘기면 인수가 하나 많아집니다.

**해결**: `super().__init__(name, price)`. 예전 방식 `Drink.__init__(self, name, price)`로 쓸 때만 `self`를 직접 넘깁니다.

### 3. 오버라이드하면서 매개변수 모양을 바꿨다

```python
# mistake_signature.py
class Drink:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def total(self, qty):
        return self.price * qty


class Coffee(Drink):
    def total(self):                      # qty를 빼 버림
        return self.price


menu = [Drink("생수", 1500), Coffee("아메리카노", 4500)]
for m in menu:
    print(m.total(2))
```

```text
3000
Traceback (most recent call last):
  File "C:\py-practice\mistake_signature.py", line 18, in <module>
    print(m.total(2))
          ~~~~~~~^^^
TypeError: Coffee.total() takes 1 positional argument but 2 were given
```

**원인**: 부모를 쓰던 코드는 `total(qty)` 모양을 기대합니다. 자식이 모양을 바꾸면 "자식은 부모 자리에 대신 들어갈 수 있어야 한다"는 약속(리스코프 치환 원칙)이 깨지고, 섞어 쓰는 곳에서 오류가 납니다.

**해결**: 오버라이드할 때는 매개변수 이름과 개수를 부모와 맞춥니다. 추가 매개변수가 필요하면 기본값을 줘서 덧붙입니다(`def total(self, qty, discount=0):`). [타입 힌트와 mypy](../part7-intermediate/04-type-hints)를 쓰면 이런 불일치를 실행 전에 잡을 수 있습니다.

### 4. MRO를 만들 수 없는 다중 상속

```python
# mistake_mro.py
class Drink:
    pass


class Coffee(Drink):
    pass


class Latte(Drink, Coffee):     # 부모(Drink)를 자식(Coffee)보다 먼저 적음
    pass
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_mro.py", line 10, in <module>
    class Latte(Drink, Coffee):     # 부모(Drink)를 자식(Coffee)보다 먼저 적음
        pass
TypeError: Cannot create a consistent method resolution order (MRO) for bases Drink, Coffee
```

**원인**: `Coffee`는 `Drink`보다 먼저 와야 하는데(자식 먼저), 괄호에는 `Drink`를 먼저 적어 "Drink가 먼저"라고 요구했습니다. 두 규칙을 모두 만족하는 순서가 없습니다.

**해결**: 더 구체적인 클래스(자식)를 왼쪽에 적습니다. `class Latte(Coffee, Drink):` 또는 `Coffee`가 이미 `Drink`를 물려받으므로 `class Latte(Coffee):`면 충분합니다.

## 직접 해 보기

### 문제 1 ⭐ 직원 클래스

`Employee(name, pay)`에 `describe()` 메서드(`"이름: 월급원"`)를 만들고, 이를 상속한 `Manager`가 `describe()`를 오버라이드해 앞에 `"[매니저] "`를 붙이게 하세요. `super()`를 쓰세요.

::: details 정답 보기
```python
# ex1_employee.py
class Employee:
    def __init__(self, name, pay):
        self.name = name
        self.pay = pay

    def describe(self):
        return f"{self.name}: {self.pay:,}원"


class Manager(Employee):
    def describe(self):
        return "[매니저] " + super().describe()


for e in [Employee("김하나", 2800000), Manager("이두리", 3500000)]:
    print(e.describe())
```

```text
김하나: 2,800,000원
[매니저] 이두리: 3,500,000원
```
:::

### 문제 2 ⭐ 속성 더하기

`Book(title, price)`를 상속해 `EBook(title, price, file_mb)`를 만드세요. `super().__init__`을 쓰고, `EBook`의 `__dict__`를 출력해 세 속성이 모두 있는지 확인하세요.

::: details 정답 보기
```python
# ex2_ebook.py
class Book:
    def __init__(self, title, price):
        self.title = title
        self.price = price


class EBook(Book):
    def __init__(self, title, price, file_mb):
        super().__init__(title, price)
        self.file_mb = file_mb


print(EBook("바다의 노래", 9000, 12.5).__dict__)
```

```text
{'title': '바다의 노래', 'price': 9000, 'file_mb': 12.5}
```
:::

### 문제 3 ⭐⭐ 할인 정책 다형성

`Discount` 부모 클래스에 `apply(price)`(그대로 돌려줌)를 만들고, `RateDiscount(rate)`(비율 할인)와 `AmountDiscount(amount)`(정액 할인, 0원 아래로는 안 내려감)를 자식으로 만드세요. 한 리스트에 섞어 넣고 `10000`원에 각각 적용한 결과를 출력하세요.

::: details 정답 보기
```python
# ex3_discount.py
class Discount:
    def apply(self, price):
        return price


class RateDiscount(Discount):
    def __init__(self, rate):
        self.rate = rate

    def apply(self, price):
        return round(price * (1 - self.rate))


class AmountDiscount(Discount):
    def __init__(self, amount):
        self.amount = amount

    def apply(self, price):
        return max(price - self.amount, 0)


for d in [Discount(), RateDiscount(0.15), AmountDiscount(3000), AmountDiscount(20000)]:
    print(type(d).__name__, d.apply(10000))
```

```text
Discount 10000
RateDiscount 8500
AmountDiscount 7000
AmountDiscount 0
```

부모 `Discount`에는 `__init__`이 없으니 자식이 `super().__init__()`을 부르지 않아도 문제없습니다(부모의 부모인 `object.__init__`은 할 일이 없습니다). 그래도 부모에 `__init__`이 생길 가능성이 있다면 미리 `super().__init__()`을 불러 두는 습관이 안전합니다.
:::

### 문제 4 ⭐⭐ 상속을 합성으로 고치기

아래 클래스는 `dict`를 상속해 회원 명부를 만들었습니다. 아무 값이나 넣을 수 있는 문제가 있습니다. 합성으로 바꿔 `join(member_id, name)`(이미 있는 아이디면 `ValueError`), `name_of(member_id)`, `size()`만 공개하세요.

```python
class Roster(dict):
    pass
```

::: details 정답 보기
```python
# ex4_roster.py
class Roster:
    def __init__(self):
        self._members = {}

    def join(self, member_id, name):
        if member_id in self._members:
            raise ValueError(f"이미 가입한 아이디입니다: {member_id}")
        self._members[member_id] = name

    def name_of(self, member_id):
        return self._members[member_id]

    def size(self):
        return len(self._members)


r = Roster()
r.join("hana", "김하나")
r.join("duri", "이두리")
print(r.size(), r.name_of("duri"))
try:
    r.join("hana", "김하나2")
except ValueError as e:
    print("오류:", e)
```

```text
2 이두리
오류: 이미 가입한 아이디입니다: hana
```
:::

### 문제 5 ⭐⭐⭐ MRO 예측

실행하기 전에 출력 순서를 예측한 뒤 실행해 확인하세요. 모든 클래스가 `super()`를 부르므로 각 `hello`가 한 번씩 실행됩니다.

```python
class Base:
    def hello(self):
        print("Base")

class A(Base):
    def hello(self):
        print("A")
        super().hello()

class B(Base):
    def hello(self):
        print("B")
        super().hello()

class C(A, B):
    def hello(self):
        print("C")
        super().hello()

C().hello()
print([k.__name__ for k in C.__mro__])
```

::: details 정답 보기
```text
C
A
B
Base
['C', 'A', 'B', 'Base', 'object']
```

`A`의 `super()`는 "A의 부모 Base"가 아니라 **C의 MRO에서 A 다음**인 `B`를 가리킵니다. 그래서 `C → A → B → Base` 순서로 한 번씩 실행됩니다. `super()`가 "부모"가 아니라 "MRO의 다음 클래스"라는 점이 다중 상속에서 중요합니다.
:::

## 확인 퀴즈

1. 자식에 `__init__`을 정의했을 때 부모의 `__init__`은 자동으로 불립니까?
2. `isinstance(Latte(), Drink)`와 `type(Latte()) is Drink`의 결과는? (`Latte → Coffee → Drink` 상속)
3. 부모를 적지 않은 클래스는 무엇을 물려받습니까?
4. `class C(A, B):`에서 `A`와 `B`에 같은 이름의 메서드가 있으면 어느 것이 쓰입니까?
5. "주문서는 프린터를 가지고 있다"를 코드로 옮길 때 상속과 합성 중 무엇을 씁니까?

::: details 정답 보기
1. 아니요. `super().__init__(...)`으로 직접 불러야 합니다.
2. `True`, `False`.
3. `object`.
4. `A`의 것. MRO에서 왼쪽 부모가 먼저입니다.
5. 합성. has-a 관계이므로 프린터 객체를 속성으로 둡니다.
:::

## 정리

- `class 자식(부모):`로 상속하면 부모의 속성과 메서드를 물려받고, 같은 이름으로 다시 정의하면 오버라이드됩니다.
- 자식 `__init__`에서는 `super().__init__(...)`으로 부모 초기화를 반드시 부릅니다.
- 같은 호출이 객체의 실제 클래스에 따라 다르게 동작하는 것이 다형성입니다.
- 타입 확인은 `isinstance`, 메서드 찾는 순서는 `클래스.__mro__`로 봅니다.
- 다중 상속은 작은 믹스인 정도로 아껴 쓰고, 대부분의 "부품 조립"은 합성으로 합니다.

## 다음 단계

`print(obj)`를 보기 좋게 바꾸고, `obj1 == obj2`, `len(obj)`, `obj[0]`, `for x in obj`, `obj1 + obj2`가 내 클래스에서도 동작하게 만드는 법을 [특수 메서드(dunder)로 내 객체 꾸미기](./04-dunder)에서 배웁니다.
