---
title: pytest로 테스트 쓰기
---

# pytest로 테스트 쓰기

<LessonMeta level="중급" :minutes="55" prev="Part 8에서 동시성(스레드 · 프로세스 · asyncio)과 정규식 심화를 배웠습니다." />

## 이번에 배울 것

- **테스트**(test)가 무엇이고 왜 코드로 쓰는지
- 가상 환경에 **pytest** 설치하기
- pytest가 테스트를 찾는 규칙: `test_*.py` 파일, `test_` 함수
- `assert` 한 줄로 검사하기
- 실행 결과 읽기: `.`과 `F`, **실패 출력**의 `>` · `E` 줄, 차이 표시
- `pytest.raises`로 "예외가 나야 맞는" 경우 검사하기
- `pytest.approx`로 실수 계산 비교하기
- 자주 쓰는 옵션 `-v` · `-q` · `-k` · `-x`, 종료 코드
- `tests/` 폴더에 테스트를 둘 때의 `ModuleNotFoundError`와 해결법

## 먼저 알아 둘 것

- 함수와 `return`([함수 만들기](../part2-flow/05-functions))
- 예외와 `raise`([raise와 사용자 정의 예외](../part4-files-errors/02-raise-custom))
- 모듈 import([import와 모듈 만들기](../part5-modules/01-import))
- 가상 환경 만들고 켜기([pip와 가상 환경](../part5-modules/06-pip-venv))

## 비유로 이해하기

한빛 카페에서 새 바리스타가 들어왔습니다. 점장은 매일 아침 **점검표**를 들고 확인합니다.

- "아메리카노를 주문하면 4500원이 찍히는가?"
- "아메리카노 2잔 + 라테 1잔이면 14000원인가?"
- "없는 메뉴를 누르면 오류 안내가 나오는가?"

점검표의 한 줄 한 줄이 **테스트**입니다. 점검표가 있으면 포스기 프로그램을 고친 날에도 점검표를 한 번 훑기만 하면 "예전 기능이 그대로 되는지" 알 수 있습니다. 점검표가 없으면 기억에 의존해야 하고, 빠뜨린 항목은 손님이 발견합니다.

**pytest**는 이 점검표를 **자동으로 읽고 실행해 주는 직원**입니다. `test_`로 시작하는 항목을 모두 찾아 하나씩 실행하고, 통과는 `.`, 실패는 `F`로 표시한 뒤, 실패한 항목은 "기대한 값과 실제 값이 어떻게 달랐는지" 자세히 보고합니다.

## 개념 설명

### 테스트란 무엇인가요?

**테스트 코드**는 "이 함수에 이 값을 넣으면 이 결과가 나와야 한다"를 코드로 적은 것입니다. 사람이 직접 실행해 보고 눈으로 확인하는 일을 프로그램이 대신합니다.

| 손으로 확인 | 테스트 코드 |
|---|---|
| 고칠 때마다 REPL에서 다시 쳐 봄 | `pytest` 한 번이면 전부 다시 확인 |
| 무엇을 확인했는지 기억에 의존 | 확인할 항목이 파일로 남음 |
| 경우가 많아지면 빠뜨림 | 수백 개도 몇 초 |
| 다른 사람은 무엇을 확인했는지 모름 | 테스트가 곧 "이 함수가 어떻게 동작해야 하는지"의 설명서 |

함수 하나를 따로 떼어 확인하는 테스트를 **단위 테스트**(unit test)라고 부릅니다. 이 레슨과 다음 레슨은 단위 테스트를 다룹니다.

파이썬에는 표준 라이브러리 `unittest`도 있지만, 실무에서는 **pytest**를 훨씬 많이 씁니다. 그냥 함수와 `assert`만으로 테스트를 쓸 수 있고, 실패했을 때 보여 주는 정보가 풍부하기 때문입니다. pytest는 `unittest`로 쓴 테스트도 실행할 수 있습니다.

### 설치: 가상 환경에

pytest는 외부 패키지이므로 **프로젝트의 가상 환경에** 설치합니다. 테스트 도구는 프로젝트마다 버전이 다를 수 있으니 전역 설치는 하지 않습니다.

::: code-group

```powershell [Windows]
mkdir C:\py-practice\cafe-test
cd C:\py-practice\cafe-test
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install pytest
pytest --version
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/cafe-test
cd ~/py-practice/cafe-test
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest
pytest --version
```

:::

```text
pytest 9.2.0
```

버전 번호는 설치한 시점에 따라 다릅니다. 이 레슨의 예제는 pytest 9.2.0에서 실행했습니다.

pytest처럼 **개발할 때만** 쓰는 도구는 앱 실행에 필요한 패키지와 구분해 둡니다. `requirements-dev.txt`에 따로 적거나, 05 레슨에서 배울 `pyproject.toml`의 선택 의존성(`[project.optional-dependencies]`)에 넣습니다.

### 테스트할 코드 준비

한빛 카페 주문 계산 모듈입니다. `C:\py-practice\cafe-test\cafe.py`로 저장합니다.

