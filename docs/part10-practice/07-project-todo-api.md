---
title: '실습 프로젝트 2: 할 일 관리 API 서버'
---

# 실습 프로젝트 2: 할 일 관리 API 서버

<LessonMeta level="실전" :minutes="70" prev="여러 달의 판매 CSV를 모아 콘솔·엑셀 보고서를 만들고 pytest로 검증했습니다." />

## 이번에 배울 것

05 레슨의 메뉴 API는 데이터를 메모리에 두어서 서버를 끄면 모두 사라졌습니다. 이번 프로젝트에서는 **파일 데이터베이스 SQLite**에 저장하는 **할 일(To-do) 관리 API**를 만듭니다. 한빛 카페 직원들이 "원두 주문", "메뉴판 교체" 같은 할 일을 등록하고, 끝내면 체크하고, 남은 일을 보는 서버입니다.

- **요구사항**과 **API 설계**(경로·메서드·상태 코드 표)
- **설계**: API 계층과 저장소(repository) 계층 나누기(Mermaid)
- 표준 라이브러리 **`sqlite3`**: 연결, 테이블 만들기, `?` 자리 표시자, 트랜잭션(commit/rollback)
- FastAPI의 **의존성 주입**(`Depends`)으로 요청마다 DB 연결 열고 닫기
- `Enum`과 Pydantic으로 입력 검사
- **테스트**: 저장소 단위 테스트 + `dependency_overrides`로 임시 DB를 쓰는 API 테스트
- 서버를 껐다 켜도 데이터가 남는지 확인, 확장 과제

## 먼저 알아 둘 것

- 프로젝트 폴더를 만들고 venv를 켭니다. SQLite는 파이썬에 들어 있는 `sqlite3` 모듈을 쓰므로 따로 설치하지 않습니다.

::: code-group
```powershell [Windows]
mkdir C:\py-practice\todo_api
cd C:\py-practice\todo_api
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install fastapi uvicorn httpx pytest
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/todo_api
cd ~/py-practice/todo_api
python3 -m venv .venv
source .venv/bin/activate
python -m pip install fastapi uvicorn httpx pytest
```
:::

- 이 문서는 Python 3.13(내장 SQLite 3.49.1), FastAPI 0.165.0, Pydantic 2.14.4, pytest 9.2.0에서 실행했습니다. 내장 SQLite 버전은 `python -c "import sqlite3; print(sqlite3.sqlite_version)"`으로 확인합니다.
- [05 레슨](./05-fastapi)의 FastAPI 기본(경로·쿼리 매개변수, Pydantic 모델, `HTTPException`, `TestClient`)을 안다고 가정합니다. Part 7의 [enum](../part7-intermediate/05-enum)과 [컨텍스트 매니저](../part7-intermediate/03-context-manager)도 씁니다.
- 완성했을 때의 폴더 구조입니다.

```text
todo_api/
├─ tests/
│   ├─ conftest.py       ← 테스트용 fixture(임시 DB)
│   ├─ test_todo_db.py   ← 저장소 테스트
│   └─ test_todo_api.py  ← API 테스트
├─ todo_db.py            ← 저장소 계층(SQL)
├─ todo_api.py           ← API 계층(FastAPI)
├─ pytest.ini
└─ todo.db               ← 실행하면 생기는 데이터 파일
```

## 비유로 이해하기

- **API 계층**(`todo_api.py`)은 카페의 **주문 창구 직원**입니다. 손님의 주문서(요청)를 받아 양식이 맞는지 확인하고, 창고 담당에게 "원두 주문 건 하나 넣어 주세요"라고 부탁하고, 결과를 손님에게 알려 줍니다. 창고가 어떻게 생겼는지는 모릅니다.
- **저장소 계층**(`todo_db.py`)은 **창고 담당**입니다. 장부(SQLite 파일)에 적고, 찾고, 지우는 일만 합니다. 손님과는 직접 이야기하지 않습니다.
- **트랜잭션**은 장부에 적을 때 "**다 적었으면 도장(commit), 중간에 문제가 생기면 그 페이지는 찢어 버리기(rollback)**"입니다. 반쯤 적힌 기록이 남지 않게 합니다.
- **의존성 주입**은 창구 직원이 출근할 때마다(요청마다) **창고 열쇠를 받고, 퇴근할 때 반납**하는 규칙입니다. 테스트할 때는 진짜 창고 대신 **연습용 창고 열쇠**(임시 DB)를 쥐여 줄 수 있습니다.

## 개념 설명

### 요구사항

| 번호 | 요구사항 | 확인 방법 |
|---|---|---|
| R1 | 할 일을 만들 수 있다(제목 1~100자, 우선순위 low/normal/high, 마감일 선택) | POST → 201 |
| R2 | 잘못된 입력은 422로 거부한다(빈 제목, 없는 우선순위, 없는 날짜) | 테스트 5가지 |
| R3 | 목록을 볼 수 있고, 완료 여부(`done`)·제목 검색(`q`)·페이지(`limit`/`offset`)로 거른다 | 쿼리별 테스트 |
| R4 | 목록은 **미완료 먼저, 그 안에서 우선순위 높은 순**으로 정렬한다 | 저장소 테스트 |
| R5 | 하나 조회·일부 수정(PATCH)·삭제를 할 수 있고, 없는 id는 404 | 테스트 |
| R6 | 전체·완료·남은 개수 통계를 본다 | `/todos/stats` |
| R7 | **서버를 껐다 켜도 데이터가 남는다** | 재시작 후 조회 |
| R8 | 검색어에 따옴표 등이 들어가도 SQL이 깨지거나 조작되지 않는다 | 저장소 테스트 |
| R9 | 테스트는 실제 데이터 파일을 건드리지 않는다 | 임시 DB 사용 |

### API 설계

| 메서드 · 경로 | 설명 | 성공 | 실패 |
|---|---|---|---|
| `POST /todos` | 할 일 만들기 | 201 + 할 일 | 422 |
| `GET /todos` | 목록(`done`, `q`, `limit`, `offset`) | 200 + 목록 | 422 |
| `GET /todos/stats` | 개수 통계 | 200 | - |
| `GET /todos/{todo_id}` | 하나 조회 | 200 | 404 |
| `PATCH /todos/{todo_id}` | 일부 수정 | 200 | 404, 422 |
| `DELETE /todos/{todo_id}` | 삭제 | 204 | 404 |

`/todos/stats`는 05 레슨 자주 하는 실수 4번처럼 `/todos/{todo_id}`보다 **먼저** 등록해야 합니다.

### 설계: 두 계층으로 나누기

