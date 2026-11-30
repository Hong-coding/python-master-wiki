---
title: 'logging: print 대신 로그 남기기'
---

# logging: print 대신 로그 남기기

<LessonMeta level="초급" :minutes="40" prev="re 모듈로 패턴을 찾고 · 바꾸고 · 나누며 정규식 기초를 익혔습니다." />

## 이번에 배울 것

- **로그(log)** 가 무엇이고, 왜 `print()` 대신 `logging`을 쓰는지
- 다섯 가지 **로그 수준**: DEBUG · INFO · WARNING · ERROR · CRITICAL
- `logging.basicConfig()`로 수준 · 형식 · 파일을 한 번에 설정하기(그리고 한 번만 동작한다는 함정)
- **형식 문자열**: 시각 · 수준 · 로거 이름 · 줄 번호 넣기
- 로그를 **파일**에 남기기(`encoding="utf-8"` 꼭 넣기)
- 모듈마다 `logger = logging.getLogger(__name__)`을 쓰는 이유와 로거 이름 계층
- **핸들러**로 화면과 파일에 서로 다른 수준 · 형식으로 남기기
- 예외를 트레이스백과 함께 남기는 `logger.exception()`
- `%s` 인수 방식을 쓰는 이유, 로그에 비밀 값을 남기지 않기, 파일 크기 관리(RotatingFileHandler)

## 먼저 알아 둘 것

- `getLogger(__name__)`의 `__name__` → [실행 진입점과 패키지 구조](./02-main-package)
- 모듈과 import → [import와 모듈 만들기](./01-import)
- `try` / `except`와 `traceback` → [예외 처리](../part4-files-errors/01-exceptions)
- 파일 인코딩 cp949 함정 → [파일 읽기 · 쓰기](../part4-files-errors/03-file-io)

이 레슨의 출력에는 **실행한 시각**이 찍히는 예제가 있습니다. 그 부분은 실행할 때마다 다릅니다.

## 비유로 이해하기

**로그는 가게의 업무 일지**입니다.

`print()`로 상황을 확인하는 것은 계산원이 혼잣말을 하는 것과 같습니다. 옆에 있으면 들리지만, 퇴근하고 나면 아무 기록도 남지 않습니다. 밤사이 무슨 일이 있었는지 다음 날 아침에는 알 수 없습니다.

업무 일지에는 이런 것들이 적힙니다.

- **언제**: 2026-11-30 09:05
- **누가(어느 부서)**: 결제 담당(`payment` 모듈)
- **얼마나 중요한 일**: "참고" / "주의" / "문제 발생" / "영업 중단"
- **무슨 일**: 결제 서버 응답 없음

그리고 일지는 중요도에 따라 다르게 다룹니다. 사소한 메모(DEBUG)는 개발할 때만 보고, 문제 발생(ERROR)은 반드시 남겨 점장에게 보고합니다. `logging` 모듈은 이 일지를 체계적으로 쓰는 도구입니다.

## 개념 설명

### print 대신 logging을 쓰는 이유

| | `print()` | `logging` |
|---|---|---|
| 중요도 구분 | 없음 | DEBUG ~ CRITICAL 다섯 단계 |
| 끄고 켜기 | 코드에서 일일이 지우거나 주석 처리 | 설정 한 줄로 수준별로 켜고 끔 |
| 시각 · 위치 정보 | 직접 넣어야 함 | 형식 설정으로 자동 |
| 저장 위치 | 화면 | 화면 · 파일 · 여러 곳에 동시에 |
| 어느 모듈에서 났는지 | 알기 어려움 | 로거 이름으로 구별 |

간단한 스크립트의 결과 출력에는 `print()`가 맞습니다. 하지만 **프로그램이 어떻게 동작했는지 기록**(진행 상황, 경고, 오류)은 `logging`으로 남깁니다. 특히 사람이 화면을 보고 있지 않은 프로그램(예약 실행되는 배치 작업, 웹 서버)에서는 로그 파일이 유일한 단서입니다.

### 다섯 가지 로그 수준

```python
# log_first.py
import logging

logging.debug("디버그: 변수 값 확인")
logging.info("정보: 주문 처리 시작")
logging.warning("경고: 원두 재고가 5개 남았습니다")
logging.error("오류: 결제 서버 응답 없음")
logging.critical("치명: 데이터 파일이 손상되었습니다")
```

```text
WARNING:root:경고: 원두 재고가 5개 남았습니다
ERROR:root:오류: 결제 서버 응답 없음
CRITICAL:root:치명: 데이터 파일이 손상되었습니다
```

다섯 줄을 찍었는데 세 줄만 나왔습니다. 아무 설정도 하지 않으면 **WARNING 이상만** 보이기 때문입니다. 기본 형식은 `수준:로거이름:메시지`이고, 여기서 로거 이름 `root`는 "기본 로거"라는 뜻입니다. 로그는 **표준 오류(stderr)** 로 나갑니다.

