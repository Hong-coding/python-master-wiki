---
title: '웹 요청: requests · httpx로 API 쓰기'
---

# 웹 요청: requests · httpx로 API 쓰기

<LessonMeta level="실전" :minutes="50" prev="openpyxl로 서식이 갖춰진 엑셀 보고서를 만들었습니다." />

## 이번에 배울 것

환율, 날씨, 택배 조회, 사내 시스템의 주문 목록처럼 업무에 필요한 데이터는 점점 **웹 API**로 받게 됩니다. 이번 레슨에서는 파이썬 코드로 서버에 요청을 보내고 응답을 받아 쓰는 방법을 배웁니다.

- HTTP의 기초: 요청과 응답, 메서드(GET·POST 등), 상태 코드, 헤더, JSON 본문
- `requests`: `get`·`post`, 쿼리 매개변수(`params`), JSON 보내기(`json=`), `timeout`, `raise_for_status()`, `Session`
- `httpx`: `requests`와 거의 같은 동기 사용법, 그리고 `AsyncClient`로 여러 요청을 **동시에** 보내기
- 오류 처리: 연결 실패·시간 초과·4xx/5xx, 일시적 오류의 **재시도**(지수 백오프)
- API 키를 코드에 적지 않고 **환경 변수**로 넘기기

예제는 인터넷의 공개 서비스 대신 **내 PC에서 띄운 작은 실습 서버**에 요청합니다. 그래서 누가 실행해도 이 문서와 같은 결과가 나옵니다.

## 먼저 알아 둘 것

- 실습 폴더 `C:\py-practice`의 venv를 켜고 필요한 패키지를 설치합니다. `fastapi`와 `uvicorn`은 실습 서버용입니다.

::: code-group
```powershell [Windows]
cd C:\py-practice
.venv\Scripts\Activate.ps1
python -m pip install requests httpx fastapi uvicorn
```

```bash [macOS/Linux]
cd ~/py-practice
source .venv/bin/activate
python -m pip install requests httpx fastapi uvicorn
```
:::

- 이 문서는 **requests 2.34.2, httpx 0.29.0**(그리고 실습 서버용 FastAPI 0.165.0, uvicorn 0.55.0)에서 실행했습니다.
- `httpx`의 비동기 예제는 Part 8의 [asyncio 기초](../part8-advanced/04-asyncio-basics)와 [asyncio 실전](../part8-advanced/05-asyncio-practice)에서 배운 `async`/`await`, `asyncio.gather`를 씁니다.
- JSON은 Part 4의 [JSON 다루기](../part4-files-errors/06-json)에서 배웠습니다.

## 비유로 이해하기

웹 요청은 **카페 카운터에서 주문하는 것**과 같습니다.

- 손님(**클라이언트**, 내 파이썬 코드)이 카운터(**서버**)에 주문서(**요청**)를 냅니다.
- 주문서에는 "무엇을 하려는지"(**메서드**: 메뉴판 보기=GET, 주문하기=POST), "어디에"(**URL 경로**: `/menu`, `/orders`), "덧붙이는 말"(**헤더**: 회원 카드=API 키), "주문 내용"(**본문**: 카페라테 3잔)이 적혀 있습니다.
- 카운터는 결과와 함께 **번호표(상태 코드)** 를 돌려줍니다. 200번대는 "잘 처리됨", 400번대는 "손님 주문서가 잘못됨", 500번대는 "가게 사정으로 실패"입니다.
- 손님은 하염없이 기다리지 않고 "**3분 안에 안 나오면 취소**"(**타임아웃**)를 정해 둡니다. 주방이 잠깐 바쁘면(503) **조금 기다렸다 다시 주문**(**재시도**)합니다.

## 개념 설명

### HTTP 요청과 응답의 구조

```mermaid
sequenceDiagram
  participant C as 클라이언트(파이썬 코드)
  participant S as 서버(한빛 카페 API)
  C->>S: POST /orders  헤더 X-API-Key, Content-Type application/json  본문 menu_id 2, quantity 3
  S-->>C: 201 Created  헤더 Content-Type application/json  본문 order_id 1, total 15000
  C->>S: GET /menu/99
  S-->>C: 404 Not Found  본문 detail 메뉴가 없습니다
```

클라이언트가 요청을 보내면 서버가 응답을 하나 돌려줍니다. 요청과 응답은 모두 **첫 줄(메서드·경로 또는 상태 코드) + 헤더 + 본문**으로 이루어집니다.

| 부분 | 요청에서 | 응답에서 |
|---|---|---|
| 첫 줄 | 메서드 + 경로: `GET /menu?category=커피` | 상태 코드: `200 OK` |
| 헤더 | `X-API-Key`, `Content-Type`, `User-Agent` 등 | `Content-Type`, `Content-Length` 등 |
| 본문 | POST·PUT에서 보낼 데이터(보통 JSON) | 돌려받는 데이터(JSON, HTML 등) |

**메서드(method)** 는 요청의 목적입니다.

| 메서드 | 뜻 | 예 |
|---|---|---|
| `GET` | 조회. 본문 없이 보냄 | 메뉴 목록 보기 |
| `POST` | 새로 만들기 | 주문 넣기 |
| `PUT` / `PATCH` | 바꾸기(전체 / 일부) | 주문 수량 고치기 |
| `DELETE` | 지우기 | 주문 취소 |

**상태 코드(status code)** 는 세 자리 숫자이고 첫 자리로 큰 뜻을 압니다.

| 코드 | 이름 | 뜻 |
|---|---|---|
| 200 | OK | 성공 |
| 201 | Created | 새로 만들어짐(POST 성공) |
| 400 | Bad Request | 요청 형식이 잘못됨 |
| 401 | Unauthorized | 인증 실패(키가 없거나 틀림) |
| 403 | Forbidden | 인증은 됐지만 권한 없음 |
| 404 | Not Found | 그런 자원이 없음 |
| 422 | Unprocessable Content | 형식은 맞지만 내용 검사 실패(FastAPI가 자주 씀) |
| 429 | Too Many Requests | 너무 자주 요청함 |
| 500 | Internal Server Error | 서버 내부 오류 |
| 503 | Service Unavailable | 서버가 잠시 사용 불가 |

