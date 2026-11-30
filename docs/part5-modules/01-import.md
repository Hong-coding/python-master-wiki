---
title: import와 모듈 만들기
---

# import와 모듈 만들기

<LessonMeta level="초급" :minutes="40" prev="예외 처리와 파일 · CSV · JSON 다루기를 마쳤습니다." />

## 이번에 배울 것

- **모듈(module)** 이 무엇이고, 왜 코드를 여러 파일로 나누는지
- 내 파일을 모듈로 만들어 `import`로 가져다 쓰기
- `import 모듈`, `from 모듈 import 이름`, `as`로 별칭 붙이기, `from 모듈 import *`를 피하는 이유
- import하면 실제로 일어나는 일(한 번만 실행, `sys.modules`, `__pycache__`)
- 파이썬이 모듈을 찾는 순서, **모듈 검색 경로 `sys.path`**
- **내 파일 이름이 표준 모듈과 겹치는 함정**(`random.py`, `json.py`)과 3.13의 친절한 안내
- `ModuleNotFoundError` · `ImportError` · 순환 import 읽는 법

## 먼저 알아 둘 것

- 함수 정의와 docstring → [함수 만들기](../part2-flow/05-functions)
- 파일을 만들어 터미널에서 `python 파일.py`로 실행하는 법 → [첫 프로그램](../part0-start/05-first-program)
- Part 4에서 `import json`, `from pathlib import Path`를 이미 여러 번 썼습니다. 이 레슨에서는 그 줄이 정확히 무슨 일을 하는지 배웁니다.

## 비유로 이해하기

요리책 한 권에 모든 레시피를 순서 없이 다 적었다고 생각해 봅니다. 처음에는 괜찮지만 레시피가 100개가 되면 원하는 것을 찾기도, 고치기도 어렵습니다. 그래서 "음료 편", "디저트 편", "소스 편"처럼 **분책**합니다. 디저트를 만들다가 소스가 필요하면 소스 편의 해당 쪽을 **펴서 가져다 씁니다.**

| 요리책 | 파이썬 |
|---|---|
| 분책된 한 권(소스 편) | **모듈**: `.py` 파일 하나 |
| 그 책의 레시피 하나 | 모듈 안의 함수 · 변수 · 클래스 |
| "소스 편을 펴 놓는다" | `import sauce` → `sauce.tomato()`처럼 책 이름을 붙여 씀 |
| "소스 편에서 토마토소스 쪽만 오려 온다" | `from sauce import tomato` → `tomato()`로 바로 씀 |
| 여러 권을 한 상자에 묶은 전집 | **패키지**: 모듈이 든 폴더 ([다음 레슨](./02-main-package)) |
| 도서관이 기본으로 갖춘 책들 | **표준 라이브러리**: `json`, `random`, `pathlib` … |
| 서점에서 사 오는 책 | **외부 패키지**: `pip install requests` ([pip와 venv](./06-pip-venv)) |

## 개념 설명

### 모듈이란: .py 파일 하나가 모듈

파이썬에서는 **`.py` 파일 하나가 곧 모듈**입니다. 특별한 문법이 필요 없습니다. 지금까지 만든 `hello.py`도 모듈입니다. 다른 파일에서 쓸 함수들을 모아 `cafe_utils.py`를 만들어 봅니다.

```python
# cafe_utils.py
"""한빛 카페에서 쓰는 계산 함수 모음"""

TAX_RATE = 0.1
STORE_NAME = "한빛 카페"


def price_with_tax(price):
    """부가세를 더한 가격을 돌려준다."""
    return int(price * (1 + TAX_RATE))


def format_won(amount):
    """12000 → '12,000원'"""
    return f"{amount:,}원"
```

- 맨 위의 세 따옴표 문자열은 **모듈 docstring**(이 파일이 무엇인지 설명)입니다.
- `TAX_RATE`처럼 대문자로 쓴 이름은 "바꾸지 않을 값(상수)"이라는 관례입니다.
- 이 파일 자체를 실행하면 함수를 정의만 하고 끝나서 아무것도 출력하지 않습니다.

모듈로 나누면 좋은 점은 이렇습니다.

- **재사용**: 같은 함수를 여러 프로그램에서 복사하지 않고 가져다 씁니다. 고칠 때도 한 곳만 고칩니다.
- **정리**: 파일마다 한 가지 역할을 맡기면 코드를 찾고 읽기 쉽습니다.
- **이름 충돌 방지**: 모듈마다 이름 공간(namespace, 이름이 사는 구역)이 따로 있어서, 두 모듈에 같은 이름의 함수가 있어도 `a.load()`와 `b.load()`로 구별됩니다.

