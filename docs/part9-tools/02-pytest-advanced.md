---
title: 'pytest 심화: fixture · parametrize · mock'
---

# pytest 심화: fixture · parametrize · mock

<LessonMeta level="중급" :minutes="50" prev="pytest로 테스트를 쓰고, assert · pytest.raises · approx와 실패 출력 읽는 법, -v · -k · -x 옵션을 배웠습니다." />

## 이번에 배울 것

- **fixture**: 테스트마다 필요한 준비물(객체 · 데이터 · 파일)을 한곳에서 만들어 나눠 주기
- `yield` fixture로 **준비와 정리**(setup/teardown)를 함께 쓰기
- fixture의 **scope**(`function` · `module` · `session`)
- 기본 제공 fixture **`tmp_path`**로 임시 폴더에서 파일 테스트하기
- **`conftest.py`**로 여러 테스트 파일이 fixture를 함께 쓰기
- **`@pytest.mark.parametrize`**로 입력만 바꿔 같은 테스트를 여러 번 돌리기
- **`monkeypatch`**로 환경 변수 · 함수를 테스트 동안만 바꾸기
- **`unittest.mock.patch`**와 `MagicMock`으로 외부 서비스 호출을 가짜로 바꾸고, 어떻게 불렸는지 검사하기
- "**쓰는 곳을 patch하라**"는 규칙
- 커버리지 측정 도구 **pytest-cov** 소개

## 먼저 알아 둘 것

- pytest 기본 사용법([pytest로 테스트 쓰기](./01-pytest))
- 클래스와 메서드([클래스와 인스턴스](../part6-oop/01-class-basics))
- 제너레이터의 `yield`([이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator))와 데코레이터([데코레이터](../part7-intermediate/02-decorator))
- 환경 변수 `os.environ`([표준 라이브러리 투어](../part5-modules/03-stdlib-tour))

이 레슨의 예제는 `C:\py-practice\cafe-test2` 폴더에서 실행합니다. 01 레슨처럼 가상 환경을 만들고 `pytest`와 `httpx`를 설치합니다(`python -m pip install pytest httpx`). 폴더 모양은 다음과 같고, `pyproject.toml`에는 01 레슨에서 본 pytest 설정을 넣습니다.

```text
cafe-test2/
├── pyproject.toml
├── cart.py
├── discount.py
├── notify.py
└── tests/
    ├── conftest.py
    └── test_*.py
```

```toml
[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
```

## 비유로 이해하기

01 레슨의 점검표 비유를 이어 갑니다.

- **fixture**는 점검 전에 **매번 같은 상태로 세팅해 두는 시험용 테이블**입니다. 점검 항목마다 "새 장바구니 하나, 가격표 한 장"을 깨끗한 상태로 차려 줍니다. 앞 점검에서 장바구니에 넣은 커피가 다음 점검에 남아 있지 않습니다.
- **scope**는 "테이블을 점검 항목마다 새로 차릴지, 하루에 한 번만 차릴지"입니다. 커피 머신 예열처럼 오래 걸리는 준비는 한 번만 합니다.
- **conftest.py**는 **공용 비품 창고**입니다. 여러 점검표가 같은 비품을 가져다 씁니다.
- **parametrize**는 "같은 점검을 일반 · 실버 · 골드 · VIP 회원으로 **각각** 해 보라"는 지시입니다.
- **mock**은 **연습용 가짜 카드 단말기**입니다. 결제 흐름을 시험할 때마다 진짜 카드로 돈을 낼 수는 없으니, "승인되었습니다"라고만 답하는 가짜 단말기를 연결합니다. 그리고 나중에 "단말기에 얼마를 결제하라고 보냈는지" 기록을 확인합니다.

## 개념 설명

### 같은 준비 코드가 반복되는 문제

장바구니 클래스입니다.

```python
# cart.py
import json
from pathlib import Path


class Cart:
    """한빛 카페 장바구니"""

    def __init__(self, prices):
        self.prices = prices
        self.items = {}

    def add(self, menu, qty=1):
        if menu not in self.prices:
            raise KeyError(f"없는 메뉴: {menu}")
        self.items[menu] = self.items.get(menu, 0) + qty

    def total(self):
        return sum(self.prices[m] * q for m, q in self.items.items())

    def save(self, path):
        Path(path).write_text(json.dumps(self.items, ensure_ascii=False), encoding="utf-8")

    @classmethod
    def load(cls, prices, path):
        cart = cls(prices)
        cart.items = json.loads(Path(path).read_text(encoding="utf-8"))
        return cart
```

fixture 없이 테스트를 쓰면 테스트마다 같은 준비 코드가 반복됩니다.

```python
def test_add():
    cart = Cart({"아메리카노": 4500, "카페라테": 5000})
    cart.add("아메리카노", 2)
    assert cart.items == {"아메리카노": 2}


def test_total():
    cart = Cart({"아메리카노": 4500, "카페라테": 5000})
    cart.add("아메리카노", 2)
    cart.add("카페라테")
    assert cart.total() == 14000
```

가격표가 바뀌면 모든 테스트를 고쳐야 합니다. 테스트가 수십 개면 금방 감당할 수 없게 됩니다.

### fixture: 준비물을 한곳에서

**fixture**는 `@pytest.fixture`를 붙인 함수입니다. 테스트 함수의 **매개변수 이름**을 fixture 이름과 같게 쓰면, pytest가 테스트를 실행하기 전에 fixture를 불러 그 반환값을 넣어 줍니다.