**URL의 구성.** `http://127.0.0.1:8765/menu?category=커피&max_price=4800`을 나누면 다음과 같습니다.

- `http://` 스킴(scheme, 통신 방식). 실제 서비스는 암호화된 `https://`를 씁니다.
- `127.0.0.1:8765` 호스트와 포트. `127.0.0.1`(또는 `localhost`)은 "내 PC 자신"을 뜻합니다.
- `/menu` 경로(path)
- `?category=커피&max_price=4800` 쿼리 문자열(query string). `이름=값`을 `&`로 잇습니다.

**JSON**은 API가 데이터를 주고받는 가장 흔한 형식입니다. 파이썬의 딕셔너리·리스트와 모양이 거의 같아서 `requests`와 `httpx`가 자동으로 바꿔 줍니다.

### 실습 서버 띄우기

요청을 보낼 서버를 먼저 띄웁니다. 아래 코드는 FastAPI로 만든 작은 한빛 카페 API입니다. FastAPI는 [05 레슨](./05-fastapi)에서 자세히 배우므로 지금은 **"이런 주소들이 있는 서버"** 정도로만 읽고 넘어가도 됩니다.

```python
# cafe_server.py
# 웹 요청 실습용 한빛 카페 API 서버입니다. (FastAPI는 05 레슨에서 자세히 배웁니다)
import asyncio
import os

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

app = FastAPI(title="한빛 카페 실습 서버")

MENU = [
    {"id": 1, "name": "아메리카노", "category": "커피", "price": 4500},
    {"id": 2, "name": "카페라테", "category": "커피", "price": 5000},
    {"id": 3, "name": "유자차", "category": "차", "price": 5000},
    {"id": 4, "name": "치즈케이크", "category": "디저트", "price": 6500},
]
ORDERS: list[dict] = []
flaky_calls = 0


class OrderIn(BaseModel):
    menu_id: int
    quantity: int = 1


@app.get("/menu")
def list_menu(category: str | None = None, max_price: int | None = None):
    items = MENU
    if category:
        items = [m for m in items if m["category"] == category]
    if max_price is not None:
        items = [m for m in items if m["price"] <= max_price]
    return items


@app.get("/menu/{menu_id}")
def get_menu(menu_id: int):
    for m in MENU:
        if m["id"] == menu_id:
            return m
    raise HTTPException(status_code=404, detail="메뉴가 없습니다")


@app.post("/orders", status_code=201)
def create_order(order: OrderIn, x_api_key: str | None = Header(default=None)):
    # 서버도 키를 코드에 적지 않고 환경 변수에서 읽습니다
    if x_api_key != os.environ.get("CAFE_SERVER_KEY"):
        raise HTTPException(status_code=401, detail="API 키가 올바르지 않습니다")
    menu = get_menu(order.menu_id)
    created = {"order_id": len(ORDERS) + 1, "menu": menu["name"],
               "quantity": order.quantity, "total": menu["price"] * order.quantity}
    ORDERS.append(created)
    return created


@app.get("/slow")
async def slow(seconds: float = 3):
    await asyncio.sleep(seconds)
    return {"waited": seconds}


@app.get("/flaky")
def flaky():
    # 처음 두 번은 503(잠시 사용 불가)을 돌려주는, 불안정한 서버 흉내
    global flaky_calls
    flaky_calls += 1
    if flaky_calls % 3 != 0:
        raise HTTPException(status_code=503, detail=f"잠시 후 다시 시도하세요({flaky_calls}번째 호출)")
    return {"ok": True, "calls": flaky_calls}
```

이 서버가 제공하는 주소입니다.

| 요청 | 하는 일 |
|---|---|
| `GET /menu` | 메뉴 목록. `?category=`, `?max_price=`로 거르기 |
| `GET /menu/{id}` | 메뉴 하나. 없으면 404 |
| `POST /orders` | 주문 만들기. `X-API-Key` 헤더가 맞아야 함, 성공하면 201 |
| `GET /slow?seconds=3` | 일부러 그 초만큼 늦게 응답(타임아웃 실습) |
| `GET /flaky` | 세 번에 두 번은 503으로 실패(재시도 실습) |

**터미널을 하나 더 열고** 서버를 띄웁니다. 서버는 꺼질 때까지 그 터미널을 차지하므로, 예제는 원래 터미널에서 실행합니다. 서버가 확인할 키를 환경 변수 `CAFE_SERVER_KEY`로 넘깁니다. `changeme`는 실습용 값입니다.

::: code-group
```powershell [Windows]
cd C:\py-practice
.venv\Scripts\Activate.ps1
$env:CAFE_SERVER_KEY = "changeme"
python -m uvicorn cafe_server:app --port 8765
```

```bash [macOS/Linux]
cd ~/py-practice
source .venv/bin/activate
export CAFE_SERVER_KEY=changeme
python -m uvicorn cafe_server:app --port 8765
```
:::

```text
INFO:     Started server process [27520]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8765 (Press CTRL+C to quit)
```

대괄호 안의 숫자는 프로세스 번호라 실행할 때마다 다릅니다. `cafe_server:app`은 "`cafe_server.py` 파일의 `app` 객체"라는 뜻입니다. 예제를 실행하면 이 터미널에 요청 기록이 한 줄씩 찍힙니다.

```text
INFO:     127.0.0.1:52612 - "GET /menu HTTP/1.1" 200 OK
INFO:     127.0.0.1:50642 - "GET /menu?category=%EC%BB%A4%ED%94%BC&max_price=4800 HTTP/1.1" 200 OK
INFO:     127.0.0.1:50644 - "GET /menu/99 HTTP/1.1" 404 Not Found
INFO:     127.0.0.1:50646 - "POST /orders HTTP/1.1" 201 Created
```

