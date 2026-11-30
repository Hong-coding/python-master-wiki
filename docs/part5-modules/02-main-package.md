---
title: 실행 진입점(main 검사)과 패키지 구조
---

# 실행 진입점(main 검사)과 패키지 구조

<LessonMeta level="초급" :minutes="40" prev="import로 내 모듈을 가져다 쓰고, sys.path와 표준 모듈 이름 겹침 함정을 배웠습니다." />

## 이번에 배울 것

- 특별한 변수 `__name__`이 직접 실행할 때와 import될 때 각각 어떤 값이 되는지
- `if __name__ == "__main__":` 검사로 **직접 실행할 때만** 동작하는 코드 만들기
- `main()` 함수를 두는 관례적인 모양
- 여러 모듈을 폴더로 묶는 **패키지**와 `__init__.py`의 역할
- 패키지 안에서의 **절대 import**와 **상대 import**(`from .menu import ...`)
- `python -m 모듈` 실행 방식과, 패키지 안 파일을 직접 실행할 때 나는 `ImportError: attempted relative import with no known parent package`
- 패키지에 `__main__.py`를 두어 `python -m 패키지`로 실행하기

## 먼저 알아 둘 것

- `import`, `from ... import`, `sys.path` → [import와 모듈 만들기](./01-import)
- 함수 정의와 지역 변수 → [함수 만들기](../part2-flow/05-functions), [스코프](../part2-flow/07-scope)
- 폴더와 파일을 만들고 터미널에서 폴더를 옮겨 다니는 법(`cd`)

## 비유로 이해하기

**`__name__`은 명찰**입니다. 파이썬은 파일을 실행할 때마다 그 파일 가슴에 명찰을 달아 줍니다.

- 터미널에서 `python receipt.py`로 **직접 실행한** 파일에는 "**주인공**(`__main__`)" 명찰을 답니다.
- 다른 파일이 `import receipt`로 **불러온** 파일에는 자기 이름("`receipt`") 명찰을 답니다.

그래서 파일 안에서 "내 명찰이 주인공이면 시연을 하고, 아니면 조용히 도구 역할만 한다"고 정할 수 있습니다. 공연장에서 가수가 **단독 공연(직접 실행)** 때는 인사말부터 하지만, 다른 가수의 공연에 **게스트(import)** 로 나올 때는 자기 노래만 부르는 것과 같습니다.

**패키지는 서랍장**입니다. 모듈(파일)이 많아지면 "메뉴 서랍", "주문 서랍", "도구 서랍"처럼 폴더로 나눠 넣습니다. 서랍장 맨 위의 **안내 쪽지**가 `__init__.py`입니다. "이 서랍장에서 자주 쓰는 물건은 이것들입니다"라고 적어 둘 수 있습니다.

## 개념 설명

### `__name__`: 직접 실행과 import의 차이

```python
# show_name.py
print("show_name의 __name__:", __name__)
```

직접 실행합니다.

```powershell
python show_name.py
```

```text
show_name의 __name__: __main__
```

다른 파일에서 import합니다.

```python
# import_show_name.py
import show_name

print("import_show_name의 __name__:", __name__)
```

```powershell
python import_show_name.py
```

```text
show_name의 __name__: show_name
import_show_name의 __name__: __main__
```

- 직접 실행한 파일의 `__name__`은 항상 문자열 `"__main__"`입니다.
- import된 파일의 `__name__`은 그 **모듈 이름**(`"show_name"`)입니다.
- 이번에는 `import_show_name.py`를 직접 실행했으므로 그쪽이 `"__main__"`이 되었습니다.

`__name__`은 파이썬이 모든 모듈에 자동으로 만들어 주는 변수입니다. 앞뒤 밑줄 두 개는 "파이썬이 특별한 용도로 쓰는 이름"이라는 표시입니다.

### 문제: import만 했는데 시험 코드가 실행됨

모듈을 만들다 보면 잘 동작하는지 확인하려고 파일 아래쪽에 시험 코드를 넣게 됩니다.

```python
# tax_noguard.py
def price_with_tax(price):
    return int(price * 1.1)

# 잘 되는지 확인하려고 넣은 시험 코드
print("시험:", price_with_tax(1000))
```

```python
# use_noguard.py
from tax_noguard import price_with_tax

print("주문 금액:", price_with_tax(4500))
```

```powershell
python use_noguard.py
```

```text
시험: 1100
주문 금액: 4950
```

`use_noguard.py`는 함수만 쓰고 싶었는데 `시험: 1100`이 함께 찍혔습니다. [지난 레슨](./01-import)에서 본 것처럼 import는 모듈의 최상위 코드를 **모두 실행**하기 때문입니다. 시험 코드가 파일을 지우거나, 서버를 띄우거나, 몇 분씩 걸리는 계산이라면 큰 문제가 됩니다.