| 수준 | 숫자 | 언제 쓰나요? | 예 |
|---|---|---|---|
| `DEBUG` | 10 | 개발 중 문제를 찾을 때 보는 자세한 정보 | 변수 값, 함수에 들어온 인수 |
| `INFO` | 20 | 정상적으로 진행되고 있다는 기록 | "주문 접수", "보고서 저장 완료" |
| `WARNING` | 30 | 지금은 괜찮지만 주의가 필요한 상황 | 재고 부족, 곧 만료될 설정 |
| `ERROR` | 40 | 기능 하나가 실패함 | 결제 실패, 파일 읽기 실패 |
| `CRITICAL` | 50 | 프로그램 전체를 계속할 수 없는 상황 | 데이터 손상, DB 연결 불가 |

```mermaid
flowchart LR
  d["DEBUG 10"] --> i["INFO 20"] --> w["WARNING 30"] --> e["ERROR 40"] --> c["CRITICAL 50"]
  lv["설정한 수준 = INFO"] -.->|"이 수준 이상만 기록"| i
```

로그 수준은 숫자로 순서가 정해져 있고, 설정한 수준 **이상**의 로그만 기록됩니다. 수준을 INFO로 정하면 DEBUG는 버리고 INFO · WARNING · ERROR · CRITICAL을 남깁니다. 개발할 때는 DEBUG로, 운영할 때는 INFO나 WARNING으로 올려 로그 양을 조절합니다.

### basicConfig: 수준 바꾸기

```python
# log_level.py
import logging

logging.basicConfig(level=logging.INFO)

logging.debug("디버그: 보이지 않음")
logging.info("정보: 주문 처리 시작")
logging.warning("경고: 원두 재고 부족")
```

```text
INFO:root:정보: 주문 처리 시작
WARNING:root:경고: 원두 재고 부족
```

`logging.basicConfig()`는 로그 설정을 한 번에 하는 함수입니다. `level=logging.INFO`로 INFO 이상을 보이게 했습니다. 수준은 `logging.INFO` 같은 상수로 씁니다(`"INFO"` 문자열도 받지만 오타를 잡기 위해 상수를 권합니다).

### 형식(format) 정하기

```python
# log_format.py
import logging

logging.basicConfig(
    level=logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)

logging.debug("재고 확인: 원두=%d개", 12)
logging.info("주문 접수: %s %d잔", "라떼", 2)
logging.warning("우유 재고 부족")
```

실행한 시각이 찍히므로 앞부분은 실행할 때마다 다릅니다.

```text
2026-11-30 17:12:33 [DEBUG] root: 재고 확인: 원두=12개
2026-11-30 17:12:33 [INFO] root: 주문 접수: 라떼 2잔
2026-11-30 17:12:33 [WARNING] root: 우유 재고 부족
```

`format`의 `%(이름)s` 자리에 로그 정보가 채워집니다.

| 형식 이름 | 들어가는 것 |
|---|---|
| `%(asctime)s` | 시각(`datefmt`로 모양 지정, [strftime 서식](./03-stdlib-tour)과 같음) |
| `%(levelname)s` | 수준 이름(`INFO` 등) |
| `%(name)s` | 로거 이름 |
| `%(message)s` | 메시지 |
| `%(filename)s`, `%(lineno)d` | 로그를 찍은 파일 이름, 줄 번호 |
| `%(funcName)s` | 로그를 찍은 함수 이름 |
| `%(module)s` | 모듈 이름 |

`%(levelname)-8s`처럼 쓰면 8칸에 왼쪽 정렬해서 줄을 맞춥니다.

```python
# log_format_more.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)-8s %(filename)s:%(lineno)d %(funcName)s() | %(message)s",
)

def close_store():
    logging.info("마감 정산을 시작합니다")

close_store()
logging.error("정산 실패")
```

```text
INFO     log_format_more.py:10 close_store() | 마감 정산을 시작합니다
ERROR    log_format_more.py:13 <module>() | 정산 실패
```

파일 이름과 줄 번호가 있으면 로그만 보고도 코드의 어느 줄에서 찍었는지 바로 찾아갈 수 있습니다. 함수 밖(모듈 최상위)에서 찍은 로그의 함수 이름은 `<module>`입니다.

#### 메시지에 값 넣기: %s 인수 방식

위 예제에서 `logging.info("주문 접수: %s %d잔", "라떼", 2)`처럼 **메시지 안에 `%s` · `%d` 자리를 두고 값을 뒤에 따로** 넘겼습니다. f-string(`f"주문 접수: {menu}"`)도 동작하지만, logging에서는 이 방식을 권합니다.

- 로그가 **실제로 기록될 때만** 문자열을 만듭니다. DEBUG 로그가 꺼져 있으면 값을 문자열로 바꾸는 비용을 아낍니다(자주 하는 실수 5에서 확인).
- 같은 모양의 메시지를 로그 수집 도구가 한 종류로 묶기 좋습니다.

`%s`는 아무 값(문자열로 바꿔 넣음), `%d`는 정수, `%r`은 `repr()` 모양, `%.2f`는 소수 둘째 자리입니다.

### 파일에 로그 남기기

```python
# log_file.py
import logging

logging.basicConfig(
    filename="cafe.log",
    encoding="utf-8",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logging.info("영업 시작")
logging.warning("원두 재고 부족 ☕")
print("화면에는 이 줄만 보입니다. 로그는 cafe.log에 저장됩니다.")
```