```python
# tests/test_cart.py (fixture 버전)
import pytest

from cart import Cart


@pytest.fixture
def prices():
    return {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}


@pytest.fixture
def cart(prices):                 # fixture가 다른 fixture를 받을 수 있습니다
    return Cart(prices)


def test_empty_total(cart):
    assert cart.total() == 0


def test_add(cart):
    cart.add("아메리카노", 2)
    assert cart.items == {"아메리카노": 2}


def test_total(cart):
    cart.add("아메리카노", 2)
    cart.add("카페라테")
    assert cart.total() == 14000


def test_each_test_gets_new_cart(cart):
    assert cart.items == {}       # 앞 테스트에서 넣은 것이 남아 있지 않습니다


def test_unknown_menu(cart):
    with pytest.raises(KeyError, match="없는 메뉴"):
        cart.add("민트초코")
```

```text
tests/test_cart.py::test_empty_total PASSED
tests/test_cart.py::test_add PASSED
tests/test_cart.py::test_total PASSED
tests/test_cart.py::test_each_test_gets_new_cart PASSED
tests/test_cart.py::test_unknown_menu PASSED
```

(`pytest -v`의 결과 줄만 옮기고 오른쪽 진행률은 뺐습니다.)

```mermaid
flowchart LR
  p["prices fixture<br/>가격표 딕셔너리"] --> c["cart fixture<br/>Cart(prices)"]
  c --> t1["test_add(cart)"]
  c --> t2["test_total(cart)"]
  c --> t3["test_each_test_gets_new_cart(cart)"]
```

`test_total`이 `cart`를 요청하면 pytest는 `cart`가 `prices`를 필요로 한다는 것을 보고 `prices()` → `cart(prices)` 순서로 불러 결과를 넣어 줍니다. 이렇게 매개변수 이름으로 필요한 것을 받는 방식을 **의존성 주입**(dependency injection)이라고 부릅니다.

핵심 성질: 기본 설정에서 fixture는 **테스트마다 새로** 만들어집니다. `test_each_test_gets_new_cart`가 빈 장바구니를 받은 것이 그 증거입니다. 테스트끼리 상태를 공유하지 않으므로 **실행 순서와 상관없이** 같은 결과가 나옵니다. 좋은 테스트의 가장 중요한 조건입니다.

### yield fixture: 준비와 정리

fixture 안에서 `return` 대신 `yield`를 쓰면, `yield` 앞은 **준비**, 뒤는 **정리**가 됩니다. 테스트가 실패해도 정리 코드는 실행됩니다. 임시 파일 지우기, 연결 닫기에 씁니다.

```python
# tests/test_scope.py
import pytest


@pytest.fixture
def per_test():
    print("\n  [함수 fixture] 준비")
    yield "함수용 자원"
    print("  [함수 fixture] 정리")


@pytest.fixture(scope="module")
def per_module():
    print("\n  [모듈 fixture] 준비 (DB 연결이라고 가정)")
    yield "모듈용 자원"
    print("\n  [모듈 fixture] 정리 (연결 닫기)")


def test_one(per_test, per_module):
    print("  test_one 실행")


def test_two(per_test, per_module):
    print("  test_two 실행")
```

pytest는 기본적으로 테스트 중의 `print` 출력을 **가로채서** 실패했을 때만 보여 줍니다. 통과한 테스트의 출력도 보려면 `-s`를 붙입니다.

```powershell
pytest tests/test_scope.py -s -q
```

```text
  [모듈 fixture] 준비 (DB 연결이라고 가정)

  [함수 fixture] 준비
  test_one 실행
.  [함수 fixture] 정리

  [함수 fixture] 준비
  test_two 실행
.  [함수 fixture] 정리

  [모듈 fixture] 정리 (연결 닫기)

2 passed in 0.01s
```

(중간의 `.`은 테스트 하나가 통과했다는 표시가 출력 사이에 끼어든 것입니다.)

- 함수 fixture `per_test`는 테스트마다 준비 → 정리를 반복했습니다.
- 모듈 fixture `per_module`은 이 파일의 **첫 테스트 전에 한 번** 준비하고, **마지막 테스트 뒤에 한 번** 정리했습니다.

### scope: 얼마나 오래 쓸까

| scope | 만들어지는 횟수 | 쓰는 곳 |
|---|---|---|
| `"function"` (기본) | 테스트마다 | 대부분. 상태가 바뀌는 객체 |
| `"class"` | 테스트 클래스마다 | 클래스로 묶은 테스트 |
| `"module"` | 테스트 파일마다 | 만들기 비싼 읽기 전용 자원 |
| `"package"` | 테스트 패키지(폴더)마다 | 드묾 |
| `"session"` | `pytest` 실행 한 번에 한 번 | 테스트 DB 서버, 큰 데이터 파일 읽기 |

scope를 넓히면 빨라지지만, **그 객체를 테스트가 고치면 다음 테스트에 영향을 줍니다**. 장바구니처럼 상태가 바뀌는 객체는 `function` scope로 두고, 넓은 scope는 "한 번 만들고 읽기만 하는" 자원에만 씁니다.

### tmp_path: 임시 폴더에서 파일 테스트

파일을 쓰는 코드를 실제 프로젝트 폴더에서 테스트하면 파일이 쌓이고, 다른 테스트와 부딪히고, 진짜 데이터를 덮어쓸 위험도 있습니다. pytest가 기본으로 주는 `tmp_path` fixture는 **테스트마다 비어 있는 새 임시 폴더**를 `pathlib.Path` 객체로 줍니다.

```python
# tests/test_files.py
from cart import Cart

PRICES = {"아메리카노": 4500, "카페라테": 5000}


def test_save_and_load(tmp_path):
    path = tmp_path / "cart.json"           # 테스트마다 새로 만들어지는 임시 폴더
    cart = Cart(PRICES)
    cart.add("카페라테", 3)
    cart.save(path)

    assert path.read_text(encoding="utf-8") == '{"카페라테": 3}'
    loaded = Cart.load(PRICES, path)
    assert loaded.total() == 15000


def test_where_is_tmp_path(tmp_path):
    print(tmp_path)
    assert list(tmp_path.iterdir()) == []   # 처음엔 비어 있습니다
```