### 해결: main 검사 `if __name__ == "__main__":`

```python
# tax.py
def price_with_tax(price):
    return int(price * 1.1)


if __name__ == "__main__":
    # 이 파일을 직접 실행할 때만 동작하는 시험 코드
    print("시험:", price_with_tax(1000))
```

직접 실행하면 시험 코드가 동작합니다.

```powershell
python tax.py
```

```text
시험: 1100
```

import하면 동작하지 않습니다.

```python
# use_tax.py
from tax import price_with_tax

print("주문 금액:", price_with_tax(4500))
```

```powershell
python use_tax.py
```

```text
주문 금액: 4950
```

```mermaid
flowchart TD
  a["python tax.py<br/>직접 실행"] --> n1["tax의 __name__ = '__main__'"]
  b["import tax<br/>다른 파일에서"] --> n2["tax의 __name__ = 'tax'"]
  n1 --> c1{"__name__ == '__main__' ?"}
  n2 --> c2{"__name__ == '__main__' ?"}
  c1 -->|"True"| r1["시험 코드 실행"]
  c2 -->|"False"| r2["함수 정의만 하고 끝"]
```

같은 `tax.py`라도 직접 실행하면 `__name__`이 `'__main__'`이라 조건이 참이 되어 시험 코드가 실행되고, import되면 `__name__`이 `'tax'`라 조건이 거짓이 되어 함수 정의만 남습니다. 이 한 줄 덕분에 **한 파일이 "도구 모음(모듈)"과 "실행 프로그램(스크립트)" 두 역할을 동시에** 할 수 있습니다.

이 검사를 흔히 **main 검사** 또는 **main 가드(guard)** 라고 부릅니다. 파이썬 파일 맨 아래에서 가장 자주 보는 두 줄입니다.

### main() 함수를 두는 관례

실무 코드에서는 직접 실행할 때 할 일을 `main()` 함수에 모으고, main 검사에서는 그 함수만 부르는 모양을 많이 씁니다.

```python
# receipt.py
"""주문 목록을 받아 영수증 문자열을 만든다."""

TAX_RATE = 0.1


def make_receipt(items):
    lines = []
    subtotal = 0
    for name, price, qty in items:
        amount = price * qty
        subtotal += amount
        lines.append(f"{name} x{qty}  {amount:,}원")
    tax = int(subtotal * TAX_RATE)
    lines.append(f"부가세  {tax:,}원")
    lines.append(f"합계  {subtotal + tax:,}원")
    return "\n".join(lines)


def main():
    sample = [("아메리카노", 4500, 2), ("치즈케이크", 6500, 1)]
    print(make_receipt(sample))


if __name__ == "__main__":
    main()
```

```powershell
python receipt.py
```

```text
아메리카노 x2  9,000원
치즈케이크 x1  6,500원
부가세  1,550원
합계  17,050원
```

다른 파일에서는 `make_receipt`만 가져다 씁니다.

```python
# use_receipt.py
from receipt import make_receipt

print(make_receipt([("카페라떼", 5000, 1)]))
```

```text
카페라떼 x1  5,000원
부가세  500원
합계  5,500원
```

`main()` 함수로 감싸는 이유는 이렇습니다.

- **변수가 전역으로 새지 않습니다.** main 검사 블록에 바로 쓴 변수는 모듈 전역 변수가 되어 다른 함수에서 실수로 쓰일 수 있습니다. 함수 안의 변수는 그 함수 안에서만 삽니다.
- **테스트하기 쉽습니다.** [pytest](../part9-tools/01-pytest)에서 `main()`을 불러 확인할 수 있습니다.
- **진입점이 분명합니다.** 처음 보는 사람도 "프로그램은 `main()`에서 시작한다"는 것을 바로 압니다.

그래서 `main()` 안에서 만든 변수는 바깥에서 보이지 않습니다.

```python
# main_var.py
def main():
    total = 100
    print("합계:", total)


if __name__ == "__main__":
    main()
    print("main 밖에서 total:", total)
```

```text
합계: 100
Traceback (most recent call last):
  File "C:\py-practice\main_var.py", line 9, in <module>
    print("main 밖에서 total:", total)
                                ^^^^^
NameError: name 'total' is not defined
```

`total`은 `main()`의 지역 변수라서 함수가 끝나면 사라집니다([스코프 레슨](../part2-flow/07-scope)). 이것이 의도된 동작입니다.

::: tip 파일 맨 아래의 모양
지금부터 만드는 **실행용** 파이썬 파일은 이 모양으로 끝내는 습관을 들입니다.

```python
def main():
    ...


if __name__ == "__main__":
    main()
```