```text
화면에는 이 줄만 보입니다. 로그는 cafe.log에 저장됩니다.
```

`cafe.log`의 내용입니다(시각은 실행할 때마다 다름).

```text
2026-11-30 17:12:33,888 [INFO] 영업 시작
2026-11-30 17:12:33,889 [WARNING] 원두 재고 부족 ☕
```

- `filename`을 주면 화면 대신 그 파일에 씁니다. 기본은 **덧붙이기**(`"a"`) 모드라 실행할 때마다 로그가 쌓입니다. 매번 새로 쓰려면 `filemode="w"`를 줍니다.
- **`encoding="utf-8"`을 꼭 넣습니다**(이 인수는 3.9부터). 빠뜨렸을 때 무슨 일이 생기는지는 자주 하는 실수 3에서 재현합니다.
- `datefmt`를 주지 않으면 시각 뒤에 `,888`처럼 밀리초가 붙습니다.

### basicConfig는 한 번만 동작합니다

```python
# log_twice.py
import logging

logging.warning("먼저 로그를 한 줄 찍음")
logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
logging.info("이 줄은 보일까요?")
logging.warning("형식이 바뀌었을까요?")
```

```text
WARNING:root:먼저 로그를 한 줄 찍음
WARNING:root:형식이 바뀌었을까요?
```

`basicConfig`의 설정이 **아무것도 적용되지 않았습니다.** INFO는 안 보이고 형식도 그대로입니다. 이유는 이렇습니다.

- 설정 없이 `logging.warning()` 같은 함수를 처음 부르면, logging이 **기본 설정으로 `basicConfig()`를 자동 실행**합니다.
- `basicConfig()`는 기본 로거에 이미 설정(핸들러)이 있으면 **아무것도 하지 않습니다.**

그래서 **`basicConfig()`는 프로그램 시작 부분에서, 어떤 로그보다 먼저 한 번** 부릅니다. 이미 설정된 것을 덮어써야 한다면 `force=True`(3.8+)를 줍니다.

```python
# log_force.py
import logging

logging.basicConfig(level=logging.WARNING)
logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s", force=True)
logging.info("force=True로 설정을 다시 했습니다")
```

```text
INFO | force=True로 설정을 다시 했습니다
```

### getLogger(`__name__`): 모듈마다 로거 만들기

지금까지는 `logging.info()`처럼 **기본(root) 로거**에 바로 썼습니다. 여러 모듈로 된 프로그램에서는 모듈마다 **이름 붙은 로거**를 만들어 쓰는 것이 관례입니다.

```python
logger = logging.getLogger(__name__)
```

`__name__`은 [모듈 이름](./02-main-package)이므로, `payment.py`의 로거 이름은 `payment`, 패키지 안 `hanbit_cafe/order.py`라면 `hanbit_cafe.order`가 됩니다. 로그에 이 이름이 찍혀서 **어느 모듈에서 난 로그인지** 바로 알 수 있습니다.

같은 폴더(`app`)에 세 파일을 만듭니다.

```python
# app/payment.py
"""결제 모듈"""
import logging

logger = logging.getLogger(__name__)


def pay(amount):
    logger.debug("결제 요청 금액: %d", amount)
    if amount <= 0:
        logger.error("잘못된 결제 금액: %d", amount)
        return False
    logger.info("결제 완료: %d원", amount)
    return True
```

```python
# app/inventory.py
"""재고 모듈"""
import logging

logger = logging.getLogger(__name__)

STOCK = {"원두": 3}


def use(item, qty):
    left = STOCK[item] - qty
    if left < 5:
        logger.warning("%s 재고 부족: %d개 남음", item, left)
    STOCK[item] = left
```

```python
# app/main.py
"""프로그램 진입점: 로그 설정은 여기서만 한다"""
import logging

import inventory
import payment

logger = logging.getLogger(__name__)


def main():
    logging.basicConfig(
        level=logging.DEBUG,
        format="%(levelname)-7s %(name)-10s %(message)s",
    )
    logger.info("프로그램 시작")
    inventory.use("원두", 1)
    payment.pay(4500)
    payment.pay(0)
    logging.getLogger("payment").setLevel(logging.WARNING)
    logger.info("payment 로거의 수준을 WARNING으로 올렸습니다")
    payment.pay(5000)
    payment.pay(-1)


if __name__ == "__main__":
    main()
```

`app` 폴더에서 `python main.py`로 실행합니다.

```text
INFO    __main__   프로그램 시작
WARNING inventory  원두 재고 부족: 2개 남음
DEBUG   payment    결제 요청 금액: 4500
INFO    payment    결제 완료: 4500원
DEBUG   payment    결제 요청 금액: 0
ERROR   payment    잘못된 결제 금액: 0
INFO    __main__   payment 로거의 수준을 WARNING으로 올렸습니다
ERROR   payment    잘못된 결제 금액: -1
```

