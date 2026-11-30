---
title: 'Part 6. 객체지향 프로그래밍'
---

# Part 6. 객체지향 프로그래밍

데이터와 그 데이터로 하는 동작을 **클래스**라는 한 덩어리로 묶는 파트입니다. 지금까지는 딕셔너리에 데이터를 담고 함수로 처리했습니다. 이 파트에서는 `class` 문으로 나만의 자료형을 만들고, 이미 있는 클래스를 물려받거나(상속) 부품으로 끼워 넣고(합성), `print`·`==`·`len`·`for`·`+` 같은 Python 문법이 내 클래스에서도 동작하게 꾸미고, 잘못된 값이 들어오지 못하게 막고, 반복되는 코드를 `dataclass`로 줄이고, 여러 클래스가 지켜야 할 약속을 추상 클래스와 Protocol로 적어 둡니다.

이 파트가 끝나면 표준 라이브러리나 외부 라이브러리(pandas, FastAPI 등)의 문서에서 "클래스", "메서드", "상속", "`__init__`", "property", "dataclass", "Protocol" 같은 말이 나와도 막힘없이 읽을 수 있게 됩니다.

## 이 파트가 왜 필요한가요?

프로그램이 수백 줄을 넘어가면 "이 딕셔너리에는 어떤 키가 있어야 하지?", "이 함수는 어떤 데이터를 위한 거였지?"를 기억하기 어려워집니다. 클래스는 이 문제를 이렇게 풀어 줍니다.

- **모양을 강제합니다.** 주문 객체는 반드시 손님 · 메뉴 · 수량을 갖고 태어나고, 키 오타 같은 실수가 만드는 순간 드러납니다.
- **데이터와 동작이 함께 다닙니다.** 주문 합계는 `order.total()`, 장바구니 합계는 `cart.total()`처럼 각자의 이름 공간 안에 있어 헷갈리지 않습니다.
- **잘못된 값을 문 앞에서 막습니다.** property와 `__post_init__`의 검증으로 음수 가격이 시스템 깊숙이 들어가는 일을 막습니다.
- **바꿔 끼울 수 있게 합니다.** 결제 수단 · 저장소 · 알림 방식을 약속(추상 클래스, Protocol)으로 정해 두면 새 방식을 추가해도 나머지 코드는 그대로입니다.

또한 Python의 거의 모든 라이브러리가 클래스로 만들어져 있습니다. 내가 클래스를 쓰지 않더라도, 남이 만든 클래스를 읽고 쓰려면 이 파트의 내용이 필요합니다.

## 학습 흐름

```mermaid
flowchart TD
  l1["01 클래스와 인스턴스<br/>__init__ · self · 속성"] --> l2["02 메서드 세 종류<br/>인스턴스 · 클래스 · 정적"]
  l2 --> l3["03 상속 · super · 합성<br/>is-a vs has-a"]
  l3 --> l4["04 특수 메서드<br/>repr · eq · hash · len · iter · add"]
  l4 --> l5["05 캡슐화와 property<br/>_x · __x · setter 검증"]
  l5 --> l6["06 dataclass<br/>field · frozen · slots"]
  l6 --> l7["07 추상 클래스와 Protocol<br/>ABC · 덕 타이핑 · mypy"]
```

01 · 02에서 클래스 하나를 만드는 법을 익히고, 03에서 클래스 사이의 관계(상속과 합성)를 배웁니다. 04 · 05는 클래스를 "쓰기 좋게" 다듬는 단계로, Python 문법과 연결하고 잘못된 사용을 막습니다. 06은 04 · 05에서 손으로 쓰던 코드를 자동으로 만들어 주는 도구이므로 반드시 04 · 05 다음에 봅니다. 07은 여러 클래스를 하나의 약속으로 묶는 설계로 파트를 마무리합니다.

이 파트 내내 쓰는 예제 클래스들의 관계는 대략 이렇습니다.

```mermaid
classDiagram
  class Payment {
    <<abstract>>
    pay(amount)*
  }
  class CardPayment
  class Cafe {
    name
    sell(menu, price)
  }
  class CoffeeMachine {
    brew(menu)
  }
  class Order {
    menu
    price
    qty
    total()
  }
  Payment <|-- CardPayment
  Cafe *-- CoffeeMachine
  Cafe ..> Order
  Cafe ..> Payment
```