### import 모듈: 모듈 이름을 붙여 쓰기

**같은 폴더**에 `main_import.py`를 만듭니다.

```python
# main_import.py
import cafe_utils

print(cafe_utils.STORE_NAME)
total = cafe_utils.price_with_tax(4500)
print(cafe_utils.format_won(total))
print(type(cafe_utils))
```

```text
한빛 카페
4,950원
<class 'module'>
```

- `import cafe_utils`: `cafe_utils.py`를 찾아 실행하고, 그 결과를 **`cafe_utils`라는 이름의 모듈 객체**로 만듭니다. 파일 이름에서 `.py`를 뺀 이름을 씁니다.
- 모듈 안의 것은 `모듈이름.이름` 모양(점 표기법)으로 꺼냅니다.
- `type(cafe_utils)`가 `<class 'module'>`인 것처럼, 모듈도 파이썬의 객체 중 하나입니다.

이 방식은 코드를 읽을 때 `cafe_utils.format_won`이 **어디서 온 함수인지** 바로 보인다는 장점이 있습니다.

### from 모듈 import 이름: 이름만 가져오기

```python
# main_from.py
from cafe_utils import format_won, price_with_tax

print(format_won(price_with_tax(5000)))
```

```text
5,500원
```

`from 모듈 import 이름1, 이름2`는 모듈에서 **지정한 이름만** 지금 파일로 가져옵니다. 모듈 이름을 붙이지 않고 `format_won(...)`으로 바로 씁니다. 자주 쓰는 몇 개의 이름을 짧게 쓰고 싶을 때 좋습니다. 이때도 파이썬은 `cafe_utils.py` **전체를 실행**합니다. 가져오는 이름만 고를 뿐, 일부만 실행하는 것이 아닙니다.

### as: 별칭 붙이기

```python
# main_as.py
import cafe_utils as cu
from cafe_utils import format_won as won

print(won(cu.price_with_tax(5500)))
```

```text
6,050원
```

`as`로 모듈이나 이름에 **다른 이름(별칭)** 을 붙입니다. 이름이 길거나, 다른 이름과 겹칠 때 씁니다. 업계에서 굳어진 별칭도 있습니다.

```python
import pandas as pd          # Part 10에서 배움
import datetime as dt
from pathlib import Path
```

`pd`, `np`(numpy) 같은 관례 별칭은 그대로 따르는 것이 좋습니다. 다른 사람이 코드를 읽을 때 바로 알아봅니다. 반대로 관례가 없는 모듈에 `cu`처럼 짧은 별칭을 마구 붙이면 오히려 읽기 어려워집니다.

### from 모듈 import *: 쓰지 않는 것이 좋습니다

```python
# main_star.py
from cafe_utils import *

print(STORE_NAME, format_won(price_with_tax(4000)))
```

```text
한빛 카페 4,400원
```

`*`는 "밑줄로 시작하지 않는 모든 이름"을 가져옵니다. 짧아 보이지만 문제가 있습니다.

```python
# star_conflict.py
from math import *

def format_won(amount):
    return f"{amount:,}원"

pow = "파워 에이드"   # 실수로 math의 pow와 같은 이름을 씀
print(pow)
print(sqrt(16))
```

```text
파워 에이드
4.0
```

- `sqrt`가 어디서 왔는지 코드만 봐서는 알 수 없습니다.
- `math`에 있던 `pow` 함수를 내 변수가 **조용히 덮어썼습니다.** 오류 메시지도 없습니다. 반대로 나중에 `import *`한 모듈이 내 이름을 덮어쓸 수도 있습니다.
- [ruff](../part9-tools/03-ruff) 같은 검사 도구도 어떤 이름이 정의되어 있는지 판단할 수 없게 됩니다.

REPL에서 잠깐 실험할 때 말고는 `import *`를 쓰지 않습니다.

| 쓰는 법 | 사용 예 | 장점 | 단점 |
|---|---|---|---|
| `import cafe_utils` | `cafe_utils.format_won()` | 출처가 분명, 이름 충돌 없음 | 길다 |
| `import cafe_utils as cu` | `cu.format_won()` | 짧고 출처도 보임 | 낯선 별칭은 읽기 어려움 |
| `from cafe_utils import format_won` | `format_won()` | 짧다 | 출처를 위에서 확인해야 함, 이름 충돌 가능 |
| `from cafe_utils import *` | `format_won()` | 가장 짧다 | 출처 불명, 조용한 덮어쓰기 → **쓰지 않음** |

