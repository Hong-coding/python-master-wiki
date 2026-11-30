---
title: FastAPI로 웹 API 만들기
---

# FastAPI로 웹 API 만들기

<LessonMeta level="실전" :minutes="60" prev="pandas로 판매 데이터를 읽고, 거르고, 묶어 계산하고, 저장했습니다." />

## 이번에 배울 것

03 레슨에서는 이미 만들어진 API에 요청을 보내는 **클라이언트**를 만들었습니다. 이번에는 반대로 요청을 받아 응답하는 **서버**, 즉 웹 API를 직접 만듭니다. 도구는 **FastAPI**입니다. 타입 힌트만 적으면 입력 검사·JSON 변환·API 문서가 자동으로 만들어져서, 파이썬으로 API를 만들 때 가장 많이 쓰는 프레임워크 중 하나입니다.

- FastAPI 설치, 첫 앱, `uvicorn`으로 서버 띄우기(`fastapi dev` 명령과의 관계)
- 경로 매개변수(`/menu/{menu_id}`)와 쿼리 매개변수(`?category=커피`), 값 검사(`Path`, `Query`)
- **Pydantic** 모델로 요청 본문 정의하고 자동 검사하기
- `POST`·`PATCH`·`DELETE`, 상태 코드(201·204·404·409·422), `HTTPException`
- 자동 문서 `/docs`와 OpenAPI
- `TestClient`와 pytest로 서버를 띄우지 않고 테스트하기

## 먼저 알아 둘 것

- 실습 폴더 `C:\py-practice`의 venv를 켜고 설치합니다. `httpx`는 `TestClient`가 내부에서 쓰고, `pytest`는 Part 9에서 배운 테스트 도구입니다.

::: code-group
```powershell [Windows]
cd C:\py-practice
.venv\Scripts\Activate.ps1
python -m pip install fastapi uvicorn httpx pytest
```

```bash [macOS/Linux]
cd ~/py-practice
source .venv/bin/activate
python -m pip install fastapi uvicorn httpx pytest
```
:::

- 이 문서는 **FastAPI 0.165.0, Pydantic 2.14.4**(Starlette 1.10.0, uvicorn 0.55.0, httpx 0.29.0, pytest 9.2.0)에서 실행했습니다. FastAPI는 아직 0.x 버전이라 버전이 올라가며 세부 동작과 경고가 바뀌는 일이 잦습니다. 다른 버전에서는 아래 출력과 조금 다를 수 있습니다.
- 타입 힌트(`int | None`, `Annotated`)는 Part 7의 [타입 힌트와 mypy](../part7-intermediate/04-type-hints)에서 배웠습니다. `int | None`은 Python 3.10부터 쓸 수 있는 문법입니다.
- 요청을 보내는 쪽(클라이언트)은 [03 레슨](./03-http-api)의 `httpx`를 그대로 씁니다.

## 비유로 이해하기

웹 API 서버는 **카페의 주문 창구**입니다.

- **경로와 메서드**는 창구 앞에 붙은 안내판입니다. "`GET /menu` = 메뉴판 보기", "`POST /menu` = 새 메뉴 등록". FastAPI에서는 함수 위에 `@app.get("/menu")`처럼 안내판을 붙입니다.
- **Pydantic 모델**은 **주문서 양식**입니다. "이름은 1~20자, 분류는 커피·차·디저트 중 하나, 가격은 0보다 큰 정수"라고 양식에 적어 두면, 직원(FastAPI)이 양식에 안 맞는 주문서를 **알아서 돌려보내고**(422) 이유까지 적어 줍니다. 사장님(내 함수)은 검사를 통과한 주문서만 받습니다.
- **`/docs`** 는 창구 옆에 자동으로 붙는 **메뉴 안내 책자**입니다. 안내판과 양식을 보고 FastAPI가 저절로 만듭니다.
- **`TestClient`** 는 가게 문을 열지 않고 **안에서 모의 주문을 넣어 보는 연습**입니다.

## 개념 설명

### 요청이 처리되는 흐름

```mermaid
flowchart LR
  cl["클라이언트<br/>(브라우저 · httpx · curl)"] -->|"HTTP 요청"| uv["uvicorn<br/>(ASGI 서버)"]
  uv --> fa["FastAPI 앱"]
  fa --> route{"경로·메서드에<br/>맞는 함수 찾기"}
  route -->|"없음"| e404["404 Not Found"]
  route --> val{"Pydantic으로<br/>매개변수·본문 검사"}
  val -->|"실패"| e422["422 + 오류 설명"]
  val -->|"통과"| fn["내 함수 실행"]
  fn -->|"return 값"| js["JSON으로 바꿔 응답"]
  fn -->|"raise HTTPException"| eh["지정한 상태 코드 응답"]
```

uvicorn이 네트워크에서 요청을 받아 FastAPI 앱에 넘기면, FastAPI가 경로에 맞는 함수를 찾고, 매개변수와 본문을 검사한 뒤 함수를 부릅니다. 함수가 돌려준 값은 JSON 응답이 되고, 함수가 `HTTPException`을 일으키면 그 상태 코드로 응답합니다. 우리가 쓰는 코드는 "내 함수 실행" 부분뿐입니다.

- **uvicorn**은 **ASGI 서버**입니다. ASGI(Asynchronous Server Gateway Interface)는 파이썬 웹 앱과 웹 서버를 잇는 표준 약속입니다. FastAPI 앱은 혼자서는 네트워크 요청을 받지 못하고, uvicorn 같은 서버가 띄워 줘야 합니다.

### 첫 앱

```python
# hello_api.py
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "한빛 카페 API에 오신 것을 환영합니다"}


@app.get("/hello/{name}")
def hello(name: str, times: int = 1):
    return {"greeting": " ".join([f"안녕하세요, {name}님!"] * times)}
```