- 로거 이름 칸에 `__main__`, `inventory`, `payment`가 찍혀서 출처가 분명합니다. `main.py`는 직접 실행했으므로 `__name__`이 `__main__`입니다.
- **로그 설정(`basicConfig`)은 진입점(`main.py`)에서만** 했습니다. `payment.py`와 `inventory.py`는 로거를 만들어 쓰기만 하고 설정은 하지 않습니다. 모듈이 직접 설정하면 그 모듈을 가져다 쓰는 프로그램의 설정과 부딪치기 때문입니다.
- `logging.getLogger("payment").setLevel(logging.WARNING)`으로 **payment 모듈의 로그만** 수준을 올렸더니, 그 뒤의 `결제 요청 금액`(DEBUG)과 `결제 완료`(INFO)는 사라지고 ERROR만 남았습니다. 특정 모듈이 너무 시끄러울 때 이렇게 조절합니다.

```mermaid
flowchart TD
  root["root 로거<br/>basicConfig로 설정한 핸들러 · 형식"]
  root --- m["__main__"]
  root --- inv["inventory"]
  root --- pay["payment<br/>setLevel(WARNING)"]
  root --- pkg["hanbit_cafe"]
  pkg --- ord["hanbit_cafe.order"]
  m -->|"로그 전달"| root
  inv -->|"로그 전달"| root
  pay -->|"WARNING 이상만 전달"| root
  ord -->|"부모를 거쳐 전달"| root
```

로거는 이름의 점(`.`)을 기준으로 **부모-자식 계층**을 이룹니다. `hanbit_cafe.order`의 부모는 `hanbit_cafe`, 그 부모는 `root`입니다. 자식 로거가 남긴 로그는 부모 쪽으로 전달되어 최종적으로 root에 설정한 핸들러(화면 · 파일)로 기록됩니다. 그래서 진입점에서 root만 설정하면 모든 모듈의 로그가 한 곳에 모이고, 필요한 로거만 `setLevel`로 따로 조절할 수 있습니다.

같은 이름으로 `getLogger()`를 여러 번 불러도 **항상 같은 로거 객체**를 돌려줍니다. 그래서 각 모듈 맨 위에서 한 번 만들어 두고 계속 씁니다.

### 핸들러: 화면과 파일에 다르게 남기기

`basicConfig`는 한 곳(화면 또는 파일)에 한 가지 형식으로 남기는 간단한 설정입니다. "화면에는 INFO 이상을 짧게, 파일에는 DEBUG까지 자세히"처럼 나누려면 **핸들러(handler)** 를 직접 붙입니다.

```python
# log_handlers.py
import logging

logger = logging.getLogger("cafe")
logger.setLevel(logging.DEBUG)

console = logging.StreamHandler()
console.setLevel(logging.INFO)
console.setFormatter(logging.Formatter("[%(levelname)s] %(message)s"))

file_handler = logging.FileHandler("cafe_debug.log", mode="w", encoding="utf-8")
file_handler.setLevel(logging.DEBUG)
file_handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s %(message)s"))

logger.addHandler(console)
logger.addHandler(file_handler)

logger.debug("파일에만 기록: 장바구니=%s", ["라떼", "쿠키"])
logger.info("화면과 파일 모두: 주문 접수")
logger.error("화면과 파일 모두: 프린터 연결 끊김")
```

화면 출력입니다.

```text
[INFO] 화면과 파일 모두: 주문 접수
[ERROR] 화면과 파일 모두: 프린터 연결 끊김
```

`cafe_debug.log`의 내용입니다(각 줄 앞의 시각은 실행할 때마다 다름).

```text
2026-11-30 17:12:35,317 DEBUG cafe 파일에만 기록: 장바구니=['라떼', '쿠키']
2026-11-30 17:12:35,318 INFO cafe 화면과 파일 모두: 주문 접수
2026-11-30 17:12:35,318 ERROR cafe 화면과 파일 모두: 프린터 연결 끊김
```

| 구성 요소 | 하는 일 |
|---|---|
| **로거(Logger)** | 코드가 로그를 남기는 창구. `logger.info(...)` |
| **핸들러(Handler)** | 로그를 **어디로** 보낼지. `StreamHandler`(화면), `FileHandler`(파일) 등 |
| **포매터(Formatter)** | 로그를 **어떤 모양으로** 쓸지 |
| **수준(Level)** | 로거와 핸들러 각각에 둘 수 있는 거름망 |

로그는 먼저 **로거의 수준**(여기서는 DEBUG)을 통과해야 하고, 그다음 **각 핸들러의 수준**을 통과한 곳에만 기록됩니다. DEBUG 로그는 로거는 통과했지만 화면 핸들러(INFO)에서 걸러졌습니다.

::: tip 설정이 복잡해지면
핸들러가 많아지면 코드 대신 딕셔너리로 설정을 적는 `logging.config.dictConfig()`를 쓰기도 합니다. 웹 프레임워크와 큰 프로젝트에서 자주 보게 됩니다. 입문 단계에서는 `basicConfig`와 위의 핸들러 방식이면 충분합니다.
:::

### logger.exception: 예외를 트레이스백과 함께

[예외 처리 레슨](../part4-files-errors/01-exceptions)에서 `traceback.print_exc()`로 트레이스백을 남겼습니다. logging에서는 `except` 블록 안에서 `logger.exception()`을 쓰면 **ERROR 수준 로그 + 트레이스백**이 함께 기록됩니다.