```python
# cafe.py
PRICES = {"아메리카노": 4500, "카페라테": 5000, "녹차": 4800}


def get_price(menu):
    """메뉴 가격을 돌려준다. 없는 메뉴면 KeyError."""
    return PRICES[menu]


def calc_total(order):
    """order: {메뉴: 수량} 딕셔너리. 총액을 돌려준다."""
    return sum(get_price(menu) * qty for menu, qty in order.items())


def apply_discount(total, rate):
    """할인율(0~1)을 적용한 금액. 원 단위 미만은 버린다."""
    if not 0 <= rate <= 1:
        raise ValueError(f"할인율은 0~1 사이여야 합니다: {rate}")
    return int(total * (1 - rate))
```

### 첫 테스트 파일

같은 폴더에 `test_cafe.py`를 만듭니다.

```python
# test_cafe.py
import pytest

from cafe import apply_discount, calc_total, get_price


def test_get_price():
    assert get_price("아메리카노") == 4500


def test_calc_total():
    assert calc_total({"아메리카노": 2, "카페라테": 1}) == 14000


def test_calc_total_empty():
    assert calc_total({}) == 0


def test_apply_discount():
    assert apply_discount(10000, 0.1) == 9000


def test_unknown_menu():
    with pytest.raises(KeyError):
        get_price("민트초코")


def test_invalid_rate():
    with pytest.raises(ValueError, match="0~1 사이"):
        apply_discount(10000, 1.5)
```

폴더 모양은 이렇습니다.

```text
cafe-test/
├── .venv/
├── cafe.py
└── test_cafe.py
```

터미널에서 `cafe-test` 폴더에 있는 채로 `pytest`를 실행합니다.

```powershell
pytest
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\py-practice\cafe-test
collected 6 items

test_cafe.py ......                                                      [100%]

============================== 6 passed in 0.04s ==============================
```

(실행 시간은 매번 다릅니다. macOS/Linux에서는 `platform` 줄이 `darwin`이나 `linux`로 나옵니다. 플러그인을 설치했다면 `plugins:` 줄이 더 보일 수 있습니다.)

| 줄 | 뜻 |
|---|---|
| `platform win32 -- Python 3.13.3, pytest-9.2.0, ...` | 실행 환경 |
| `rootdir: C:\py-practice\cafe-test` | pytest가 기준으로 삼은 프로젝트 폴더 |
| `collected 6 items` | 테스트 6개를 찾았음 |
| `test_cafe.py ......` | 파일별 결과. 점 하나가 통과한 테스트 하나 |
| `6 passed in 0.04s` | 요약 |

### pytest가 테스트를 찾는 규칙

`pytest`를 인수 없이 실행하면 현재 폴더(정확히는 rootdir 아래)를 뒤져 다음 규칙에 맞는 것을 모읍니다. 이것을 **테스트 수집**(collection)이라고 합니다.

| 대상 | 규칙 |
|---|---|
| 파일 | `test_*.py` 또는 `*_test.py` |
| 함수 | 이름이 `test`로 시작(관례상 `test_`) |
| 클래스 | 이름이 `Test`로 시작하고 `__init__`이 없는 클래스, 그 안의 `test` 메서드 |

규칙에 맞지 않으면 **조용히 건너뜁니다**. 오류도 나지 않아서 "테스트가 통과한 줄 알았는데 사실 실행조차 안 된" 일이 생깁니다(자주 하는 실수 1).

테스트 함수 이름은 무엇을 확인하는지 드러나게 짓습니다. `test_1`보다 `test_calc_total_empty`가 실패했을 때 훨씬 빨리 알아볼 수 있습니다.

### assert: 맞는지 확인하는 한 줄

`assert 조건`은 조건이 참이면 아무 일도 하지 않고, 거짓이면 `AssertionError`를 일으킵니다. pytest는 이 오류를 "테스트 실패"로 기록합니다.

```python
assert get_price("아메리카노") == 4500       # 같은지
assert calc_total({}) == 0
assert "아메리카노" in PRICES                # 들어 있는지
assert get_price("녹차") > 4000              # 크기 비교
assert result is None                        # None인지
assert not errors                            # 비어 있는지
```

pytest는 `assert` 문을 실행 전에 살짝 고쳐 써서(assertion rewriting), 실패했을 때 **양쪽 값이 각각 무엇이었는지**를 보여 줍니다. 그래서 `assertEqual(a, b)` 같은 메서드를 외울 필요 없이 파이썬 비교식을 그대로 쓰면 됩니다.

테스트 하나는 보통 세 단계로 씁니다. 이것을 **준비-실행-검증**(Arrange-Act-Assert) 패턴이라고 부릅니다.

```python
def test_calc_total():
    order = {"아메리카노": 2, "카페라테": 1}   # 준비
    total = calc_total(order)                   # 실행
    assert total == 14000                       # 검증
```

### 실패 출력 읽기

일부러 틀린 테스트를 만들어 실패 출력을 읽어 봅니다.

```python
# test_fail.py
from cafe import apply_discount, calc_total


def test_calc_total_wrong():
    order = {"아메리카노": 2, "녹차": 1}
    assert calc_total(order) == 14000


def test_discount_rounding():
    assert apply_discount(4500, 0.15) == 3825


def test_list_compare():
    menus = ["아메리카노", "카페라테", "녹차"]
    assert sorted(menus) == ["녹차", "아메리카노", "카페라테", "모카"]


def test_dict_compare():
    assert {"아메리카노": 4500, "카페라테": 5000} == {"아메리카노": 4500, "카페라테": 5500}
```