```mermaid
flowchart LR
  cl["클라이언트<br/>(httpx · /docs · 브라우저)"] -->|"HTTP"| api["todo_api.py<br/>API 계층<br/>검사 · 상태 코드 · JSON"]
  api -->|"Depends(get_repo)"| dep["get_repo()<br/>요청마다 연결 열기 · 닫기"]
  dep --> repo["todo_db.py<br/>TodoRepository<br/>add · get · list · update · delete"]
  repo -->|"SQL (? 자리 표시자)"| db[("todo.db<br/>SQLite 파일")]
  test["pytest"] -.->|"dependency_overrides"| dep2["임시 DB 저장소"]
  dep2 -.-> tmp[("tmp_path/api.db")]
```

API 계층은 HTTP와 관련된 일(입력 검사, 상태 코드, JSON)만, 저장소 계층은 SQL만 다룹니다. 둘 사이는 `get_repo()`라는 의존성 함수가 잇습니다. 테스트에서는 `dependency_overrides`로 이 연결부만 바꿔 끼워 임시 DB를 씁니다.

이렇게 나누면 저장소를 HTTP 없이 따로 테스트할 수 있고, 나중에 SQLite를 PostgreSQL 같은 다른 DB로 바꿀 때 `todo_db.py`만 고치면 됩니다.

### SQLite와 sqlite3 기초

**SQLite**는 데이터베이스 전체가 **파일 하나**인 가벼운 관계형 데이터베이스입니다. 별도 서버 프로그램이 필요 없고 파이썬에 `sqlite3` 모듈로 들어 있어, 작은 서비스·도구·테스트에 많이 씁니다. **SQL**(Structured Query Language)은 데이터베이스에 "만들어라·넣어라·찾아라·고쳐라·지워라"를 지시하는 언어입니다.

| SQL | 하는 일 | 이 프로젝트에서 |
|---|---|---|
| `CREATE TABLE` | 표(테이블) 만들기 | `todos` 테이블 |
| `INSERT INTO ... VALUES` | 행 넣기 | 할 일 추가 |
| `SELECT ... FROM ... WHERE` | 조건에 맞는 행 찾기 | 조회·목록·검색 |
| `UPDATE ... SET ... WHERE` | 행 고치기 | 완료 체크, 제목 수정 |
| `DELETE FROM ... WHERE` | 행 지우기 | 삭제 |

테이블 정의입니다.

```python
SCHEMA = """
CREATE TABLE IF NOT EXISTS todos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    priority   TEXT    NOT NULL DEFAULT 'normal',
    due_date   TEXT,
    created_at TEXT    NOT NULL
)
"""
```

- `IF NOT EXISTS`는 테이블이 이미 있으면 그냥 넘어가라는 뜻이라, 서버를 켤 때마다 실행해도 안전합니다.
- `INTEGER PRIMARY KEY AUTOINCREMENT`는 행마다 자동으로 1, 2, 3… 번호를 붙이는 기본 키입니다. `AUTOINCREMENT`가 있으면 지운 번호를 다시 쓰지 않습니다.
- SQLite에는 불리언과 날짜 자료형이 따로 없습니다. 그래서 `done`은 0/1 정수로, 날짜는 `"2026-12-01"` 같은 ISO 형식 문자열로 저장합니다. ISO 형식 문자열은 글자순 정렬이 곧 날짜순이라 `<` 비교도 그대로 됩니다.

`sqlite3`의 핵심 사용법입니다.

```python
conn = sqlite3.connect("todo.db")       # 파일이 없으면 새로 만듭니다
conn.row_factory = sqlite3.Row          # 결과를 row["title"]처럼 열 이름으로
cur = conn.execute("SELECT * FROM todos WHERE id = ?", (3,))   # ? 자리에 값
row = cur.fetchone()                    # 한 행 (없으면 None) / fetchall()은 모든 행
with conn:                              # 성공하면 commit, 예외면 rollback
    conn.execute("INSERT INTO todos (title, created_at) VALUES (?, ?)", ("원두 주문", "..."))
conn.close()
```

- **`?` 자리 표시자**에 값을 따로 넘기는 것이 가장 중요합니다. SQL 문장과 값을 분리해서, 값에 따옴표나 SQL 조각이 들어 있어도 **글자로만** 취급됩니다. f-string으로 SQL을 만들면 **SQL 인젝션**(값으로 SQL을 조작하는 공격)에 뚫립니다(자주 하는 실수 2번).
- `with conn:` 블록은 트랜잭션입니다. 블록이 정상으로 끝나면 `commit()`(확정), 예외가 나면 `rollback()`(취소)합니다. `with`가 끝나도 **연결은 닫히지 않으므로** `close()`는 따로 부릅니다.
- `INSERT`·`UPDATE`·`DELETE`는 commit해야 파일에 확정됩니다. commit하지 않으면 다른 연결에서는 보이지 않고, 연결을 닫으면 취소됩니다(자주 하는 실수 3번).

### 1단계: 저장소 계층 — todo_db.py

```python
# todo_db.py
# 할 일을 SQLite 파일에 저장하고 꺼내는 저장소(repository) 계층입니다.
import sqlite3
from datetime import date, datetime
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS todos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0,
    priority   TEXT    NOT NULL DEFAULT 'normal',
    due_date   TEXT,
    created_at TEXT    NOT NULL
)
"""


def connect(db_path: str | Path) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row          # 결과를 열 이름으로 꺼낼 수 있게
    conn.execute(SCHEMA)                    # 테이블이 없으면 만듭니다
    return conn


def _to_dict(row: sqlite3.Row) -> dict:
    d = dict(row)
    d["done"] = bool(d["done"])             # SQLite에는 bool이 없어 0/1로 저장됩니다
    return d


class TodoRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn

    def add(self, title: str, priority: str = "normal", due_date: date | None = None) -> dict:
        now = datetime.now().isoformat(timespec="seconds")
        with self.conn:                     # 블록이 성공하면 commit, 예외면 rollback
            cur = self.conn.execute(
                "INSERT INTO todos (title, priority, due_date, created_at) VALUES (?, ?, ?, ?)",
                (title, priority, due_date.isoformat() if due_date else None, now),
            )
        return self.get(cur.lastrowid)

    def get(self, todo_id: int) -> dict | None:
        row = self.conn.execute("SELECT * FROM todos WHERE id = ?", (todo_id,)).fetchone()
        return _to_dict(row) if row else None

    def list(self, done: bool | None = None, q: str | None = None,
             limit: int = 20, offset: int = 0) -> list[dict]:
        sql = "SELECT * FROM todos WHERE 1 = 1"
        params: list = []
        if done is not None:
            sql += " AND done = ?"
            params.append(int(done))
        if q:
            sql += " AND title LIKE ?"
            params.append(f"%{q}%")
        sql += " ORDER BY done, CASE priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END, id"
        sql += " LIMIT ? OFFSET ?"
        params += [limit, offset]
        return [_to_dict(r) for r in self.conn.execute(sql, params)]

    def update(self, todo_id: int, **changes) -> dict | None:
        if self.get(todo_id) is None:
            return None
        allowed = {"title", "done", "priority", "due_date"}
        sets, params = [], []
        for key, value in changes.items():
            if key not in allowed:
                raise ValueError(f"고칠 수 없는 항목: {key}")
            if key == "done":
                value = int(value)
            elif key == "due_date" and value is not None:
                value = value.isoformat()
            sets.append(f"{key} = ?")       # 열 이름은 위의 허용 목록에서만 옵니다
            params.append(value)
        if sets:
            with self.conn:
                self.conn.execute(f"UPDATE todos SET {', '.join(sets)} WHERE id = ?",
                                  [*params, todo_id])
        return self.get(todo_id)

    def delete(self, todo_id: int) -> bool:
        with self.conn:
            cur = self.conn.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
        return cur.rowcount == 1

    def stats(self) -> dict:
        row = self.conn.execute(
            "SELECT COUNT(*) AS total, COALESCE(SUM(done), 0) AS done FROM todos"
        ).fetchone()
        return {"total": row["total"], "done": row["done"], "open": row["total"] - row["done"]}
```