명령줄 인수를 받거나 종료 코드를 돌려주는 확장형(`sys.exit(main())`)은 [표준 라이브러리 투어](./03-stdlib-tour)의 `sys`와 `argparse`에서 봅니다.
:::

### 패키지: 모듈을 폴더로 묶기

모듈이 열 개, 스무 개가 되면 한 폴더에 늘어놓기 어렵습니다. **패키지(package)** 는 모듈들을 담은 **폴더**입니다. 한빛 카페 주문 프로그램을 패키지로 만들어 봅니다. 실습 폴더 아래에 프로젝트 폴더 `proj`를 만들고 다음 구조로 파일을 둡니다.

```text
C:\py-practice\proj\
├── app.py                  ← 패키지를 쓰는 실행 파일
└── hanbit_cafe\            ← 패키지
    ├── __init__.py
    ├── __main__.py
    ├── menu.py
    ├── order.py
    ├── report.py
    └── utils\              ← 하위 패키지
        ├── __init__.py     ← 빈 파일
        └── money.py
```

```mermaid
flowchart TD
  proj["proj/ (프로젝트 폴더, sys.path 0번)"] --> app["app.py"]
  proj --> pkg["hanbit_cafe/ 패키지"]
  pkg --> init["__init__.py<br/>패키지 안내 쪽지"]
  pkg --> mainpy["__main__.py<br/>python -m hanbit_cafe"]
  pkg --> menu["menu.py"]
  pkg --> order["order.py"]
  pkg --> report["report.py"]
  pkg --> utils["utils/ 하위 패키지"]
  utils --> uinit["__init__.py"]
  utils --> money["money.py"]
  order -.->|"from .menu import"| menu
  order -.->|"from .utils.money import"| money
```

`proj` 폴더에 실행 파일 `app.py`와 패키지 폴더 `hanbit_cafe`가 있습니다. 패키지 안에는 모듈 `menu` · `order` · `report`와 하위 패키지 `utils`가 있고, `order`는 같은 패키지의 `menu`와 하위 패키지의 `money`를 가져다 씁니다.

각 파일의 내용입니다. 패키지 안 모듈의 첫 줄 주석 대신 모듈 docstring으로 설명을 적었습니다.

```python
# hanbit_cafe/menu.py
"""메뉴와 가격"""

PRICES = {"아메리카노": 4500, "카페라떼": 5000, "바닐라라떼": 5500}


def get_price(name):
    try:
        return PRICES[name]
    except KeyError:
        raise ValueError(f"메뉴에 없는 음료입니다: {name}") from None
```

```python
# hanbit_cafe/utils/money.py
"""금액 표시 도구"""


def format_won(amount):
    return f"{amount:,}원"
```

```python
# hanbit_cafe/order.py
"""주문 만들기"""

from .menu import get_price
from .utils.money import format_won


def make_order(name, qty=1):
    total = get_price(name) * qty
    return f"{name} {qty}잔 = {format_won(total)}"


if __name__ == "__main__":
    print(make_order("카페라떼", 2))
```

```python
# hanbit_cafe/__init__.py
"""한빛 카페 주문 관리 패키지"""

from .menu import PRICES, get_price
from .order import make_order

__all__ = ["PRICES", "get_price", "make_order"]
__version__ = "0.1.0"
```

`hanbit_cafe/utils/__init__.py`는 **빈 파일**입니다.

### 패키지 import하기

`proj` 폴더에서 `app.py`를 실행합니다.

```python
# app.py
import hanbit_cafe
from hanbit_cafe import make_order
from hanbit_cafe.menu import PRICES
from hanbit_cafe.utils.money import format_won

print(hanbit_cafe.__version__)
print(make_order("아메리카노", 3))
print(len(PRICES), "개 메뉴")
print(format_won(123456))
print(hanbit_cafe.order.make_order("바닐라라떼"))
```

```powershell
cd C:\py-practice\proj
python app.py
```

```text
0.1.0
아메리카노 3잔 = 13,500원
3 개 메뉴
123,456원
바닐라라떼 1잔 = 5,500원
```

- 패키지 안의 모듈은 **점(`.`)으로 경로를 이어** 가리킵니다. `hanbit_cafe.utils.money`는 `hanbit_cafe\utils\money.py`입니다.
- `from hanbit_cafe import make_order`가 된 것은 `__init__.py`에서 `make_order`를 가져와 두었기 때문입니다. 사용하는 쪽은 `make_order`가 `order.py`에 있다는 것을 몰라도 됩니다.
- `app.py`가 있는 `proj` 폴더가 `sys.path`의 0번이므로, 그 안의 `hanbit_cafe` 폴더를 찾을 수 있었습니다.

import하는 여러 모양을 비교해 봅니다.