::: warning 실습이 끝나면 서버를 끕니다
서버 터미널에서 **Ctrl+C**를 누르면 꺼집니다. 켜 둔 채로 두면 8765 포트를 계속 차지해서, 다음에 같은 포트로 띄울 때 "이미 사용 중" 오류가 납니다.
:::

예제를 실행할 원래 터미널에도 **클라이언트가 쓸 키**를 환경 변수로 넣어 둡니다.

::: code-group
```powershell [Windows]
$env:CAFE_API_KEY = "changeme"
```

```bash [macOS/Linux]
export CAFE_API_KEY=changeme
```
:::

### requests: 첫 GET 요청

```python
# req1_get.py
import requests

BASE_URL = "http://127.0.0.1:8765"

resp = requests.get(f"{BASE_URL}/menu", timeout=5)
print("상태 코드:", resp.status_code, resp.reason)
print("Content-Type:", resp.headers["Content-Type"])
print("본문(글자):", resp.text[:60], "...")
data = resp.json()              # JSON 본문 → 파이썬 리스트/딕셔너리
print("자료형:", type(data).__name__, "/ 개수:", len(data))
for item in data:
    print(f"  {item['id']}. {item['name']} {item['price']:,}원")
```

```text
상태 코드: 200 OK
Content-Type: application/json
본문(글자): [{"id":1,"name":"아메리카노","category":"커피","price":4500},{"id": ...
자료형: list / 개수: 4
  1. 아메리카노 4,500원
  2. 카페라테 5,000원
  3. 유자차 5,000원
  4. 치즈케이크 6,500원
```

`requests.get()`이 돌려주는 **응답 객체(Response)** 에서 자주 쓰는 속성입니다.

| 속성·메서드 | 내용 |
|---|---|
| `status_code` | 상태 코드 숫자(`200`) |
| `reason` | 상태 문구(`'OK'`) |
| `ok` | 상태 코드가 400 미만이면 `True` |
| `headers` | 응답 헤더(대소문자 구별 없는 딕셔너리) |
| `text` | 본문을 문자열로 |
| `content` | 본문을 바이트로(이미지·파일 내려받기) |
| `json()` | 본문 JSON을 파이썬 객체로 |
| `url` | 실제로 요청한 최종 URL |

- `timeout=5`는 "5초 안에 응답이 없으면 포기"입니다. **requests는 기본값이 타임아웃 없음**이라서, 이것을 빼면 서버가 멈췄을 때 프로그램도 영원히 멈출 수 있습니다. 모든 요청에 `timeout`을 붙이는 습관을 들이세요.
- 응답 헤더 `Content-Type: application/json`은 "본문이 JSON"이라는 표시입니다. 그래서 `json()`을 부를 수 있습니다.

### 쿼리 매개변수와 경로 매개변수

```python
# req2_params.py
import requests

BASE_URL = "http://127.0.0.1:8765"

resp = requests.get(f"{BASE_URL}/menu", params={"category": "커피", "max_price": 4800}, timeout=5)
print("실제로 보낸 URL:", resp.url)
print(resp.json())

resp = requests.get(f"{BASE_URL}/menu/3", timeout=5)   # 경로에 id를 넣는 방식
print(resp.status_code, resp.json())

resp = requests.get(f"{BASE_URL}/menu/99", timeout=5)
print(resp.status_code, resp.json())
print("ok?", resp.ok)
```

```text
실제로 보낸 URL: http://127.0.0.1:8765/menu?category=%EC%BB%A4%ED%94%BC&max_price=4800
[{'id': 1, 'name': '아메리카노', 'category': '커피', 'price': 4500}]
200 {'id': 3, 'name': '유자차', 'category': '차', 'price': 5000}
404 {'detail': '메뉴가 없습니다'}
ok? False
```

- `params=` 딕셔너리를 주면 `requests`가 쿼리 문자열을 만들어 줍니다. 한글 `커피`가 `%EC%BB%A4%ED%94%BC`로 바뀐 것은 **URL 인코딩**(URL에 쓸 수 없는 글자를 `%16진수`로 바꾸는 것)입니다. 직접 f-string으로 `?category=커피`를 붙이지 말고 `params`를 쓰면 이런 변환과 `&`·공백 처리를 알아서 해 줍니다.
- `/menu/3`처럼 경로 자체에 값을 넣는 방식도 있습니다. "어떤 자원 하나"를 가리킬 때는 경로, "목록을 거르는 조건"은 쿼리로 쓰는 것이 일반적입니다.
- 404여도 **예외는 나지 않습니다.** `requests`는 응답을 받기만 하면 성공으로 칩니다. 상태 코드 확인은 내 몫입니다(다음다음 절의 `raise_for_status`).

### POST로 JSON 보내기와 헤더

```python
# req3_post.py
import os

import requests

BASE_URL = "http://127.0.0.1:8765"
API_KEY = os.environ["CAFE_API_KEY"]   # 키는 코드에 적지 않고 환경 변수에서 읽습니다

resp = requests.post(
    f"{BASE_URL}/orders",
    json={"menu_id": 2, "quantity": 3},      # 딕셔너리 → JSON 본문
    headers={"X-API-Key": API_KEY},
    timeout=5,
)
print(resp.status_code, resp.json())
print("보낸 Content-Type:", resp.request.headers["Content-Type"])
print("보낸 본문:", resp.request.body)

bad = requests.post(f"{BASE_URL}/orders", json={"menu_id": 2}, headers={"X-API-Key": "wrong"}, timeout=5)
print(bad.status_code, bad.json())

invalid = requests.post(f"{BASE_URL}/orders", json={"quantity": 1}, headers={"X-API-Key": API_KEY}, timeout=5)
print(invalid.status_code, invalid.json()["detail"][0]["msg"])
```