짚어 둘 곳입니다.

- **저장소는 연결을 받기만** 합니다(`__init__(self, conn)`). 연결을 언제 열고 닫을지는 바깥(API 계층, 테스트)이 정합니다. 그래서 테스트에서 임시 DB 연결을 넣을 수 있습니다.
- `add()`는 `cur.lastrowid`(방금 넣은 행의 id)로 다시 조회해 돌려줍니다. 서버가 정한 값(id, `created_at`, 기본값)까지 포함된 완전한 행을 돌려주기 위해서입니다.
- `list()`는 조건이 있을 때만 `AND ...`와 값을 덧붙입니다. `WHERE 1 = 1`은 항상 참인 조건으로, 뒤에 `AND`를 일정하게 붙일 수 있게 하는 관용구입니다. 검색어도 `LIKE ?`에 `%검색어%`를 **값으로** 넘깁니다.
- 정렬의 `CASE priority WHEN 'high' THEN 0 ...`은 글자인 우선순위를 숫자로 바꿔 정렬합니다. 글자순(`high` → `low` → `normal`)으로 정렬하면 원하는 순서가 안 나옵니다(R4).
- `update()`는 고칠 항목에 따라 `SET` 절을 만듭니다. **열 이름은 `?`로 넘길 수 없어서** 문자열로 이어 붙이는데, 그래서 허용 목록(`allowed`)에 있는 이름만 받습니다. 값은 여전히 `?`로 넘깁니다.
- `delete()`는 `cur.rowcount`(영향받은 행 수)로 실제로 지웠는지 알려 줍니다.
- `COALESCE(SUM(done), 0)`은 행이 하나도 없을 때 `SUM`이 `NULL`이 되는 것을 0으로 바꿉니다.

### 2단계: API 계층 — todo_api.py

```python
# todo_api.py
# 할 일 관리 API 서버 (FastAPI + SQLite)
import os
from collections.abc import Iterator
from datetime import date, datetime
from enum import Enum
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, status
from pydantic import BaseModel, Field

from todo_db import TodoRepository, connect

DB_PATH = os.environ.get("TASKS_DB_PATH", "todo.db")

app = FastAPI(title="할 일 관리 API", version="1.0.0")


class Priority(str, Enum):
    low = "low"
    normal = "normal"
    high = "high"


class TodoCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    priority: Priority = Priority.normal
    due_date: date | None = None


class TodoUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    done: bool | None = None
    priority: Priority | None = None
    due_date: date | None = None


class Todo(BaseModel):
    id: int
    title: str
    done: bool
    priority: Priority
    due_date: date | None
    created_at: datetime


class Stats(BaseModel):
    total: int
    done: int
    open: int


def get_repo() -> Iterator[TodoRepository]:
    """요청마다 DB 연결을 열고, 응답이 끝나면 닫습니다."""
    conn = connect(DB_PATH)
    try:
        yield TodoRepository(conn)
    finally:
        conn.close()


Repo = Annotated[TodoRepository, Depends(get_repo)]


def not_found(todo_id: int) -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                         detail=f"{todo_id}번 할 일이 없습니다")


@app.post("/todos", status_code=status.HTTP_201_CREATED)
def create_todo(body: TodoCreate, repo: Repo) -> Todo:
    return Todo(**repo.add(body.title, body.priority.value, body.due_date))


@app.get("/todos")
def list_todos(
    repo: Repo,
    done: bool | None = None,
    q: Annotated[str | None, Query(max_length=50)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> list[Todo]:
    return [Todo(**t) for t in repo.list(done=done, q=q, limit=limit, offset=offset)]


@app.get("/todos/stats")
def todo_stats(repo: Repo) -> Stats:
    return Stats(**repo.stats())


@app.get("/todos/{todo_id}")
def get_todo(todo_id: int, repo: Repo) -> Todo:
    todo = repo.get(todo_id)
    if todo is None:
        raise not_found(todo_id)
    return Todo(**todo)


@app.patch("/todos/{todo_id}")
def update_todo(todo_id: int, body: TodoUpdate, repo: Repo) -> Todo:
    changes = body.model_dump(exclude_unset=True)
    if "priority" in changes and changes["priority"] is not None:
        changes["priority"] = changes["priority"].value
    todo = repo.update(todo_id, **changes)
    if todo is None:
        raise not_found(todo_id)
    return Todo(**todo)


@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, repo: Repo) -> None:
    if not repo.delete(todo_id):
        raise not_found(todo_id)
```

짚어 둘 곳입니다.

- **DB 경로는 환경 변수**(`TASKS_DB_PATH`)로 바꿀 수 있고, 없으면 `todo.db`를 씁니다. 개발·운영·실습마다 다른 파일을 쓰기 쉽습니다.
- `Priority(str, Enum)`은 `"low"`, `"normal"`, `"high"`만 허용하는 열거형입니다. Pydantic이 이 세 값이 아니면 422를 돌려주고, `/docs`에는 고를 수 있는 값 목록으로 표시됩니다. `str`을 함께 상속해서 JSON에는 글자로 나갑니다.
- `due_date: date | None`이면 Pydantic이 `"2026-12-01"`을 `date` 객체로 바꿔 주고, `"2026-13-01"` 같은 없는 날짜는 422로 거부합니다(R2).
- 응답 모델 `Todo`의 `created_at: datetime`은 DB의 문자열을 `datetime`으로 검사·변환해 응답합니다.
- **`get_repo()`가 의존성 함수**입니다. 경로 처리 함수의 매개변수에 `repo: Repo`(= `Annotated[TodoRepository, Depends(get_repo)]`)를 적으면, FastAPI가 요청마다 `get_repo()`를 불러 `yield`한 값을 넘겨주고, **응답을 보낸 뒤** `finally`의 `conn.close()`를 실행합니다. 요청이 실패해도 연결이 닫힙니다.
- **연결을 요청마다 여는 이유**: FastAPI는 `def` 경로 함수를 여러 스레드에서 실행하는데, `sqlite3` 연결은 기본적으로 **만든 스레드에서만** 쓸 수 있습니다. 모듈에 연결 하나를 만들어 두고 함께 쓰면 오류가 납니다(자주 하는 실수 1번). SQLite 연결은 파일을 여는 정도라 매번 열어도 가볍습니다.
- `Repo`처럼 `Annotated` 타입에 이름을 붙여 두면 여러 함수에서 짧게 재사용할 수 있습니다.