::: tip import 문은 파일 맨 위에
import 문은 파일 맨 위(모듈 docstring 바로 아래)에 모아 씁니다. 순서는 관례적으로 **표준 라이브러리 → 외부 패키지 → 내 모듈** 순서이고, 그룹 사이에 빈 줄을 하나 둡니다(PEP 8). ruff가 이 순서를 자동으로 정리해 줍니다.

```python
import json
from pathlib import Path

import requests

import cafe_utils
```
:::

### import하면 실제로 일어나는 일

모듈 맨 위에 `print`를 넣어 실행 시점을 확인해 봅니다.

```python
# loud_module.py
print("loud_module을 실행합니다")
VALUE = 42
```

```python
# import_twice.py
import loud_module
import loud_module
import sys

print("두 번 import했지만 실행은 한 번")
print("sys.modules에 있음:", "loud_module" in sys.modules)
print(loud_module.VALUE)
```

```text
loud_module을 실행합니다
두 번 import했지만 실행은 한 번
sys.modules에 있음: True
42
```

```mermaid
flowchart TD
  imp["import cafe_utils"] --> q{"sys.modules에<br/>이미 있나요?"}
  q -->|"예"| reuse["저장된 모듈 객체를<br/>그대로 씀 (다시 실행 안 함)"]
  q -->|"아니요"| find["sys.path의 폴더를<br/>앞에서부터 차례로 찾음"]
  find -->|"찾음"| run["파일을 위에서 아래로 실행<br/>(함수 정의 · 변수 만들기)"]
  find -->|"못 찾음"| err["ModuleNotFoundError"]
  run --> save["모듈 객체를 sys.modules에 저장"]
  save --> bind["지금 파일에 이름 cafe_utils를 연결"]
  reuse --> bind
```

`import`를 만나면 파이썬은 먼저 이미 불러온 모듈 목록(`sys.modules`)을 확인합니다. 처음이면 검색 경로에서 파일을 찾아 **위에서 아래로 한 번 실행**하고, 만들어진 모듈 객체를 목록에 저장한 뒤 이름을 연결합니다. 같은 모듈을 다시 import하면 저장된 것을 그대로 씁니다.

이 동작에서 알아 둘 점입니다.

- 모듈의 최상위 코드(함수 밖 코드)는 **처음 import할 때 실행됩니다.** 모듈 맨 위에 `print`나 무거운 계산을 두면 import만 해도 실행됩니다. 이 문제를 해결하는 것이 [다음 레슨](./02-main-package)의 main 검사입니다.
- 같은 프로그램 안에서 여러 파일이 같은 모듈을 import해도 **실행은 한 번**이고, 모두 같은 모듈 객체를 공유합니다.
- REPL에서 모듈 파일을 고친 뒤 다시 `import`해도 바뀌지 않습니다. 이미 `sys.modules`에 있기 때문입니다. REPL을 다시 시작하거나 `importlib.reload(모듈)`을 씁니다.

#### `__pycache__` 폴더

내 모듈을 import하고 나면 같은 폴더에 `__pycache__` 폴더가 생깁니다.

```text
__pycache__/
    cafe_utils.cpython-313.pyc
```

`.pyc`는 파이썬이 소스 코드를 실행하기 좋은 형태(바이트코드)로 미리 바꿔 저장해 둔 **캐시 파일**입니다. 다음 import 때 소스가 바뀌지 않았으면 이 파일을 써서 조금 빨리 시작합니다. 파일 이름의 `cpython-313`은 CPython 3.13용이라는 뜻입니다.

- 직접 고칠 필요가 없고, 지워도 다음 실행 때 다시 생깁니다.
- git 저장소에는 올리지 않습니다(`.gitignore`에 `__pycache__/`를 넣음).
- 직접 실행한 스크립트(`python main_import.py`의 `main_import.py`)는 캐시를 만들지 않고, **import된 모듈**만 만듭니다.

### 모듈의 정보 보기

```python
# dir_module.py
import cafe_utils

print([name for name in dir(cafe_utils) if not name.startswith("_")])
print(cafe_utils.__name__)
print(cafe_utils.__doc__)
print(cafe_utils.price_with_tax.__doc__)
print(cafe_utils.__file__)
```