```text
201 {'order_id': 1, 'menu': '카페라테', 'quantity': 3, 'total': 15000}
보낸 Content-Type: application/json
보낸 본문: b'{"menu_id": 2, "quantity": 3}'
401 {'detail': 'API 키가 올바르지 않습니다'}
422 Field required
```

- `json=딕셔너리`를 주면 본문을 JSON으로 바꾸고 `Content-Type: application/json` 헤더도 붙여 줍니다. `resp.request`로 **실제로 보낸 요청**을 들여다볼 수 있어 디버깅에 좋습니다.
- `headers=`로 헤더를 덧붙입니다. API 키를 헤더로 보내는 방식은 서비스마다 다릅니다(`X-API-Key`, `Authorization: Bearer <토큰>` 등). 쓰려는 API의 문서를 확인하세요.
- 키가 틀리면 401, 필수 항목(`menu_id`)이 빠지면 422가 돌아옵니다. 422의 본문에는 무엇이 잘못됐는지 적혀 있습니다.
- `order_id`는 서버가 켜진 뒤 받은 주문 순서입니다. 서버를 다시 띄우면 1부터 다시 셉니다.

::: danger API 키를 코드에 적지 마세요
`API_KEY = "sk-live-..."`처럼 코드에 키를 적으면 Git 저장소, 메신저로 보낸 코드 조각, 화면 공유를 통해 그대로 새어 나갑니다. 키는 환경 변수(`os.environ["CAFE_API_KEY"]`)나 저장소에 올리지 않는 `.env` 파일로 넘기고, `.gitignore`에 `.env`를 넣으세요. 키가 새어 나갔다면 코드에서 지우는 것으로는 부족하고, 서비스 관리 화면에서 **키를 폐기하고 새로 발급**해야 합니다.
:::

### raise_for_status()로 오류를 예외로 바꾸기

```python
# req4_raise.py
import requests

BASE_URL = "http://127.0.0.1:8765"


def get_menu(menu_id: int) -> dict:
    resp = requests.get(f"{BASE_URL}/menu/{menu_id}", timeout=5)
    resp.raise_for_status()      # 4xx·5xx면 예외를 일으킵니다
    return resp.json()


print(get_menu(1))
try:
    get_menu(99)
except requests.HTTPError as e:
    print("HTTPError:", e)
    print("응답 본문:", e.response.json())
```

```text
{'id': 1, 'name': '아메리카노', 'category': '커피', 'price': 4500}
HTTPError: 404 Client Error: Not Found for url: http://127.0.0.1:8765/menu/99
응답 본문: {'detail': '메뉴가 없습니다'}
```

- `raise_for_status()`는 상태 코드가 400 이상이면 `requests.HTTPError`를 일으키고, 아니면 아무 일도 하지 않습니다.
- 함수 안에서 이렇게 해 두면 "404 응답의 JSON을 메뉴인 줄 알고 쓰는" 실수를 막을 수 있습니다. 오류 응답 본문은 예외의 `e.response`로 꺼냅니다.

### Session: 연결과 설정을 재사용하기

같은 서버에 여러 번 요청할 때는 `Session`을 씁니다.

```python
# req5_session.py
import os

import requests

BASE_URL = "http://127.0.0.1:8765"

with requests.Session() as session:
    # 세션에 한 번 넣은 헤더는 이후 모든 요청에 붙습니다
    session.headers.update({"X-API-Key": os.environ["CAFE_API_KEY"], "User-Agent": "hanbit-cafe-client/1.0"})
    for menu_id, qty in [(1, 2), (3, 1), (4, 2)]:
        resp = session.post(f"{BASE_URL}/orders", json={"menu_id": menu_id, "quantity": qty}, timeout=5)
        resp.raise_for_status()
        order = resp.json()
        print(f"주문 {order['order_id']}: {order['menu']} x{order['quantity']} = {order['total']:,}원")
    print("보낸 User-Agent:", resp.request.headers["User-Agent"])
```

```text
주문 2: 아메리카노 x2 = 9,000원
주문 3: 유자차 x1 = 5,000원
주문 4: 치즈케이크 x2 = 13,000원
보낸 User-Agent: hanbit-cafe-client/1.0
```

- **공통 설정 재사용**: 헤더·쿠키를 한 번만 넣으면 모든 요청에 붙습니다.
- **연결 재사용**: `requests.get()`을 따로 부르면 요청마다 서버와 새로 연결합니다. 세션은 한 번 맺은 연결을 다시 써서(커넥션 풀) 요청이 많을 때 눈에 띄게 빨라집니다.
- `with` 블록이 끝나면 연결을 닫아 줍니다.
- 주문 번호가 2부터인 것은 앞 예제에서 주문 1을 이미 넣었기 때문입니다.

### 타임아웃과 연결 실패

```python
# req6_timeout.py
import time

import requests

BASE_URL = "http://127.0.0.1:8765"

start = time.perf_counter()
try:
    requests.get(f"{BASE_URL}/slow", params={"seconds": 3}, timeout=1)
except requests.Timeout as e:
    print("시간 초과:", type(e).__name__)
print(f"걸린 시간: 약 {time.perf_counter() - start:.0f}초")

try:
    requests.get("http://127.0.0.1:8799/menu", timeout=2)   # 아무도 듣지 않는 포트
except requests.ConnectionError as e:
    print("연결 실패:", type(e).__name__)
```

```text
시간 초과: ReadTimeout
걸린 시간: 약 1초
연결 실패: ConnectTimeout
```

- 서버는 3초 뒤에 답하지만 `timeout=1`이라 1초 만에 `ReadTimeout`(응답 읽기 시간 초과)이 났습니다.
- 아무도 듣지 않는 포트(8799)에 요청하면 연결 자체가 실패합니다. Windows는 거부된 연결을 몇 번 다시 시도하느라 시간이 걸려서 `ConnectTimeout`이 됐고, macOS/Linux에서는 보통 바로 `ConnectionError`(Connection refused)가 납니다. `ConnectTimeout`은 `ConnectionError`이면서 `Timeout`이기도 해서 위 `except`로 잡힙니다.
- `timeout=(3, 10)`처럼 튜플로 주면 "연결은 3초, 응답 읽기는 10초"로 따로 정할 수 있습니다.