파일 하나만 실행하려면 파일 이름을 인수로 줍니다.

```powershell
pytest test_fail.py
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\py-practice\cafe-test
collected 4 items

test_fail.py F.FF                                                        [100%]

================================== FAILURES ===================================
____________________________ test_calc_total_wrong ____________________________

    def test_calc_total_wrong():
        order = {"아메리카노": 2, "녹차": 1}
>       assert calc_total(order) == 14000
E       AssertionError: assert 13800 == 14000
E        +  where 13800 = calc_total({'아메리카노': 2, '녹차': 1})

test_fail.py:7: AssertionError
______________________________ test_list_compare ______________________________

    def test_list_compare():
        menus = ["아메리카노", "카페라테", "녹차"]
>       assert sorted(menus) == ["녹차", "아메리카노", "카페라테", "모카"]
E       AssertionError: assert ['녹차', '아메리카노', '카페라테'] == ['녹차', '아메리카노', '카페라테', '모카']
E         
E         Right contains one more item: '모카'
E         Use -v to get more diff

test_fail.py:16: AssertionError
______________________________ test_dict_compare ______________________________

    def test_dict_compare():
>       assert {"아메리카노": 4500, "카페라테": 5000} == {"아메리카노": 4500, "카페라테": 5500}
E       AssertionError: assert {'아메리카노': 4500, '카페라테': 5000} == {'아메리카노': 4500, '카페라테': 5500}
E         
E         Omitting 1 identical items, use -vv to show
E         Differing items:
E         {'카페라테': 5000} != {'카페라테': 5500}
E         Use -v to get more diff

test_fail.py:20: AssertionError
=========================== short test summary info ===========================
FAILED test_fail.py::test_calc_total_wrong - AssertionError: assert 13800 == ...
FAILED test_fail.py::test_list_compare - AssertionError: assert ['녹차', '아...
FAILED test_fail.py::test_dict_compare - AssertionError: assert {'아메리카노'...
========================= 3 failed, 1 passed in 0.18s =========================
```

출력을 위에서부터 읽는 법입니다.

```mermaid
flowchart TD
  a["진행 표시 F.FF<br/>어느 테스트가 실패했나"] --> b["FAILURES 구역<br/>실패한 테스트마다 한 칸"]
  b --> c["#gt; 표시 줄<br/>실패한 코드 줄"]
  c --> d["E 줄<br/>실제 값 vs 기대 값"]
  d --> e["파일:줄 번호<br/>test_fail.py:7"]
  e --> f["short test summary<br/>실패 목록 한눈에"]
```

1. **진행 표시 `F.FF`**: 4개 중 1 · 3 · 4번째가 실패(`F`), 2번째는 통과(`.`)했습니다.
2. **`FAILURES` 구역**: 실패한 테스트마다 `____ 테스트이름 ____` 제목 아래 내용이 나옵니다.
3. **`>` 줄**: 실패한 코드 줄입니다.
4. **`E` 줄**(Error): 가장 중요합니다. `assert 13800 == 14000`은 "왼쪽 실제 값이 13800, 오른쪽 기대 값이 14000"이라는 뜻이고, `+ where 13800 = calc_total({...})`은 "13800은 이 함수 호출의 결과"라고 풀어 줍니다. 녹차는 4800원이므로 4500×2 + 4800 = 13800이 맞습니다. 이 경우는 **테스트가 틀린 것**입니다. 실패했다고 항상 코드가 틀린 것은 아니니, 기대 값이 맞는지도 확인합니다.
5. **리스트 · 딕셔너리 비교**는 차이를 요약해 줍니다. `Right contains one more item: '모카'`(오른쪽에 '모카'가 하나 더 있음), `Differing items: {'카페라테': 5000} != {'카페라테': 5500}`(카페라테 값이 다름). 더 자세한 차이는 `-v`, 같은 항목까지 다 보려면 `-vv`를 붙입니다.
6. **`test_fail.py:7: AssertionError`**: 파일과 줄 번호입니다. VS Code 터미널에서는 `Ctrl` + 클릭으로 그 줄로 바로 갑니다.
7. **`short test summary info`**: 실패 목록을 한 줄씩 모아 줍니다. `test_fail.py::test_calc_total_wrong`처럼 `파일::함수` 형식을 **노드 ID**(node ID)라고 부르며, 이것을 그대로 복사해 `pytest test_fail.py::test_calc_total_wrong`으로 그 테스트만 다시 실행할 수 있습니다.

`test_discount_rounding`은 통과했습니다. `4500 * (1 - 0.15)`는 `3825.0`이고 `int()`로 3825가 되기 때문입니다.

### assert에 설명 붙이기

`assert 조건, "메시지"`로 실패할 때 보일 설명을 붙일 수 있습니다.

```python
# test_msg.py
from cafe import calc_total


def test_with_message():
    order = {"녹차": 3}
    assert calc_total(order) == 15000, f"녹차 3잔 총액이 이상합니다: {order}"
```

```text
================================== FAILURES ===================================
______________________________ test_with_message ______________________________

    def test_with_message():
        order = {"녹차": 3}
>       assert calc_total(order) == 15000, f"녹차 3잔 총액이 이상합니다: {order}"
E       AssertionError: 녹차 3잔 총액이 이상합니다: {'녹차': 3}
E       assert 14400 == 15000
E        +  where 14400 = calc_total({'녹차': 3})

test_msg.py:7: AssertionError
=========================== short test summary info ===========================
FAILED test_msg.py::test_with_message - AssertionError: 녹차 3잔 총액이 이상...
============================== 1 failed in 0.15s ==============================
```