```python
# log_exception.py
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

def parse_price(text):
    try:
        return int(text)
    except ValueError:
        logger.exception("가격을 숫자로 바꾸지 못했습니다: %r", text)
        return 0

print("결과:", parse_price("오천"))
```

```text
ERROR 가격을 숫자로 바꾸지 못했습니다: '오천'
Traceback (most recent call last):
  File "C:\py-practice\log_exception.py", line 9, in parse_price
    return int(text)
ValueError: invalid literal for int() with base 10: '오천'
결과: 0
```

프로그램은 멈추지 않고 0을 돌려주었지만, 로그에는 원인을 찾을 수 있는 트레이스백이 남았습니다. "사용자에게는 짧은 안내, 로그에는 자세한 원인"을 만드는 가장 좋은 방법입니다. `logger.exception()`은 **`except` 블록 안에서만** 씁니다. 다른 수준으로 트레이스백을 남기려면 `logger.warning("...", exc_info=True)`처럼 씁니다.

### 로그 파일 크기 관리: RotatingFileHandler

로그 파일은 계속 커집니다. `logging.handlers` 모듈의 `RotatingFileHandler`는 파일이 정해진 크기를 넘으면 `.1`, `.2`… 이름으로 밀어내고 새 파일에 씁니다.

```python
# log_rotate.py
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path

handler = RotatingFileHandler("rotate.log", maxBytes=200, backupCount=2, encoding="utf-8")
logger = logging.getLogger("rotate_demo")
logger.setLevel(logging.INFO)
logger.addHandler(handler)

for i in range(1, 21):
    logger.info("주문 %02d번 처리 완료 - 한빛 카페", i)
handler.close()

for p in sorted(Path(".").glob("rotate.log*")):
    print(p.name, p.stat().st_size, "바이트")
```

```text
rotate.log 220 바이트
rotate.log.1 220 바이트
rotate.log.2 220 바이트
```

- `maxBytes=200`: 파일이 200바이트를 넘으려 하면 교체합니다(실습용으로 아주 작게 잡았습니다. 실무에서는 `10 * 1024 * 1024`(10MB) 같은 값을 씁니다).
- `backupCount=2`: 옛 파일을 2개까지만 남기고 더 오래된 것은 지웁니다. 그래서 20줄을 썼지만 최근 기록만 세 파일에 남았습니다.
- 날짜별로 나누려면 `TimedRotatingFileHandler`를 씁니다.

::: danger 로그에 비밀 값 · 개인정보를 남기지 마세요
로그 파일은 여러 사람이 보고, 오래 보관되며, 다른 시스템으로 복사되기도 합니다. 비밀번호 · API 키 · 토큰 · 카드 번호 · 주민등록번호를 **로그에 그대로 남기면 안 됩니다.** 전화번호 · 이메일 같은 개인정보도 [정규식 레슨](./04-re-basics)의 마스킹처럼 일부를 가려서 남깁니다. 특히 `logger.debug("요청 내용: %s", request_data)`처럼 데이터를 통째로 찍는 코드가 비밀 값을 함께 흘리기 쉬우니 주의합니다.
:::

## 자주 하는 실수

### 실수 1: INFO · DEBUG 로그가 안 보임

- **증상**: `logging.info("...")`를 썼는데 아무것도 출력되지 않습니다.
- **원인**: 기본 수준이 WARNING이라 INFO · DEBUG는 버려집니다.
- **해결**: 프로그램 시작 부분에서 `logging.basicConfig(level=logging.INFO)`(또는 `DEBUG`)를 부릅니다.

### 실수 2: basicConfig가 적용되지 않음

- **증상**: `basicConfig`로 수준과 형식을 정했는데 바뀌지 않습니다(위 `log_twice.py`).
- **원인**: `basicConfig`보다 먼저 로그 함수가 불려서 기본 설정이 이미 만들어졌거나, 다른 모듈(또는 라이브러리)이 먼저 `basicConfig`를 불렀습니다. `basicConfig`는 이미 설정이 있으면 아무것도 하지 않습니다.
- **해결**: 진입점의 `main()` 맨 앞에서 한 번만 부릅니다. 꼭 다시 설정해야 하면 `force=True`를 줍니다. 모듈 파일에서는 `basicConfig`를 부르지 않습니다.

### 실수 3: 로그 파일에 encoding을 빠뜨림

```python
# log_encoding_bad.py
import logging

logging.basicConfig(filename="bad.log", level=logging.INFO)
logging.info("오늘의 이벤트 ☕ 1+1")
print("프로그램은 계속 실행됩니다")
```

```text
프로그램은 계속 실행됩니다
```

오류 없이 끝났지만 파일을 확인해 봅니다.

```python
# read_bad_log.py
from pathlib import Path

data = Path("bad.log").read_bytes()
print(data)
print("cp949로 읽으면:", data.decode("cp949"), end="")
try:
    data.decode("utf-8")
except UnicodeDecodeError as e:
    print("utf-8로 읽으면:", e)
```