- `app = FastAPI()`가 앱 객체입니다. 서버는 이 객체를 찾아 실행합니다.
- `@app.get("/")`는 "GET 방식으로 `/`에 요청이 오면 아래 함수를 불러라"는 데코레이터입니다(Part 7의 [데코레이터](../part7-intermediate/02-decorator)). 이런 함수를 **경로 처리 함수**(path operation function)라고 부릅니다.
- 함수가 딕셔너리나 리스트를 돌려주면 FastAPI가 JSON으로 바꿔 응답합니다.
- 경로의 `{name}` 부분은 **경로 매개변수**로, 같은 이름의 함수 매개변수로 들어옵니다. 경로에 없는 매개변수 `times`는 **쿼리 매개변수**(`?times=2`)가 됩니다. 기본값이 있으므로 생략할 수 있습니다.

### 서버 띄우기: uvicorn과 fastapi dev

```powershell
python -m uvicorn hello_api:app --reload
```

`hello_api:app`은 "`hello_api.py` 모듈의 `app` 객체", `--reload`는 "코드 파일이 바뀌면 서버를 자동으로 다시 시작"입니다. 기본 주소는 `http://127.0.0.1:8000`입니다. 아래는 이 레슨의 `main.py`를 같은 방식으로 띄웠을 때의 출력입니다(경로는 실습 폴더로 바꿔 적었고, 프로세스 번호는 실행할 때마다 다릅니다).

```text
INFO:     Will watch for changes in these directories: ['C:\\py-practice']
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [40608] using WatchFiles
INFO:     Started server process [25456]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

브라우저 주소창에 `http://127.0.0.1:8000/hello/김하나?times=2`를 넣으면 JSON이 보입니다. 파일을 고쳐 저장하면 서버 터미널에 `WatchFiles detected changes in '...'. Reloading...`이 찍히고 새 코드로 다시 시작합니다. 서버는 **Ctrl+C**로 끕니다.

::: warning --reload는 개발용입니다
`--reload`는 파일을 계속 감시하느라 자원을 더 쓰고, 운영 서버에서는 예기치 않은 재시작을 일으킬 수 있습니다. 실제 서비스에서는 `--reload` 없이 띄웁니다. 또 기본 주소 `127.0.0.1`은 **내 PC에서만** 접속할 수 있다는 뜻입니다. `--host 0.0.0.0`으로 바꾸면 같은 네트워크의 다른 컴퓨터도 접속할 수 있으니, 인증이 없는 연습용 API에는 쓰지 마세요.
:::

**`fastapi dev` 명령.** FastAPI 공식 문서는 `fastapi dev main.py`로 개발 서버를 띄우는 방법을 먼저 소개합니다. 이 명령은 내부에서 uvicorn을 `--reload`와 함께 실행해 주는 편의 도구로, **`fastapi[standard]`** 로 설치해야 함께 깔립니다. `pip install fastapi`만 했다면 다음처럼 실패합니다.

```powershell
fastapi dev main.py
```

```text
Traceback (most recent call last):
  File "<frozen runpy>", line 198, in _run_module_as_main
  File "<frozen runpy>", line 88, in _run_code
  File "C:\py-practice\.venv\Scripts\fastapi.exe\__main__.py", line 5, in <module>
    sys.exit(main())
             ~~~~^^
  File "C:\py-practice\.venv\Lib\site-packages\fastapi\cli.py", line 12, in main
    raise RuntimeError(message)  # noqa: B904
    ^^^^^^^^^^^^^^^^^^^^^^^^^^^
RuntimeError: To use the fastapi command, please install "fastapi[standard]":

	pip install "fastapi[standard]"

To use the fastapi command, please install "fastapi[standard]":

	pip install "fastapi[standard]"
```

`python -m pip install "fastapi[standard]"`으로 설치하면 `fastapi dev`(개발용, 자동 재시작)와 `fastapi run`(운영용) 명령을 쓸 수 있습니다. 대괄호 때문에 따옴표로 감싸야 합니다(특히 macOS의 zsh). 이 위키는 추가 패키지 없이 같은 일을 하는 `python -m uvicorn ... --reload`로 진행하며, `fastapi dev`의 실제 출력 화면은 이 문서에서 확인하지 않았습니다.

### 실습 앱: 한빛 카페 메뉴 API

이제 메뉴를 조회·추가·수정·삭제(CRUD: Create, Read, Update, Delete)하는 API를 만듭니다. 데이터는 아직 데이터베이스 없이 **메모리의 딕셔너리**에 둡니다. 서버를 껐다 켜면 처음 상태로 돌아갑니다(파일·DB에 저장하는 방법은 07 레슨 프로젝트에서 다룹니다).