`pytest tests/test_files.py -s -q`로 실행하면 두 번째 테스트가 임시 폴더 경로를 찍습니다. Windows에서는 `%TEMP%\pytest-of-사용자이름\pytest-0\test_where_is_tmp_path0` 모양의 경로가 나옵니다(사용자 이름과 번호는 PC와 실행 회차마다 다릅니다).

- 경로는 운영체제의 임시 폴더 아래에 생기며, pytest가 최근 실행분 몇 개만 남기고 오래된 것은 지웁니다.
- `tmp_path`를 쓰면 프로젝트 폴더가 더러워지지 않고, 진짜 파일을 실수로 덮어쓸 일도 없습니다. 파일을 지우거나 덮어쓰는 코드를 테스트할 때는 **반드시** `tmp_path` 안에서 합니다.

### conftest.py: fixture 함께 쓰기

여러 테스트 파일이 같은 fixture를 쓰려면 `tests/conftest.py`에 옮겨 둡니다. pytest가 이 파일을 자동으로 읽으므로 **import 없이** 그 폴더(와 하위 폴더)의 모든 테스트에서 쓸 수 있습니다.

```python
# tests/conftest.py
import pytest

from cart import Cart


@pytest.fixture
def prices():
    return {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}


@pytest.fixture
def cart(prices):
    return Cart(prices)
```

```python
# tests/test_receipt.py
def test_receipt_total(cart):          # conftest.py의 fixture를 import 없이 씁니다
    cart.add("녹차", 2)
    assert cart.total() == 9600
```

`test_cart.py`에서도 fixture 정의를 지우고 conftest의 것을 쓰게 바꾼 뒤 전체를 실행합니다.

```text
..........                                                               [100%]
10 passed in 0.04s
```

(`pytest -q`의 마지막 두 줄입니다. 지금까지 만든 `test_cart.py` 5개, `test_receipt.py` 1개, `test_scope.py` 2개, `test_files.py` 2개를 합쳐 10개입니다.)

어떤 fixture를 쓸 수 있는지는 `pytest --fixtures`로 확인합니다.

```powershell
pytest --fixtures tests/test_receipt.py
```

```text
----------------------- fixtures defined from conftest ------------------------
cart -- tests\conftest.py:12
    no docstring available

prices -- tests\conftest.py:7
    no docstring available
```

(앞부분의 기본 제공 fixture 목록은 줄였습니다.) fixture에 독스트링(함수 첫 줄의 설명 문자열)을 쓰면 `no docstring available` 대신 그 설명이 보입니다.

- conftest.py는 폴더마다 둘 수 있고, 하위 폴더의 conftest가 같은 이름의 fixture를 다시 정의하면 그 폴더에서는 그것이 쓰입니다.
- conftest.py를 직접 import하지 않습니다. pytest가 알아서 읽습니다.

### parametrize: 입력만 바꿔 여러 번

회원 등급별 할인 함수입니다.

```python
# discount.py
def member_discount(total, grade):
    """회원 등급별 할인 금액(원 단위 미만 버림)"""
    rates = {"일반": 0, "실버": 0.05, "골드": 0.1, "VIP": 0.15}
    if grade not in rates:
        raise ValueError(f"알 수 없는 등급: {grade}")
    return int(total * rates[grade])
```

등급마다 테스트 함수를 따로 쓰는 대신 `@pytest.mark.parametrize`로 입력과 기대 값을 표처럼 나열합니다.

```python
# tests/test_discount.py
import pytest

from discount import member_discount


@pytest.mark.parametrize(
    ("grade", "expected"),
    [
        ("일반", 0),
        ("실버", 500),
        ("골드", 1000),
        ("VIP", 1500),
    ],
)
def test_member_discount(grade, expected):
    assert member_discount(10000, grade) == expected


@pytest.mark.parametrize("bad_grade", ["", "브론즈", "vip"])
def test_unknown_grade(bad_grade):
    with pytest.raises(ValueError):
        member_discount(10000, bad_grade)


@pytest.mark.parametrize(
    "total, grade, expected",
    [
        pytest.param(4500, "실버", 225, id="silver-one-cup"),
        pytest.param(9999, "골드", 999, id="gold-floor"),
        pytest.param(0, "VIP", 0, id="empty-order"),
    ],
)
def test_rounding(total, grade, expected):
    assert member_discount(total, grade) == expected
```

```powershell
pytest tests/test_discount.py -v
```

```text
collecting ... collected 10 items

tests/test_discount.py::test_member_discount[\uc77c\ubc18-0] PASSED      [ 10%]
tests/test_discount.py::test_member_discount[\uc2e4\ubc84-500] PASSED    [ 20%]
tests/test_discount.py::test_member_discount[\uace8\ub4dc-1000] PASSED   [ 30%]
tests/test_discount.py::test_member_discount[VIP-1500] PASSED            [ 40%]
tests/test_discount.py::test_unknown_grade[] PASSED                      [ 50%]
tests/test_discount.py::test_unknown_grade[\ube0c\ub860\uc988] PASSED    [ 60%]
tests/test_discount.py::test_unknown_grade[vip] PASSED                   [ 70%]
tests/test_discount.py::test_rounding[silver-one-cup] PASSED             [ 80%]
tests/test_discount.py::test_rounding[gold-floor] PASSED                 [ 90%]
tests/test_discount.py::test_rounding[empty-order] PASSED                [100%]

============================= 10 passed in 0.08s ==============================
```