빈 삼각형 화살표는 상속(`CardPayment`는 `Payment`이다), 채운 마름모는 합성(`Cafe`는 `CoffeeMachine`을 가진다), 점선 화살표는 "사용한다"는 관계입니다. 03 레슨에서 상속과 합성을, 07 레슨에서 추상 클래스 `Payment`를 다룹니다.

## 레슨 목록

<PartLessons dir="part6-oop" />

## 이 파트를 마치면 할 수 있는 것

- `class`와 `__init__`으로 클래스를 정의하고, `self`가 무엇인지 설명할 수 있습니다.
- 인스턴스 속성과 클래스 속성을 구별하고, 리스트를 클래스 속성에 둘 때의 함정을 피할 수 있습니다.
- 인스턴스 · 클래스 · 정적 메서드를 골라 쓰고, `from_xxx` 대체 생성자를 만들 수 있습니다.
- 상속 · 오버라이드 · `super()`를 쓰고, MRO를 읽고, 상속 대신 합성이 나은 경우를 판단할 수 있습니다.
- `__repr__` · `__eq__` · `__hash__` · `__lt__` · `__len__` · `__getitem__` · `__iter__` · `__add__` · `__bool__`을 정의해 내 클래스를 Python 문법과 연결할 수 있습니다.
- `_x`와 `__x`의 차이를 설명하고, property와 setter로 값을 검증할 수 있습니다.
- `dataclass`의 `field` · `default_factory` · `frozen` · `order` · `slots` · `kw_only` · `__post_init__`을 쓸 수 있습니다.
- `abc.ABC`로 추상 클래스를, `typing.Protocol`로 구조적 약속을 만들고 mypy로 검사할 수 있습니다.

## 시작하기 전에

- 함수 · 인수 · 스코프([Part 2](../part2-flow/))와 리스트 · 딕셔너리 · 변경 가능성([Part 3](../part3-collections/))을 알고 있어야 합니다. 특히 [변경 가능성과 복사](../part3-collections/08-mutability-copy)는 01 레슨의 함정을 이해하는 데 꼭 필요합니다.
- 예외를 일으키고 처리하는 법([Part 4](../part4-files-errors/))을 씁니다. 검증 코드에서 `raise ValueError(...)`가 자주 나옵니다.
- 모든 예제는 Python 3.13에서 실행해 확인했습니다. `slots=True` · `kw_only=True`는 3.10 이상, 추상 클래스 오류 문구는 3.12 이상의 모양입니다. python.org의 최신 안정판(작성 시점 3.15)을 설치해도 같은 결과를 얻습니다.
- 07 레슨은 가상 환경에 mypy를 설치해 씁니다([pip와 가상 환경](../part5-modules/06-pip-venv)).
- 실습 폴더는 `C:\py-practice`(macOS/Linux는 `~/py-practice`)입니다.

## 막힐 때 팁

- **`takes 0 positional arguments but 1 was given`이 나와요.** 메서드 정의에 `self`를 빠뜨렸습니다. 인스턴스 메서드의 첫 매개변수는 항상 `self`입니다.
- **`name 'xxx' is not defined`가 메서드 안에서 나와요.** 속성 앞에 `self.`을 빠뜨렸습니다.
- **두 인스턴스의 리스트가 서로 섞여요.** 리스트를 클래스 본문에 둔 경우입니다. `__init__`에서 `self.items = []`로 만듭니다. dataclass라면 `field(default_factory=list)`.
- **`unhashable type`이 나와요.** `__eq__`를 정의했거나 기본 dataclass를 집합·딕셔너리 키로 썼습니다. 04 레슨의 해시 절이나 06 레슨의 `frozen=True`를 봅니다.
- **상속, 합성 중 무엇을 써야 할지 모르겠어요.** "B는 A이다"가 어색하면 합성입니다. 고민되면 합성을 고릅니다.
- **`print(obj)`에 `0x...` 주소만 나와요.** `__repr__`을 정의합니다. 이 주소는 실행할 때마다 달라지는 값입니다.

## 다음 단계

[클래스와 인스턴스](./01-class-basics)부터 시작합니다.