```python
# main.py
# 한빛 카페 메뉴 API (메모리에 저장하는 연습용 버전)
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path, Query, status
from pydantic import BaseModel, Field

app = FastAPI(title="한빛 카페 메뉴 API", version="1.0.0")


class MenuCreate(BaseModel):
    """메뉴를 새로 만들 때 클라이언트가 보내는 본문"""
    name: str = Field(min_length=1, max_length=20, examples=["카페모카"])
    category: str = Field(pattern="^(커피|차|디저트)$")
    price: int = Field(gt=0, le=100_000, description="원 단위 가격")
    is_seasonal: bool = False


class MenuUpdate(BaseModel):
    """일부만 고칠 때(PATCH) 쓰는 본문: 모든 항목이 선택"""
    name: str | None = Field(default=None, min_length=1, max_length=20)
    price: int | None = Field(default=None, gt=0, le=100_000)
    is_seasonal: bool | None = None


class Menu(MenuCreate):
    """서버가 돌려주는 메뉴: id가 붙습니다"""
    id: int


MENU_DB: dict[int, Menu] = {
    1: Menu(id=1, name="아메리카노", category="커피", price=4500),
    2: Menu(id=2, name="카페라테", category="커피", price=5000),
    3: Menu(id=3, name="유자차", category="차", price=5000, is_seasonal=True),
}


def find_menu(menu_id: int) -> Menu:
    menu = MENU_DB.get(menu_id)
    if menu is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"{menu_id}번 메뉴가 없습니다")
    return menu


@app.get("/")
def home() -> dict[str, str]:
    return {"message": "한빛 카페 메뉴 API", "docs": "/docs"}


@app.get("/menu")
def list_menu(
    category: str | None = None,
    max_price: Annotated[int | None, Query(gt=0)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
) -> list[Menu]:
    items = list(MENU_DB.values())
    if category is not None:
        items = [m for m in items if m.category == category]
    if max_price is not None:
        items = [m for m in items if m.price <= max_price]
    return items[:limit]


@app.get("/menu/{menu_id}")
def get_menu(menu_id: Annotated[int, Path(ge=1)]) -> Menu:
    return find_menu(menu_id)


@app.post("/menu", status_code=status.HTTP_201_CREATED)
def create_menu(body: MenuCreate) -> Menu:
    if any(m.name == body.name for m in MENU_DB.values()):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                            detail=f"'{body.name}' 메뉴가 이미 있습니다")
    new_id = max(MENU_DB, default=0) + 1
    menu = Menu(id=new_id, **body.model_dump())
    MENU_DB[new_id] = menu
    return menu


@app.patch("/menu/{menu_id}")
def update_menu(menu_id: int, body: MenuUpdate) -> Menu:
    menu = find_menu(menu_id)
    changes = body.model_dump(exclude_unset=True)   # 클라이언트가 보낸 항목만
    updated = menu.model_copy(update=changes)
    MENU_DB[menu_id] = updated
    return updated


@app.delete("/menu/{menu_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu(menu_id: int) -> None:
    find_menu(menu_id)
    del MENU_DB[menu_id]
```

이 API의 안내판을 표로 정리하면 다음과 같습니다.

| 메서드 · 경로 | 함수 | 성공 | 실패 |
|---|---|---|---|
| `GET /menu` | `list_menu` | 200 + 목록 | 422(쿼리 값이 규칙 위반) |
| `GET /menu/{menu_id}` | `get_menu` | 200 + 메뉴 | 404, 422 |
| `POST /menu` | `create_menu` | **201** + 만든 메뉴 | 409(이름 중복), 422 |
| `PATCH /menu/{menu_id}` | `update_menu` | 200 + 고친 메뉴 | 404, 422 |
| `DELETE /menu/{menu_id}` | `delete_menu` | **204**(본문 없음) | 404 |

아래에서 부분별로 살펴봅니다.

### 경로 매개변수와 쿼리 매개변수

```python
@app.get("/menu/{menu_id}")
def get_menu(menu_id: Annotated[int, Path(ge=1)]) -> Menu:
```

- 경로의 `{menu_id}`와 매개변수 이름이 같으면 경로 매개변수입니다. 타입 힌트 `int` 덕분에 FastAPI가 문자열 `"3"`을 정수 `3`으로 바꿔 넘겨 주고, `"abc"`처럼 바꿀 수 없으면 함수를 부르지 않고 422로 응답합니다.
- `Annotated[int, Path(ge=1)]`은 "정수이면서 1 이상"이라는 추가 규칙입니다. `Annotated[타입, 추가정보]`는 타입 힌트에 정보를 덧붙이는 표준 문법(Python 3.9+)이고, FastAPI는 그 정보를 검사 규칙으로 씁니다.

```python
def list_menu(
    category: str | None = None,
    max_price: Annotated[int | None, Query(gt=0)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
) -> list[Menu]:
```

- 경로에 없는 단순한 타입(`str`, `int`, `bool` 등)의 매개변수는 쿼리 매개변수입니다.
- 기본값이 있으면 선택, 없으면 필수입니다. `str | None = None`은 "주지 않아도 되고, 안 주면 `None`".
- `Query(gt=0)`, `Query(ge=1, le=100)`처럼 범위를 정할 수 있습니다. `gt`는 초과(greater than), `ge`는 이상, `lt`는 미만, `le`는 이하입니다.
- 반환 타입 `-> list[Menu]`를 적으면 FastAPI가 응답도 그 모양으로 검사·정리하고 문서에도 반영합니다.

### Pydantic 모델: 요청 본문 정의하고 검사하기

**Pydantic**은 타입 힌트로 데이터의 모양과 규칙을 정의하고, 들어온 데이터를 검사·변환하는 라이브러리입니다. FastAPI는 Pydantic 위에 지어졌습니다.

```python
class MenuCreate(BaseModel):
    name: str = Field(min_length=1, max_length=20, examples=["카페모카"])
    category: str = Field(pattern="^(커피|차|디저트)$")
    price: int = Field(gt=0, le=100_000, description="원 단위 가격")
    is_seasonal: bool = False
```

- `BaseModel`을 상속하고 필드를 타입 힌트로 적습니다. dataclass(Part 6)와 비슷하지만, 값을 넣을 때 **검사와 변환**을 합니다.
- `Field(...)`로 규칙을 덧붙입니다: 문자열 길이(`min_length`, `max_length`), 정규식(`pattern`), 숫자 범위(`gt`, `le` 등). `examples`와 `description`은 문서(`/docs`)에 표시됩니다.
- 기본값이 없는 필드(`name`, `category`, `price`)는 필수, 있는 필드(`is_seasonal`)는 선택입니다.
- 경로 처리 함수의 매개변수 타입이 `BaseModel`이면(`body: MenuCreate`) FastAPI는 그것을 **요청 본문(JSON)** 으로 읽습니다.
- `Menu(MenuCreate)`처럼 상속해서 `id`만 더한 "응답용 모델"을 따로 두면, 클라이언트가 `id`를 마음대로 보내지 못하게 하면서 응답에는 `id`를 넣을 수 있습니다. 상속한 필드가 앞에 오므로 응답 JSON에서 `id`가 맨 뒤에 나옵니다.

Pydantic v2 모델에서 자주 쓰는 메서드입니다.