`requests`의 주요 예외 관계입니다.

```mermaid
flowchart TD
  base["RequestException<br/>(모든 requests 예외의 부모)"] --> conn["ConnectionError<br/>연결 실패"]
  base --> to["Timeout<br/>시간 초과"]
  base --> http["HTTPError<br/>raise_for_status()가 일으킴"]
  base --> inv["InvalidSchema · MissingSchema<br/>잘못된 URL"]
  to --> ct["ConnectTimeout"]
  conn --> ct
  to --> rt["ReadTimeout"]
```

`ConnectTimeout`은 두 부모를 가집니다. 무엇이든 한 번에 잡으려면 `requests.RequestException`을 잡습니다.

### 재시도: 일시적인 오류는 다시 해 본다

서버가 잠깐 바쁠 때(503, 429)나 네트워크가 잠깐 끊겼을 때는 **조금 기다렸다 다시 시도**하면 성공하는 경우가 많습니다. 반면 404(없음)나 401(키 틀림)은 몇 번을 다시 해도 같으므로 바로 포기해야 합니다.

```python
# req7_retry.py
import time

import requests

BASE_URL = "http://127.0.0.1:8765"
RETRY_STATUS = {429, 500, 502, 503, 504}


def get_with_retry(url: str, tries: int = 4, backoff: float = 0.5) -> requests.Response:
    """일시적인 오류면 기다렸다가 다시 시도합니다(0.5초 → 1초 → 2초)."""
    for attempt in range(1, tries + 1):
        try:
            resp = requests.get(url, timeout=3)
            if resp.status_code not in RETRY_STATUS:
                resp.raise_for_status()   # 404 같은 오류는 다시 해도 소용없으니 바로 예외
                return resp
            reason = f"{resp.status_code} {resp.json()['detail']}"
        except (requests.ConnectionError, requests.Timeout) as e:
            reason = type(e).__name__
        if attempt == tries:
            raise RuntimeError(f"{tries}번 시도했지만 실패: {reason}")
        wait = backoff * 2 ** (attempt - 1)
        print(f"  {attempt}번째 실패({reason}) → {wait}초 뒤 다시")
        time.sleep(wait)
    raise AssertionError("여기에는 오지 않습니다")


print(get_with_retry(f"{BASE_URL}/flaky").json())
```

```text
  1번째 실패(503 잠시 후 다시 시도하세요(1번째 호출)) → 0.5초 뒤 다시
  2번째 실패(503 잠시 후 다시 시도하세요(2번째 호출)) → 1.0초 뒤 다시
{'ok': True, 'calls': 3}
```

- 기다리는 시간을 0.5 → 1 → 2초처럼 **두 배씩 늘리는 것**을 지수 백오프(exponential backoff)라고 합니다. 서버가 힘들 때 모든 클라이언트가 같은 간격으로 계속 두드리면 회복을 더 늦추기 때문입니다.
- 횟수 제한(`tries`)이 꼭 있어야 합니다. 없으면 서버가 계속 죽어 있을 때 영원히 반복합니다.
- **POST를 재시도할 때는 조심합니다.** 주문이 실제로는 들어갔는데 응답만 늦게 온 경우, 다시 보내면 주문이 두 번 들어갑니다. 위 함수가 GET 전용인 이유입니다.

직접 만들지 않고 `requests`가 쓰는 하위 라이브러리 `urllib3`의 `Retry`를 세션에 붙이는 방법도 있습니다.

```python
# req8_adapter_retry.py
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

BASE_URL = "http://127.0.0.1:8765"

retry = Retry(total=3, backoff_factor=0.5, status_forcelist=[429, 500, 502, 503, 504],
              allowed_methods=["GET"])
with requests.Session() as session:
    session.mount("http://", HTTPAdapter(max_retries=retry))
    resp = session.get(f"{BASE_URL}/flaky", timeout=3)
    print(resp.status_code, resp.json())
```

```text
200 {'ok': True, 'calls': 6}
```

`calls`가 6인 것은 앞 예제에서 이미 세 번 불렀기 때문입니다(4·5번째는 503, 6번째 성공). 재시도 과정은 화면에 찍히지 않지만 서버 터미널에는 503 두 줄과 200 한 줄이 남습니다. 이 문서는 urllib3 2.8.0에서 확인했습니다. 실무에서는 이 방법이 간편하고, 재시도 과정을 로그로 남기거나 세밀하게 다루고 싶으면 직접 만든 함수를 씁니다.

### httpx: requests와 거의 같은 동기 API

`httpx`는 `requests`와 사용법이 거의 같으면서 **비동기(async)** 와 HTTP/2를 지원하는 라이브러리입니다.

```python
# hx1_sync.py
import os

import httpx

BASE_URL = "http://127.0.0.1:8765"

resp = httpx.get(f"{BASE_URL}/menu", params={"category": "차"})
print(resp.status_code, resp.json())
print("기본 타임아웃:", httpx.Timeout(5.0))

with httpx.Client(base_url=BASE_URL, headers={"X-API-Key": os.environ["CAFE_API_KEY"]}, timeout=5) as client:
    r = client.post("/orders", json={"menu_id": 1, "quantity": 1})
    print(r.status_code, r.json())
    r = client.get("/menu/99")
    try:
        r.raise_for_status()
    except httpx.HTTPStatusError as e:
        print("HTTPStatusError:", e)
```

```text
200 [{'id': 3, 'name': '유자차', 'category': '차', 'price': 5000}]
기본 타임아웃: Timeout(timeout=5.0)
201 {'order_id': 5, 'menu': '아메리카노', 'quantity': 1, 'total': 4500}
HTTPStatusError: Client error '404 Not Found' for url 'http://127.0.0.1:8765/menu/99'
For more information check: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/404
```

`requests`와 다른 점만 정리합니다.