### 실행 결과: 데이터가 남는지 확인

서버를 띄우고(터미널 1), 다른 터미널(터미널 2)에서 요청을 보냅니다.

```powershell
python -m uvicorn todo_api:app --port 8000
```

```text
INFO:     Started server process [26316]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

요청을 보내는 스크립트입니다. `seed`를 주면 할 일을 만들고 고치고 지운 뒤 목록을 보고, 주지 않으면 목록과 통계만 봅니다.

```python
# demo_client.py
# 띄워 둔 할 일 API에 요청을 보내 봅니다.
import sys

import httpx

BASE_URL = "http://127.0.0.1:8000"


def show(resp: httpx.Response) -> None:
    print(f"{resp.request.method:6} {resp.request.url.path:16} → {resp.status_code} {resp.text}")


with httpx.Client(base_url=BASE_URL, timeout=5) as client:
    if sys.argv[1:] == ["seed"]:
        show(client.post("/todos", json={"title": "원두 주문", "priority": "high", "due_date": "2026-12-01"}))
        show(client.post("/todos", json={"title": "메뉴판 교체", "priority": "low"}))
        show(client.post("/todos", json={"title": "영수증 정리"}))
        show(client.patch("/todos/1", json={"done": True}))
        show(client.delete("/todos/2"))
        show(client.get("/todos/2"))
    show(client.get("/todos"))
    show(client.get("/todos/stats"))
```

```powershell
python demo_client.py seed
```

```text
POST   /todos           → 201 {"id":1,"title":"원두 주문","done":false,"priority":"high","due_date":"2026-12-01","created_at":"2026-11-30T22:07:34"}
POST   /todos           → 201 {"id":2,"title":"메뉴판 교체","done":false,"priority":"low","due_date":null,"created_at":"2026-11-30T22:07:34"}
POST   /todos           → 201 {"id":3,"title":"영수증 정리","done":false,"priority":"normal","due_date":null,"created_at":"2026-11-30T22:07:34"}
PATCH  /todos/1         → 200 {"id":1,"title":"원두 주문","done":true,"priority":"high","due_date":"2026-12-01","created_at":"2026-11-30T22:07:34"}
DELETE /todos/2         → 204 
GET    /todos/2         → 404 {"detail":"2번 할 일이 없습니다"}
GET    /todos           → 200 [{"id":3,"title":"영수증 정리","done":false,"priority":"normal","due_date":null,"created_at":"2026-11-30T22:07:34"},{"id":1,"title":"원두 주문","done":true,"priority":"high","due_date":"2026-12-01","created_at":"2026-11-30T22:07:34"}]
GET    /todos/stats     → 200 {"total":2,"done":1,"open":1}
```

- `created_at`은 할 일을 만든 시각이라 실행할 때마다 다릅니다.
- 목록에서 미완료인 "영수증 정리"(id 3)가 완료된 "원두 주문"(id 1)보다 앞에 왔습니다(R4).

이제 **터미널 1에서 Ctrl+C로 서버를 끄고 다시 띄운 뒤**, `seed` 없이 목록만 봅니다.

```powershell
python demo_client.py
```

```text
GET    /todos           → 200 [{"id":3,"title":"영수증 정리","done":false,"priority":"normal","due_date":null,"created_at":"2026-11-30T22:07:34"},{"id":1,"title":"원두 주문","done":true,"priority":"high","due_date":"2026-12-01","created_at":"2026-11-30T22:07:34"}]
GET    /todos/stats     → 200 {"total":2,"done":1,"open":1}
```

서버를 다시 켰는데도 데이터가 그대로 있습니다(R7). 데이터는 폴더의 `todo.db` 파일(이 실행에서는 12,288바이트)에 들어 있고, 파이썬으로 직접 열어 볼 수도 있습니다.

```python
>>> import sqlite3
>>> c = sqlite3.connect("todo.db")
>>> for r in c.execute("SELECT id, title, done, priority, due_date FROM todos"):
...     print(r)
...
(1, '원두 주문', 1, 'high', '2026-12-01')
(3, '영수증 정리', 0, 'normal', None)
```

DB 안에서는 `done`이 0/1로, 날짜가 문자열로 저장된 것을 볼 수 있습니다. 지운 id 2는 다시 쓰이지 않습니다(`AUTOINCREMENT`).

::: danger 데이터 파일을 지우면 할 일이 모두 사라집니다
`todo.db`가 곧 데이터베이스입니다. 이 파일을 지우거나 덮어쓰면 모든 할 일이 영구히 사라집니다. 서버가 켜져 있는 동안 파일을 복사하면 쓰는 도중의 내용이 섞일 수 있으니, 백업은 서버를 끄고 하거나 확장 과제 4처럼 프로그램으로 내보냅니다. 또 `todo.db`는 실제 데이터이므로 Git 저장소에 올리지 않도록 `.gitignore`에 넣으세요.
:::

### 테스트

테스트는 두 층으로 씁니다. **저장소 테스트**는 HTTP 없이 SQL 동작을, **API 테스트**는 `TestClient`로 상태 코드와 JSON을 확인합니다. 둘 다 `tmp_path`의 임시 DB를 써서 실제 `todo.db`를 건드리지 않습니다(R9).

공통 fixture는 `tests/conftest.py`에 둡니다. pytest는 이 이름의 파일에 있는 fixture를 같은 폴더의 모든 테스트 파일에서 import 없이 쓸 수 있게 해 줍니다.

```python
# tests/conftest.py
import pytest
from fastapi.testclient import TestClient

from todo_api import app, get_repo
from todo_db import TodoRepository, connect


@pytest.fixture
def repo(tmp_path):
    """테스트마다 비어 있는 임시 DB 파일을 씁니다."""
    conn = connect(tmp_path / "test.db")
    yield TodoRepository(conn)
    conn.close()


@pytest.fixture
def client(tmp_path):
    db_file = tmp_path / "api.db"

    def override_repo():
        conn = connect(db_file)
        try:
            yield TodoRepository(conn)
        finally:
            conn.close()

    app.dependency_overrides[get_repo] = override_repo   # 실제 DB 대신 임시 DB
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
```

- `app.dependency_overrides[get_repo] = override_repo`는 "앞으로 `get_repo`가 필요한 곳에는 `override_repo`를 대신 써라"는 뜻입니다. API 코드는 한 줄도 바꾸지 않고 저장소만 바꿔 끼웠습니다. 의존성 주입을 쓴 가장 큰 이유입니다.
- 테스트가 끝나면 `clear()`로 원래대로 돌려놓습니다. 그렇지 않으면 다른 테스트 파일에 영향을 줍니다.
- 테스트마다 `tmp_path`가 새 폴더라서 DB가 항상 빈 상태로 시작합니다. 그래서 테스트 안에서 "첫 할 일의 id는 1"이라고 가정할 수 있습니다.

```python
# tests/test_todo_db.py
from datetime import date