```text
b'INFO:root:\xbf\xc0\xb4\xc3\xc0\xc7 \xc0\xcc\xba\xa5\xc6\xae \\u2615 1+1\r\n'
cp949로 읽으면: INFO:root:오늘의 이벤트 \u2615 1+1
utf-8로 읽으면: 'utf-8' codec can't decode byte 0xbf in position 10: invalid start byte
```

- **원인**: `encoding`을 주지 않으면 로그 파일도 운영체제 기본 인코딩(한국어 Windows + Python 3.14 이하는 cp949)으로 저장됩니다. 한글은 cp949로 저장되어 UTF-8 편집기나 로그 수집 도구에서 깨져 보이고, cp949에 없는 ☕는 `\u2615`라는 글자로 바뀌어 저장됐습니다(logging의 파일 핸들러는 기본적으로 인코딩할 수 없는 글자를 이렇게 바꿔 씁니다). **오류가 나지 않아서 더 늦게 발견됩니다.**
- **해결**: `basicConfig(filename=..., encoding="utf-8")`, `FileHandler(..., encoding="utf-8")`처럼 항상 인코딩을 적습니다. Python 3.15부터는 기본값이 UTF-8로 바뀌었지만([파일 읽기 · 쓰기](../part4-files-errors/03-file-io)), 이전 버전을 위해 명시합니다.

### 실수 4: %s 자리와 인수 개수가 다름

```python
# log_args_bad.py
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logging.info("주문: %s %d잔", "라떼")
print("프로그램은 계속 실행됩니다")
```

```text
--- Logging error ---
Traceback (most recent call last):
  File "C:\Python313\Lib\logging\__init__.py", line 1150, in emit
    msg = self.format(record)
  File "C:\Python313\Lib\logging\__init__.py", line 998, in format
    return fmt.format(record)
           ~~~~~~~~~~^^^^^^^^
  File "C:\Python313\Lib\logging\__init__.py", line 711, in format
    record.message = record.getMessage()
                     ~~~~~~~~~~~~~~~~~^^
  File "C:\Python313\Lib\logging\__init__.py", line 400, in getMessage
    msg = msg % self.args
          ~~~~^~~~~~~~~~~
TypeError: not enough arguments for format string
Call stack:
  File "C:\py-practice\log_args_bad.py", line 5, in <module>
    logging.info("주문: %s %d잔", "라떼")
Message: '주문: %s %d잔'
Arguments: ('라떼',)
프로그램은 계속 실행됩니다
```

- **원인**: 자리는 `%s`, `%d` 두 개인데 값은 하나만 넘겼습니다. logging은 로그 기록 중의 오류로 프로그램을 멈추지 않도록 `--- Logging error ---`를 찍고 계속 진행합니다. 그 결과 **이 로그는 기록되지 않았습니다.**
- **해결**: `Call stack`의 내 파일 줄(5번 줄)과 `Message` · `Arguments`를 보고 자리 수와 값 수를 맞춥니다.

### 실수 5: 꺼진 DEBUG 로그에 f-string으로 비싼 계산

```python
# log_lazy.py
import logging

logging.basicConfig(level=logging.INFO)

class Expensive:
    def __str__(self):
        print("  (비싼 계산이 실행됨)")
        return "보고서"

print("1) f-string으로 DEBUG 로그:")
logging.debug(f"내용: {Expensive()}")
print("2) %s 인수로 DEBUG 로그:")
logging.debug("내용: %s", Expensive())
print("끝")
```

```text
1) f-string으로 DEBUG 로그:
  (비싼 계산이 실행됨)
2) %s 인수로 DEBUG 로그:
끝
```

- **원인**: 수준이 INFO라 두 DEBUG 로그 모두 기록되지 않습니다. 그런데 f-string은 `logging.debug()`를 **부르기 전에** 문자열을 먼저 만들기 때문에, 버려질 로그를 위해 비싼 변환(`__str__`)이 실행됐습니다. `%s` 방식은 기록할 때만 변환하므로 실행되지 않았습니다. (`class`와 `__str__`은 [Part 6](../part6-oop/04-dunder)에서 배웁니다. 여기서는 "문자열로 바꿀 때 실행되는 코드"로만 이해하면 됩니다.)
- **해결**: logging에는 `logger.debug("내용: %s", 값)`처럼 인수 방식을 씁니다. 반복문 안의 DEBUG 로그처럼 자주 불리는 곳에서 특히 차이가 큽니다.

### 실수 6: 함수 안에서 핸들러를 계속 추가

```python
# log_dup.py
import logging

def get_logger():
    logger = logging.getLogger("cafe")
    logger.addHandler(logging.StreamHandler())
    return logger

for i in range(3):
    get_logger().warning("주문 %d번", i + 1)
```

```text
주문 1번
주문 2번
주문 2번
주문 3번
주문 3번
주문 3번
```

- **원인**: `getLogger("cafe")`는 매번 **같은 로거**를 돌려주는데, 부를 때마다 핸들러를 하나씩 더 붙였습니다. 핸들러가 3개가 되자 같은 로그가 세 번 찍혔습니다.
- **해결**: 핸들러는 프로그램 시작 시 **한 번만** 붙입니다. 함수 안에서 붙여야 한다면 `if not logger.handlers:`로 이미 있는지 확인합니다.