| 메서드 | 하는 일 |
|---|---|
| `model.model_dump()` | 딕셔너리로 바꾸기 |
| `model.model_dump(exclude_unset=True)` | **클라이언트가 실제로 보낸** 필드만 딕셔너리로 |
| `model.model_copy(update={...})` | 일부 값을 바꾼 사본 만들기 |
| `Model.model_validate(dict)` | 딕셔너리를 검사해 모델로 만들기 |
| `model.model_dump_json()` | JSON 문자열로 바꾸기 |

예전(Pydantic v1) 자료에는 `.dict()`, `.copy()`, `.parse_obj()`로 나옵니다. v2에서는 위 이름을 씁니다.

`PATCH`(일부 수정)에서 `exclude_unset=True`가 중요합니다. `MenuUpdate`의 모든 필드는 기본값이 `None`이라, 클라이언트가 `{"price": 5800}`만 보내도 `body.model_dump()`는 `{"name": None, "price": 5800, "is_seasonal": None}`이 되어 이름까지 `None`으로 덮어써 버립니다. `exclude_unset=True`를 주면 `{"price": 5800}`만 남아 보낸 것만 고칩니다.

### 상태 코드와 HTTPException

```python
@app.post("/menu", status_code=status.HTTP_201_CREATED)
...
raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"'{body.name}' 메뉴가 이미 있습니다")
```

- 데코레이터의 `status_code=`는 **성공했을 때의** 상태 코드입니다. 기본은 200이고, 새로 만들었으면 201, 지웠고 돌려줄 본문이 없으면 204가 관례입니다.
- `status.HTTP_201_CREATED`는 숫자 `201`과 같습니다. 이름이 붙어 있어 읽기 쉽고 오타를 막아 줍니다.
- 실패는 `raise HTTPException(status_code=..., detail=...)`로 알립니다. 함수가 거기서 멈추고, `{"detail": "..."}` 본문과 지정한 상태 코드로 응답합니다. `find_menu()`처럼 **보조 함수 안에서 일으켜도** 됩니다. 덕분에 "없으면 404"를 여러 경로에서 한 줄로 재사용합니다.
- 422는 우리가 일으키지 않아도 Pydantic 검사에 실패하면 FastAPI가 자동으로 보냅니다.

### 실행해서 요청 보내 보기

서버를 띄운 터미널은 그대로 두고, 다른 터미널에서 03 레슨의 `httpx`로 요청을 차례로 보내 봅니다.

```powershell
python -m uvicorn main:app --reload
```

```python
# call_live.py
# 띄워 둔 서버에 실제로 요청을 보내 봅니다.
import httpx

with httpx.Client(base_url="http://127.0.0.1:8000", timeout=5) as client:
    for method, url, body in [
        ("GET", "/", None),
        ("GET", "/menu?category=커피", None),
        ("GET", "/menu/3", None),
        ("GET", "/menu/42", None),
        ("GET", "/menu/abc", None),
        ("POST", "/menu", {"name": "카페모카", "category": "커피", "price": 5500}),
        ("POST", "/menu", {"name": "카페모카", "category": "커피", "price": 5500}),
        ("POST", "/menu", {"name": "", "category": "주스", "price": -100}),
        ("PATCH", "/menu/4", {"price": 5800}),
        ("DELETE", "/menu/4", None),
        ("DELETE", "/menu/4", None),
    ]:
        r = client.request(method, url, json=body)
        print(f"{method:6} {url:22} → {r.status_code} {r.text}")
```

```text
GET    /                      → 200 {"message":"한빛 카페 메뉴 API","docs":"/docs"}
GET    /menu?category=커피      → 200 [{"name":"아메리카노","category":"커피","price":4500,"is_seasonal":false,"id":1},{"name":"카페라테","category":"커피","price":5000,"is_seasonal":false,"id":2}]
GET    /menu/3                → 200 {"name":"유자차","category":"차","price":5000,"is_seasonal":true,"id":3}
GET    /menu/42               → 404 {"detail":"42번 메뉴가 없습니다"}
GET    /menu/abc              → 422 {"detail":[{"type":"int_parsing","loc":["path","menu_id"],"msg":"Input should be a valid integer, unable to parse string as an integer","input":"abc"}]}
POST   /menu                  → 201 {"name":"카페모카","category":"커피","price":5500,"is_seasonal":false,"id":4}
POST   /menu                  → 409 {"detail":"'카페모카' 메뉴가 이미 있습니다"}
POST   /menu                  → 422 {"detail":[{"type":"string_too_short","loc":["body","name"],"msg":"String should have at least 1 character","input":"","ctx":{"min_length":1}},{"type":"string_pattern_mismatch","loc":["body","category"],"msg":"String should match pattern '^(커피|차|디저트)$'","input":"주스","ctx":{"pattern":"^(커피|차|디저트)$"}},{"type":"greater_than","loc":["body","price"],"msg":"Input should be greater than 0","input":-100,"ctx":{"gt":0}}]}
PATCH  /menu/4                → 200 {"name":"카페모카","category":"커피","price":5800,"is_seasonal":false,"id":4}
DELETE /menu/4                → 204 
DELETE /menu/4                → 404 {"detail":"4번 메뉴가 없습니다"}
```

읽어 볼 점입니다.

- `/menu/abc`의 422 본문에는 `loc`(어디: 경로의 `menu_id`), `msg`(왜: 정수가 아님), `input`(받은 값)이 들어 있습니다. 클라이언트 개발자는 이것만 보고 무엇을 고쳐야 할지 압니다.
- 세 군데가 동시에 틀린 POST에는 **오류 세 개가 한꺼번에** 돌아왔습니다. 첫 오류에서 멈추지 않고 모두 검사해 주는 것이 Pydantic의 장점입니다.
- PATCH는 가격만 바꾸고 나머지는 그대로 두었습니다(`exclude_unset=True`의 효과).
- DELETE의 204는 본문이 비어 있습니다. 이미 지운 것을 다시 지우면 404입니다.
- 오류 메시지(`msg`)는 Pydantic이 만드는 영어 문장이고, `detail`에 우리가 쓴 한국어는 그대로 나갑니다.