```text
['STORE_NAME', 'TAX_RATE', 'format_won', 'price_with_tax']
cafe_utils
한빛 카페에서 쓰는 계산 함수 모음
부가세를 더한 가격을 돌려준다.
C:\py-practice\cafe_utils.py
```

- `dir(모듈)`: 모듈 안의 이름 목록입니다. 밑줄로 시작하는 것은 파이썬이 자동으로 넣은 특수 이름이라 걸러 냈습니다.
- `모듈.__name__`: 모듈 이름. [다음 레슨](./02-main-package)에서 아주 중요하게 다룹니다.
- `모듈.__doc__`, `함수.__doc__`: docstring입니다. REPL에서 `help(cafe_utils)`를 실행하면 이 내용을 보기 좋게 정리해 보여 줍니다.
- `모듈.__file__`: 모듈 파일의 실제 위치입니다. "지금 import된 것이 어느 파일인지" 확인할 때 아주 유용합니다(아래 함정에서 씁니다).

표준 라이브러리도 같은 방법으로 위치를 볼 수 있습니다.

```python
# where_math.py
import json
import math
import sys

print(json.__file__)
print(getattr(math, "__file__", "(파이썬 안에 내장되어 파일이 없음)"))
print(sys.builtin_module_names[:5])
```

```text
C:\Python313\Lib\json\__init__.py
(파이썬 안에 내장되어 파일이 없음)
('_abc', '_ast', '_bisect', '_blake2', '_codecs')
```

(파이썬 설치 위치는 `C:\Python313`으로 줄여 적었습니다. 실제로는 설치 방법에 따라 다릅니다.)

`json`은 파이썬 설치 폴더의 `Lib\json` 폴더에 있는 보통의 파이썬 코드이고, `math`처럼 C 언어로 만들어 파이썬 실행 파일 안에 **내장된(built-in)** 모듈은 `__file__`이 없습니다. `getattr(객체, 이름, 기본값)`은 속성이 없을 때 오류 대신 기본값을 돌려줍니다.

### 모듈 검색 경로: sys.path

`import cafe_utils`라고만 썼는데 파이썬은 어떻게 파일을 찾았을까요? **`sys.path`** 라는 폴더 목록을 **앞에서부터 차례로** 찾아봅니다.

```python
# show_path.py
import sys

for i, p in enumerate(sys.path):
    print(i, p)
```

이 위키를 작성한 PC의 결과입니다. 설치 위치를 `C:\Python313`으로 줄여 적었고, 사용자 폴더 아래의 경로와 일부 줄은 `...`로 생략했습니다.

```text
0 C:\py-practice
1 C:\Python313\python313.zip
2 C:\Python313\DLLs
3 C:\Python313\Lib
4 C:\Python313
...
6 C:\Python313\Lib\site-packages
...
```

| 순서 | 폴더 | 무엇이 있나요 |
|---|---|---|
| 0 | **실행한 스크립트가 있는 폴더** | 내가 만든 모듈(`cafe_utils.py`) |
| 1~4 | 파이썬 설치 폴더의 `Lib` 등 | 표준 라이브러리(`json`, `random`, `pathlib` …) |
| 그 뒤 | `site-packages` | `pip install`로 설치한 외부 패키지 |

결과는 PC와 설치 방법, [가상 환경](./06-pip-venv) 사용 여부에 따라 다릅니다. 그래도 **0번이 항상 실행한 스크립트의 폴더**라는 점은 같습니다. 그래서 같은 폴더의 `cafe_utils.py`를 따로 설정 없이 import할 수 있었습니다. (`math`처럼 내장된 모듈은 이 목록보다 먼저 찾습니다.)

```mermaid
flowchart LR
  imp["import random"] --> p0["0 스크립트 폴더<br/>C:\py-practice"]
  p0 -->|"없으면"| p1["표준 라이브러리<br/>Lib"]
  p1 -->|"없으면"| p2["site-packages<br/>외부 패키지"]
  p2 -->|"없으면"| e["ModuleNotFoundError"]
  p0 -->|"random.py가 있으면"| trap["내 파일을 import!<br/>표준 random은 가려짐"]
```

파이썬은 스크립트 폴더 → 표준 라이브러리 → 외부 패키지 순서로 찾고, **처음 찾은 것**을 씁니다. 그래서 스크립트 폴더에 표준 모듈과 같은 이름의 파일이 있으면 그 파일이 표준 모듈을 가려 버립니다. 이것이 바로 다음 절의 함정입니다.