| 항목 | requests | httpx |
|---|---|---|
| 기본 타임아웃 | **없음**(무한 대기) | 5초 |
| 세션 | `requests.Session()` | `httpx.Client()` (`base_url=` 지원) |
| 상태 코드 예외 | `requests.HTTPError` | `httpx.HTTPStatusError` |
| 시간 초과 예외 | `requests.Timeout` | `httpx.TimeoutException` |
| 비동기 | 없음 | `httpx.AsyncClient` |
| 리다이렉트 | 기본으로 따라감 | 기본으로 따라가지 **않음**(`follow_redirects=True`) |

- `base_url=`을 주면 이후 요청에 경로만 적으면 됩니다(`"/orders"`).
- 위의 "기본 타임아웃" 줄은 httpx가 기본으로 쓰는 값과 같은 객체를 만들어 찍어 본 것입니다.

### httpx.AsyncClient: 여러 요청을 동시에

응답을 기다리는 동안 CPU는 놀고 있습니다. 1초씩 걸리는 요청 세 개를 차례로 보내면 3초, **동시에** 보내면 약 1초면 됩니다.

```python
# hx2_async.py
import asyncio
import time

import httpx

BASE_URL = "http://127.0.0.1:8765"


async def fetch(client: httpx.AsyncClient, seconds: float) -> dict:
    resp = await client.get("/slow", params={"seconds": seconds})
    resp.raise_for_status()
    return resp.json()


async def main() -> None:
    async with httpx.AsyncClient(base_url=BASE_URL, timeout=5) as client:
        start = time.perf_counter()
        for s in (1, 1, 1):                 # 하나씩 차례로
            await fetch(client, s)
        print(f"차례로 3번: 약 {time.perf_counter() - start:.1f}초")

        start = time.perf_counter()
        results = await asyncio.gather(*(fetch(client, s) for s in (1, 1, 1)))  # 동시에
        print(f"동시에 3번: 약 {time.perf_counter() - start:.1f}초", results)


asyncio.run(main())
```

```text
차례로 3번: 약 3.1초
동시에 3번: 약 1.1초 [{'waited': 1.0}, {'waited': 1.0}, {'waited': 1.0}]
```

(걸린 시간은 실행할 때마다 조금씩 다릅니다.)

- `AsyncClient`의 메서드는 코루틴이라 `await`를 붙여 부릅니다. `async with`로 열고 닫습니다.
- `asyncio.gather()`가 세 요청을 동시에 진행시키고, 결과를 **넣은 순서대로** 리스트로 돌려줍니다.
- 동시 요청은 수십·수백 개의 API를 불러야 할 때 큰 차이를 만듭니다. 다만 상대 서버에 한꺼번에 너무 많이 보내면 429(너무 많은 요청)를 받거나 차단될 수 있으니, 실무에서는 `asyncio.Semaphore`로 동시 개수를 제한합니다(Part 8 asyncio 실전 레슨).

### 어떤 것을 쓸까?

```mermaid
flowchart TD
  q1{"비동기 코드(async)에서<br/>요청하나?"} -->|"예"| hx["httpx.AsyncClient"]
  q1 -->|"아니오"| q2{"HTTP/2나<br/>기본 타임아웃이 필요한가?"}
  q2 -->|"예"| hxs["httpx.Client"]
  q2 -->|"아니오"| rq["requests<br/>(자료·예제가 가장 많음)"]
```

FastAPI 같은 비동기 서버 안에서 다른 API를 부를 때는 `httpx.AsyncClient`를 씁니다. 일반 스크립트에서는 둘 다 좋으며, 자료가 많은 `requests`가 입문에 편합니다.

## 자주 하는 실수

### 실수 1. JSON이 아닌 응답에 json()을 부른다

```python
# m1_json.py
import requests

resp = requests.get("http://127.0.0.1:8765/docs", timeout=5)
print(resp.status_code, resp.headers["Content-Type"])
data = resp.json()
```

```text
200 text/html; charset=utf-8
Traceback (most recent call last):
  File "C:\py-practice\.venv\Lib\site-packages\requests\models.py", line 1116, in json
    return complexjson.loads(self.text, **kwargs)
           ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
  File "C:\...\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\...\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\...\Python313\Lib\json\decoder.py", line 363, in raw_decode
    raise JSONDecodeError("Expecting value", s, err.value) from None
json.decoder.JSONDecodeError: Expecting value: line 2 column 5 (char 5)

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "C:\py-practice\m1_json.py", line 6, in <module>
    data = resp.json()
  File "C:\py-practice\.venv\Lib\site-packages\requests\models.py", line 1120, in json
    raise RequestsJSONDecodeError(e.msg, e.doc, e.pos)
requests.exceptions.JSONDecodeError: Expecting value: line 2 column 5 (char 5)
```

- **원인**: `/docs`는 HTML 페이지(`text/html`)를 돌려줍니다. 실무에서는 서버 오류 페이지, 로그인 페이지, 프록시의 안내 페이지가 HTML로 오는 경우가 많습니다.
- **해결**: `json()` 전에 `resp.raise_for_status()`로 상태를 확인하고, 필요하면 `resp.headers.get("Content-Type", "").startswith("application/json")`으로 형식을 확인합니다. 원인을 모르겠으면 `print(resp.text[:200])`로 본문을 직접 봅니다.

### 실수 2. URL에 http:// 를 빠뜨린다

```python
# m2_schema.py
import requests

resp = requests.get("127.0.0.1:8765/menu", timeout=5)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m2_schema.py", line 4, in <module>
    resp = requests.get("127.0.0.1:8765/menu", timeout=5)
  File "C:\py-practice\.venv\Lib\site-packages\requests\api.py", line 87, in get
    return request("get", url, params=params, **kwargs)
  File "C:\py-practice\.venv\Lib\site-packages\requests\api.py", line 71, in request
    return session.request(method=method, url=url, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\requests\sessions.py", line 651, in request
    resp = self.send(prep, **send_kwargs)
  File "C:\py-practice\.venv\Lib\site-packages\requests\sessions.py", line 778, in send
    adapter = self.get_adapter(url=request.url)
  File "C:\py-practice\.venv\Lib\site-packages\requests\sessions.py", line 881, in get_adapter
    raise InvalidSchema(f"No connection adapters were found for {url!r}")
requests.exceptions.InvalidSchema: No connection adapters were found for '127.0.0.1:8765/menu'
```