### 자동 문서: /docs와 OpenAPI

서버가 떠 있는 동안 브라우저로 `http://127.0.0.1:8000/docs`를 열면 **Swagger UI** 화면이 나옵니다. 경로마다 접었다 펼 수 있는 칸이 있고, 칸을 펼치면 매개변수와 본문 양식(`MenuCreate`의 필드, 규칙, `examples`에 적은 `카페모카`), 가능한 응답 코드가 보입니다. **Try it out** 단추를 누르면 그 화면에서 값을 넣어 실제 요청을 보내고 응답을 볼 수 있습니다. `http://127.0.0.1:8000/redoc`에는 읽기 전용의 다른 모양 문서(ReDoc)가 있습니다.

이 화면들은 FastAPI가 만든 **OpenAPI 명세**(API를 설명하는 표준 JSON 문서) `/openapi.json`을 읽어 그린 것입니다. 코드로 열어 보면 다음과 같습니다.

```python
# call_docs.py
# 자동 문서가 어떤 내용을 담고 있는지 확인합니다.
import httpx

with httpx.Client(base_url="http://127.0.0.1:8000", timeout=5) as client:
    docs = client.get("/docs")
    print("/docs:", docs.status_code, docs.headers["content-type"])
    spec = client.get("/openapi.json").json()
    print("OpenAPI 버전:", spec["openapi"], "/ 제목:", spec["info"]["title"])
    for path, ops in spec["paths"].items():
        print(f"  {path:16} {', '.join(m.upper() for m in ops)}")
    print("MenuCreate 필드:", list(spec["components"]["schemas"]["MenuCreate"]["properties"]))
    print("price 규칙:", spec["components"]["schemas"]["MenuCreate"]["properties"]["price"])
```

```text
/docs: 200 text/html; charset=utf-8
OpenAPI 버전: 3.1.0 / 제목: 한빛 카페 메뉴 API
  /                GET
  /menu            GET, POST
  /menu/{menu_id}  GET, PATCH, DELETE
MenuCreate 필드: ['name', 'category', 'price', 'is_seasonal']
price 규칙: {'type': 'integer', 'maximum': 100000.0, 'exclusiveMinimum': 0.0, 'title': 'Price', 'description': '원 단위 가격'}
```

코드에 적은 타입 힌트와 `Field` 규칙이 그대로 문서가 됐습니다. 코드와 문서가 따로 놀지 않는 것이 FastAPI를 쓰는 큰 이유입니다. OpenAPI 명세가 있으면 다른 도구로 클라이언트 코드를 자동 생성할 수도 있습니다.

::: tip async def는 언제 쓰나요?
경로 처리 함수는 `def`로도 `async def`로도 쓸 수 있습니다. 함수 안에서 `await`할 일(비동기 DB 드라이버, `httpx.AsyncClient`로 다른 API 호출 등)이 있으면 `async def`, 그렇지 않은 평범한 코드면 `def`가 무난합니다. FastAPI는 `def` 함수를 별도 스레드에서 실행해 서버 전체가 멈추지 않게 해 줍니다. 반대로 `async def` 안에서 `time.sleep()`이나 `requests.get()`처럼 기다리는 일반 함수를 부르면 그동안 **서버 전체가 멈추니** 주의합니다. 03 레슨 실습 서버의 `/slow`가 `asyncio.sleep`을 쓴 이유입니다.
:::

### TestClient로 테스트하기

서버를 띄우고 요청을 보내 확인하는 방법은 번거롭고 자동화하기 어렵습니다. `fastapi.testclient.TestClient`를 쓰면 **서버를 띄우지 않고** 앱에 요청을 직접 넣어 볼 수 있습니다. `TestClient`는 `httpx`를 기반으로 해서 사용법이 03 레슨과 같습니다.

```python
# test_main.py
import pytest
from fastapi.testclient import TestClient

import main


@pytest.fixture
def client():
    # 테스트마다 메뉴 저장소를 처음 상태로 되돌립니다
    backup = dict(main.MENU_DB)
    with TestClient(main.app) as c:
        yield c
    main.MENU_DB.clear()
    main.MENU_DB.update(backup)


def test_list_menu(client):
    resp = client.get("/menu")
    assert resp.status_code == 200
    assert [m["name"] for m in resp.json()] == ["아메리카노", "카페라테", "유자차"]


def test_filter_by_category(client):
    resp = client.get("/menu", params={"category": "차"})
    assert resp.json() == [
        {"name": "유자차", "category": "차", "price": 5000, "is_seasonal": True, "id": 3}
    ]


def test_get_missing_menu_returns_404(client):
    resp = client.get("/menu/42")
    assert resp.status_code == 404
    assert resp.json() == {"detail": "42번 메뉴가 없습니다"}


def test_create_menu(client):
    resp = client.post("/menu", json={"name": "카페모카", "category": "커피", "price": 5500})
    assert resp.status_code == 201
    assert resp.json()["id"] == 4
    assert client.get("/menu/4").json()["name"] == "카페모카"


def test_create_duplicate_returns_409(client):
    resp = client.post("/menu", json={"name": "아메리카노", "category": "커피", "price": 4000})
    assert resp.status_code == 409


@pytest.mark.parametrize("body", [
    {"name": "", "category": "커피", "price": 1000},        # 이름이 빈 문자열
    {"name": "주스", "category": "주스", "price": 1000},     # 없는 분류
    {"name": "공짜", "category": "커피", "price": 0},        # 가격 0
    {"category": "커피", "price": 1000},                   # 이름 없음
])
def test_create_invalid_returns_422(client, body):
    assert client.post("/menu", json=body).status_code == 422


def test_patch_only_price(client):
    resp = client.patch("/menu/1", json={"price": 4800})
    assert resp.status_code == 200
    assert resp.json() == {"name": "아메리카노", "category": "커피", "price": 4800,
                           "is_seasonal": False, "id": 1}


def test_delete_menu(client):
    assert client.delete("/menu/2").status_code == 204
    assert client.get("/menu/2").status_code == 404
```