::: info 0번 경로를 넣지 않는 옵션
`python -I`(isolated mode)나 `python -P`(3.11+)로 실행하면 스크립트 폴더를 `sys.path` 맨 앞에 넣지 않습니다. 출처를 모르는 폴더의 파일을 다룰 때 내 의도와 다른 모듈이 import되는 것을 막는 데 씁니다. 입문 단계에서는 "이런 옵션이 있다" 정도만 알아 둡니다.
:::

### 함정: 내 파일 이름이 표준 모듈과 겹칠 때

`random` 모듈을 배우는 날, 연습 파일 이름을 `random.py`로 짓는 일이 아주 흔합니다. 실습 폴더 `C:\py-practice\shadow`에 두 파일을 만들어 재현해 봅니다.

```python
# random.py  (일부러 표준 모듈과 같은 이름으로 만든 내 파일)
print("내가 만든 random.py가 실행되었습니다")
```

```python
# lucky_draw.py
import random

winner = random.choice(["김하나", "이두리", "박세찬"])
print("당첨:", winner)
```

`python lucky_draw.py`로 실행합니다.

```text
내가 만든 random.py가 실행되었습니다
Traceback (most recent call last):
  File "C:\py-practice\shadow\lucky_draw.py", line 4, in <module>
    winner = random.choice(["김하나", "이두리", "박세찬"])
             ^^^^^^^^^^^^^
AttributeError: module 'random' has no attribute 'choice' (consider renaming 'C:\py-practice\shadow\random.py' since it has the same name as the standard library module named 'random' and prevents importing that standard library module)
```

- 첫 줄이 증거입니다. `import random`이 표준 모듈이 아니라 **내 `random.py`** 를 실행했습니다. `sys.path`의 0번(스크립트 폴더)을 먼저 찾기 때문입니다.
- 내 `random.py`에는 `choice`가 없으니 `AttributeError`(속성 오류)가 났습니다.
- 괄호 안의 안내는 **Python 3.13에서 새로 생긴** 친절한 메시지입니다. "`C:\py-practice\shadow\random.py`가 표준 라이브러리 모듈 random과 이름이 같아서 표준 모듈을 import하지 못하게 막고 있으니 이름을 바꾸는 것을 고려하라"는 뜻입니다. 3.12 이하에서는 `AttributeError: module 'random' has no attribute 'choice'`까지만 나와서 원인을 찾기가 훨씬 어려웠습니다.

어떤 파일이 import됐는지는 `__file__`로 확인합니다.

```python
# check_random.py
import random

print(random.__file__)
```

```text
내가 만든 random.py가 실행되었습니다
C:\py-practice\shadow\random.py
```

표준 모듈이라면 `...\Lib\random.py`가 나와야 합니다.

**해결**: 내 파일 이름을 `random_practice.py`, `lucky_draw_test.py`처럼 **표준 모듈과 겹치지 않게** 바꿉니다. 그리고 같은 폴더의 `__pycache__\random.cpython-313.pyc`가 남아 있다면 함께 지웁니다. 이름을 바꾸고 다른 폴더에서 실행하면 정상 동작합니다.

```python
# lucky_draw.py  (random.py가 없는 폴더에서)
import random

random.seed(7)
winner = random.choice(["김하나", "이두리", "박세찬"])
print("당첨:", winner)
```

```text
당첨: 이두리
```

`random.seed(7)`로 난수의 시작점을 고정했기 때문에 이 결과는 3.13에서 실행할 때마다 같습니다. `seed`를 빼면 실행할 때마다 당첨자가 달라집니다([표준 라이브러리 투어](./03-stdlib-tour)).

::: warning 이름이 자주 겹치는 표준 모듈
`random.py`, `json.py`, `math.py`, `csv.py`, `email.py`, `test.py`, `string.py`, `time.py`, `datetime.py`, `logging.py`, `turtle.py`, `queue.py`, `code.py`, `types.py`, `copy.py`, `select.py`, `socket.py`, `calendar.py`

이런 이름으로 연습 파일을 만들지 않습니다. 겹치는지 모르겠다면 REPL에서 `import 이름`을 해 보고 오류가 나지 않으면(이미 있는 모듈이면) 다른 이름을 고릅니다. 외부 패키지 이름(`requests.py`, `pandas.py`)도 마찬가지로 피합니다.
:::

## 자주 하는 실수

### 실수 1: 모듈 이름 오타 · 다른 폴더에서 실행

```python
# typo_module.py
import cafe_util
```

```text
Traceback (most recent call last):
  File "C:\py-practice\typo_module.py", line 2, in <module>
    import cafe_util
ModuleNotFoundError: No module named 'cafe_util'
```