- **원인**: 브라우저 주소창은 `http://`를 알아서 붙여 주지만 코드는 그러지 않습니다. 스킴이 없으면 `127.0.0.1:`을 스킴으로 오해해 "그런 통신 방식은 모른다"고 합니다. `localhost/menu`처럼 콜론도 없으면 `MissingSchema`가 납니다.
- **해결**: `BASE_URL = "http://127.0.0.1:8765"`처럼 스킴을 포함한 기본 주소를 상수로 한 번만 적고 이어 붙여 씁니다.

### 실수 3. 환경 변수를 설정하지 않고 실행한다

```python
# m3_env.py
import os

API_KEY = os.environ["CAFE_API_KEY"]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m3_env.py", line 4, in <module>
    API_KEY = os.environ["CAFE_API_KEY"]
              ~~~~~~~~~~^^^^^^^^^^^^^^^^
  File "<frozen os>", line 716, in __getitem__
KeyError: 'CAFE_API_KEY'
```

- **원인**: 그 터미널에 `CAFE_API_KEY`가 없습니다. PowerShell의 `$env:...`와 bash의 `export`는 **그 터미널 창에서만** 유효해서, 새 터미널을 열면 다시 설정해야 합니다. VS Code의 실행 단추로 돌릴 때도 그 터미널에 설정이 없으면 같은 오류가 납니다.
- **해결**: 실행하는 터미널에서 다시 설정합니다. 친절한 메시지가 필요하면 `os.environ.get("CAFE_API_KEY")`로 읽고 `None`이면 "CAFE_API_KEY 환경 변수를 설정하세요"라고 찍고 끝냅니다. 키를 기본값으로 코드에 넣는 것(`os.environ.get("CAFE_API_KEY", "진짜키")`)은 하드코딩과 같으니 하지 않습니다.

### 실수 4. json= 대신 data= 로 보낸다

```python
# m4_data.py
import os

import requests

resp = requests.post(
    "http://127.0.0.1:8765/orders",
    data={"menu_id": 2, "quantity": 1},          # json= 이 아니라 data=
    headers={"X-API-Key": os.environ["CAFE_API_KEY"]},
    timeout=5,
)
print(resp.status_code)
print("보낸 Content-Type:", resp.request.headers["Content-Type"])
print("보낸 본문:", resp.request.body)
print(resp.json()["detail"][0]["msg"])
```

```text
422
보낸 Content-Type: application/x-www-form-urlencoded
보낸 본문: menu_id=2&quantity=1
Input should be a valid dictionary or object to extract fields from
```

- **원인**: `data=딕셔너리`는 웹 폼 형식(`menu_id=2&quantity=1`)으로 보냅니다. 이 서버는 JSON 본문을 기대하므로 422를 돌려줍니다.
- **해결**: JSON API에는 `json=`을 씁니다. 폼을 받는 서버(로그인 폼 등)에만 `data=`를 씁니다. 헷갈리면 `resp.request.headers`와 `resp.request.body`로 실제로 보낸 것을 확인합니다.

### 실수 5. 타임아웃 없이 요청한다

이 실수는 오류 메시지가 없습니다. 서버가 응답하지 않으면 `requests.get(url)`은 **영원히** 기다리고, 프로그램은 멈춘 것처럼 보입니다. 밤새 도는 자동화 스크립트라면 다음 날 아침까지 아무 일도 하지 않은 채 멈춰 있게 됩니다.

- **해결**: 모든 `requests` 호출에 `timeout=`을 붙입니다. ruff의 `S113` 규칙(flake8-bandit)은 타임아웃 없는 `requests` 호출을 찾아 줍니다. `httpx`는 기본 5초가 있지만, 느린 API라면 명시적으로 늘려 줍니다.

## 직접 해 보기

실습 서버를 띄우고, 예제를 실행할 터미널에 `CAFE_API_KEY`를 설정한 상태에서 풉니다.

### 문제 1 ⭐ 디저트 메뉴만 가져오기

`requests`로 `/menu`에 `category=디저트`를 쿼리 매개변수로 보내, 메뉴 이름과 가격을 출력하세요. 상태 코드도 확인합니다.

::: details 정답 보기
```python
# ex1.py
import requests

resp = requests.get("http://127.0.0.1:8765/menu", params={"category": "디저트"}, timeout=5)
resp.raise_for_status()
for item in resp.json():
    print(item["name"], item["price"])
```

```text
치즈케이크 6500
```
:::

### 문제 2 ⭐⭐ 장바구니 합계

`[(메뉴 id, 수량), ...]`을 받아 합계를 돌려주는 `cart_total()`을 만드세요. 메뉴 정보는 `/menu/{id}`로 하나씩 가져오고, 없는 메뉴(404)는 안내만 찍고 건너뜁니다. `Session`을 씁니다.

::: details 정답 보기
```python
# ex2.py
import requests

BASE_URL = "http://127.0.0.1:8765"


def cart_total(cart: list[tuple[int, int]]) -> int:
    """[(메뉴 id, 수량), ...]의 합계를 구합니다. 없는 메뉴는 건너뜁니다."""
    total = 0
    with requests.Session() as session:
        for menu_id, qty in cart:
            resp = session.get(f"{BASE_URL}/menu/{menu_id}", timeout=5)
            if resp.status_code == 404:
                print(f"  메뉴 {menu_id}번은 없어서 건너뜁니다")
                continue
            resp.raise_for_status()
            item = resp.json()
            total += item["price"] * qty
            print(f"  {item['name']} x{qty}")
    return total


print(f"합계: {cart_total([(1, 2), (4, 1), (99, 3)]):,}원")
```