```python
# log_dup_fix.py
import logging

def get_logger():
    logger = logging.getLogger("cafe")
    if not logger.handlers:
        logger.addHandler(logging.StreamHandler())
    return logger

for i in range(3):
    get_logger().warning("주문 %d번", i + 1)
```

```text
주문 1번
주문 2번
주문 3번
```

## 직접 해 보기

### 문제 1 ⭐ 재고 수준별 로그

`stock = {"원두": 2, "우유": 10, "시럽": 0}`을 확인해 0개면 ERROR("품절"), 5개 미만이면 WARNING("부족"), 아니면 INFO("충분")로 남기세요. 수준은 WARNING으로 설정하고 형식은 `수준: 메시지`입니다. 어떤 줄이 출력될지 먼저 예상해 보세요.

::: details 정답 보기
```python
# ex1_levels.py
import logging

logging.basicConfig(level=logging.WARNING, format="%(levelname)s: %(message)s")

stock = {"원두": 2, "우유": 10, "시럽": 0}
for item, qty in stock.items():
    if qty == 0:
        logging.error("%s 품절", item)
    elif qty < 5:
        logging.warning("%s 부족: %d개", item, qty)
    else:
        logging.info("%s 충분: %d개", item, qty)
```

```text
WARNING: 원두 부족: 2개
ERROR: 시럽 품절
```

우유의 INFO 로그는 수준(WARNING)보다 낮아서 기록되지 않았습니다. `level=logging.INFO`로 바꾸면 "INFO: 우유 충분: 10개"도 보입니다.
:::

### 문제 2 ⭐⭐ 주문 로그를 파일로

`[("아메리카노", 2), ("라떼", 0), ("모카", 1)]`을 처리하며 정상 주문은 INFO, 수량이 0 이하면 WARNING으로 `orders.log`에 남기세요. 실행할 때마다 새로 쓰고(`filemode="w"`), 형식은 `수준|메시지`, 인코딩은 UTF-8입니다. 마지막에 파일 내용을 출력합니다.

::: details 정답 보기
```python
# ex2_file.py
import logging
from pathlib import Path

logging.basicConfig(
    filename="orders.log",
    filemode="w",
    encoding="utf-8",
    level=logging.INFO,
    format="%(levelname)s|%(message)s",
)
for menu, qty in [("아메리카노", 2), ("라떼", 0), ("모카", 1)]:
    if qty <= 0:
        logging.warning("수량 오류: %s %d", menu, qty)
    else:
        logging.info("주문: %s %d잔", menu, qty)

logging.shutdown()
print(Path("orders.log").read_text(encoding="utf-8"), end="")
```

```text
INFO|주문: 아메리카노 2잔
WARNING|수량 오류: 라떼 0
INFO|주문: 모카 1잔
```

`logging.shutdown()`은 열린 로그 파일을 모두 닫고 내용을 디스크에 확실히 기록합니다. 프로그램이 끝날 때 자동으로 불리지만, 같은 프로그램 안에서 로그 파일을 바로 읽으려고 미리 불렀습니다.
:::

### 문제 3 ⭐⭐ 로그 파일 집계

문제 2에서 만든 `orders.log`를 읽어 수준별 로그 개수를 세세요.

::: details 정답 보기
```python
# ex3_count.py
from collections import Counter
from pathlib import Path

levels = Counter(line.split("|", 1)[0] for line in Path("orders.log").read_text(encoding="utf-8").splitlines())
print(dict(levels))
```

```text
{'INFO': 2, 'WARNING': 1}
```

로그 형식을 `수준|메시지`처럼 구분자로 정해 두면 나중에 분석하기 쉽습니다. `split("|", 1)`은 첫 번째 구분자에서만 나눠, 메시지 안에 `|`가 있어도 안전합니다.
:::

### 문제 4 ⭐⭐⭐ 예외를 로그로 남기기

`average(total, count)`가 0으로 나누면 `settle`이라는 이름의 로거로 예외를 트레이스백과 함께 남기고 `None`을 돌려주게 하세요. 형식은 `수준 로거이름: 메시지`입니다.

::: details 정답 보기
```python
# ex4_exception.py
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("settle")

def average(total, count):
    try:
        return total / count
    except ZeroDivisionError:
        logger.exception("평균 계산 실패: total=%s, count=%s", total, count)
        return None

print(average(15000, 3))
print(average(15000, 0))
```

```text
5000.0
ERROR settle: 평균 계산 실패: total=15000, count=0
Traceback (most recent call last):
  File "C:\py-practice\ex4_exception.py", line 9, in average
    return total / count
           ~~~~~~^~~~~~~
ZeroDivisionError: division by zero
None
```

로그 메시지에 원인을 짐작할 수 있는 값(`count=0`)을 함께 남겼기 때문에 트레이스백과 합쳐 원인을 바로 알 수 있습니다.
:::

### 문제 5 ⭐⭐⭐ 모듈 로거와 진입점 설정