(위아래 머리말은 줄였습니다.) 메시지와 함께 값 비교도 그대로 나옵니다. pytest는 값을 자동으로 보여 주므로 메시지는 "왜 이 값이어야 하는지" 같은 맥락이 필요할 때만 붙입니다.

### pytest.raises: 예외가 나야 맞는 경우

"없는 메뉴를 주문하면 `KeyError`가 나야 한다"처럼 **예외가 나는 것이 올바른 동작**인 경우가 있습니다. `with pytest.raises(예외클래스):` 블록 안에서 그 예외가 나면 통과, 안 나면 실패입니다.

```python
def test_unknown_menu():
    with pytest.raises(KeyError):
        get_price("민트초코")


def test_invalid_rate():
    with pytest.raises(ValueError, match="0~1 사이"):
        apply_discount(10000, 1.5)
```

- `match="..."`: 예외 메시지에 이 **정규식**이 들어 있는지도 확인합니다(`re.search` 방식). 정규식이므로 `.`, `(`, `?` 같은 글자를 그대로 찾으려면 `re.escape`로 감쌉니다([정규식 심화](../part8-advanced/06-regex-advanced)).
- 예외 객체를 직접 살펴보려면 `as`로 받습니다. 블록이 끝난 뒤 `exc_info.value`가 예외 객체입니다.

```python
with pytest.raises(RuntimeError, match="부족") as exc_info:
    use_beans(100, 10)
assert "필요 180g" in str(exc_info.value)
```

예외가 나지 않거나 메시지가 다르면 이렇게 실패합니다.

```python
# test_raises_fail.py
import pytest

from cafe import apply_discount


def test_no_raise():
    with pytest.raises(ValueError):
        apply_discount(10000, 0.5)      # 정상 할인율이라 예외가 안 남


def test_wrong_message():
    with pytest.raises(ValueError, match="음수"):
        apply_discount(10000, -0.1)
```

```text
================================== FAILURES ===================================
________________________________ test_no_raise ________________________________

    def test_no_raise():
>       with pytest.raises(ValueError):
             ^^^^^^^^^^^^^^^^^^^^^^^^^
E       Failed: DID NOT RAISE ValueError

test_raises_fail.py:8: Failed
_____________________________ test_wrong_message ______________________________

    def test_wrong_message():
>       with pytest.raises(ValueError, match="음수"):
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
E       AssertionError: Regex pattern did not match.
E         Expected regex: '음수'
E         Actual message: '할인율은 0~1 사이여야 합니다: -0.1'

test_raises_fail.py:13: AssertionError
=========================== short test summary info ===========================
FAILED test_raises_fail.py::test_no_raise - Failed: DID NOT RAISE ValueError
FAILED test_raises_fail.py::test_wrong_message - AssertionError: Regex patter...
============================== 2 failed in 0.19s ==============================
```

- `DID NOT RAISE ValueError`: "ValueError가 날 줄 알았는데 안 났다".
- `Regex pattern did not match`: 예외는 났지만 메시지가 기대한 정규식(`'음수'`)과 맞지 않았고, 실제 메시지를 보여 줍니다.

`with pytest.raises(...)` 블록에는 **예외가 날 한 줄만** 넣습니다. 여러 줄을 넣으면 엉뚱한 줄에서 같은 종류의 예외가 나도 통과해 버립니다.

### pytest.approx: 실수 비교

실수(float)는 컴퓨터 안에서 2진수로 근사해 저장하므로 계산 결과에 아주 작은 오차가 생깁니다.

```python
# test_float.py
import pytest


def average(prices):
    return sum(prices) / len(prices)


def test_float_equal():
    assert 0.1 + 0.2 == 0.3


def test_float_approx():
    assert 0.1 + 0.2 == pytest.approx(0.3)


def test_average():
    assert average([4500, 5000, 4800]) == pytest.approx(4766.67, abs=0.01)
```

```text
================================== FAILURES ===================================
______________________________ test_float_equal _______________________________

    def test_float_equal():
>       assert 0.1 + 0.2 == 0.3
E       assert (0.1 + 0.2) == 0.3

test_float.py:10: AssertionError
=========================== short test summary info ===========================
FAILED test_float.py::test_float_equal - assert (0.1 + 0.2) == 0.3
========================= 1 failed, 2 passed in 0.17s =========================
```

- `0.1 + 0.2 == 0.3`은 거짓입니다(`0.1 + 0.2`는 `0.30000000000000004`).
- `pytest.approx(0.3)`은 "기본적으로 상대 오차 100만 분의 1 이내면 같다"고 봅니다.
- `abs=0.01`은 "차이가 0.01 이하면 같다"(절대 오차), `rel=1e-4`는 "1만 분의 1 이내"(상대 오차)입니다.

돈 계산은 처음부터 `int`(원 단위)나 `decimal.Decimal`로 하는 것이 좋습니다. `approx`는 평균 · 비율 같은 실수 계산을 테스트할 때 씁니다.

### 자주 쓰는 실행 옵션