- 테스트 함수는 3개인데 **10개의 테스트**가 실행되었습니다. 각 경우가 독립된 테스트라서, 하나가 실패해도 나머지는 계속 실행되고 어느 입력이 실패했는지 바로 보입니다.
- 첫 인수는 매개변수 이름입니다. 튜플 `("grade", "expected")`이나 쉼표로 구분한 문자열 `"total, grade, expected"` 둘 다 됩니다. 매개변수가 하나면 `"bad_grade"`처럼 씁니다.
- 대괄호 안이 **테스트 ID**입니다. 값으로 자동으로 만들어지는데, 한글은 `\uc77c\ubc18`처럼 **유니코드 이스케이프로 표시**됩니다(일반 = `\uc77c\ubc18`). 터미널 인코딩 문제를 피하려는 pytest의 기본 동작입니다.
- 읽기 좋은 이름이 필요하면 `pytest.param(..., id="영문-이름")`으로 직접 붙입니다. `-k gold`처럼 ID로 골라 실행하기도 편해집니다.

### monkeypatch: 테스트 동안만 바꾸기

테스트하기 어려운 코드가 있습니다. 현재 시각에 따라 결과가 달라지는 코드, 환경 변수를 읽는 코드, 돈이 드는 외부 API를 부르는 코드입니다.

```python
# notify.py
import os
from datetime import datetime

import httpx


def is_happy_hour(now=None):
    """오후 2시~4시는 해피아워"""
    now = now or datetime.now()
    return 14 <= now.hour < 16


def greeting():
    hour = datetime.now().hour
    return "좋은 아침입니다" if hour < 12 else "좋은 오후입니다"


def get_api_key():
    key = os.environ.get("CAFE_API_KEY")
    if not key:
        raise RuntimeError("CAFE_API_KEY 환경 변수가 없습니다")
    return key


def send_sms(phone, text):
    """문자 발송 API 호출(실제로는 돈이 드는 외부 서비스라고 가정)"""
    resp = httpx.post(
        "https://sms.example.com/send",
        headers={"Authorization": f"Bearer {get_api_key()}"},
        json={"to": phone, "text": text},
        timeout=5,
    )
    resp.raise_for_status()
    return resp.json()["message_id"]


def notify_order_ready(phone, menu):
    message_id = send_sms(phone, f"{menu}가 준비되었습니다")
    return f"발송 완료({message_id})"
```

(API 키는 코드에 쓰지 않고 환경 변수 `CAFE_API_KEY`에서 읽습니다. `sms.example.com`은 예시 주소입니다.)

**가장 좋은 방법은 바꿀 값을 인수로 받게 설계하는 것**입니다. `is_happy_hour(now=None)`은 시각을 인수로 받으므로 테스트에서 원하는 시각을 넘기면 됩니다. 그렇게 할 수 없을 때 기본 제공 fixture `monkeypatch`를 씁니다.

```python
# tests/test_monkeypatch.py
from datetime import datetime

import pytest

import notify


def test_happy_hour_with_argument():
    assert notify.is_happy_hour(datetime(2026, 11, 30, 15, 0)) is True
    assert notify.is_happy_hour(datetime(2026, 11, 30, 9, 0)) is False


def test_api_key_from_env(monkeypatch):
    monkeypatch.setenv("CAFE_API_KEY", "test-key")       # 테스트 동안만 설정
    assert notify.get_api_key() == "test-key"


def test_api_key_missing(monkeypatch):
    monkeypatch.delenv("CAFE_API_KEY", raising=False)    # 있으면 지우고, 없으면 그냥 둠
    with pytest.raises(RuntimeError, match="CAFE_API_KEY"):
        notify.get_api_key()


def test_notify_without_real_sms(monkeypatch):
    sent = []

    def fake_send_sms(phone, text):
        sent.append((phone, text))
        return "fake-001"

    monkeypatch.setattr(notify, "send_sms", fake_send_sms)  # notify.send_sms를 가짜로 교체
    assert notify.notify_order_ready("010-0000-0000", "카페라테") == "발송 완료(fake-001)"
    assert sent == [("010-0000-0000", "카페라테가 준비되었습니다")]
```

```text
tests/test_monkeypatch.py::test_happy_hour_with_argument PASSED
tests/test_monkeypatch.py::test_api_key_from_env PASSED
tests/test_monkeypatch.py::test_api_key_missing PASSED
tests/test_monkeypatch.py::test_notify_without_real_sms PASSED
```

| monkeypatch 메서드 | 뜻 |
|---|---|
| `setenv(이름, 값)` | 환경 변수 설정 |
| `delenv(이름, raising=False)` | 환경 변수 삭제(없어도 오류 안 냄) |
| `setattr(객체, "속성", 새값)` | 모듈의 함수 · 객체의 속성을 바꿈 |
| `delattr(객체, "속성")` | 속성 삭제 |
| `setitem(딕셔너리, 키, 값)` | 딕셔너리 항목 바꿈 |
| `chdir(경로)` | 현재 작업 폴더 바꿈 |

모든 변경은 **테스트가 끝나면 자동으로 원래대로** 돌아갑니다. 테스트에 쓰는 키는 `"test-key"`처럼 가짜 값을 씁니다. 진짜 API 키를 테스트 코드에 적지 않습니다.

### unittest.mock: 가짜 객체와 호출 기록

표준 라이브러리 `unittest.mock`은 더 강력한 가짜 객체를 만듭니다.

- **`MagicMock`**: 어떤 속성 · 메서드를 불러도 오류 없이 또 다른 MagicMock을 돌려주는 만능 가짜 객체입니다. 반환값을 정해 둘 수 있고, **어떻게 불렸는지 기록**합니다.
- **`patch("모듈.이름")`**: 그 이름을 `with` 블록(또는 데코레이터가 붙은 테스트) 동안 MagicMock으로 바꿉니다.