- **fixture**(Part 9의 [pytest 심화](../part9-tools/02-pytest-advanced))로 테스트마다 `MENU_DB`를 백업했다가 되돌립니다. 메모리 저장소는 모든 테스트가 함께 쓰기 때문에, 이렇게 하지 않으면 메뉴를 추가한 테스트가 다른 테스트의 결과를 바꿉니다. 테스트는 **서로 독립**이어야 합니다.
- `parametrize`로 잘못된 본문 네 가지를 한 테스트 함수로 검사합니다.
- 성공뿐 아니라 404·409·422 같은 **실패 경로**도 테스트합니다. 실제 사고는 대개 실패 경로에서 납니다.

같은 폴더에 pytest 설정 파일을 둡니다. 이유는 아래 실행 결과 뒤에 설명합니다.

```ini
# pytest.ini
[pytest]
asyncio_default_fixture_loop_scope = function
filterwarnings =
    ignore:Using `httpx` with `starlette.testclient`
```

```powershell
python -m pytest -v
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice
configfile: pytest.ini
plugins: anyio-4.16.0, asyncio-1.5.0
asyncio: mode=Mode.STRICT, debug=False, asyncio_default_fixture_loop_scope=function, asyncio_default_test_loop_scope=function
collecting ... collected 11 items

test_main.py::test_list_menu PASSED                                      [  9%]
test_main.py::test_filter_by_category PASSED                             [ 18%]
test_main.py::test_get_missing_menu_returns_404 PASSED                   [ 27%]
test_main.py::test_create_menu PASSED                                    [ 36%]
test_main.py::test_create_duplicate_returns_409 PASSED                   [ 45%]
test_main.py::test_create_invalid_returns_422[body0] PASSED              [ 54%]
test_main.py::test_create_invalid_returns_422[body1] PASSED              [ 63%]
test_main.py::test_create_invalid_returns_422[body2] PASSED              [ 72%]
test_main.py::test_create_invalid_returns_422[body3] PASSED              [ 81%]
test_main.py::test_patch_only_price PASSED                               [ 90%]
test_main.py::test_delete_menu PASSED                                    [100%]

============================= 11 passed in 0.74s ==============================
```

(`plugins:`와 `asyncio:` 줄은 설치된 pytest 플러그인에 따라 다르게 나오거나 나오지 않습니다. 실행 시간은 매번 다릅니다.)

**pytest.ini의 두 줄에 대해.** 설정 파일 없이 실행하면 이 환경에서는 테스트는 모두 통과하지만 경고가 두 개 붙었습니다.

```text
StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
```

- 첫째는 위 경고입니다. FastAPI의 `TestClient`는 Starlette의 것을 그대로 쓰는데, 이 문서에서 쓴 **Starlette 1.10.0**은 `httpx`보다 `httpx2`라는 패키지를 먼저 찾고, 없어서 `httpx`를 쓰면 "앞으로 바뀔 예정"이라는 경고를 냅니다. 테스트 결과에는 영향이 없어서 `filterwarnings`로 이 메시지만 숨겼습니다. 이 위키는 `httpx2`로 바꿔 실행해 보지는 않았으므로, 바꾸려면 FastAPI·Starlette의 공식 안내를 먼저 확인하세요. 테스트 밖에서 `TestClient`를 import할 때도 같은 경고가 한 번 찍힙니다.
- 둘째는 `pytest-asyncio` 플러그인이 설치된 환경에서만 나는 설정 권고(`asyncio_default_fixture_loop_scope`)입니다. 이 플러그인이 없다면 이 줄은 빼도 됩니다(없는데 넣으면 "알 수 없는 설정"이라는 경고가 납니다).

## 자주 하는 실수

### 실수 1. python main.py로 실행한다

```powershell
python main.py
echo $LASTEXITCODE
```

```text
0
```

- **원인**: 아무것도 출력되지 않고 바로 끝납니다. `main.py`는 앱 객체를 **만들기만** 하고, 네트워크 요청을 받는 서버를 띄우는 코드가 없습니다. 오류가 아니라서 더 헷갈립니다.
- **해결**: `python -m uvicorn main:app --reload`로 띄웁니다. 꼭 `python main.py`로 띄우고 싶다면 파일 끝에 다음을 넣는 방법도 있습니다.

```python
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", reload=True)
```

### 실수 2. uvicorn에 앱 이름을 잘못 준다

```powershell
python -m uvicorn main:ap --port 8001
```

```text
ERROR:    Error loading ASGI app. Attribute "ap" not found in module "main".
```

- **원인**: `모듈:객체`에서 객체 이름이 틀렸습니다. 모듈 이름이 틀리면 `Could not import module "..."`이 나옵니다. 파일 이름이 `main.py`인데 `main.py:app`처럼 확장자를 붙여도 실패합니다.
- **해결**: 파일 이름(확장자 없이)과 `FastAPI()`를 담은 변수 이름을 확인합니다. 하위 폴더에 있으면 `app.main:app`처럼 점으로 잇고, 그 폴더에서 실행해야 하는지 확인합니다.

### 실수 3. 포트가 이미 쓰이고 있다

서버를 이미 띄운 상태에서 같은 포트로 또 띄우면 이렇게 됩니다.

```powershell
python -m uvicorn main:app --port 8000
```

```text
INFO:     Started server process [42316]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
ERROR:    [Errno 10048] error while attempting to bind on address ('127.0.0.1', 8000): [winerror 10048] 각 소켓 주소(프로토콜/네트워크 주소/포트)는 하나만 사용할 수 있습니다
INFO:     Waiting for application shutdown.
INFO:     Application shutdown complete.
```