| 명령 | 뜻 |
|---|---|
| `pytest` | 현재 폴더 아래의 모든 테스트 |
| `pytest test_cafe.py` | 파일 하나 |
| `pytest test_cafe.py::test_calc_total` | 테스트 하나(노드 ID) |
| `pytest tests/` | 폴더 하나 |
| `pytest -v` | 테스트마다 한 줄씩 이름과 결과(verbose) |
| `pytest -q` | 짧게(quiet) |
| `pytest -k discount` | 이름에 `discount`가 들어간 테스트만 |
| `pytest -k "total and not empty"` | 이름 조건 조합 |
| `pytest -x` | 처음 실패하면 바로 멈춤 |
| `pytest --lf` | 지난번에 실패한 테스트만 다시(last failed) |

`-v`로 실행하면 테스트마다 결과가 한 줄씩 나옵니다.

```powershell
pytest -v test_cafe.py
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\cafe-test\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice\cafe-test
collecting ... collected 6 items

test_cafe.py::test_get_price PASSED                                      [ 16%]
test_cafe.py::test_calc_total PASSED                                     [ 33%]
test_cafe.py::test_calc_total_empty PASSED                               [ 50%]
test_cafe.py::test_apply_discount PASSED                                 [ 66%]
test_cafe.py::test_unknown_menu PASSED                                   [ 83%]
test_cafe.py::test_invalid_rate PASSED                                   [100%]

============================== 6 passed in 0.02s ==============================
```

`-k`로 골라 실행합니다. 지금 폴더에는 `test_cafe.py`와 `test_fail.py`가 있습니다.

```powershell
pytest -k discount -v
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\cafe-test\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice\cafe-test
collecting ... collected 10 items / 8 deselected / 2 selected

test_cafe.py::test_apply_discount PASSED                                 [ 50%]
test_fail.py::test_discount_rounding PASSED                              [100%]

======================= 2 passed, 8 deselected in 0.07s =======================
```

10개 중 이름에 `discount`가 들어간 2개만 실행하고 8개는 제외(deselected)했습니다.

`-x`는 첫 실패에서 멈춥니다. 실패가 수십 개 쏟아질 때 하나씩 고치기 좋습니다.

```powershell
pytest -x -q test_fail.py
```

```text
...
test_fail.py:7: AssertionError
=========================== short test summary info ===========================
FAILED test_fail.py::test_calc_total_wrong - AssertionError: assert 13800 == ...
!!!!!!!!!!!!!!!!!!!!!!!!!! stopping after 1 failures !!!!!!!!!!!!!!!!!!!!!!!!!!
1 failed in 0.11s
```

(앞부분의 실패 상세는 `...`로 줄였습니다.)

실행하면 폴더에 `.pytest_cache`(지난 실행 기록, `--lf`가 씀)와 `__pycache__` 폴더가 생깁니다. 둘 다 저장소에 올리지 않도록 `.gitignore`에 넣습니다.

**종료 코드**도 알아 둡니다. CI(코드를 올릴 때마다 자동으로 테스트하는 서버)가 이 값으로 성공 · 실패를 판단합니다.

| 종료 코드 | 뜻 |
|---|---|
| 0 | 모두 통과 |
| 1 | 실패한 테스트가 있음 |
| 2 | 사용자가 중단(`Ctrl+C`) 또는 수집 중 오류 |
| 5 | 테스트를 하나도 찾지 못함 |

### tests 폴더에 테스트 모으기

프로젝트가 커지면 테스트를 `tests/` 폴더에 모읍니다.

```text
cafe-test/
├── cafe.py
└── tests/
    └── test_cafe.py
```

이 상태에서 `pytest`를 실행하면 이런 오류가 납니다.

```text
=================================== ERRORS ====================================
_____________________ ERROR collecting tests/test_cafe.py _____________________
ImportError while importing test module 'C:\py-practice\cafe-test\tests\test_cafe.py'.
Hint: make sure your test modules/packages have valid Python names.
Traceback:
C:\Python313\Lib\importlib\__init__.py:88: in import_module
    return _bootstrap._gcd_import(name[level:], package, level)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
tests\test_cafe.py:4: in <module>
    from cafe import apply_discount, calc_total, get_price
E   ModuleNotFoundError: No module named 'cafe'
=========================== short test summary info ===========================
ERROR tests/test_cafe.py
!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.32s
```

(`importlib` 경로는 파이썬 설치 위치에 따라 다르게 찍힙니다.)

- **원인**: pytest는 기본 설정에서 테스트 파일이 있는 폴더(`tests/`)를 import 경로에 넣습니다. 그런데 `cafe.py`는 한 단계 위에 있어서 찾지 못합니다. `FAILED`가 아니라 **`ERROR`**인 것은 테스트를 실행하기도 전에 **수집 단계**에서 실패했다는 뜻입니다.
- **해결 1**: `python -m pytest`로 실행합니다. `python -m`은 현재 폴더를 import 경로에 넣어 주므로 `cafe`를 찾습니다.

```powershell
python -m pytest -q
```

```text
......                                                                   [100%]
6 passed in 0.01s
```

- **해결 2(권장)**: 프로젝트 폴더에 `pyproject.toml`을 만들고 pytest 설정을 적습니다. 그러면 `pytest`만 쳐도 됩니다.

```toml
[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
```