```python
# app_import_forms.py
import hanbit_cafe.menu
import hanbit_cafe.utils.money as money
from hanbit_cafe import menu

print(hanbit_cafe.menu.get_price("카페라떼"))
print(money.format_won(5000))
print(menu is hanbit_cafe.menu)
```

```text
5000
5,000원
True
```

`import hanbit_cafe.menu`로 가져오면 전체 경로(`hanbit_cafe.menu.get_price`)로 쓰고, `from hanbit_cafe import menu`로 모듈을 가져오면 `menu.get_price`로 씁니다. 어느 방식이든 **같은 모듈 객체**(`True`)입니다.

### `__init__.py`의 역할

`__init__.py`는 **패키지를 처음 import할 때 실행되는 파일**입니다.

- 비어 있어도 됩니다(`utils/__init__.py`처럼). "이 폴더는 패키지다"라는 표시만 합니다.
- 자주 쓰는 이름을 모아 두면 사용하는 쪽이 짧게 import할 수 있습니다(`from hanbit_cafe import make_order`).
- `__version__` 같은 패키지 정보를 둡니다.
- `__all__`은 `from hanbit_cafe import *`를 했을 때 가져올 이름 목록입니다.

```python
# star_all.py
from hanbit_cafe import *

print(sorted(name for name in dir() if not name.startswith("_")))
```

```text
['PRICES', 'get_price', 'make_order']
```

`__all__`에 적은 세 이름만 들어왔습니다. ([지난 레슨](./01-import)에서 말했듯 `import *` 자체는 쓰지 않는 것이 좋지만, 패키지를 만드는 쪽에서는 공개할 이름을 `__all__`로 밝혀 두는 것이 좋은 습관입니다.)

패키지와 모듈도 `__name__`을 가집니다.

```python
# show_pkg.py
import hanbit_cafe
import hanbit_cafe.utils.money

print(hanbit_cafe.__name__, hanbit_cafe.__package__)
print(hanbit_cafe.utils.money.__name__, hanbit_cafe.utils.money.__package__)
print(hanbit_cafe.__file__.endswith("__init__.py"))
```

```text
hanbit_cafe hanbit_cafe
hanbit_cafe.utils.money hanbit_cafe.utils
True
```

패키지 안 모듈의 `__name__`은 점으로 이은 **전체 이름**이고, `__package__`는 그 모듈이 속한 패키지입니다. 상대 import는 이 `__package__` 값을 기준으로 동작합니다(아래에서 이어집니다). 패키지 자체의 `__file__`은 `__init__.py`를 가리킵니다.

::: info `__init__.py`가 없는 폴더
Python 3.3부터는 `__init__.py`가 없는 폴더도 import할 수 있습니다(네임스페이스 패키지, PEP 420). 하지만 이것은 여러 위치에 흩어진 폴더를 하나의 패키지처럼 합치는 특수한 용도입니다. **내가 만드는 패키지에는 빈 파일이라도 `__init__.py`를 둡니다.** 그래야 도구들(테스트 도구, 타입 검사기)이 헷갈리지 않습니다.
:::

### 절대 import와 상대 import

패키지 안의 모듈이 같은 패키지의 다른 모듈을 가져오는 방법은 두 가지입니다.

| 방식 | `order.py` 안에서 쓰는 예 | 뜻 |
|---|---|---|
| **절대 import** | `from hanbit_cafe.menu import get_price` | 패키지 이름부터 전체 경로를 적음 |
| **상대 import** | `from .menu import get_price` | 지금 모듈이 있는 패키지를 기준으로 |

상대 import의 점 개수는 이렇습니다.

| 표기 | 기준 | `hanbit_cafe/utils/money.py`에서 쓰면 |
|---|---|---|
| `from . import x` | 지금 패키지 | `hanbit_cafe.utils`의 `x` |
| `from .mod import x` | 지금 패키지의 `mod` 모듈 | `hanbit_cafe.utils.mod` |
| `from .. import x` | 한 단계 위 패키지 | `hanbit_cafe`의 `x` |
| `from ..menu import x` | 한 단계 위 패키지의 `menu` | `hanbit_cafe.menu` |

- 상대 import는 **`from ... import ...` 모양으로만** 씁니다. `import .menu`는 문법 오류입니다.
- 패키지 이름을 바꿔도 내부 코드를 고칠 필요가 없다는 장점이 있습니다.
- 절대 import는 어디서 오는지 한눈에 보인다는 장점이 있습니다. PEP 8은 절대 import를 기본으로 권하고, 패키지 구조가 깊을 때 상대 import도 허용합니다. 한 프로젝트 안에서는 한 가지로 통일합니다.

### 패키지 안의 파일을 직접 실행하면: 상대 import 오류

`order.py`에는 main 검사가 있으니 직접 실행해 보고 싶어집니다.

```powershell
cd C:\py-practice\proj
python hanbit_cafe/order.py
```