```python
# tests/test_mock.py
from unittest.mock import MagicMock, patch

import httpx
import pytest

import notify


def test_send_sms_with_mock(monkeypatch):
    monkeypatch.setenv("CAFE_API_KEY", "test-key")
    fake_resp = MagicMock()
    fake_resp.json.return_value = {"message_id": "m-123"}

    with patch("notify.httpx.post", return_value=fake_resp) as mock_post:
        assert notify.send_sms("010-0000-0000", "안녕하세요") == "m-123"

    mock_post.assert_called_once()
    args, kwargs = mock_post.call_args
    assert args == ("https://sms.example.com/send",)
    assert kwargs["json"] == {"to": "010-0000-0000", "text": "안녕하세요"}
    assert kwargs["headers"]["Authorization"] == "Bearer test-key"


@patch("notify.send_sms", return_value="m-999")
def test_notify_with_decorator(mock_send):
    assert notify.notify_order_ready("010-0000-0000", "녹차") == "발송 완료(m-999)"
    mock_send.assert_called_once_with("010-0000-0000", "녹차가 준비되었습니다")


def test_sms_server_down():
    with patch("notify.send_sms", side_effect=httpx.ConnectError("연결 실패")):
        with pytest.raises(httpx.ConnectError):
            notify.notify_order_ready("010-0000-0000", "녹차")


def test_greeting_morning():
    with patch("notify.datetime") as mock_dt:
        mock_dt.now.return_value.hour = 9
        assert notify.greeting() == "좋은 아침입니다"
```

```text
tests/test_mock.py::test_send_sms_with_mock PASSED
tests/test_mock.py::test_notify_with_decorator PASSED
tests/test_mock.py::test_sms_server_down PASSED
tests/test_mock.py::test_greeting_morning PASSED
```

하나씩 봅니다.

1. **`test_send_sms_with_mock`**: `httpx.post`를 가짜로 바꿔 **실제 네트워크 요청 없이** `send_sms`를 시험합니다. `fake_resp.json.return_value = {...}`는 "가짜 응답의 `.json()`을 부르면 이 딕셔너리를 돌려줘라"입니다. `raise_for_status()`는 MagicMock이라 아무 일도 하지 않습니다. 끝나고 나서 `call_args`로 **어떤 주소에 어떤 데이터를 보냈는지** 검사합니다.
2. **데코레이터 방식** `@patch(...)`: 테스트 함수 전체 동안 바꾸고, 가짜 객체를 첫 매개변수(`mock_send`)로 넘겨 줍니다. `assert_called_once_with(...)`는 "정확히 한 번, 이 인수로 불렸는지" 검사합니다.
3. **`side_effect`**: 부르면 예외를 일으키게 합니다. "문자 서버가 죽었을 때" 같은 상황을 손쉽게 만듭니다. `side_effect`에 리스트를 주면 부를 때마다 차례로 값을 돌려주고, 함수를 주면 그 함수를 대신 부릅니다.
4. **`notify.datetime` 바꾸기**: `datetime.now()`처럼 바꿀 수 없는 내장 객체의 메서드는 직접 patch할 수 없어서, 그 모듈이 쓰는 이름 `datetime` 자체를 가짜로 바꿨습니다. 가능하면 `is_happy_hour`처럼 시각을 인수로 받게 설계하는 편이 훨씬 낫습니다.

| MagicMock 기능 | 뜻 |
|---|---|
| `m.return_value = 값` | `m()`이 돌려줄 값 |
| `m.side_effect = 예외` | `m()`이 일으킬 예외 |
| `m.assert_called_once()` | 정확히 한 번 불렸는지 |
| `m.assert_called_once_with(인수...)` | 한 번, 이 인수로 불렸는지 |
| `m.assert_not_called()` | 한 번도 안 불렸는지 |
| `m.call_args` | 마지막 호출의 `(args, kwargs)` |
| `m.call_count` | 불린 횟수 |

### patch는 "쓰는 곳"에

mock에서 가장 많이 틀리는 규칙입니다. `report.py`가 `from notify import send_sms`로 함수를 **직접 가져왔다고** 해 봅니다.

```python
# report.py
from notify import send_sms   # 함수를 직접 가져옴


def send_daily_report(phone, total):
    return send_sms(phone, f"오늘 매출 {total:,}원")
```

```python
# tests/test_report.py
from unittest.mock import patch

import report


def test_report_wrong_target(monkeypatch):
    monkeypatch.delenv("CAFE_API_KEY", raising=False)
    with patch("notify.send_sms", return_value="m-1"):      # 잘못된 위치
        assert report.send_daily_report("010-0000-0000", 152000) == "m-1"


def test_report_right_target():
    with patch("report.send_sms", return_value="m-1") as mock_send:   # 쓰는 곳
        assert report.send_daily_report("010-0000-0000", 152000) == "m-1"
    mock_send.assert_called_once_with("010-0000-0000", "오늘 매출 152,000원")
```

```text
================================== FAILURES ===================================
__________________________ test_report_wrong_target ___________________________

monkeypatch = <_pytest.monkeypatch.MonkeyPatch object at 0x00000211CF9448A0>

    def test_report_wrong_target(monkeypatch):
        monkeypatch.delenv("CAFE_API_KEY", raising=False)
        with patch("notify.send_sms", return_value="m-1"):      # 잘못된 위치
>           assert report.send_daily_report("010-0000-0000", 152000) == "m-1"
                   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

tests\test_report.py:10: 
_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _
report.py:6: in send_daily_report
    return send_sms(phone, f"오늘 매출 {total:,}원")
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
notify.py:30: in send_sms
    headers={"Authorization": f"Bearer {get_api_key()}"},
                                        ^^^^^^^^^^^^^
_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _

    def get_api_key():
        key = os.environ.get("CAFE_API_KEY")
        if not key:
>           raise RuntimeError("CAFE_API_KEY 환경 변수가 없습니다")
E           RuntimeError: CAFE_API_KEY 환경 변수가 없습니다

notify.py:22: RuntimeError
=========================== short test summary info ===========================
FAILED tests/test_report.py::test_report_wrong_target - RuntimeError: CAFE_AP...
========================= 1 failed, 1 passed in 0.47s =========================
```