```text
......                                                                   [100%]
6 passed in 0.01s
```

`pythonpath = ["."]`은 "프로젝트 폴더를 import 경로에 넣어라", `testpaths = ["tests"]`는 "인수 없이 실행하면 `tests` 폴더에서 찾아라"입니다. 05 레슨에서 배울 src 레이아웃 + `pip install -e .`을 쓰면 이 설정 없이도 깔끔하게 해결됩니다.

## 자주 하는 실수

### 실수 1: 파일 · 함수 이름 규칙을 지키지 않기

테스트 파일을 `cafetest.py`(밑줄 없음)라고 짓고 `pytest`를 실행했습니다.

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\py-practice\cafe-test
collected 0 items

============================ no tests ran in 0.05s ============================
```

- **원인**: 파일 이름이 `test_*.py`나 `*_test.py`가 아니라서 수집되지 않았습니다(종료 코드 5). 함수 이름이 `check_price`처럼 `test`로 시작하지 않아도 마찬가지로 조용히 건너뜁니다.
- **해결**: 파일은 `test_cafe.py`, 함수는 `test_...`로 짓습니다. `collected N items`의 N이 예상과 같은지 늘 확인하는 습관을 들입니다. (참고로 `pytest cafetest.py`처럼 파일을 직접 지정하면 이름 규칙과 상관없이 실행되므로, 인수 없이 실행했을 때만 문제가 드러납니다.)

### 실수 2: 실수를 `==`로 비교하기

```text
E       assert (0.1 + 0.2) == 0.3
```

- **원인**: 부동소수점 오차 때문에 `0.1 + 0.2`는 정확히 `0.3`이 아닙니다.
- **해결**: `pytest.approx(0.3)`으로 비교합니다. 돈은 `int`나 `Decimal`로 계산합니다.

### 실수 3: `pytest.raises` 블록에 너무 많은 코드 넣기

```python
def test_invalid_rate():
    with pytest.raises(ValueError):
        total = calc_total({"아메리카노": "두 잔"})   # 여기서 이미 다른 오류가 날 수도
        apply_discount(total, 1.5)
```

- **원인**: 블록 안의 **어느 줄이든** `ValueError`를 내면 통과합니다. 의도한 줄이 아닌 곳에서 예외가 나도 알아채지 못합니다. (이 예에서 `calc_total`은 문자열 곱셈 때문에 `TypeError`를 내므로 테스트가 엉뚱한 이유로 실패합니다.)
- **해결**: 준비 코드는 블록 밖에 두고, 블록 안에는 예외가 날 한 줄만 넣습니다. 가능하면 `match=`로 메시지까지 확인합니다.

### 실수 4: tests 폴더에서 `ModuleNotFoundError`

```text
E   ModuleNotFoundError: No module named 'cafe'
```

- **원인**: 테스트 파일 폴더만 import 경로에 들어가서 프로젝트 폴더의 모듈을 찾지 못했습니다.
- **해결**: `python -m pytest`로 실행하거나, `pyproject.toml`에 `[tool.pytest.ini_options]` `pythonpath = ["."]`을 넣습니다. 패키지라면 05 레슨의 `pip install -e .`를 씁니다.

### 실수 5: 테스트 기대 값을 코드 결과에서 베껴 오기

코드를 실행해 나온 값을 그대로 `assert` 오른쪽에 붙여 넣으면, 코드가 틀렸어도 테스트는 통과합니다.

- **원인**: 테스트가 "코드가 지금 하는 일"을 확인할 뿐, "코드가 해야 하는 일"을 확인하지 않습니다.
- **해결**: 기대 값은 **손으로 계산한 값**이나 요구사항에서 가져옵니다. 위 실패 예처럼 테스트가 실패하면 코드와 테스트 중 어느 쪽이 맞는지 따져 봅니다.

## 직접 해 보기

### 문제 1 ⭐ 첫 테스트 세 개

`cafe.py`에 대해 ① 카페라테 가격이 5000원 ② 녹차 3잔이 14400원 ③ 세 메뉴 한 잔씩이 14300원인지 확인하는 테스트를 `test_ex1.py`에 쓰고 `-v`로 실행하세요.

::: details 정답 보기
```python
# test_ex1.py
from cafe import calc_total, get_price


def test_latte_price():
    assert get_price("카페라테") == 5000


def test_total_one_menu():
    assert calc_total({"녹차": 3}) == 14400


def test_total_three_menus():
    assert calc_total({"아메리카노": 1, "카페라테": 1, "녹차": 1}) == 14300
```

```powershell
pytest -v test_ex1.py
```

```text
test_ex1.py::test_latte_price PASSED
test_ex1.py::test_total_one_menu PASSED
test_ex1.py::test_total_three_menus PASSED
```

(머리말과 요약, 오른쪽 진행률은 줄였습니다.) 기대 값 14400(4800×3)과 14300(4500+5000+4800)은 손으로 계산했습니다.
:::

### 문제 2 ⭐⭐ 원두 재고 함수와 예외 테스트

`stock.py`에 `use_beans(stock_g, cups, grams_per_cup=18)`을 만드세요. 잔 수가 음수면 `ValueError`, 필요한 원두가 재고보다 많으면 `RuntimeError("원두가 부족합니다: 필요 180g, 재고 100g")` 같은 메시지를 내고, 아니면 남은 양을 돌려줍니다. 정상 경우와 두 예외 경우를 테스트하세요. `RuntimeError`는 메시지에 "필요 180g"이 들어 있는지도 확인합니다.

::: details 정답 보기
```python
# stock.py
def use_beans(stock_g, cups, grams_per_cup=18):
    """원두 재고(g)에서 cups잔 분량을 쓰고 남은 양을 돌려준다."""
    if cups < 0:
        raise ValueError("잔 수는 0 이상이어야 합니다")
    need = cups * grams_per_cup
    if need > stock_g:
        raise RuntimeError(f"원두가 부족합니다: 필요 {need}g, 재고 {stock_g}g")
    return stock_g - need