import pytest


def test_add_and_get(repo):
    todo = repo.add("원두 주문", "high", date(2026, 12, 1))
    assert todo["id"] == 1
    assert todo["done"] is False
    assert repo.get(1)["due_date"] == "2026-12-01"


def test_list_orders_by_done_then_priority(repo):
    repo.add("메뉴판 교체", "low")
    repo.add("원두 주문", "high")
    repo.add("영수증 정리")
    repo.update(2, done=True)
    assert [t["title"] for t in repo.list()] == ["영수증 정리", "메뉴판 교체", "원두 주문"]


def test_search_is_parameterized(repo):
    repo.add("원두 주문")
    # 따옴표가 섞인 검색어도 SQL을 깨뜨리지 않고 '글자'로만 취급됩니다
    assert repo.list(q="' OR 1=1 --") == []


def test_update_rejects_unknown_field(repo):
    repo.add("원두 주문")
    with pytest.raises(ValueError, match="고칠 수 없는 항목"):
        repo.update(1, id=99)


def test_delete_and_stats(repo):
    repo.add("a")
    repo.add("b")
    repo.update(1, done=True)
    assert repo.stats() == {"total": 2, "done": 1, "open": 1}
    assert repo.delete(2) is True
    assert repo.delete(2) is False
```

```python
# tests/test_todo_api.py
import pytest


def create(client, **body):
    resp = client.post("/todos", json={"title": "기본 할 일", **body})
    assert resp.status_code == 201
    return resp.json()


def test_create_returns_201_and_todo(client):
    todo = create(client, title="원두 주문", priority="high", due_date="2026-12-01")
    assert todo["id"] == 1
    assert todo["title"] == "원두 주문"
    assert todo["done"] is False
    assert todo["priority"] == "high"
    assert todo["due_date"] == "2026-12-01"
    assert "created_at" in todo


@pytest.mark.parametrize("body", [
    {"title": ""},
    {"title": "x" * 101},
    {"title": "원두", "priority": "urgent"},
    {"title": "원두", "due_date": "2026-13-01"},
    {},
])
def test_create_invalid_returns_422(client, body):
    assert client.post("/todos", json=body).status_code == 422


def test_get_missing_returns_404(client):
    resp = client.get("/todos/99")
    assert resp.status_code == 404
    assert resp.json() == {"detail": "99번 할 일이 없습니다"}


def titles(resp):
    return [t["title"] for t in resp.json()]


def test_list_filter_and_search(client):
    create(client, title="원두 주문")
    create(client, title="우유 주문")
    create(client, title="메뉴판 교체")
    client.patch("/todos/2", json={"done": True})
    assert titles(client.get("/todos", params={"done": False})) == ["원두 주문", "메뉴판 교체"]
    assert titles(client.get("/todos", params={"q": "주문"})) == ["원두 주문", "우유 주문"]
    assert titles(client.get("/todos", params={"limit": 1, "offset": 1})) == ["메뉴판 교체"]


def test_patch_changes_only_sent_fields(client):
    create(client, title="원두 주문", priority="high")
    resp = client.patch("/todos/1", json={"done": True})
    assert resp.status_code == 200
    body = resp.json()
    assert (body["title"], body["priority"], body["done"]) == ("원두 주문", "high", True)


def test_delete_then_404(client):
    create(client)
    assert client.delete("/todos/1").status_code == 204
    assert client.delete("/todos/1").status_code == 404


def test_stats(client):
    create(client)
    create(client)
    client.patch("/todos/1", json={"done": True})
    assert client.get("/todos/stats").json() == {"total": 2, "done": 1, "open": 1}


def test_data_survives_new_connection(client):
    create(client, title="지속성 확인")
    # 요청마다 연결을 새로 열기 때문에, 다음 요청에서도 보이면 파일에 저장된 것입니다
    assert client.get("/todos/1").json()["title"] == "지속성 확인"
```

- `created_at`은 실행 시각이라 값을 비교하지 않고 **있는지만** 확인했습니다. 시각처럼 매번 바뀌는 값은 테스트에서 정확한 값을 비교하지 않습니다.
- `test_search_is_parameterized`는 SQL 인젝션 시도 문자열이 그냥 "그런 제목은 없음"으로 끝나는지 확인합니다(R8).
- 목록 테스트에서 `limit=1, offset=1`은 "정렬된 목록의 두 번째 하나"입니다. 미완료 두 개(원두 주문, 메뉴판 교체) 다음에 완료된 우유 주문이 오므로 두 번째는 메뉴판 교체입니다.

pytest 설정입니다(각 줄의 이유는 [05 레슨](./05-fastapi)과 [06 레슨](./06-project-sales-report)에서 설명했습니다).

```ini
# pytest.ini
[pytest]
pythonpath = .
testpaths = tests
asyncio_default_fixture_loop_scope = function
filterwarnings =
    ignore:Using `httpx` with `starlette.testclient`
```

```powershell
python -m pytest -v
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\todo_api\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice\todo_api
configfile: pytest.ini
testpaths: tests
plugins: anyio-4.16.0, asyncio-1.5.0
asyncio: mode=Mode.STRICT, debug=False, asyncio_default_fixture_loop_scope=function, asyncio_default_test_loop_scope=function
collecting ... collected 17 items

tests/test_todo_api.py::test_create_returns_201_and_todo PASSED          [  5%]
tests/test_todo_api.py::test_create_invalid_returns_422[body0] PASSED    [ 11%]
tests/test_todo_api.py::test_create_invalid_returns_422[body1] PASSED    [ 17%]
tests/test_todo_api.py::test_create_invalid_returns_422[body2] PASSED    [ 23%]
tests/test_todo_api.py::test_create_invalid_returns_422[body3] PASSED    [ 29%]
tests/test_todo_api.py::test_create_invalid_returns_422[body4] PASSED    [ 35%]
tests/test_todo_api.py::test_get_missing_returns_404 PASSED              [ 41%]
tests/test_todo_api.py::test_list_filter_and_search PASSED               [ 47%]
tests/test_todo_api.py::test_patch_changes_only_sent_fields PASSED       [ 52%]
tests/test_todo_api.py::test_delete_then_404 PASSED                      [ 58%]
tests/test_todo_api.py::test_stats PASSED                                [ 64%]
tests/test_todo_api.py::test_data_survives_new_connection PASSED         [ 70%]
tests/test_todo_db.py::test_add_and_get PASSED                           [ 76%]
tests/test_todo_db.py::test_list_orders_by_done_then_priority PASSED     [ 82%]
tests/test_todo_db.py::test_search_is_parameterized PASSED               [ 88%]
tests/test_todo_db.py::test_update_rejects_unknown_field PASSED          [ 94%]
tests/test_todo_db.py::test_delete_and_stats PASSED                      [100%]