```text
  아메리카노 x2
  치즈케이크 x1
  메뉴 99번은 없어서 건너뜁니다
합계: 15,500원
```

404는 "예상한 상황"이라 먼저 걸러 처리하고, 그 밖의 오류(500 등)는 `raise_for_status()`로 예외가 나게 했습니다.
:::

### 문제 3 ⭐⭐ httpx 타임아웃

`httpx`로 `/slow?seconds=2`를 `timeout=0.5`로 요청해 시간 초과 예외를 잡아 이름을 출력하고, 이어서 `timeout=3`으로 다시 요청해 응답을 출력하세요.

::: details 정답 보기
```python
# ex3.py
import httpx

try:
    httpx.get("http://127.0.0.1:8765/slow", params={"seconds": 2}, timeout=0.5)
except httpx.TimeoutException as e:
    print("시간 초과:", type(e).__name__)

resp = httpx.get("http://127.0.0.1:8765/slow", params={"seconds": 2}, timeout=3)
print("넉넉한 타임아웃:", resp.json())
```

```text
시간 초과: ReadTimeout
넉넉한 타임아웃: {'waited': 2.0}
```

httpx의 `ReadTimeout`은 `httpx.TimeoutException`의 자식입니다. requests의 `requests.Timeout`과 이름이 다르니 섞어 쓰지 않도록 주의합니다.
:::

### 문제 4 ⭐⭐⭐ 메뉴 네 개를 동시에 가져오기

`httpx.AsyncClient`와 `asyncio.gather`로 `/menu/1`부터 `/menu/4`까지 **동시에** 요청하고, 가격이 비싼 순으로 출력하세요.

::: details 정답 보기
```python
# ex4.py
import asyncio

import httpx


async def main() -> None:
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8765", timeout=5) as client:
        responses = await asyncio.gather(*(client.get(f"/menu/{i}") for i in range(1, 5)))
    items = [r.json() for r in responses if r.status_code == 200]
    for item in sorted(items, key=lambda m: m["price"], reverse=True):
        print(f"{item['price']:>6,}원 {item['name']}")


asyncio.run(main())
```

```text
 6,500원 치즈케이크
 5,000원 카페라테
 5,000원 유자차
 4,500원 아메리카노
```

`client.get(...)`은 부르는 순간 바로 실행되지 않고 코루틴(나중에 실행할 작업)을 돌려줍니다. 그것들을 `gather`에 한꺼번에 넘겨 동시에 진행시킵니다. 가격이 같은 카페라테와 유자차는 `sorted`가 원래 순서를 지키므로(안정 정렬) id 순서로 나옵니다.
:::

실습을 마쳤으면 서버 터미널에서 **Ctrl+C**로 서버를 끕니다.

## 확인 퀴즈

**1.** `requests.get(url)`이 404 응답을 받으면 예외가 나나요? 예외가 나게 하려면 무엇을 부르나요?

::: details 정답
나지 않습니다. 응답을 받으면 성공으로 칩니다. `resp.raise_for_status()`를 부르면 400 이상일 때 `requests.HTTPError`가 납니다.
:::

**2.** `requests`와 `httpx`의 기본 타임아웃은 각각 얼마인가요?

::: details 정답
`requests`는 타임아웃이 없고(무한 대기), `httpx`는 5초입니다. 그래서 `requests`에는 항상 `timeout=`을 줍니다.
:::

**3.** 다음 중 재시도하면 성공할 가능성이 있는 상태 코드를 모두 고르세요: 401, 404, 429, 503

::: details 정답
429(너무 많은 요청)와 503(잠시 사용 불가)입니다. 401(키 틀림)과 404(없음)는 다시 보내도 결과가 같습니다.
:::

**4.** JSON API에 주문을 보낼 때 `data=`가 아니라 `json=`을 써야 하는 이유는 무엇인가요?

::: details 정답
`json=`은 본문을 JSON으로 만들고 `Content-Type: application/json`을 붙입니다. `data=`는 폼 형식(`a=1&b=2`, `application/x-www-form-urlencoded`)으로 보내서 JSON을 기대하는 서버가 거부합니다.
:::

**5.** API 키를 코드에 직접 적으면 안 되는 이유와 대신 쓰는 방법은 무엇인가요?

::: details 정답
저장소·메신저·화면 공유로 코드가 퍼지면 키도 함께 새어 나가기 때문입니다. 환경 변수(`os.environ["CAFE_API_KEY"]`)나 저장소에 올리지 않는 `.env` 파일로 넘깁니다. 이미 새어 나갔다면 키를 폐기하고 새로 발급합니다.
:::

## 정리

- HTTP 요청은 **메서드 + URL + 헤더 + 본문**, 응답은 **상태 코드 + 헤더 + 본문**입니다. 상태 코드의 첫 자리(2·4·5)로 성공·클라이언트 잘못·서버 잘못을 구별합니다.
- `requests`: `get`/`post`, `params=`(쿼리), `json=`(JSON 본문), `headers=`, **`timeout=` 필수**, `raise_for_status()`, 여러 요청은 `Session`.
- `httpx`: 같은 사용법에 기본 타임아웃 5초, `Client(base_url=)`, 비동기 `AsyncClient` + `asyncio.gather`로 동시 요청.
- 일시적 오류(429·5xx·연결 실패)만 횟수 제한과 지수 백오프로 재시도하고, POST 재시도는 중복 위험을 생각합니다.
- API 키는 환경 변수로 넘기고 코드·저장소에 남기지 않습니다.

## 다음 단계

API에서 받은 데이터든 CSV든, 표 모양 데이터를 본격적으로 요약·분석하려면 더 강력한 도구가 필요합니다. 다음 레슨 [pandas 데이터 분석 입문](./04-pandas)에서 몇 줄로 집계·피벗을 하는 방법을 배웁니다.