(`0x...` 주소는 실행마다 다릅니다.)

트레이스백을 따라가면 `report.py:6` → `notify.py:30`의 **진짜 `send_sms`**가 실행되었습니다. 이번에는 API 키가 없어서 다행히 멈췄지만, 키가 설정된 환경이었다면 **진짜 문자가 발송**되었을 것입니다.

```mermaid
flowchart LR
  subgraph nm["notify 모듈"]
    n1["send_sms → 진짜 함수"]
  end
  subgraph rm["report 모듈"]
    r1["send_sms → 진짜 함수<br/>(import 순간 복사된 이름)"]
  end
  p1["patch('notify.send_sms')"] -.->|"이것만 바꿈"| n1
  p2["patch('report.send_sms')"] -.->|"report가 쓰는 이름을 바꿈"| r1
```

`from notify import send_sms`는 import하는 순간 `report` 모듈 안에 `send_sms`라는 **이름을 하나 더** 만들어 진짜 함수를 가리키게 합니다. `patch("notify.send_sms")`는 `notify` 쪽 이름만 바꾸므로 `report`가 쓰는 이름은 여전히 진짜 함수입니다. 그래서 **patch는 그 이름을 "쓰는" 모듈 기준으로** 겁니다. `import notify` 후 `notify.send_sms(...)`로 쓰는 코드라면 `notify.send_sms`를 patch하는 것이 맞습니다.

### 커버리지: pytest-cov 소개

**커버리지**(coverage)는 테스트를 돌리는 동안 **코드의 몇 퍼센트가 실제로 실행되었는지**를 재는 지표입니다. 테스트가 한 번도 지나가지 않은 줄(예: 오류 처리 분기)을 찾는 데 씁니다. pytest에서는 플러그인 **pytest-cov**를 많이 씁니다.

```powershell
python -m pip install pytest-cov
pytest --cov=. --cov-report=term-missing
```

`--cov=.`은 현재 폴더의 코드를 재고, `--cov-report=term-missing`은 파일별 퍼센트와 **실행되지 않은 줄 번호**를 터미널에 표로 보여 줍니다. `--cov-report=html`이면 `htmlcov/index.html`에 줄마다 색을 칠한 보고서를 만듭니다. (이 위키 환경에는 pytest-cov를 설치하지 않아 출력은 옮기지 않았습니다.)

커버리지 100%가 "버그 없음"을 뜻하지는 않습니다. 줄이 실행되었다는 것과 그 결과를 **제대로 검사했다는 것**은 다릅니다. 숫자 자체보다 "중요한 분기가 빠지지 않았는지" 확인하는 용도로 씁니다.

## 자주 하는 실수

### 실수 1: fixture 이름 오타

```python
# tests/test_typo.py
def test_total(cartt):
    assert cartt.total() == 0
```

```text
=================================== ERRORS ====================================
________________________ ERROR at setup of test_total _________________________
file C:\py-practice\cafe-test2\tests\test_typo.py, line 2
  def test_total(cartt):
E       fixture 'cartt' not found
>       available fixtures: cache, capfd, capfdbinary, caplog, capsys, capsysbinary, capteesys, cart, doctest_namespace, monkeypatch, prices, pytestconfig, record_property, record_testsuite_property, record_xml_attribute, recwarn, subtests, tmp_path, tmp_path_factory, tmpdir, tmpdir_factory
>       use 'pytest --fixtures [testpath]' for help on them.

C:\py-practice\cafe-test2\tests\test_typo.py:2
=========================== short test summary info ===========================
ERROR tests/test_typo.py::test_total
============================== 1 error in 0.06s ===============================
```

- **원인**: 매개변수 `cartt`와 같은 이름의 fixture가 없습니다. 테스트 실행 전 준비 단계에서 실패했으므로 `FAILED`가 아니라 `ERROR at setup`입니다.
- **해결**: `available fixtures` 목록에서 올바른 이름(`cart`)을 찾아 고칩니다. conftest.py가 테스트 파일과 같은 폴더(또는 상위 폴더)에 있는지도 확인합니다. 목록의 fixture 종류는 pytest 버전에 따라 조금씩 다릅니다.

### 실수 2: fixture를 함수처럼 직접 부르기

```python
# tests/test_call_fixture.py
import pytest


@pytest.fixture
def prices_direct():
    return {"녹차": 4800}


def test_direct():
    p = prices_direct()
    assert p["녹차"] == 4800
```

```text
================================== FAILURES ===================================
_________________________________ test_direct _________________________________
Fixture "prices_direct" called directly. Fixtures are not meant to be called directly,
but are created automatically when test functions request them as parameters.
See https://docs.pytest.org/en/stable/explanation/fixtures.html for more information about fixtures, and
https://docs.pytest.org/en/stable/deprecations.html#calling-fixtures-directly
=========================== short test summary info ===========================
FAILED tests/test_call_fixture.py::test_direct - Failed: Fixture "prices_dire...
============================== 1 failed in 0.06s ==============================
```

- **원인**: fixture는 직접 부르는 함수가 아니라 pytest가 매개변수로 넣어 주는 것입니다.
- **해결**: `def test_direct(prices_direct):`처럼 매개변수로 요청합니다.

### 실수 3: patch를 정의된 곳에 걸기

```text
E           RuntimeError: CAFE_API_KEY 환경 변수가 없습니다
```

- **원인**: `from notify import send_sms`로 가져다 쓰는 `report` 모듈을 테스트하면서 `notify.send_sms`를 patch했습니다. `report`는 자기 이름 `report.send_sms`로 진짜 함수를 계속 부릅니다.
- **해결**: 쓰는 곳 기준으로 `patch("report.send_sms")`를 겁니다. 외부 서비스를 부르는 코드를 테스트할 때는 **진짜 호출이 일어나지 않았는지** 꼭 확인합니다. 테스트 환경에는 진짜 API 키를 두지 않는 것도 좋은 안전장치입니다.