- **원인**: `sys.path`의 어느 폴더에서도 `cafe_util.py`를 찾지 못했습니다. 이름 오타(`cafe_utils`)가 가장 흔하고, 모듈 파일이 **다른 폴더**에 있는 경우, 외부 패키지를 **설치하지 않았거나 다른 가상 환경에 설치한** 경우도 같은 오류가 납니다.
- **해결**: 파일 이름과 위치를 확인합니다. 내 모듈은 실행하는 스크립트와 같은 폴더에 두거나 [패키지](./02-main-package)로 묶습니다. 외부 패키지라면 [pip와 venv](./06-pip-venv)를 봅니다.

### 실수 2: from import로 없는 이름 가져오기

```python
# typo_name.py
from cafe_utils import price_with_vat
```

```text
Traceback (most recent call last):
  File "C:\py-practice\typo_name.py", line 2, in <module>
    from cafe_utils import price_with_vat
ImportError: cannot import name 'price_with_vat' from 'cafe_utils' (C:\py-practice\cafe_utils.py). Did you mean: 'price_with_tax'?
```

- **원인**: 모듈은 찾았지만(`ModuleNotFoundError`가 아님) 그 안에 `price_with_vat`라는 이름이 없습니다. 3.13은 비슷한 이름(`price_with_tax`)을 제안해 줍니다.
- **해결**: 이름을 고칩니다. 모듈에 무엇이 있는지 모르면 `dir(모듈)`로 확인합니다.

### 실수 3: import 모듈 후 모듈 이름 없이 쓰기

```python
# no_prefix.py
import cafe_utils

print(format_won(1000))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\no_prefix.py", line 4, in <module>
    print(format_won(1000))
          ^^^^^^^^^^
NameError: name 'format_won' is not defined
```

- **원인**: `import cafe_utils`는 `cafe_utils`라는 **이름 하나**만 만듭니다. 그 안의 `format_won`은 `cafe_utils.format_won`으로만 접근할 수 있습니다.
- **해결**: `cafe_utils.format_won(1000)`으로 쓰거나, `from cafe_utils import format_won`으로 가져옵니다.

### 실수 4: 표준 모듈 이름으로 파일 만들기

```python
# json.py
print("이 파일 때문에 표준 json 모듈을 못 씁니다")
```

```python
# save_menu.py
import json

print(json.dumps({"menu": "라떼"}, ensure_ascii=False))
```

```text
이 파일 때문에 표준 json 모듈을 못 씁니다
Traceback (most recent call last):
  File "C:\py-practice\ex4\save_menu.py", line 4, in <module>
    print(json.dumps({"menu": "라떼"}, ensure_ascii=False))
          ^^^^^^^^^^
AttributeError: module 'json' has no attribute 'dumps' (consider renaming 'C:\py-practice\ex4\json.py' since it has the same name as the standard library module named 'json' and prevents importing that standard library module)
```

- **원인**: 같은 폴더의 `json.py`가 표준 `json` 모듈을 가렸습니다(위의 `random.py` 함정과 같음).
- **해결**: `json.py`를 `json_practice.py` 같은 이름으로 바꾸고 `__pycache__`의 `json.*.pyc`도 지웁니다.

### 실수 5: 두 모듈이 서로를 import하기(순환 import)

```python
# menu.py
from order import make_order

PRICES = {"라떼": 5000}
```

```python
# order.py
from menu import PRICES

def make_order(name):
    return PRICES[name]
```

```python
# run_circ.py
import menu
```

```text
Traceback (most recent call last):
  File "C:\py-practice\circ\run_circ.py", line 2, in <module>
    import menu
  File "C:\py-practice\circ\menu.py", line 2, in <module>
    from order import make_order
  File "C:\py-practice\circ\order.py", line 2, in <module>
    from menu import PRICES
ImportError: cannot import name 'PRICES' from 'menu' (consider renaming 'C:\\py-practice\\circ\\menu.py' if it has the same name as a library you intended to import)
```

- **원인**: `menu`를 실행하다가 2번 줄에서 `order`를 import하고, `order`는 다시 `menu`에서 `PRICES`를 가져오려 합니다. 그런데 `menu`는 아직 2번 줄에서 멈춰 있어서 `PRICES`(4번 줄)가 **아직 만들어지지 않았습니다.** 이렇게 두 모듈이 서로를 import하는 것을 **순환 import(circular import)** 라고 합니다. 3.13의 괄호 안 안내는 이름 겹침을 의심하라고 하지만, 이 경우의 진짜 원인은 순환입니다. 트레이스백에 두 파일이 **서로를 번갈아** 부르는 모양이 보이면 순환 import를 의심합니다.
- **해결**: 두 모듈이 함께 쓰는 것(`PRICES`)을 세 번째 모듈(예: `data.py`)로 옮겨, 의존 방향이 한쪽으로만 흐르게 합니다.