```text
Traceback (most recent call last):
  File "C:\py-practice\proj\hanbit_cafe\order.py", line 3, in <module>
    from .menu import get_price
ImportError: attempted relative import with no known parent package
```

"부모 패키지를 모르는 상태에서 상대 import를 시도했다"는 뜻입니다. 파일 경로로 직접 실행하면 그 파일은 그냥 `__main__`이라는 **독립된 스크립트**가 되고, 자신이 `hanbit_cafe` 패키지의 일부라는 정보(`__package__`)를 갖지 못합니다. 그래서 `.menu`의 점이 무엇을 기준으로 하는지 알 수 없습니다.

절대 import를 쓴 `report.py`도 직접 실행하면 다른 오류가 납니다.

```python
# hanbit_cafe/report.py
"""보고서: 절대 import 예시"""

from hanbit_cafe.menu import PRICES


def menu_count():
    return len(PRICES)


if __name__ == "__main__":
    print("메뉴 수:", menu_count())
```

```powershell
python hanbit_cafe/report.py
```

```text
Traceback (most recent call last):
  File "C:\py-practice\proj\hanbit_cafe\report.py", line 3, in <module>
    from hanbit_cafe.menu import PRICES
ModuleNotFoundError: No module named 'hanbit_cafe'
```

이번에는 `sys.path`의 0번이 **스크립트가 있는 폴더**, 즉 `proj\hanbit_cafe`가 되어서 그 안에서 `hanbit_cafe` 폴더를 찾지 못했습니다.

### python -m: 모듈 이름으로 실행하기

두 문제의 해결책은 같습니다. **프로젝트 폴더(`proj`)에서 `python -m 점으로_이은_모듈이름`** 으로 실행합니다.

```powershell
cd C:\py-practice\proj
python -m hanbit_cafe.report
```

```text
메뉴 수: 3
```

- `-m`은 "파일 경로가 아니라 **모듈 이름**으로 찾아서 실행하라"는 옵션입니다. `.py`를 붙이지 않고, 폴더 구분자 대신 점을 씁니다.
- `-m`으로 실행하면 `sys.path`의 0번이 **현재 작업 폴더**(`proj`)가 되고, 모듈은 `hanbit_cafe` 패키지의 일부로 실행되어 상대 · 절대 import가 모두 동작합니다. 실행되는 모듈의 `__name__`은 여전히 `"__main__"`이라 main 검사도 동작합니다.

`order.py`도 같은 방법으로 실행됩니다. 다만 이 예제에서는 경고가 하나 함께 나옵니다.

```powershell
python -m hanbit_cafe.order
```

```text
<frozen runpy>:128: RuntimeWarning: 'hanbit_cafe.order' found in sys.modules after import of package 'hanbit_cafe', but prior to execution of 'hanbit_cafe.order'; this may result in unpredictable behaviour
카페라떼 2잔 = 10,000원
```

결과는 맞게 나왔지만 `RuntimeWarning`(실행 중 경고)이 붙었습니다. `-m hanbit_cafe.order`를 실행하려면 파이썬이 먼저 부모 패키지 `hanbit_cafe`(즉 `__init__.py`)를 import하는데, 우리 `__init__.py`가 `from .order import make_order`로 **`order`를 이미 import해 둔** 상태입니다. 그 뒤 같은 `order`를 `__main__`으로 **한 번 더** 실행하게 되어 "모듈이 두 벌이 되어 예상치 못한 동작이 생길 수 있다"고 경고한 것입니다. 이런 경우 `order.py`의 시험 코드는 [pytest 테스트](../part9-tools/01-pytest)로 옮기거나, 패키지 전체의 실행 진입점은 아래의 `__main__.py`로 두는 것이 깔끔합니다.

```mermaid
flowchart LR
  subgraph bad["python hanbit_cafe/order.py"]
    b1["sys.path 0번 = proj\hanbit_cafe"] --> b2["order는 독립 스크립트<br/>__package__ 없음"]
    b2 --> b3["ImportError<br/>relative import"]
  end
  subgraph good["python -m hanbit_cafe.report"]
    g1["sys.path 0번 = proj (현재 폴더)"] --> g2["hanbit_cafe 패키지의<br/>일부로 실행"]
    g2 --> g3["import 정상"]
  end
```

파일 경로로 실행하면 스크립트 폴더가 검색 경로가 되고 패키지 정보가 없어 import가 실패합니다. `-m`으로 실행하면 현재 폴더가 검색 경로가 되고 모듈이 패키지의 일부로 실행되어 import가 정상 동작합니다. **반드시 프로젝트 폴더(패키지 폴더의 부모)에서** 실행해야 합니다. 패키지 폴더 안으로 들어가서 `python -m order`를 하면 다시 같은 `ImportError`가 납니다.