```

```python
# test_stock.py
import pytest

from stock import use_beans


def test_use_beans():
    assert use_beans(1000, 10) == 820


def test_negative_cups():
    with pytest.raises(ValueError):
        use_beans(1000, -1)


def test_not_enough():
    with pytest.raises(RuntimeError, match="부족") as exc_info:
        use_beans(100, 10)
    assert "필요 180g" in str(exc_info.value)
```

```text
test_stock.py::test_use_beans PASSED
test_stock.py::test_negative_cups PASSED
test_stock.py::test_not_enough PASSED
```

`exc_info.value`의 검사는 `with` 블록 **밖**에서 합니다. 블록 안의 예외가 난 줄 다음 코드는 실행되지 않기 때문입니다.
:::

### 문제 3 ⭐⭐ 실수 계산 테스트

가격 리스트의 평균을 돌려주는 `average_price(prices)`를 만들고, `[4500, 5000, 4800]`의 평균이 약 4766.666인지 `pytest.approx`(상대 오차 1e-4)로 확인하세요. 4500원의 부가세 포함 가격 `4500 * 1.1`이 4950인지도 approx로 확인합니다.

::: details 정답 보기
```python
# test_avg.py
import pytest


def average_price(prices):
    return sum(prices) / len(prices)


def test_average_price():
    assert average_price([4500, 5000, 4800]) == pytest.approx(4766.666, rel=1e-4)


def test_vat():
    assert 4500 * 1.1 == pytest.approx(4950)