- **원인**: 8000번 포트를 다른 프로세스(대개 깜빡 잊고 켜 둔 이전 서버)가 쓰고 있습니다. macOS/Linux에서는 `[Errno 48]` 또는 `[Errno 98] Address already in use`로 나옵니다.
- **해결**: 켜 둔 서버 터미널을 찾아 Ctrl+C로 끄거나, `--port 8001`처럼 다른 포트를 씁니다. 어느 프로세스인지 모르겠으면 Windows는 `netstat -ano | findstr :8000`, macOS/Linux는 `lsof -i :8000`으로 찾습니다.

### 실수 4. 고정 경로를 매개변수 경로보다 뒤에 둔다

```python
# route_order.py
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/menu/{menu_id}")
def get_menu(menu_id: int):
    return {"menu_id": menu_id}


@app.get("/menu/seasonal")
def seasonal():
    return [{"name": "유자차"}]


client = TestClient(app)
r = client.get("/menu/seasonal")
print(r.status_code, r.json())
```

```text
422 {'detail': [{'type': 'int_parsing', 'loc': ['path', 'menu_id'], 'msg': 'Input should be a valid integer, unable to parse string as an integer', 'input': 'seasonal'}]}
```

(앞서 설명한 `StarletteDeprecationWarning` 한 줄은 생략했습니다.)

- **원인**: FastAPI는 경로를 **등록한 순서대로** 맞춰 봅니다. `/menu/seasonal`은 먼저 등록된 `/menu/{menu_id}`에 걸려 `menu_id="seasonal"`이 되고, 정수가 아니라 422가 났습니다. `seasonal()` 함수는 불리지도 않았습니다.
- **해결**: `/menu/seasonal`, `/menu/count` 같은 **고정 경로를 매개변수 경로보다 위에** 둡니다.

### 실수 5. fastapi 명령을 standard 없이 쓴다

앞의 "서버 띄우기"에서 본 `RuntimeError: To use the fastapi command, please install "fastapi[standard]"`가 이 실수입니다.

- **원인**: `fastapi dev`/`fastapi run`에 필요한 `fastapi-cli` 등은 `fastapi[standard]`로 설치해야 들어옵니다.
- **해결**: `python -m pip install "fastapi[standard]"`로 설치하거나, `python -m uvicorn main:app --reload`를 씁니다.

## 직접 해 보기

문제 1·2·4는 `main.py`에 코드를 **추가**합니다. 추가한 뒤 `TestClient`나 `/docs`로 확인하세요.

### 문제 1 ⭐ 메뉴 개수 세기

`GET /menu/count`를 만드세요. 쿼리 매개변수 `category`(선택)를 주면 그 분류의 개수만, 주지 않으면 전체 개수를 `{"count": 3}` 모양으로 돌려줍니다. 실수 4를 기억하세요.

::: details 정답 보기
`main.py`의 `@app.get("/menu/{menu_id}")` **위에** 추가합니다.

```python
@app.get("/menu/count")
def count_menu(category: str | None = None) -> dict[str, int]:
    items = [m for m in MENU_DB.values() if category is None or m.category == category]
    return {"count": len(items)}
```

```python
>>> from fastapi.testclient import TestClient
>>> from main import app
>>> client = TestClient(app)
>>> client.get("/menu/count").json()
{'count': 3}
>>> client.get("/menu/count", params={"category": "커피"}).json()
{'count': 2}
```

`get_menu` 아래에 두면 `/menu/count`가 `/menu/{menu_id}`에 먼저 걸려 422가 됩니다.
:::

### 문제 2 ⭐⭐ 이름으로 검색하기

`GET /menu/search?q=라테`를 만드세요. 메뉴 이름에 `q`가 들어 있는 메뉴 목록을 돌려주고, `q`는 필수이며 빈 문자열이면 422가 되게 합니다.

::: details 정답 보기
이것도 `get_menu` 위에 둡니다.

```python
@app.get("/menu/search")
def search_menu(q: Annotated[str, Query(min_length=1)]) -> list[Menu]:
    return [m for m in MENU_DB.values() if q in m.name]
```

```python
>>> client.get("/menu/search", params={"q": "라테"}).json()
[{'name': '카페라테', 'category': '커피', 'price': 5000, 'is_seasonal': False, 'id': 2}]
>>> client.get("/menu/search", params={"q": ""}).status_code
422
```

기본값이 없으므로 `q`는 필수 쿼리 매개변수이고, `q`를 아예 빼고 요청해도 422입니다.
:::

### 문제 3 ⭐⭐ limit과 max_price 테스트

`GET /menu`의 `limit`과 `max_price`를 검사하는 테스트 파일 `test_limit.py`를 쓰세요. `limit=2`면 2개, `limit`이 0·101·`"많이"`면 422, `max_price=4500`이면 아메리카노만 나와야 합니다.

::: details 정답 보기
```python
# test_limit.py
import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_limit_two():
    resp = client.get("/menu", params={"limit": 2})
    assert resp.status_code == 200
    assert len(resp.json()) == 2


@pytest.mark.parametrize("limit", [0, 101, "많이"])
def test_limit_invalid(limit):
    assert client.get("/menu", params={"limit": limit}).status_code == 422


def test_max_price():
    names = [m["name"] for m in client.get("/menu", params={"max_price": 4500}).json()]
    assert names == ["아메리카노"]
```

```powershell
python -m pytest test_limit.py -v
```

```text
test_limit.py::test_limit_two PASSED                                     [ 20%]
test_limit.py::test_limit_invalid[0] PASSED                              [ 40%]
test_limit.py::test_limit_invalid[101] PASSED                            [ 60%]
test_limit.py::test_limit_invalid[\ub9ce\uc774] PASSED                   [ 80%]
test_limit.py::test_max_price PASSED                                     [100%]
============================== 5 passed in 0.63s ==============================
```

(앞부분 머리말은 생략했습니다.) 한글 매개변수 값은 테스트 이름에서 `\ub9ce\uc774`처럼 유니코드 이스케이프로 표시됩니다. 이 테스트는 데이터를 바꾸지 않으므로 백업 fixture 없이 모듈 수준의 `client` 하나를 써도 됩니다.
:::