#### 표준 라이브러리도 -m으로 실행합니다

`-m`은 표준 라이브러리와 외부 도구를 실행할 때도 자주 씁니다.

```powershell
python -m json.tool --no-ensure-ascii m.json
```

```text
{
    "menu": "라떼",
    "price": 5000
}
```

`m.json`은 한 줄짜리 JSON 파일 `{"menu":"라떼","price":5000}`입니다. `json.tool`은 JSON을 보기 좋게 정리해 주고, 형식이 틀리면 [JSON 레슨](../part4-files-errors/06-json)에서 본 오류 메시지를 알려 줍니다.

| 명령 | 하는 일 |
|---|---|
| `python -m pip install 패키지` | 지금 실행 중인 파이썬에 패키지 설치([pip와 venv](./06-pip-venv)) |
| `python -m venv .venv` | 가상 환경 만들기 |
| `python -m json.tool 파일` | JSON 보기 좋게 출력 · 검사 |
| `python -m http.server 8000` | 현재 폴더를 웹 서버로 공개(내 PC 학습용) |
| `python -m pytest` | 테스트 실행([pytest](../part9-tools/01-pytest)) |

`pip` 대신 `python -m pip`를 쓰면 "지금 이 `python`에 설치된다"는 것이 분명해져서, 파이썬이 여러 개 깔린 PC에서 엉뚱한 곳에 설치하는 실수를 줄여 줍니다.

### `__main__.py`: python -m 패키지

패키지 폴더에 `__main__.py`를 두면 `python -m 패키지이름`으로 패키지 전체를 실행할 수 있습니다.

```python
# hanbit_cafe/__main__.py
"""python -m hanbit_cafe 로 실행할 때의 진입점"""

from . import PRICES, make_order


def main():
    print("== 한빛 카페 메뉴 ==")
    for name in PRICES:
        print("-", make_order(name))


if __name__ == "__main__":
    main()
```

```powershell
python -m hanbit_cafe
```

```text
== 한빛 카페 메뉴 ==
- 아메리카노 1잔 = 4,500원
- 카페라떼 1잔 = 5,000원
- 바닐라라떼 1잔 = 5,500원
```

`python -m pip`, `python -m venv`도 사실 각 패키지의 `__main__.py`를 실행하는 것입니다. 내 패키지를 명령으로 설치해 `hanbit-cafe`처럼 실행하게 만드는 방법은 [패키징 레슨](../part9-tools/05-packaging)에서 배웁니다.

## 자주 하는 실수

### 실수 1: 패키지 안 파일을 경로로 직접 실행

```text
ImportError: attempted relative import with no known parent package
```

- **원인**: `python hanbit_cafe/order.py`처럼 파일 경로로 실행하면 그 파일은 패키지 정보 없는 독립 스크립트가 되어 상대 import(`from .menu ...`)의 기준을 모릅니다.
- **해결**: 프로젝트 폴더에서 `python -m hanbit_cafe.order`처럼 모듈 이름으로 실행합니다. 패키지의 대표 실행 진입점은 `__main__.py`에 둡니다.

### 실수 2: 패키지 폴더 안에서 실행

```text
ModuleNotFoundError: No module named 'hanbit_cafe'
```

- **원인**: `cd hanbit_cafe`로 패키지 폴더 **안**에 들어가 실행하거나, 패키지 안의 파일을 경로로 실행하면 `sys.path`에 패키지의 **부모 폴더**(`proj`)가 없어서 `hanbit_cafe`를 찾지 못합니다.
- **해결**: 패키지 폴더의 부모(프로젝트 폴더)에서 실행합니다. VS Code에서는 프로젝트 폴더를 작업 공간으로 엽니다.

### 실수 3: `__name__` 철자 · 따옴표 실수

```python
if __name__ == "main":       # "__main__"이 아님 → 직접 실행해도 항상 False
    main()

if __name__ == __main__:     # 따옴표 없음 → NameError
    main()
```

- **원인**: 첫 번째는 비교할 문자열이 `"__main__"`(앞뒤 밑줄 두 개씩)이 아니라 조건이 언제나 거짓이 됩니다. 오류가 나지 않고 **아무것도 실행되지 않아서** 알아채기 어렵습니다. 두 번째는 `__main__`이라는 변수를 찾다가 `NameError: name '__main__' is not defined. Did you mean: '__name__'?`가 납니다(3.13에서 실행해 확인).
- **해결**: 정확히 `if __name__ == "__main__":`으로 씁니다. VS Code에서 `main`까지 치면 자동 완성 조각(snippet)이 나오는 경우가 많으니 활용합니다.

### 실수 4: main 검사 위쪽에 실행 코드 남기기