============================= 17 passed in 0.48s ==============================
```

(`plugins:`·`asyncio:` 줄은 설치된 플러그인에 따라 다릅니다. 실행 시간은 매번 다릅니다.)

### 더 나아가려면

이 프로젝트는 학습용으로 단순하게 만들었습니다. 실제 서비스로 키우려면 다음을 생각합니다.

- **인증**: 지금은 누구나 할 일을 지울 수 있습니다. 03 레슨처럼 API 키 헤더를 확인하거나 로그인 토큰(OAuth2, JWT)을 붙입니다. 키는 환경 변수로 넘깁니다.
- **동시 쓰기**: SQLite는 쓰기를 한 번에 하나씩만 합니다. 사용자가 많아지면 PostgreSQL·MySQL 같은 서버형 DB로 옮깁니다. 저장소 계층을 나눠 두었으므로 `todo_db.py`만 바꾸면 됩니다.
- **ORM과 마이그레이션**: SQL을 직접 쓰는 대신 SQLAlchemy 같은 ORM(객체로 DB를 다루는 도구)과, 테이블 구조 변경 이력을 관리하는 마이그레이션 도구(Alembic 등)를 씁니다.
- **배포**: `--reload` 없이 띄우고, 프로세스 관리자나 컨테이너로 운영합니다.

## 자주 하는 실수

### 실수 1. 모듈에 연결 하나를 만들어 여러 요청이 함께 쓴다

```python
# m1_thread.py
import sqlite3

from fastapi import FastAPI
from fastapi.testclient import TestClient

conn = sqlite3.connect("shared.db")          # 모듈을 불러올 때 한 번만 연결
conn.execute("CREATE TABLE IF NOT EXISTS t (x INTEGER)")
app = FastAPI()


@app.get("/count")
def count():
    return {"count": conn.execute("SELECT COUNT(*) FROM t").fetchone()[0]}


client = TestClient(app)
print(client.get("/count").json())
```

```text
Traceback (most recent call last):
  File "C:\py-practice\todo_api\m1_thread.py", line 18, in <module>
    print(client.get("/count").json())
          ~~~~~~~~~~^^^^^^^^^^
...
  File "C:\py-practice\todo_api\m1_thread.py", line 14, in count
    return {"count": conn.execute("SELECT COUNT(*) FROM t").fetchone()[0]}
                     ~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^
sqlite3.ProgrammingError: SQLite objects created in a thread can only be used in that same thread. The object was created in thread id 47428 and this is thread id 44376.
```

(FastAPI·Starlette·httpx 내부 단계 120여 줄은 `...`로 줄였습니다. 스레드 번호는 실행할 때마다 다릅니다.)

- **원인**: 연결은 프로그램을 시작한 스레드에서 만들어졌는데, FastAPI는 `def` 경로 함수를 **다른 스레드**(스레드 풀)에서 실행합니다. `sqlite3`는 기본으로 연결을 만든 스레드 밖에서 쓰지 못하게 막습니다(Part 8의 [threading](../part8-advanced/02-threading)).
- **해결**: 이 프로젝트처럼 `Depends`로 **요청마다 연결을 열고 닫습니다.** `sqlite3.connect(..., check_same_thread=False)`로 검사를 끄는 방법도 있지만, 그러면 여러 스레드가 한 연결을 동시에 쓰지 않도록 직접 잠금을 관리해야 해서 입문 단계에서는 권하지 않습니다.

### 실수 2. f-string으로 SQL을 만든다(SQL 인젝션)

```python
# m2_injection.py
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE todos (title TEXT, secret TEXT)")
conn.executemany("INSERT INTO todos VALUES (?, ?)",
                 [("원두 주문", "공개"), ("금고 비밀번호 변경", "비공개")])


def search_bad(q: str):
    sql = f"SELECT title FROM todos WHERE secret = '공개' AND title LIKE '%{q}%'"
    return conn.execute(sql).fetchall()


def search_good(q: str):
    sql = "SELECT title FROM todos WHERE secret = '공개' AND title LIKE ?"
    return conn.execute(sql, (f"%{q}%",)).fetchall()


print("정상 검색:", search_bad("원두"))
attack = "%' OR secret = '비공개' --"
print("공격 검색(위험):", search_bad(attack))
print("공격 검색(안전):", search_good(attack))
print("따옴표 검색(위험):", search_bad("사장님's"))
```

```text
정상 검색: [('원두 주문',)]
공격 검색(위험): [('원두 주문',), ('금고 비밀번호 변경',)]
공격 검색(안전): []
Traceback (most recent call last):
  File "C:\py-practice\todo_api\m2_injection.py", line 24, in <module>
    print("따옴표 검색(위험):", search_bad("사장님's"))
                                ~~~~~~~~~~^^^^^^^^^^^^
  File "C:\py-practice\todo_api\m2_injection.py", line 12, in search_bad
    return conn.execute(sql).fetchall()
           ~~~~~~~~~~~~^^^^^
sqlite3.OperationalError: near "s": syntax error
```

- **원인**: f-string은 검색어를 SQL **문장 안에** 그대로 끼워 넣습니다. 공격 문자열의 `'`가 문자열을 닫고, `OR secret = '비공개'`가 조건을 덧붙이고, `--`가 뒤를 주석으로 만들어서 **보이면 안 되는 비공개 행**까지 나왔습니다. 악의가 없어도 `사장님's`처럼 따옴표가 든 검색어만으로 SQL 문법 오류가 납니다. `:memory:`는 파일 대신 메모리에 만드는 임시 DB입니다.
- **해결**: 값은 **항상 `?` 자리 표시자**로 넘깁니다. 같은 공격 문자열이 `search_good`에서는 "그런 제목은 없음"으로 끝났습니다. 열 이름처럼 `?`로 넘길 수 없는 부분은 `update()`처럼 허용 목록으로 제한합니다.

::: danger SQL 인젝션은 실제 사고의 단골 원인입니다
사용자 입력(쿼리 매개변수, 본문, 헤더, 파일 내용)이 SQL 문장에 문자열로 이어 붙는 곳이 하나라도 있으면 데이터 유출·삭제로 이어질 수 있습니다. 코드 리뷰에서 `execute(f"...")`나 `execute("..." + 값)`을 보면 반드시 짚으세요.
:::

### 실수 3. commit을 잊는다

```python
# m3_commit.py
import sqlite3
from pathlib import Path

Path("commit_demo.db").unlink(missing_ok=True)
a = sqlite3.connect("commit_demo.db")
a.execute("CREATE TABLE todos (title TEXT)")
a.commit()
a.execute("INSERT INTO todos VALUES ('원두 주문')")   # commit 안 함
print("같은 연결:", a.execute("SELECT COUNT(*) FROM todos").fetchone()[0])