## 직접 해 보기

### 문제 1 ⭐ 내 모듈 만들기

`shop_math.py`에 `discount(price, rate)`(할인한 정수 가격)와 `split_bill(total, people)`(몫과 나머지)를 만들고, 같은 폴더의 `use_shop_math.py`에서 `import shop_math`로 불러 `discount(5000, 0.2)`와 `split_bill(25000, 3)`을 출력하세요.

::: details 정답 보기
```python
# shop_math.py
def discount(price, rate):
    """rate 비율만큼 할인한 정수 가격"""
    return int(price * (1 - rate))


def split_bill(total, people):
    """총액을 people명이 나눈 몫과 나머지"""
    return divmod(total, people)
```

```python
# use_shop_math.py
import shop_math

print(shop_math.discount(5000, 0.2))
print(shop_math.split_bill(25000, 3))
```

```text
4000
(8333, 1)
```

`divmod(a, b)`는 몫과 나머지를 튜플로 돌려주는 내장 함수입니다.
:::

### 문제 2 ⭐ from import와 as

문제 1의 `shop_math`에서 `discount`는 `dc`라는 별칭으로, `split_bill`은 그대로 가져와 `dc(4500, 0.1)`과 `split_bill(10000, 3)`의 결과를 한 줄에 출력하세요.

::: details 정답 보기
```python
# use_from.py
from shop_math import discount as dc, split_bill

share, rest = split_bill(10000, 3)
print(dc(4500, 0.1), share, rest)
```

```text
4050 3333 1
```

한 줄의 `from ... import`에서 이름마다 별칭을 따로 붙일 수 있습니다.
:::

### 문제 3 ⭐⭐ 공개 이름만 보기

`members.py`에 `MEMBERS` 딕셔너리, 밑줄로 시작하는 `_ADMIN_PASSWORD_HINT`, 함수 `grade_of(name)`을 만드세요. 다른 파일에서 import한 뒤 `dir()`로 밑줄로 시작하지 않는 이름만 출력하고, `grade_of`로 등급을 확인합니다.

::: details 정답 보기
```python
# members.py
MEMBERS = {"김하나": "VIP", "이두리": "일반"}
_ADMIN_PASSWORD_HINT = "내부용"


def grade_of(name):
    return MEMBERS.get(name, "비회원")
```

```python
# ex3_dir.py
import members

public = [n for n in dir(members) if not n.startswith("_")]
print("공개 이름:", public)
print(members.grade_of("김하나"), members.grade_of("박세찬"))
```

```text
공개 이름: ['MEMBERS', 'grade_of']
VIP 비회원
```

밑줄로 시작하는 이름은 "모듈 내부용"이라는 관례이고, `from members import *`로도 가져오지 않습니다. 다만 `members._ADMIN_PASSWORD_HINT`처럼 직접 접근하는 것은 막지 못합니다. 진짜 비밀번호는 코드에 적지 말고 환경 변수로 읽습니다([표준 라이브러리 투어](./03-stdlib-tour)의 `os.environ`).
:::

### 문제 4 ⭐⭐ 이름 겹침 진단하기

빈 폴더에 `json.py`와 `save_menu.py`(`import json` 후 `json.dumps` 사용)를 만들어 오류를 재현한 뒤, 트레이스백의 어느 부분이 원인을 알려 주는지 찾고, 고치는 방법 두 가지를 적어 보세요.

::: details 정답 보기
재현 결과는 "자주 하는 실수 4"와 같습니다.

- 원인을 알려 주는 부분: 첫 줄 "이 파일 때문에 표준 json 모듈을 못 씁니다"(내 파일이 실행됨)와, 3.13의 괄호 안 안내 `consider renaming '...\json.py' since it has the same name as the standard library module named 'json'`입니다. 3.12 이하라면 `print(json.__file__)`로 직접 확인합니다.
- 고치는 법 1: `json.py`의 이름을 `json_practice.py` 등으로 바꾸고 `__pycache__`의 `json.*.pyc`를 지웁니다.
- 고치는 법 2: 연습 파일을 서로 다른 폴더에 두어 `save_menu.py`의 폴더에 `json.py`가 없게 합니다.
:::