### 실수 4: 넓은 scope fixture를 테스트가 고치기

```python
@pytest.fixture(scope="module")
def cart(prices):
    return Cart(prices)


def test_add(cart):
    cart.add("녹차")
    assert cart.total() == 4800


def test_empty(cart):
    assert cart.total() == 0     # test_add가 먼저 돌면 실패
```

- **원인**: 모듈 scope라 두 테스트가 **같은 장바구니**를 씁니다. 앞 테스트가 넣은 녹차가 남아 있어, 실행 순서에 따라 성공 · 실패가 바뀌는 불안정한 테스트가 됩니다.
- **해결**: 상태가 바뀌는 객체는 기본 scope(`function`)로 둡니다. 넓은 scope는 읽기 전용 자원에만 씁니다.

### 실수 5: mock을 너무 많이 쓰기

테스트 대상 함수가 부르는 함수를 모두 mock으로 바꾸면, 테스트는 통과하는데 실제로 합쳐서 돌리면 동작하지 않는 일이 생깁니다.

- **원인**: mock은 "이렇게 동작할 것"이라는 가정입니다. 진짜 함수가 바뀌어도 mock은 모릅니다.
- **해결**: 네트워크 · 결제 · 문자 발송 · 현재 시각처럼 **테스트에서 진짜로 부를 수 없거나 결과가 매번 달라지는 것**만 mock으로 바꾸고, 내 코드끼리는 진짜로 연결해 시험합니다.

## 직접 해 보기

### 문제 1 ⭐ 첫 fixture

`{"아메리카노": 4500, "카페라테": 5000}`을 돌려주는 fixture `menu_prices`를 만들고, ① 아메리카노가 들어 있는지 ② 카페라테가 아메리카노보다 비싼지 확인하는 테스트 두 개를 쓰세요.

::: details 정답 보기
```python
# tests/test_ex1.py
import pytest


@pytest.fixture
def menu_prices():
    return {"아메리카노": 4500, "카페라테": 5000}


def test_has_americano(menu_prices):
    assert "아메리카노" in menu_prices


def test_latte_is_more_expensive(menu_prices):
    assert menu_prices["카페라테"] > menu_prices["아메리카노"]
```

```text
tests/test_ex1.py::test_has_americano PASSED
tests/test_ex1.py::test_latte_is_more_expensive PASSED
```
:::

### 문제 2 ⭐⭐ 해피아워 경계값

`notify.is_happy_hour(now)`가 13시 30분은 `False`, 14시 30분은 `True`, 15시 30분은 `True`, 16시 30분은 `False`를 돌려주는지 `parametrize` 하나로 테스트하세요.

::: details 정답 보기
```python
# tests/test_ex2.py
from datetime import datetime

import pytest

from notify import is_happy_hour


@pytest.mark.parametrize(
    ("hour", "expected"),
    [(13, False), (14, True), (15, True), (16, False)],
)
def test_happy_hour(hour, expected):
    assert is_happy_hour(datetime(2026, 11, 30, hour, 30)) is expected
```

```text
tests/test_ex2.py::test_happy_hour[13-False] PASSED
tests/test_ex2.py::test_happy_hour[14-True] PASSED
tests/test_ex2.py::test_happy_hour[15-True] PASSED
tests/test_ex2.py::test_happy_hour[16-False] PASSED
```

범위가 바뀌는 지점(13 → 14, 15 → 16)의 양쪽을 시험하는 것을 **경계값 테스트**라고 합니다. `<`와 `<=`를 헷갈리는 버그는 대부분 경계에서 드러납니다.
:::

### 문제 3 ⭐⭐ CSV 저장을 tmp_path로

`sales_io.py`에 `save_sales_csv(path, rows)`를 만드세요. `rows`는 `(메뉴, 수량, 금액)` 튜플 리스트이고, 첫 줄에 `메뉴,수량,금액` 머리글을 씁니다. `tmp_path`를 써서 저장한 파일의 줄들이 기대한 대로인지 테스트하세요.

::: details 정답 보기
```python
# sales_io.py
import csv


def save_sales_csv(path, rows):
    """rows: [(메뉴, 수량, 금액), ...]를 머리글과 함께 CSV로 저장"""
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["메뉴", "수량", "금액"])
        writer.writerows(rows)
```

```python
# tests/test_ex3.py
from sales_io import save_sales_csv


def test_save_sales_csv(tmp_path):
    path = tmp_path / "sales.csv"
    save_sales_csv(path, [("아메리카노", 2, 9000), ("녹차", 1, 4800)])
    lines = path.read_text(encoding="utf-8").splitlines()
    assert lines == ["메뉴,수량,금액", "아메리카노,2,9000", "녹차,1,4800"]
```

```text
tests/test_ex3.py::test_save_sales_csv PASSED
```

`splitlines()`는 줄바꿈 문자(`\r\n`이든 `\n`이든)를 기준으로 나누므로 운영체제와 상관없이 같은 결과를 줍니다.
:::

### 문제 4 ⭐⭐ 환경 변수 테스트

`store.py`의 `get_store_name()`은 환경 변수 `CAFE_STORE`를 돌려주고, 없으면 `"본점"`을 돌려줍니다. 두 경우를 `monkeypatch`로 테스트하세요.

::: details 정답 보기
```python
# store.py
import os


def get_store_name():
    return os.environ.get("CAFE_STORE", "본점")
```

```python
# tests/test_ex4.py
from store import get_store_name


def test_store_from_env(monkeypatch):
    monkeypatch.setenv("CAFE_STORE", "판교점")
    assert get_store_name() == "판교점"


def test_store_default(monkeypatch):
    monkeypatch.delenv("CAFE_STORE", raising=False)
    assert get_store_name() == "본점"
```