- **증상**: main 검사를 넣었는데도 import하면 무언가가 출력되거나 실행됩니다.
- **원인**: main 검사 **바깥**(함수 밖, 파일 위쪽)에 `print()`나 `open(..., "w")` 같은 실행 코드가 남아 있습니다. main 검사는 그 블록 **안**의 코드만 막아 줍니다.
- **해결**: 모듈의 최상위에는 import, 상수, 함수 · 클래스 정의만 두고, 실행할 코드는 모두 `main()` 안으로 옮깁니다.

### 실수 5: `__init__.py`에서 무거운 일 하기

- **증상**: 패키지의 작은 모듈 하나만 import해도 느리거나, `python -m 패키지.모듈` 실행 시 위에서 본 `RuntimeWarning`이 납니다.
- **원인**: `hanbit_cafe.utils.money`만 import해도 부모 패키지의 `__init__.py`가 **먼저 실행**됩니다. `__init__.py`가 모든 하위 모듈을 import하거나 파일 · 네트워크 작업을 하면 그 비용이 매번 따라옵니다.
- **해결**: `__init__.py`는 비워 두거나, 자주 쓰는 이름 몇 개를 가져오는 정도로 가볍게 유지합니다.

## 직접 해 보기

### 문제 1 ⭐ main 검사 넣기

`greet(name)` 함수와 `main()`(김하나에게 인사)을 가진 `greet.py`를 만들어, 직접 실행하면 인사가 찍히고 다른 파일에서 import하면 아무것도 찍히지 않게 하세요. import하는 쪽에서는 `greet.greet("이두리")`와 `greet.__name__`을 출력합니다.

::: details 정답 보기
```python
# greet.py
def greet(name):
    return f"{name}님, 한빛 카페에 오신 것을 환영합니다."


def main():
    print(greet("김하나"))


if __name__ == "__main__":
    main()
```

```powershell
python greet.py
```

```text
김하나님, 한빛 카페에 오신 것을 환영합니다.
```

```python
# use_greet.py
import greet

print(greet.greet("이두리"))
print(greet.__name__)
```

```powershell
python use_greet.py
```

```text
이두리님, 한빛 카페에 오신 것을 환영합니다.
greet
```

import했을 때는 `main()`이 실행되지 않아 김하나 인사가 나오지 않았습니다.
:::

### 문제 2 ⭐⭐ 예측하기

`a.py`의 내용이 아래와 같을 때 `python a.py`와, 다른 파일 `b.py`에서 `import a`했을 때 각각 무엇이 출력될지 예측하세요.

```python
print("1:", __name__)

def f():
    print("2: f 실행")

if __name__ == "__main__":
    print("3: 직접 실행")
    f()
```

::: details 정답 보기
`python a.py`로 직접 실행하면 세 줄이 찍힙니다.

```text
1: __main__
3: 직접 실행
2: f 실행
```

`b.py`에서 `import a`하면 한 줄만 찍힙니다.

```text
1: a
```

1번 `print`는 main 검사 바깥에 있으므로 import할 때도 실행되고, 이때 `__name__`은 모듈 이름 `a`입니다. 3번과 `f()` 호출은 main 검사 안에 있어 import 때는 실행되지 않습니다.
:::

### 문제 3 ⭐⭐ 작은 패키지 만들기

다음 구조의 `market` 패키지를 만드세요.

```text
ex\
├── shop.py
└── market\
    ├── __init__.py   (cart_total을 가져와 공개)
    ├── prices.py     (PRICE = {"사과": 1200, "우유": 2800, "식빵": 3500})
    └── cart.py       (cart_total(items): {이름: 수량} 딕셔너리의 총액)
```

`cart.py`는 상대 import로 `PRICE`를 가져오고, `shop.py`에서 `from market import cart_total`로 `{"식빵": 2, "사과": 1}`의 총액과 가격표의 메뉴 이름 목록을 출력합니다.

::: details 정답 보기
```python
# market/prices.py
PRICE = {"사과": 1200, "우유": 2800, "식빵": 3500}
```

```python
# market/cart.py
from .prices import PRICE


def cart_total(items):
    return sum(PRICE[name] * qty for name, qty in items.items())
```

```python
# market/__init__.py
"""한빛 마켓 패키지"""

from .cart import cart_total
```

```python
# shop.py
from market import cart_total
from market.prices import PRICE

print(cart_total({"식빵": 2, "사과": 1}))
print(sorted(PRICE))
```

`ex` 폴더에서 `python shop.py`로 실행한 결과입니다.

```text
8200
['사과', '식빵', '우유']
```
:::

### 문제 4 ⭐⭐⭐ `__main__.py`로 실행하기

문제 3의 `market` 패키지에 `__main__.py`를 추가해, `ex` 폴더에서 `python -m market`을 실행하면 `{"사과": 3, "우유": 1}` 장바구니의 총액을 "샘플 장바구니: 6400 원"처럼 출력하게 하세요. 그리고 `python market/cart.py`로 실행하면 어떤 오류가 날지 예상해 보세요.