### 문제 5 ⭐⭐⭐ 순환 import 고치기

"자주 하는 실수 5"의 `menu.py` · `order.py`를 고쳐 `run_circ.py`가 `make_order("라떼")`의 결과 5000을 출력하게 하세요. 공통 데이터를 새 모듈로 옮기는 방법을 씁니다.

::: details 정답 보기
```python
# data.py
PRICES = {"라떼": 5000}
```

```python
# order.py
from data import PRICES

def make_order(name):
    return PRICES[name]
```

```python
# menu.py
from data import PRICES
from order import make_order
```

```python
# run_circ.py
import menu

print(menu.make_order("라떼"))
print(menu.PRICES)
```

실행 결과입니다.

```text
5000
{'라떼': 5000}
```

이제 `menu → order → data`, `menu → data`처럼 의존 방향이 한쪽으로만 흐르고, `data`는 아무것도 import하지 않으므로 순환이 사라졌습니다.
:::

## 확인 퀴즈

**1.** `import cafe_utils`와 `from cafe_utils import format_won`의 차이는?

::: details 정답
`import cafe_utils`는 모듈 이름 하나를 만들어 `cafe_utils.format_won()`처럼 점을 붙여 씁니다. `from ... import format_won`은 `format_won`이라는 이름을 직접 가져와 `format_won()`으로 씁니다. 두 경우 모두 모듈 파일 전체가 실행됩니다.
:::

**2.** 같은 모듈을 여러 번 import하면 모듈 코드는 몇 번 실행되나요?

::: details 정답
처음 한 번만 실행됩니다. 실행된 모듈은 `sys.modules`에 저장되고, 다음 import부터는 저장된 모듈 객체를 그대로 씁니다.
:::

**3.** 연습 폴더에 `random.py`를 만든 뒤 다른 파일에서 `random.randint()`를 쓰면 어떻게 되고, 왜 그런가요?

::: details 정답
`AttributeError: module 'random' has no attribute 'randint'`가 납니다. `sys.path`의 0번이 스크립트 폴더라서 표준 `random` 대신 내 `random.py`가 import되기 때문입니다. 파일 이름을 바꾸고 `__pycache__`의 캐시도 지웁니다.
:::

**4.** `from 모듈 import *`를 피해야 하는 이유 두 가지는?

::: details 정답
(1) 어떤 이름이 어디서 왔는지 코드만 보고 알 수 없습니다. (2) 내 이름과 모듈의 이름이 오류 없이 서로 덮어써질 수 있습니다.
:::

**5.** `ModuleNotFoundError`와 `ImportError: cannot import name ...`은 어떻게 다른가요?

::: details 정답
`ModuleNotFoundError`는 모듈(파일) 자체를 찾지 못한 것이고, `ImportError: cannot import name`은 모듈은 찾았지만 그 안에 요청한 이름이 없거나(오타) 순환 import로 아직 만들어지지 않은 것입니다. (`ModuleNotFoundError`는 `ImportError`의 자식입니다.)
:::

## 정리

- `.py` 파일 하나가 모듈이고, `import 모듈` → `모듈.이름`, `from 모듈 import 이름` → `이름`으로 씁니다. `as`로 별칭을 붙이고, `import *`는 피합니다.
- import는 처음 한 번만 모듈을 실행해 `sys.modules`에 저장하며, 내 모듈은 `__pycache__`에 `.pyc` 캐시가 생깁니다.
- 파이썬은 `sys.path`를 앞에서부터 찾습니다. 0번은 실행한 스크립트의 폴더, 그 뒤가 표준 라이브러리와 `site-packages`입니다.
- 그래서 `random.py` · `json.py`처럼 표준 모듈과 같은 이름의 내 파일은 표준 모듈을 가립니다. 3.13은 이 경우 이름을 바꾸라고 안내해 줍니다.
- `ModuleNotFoundError`는 파일을 못 찾음, `ImportError: cannot import name`은 이름이 없거나 순환 import입니다.

## 다음 단계

모듈을 import하면 최상위 코드가 실행된다는 것을 보았습니다. 그렇다면 "직접 실행할 때만 동작하고, import할 때는 동작하지 않는 코드"는 어떻게 만들까요? 그리고 모듈이 많아지면 폴더로 묶는 **패키지**는 어떻게 만들까요? → [실행 진입점(main 검사)과 패키지 구조](./02-main-package)