### 문제 4 ⭐⭐⭐ 주문 API

`POST /orders`를 만드세요.

- 본문: `{"items": [{"menu_id": 1, "quantity": 2}, {"menu_id": 3}]}` (수량 기본 1, 1~50, 항목은 1개 이상)
- 응답(201): 줄마다 `name`·`quantity`·`subtotal`과 전체 `total`
- 없는 메뉴가 있으면 404, 항목이 비어 있으면 422

::: details 정답 보기
`main.py` 끝에 추가합니다.

```python
class OrderItem(BaseModel):
    menu_id: int
    quantity: int = Field(default=1, ge=1, le=50)


class OrderIn(BaseModel):
    items: list[OrderItem] = Field(min_length=1)


class OrderLine(BaseModel):
    name: str
    quantity: int
    subtotal: int


class OrderOut(BaseModel):
    lines: list[OrderLine]
    total: int


@app.post("/orders", status_code=status.HTTP_201_CREATED)
def create_order(body: OrderIn) -> OrderOut:
    lines = []
    for item in body.items:
        menu = find_menu(item.menu_id)          # 없으면 404
        lines.append(OrderLine(name=menu.name, quantity=item.quantity,
                               subtotal=menu.price * item.quantity))
    return OrderOut(lines=lines, total=sum(line.subtotal for line in lines))
```

```python
>>> r = client.post("/orders", json={"items": [{"menu_id": 1, "quantity": 2}, {"menu_id": 3}]})
>>> r.status_code, r.json()
(201, {'lines': [{'name': '아메리카노', 'quantity': 2, 'subtotal': 9000}, {'name': '유자차', 'quantity': 1, 'subtotal': 5000}], 'total': 14000})
>>> client.post("/orders", json={"items": [{"menu_id": 9}]}).json()
{'detail': '9번 메뉴가 없습니다'}
>>> client.post("/orders", json={"items": []}).status_code
422
```

- 모델 안에 모델의 리스트(`list[OrderItem]`)를 넣으면 중첩된 JSON도 한 번에 검사됩니다.
- 리스트 필드의 `Field(min_length=1)`은 "항목이 1개 이상"이라는 뜻입니다.
- 가격은 클라이언트가 보낸 값이 아니라 **서버의 메뉴 정보**로 계산합니다. 클라이언트가 보낸 가격을 믿으면 누구나 가격을 바꿔 주문할 수 있습니다.
:::

## 확인 퀴즈

**1.** `@app.get("/menu/{menu_id}")` 아래 함수가 `def get_menu(menu_id: int, detail: bool = False)`라면, `menu_id`와 `detail`은 각각 어디서 값을 받나요?

::: details 정답
`menu_id`는 경로(`/menu/3`), `detail`은 쿼리 문자열(`?detail=true`)에서 받습니다. 경로에 이름이 있으면 경로 매개변수, 없는 단순 타입이면 쿼리 매개변수입니다.
:::

**2.** 클라이언트가 `price`에 `-100`을 보내면 FastAPI는 어떤 상태 코드로 응답하나요? 이때 내 함수는 실행되나요?

::: details 정답
422로 응답하고, 내 함수는 실행되지 않습니다. Pydantic 검사(`gt=0`)가 함수 호출 전에 실패하기 때문입니다.
:::

**3.** PATCH에서 `body.model_dump(exclude_unset=True)`를 쓰는 이유는 무엇인가요?

::: details 정답
클라이언트가 실제로 보낸 필드만 꺼내기 위해서입니다. 쓰지 않으면 보내지 않은 필드가 기본값 `None`으로 들어가 기존 값을 덮어씁니다.
:::

**4.** `pip install fastapi`만 설치한 환경에서 `fastapi dev main.py`를 실행하면 어떻게 되고, 대신 무엇으로 개발 서버를 띄우나요?

::: details 정답
`fastapi[standard]`를 설치하라는 `RuntimeError`가 납니다. `python -m pip install "fastapi[standard]"`로 설치하거나, `python -m uvicorn main:app --reload`로 띄웁니다.
:::

**5.** `TestClient`로 테스트할 때 메모리 저장소(`MENU_DB`)를 테스트마다 되돌려야 하는 이유는 무엇인가요?

::: details 정답
모든 테스트가 같은 저장소를 쓰므로, 한 테스트에서 추가·삭제한 결과가 다른 테스트에 영향을 줍니다. 테스트는 실행 순서와 관계없이 독립적으로 통과해야 합니다.
:::

## 정리

- FastAPI 앱은 `app = FastAPI()`와 `@app.get(...)` 같은 데코레이터를 붙인 함수로 만들고, `python -m uvicorn main:app --reload`로 띄웁니다(`fastapi dev`는 `fastapi[standard]` 설치 시).
- 경로의 `{이름}`은 경로 매개변수, 나머지 단순 타입 매개변수는 쿼리 매개변수, `BaseModel` 타입 매개변수는 요청 본문입니다. `Path`·`Query`·`Field`로 규칙을 붙입니다.
- 검사 실패는 FastAPI가 자동으로 422와 이유를 돌려주고, 내 규칙 위반은 `HTTPException`으로 404·409 등을 돌려줍니다. 성공 코드는 `status_code=`로 201·204를 지정합니다.
- 타입 힌트와 모델이 곧 문서가 되어 `/docs`·`/openapi.json`이 자동으로 생깁니다.
- `TestClient` + pytest로 서버 없이 성공·실패 경로를 모두 테스트하고, 공유 상태는 fixture로 되돌립니다.

## 다음 단계

이제 Part 10의 도구를 모두 배웠습니다. 다음 레슨부터는 세 개의 프로젝트로 지금까지 배운 것을 묶습니다. 첫 프로젝트 [실습 프로젝트 1: 한빛 카페 매출 리포트 자동화](./06-project-sales-report)에서는 여러 달의 판매 CSV를 pandas로 모아 엑셀·콘솔 보고서를 만들고 pytest로 검증합니다.