::: details 정답 보기
```python
# market/__main__.py
from . import cart_total

print("샘플 장바구니:", cart_total({"사과": 3, "우유": 1}), "원")
```

```powershell
cd C:\py-practice\ex
python -m market
```

```text
샘플 장바구니: 6400 원
```

`python market/cart.py`로 실행하면 `cart.py`가 독립 스크립트가 되어 `from .prices import PRICE`에서 `ImportError: attempted relative import with no known parent package`가 납니다.
:::

### 문제 5 ⭐⭐⭐ 실행 방법 고르기

`proj` 폴더 기준으로 아래 각 상황에서 올바른 실행 명령을 적으세요.

1. `app.py`를 실행한다.
2. `hanbit_cafe/report.py`의 main 검사 부분을 실행한다.
3. 패키지 전체의 진입점(`__main__.py`)을 실행한다.
4. `hanbit_cafe/utils/money.py`를 import만 해서 오류가 없는지 확인한다(REPL 없이 한 줄로).

::: details 정답 보기
1. `python app.py` — 패키지 밖의 일반 스크립트는 경로로 실행합니다.
2. `python -m hanbit_cafe.report` — 패키지 안 모듈은 `-m`과 점 이름으로 실행합니다.
3. `python -m hanbit_cafe` — 패키지 이름만 주면 `__main__.py`가 실행됩니다.
4. `python -c "import hanbit_cafe.utils.money"` — `-c`는 따옴표 안의 코드를 바로 실행합니다. 아무것도 출력되지 않으면 import에 성공한 것입니다.

모두 `proj` 폴더에서 실행해야 `hanbit_cafe`를 찾을 수 있습니다.
:::

## 확인 퀴즈

**1.** `python receipt.py`로 실행했을 때와 `import receipt` 했을 때 `receipt.py` 안의 `__name__`은 각각 무엇인가요?

::: details 정답
직접 실행하면 `"__main__"`, import하면 모듈 이름 `"receipt"`입니다.
:::

**2.** `if __name__ == "__main__":` 블록 안의 코드는 언제 실행되나요?

::: details 정답
그 파일을 직접 실행했을 때(`python 파일.py` 또는 `python -m 모듈`)만 실행되고, 다른 파일이 import할 때는 실행되지 않습니다.
:::

**3.** `__init__.py`는 언제 실행되고, 무엇을 넣나요?

::: details 정답
그 패키지(또는 그 안의 모듈)를 처음 import할 때 실행됩니다. 비워 두어도 되고, 자주 쓰는 이름을 가져와 공개하거나 `__version__`, `__all__` 같은 정보를 둡니다. 무거운 작업은 넣지 않습니다.
:::

**4.** `from .menu import get_price`의 점은 무엇을 뜻하나요?

::: details 정답
"지금 모듈이 속한 패키지"를 뜻합니다. 같은 패키지 안의 `menu` 모듈에서 `get_price`를 가져오는 상대 import입니다. 점 두 개(`..`)는 한 단계 위 패키지입니다.
:::

**5.** `ImportError: attempted relative import with no known parent package`가 났습니다. 어떻게 실행해야 하나요?

::: details 정답
패키지 폴더의 부모(프로젝트 폴더)에서 `python -m 패키지.모듈`처럼 모듈 이름으로 실행합니다. 파일 경로로 직접 실행하면 패키지 정보가 없어 상대 import가 실패합니다.
:::

## 정리

- `__name__`은 직접 실행한 파일에서 `"__main__"`, import된 모듈에서는 모듈 이름입니다.
- `if __name__ == "__main__": main()`으로 직접 실행할 때만 동작하는 코드를 만들고, 실행할 일은 `main()` 함수에 모읍니다.
- 패키지는 `__init__.py`가 든 폴더이며, 점으로 이은 이름(`hanbit_cafe.utils.money`)으로 import합니다.
- 패키지 안에서는 절대 import(`from hanbit_cafe.menu import ...`)나 상대 import(`from .menu import ...`)를 쓰고, 한 가지로 통일합니다.
- 패키지 안 모듈은 프로젝트 폴더에서 `python -m 패키지.모듈`로 실행하고, 패키지 진입점은 `__main__.py`에 둡니다.

## 다음 단계

내 코드를 모듈과 패키지로 나누는 법을 배웠으니, 이제 파이썬이 기본으로 갖춘 **표준 라이브러리**를 둘러봅니다. 날짜 · 난수 · 환경 변수 · 명령줄 인수처럼 거의 모든 프로그램에 필요한 도구들입니다. → [표준 라이브러리 투어: datetime · random · os · sys](./03-stdlib-tour)