이 레슨의 `app` 예제(`payment.py`, `inventory.py`, `main.py`)를 고쳐, 화면에는 INFO 이상을 `[수준] 로거이름: 메시지` 형식으로, `app.log` 파일에는 DEBUG까지 시각과 함께 UTF-8로 남기세요. 설정은 `main.py`에서만 합니다.

::: details 정답 보기
`payment.py`와 `inventory.py`는 그대로 두고 `main.py`의 설정 부분만 바꿉니다.

```python
# app/main.py
"""프로그램 진입점: 로그 설정은 여기서만 한다"""
import logging

import inventory
import payment

logger = logging.getLogger(__name__)


def setup_logging():
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)

    console = logging.StreamHandler()
    console.setLevel(logging.INFO)
    console.setFormatter(logging.Formatter("[%(levelname)s] %(name)s: %(message)s"))

    file_handler = logging.FileHandler("app.log", mode="w", encoding="utf-8")
    file_handler.setLevel(logging.DEBUG)
    file_handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s"))

    root.addHandler(console)
    root.addHandler(file_handler)


def main():
    setup_logging()
    logger.info("프로그램 시작")
    inventory.use("원두", 1)
    payment.pay(4500)
    payment.pay(0)


if __name__ == "__main__":
    main()
```

화면 출력입니다.

```text
[INFO] __main__: 프로그램 시작
[WARNING] inventory: 원두 재고 부족: 2개 남음
[INFO] payment: 결제 완료: 4500원
[ERROR] payment: 잘못된 결제 금액: 0
```

`app.log`에는 화면에 없는 DEBUG 줄(`결제 요청 금액: 4500`, `결제 요청 금액: 0`)까지 시각과 함께 6줄이 남습니다. `logging.getLogger()`처럼 이름 없이 부르면 root 로거를 돌려주며, root에 핸들러를 붙였기 때문에 모든 모듈 로거의 로그가 여기로 모입니다.
:::

## 확인 퀴즈

**1.** 아무 설정 없이 `logging.info("시작")`을 실행하면 왜 아무것도 안 보이나요?

::: details 정답
기본 로그 수준이 WARNING이라서 그보다 낮은 INFO는 기록되지 않습니다. `logging.basicConfig(level=logging.INFO)`로 수준을 낮춥니다.
:::

**2.** 다섯 로그 수준을 낮은 것부터 순서대로 말하고, "재고가 부족하지만 영업은 계속할 수 있음"은 어느 수준인가요?

::: details 정답
DEBUG → INFO → WARNING → ERROR → CRITICAL입니다. 재고 부족은 주의가 필요하지만 기능은 동작하므로 WARNING이 알맞습니다.
:::

**3.** 모듈마다 `logger = logging.getLogger(__name__)`을 쓰는 이유는?

::: details 정답
로그에 모듈 이름이 찍혀 출처를 알 수 있고, 모듈별로 수준을 따로 조절할 수 있습니다. 로거 이름이 패키지 구조를 따라 계층을 이루므로, 진입점에서 root만 설정해도 모든 모듈의 로그가 모입니다.
:::

**4.** `except` 블록에서 `logger.error()` 대신 `logger.exception()`을 쓰면 무엇이 다른가요?

::: details 정답
`logger.exception()`은 ERROR 수준 메시지와 함께 현재 처리 중인 예외의 트레이스백을 기록합니다. 원인을 찾는 데 필요한 정보가 함께 남습니다.
:::

**5.** logging에서 `f"주문: {menu}"` 대신 `"주문: %s", menu`를 권하는 이유는?

::: details 정답
인수 방식은 로그가 실제로 기록될 때만 문자열을 만들기 때문에, 꺼진 수준(DEBUG 등)의 로그에서 불필요한 변환 비용이 들지 않습니다. 같은 모양의 메시지를 묶어 분석하기도 좋습니다.
:::

## 정리

- 프로그램의 동작 기록은 `print` 대신 `logging`으로 남기고, DEBUG · INFO · WARNING · ERROR · CRITICAL 중 알맞은 수준을 고릅니다. 기본은 WARNING 이상만 보입니다.
- `basicConfig(level=..., format=..., filename=..., encoding="utf-8")`는 진입점에서 어떤 로그보다 먼저 한 번만 부릅니다(다시 하려면 `force=True`).
- 모듈에서는 `logger = logging.getLogger(__name__)`으로 로거만 만들어 쓰고, 설정은 진입점에서 합니다.
- 화면과 파일을 다르게 남기려면 `StreamHandler` · `FileHandler`에 수준과 `Formatter`를 따로 붙입니다.
- 예외는 `logger.exception()`으로 트레이스백과 함께 남기고, 메시지 값은 `%s` 인수 방식으로 넘기며, 비밀 값 · 개인정보는 남기지 않습니다.

## 다음 단계

지금까지는 파이썬에 기본으로 들어 있는 모듈만 썼습니다. 이제 다른 사람이 만든 수십만 개의 **외부 패키지**를 설치해 쓰는 법과, 프로젝트마다 패키지를 따로 관리하는 **가상 환경**을 배웁니다. → [pip와 가상 환경(venv), requirements.txt](./06-pip-venv)