b = sqlite3.connect("commit_demo.db")               # 다른 연결(다른 요청이라고 생각)
print("다른 연결:", b.execute("SELECT COUNT(*) FROM todos").fetchone()[0])
a.close()                                           # commit 없이 닫으면 취소됨
print("닫은 뒤:", b.execute("SELECT COUNT(*) FROM todos").fetchone()[0])
b.close()
```

```text
같은 연결: 1
다른 연결: 0
닫은 뒤: 0
```

- **원인**: 넣은 연결에서는 1개로 보이지만 commit하지 않았기 때문에 다른 연결에서는 0개이고, 연결을 닫자 넣은 내용이 사라졌습니다. 요청마다 연결을 여는 API에서는 "넣었다는 응답은 왔는데 다시 조회하면 없는" 증상으로 나타납니다. 오류 메시지가 없어서 찾기 어렵습니다.
- **해결**: 쓰기 작업은 `with conn:` 블록 안에서 합니다. 블록이 끝날 때 자동으로 commit됩니다. 이 프로젝트의 `test_data_survives_new_connection`이 이 실수를 잡는 테스트입니다.

::: danger unlink는 파일을 바로 지웁니다
`Path("commit_demo.db").unlink(missing_ok=True)`는 실습을 다시 하려고 이전 DB 파일을 지우는 코드입니다. 휴지통을 거치지 않으니, 파일 이름을 실제 데이터 파일(`todo.db`)로 바꿔 쓰지 마세요.
:::

### 실수 4. 테스트가 실제 DB 파일을 쓴다

이것도 트레이스백이 없는 실수입니다. `dependency_overrides` 없이 `TestClient(app)`으로 테스트하면 테스트가 **실제 `todo.db`** 에 할 일을 만들고 지웁니다. 그러면

- 실행할 때마다 데이터가 쌓여 "첫 할 일의 id는 1" 같은 가정이 깨지고, 테스트가 두 번째 실행부터 실패합니다.
- 더 나쁘면 테스트가 실제 데이터를 지웁니다.

**해결**: 저장소를 의존성으로 받게 만들고, 테스트에서는 `tmp_path`의 임시 DB로 바꿔 끼웁니다(R9). 환경 변수 `TASKS_DB_PATH`를 테스트 전용 경로로 바꾸는 방법도 있지만, `DB_PATH`는 모듈을 import할 때 한 번 읽히므로 import 전에 설정해야 하는 함정이 있어 `dependency_overrides`가 더 확실합니다.

## 직접 해 보기

확장 과제입니다. 문제 1·2는 `todo_api.py`의 `@app.get("/todos/{todo_id}")` **위에** 경로를 추가합니다.

### 확장 과제 1 ⭐⭐ 마감 지난 할 일

`GET /todos/overdue?today=2026-11-30`을 만드세요. **완료되지 않았고** 마감일이 `today`보다 이전인 할 일을 마감일 순으로 돌려줍니다. `today`를 주지 않으면 오늘 날짜를 씁니다.

::: details 정답 보기
```python
@app.get("/todos/overdue")
def overdue_todos(repo: Repo, today: date | None = None) -> list[Todo]:
    base = (today or date.today()).isoformat()
    rows = repo.conn.execute(
        "SELECT * FROM todos WHERE done = 0 AND due_date IS NOT NULL AND due_date < ? "
        "ORDER BY due_date",
        (base,),
    ).fetchall()
    return [Todo(**{**dict(r), "done": bool(r["done"])}) for r in rows]
```

- 날짜를 ISO 문자열로 저장했기 때문에 `due_date < ?`의 문자열 비교가 곧 날짜 비교입니다.
- `today`를 매개변수로 받게 한 것은 **테스트를 위해서**입니다. 함수 안에서 `date.today()`만 쓰면 테스트 결과가 실행하는 날짜에 따라 달라집니다.
- 여기서는 짧게 쓰려고 API 함수에서 `repo.conn`으로 SQL을 바로 실행했습니다. 계층을 지키려면 `TodoRepository`에 `overdue(today)` 메서드를 만들어 옮기는 것이 좋습니다. 그 정리도 연습해 보세요.

검증 테스트는 문제 3에 있습니다.
:::

### 확장 과제 2 ⭐⭐ 완료 토글

`POST /todos/{todo_id}/toggle`을 만드세요. 완료면 미완료로, 미완료면 완료로 바꾸고 바뀐 할 일을 돌려줍니다. 없는 id는 404입니다.

::: details 정답 보기
```python
@app.post("/todos/{todo_id}/toggle")
def toggle_todo(todo_id: int, repo: Repo) -> Todo:
    todo = repo.get(todo_id)
    if todo is None:
        raise not_found(todo_id)
    return Todo(**repo.update(todo_id, done=not todo["done"]))
```

경로가 `/todos/{todo_id}/toggle`로 끝까지 다르기 때문에 `GET /todos/{todo_id}`와 겹치지 않습니다. 같은 요청을 두 번 보내면 결과가 달라지므로(멱등이 아님) GET이 아니라 POST를 씁니다.
:::

### 확장 과제 3 ⭐⭐ 확장 기능 테스트

문제 1·2의 경로를 테스트하세요. 마감 지난 할 일은 "지난 미완료", "오늘 마감", "지난 완료", "마감 없음" 네 가지를 만들어 첫 번째만 나오는지 확인합니다.

::: details 정답 보기
`conftest.py`의 `client` fixture를 그대로 씁니다(문제 1·2의 코드를 `todo_api.py`에 넣은 상태).

```python
# tests/test_extensions.py
def test_overdue(client):
    client.post("/todos", json={"title": "지난 일", "due_date": "2026-11-20"})
    client.post("/todos", json={"title": "오늘 할 일", "due_date": "2026-11-30"})
    client.post("/todos", json={"title": "끝낸 지난 일", "due_date": "2026-11-01"})
    client.post("/todos", json={"title": "마감 없음"})
    client.patch("/todos/3", json={"done": True})
    resp = client.get("/todos/overdue", params={"today": "2026-11-30"})
    assert [t["title"] for t in resp.json()] == ["지난 일"]


def test_toggle(client):
    client.post("/todos", json={"title": "원두 주문"})
    assert client.post("/todos/1/toggle").json()["done"] is True
    assert client.post("/todos/1/toggle").json()["done"] is False
    assert client.post("/todos/9/toggle").status_code == 404