```text
tests/test_ex4.py::test_store_from_env PASSED
tests/test_ex4.py::test_store_default PASSED
```

두 번째 테스트에서 `delenv`를 하지 않으면, 내 PC에 우연히 `CAFE_STORE`가 설정되어 있을 때만 실패하는 테스트가 됩니다. 환경에 따라 결과가 달라지지 않게 **기대하는 상태를 직접 만들어** 줍니다.
:::

### 문제 5 ⭐⭐⭐ 환율 API를 mock으로

`exchange.py`의 `price_in_usd(krw)`는 `fetch_usd_rate()`로 환율을 받아(내부에서 `httpx.get` 사용) 달러 가격을 소수 둘째 자리까지 돌려주고, `httpx.HTTPError`가 나면 기본 환율 1400을 씁니다. ① `httpx.get`을 patch해서 환율 1500일 때 4500원이 3.0달러인지 ② `fetch_usd_rate`가 `httpx.ConnectError`를 내면 4200원이 3.0달러(기본 환율)인지 테스트하세요.

::: details 정답 보기
```python
# exchange.py
import httpx

DEFAULT_RATE = 1400  # 환율 서버가 안 될 때 쓰는 기본값(원/달러)


def fetch_usd_rate():
    resp = httpx.get("https://rates.example.com/usd-krw", timeout=5)
    resp.raise_for_status()
    return resp.json()["rate"]


def price_in_usd(krw):
    try:
        rate = fetch_usd_rate()
    except httpx.HTTPError:
        rate = DEFAULT_RATE
    return round(krw / rate, 2)
```

```python
# tests/test_ex5.py
from unittest.mock import MagicMock, patch

import httpx

from exchange import price_in_usd


def test_price_in_usd():
    fake = MagicMock()
    fake.json.return_value = {"rate": 1500}
    with patch("exchange.httpx.get", return_value=fake) as mock_get:
        assert price_in_usd(4500) == 3.0
    mock_get.assert_called_once()


def test_price_in_usd_fallback():
    with patch("exchange.fetch_usd_rate", side_effect=httpx.ConnectError("down")):
        assert price_in_usd(4200) == 3.0
```

```text
tests/test_ex5.py::test_price_in_usd PASSED
tests/test_ex5.py::test_price_in_usd_fallback PASSED
```

- `httpx.ConnectError`는 `httpx.HTTPError`의 자식 클래스라서 `except httpx.HTTPError:`에 잡힙니다.
- `price_in_usd`와 `fetch_usd_rate`가 같은 모듈에 있고 `price_in_usd`는 모듈 전역 이름 `fetch_usd_rate`를 찾아 부르므로, `exchange.fetch_usd_rate`를 patch하면 됩니다. 쓰는 곳 = `exchange` 모듈입니다.
- 두 테스트 모두 실제 네트워크 요청을 보내지 않습니다(`rates.example.com`은 예시 주소입니다).
:::

## 확인 퀴즈

1. 기본 scope의 fixture는 언제 만들어지나요? 그것이 왜 좋은가요?
2. `yield` fixture에서 `yield` 앞과 뒤에는 각각 무엇을 쓰나요?
3. `conftest.py`의 fixture를 테스트 파일에서 쓰려면 import가 필요한가요?
4. `@pytest.mark.parametrize`로 입력 4개를 주면 테스트는 몇 개 실행되며, 그중 하나가 실패하면 나머지는 어떻게 되나요?
5. `report.py`가 `from notify import send_sms`로 가져다 쓸 때, 테스트에서 `patch`할 대상 문자열은 무엇인가요? 이유는요?

::: details 정답 보기
1. 테스트마다 새로 만들어집니다. 테스트끼리 상태를 공유하지 않아 실행 순서와 상관없이 같은 결과가 나오기 때문입니다.
2. 앞에는 준비(자원 만들기), 뒤에는 정리(닫기 · 지우기)를 씁니다. 테스트가 실패해도 정리 코드는 실행됩니다.
3. 필요 없습니다. pytest가 conftest.py를 자동으로 읽어, 같은 폴더와 하위 폴더의 테스트에서 매개변수 이름만으로 쓸 수 있습니다.
4. 4개가 독립된 테스트로 실행되고, 하나가 실패해도 나머지는 계속 실행됩니다.
5. `"report.send_sms"`입니다. `from ... import`는 `report` 모듈 안에 진짜 함수를 가리키는 이름을 따로 만들기 때문에, 그 이름을 쓰는 곳인 `report` 쪽을 바꿔야 합니다.
:::

## 정리

- fixture는 `@pytest.fixture` 함수이고, 테스트의 매개변수 이름으로 받아 씁니다. 기본적으로 테스트마다 새로 만들어집니다.
- `yield` fixture로 준비와 정리를 함께 쓰고, `scope`로 수명을 정합니다. 상태가 바뀌는 객체는 `function` scope로 둡니다.
- 파일 테스트는 `tmp_path`에서, 공용 fixture는 `tests/conftest.py`에 둡니다.
- `@pytest.mark.parametrize`로 입력과 기대 값을 표처럼 나열하고, 한글 ID가 불편하면 `pytest.param(..., id=...)`을 씁니다.
- `monkeypatch`는 환경 변수 · 속성을 테스트 동안만 바꾸고, `unittest.mock.patch` · `MagicMock`은 외부 호출을 가짜로 바꾸고 호출 기록을 검사합니다. patch는 **쓰는 곳**에 겁니다.
- pytest-cov로 커버리지를 재되, 숫자보다 빠진 분기를 찾는 데 씁니다.

## 다음 단계

[코드 스타일: PEP 8과 ruff](./03-ruff)에서 파이썬 스타일 규칙을 배우고, ruff로 코드를 검사하고 자동으로 정리하는 법을 익힙니다.