```

```text
test_avg.py::test_average_price PASSED
test_avg.py::test_vat PASSED
```

`4500 * 1.1`은 이 경우 마침 `4950.0`으로 정확히 나오지만, `1.1` 같은 실수가 들어간 계산은 값에 따라 오차가 생길 수 있으므로 습관적으로 approx를 씁니다.
:::

### 문제 4 ⭐⭐ 실패 출력 읽기

본문의 `test_fail.py`를 `pytest -v test_fail.py`로 다시 실행하고, `test_list_compare`의 실패 내용이 `-v` 없이 실행했을 때와 어떻게 다른지 비교해 보세요. 그리고 세 실패 중 **테스트 쪽이 틀린** 것과 **의도적으로 다르게 만든** 것을 구분해 보세요.

::: details 정답 보기
`-v`를 붙이면 "Use -v to get more diff" 대신 전체 차이(Full diff)가 줄 단위로 표시됩니다.

```text
E       AssertionError: assert ['녹차', '아메리카노', '카페라테'] == ['녹차', '아메리카노', '카페라테', '모카']
E         
E         Right contains one more item: '모카'
E         
E         Full diff: (-: missing in left side, +: extra in left side)
E           [
E               '녹차',
E               '아메리카노',...
E         
E         ...Full output truncated, use '-vv' to show
```

`-` 표시는 "왼쪽(실제 값)에 없는 것", `+` 표시는 "왼쪽에만 더 있는 것"입니다. 이 예는 출력이 길어 중간에 잘렸고, `-vv`를 붙이면 끝까지 보여 줍니다. 표시 모양은 pytest 버전에 따라 조금씩 다릅니다.

- `test_calc_total_wrong`: 테스트가 틀렸습니다. 아메리카노 2잔 + 녹차 1잔은 13800원이 맞으므로 기대 값을 13800으로 고칩니다.
- `test_list_compare`, `test_dict_compare`: 실패 출력을 보여 주려고 일부러 다른 값을 넣은 것입니다.

실제 업무에서도 테스트가 실패하면 먼저 **요구사항상 무엇이 맞는지** 확인하고, 그다음 코드와 테스트 중 틀린 쪽을 고칩니다.
:::

### 문제 5 ⭐⭐⭐ 테스트 먼저 쓰기

`"아메리카노 2, 녹차 1"` 같은 주문 문자열을 `{"아메리카노": 2, "녹차": 1}`로 바꾸는 `parse_order(text)`를 만듭니다. **테스트를 먼저** 쓰세요. 조건: 메뉴 이름에 공백이 있을 수 있음("바닐라 라테 3"), 같은 메뉴는 합침, 빈 문자열은 빈 딕셔너리, 수량이 0 이하이거나 숫자가 아니면 메시지에 "수량"이 들어간 `ValueError`. 먼저 `raise NotImplementedError`만 있는 함수로 테스트가 모두 실패하는 것을 확인한 뒤 구현하세요.

::: details 정답 보기
테스트를 먼저 씁니다.

```python
# test_order.py
import pytest

from order import parse_order


def test_basic():
    assert parse_order("아메리카노 2, 녹차 1") == {"아메리카노": 2, "녹차": 1}


def test_menu_with_space():
    assert parse_order("바닐라 라테 3") == {"바닐라 라테": 3}


def test_same_menu_added():
    assert parse_order("녹차 1, 녹차 2") == {"녹차": 3}


def test_empty():
    assert parse_order("") == {}


def test_zero_qty():
    with pytest.raises(ValueError, match="수량"):
        parse_order("녹차 0")
```

구현 전(`raise NotImplementedError`만 있는 `order.py`)에 실행하면 모두 실패합니다.

```text
order.py:4: NotImplementedError
=========================== short test summary info ===========================
FAILED test_order.py::test_basic - NotImplementedError
FAILED test_order.py::test_menu_with_space - NotImplementedError
FAILED test_order.py::test_same_menu_added - NotImplementedError
FAILED test_order.py::test_empty - NotImplementedError
FAILED test_order.py::test_zero_qty - NotImplementedError
5 failed in 0.11s
```

이제 구현합니다.

```python
# order.py
def parse_order(text):
    """'아메리카노 2, 녹차 1' → {'아메리카노': 2, '녹차': 1}"""
    order = {}
    for part in text.split(","):
        part = part.strip()
        if not part:
            continue
        menu, qty = part.rsplit(" ", 1)
        if not qty.isdigit() or int(qty) <= 0:
            raise ValueError(f"수량이 올바르지 않습니다: {part}")
        order[menu] = order.get(menu, 0) + int(qty)
    return order
```

```text
test_order.py::test_basic PASSED
test_order.py::test_menu_with_space PASSED
test_order.py::test_same_menu_added PASSED
test_order.py::test_empty PASSED
test_order.py::test_zero_qty PASSED
```

`rsplit(" ", 1)`은 **오른쪽에서** 공백 하나로만 나누므로 "바닐라 라테 3"이 `["바닐라 라테", "3"]`이 됩니다. 이렇게 테스트를 먼저 쓰고(실패 확인) → 통과할 만큼 구현하고 → 정리하는 방식을 **TDD**(Test-Driven Development, 테스트 주도 개발)라고 부릅니다. "녹차"처럼 수량이 아예 없는 입력은 아직 처리하지 않았습니다(`rsplit` 결과가 하나라 `ValueError: not enough values to unpack`). 테스트를 하나 더 추가해 이 경우도 다뤄 보세요.
:::

## 확인 퀴즈

1. `pytest`를 인수 없이 실행했을 때 테스트로 수집되는 파일과 함수의 이름 규칙은 무엇인가요?
2. 실패 출력에서 `>` 줄과 `E` 줄은 각각 무엇을 보여 주나요?
3. `pytest.raises(ValueError, match="음수")`는 어떤 경우에 실패하나요? 두 가지를 말해 보세요.
4. `pytest -k discount -x`는 무엇을 하나요?
5. `tests/` 폴더의 테스트가 `ModuleNotFoundError`로 수집에 실패할 때 해결 방법 두 가지는 무엇인가요?

::: details 정답 보기
1. 파일은 `test_*.py` 또는 `*_test.py`, 함수는 이름이 `test`로 시작해야 합니다(클래스는 `Test`로 시작).
2. `>` 줄은 실패한 코드 줄, `E` 줄은 실제 값과 기대 값 등 실패 원인입니다.
3. 블록 안에서 `ValueError`가 나지 않을 때(`DID NOT RAISE`), 그리고 `ValueError`는 났지만 메시지에 "음수"가 없을 때(`Regex pattern did not match`) 실패합니다. 다른 종류의 예외가 나면 그 예외가 그대로 올라와 역시 실패합니다.
4. 이름에 `discount`가 들어간 테스트만 실행하고, 처음 실패하는 테스트에서 멈춥니다.
5. `python -m pytest`로 실행하기, `pyproject.toml`의 `[tool.pytest.ini_options]`에 `pythonpath = ["."]` 넣기(또는 패키지를 `pip install -e .`로 설치하기)입니다.
:::

## 정리

- 테스트는 "이 입력이면 이 결과"를 코드로 적은 점검표입니다. pytest를 **가상 환경에** 설치해 씁니다.
- pytest는 `test_*.py` 파일의 `test_` 함수를 자동으로 찾고, 규칙에 맞지 않으면 조용히 건너뜁니다. `collected N items`를 확인합니다.
- 검사는 `assert 비교식` 한 줄이면 됩니다. 실패하면 `>` 줄(코드)과 `E` 줄(실제 값 vs 기대 값)부터 읽습니다.
- 예외는 `pytest.raises(예외, match=...)`, 실수는 `pytest.approx`로 검사합니다.
- `-v`(자세히) · `-q`(짧게) · `-k`(이름으로 고르기) · `-x`(첫 실패에서 멈춤) · `--lf`(지난 실패만)를 상황에 맞게 씁니다.
- `tests/` 폴더에서 import가 안 되면 `python -m pytest`나 `pyproject.toml`의 `pythonpath` 설정을 씁니다.

## 다음 단계

[pytest 심화: fixture · parametrize · mock](./02-pytest-advanced)에서 테스트 준비 코드를 재사용하는 fixture, 여러 입력을 한 번에 시험하는 parametrize, 바깥 의존성을 가짜로 바꾸는 monkeypatch와 mock을 배웁니다.