```

```powershell
python -m pytest tests/test_extensions.py -v
```

```text
tests/test_extensions.py::test_overdue PASSED                            [ 50%]
tests/test_extensions.py::test_toggle PASSED                             [100%]
============================== 2 passed in 0.21s ==============================
```

(머리말은 생략했습니다.) "오늘 마감"은 `<` 비교라 빠지고, "끝낸 지난 일"은 완료라 빠지고, "마감 없음"은 `IS NOT NULL`로 빠집니다. 경계값(오늘)과 빈 값(마감 없음)을 일부러 넣은 것이 이 테스트의 핵심입니다.
:::

### 확장 과제 4 ⭐⭐⭐ JSON 백업과 복원

명령줄 도구 `backup.py`를 만드세요.

- `python backup.py backup todo.db todo_backup.json`: 모든 할 일을 JSON으로 저장(한글이 그대로 보이게)
- `python backup.py restore todo_backup.json restored.db`: JSON에서 **새** DB로 복원. 대상 파일이 이미 있으면 덮어쓰지 않고 멈춤
- 하위 명령은 `argparse`의 `add_subparsers`로 만듭니다.

::: details 정답 보기
```python
# backup.py
# 할 일 DB를 JSON 파일로 백업하거나, JSON 파일에서 새 DB로 복원합니다.
import argparse
import json
import sys
from datetime import date
from pathlib import Path

from todo_db import TodoRepository, connect


def backup(db: Path, out: Path) -> int:
    conn = connect(db)
    todos = TodoRepository(conn).list(limit=10_000)
    conn.close()
    out.write_text(json.dumps(todos, ensure_ascii=False, indent=2), encoding="utf-8")
    return len(todos)


def restore(src: Path, db: Path) -> int:
    if db.exists():
        raise SystemExit(f"{db}가 이미 있습니다. 덮어쓰지 않으려고 멈춥니다.")
    todos = json.loads(src.read_text(encoding="utf-8"))
    conn = connect(db)
    repo = TodoRepository(conn)
    for t in sorted(todos, key=lambda t: t["id"]):
        due = date.fromisoformat(t["due_date"]) if t["due_date"] else None
        new = repo.add(t["title"], t["priority"], due)
        if t["done"]:
            repo.update(new["id"], done=True)
    conn.close()
    return len(todos)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="할 일 DB 백업·복원")
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("backup")
    b.add_argument("db", type=Path)
    b.add_argument("out", type=Path)
    r = sub.add_parser("restore")
    r.add_argument("src", type=Path)
    r.add_argument("db", type=Path)
    args = p.parse_args(argv)
    if args.cmd == "backup":
        print(f"{backup(args.db, args.out)}건을 {args.out}에 백업했습니다.")
    else:
        print(f"{restore(args.src, args.db)}건을 {args.db}에 복원했습니다.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

```powershell
python backup.py backup todo.db todo_backup.json
python backup.py restore todo_backup.json restored.db
python backup.py restore todo_backup.json restored.db
```

```text
2건을 todo_backup.json에 백업했습니다.
2건을 restored.db에 복원했습니다.
restored.db가 이미 있습니다. 덮어쓰지 않으려고 멈춥니다.
```

`todo_backup.json`의 앞부분입니다(`created_at`은 만든 시각이라 다릅니다).

```json
[
  {
    "id": 3,
    "title": "영수증 정리",
    "done": false,
    "priority": "normal",
    "due_date": null,
    "created_at": "2026-11-30T22:07:34"
  },
```

- `json.dumps(..., ensure_ascii=False)`로 한글을 `\uc6d0` 같은 이스케이프 없이 저장했습니다(Part 4의 JSON 레슨).
- `raise SystemExit("메시지")`는 메시지를 표준 오류로 찍고 종료 코드 1로 끝냅니다. 복원은 **새 파일에만** 하도록 해서 실수로 기존 데이터를 덮어쓰는 일을 막았습니다.
- 복원하면 `add()`가 새 id를 매기므로 원래 id 1·3이 복원된 DB에서는 1·2가 됩니다. 원래 id를 지켜야 한다면 `INSERT`에 id를 직접 넣는 복원 전용 메서드를 만듭니다. `created_at`도 복원 시각으로 바뀌는 점을 기억하세요.
:::

## 확인 퀴즈

**1.** `conn.execute("SELECT * FROM todos WHERE title = ?", (title,))`처럼 `?`를 쓰는 이유는 무엇인가요?

::: details 정답
값을 SQL 문장과 분리해 넘겨서, 값에 따옴표나 SQL 조각이 들어 있어도 글자로만 취급되게 하기 위해서입니다. SQL 인젝션과 따옴표 때문에 생기는 문법 오류를 막습니다.
:::

**2.** `with conn:` 블록은 무엇을 해 주고, 무엇은 해 주지 않나요?

::: details 정답
블록이 정상으로 끝나면 commit, 예외가 나면 rollback을 해 줍니다. 연결을 닫아 주지는 않으므로 `conn.close()`는 따로 불러야 합니다.
:::

**3.** FastAPI에서 SQLite 연결을 모듈 전역에 하나 만들어 공유하면 어떤 오류가 날 수 있고, 이 프로젝트는 어떻게 피했나요?

::: details 정답
`sqlite3.ProgrammingError: SQLite objects created in a thread can only be used in that same thread`가 납니다. `Depends(get_repo)`로 요청마다 연결을 열고, 응답 뒤 `finally`에서 닫아서 피했습니다.
:::

**4.** 테스트에서 `app.dependency_overrides[get_repo] = override_repo`를 하는 목적은 무엇인가요?

::: details 정답
API 코드를 바꾸지 않고 저장소 의존성만 임시 DB를 쓰는 함수로 바꿔 끼워, 테스트가 실제 `todo.db`를 건드리지 않고 매번 빈 DB에서 시작하게 하기 위해서입니다.
:::

**5.** `/todos/stats`를 `/todos/{todo_id}`보다 뒤에 등록하면 `GET /todos/stats`는 어떻게 되나요?

::: details 정답
`/todos/{todo_id}`에 먼저 걸려 `todo_id="stats"`를 정수로 바꾸지 못해 422가 납니다. 고정 경로를 매개변수 경로보다 먼저 등록해야 합니다.
:::

## 정리

- 요구사항과 **API 설계 표**(메서드·경로·성공/실패 코드)를 먼저 쓰면 구현과 테스트의 기준이 생깁니다.
- **API 계층**(검사·상태 코드)과 **저장소 계층**(SQL)을 나누고, `Depends`로 요청마다 연결을 열고 닫아 잇습니다.
- `sqlite3`에서는 값을 **항상 `?`로** 넘기고, 쓰기는 `with conn:`으로 commit합니다. 열 이름처럼 `?`가 안 되는 부분은 허용 목록으로 제한합니다.
- SQLite에는 bool·날짜 자료형이 없어 0/1과 ISO 문자열로 저장하고, 꺼낼 때 Pydantic 모델로 바꿉니다.
- 테스트는 `dependency_overrides`와 `tmp_path`로 임시 DB를 쓰고, 시각처럼 매번 바뀌는 값은 존재만 확인합니다.

## 다음 단계

마지막 프로젝트 [실습 프로젝트 3: 로그 분석 CLI 도구](./08-project-log-analyzer)에서는 웹 서버가 남기는 접속 로그를 정규식으로 해석해 상태 코드·시간대·인기 경로를 집계하는 명령줄 도구를 만듭니다.
