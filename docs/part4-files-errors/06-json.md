---
title: JSON 다루기
---

# JSON 다루기

<LessonMeta level="초급" :minutes="40" prev="csv 모듈의 reader · writer · DictReader · DictWriter로 CSV를 읽고 쓰고, 엑셀용 utf-8-sig를 배웠습니다." />

## 이번에 배울 것

- **JSON** 형식이 무엇이고, 어디에 쓰이는지(웹 API, 설정 파일, 데이터 저장)
- 파이썬 값과 JSON 값의 대응 관계(`dict` ↔ 객체, `None` ↔ `null`, `True` ↔ `true` …)
- 문자열과 주고받는 `json.dumps()` · `json.loads()`, 파일과 주고받는 `json.dump()` · `json.load()`
- 한글을 그대로 저장하는 `ensure_ascii=False`, 보기 좋게 줄 맞추는 `indent`
- 중첩된 JSON에서 값 꺼내기와 `get()`으로 안전하게 꺼내기
- `date` · `set` · `Decimal`처럼 **JSON으로 바꿀 수 없는 값**의 `TypeError`와 `default` 인수로 해결하기
- 깨진 JSON을 읽을 때의 `JSONDecodeError` 읽는 법
- 한 줄에 JSON 하나씩 쓰는 JSON Lines 형식

## 먼저 알아 둘 것

- 딕셔너리 · 리스트와 중첩 자료 → [딕셔너리](../part3-collections/03-dict), [리스트](../part3-collections/01-list)
- `with open(..., encoding="utf-8")`과 인코딩 함정 → [파일 읽기 · 쓰기](./03-file-io)
- `Path.read_text` · `write_text` → [pathlib로 경로 다루기](./04-pathlib)
- `try` / `except`, `raise ... from` → [예외 처리](./01-exceptions), [raise와 사용자 정의 예외](./02-raise-custom)

## 비유로 이해하기

JSON은 **국제 택배 상자의 표준 규격**입니다.

파이썬의 딕셔너리, 자바스크립트의 객체, 자바의 맵은 생김새가 조금씩 다릅니다. 서로 데이터를 주고받으려면 모두가 아는 **공통 포장법**이 필요합니다. JSON(JavaScript Object Notation)은 "중괄호는 상자, 대괄호는 줄 세운 물건, 글자는 큰따옴표로 감싸기" 같은 아주 단순한 규칙으로 정한 포장법입니다.

- 보내는 쪽: 파이썬 딕셔너리를 JSON 규격으로 **포장**합니다 → `json.dumps()` / `json.dump()` (직렬화, serialization)
- 받는 쪽: JSON 상자를 열어 자기 언어의 자료로 **꺼냅니다** → `json.loads()` / `json.load()` (역직렬화, deserialization)

CSV가 "칸이 정해진 표"라면, JSON은 상자 안에 상자를 넣을 수 있는 **중첩 포장**입니다. 메뉴 안에 옵션 목록, 옵션 안에 가격처럼 계층이 있는 데이터를 담기에 알맞습니다.

## 개념 설명

### JSON은 어떻게 생겼나요?

```json
{
  "name": "아메리카노",
  "price": 4500,
  "hot": true,
  "options": ["샷 추가", "시럽"],
  "memo": null
}
```

파이썬 딕셔너리와 거의 같아 보이지만 규칙이 더 엄격합니다.

- 키는 **반드시 큰따옴표 문자열**입니다. 작은따옴표 `'name'`은 안 됩니다.
- 참 · 거짓은 소문자 `true` / `false`, 값 없음은 `null`입니다.
- 마지막 항목 뒤에 쉼표를 붙이면 안 됩니다(파이썬은 허용하지만 JSON은 오류).
- 주석을 쓸 수 없습니다.

웹 API의 응답([웹 요청 레슨](../part10-practice/03-http-api)), VS Code의 `settings.json`, 자바스크립트 프로젝트의 `package.json` 등 JSON은 어디에나 있습니다.

### 파이썬 값 ↔ JSON 값

| 파이썬 | JSON | 다시 읽으면 |
|---|---|---|
| `dict` | 객체 `{...}` | `dict` |
| `list` | 배열 `[...]` | `list` |
| `tuple` | 배열 `[...]` | **`list`** (튜플로 돌아오지 않음) |
| `str` | 문자열 `"..."` | `str` |
| `int`, `float` | 숫자 | `int`, `float` |
| `True` / `False` | `true` / `false` | `True` / `False` |
| `None` | `null` | `None` |

직접 확인해 봅니다.

```python
# type_table.py
import json

values = {"dict": {"a": 1}, "list": [1, 2], "tuple": (1, 2), "str": "가", "int": 7,
          "float": 1.5, "True": True, "False": False, "None": None}
for name, v in values.items():
    s = json.dumps(v, ensure_ascii=False)
    back = json.loads(s)
    print(f"{name:6} → {s:10} → {back!r} ({type(back).__name__})")
```

```text
dict   → {"a": 1}   → {'a': 1} (dict)
list   → [1, 2]     → [1, 2] (list)
tuple  → [1, 2]     → [1, 2] (list)
str    → "가"        → '가' (str)
int    → 7          → 7 (int)
float  → 1.5        → 1.5 (float)
True   → true       → True (bool)
False  → false      → False (bool)
None   → null       → None (NoneType)
```

표에 없는 자료형(`set`, `date`, `datetime`, `Decimal`, 직접 만든 클래스 객체 …)은 JSON에 대응하는 값이 없어서 그대로는 바꿀 수 없습니다. 아래 "직렬화할 수 없는 값" 절에서 다룹니다.

### dumps와 loads: 문자열과 주고받기

`json.dumps()`(dump **s**tring)는 파이썬 값을 **JSON 문자열**로 바꿉니다.

```python
# dumps_basic.py
import json

menu = {"name": "아메리카노", "price": 4500, "hot": True, "options": ["샷 추가", "시럽"], "memo": None}
text = json.dumps(menu)
print(type(text).__name__)
print(text)
```

```text
str
{"name": "\uc544\uba54\ub9ac\uce74\ub178", "price": 4500, "hot": true, "options": ["\uc0f7 \ucd94\uac00", "\uc2dc\ub7fd"], "memo": null}
```

결과는 `str`입니다. `True`는 `true`, `None`은 `null`로 바뀌었습니다. 그런데 한글이 `\uc544\uba54...`처럼 바뀌었습니다. 이것은 깨진 것이 아니라 **유니코드 이스케이프**(글자를 `\u` + 16진수 번호로 적는 방식)입니다. JSON 규격상 올바르고 다시 읽으면 한글로 돌아오지만, 사람이 읽기는 어렵습니다.

#### ensure_ascii=False와 indent

```python
# dumps_korean.py
import json

menu = {"name": "아메리카노", "price": 4500, "hot": True, "options": ["샷 추가", "시럽"], "memo": None}
print(json.dumps(menu, ensure_ascii=False))
print(json.dumps(menu, ensure_ascii=False, indent=2))
```

```text
{"name": "아메리카노", "price": 4500, "hot": true, "options": ["샷 추가", "시럽"], "memo": null}
{
  "name": "아메리카노",
  "price": 4500,
  "hot": true,
  "options": [
    "샷 추가",
    "시럽"
  ],
  "memo": null
}
```

- `ensure_ascii=False`: ASCII(영문 · 숫자 · 기본 기호) 밖의 글자를 이스케이프하지 않고 **그대로** 씁니다. 한글 데이터에는 거의 항상 씁니다.
- `indent=2`: 들여쓰기 2칸으로 줄을 바꿔 보기 좋게 만듭니다. 사람이 읽거나 고칠 파일(설정 파일 등)에 씁니다. 기계끼리 주고받을 때는 생략해 크기를 줄입니다.

::: warning ensure_ascii=False로 파일에 쓸 때는 encoding="utf-8" 필수
`ensure_ascii=False`로 만든 한글을 파일에 쓰면, 파일을 연 인코딩이 그대로 적용됩니다. `encoding`을 빠뜨리면 Python 3.14 이하의 Windows에서는 cp949로 저장되거나, 이모지 같은 글자에서 `UnicodeEncodeError`가 납니다([파일 읽기 · 쓰기](./03-file-io)). JSON 파일은 UTF-8이 사실상 표준(RFC 8259)이므로 항상 `encoding="utf-8"`로 엽니다.
:::

그 밖의 옵션도 있습니다.

```python
# dumps_sort.py
import json

data = {"price": 4500, "name": "라떼", "code": "LT01"}
print(json.dumps(data, ensure_ascii=False, sort_keys=True))
print(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
```

```text
{"code": "LT01", "name": "라떼", "price": 4500}
{"price":4500,"name":"라떼","code":"LT01"}
```

- `sort_keys=True`: 키를 알파벳(유니코드) 순으로 정렬합니다. 두 JSON 파일을 비교(diff)할 때 순서 차이를 없애 줍니다.
- `separators=(",", ":")`: 쉼표 · 콜론 뒤의 공백을 빼서 가장 짧게 만듭니다.

#### loads: JSON 문자열을 파이썬 값으로

`json.loads()`(load **s**tring)는 JSON 문자열을 읽어 파이썬 값으로 바꿉니다.

```python
# loads_basic.py
import json

text = '{"name": "카페라떼", "price": 5000, "hot": false, "sizes": ["R", "L"], "event": null}'
data = json.loads(text)
print(type(data).__name__)
print(data)
print(data["name"], data["price"] + 500)
print(type(data["hot"]).__name__, data["event"] is None)
```

```text
dict
{'name': '카페라떼', 'price': 5000, 'hot': False, 'sizes': ['R', 'L'], 'event': None}
카페라떼 5500
bool True
```

CSV와 달리 **숫자는 숫자로**(`5000`은 `int`), 참 · 거짓은 `bool`로, `null`은 `None`으로 돌아옵니다. 자료형 정보가 JSON 안에 들어 있기 때문입니다. 파이썬 문자열 안에서 JSON의 큰따옴표를 쓰려고 바깥을 작은따옴표로 감싼 점도 눈여겨봅니다.

### dump와 load: 파일과 주고받기

이름 끝에 `s`가 없는 `json.dump()` · `json.load()`는 **파일 객체**와 직접 주고받습니다.

```python
# dump_file.py
import json

cafe = {
    "store": "한빛 카페 본점",
    "open": "08:00",
    "close": "22:00",
    "menu": [
        {"name": "아메리카노", "price": 4500, "options": {"샷 추가": 500}},
        {"name": "카페라떼", "price": 5000, "options": {"샷 추가": 500, "두유 변경": 300}},
    ],
}
with open("cafe.json", "w", encoding="utf-8") as f:
    json.dump(cafe, f, ensure_ascii=False, indent=2)
print("cafe.json을 저장했습니다.")
```

```text
cafe.json을 저장했습니다.
```

저장된 `cafe.json`의 내용입니다.

```json
{
  "store": "한빛 카페 본점",
  "open": "08:00",
  "close": "22:00",
  "menu": [
    {
      "name": "아메리카노",
      "price": 4500,
      "options": {
        "샷 추가": 500
      }
    },
    {
      "name": "카페라떼",
      "price": 5000,
      "options": {
        "샷 추가": 500,
        "두유 변경": 300
      }
    }
  ]
}
```

다시 읽어 중첩된 값을 꺼내 봅니다.

```python
# load_file.py
import json

with open("cafe.json", encoding="utf-8") as f:
    cafe = json.load(f)

print(cafe["store"])
print("메뉴 수:", len(cafe["menu"]))
for item in cafe["menu"]:
    opts = ", ".join(f"{k}(+{v})" for k, v in item["options"].items())
    print(f"- {item['name']} {item['price']}원 / 옵션: {opts}")
print(cafe["menu"][1]["options"]["두유 변경"])
```

```text
한빛 카페 본점
메뉴 수: 2
- 아메리카노 4500원 / 옵션: 샷 추가(+500)
- 카페라떼 5000원 / 옵션: 샷 추가(+500), 두유 변경(+300)
300
```

`cafe["menu"][1]["options"]["두유 변경"]`처럼 **딕셔너리 키 → 리스트 위치 → 딕셔너리 키** 순서로 한 단계씩 들어갑니다. 중첩된 JSON이 헷갈리면 한 단계씩 `print(type(...))`으로 지금 손에 든 것이 `dict`인지 `list`인지 확인하며 내려가면 됩니다.

```mermaid
flowchart LR
  c["cafe<br/>dict"] -->|"['menu']"| m["list<br/>메뉴 2개"]
  m -->|"[1]"| l["dict<br/>카페라떼"]
  l -->|"['options']"| o["dict<br/>옵션들"]
  o -->|"['두유 변경']"| v["300"]
```

`cafe`는 딕셔너리이고, `"menu"` 키에는 리스트가, 그 리스트의 1번 칸에는 카페라떼 딕셔너리가, 그 안의 `"options"`에는 다시 딕셔너리가 들어 있습니다. 대괄호를 하나씩 붙이며 한 단계씩 내려가 300에 도착합니다.

| 함수 | 입력 | 출력 | 기억법 |
|---|---|---|---|
| `json.dumps(값)` | 파이썬 값 | JSON **문자열** | dump **s**tring |
| `json.loads(문자열)` | JSON **문자열** | 파이썬 값 | load **s**tring |
| `json.dump(값, f)` | 파이썬 값 + 파일 객체 | 파일에 씀 | 파일로 dump |
| `json.load(f)` | 파일 객체 | 파이썬 값 | 파일에서 load |

`Path`를 쓰면 `json.loads(path.read_text(encoding="utf-8"))`와 `path.write_text(json.dumps(값, ...), encoding="utf-8")`처럼 문자열 버전과 조합할 수도 있습니다.

#### get으로 안전하게 꺼내기

외부에서 받은 JSON에는 기대한 키가 없을 수 있습니다. [딕셔너리 레슨](../part3-collections/03-dict)의 `get()`을 그대로 씁니다.

```python
# get_safe.py
import json

with open("cafe.json", encoding="utf-8") as f:
    cafe = json.load(f)

print(cafe.get("phone", "전화번호 미등록"))
latte = cafe["menu"][1]
print(latte.get("options", {}).get("휘핑 추가", 0))
```

```text
전화번호 미등록
0
```

`get("options", {})`처럼 기본값으로 빈 딕셔너리를 주면 다음 단계의 `get()`을 이어 붙여도 오류가 나지 않습니다.

#### 실전: 설정 파일 읽고 고쳐 저장하기

"파일이 있으면 읽고, 없으면 기본값으로 시작해서, 고친 뒤 저장"은 JSON의 가장 흔한 사용법입니다.

```python
# update_settings.py
import json
from pathlib import Path

path = Path("settings.json")
if path.exists():
    settings = json.loads(path.read_text(encoding="utf-8"))
else:
    settings = {"theme": "light", "visits": 0}

settings["visits"] += 1
path.write_text(json.dumps(settings, ensure_ascii=False, indent=2), encoding="utf-8")
print(settings)
```

두 번 실행한 결과입니다.

```text
{'theme': 'light', 'visits': 1}
```

```text
{'theme': 'light', 'visits': 2}
```

첫 실행에서는 파일이 없어 기본값으로 시작했고, 두 번째 실행에서는 저장된 값을 읽어 이어서 셌습니다. 프로그램을 껐다 켜도 값이 **유지**됩니다.

### 직렬화할 수 없는 값: TypeError

JSON에 대응하는 값이 없는 자료형을 넣으면 오류가 납니다. 가장 자주 만나는 것은 날짜입니다.

```python
# not_serializable.py
import json
from datetime import date

order = {"menu": "라떼", "date": date(2026, 11, 30)}
print(json.dumps(order, ensure_ascii=False))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\not_serializable.py", line 6, in <module>
    print(json.dumps(order, ensure_ascii=False))
          ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\__init__.py", line 238, in dumps
    **kw).encode(obj)
          ~~~~~~^^^^^
  File "C:\Python313\Lib\json\encoder.py", line 200, in encode
    chunks = self.iterencode(o, _one_shot=True)
  File "C:\Python313\Lib\json\encoder.py", line 261, in iterencode
    return _iterencode(o, 0)
  File "C:\Python313\Lib\json\encoder.py", line 180, in default
    raise TypeError(f'Object of type {o.__class__.__name__} '
                    f'is not JSON serializable')
TypeError: Object of type date is not JSON serializable
```

마지막 줄 "Object of type date is not JSON serializable"은 "date 자료형의 객체는 JSON으로 직렬화할 수 없다"는 뜻입니다. 트레이스백 중간의 `json\encoder.py` 줄들은 표준 라이브러리 내부이므로 건너뛰고, 맨 위 내 파일 6번 줄과 맨 아래 메시지만 읽으면 됩니다. `date`는 [표준 라이브러리 투어](../part5-modules/03-stdlib-tour)에서 자세히 배웁니다.

`set`도 마찬가지입니다.

```python
# set_error.py
import json

print(json.dumps({"tags": {"신메뉴", "추천"}}, ensure_ascii=False))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\set_error.py", line 4, in <module>
    print(json.dumps({"tags": {"신메뉴", "추천"}}, ensure_ascii=False))
          ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\__init__.py", line 238, in dumps
    **kw).encode(obj)
          ~~~~~~^^^^^
  File "C:\Python313\Lib\json\encoder.py", line 200, in encode
    chunks = self.iterencode(o, _one_shot=True)
  File "C:\Python313\Lib\json\encoder.py", line 261, in iterencode
    return _iterencode(o, 0)
  File "C:\Python313\Lib\json\encoder.py", line 180, in default
    raise TypeError(f'Object of type {o.__class__.__name__} '
                    f'is not JSON serializable')
TypeError: Object of type set is not JSON serializable
```

#### 해결 1: 미리 바꿔 넣기

가장 분명한 방법은 저장하기 전에 직접 바꾸는 것입니다. 날짜는 `d.isoformat()`으로 `"2026-11-30"` 같은 표준 문자열로, 집합은 `sorted(s)`나 `list(s)`로 리스트로 바꿉니다.

#### 해결 2: default=str

`default` 인수에 함수를 주면, JSON이 모르는 값을 만날 때마다 그 함수로 바꿔 씁니다. 가장 짧게는 `str`을 줍니다.

```python
# default_str.py
import json
from datetime import date, datetime
from decimal import Decimal

order = {"menu": "라떼", "date": date(2026, 11, 30), "paid_at": datetime(2026, 11, 30, 14, 5),
         "price": Decimal("5000.50")}
print(json.dumps(order, ensure_ascii=False, default=str))
```

```text
{"menu": "라떼", "date": "2026-11-30", "paid_at": "2026-11-30 14:05:00", "price": "5000.50"}
```

간편하지만 모든 모르는 값을 **문자열로** 바꿔 버립니다. `Decimal` 가격도 숫자가 아닌 문자열 `"5000.50"`이 됐고, 실수로 넣은 엉뚱한 객체도 오류 없이 이상한 문자열로 저장됩니다.

#### 해결 3: 직접 만든 default 함수

자료형별로 어떻게 바꿀지 정하고, 모르는 값은 그대로 `TypeError`를 내게 하는 방법이 가장 안전합니다.

```python
# default_func.py
import json
from datetime import date

def to_json(obj):
    if isinstance(obj, date):
        return obj.isoformat()
    if isinstance(obj, set):
        return sorted(obj)
    raise TypeError(f"JSON으로 바꿀 수 없는 값: {obj!r}")

data = {"date": date(2026, 11, 30), "tags": {"추천", "신메뉴"}}
s = json.dumps(data, ensure_ascii=False, default=to_json)
print(s)
back = json.loads(s)
print(back, type(back["date"]).__name__)
print(date.fromisoformat(back["date"]))
```

```text
{"date": "2026-11-30", "tags": ["신메뉴", "추천"]}
{'date': '2026-11-30', 'tags': ['신메뉴', '추천']} str
2026-11-30
```

다시 읽으면 날짜는 **문자열**로 돌아옵니다. JSON에는 날짜 자료형이 없기 때문입니다. 날짜로 쓰려면 `date.fromisoformat()`으로 직접 되돌려야 합니다. "JSON으로 저장 → 읽기"를 하면 자료형이 바뀔 수 있다는 점(튜플 → 리스트, 날짜 → 문자열, 집합 → 리스트)을 항상 기억합니다.

| 값 | 그대로 dumps하면 | 흔한 해결 |
|---|---|---|
| `date`, `datetime` | `TypeError` | `isoformat()`으로 문자열 |
| `set` | `TypeError` | `sorted()`나 `list()`로 리스트 |
| `Decimal` | `TypeError` | `str()`(정확도 유지) 또는 `float()` |
| `Path` | `TypeError` | `str()` 또는 `as_posix()` |
| 직접 만든 클래스 객체 | `TypeError` | 딕셔너리로 바꾸기([dataclass의 asdict](../part6-oop/06-dataclass)) |

### 딕셔너리 키는 문자열이 됩니다

```python
# int_keys.py
import json

table_orders = {1: "아메리카노", 2: "라떼"}
s = json.dumps(table_orders, ensure_ascii=False)
print(s)
back = json.loads(s)
print(back)
print(back == table_orders)
print(back["1"])
```

```text
{"1": "아메리카노", "2": "라떼"}
{'1': '아메리카노', '2': '라떼'}
False
아메리카노
```

JSON 객체의 키는 문자열만 가능하므로 정수 키 `1`이 문자열 `"1"`로 바뀌었습니다. 다시 읽은 딕셔너리는 원래와 **같지 않고**(`False`), `back[1]`로 찾으면 `KeyError`가 납니다. 테이블 번호 · 회원 번호처럼 숫자 키를 쓰는 데이터를 JSON에 저장할 때 자주 걸리는 함정입니다. 읽은 뒤 `{int(k): v for k, v in back.items()}`로 되돌리거나, 처음부터 키를 문자열로 설계합니다.

### 깨진 JSON 읽기: JSONDecodeError

손으로 고친 JSON 파일에서 가장 흔한 실수는 **마지막 쉼표**입니다.

```python
# decode_error.py
import json

broken = """{
  "name": "아메리카노",
  "price": 4500,
}"""
json.loads(broken)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\decode_error.py", line 8, in <module>
    json.loads(broken)
    ~~~~~~~~~~^^^^^^^^
  File "C:\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\decoder.py", line 361, in raw_decode
    obj, end = self.scan_once(s, idx)
               ~~~~~~~~~~~~~~^^^^^^^^
json.decoder.JSONDecodeError: Illegal trailing comma before end of object: line 3 column 16 (char 36)
```

마지막 줄을 읽는 법입니다.

- `JSONDecodeError`: JSON 해석(디코딩) 실패. `ValueError`의 자식입니다.
- "Illegal trailing comma before end of object": "객체가 끝나기 전의 허용되지 않는 마지막 쉼표"
- `line 3 column 16`: **JSON 문자열 안에서** 3번째 줄 16번째 칸. 파이썬 파일의 줄 번호가 아닙니다. `"price": 4500,` 줄의 쉼표 위치입니다.

이 친절한 "trailing comma" 메시지는 Python 3.13부터 나옵니다. 3.12 이하에서는 같은 상황에서 "Expecting property name enclosed in double quotes"(큰따옴표로 감싼 속성 이름을 기대함)라고 나옵니다.

작은따옴표를 쓴 경우입니다.

```python
# single_quote.py
import json

json.loads("{'name': '라떼'}")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\single_quote.py", line 4, in <module>
    json.loads("{'name': '라떼'}")
    ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\decoder.py", line 361, in raw_decode
    obj, end = self.scan_once(s, idx)
               ~~~~~~~~~~~~~~^^^^^^^^
json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)
```

1번째 줄 2번째 칸(작은따옴표 위치)에서 "큰따옴표로 감싼 속성 이름"을 기대했는데 작은따옴표가 왔다는 뜻입니다. 파이썬 딕셔너리를 `print()`한 결과를 JSON으로 착각해 저장했을 때 자주 생깁니다.

외부 데이터를 읽을 때는 잡아서 위치를 알려 줍니다. 예외 객체의 `msg` · `lineno` · `colno` 속성을 쓸 수 있습니다.

```python
# decode_catch.py
import json

texts = ['{"price": 4500}', "{'price': 4500}", '{"price": 4500,}', ""]
for t in texts:
    try:
        print("성공:", json.loads(t))
    except json.JSONDecodeError as e:
        print(f"실패: {t!r} → {e.msg} (줄 {e.lineno}, 칸 {e.colno})")
```

```text
성공: {'price': 4500}
실패: "{'price': 4500}" → Expecting property name enclosed in double quotes (줄 1, 칸 2)
실패: '{"price": 4500,}' → Illegal trailing comma before end of object (줄 1, 칸 15)
실패: '' → Expecting value (줄 1, 칸 1)
```

빈 문자열은 "Expecting value"(값을 기대함)입니다. 빈 파일이나, 웹 요청이 실패해 본문이 빈 응답을 JSON으로 읽으려 할 때 이 메시지를 봅니다.

### JSON Lines: 한 줄에 JSON 하나

로그나 대량 데이터는 파일 전체를 큰 리스트 하나로 저장하기보다 **한 줄에 JSON 객체 하나**씩 쓰는 경우가 많습니다. 이 형식을 JSON Lines(확장자 `.jsonl`)라고 합니다. 덧붙이기(`"a"` 모드)가 쉽고, 한 줄씩 읽을 수 있어 파일이 커도 메모리를 적게 씁니다. 직접 해 보기 문제 5에서 만들어 봅니다.

```mermaid
flowchart LR
  py["파이썬 값<br/>dict · list · str · int · bool · None"] -->|"dumps / dump<br/>ensure_ascii=False, indent"| js["JSON 문자열 · 파일<br/>encoding='utf-8'"]
  js -->|"loads / load"| py2["파이썬 값<br/>튜플은 리스트로<br/>정수 키는 문자열로"]
  other["date · set · Decimal"] -->|"그대로 넣으면"| te["TypeError"]
  other -->|"default 함수로 변환"| js
  bad["깨진 JSON<br/>마지막 쉼표 · 작은따옴표"] -->|"loads"| de["JSONDecodeError"]
```

파이썬 값은 `dumps` / `dump`로 JSON이 되고, `loads` / `load`로 다시 파이썬 값이 됩니다. 이때 튜플은 리스트로, 정수 키는 문자열로 바뀝니다. 날짜 · 집합 · Decimal은 그대로 넣으면 `TypeError`이므로 `default` 함수로 바꿔 넣고, 규칙을 어긴 JSON을 읽으면 `JSONDecodeError`가 납니다.

## 자주 하는 실수

### 실수 1: dumps에 파일을 넘기기

```python
# dumps_file_mixup.py
import json

with open("out.json", "w", encoding="utf-8") as f:
    json.dumps({"a": 1}, f)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\dumps_file_mixup.py", line 5, in <module>
    json.dumps({"a": 1}, f)
    ~~~~~~~~~~^^^^^^^^^^^^^
TypeError: dumps() takes 1 positional argument but 2 were given
```

- **원인**: `dumps`는 문자열을 **돌려주는** 함수라서 파일을 받지 않습니다. 파일에 쓰는 것은 `s` 없는 `dump`입니다. 이때 `out.json`은 `"w"`로 열린 순간 만들어져 **빈 파일**로 남습니다.
- **해결**: `json.dump({"a": 1}, f)`. 기억법: 끝에 `s`가 붙으면 string(문자열)과 주고받는다.

### 실수 2: loads에 파일 이름을 넘기기

```python
# loads_path.py
import json

data = json.loads("cafe.json")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\loads_path.py", line 4, in <module>
    data = json.loads("cafe.json")
  File "C:\Python313\Lib\json\__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ~~~~~~~~~~~~~~~~~~~~~~~^^^
  File "C:\Python313\Lib\json\decoder.py", line 345, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\json\decoder.py", line 363, in raw_decode
    raise JSONDecodeError("Expecting value", s, err.value) from None
json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```

- **원인**: `loads`는 **JSON 내용 문자열**을 받습니다. `"cafe.json"`이라는 글자 자체를 JSON으로 해석하려다 첫 글자 `c`에서 실패했습니다. 파일을 연다고 착각하기 쉽습니다.
- **해결**: `with open("cafe.json", encoding="utf-8") as f: data = json.load(f)` 또는 `json.loads(Path("cafe.json").read_text(encoding="utf-8"))`.

### 실수 3: JSON 파일을 encoding 없이 열기

```python
# no_encoding_load.py
import json

with open("cafe.json") as f:   # encoding을 빠뜨림
    cafe = json.load(f)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\no_encoding_load.py", line 5, in <module>
    cafe = json.load(f)
  File "C:\Python313\Lib\json\__init__.py", line 293, in load
    return loads(fp.read(),
                 ~~~~~~~^^
UnicodeDecodeError: 'cp949' codec can't decode byte 0xed in position 15: illegal multibyte sequence
```

- **원인**: UTF-8로 저장된 한글 JSON을 Windows 기본 인코딩(cp949, Python 3.14 이하)으로 읽었습니다. 영문만 있는 JSON은 우연히 잘 읽히기 때문에, 한글 데이터가 들어온 날 갑자기 터지는 경우가 많습니다.
- **해결**: JSON 파일은 읽기 · 쓰기 모두 `encoding="utf-8"`로 엽니다.

### 실수 4: str()로 JSON을 만들기

```python
# str_vs_dict.py
import json

data = {"name": "라떼"}
print(str(data))
print(json.dumps(data, ensure_ascii=False))
```

```text
{'name': '라떼'}
{"name": "라떼"}
```

- **원인**: `str(딕셔너리)`나 `print()`는 **파이썬 모양**(작은따옴표, `True`, `None`)으로 보여 줄 뿐 JSON이 아닙니다. 이것을 파일에 저장하거나 API로 보내면 받는 쪽에서 `JSONDecodeError`가 납니다.
- **해결**: JSON이 필요한 곳에는 항상 `json.dumps()`를 씁니다.

### 실수 5: NaN이 섞인 값

```python
# nan.py
import json

print(json.dumps({"rate": float("nan")}))
try:
    json.dumps({"rate": float("nan")}, allow_nan=False)
except ValueError as e:
    print("ValueError:", e)
```

```text
{"rate": NaN}
ValueError: Out of range float values are not JSON compliant: nan
```

- **원인**: `float("nan")`(숫자가 아님)이나 무한대는 JSON 표준에 없는 값입니다. 파이썬은 기본적으로 `NaN`이라고 써 주지만, 다른 언어의 JSON 해석기는 이것을 읽지 못하는 경우가 많습니다. 계산 결과(0으로 나눈 평균 등)에서 우연히 섞여 들어옵니다.
- **해결**: 다른 시스템과 주고받는 JSON은 `allow_nan=False`로 만들어 문제를 일찍 발견하고, NaN은 `None`(→ `null`)으로 바꿔 넣습니다.

## 직접 해 보기

### 문제 1 ⭐ 저장하고 다시 읽기

회원 정보 `{"name": "김하나", "level": "VIP", "points": 3200, "favorites": ["라떼", "모카"]}`를 `member.json`에 한글 그대로, 들여쓰기 2칸으로 저장한 뒤 다시 읽어 원래 값과 같은지 확인하세요.

::: details 정답 보기
```python
# ex1_roundtrip.py
import json

member = {"name": "김하나", "level": "VIP", "points": 3200, "favorites": ["라떼", "모카"]}
with open("member.json", "w", encoding="utf-8") as f:
    json.dump(member, f, ensure_ascii=False, indent=2)

with open("member.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded == member)
print(loaded["favorites"][0])
```

```text
True
라떼
```

모든 값이 JSON이 아는 자료형(문자열 · 정수 · 리스트)이고 키도 문자열이라 원래 값과 똑같이 돌아왔습니다.
:::

### 문제 2 ⭐⭐ 중첩된 주문 합계

아래 JSON 문자열을 읽어 주문마다 "1번 김하나: 10,000원"처럼 합계를 출력하세요.

```json
{"orders": [
  {"id": 1, "customer": "김하나", "items": [{"menu": "라떼", "qty": 2, "price": 5000}]},
  {"id": 2, "customer": "이두리", "items": [{"menu": "아메리카노", "qty": 1, "price": 4500},
                                            {"menu": "쿠키", "qty": 3, "price": 2000}]}
]}
```

::: details 정답 보기
```python
# ex2_nested.py
import json

text = """
{"orders": [
  {"id": 1, "customer": "김하나", "items": [{"menu": "라떼", "qty": 2, "price": 5000}]},
  {"id": 2, "customer": "이두리", "items": [{"menu": "아메리카노", "qty": 1, "price": 4500},
                                            {"menu": "쿠키", "qty": 3, "price": 2000}]}
]}
"""
data = json.loads(text)
for order in data["orders"]:
    total = sum(item["qty"] * item["price"] for item in order["items"])
    print(f"{order['id']}번 {order['customer']}: {total:,}원")
```

```text
1번 김하나: 10,000원
2번 이두리: 10,500원
```

JSON의 숫자는 처음부터 `int`로 읽히므로 CSV처럼 `int()` 변환이 필요 없습니다.
:::

### 문제 3 ⭐⭐ CSV를 JSON으로 바꾸기

`menu_src.csv`(`메뉴,가격,판매중`, 판매중은 "예"/"아니요")를 읽어 `[{"name": ..., "price": 정수, "on_sale": 참거짓}, ...]` 모양의 `menu.json`으로 저장하세요.

::: details 정답 보기
```python
# ex3_csv_to_json.py
import csv
import json
from pathlib import Path

Path("menu_src.csv").write_text("메뉴,가격,판매중\n아메리카노,4500,예\n카페라떼,5000,예\n계절 에이드,6000,아니요\n",
                                encoding="utf-8")

menu = []
with open("menu_src.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        menu.append({"name": row["메뉴"], "price": int(row["가격"]), "on_sale": row["판매중"] == "예"})

Path("menu.json").write_text(json.dumps(menu, ensure_ascii=False, indent=2), encoding="utf-8")
print(Path("menu.json").read_text(encoding="utf-8"))
```

```text
[
  {
    "name": "아메리카노",
    "price": 4500,
    "on_sale": true
  },
  {
    "name": "카페라떼",
    "price": 5000,
    "on_sale": true
  },
  {
    "name": "계절 에이드",
    "price": 6000,
    "on_sale": false
  }
]
```

CSV의 문자열을 알맞은 자료형(`int`, `bool`)으로 바꿔 담았기 때문에 JSON에는 숫자와 `true`/`false`로 저장됐습니다.
:::

### 문제 4 ⭐⭐⭐ 기본값이 있는 설정 불러오기

`load_config(path)`를 만드세요.

- 기본값 `DEFAULTS = {"store": "한빛 카페", "tax_rate": 0.1, "open": "08:00"}`
- 파일이 없으면 알림을 찍고 기본값의 복사본을 돌려줌
- 파일이 깨져 있으면 `ValueError("파일이름 N번째 줄 형식 오류: 메시지")`를 `from e`로 던짐
- 정상이면 기본값 위에 파일의 값을 덮어쓴 딕셔너리를 돌려줌

::: details 정답 보기
```python
# ex4_config.py
import json
from pathlib import Path

DEFAULTS = {"store": "한빛 카페", "tax_rate": 0.1, "open": "08:00"}

def load_config(path):
    path = Path(path)
    try:
        user = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        print(f"[알림] {path.name} 없음 → 기본값 사용")
        return dict(DEFAULTS)
    except json.JSONDecodeError as e:
        raise ValueError(f"{path.name} {e.lineno}번째 줄 형식 오류: {e.msg}") from e
    return {**DEFAULTS, **user}

Path("config_ok.json").write_text('{"open": "09:00"}', encoding="utf-8")
Path("config_bad.json").write_text('{"open": "09:00",}', encoding="utf-8")

print(load_config("config_ok.json"))
print(load_config("config_none.json"))
try:
    load_config("config_bad.json")
except ValueError as e:
    print("ValueError:", e)
```

```text
{'store': '한빛 카페', 'tax_rate': 0.1, 'open': '09:00'}
[알림] config_none.json 없음 → 기본값 사용
{'store': '한빛 카페', 'tax_rate': 0.1, 'open': '08:00'}
ValueError: config_bad.json 1번째 줄 형식 오류: Illegal trailing comma before end of object
```

`{**DEFAULTS, **user}`는 두 딕셔너리를 합치되, 같은 키는 뒤쪽(`user`) 값이 이깁니다. 기본값을 그대로 돌려주지 않고 `dict(DEFAULTS)`로 복사한 이유는, 호출한 쪽이 결과를 고쳤을 때 `DEFAULTS` 자체가 바뀌지 않게 하기 위해서입니다([얕은 복사 레슨](../part3-collections/08-mutability-copy)).
:::

### 문제 5 ⭐⭐⭐ JSON Lines 이벤트 로그

`datetime`이 들어 있는 이벤트 두 개를 `events.jsonl`에 한 줄에 하나씩 저장하고(날짜는 `isoformat()` 문자열로), 다시 한 줄씩 읽어 시각과 종류를 출력하세요.

::: details 정답 보기
```python
# ex5_log.py
import json
from datetime import datetime

events = [
    {"time": datetime(2026, 11, 30, 9, 0), "type": "open", "staff": "김하나"},
    {"time": datetime(2026, 11, 30, 9, 12), "type": "order", "menu": "라떼"},
]
with open("events.jsonl", "w", encoding="utf-8") as f:
    for ev in events:
        f.write(json.dumps(ev, ensure_ascii=False, default=lambda o: o.isoformat()) + "\n")

with open("events.jsonl", encoding="utf-8") as f:
    for line in f:
        ev = json.loads(line)
        print(ev["time"], ev["type"])
```

```text
2026-11-30T09:00:00 open
2026-11-30T09:12:00 order
```

`indent` 없이 한 줄로 만들어야 "한 줄에 하나" 규칙이 지켜집니다. `default=lambda o: o.isoformat()`은 이 데이터에 `datetime`만 있다는 것을 알 때 쓰는 짧은 방법입니다. `isoformat()`의 `T`는 날짜와 시각 사이의 표준 구분자입니다. 이 형식은 [실습 프로젝트 3: 로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer)에서 다시 만납니다.
:::

## 확인 퀴즈

**1.** `json.dumps`와 `json.dump`의 차이는 무엇인가요?

::: details 정답
`dumps`는 파이썬 값을 JSON **문자열**로 바꿔 돌려주고, `dump`는 파일 객체를 함께 받아 **파일에 직접** 씁니다. `loads` / `load`도 같은 관계입니다.
:::

**2.** `json.dumps({"name": "라떼"})`의 결과에 한글이 `\ub77c\ub5bc`처럼 나옵니다. 고장인가요? 한글로 보이게 하려면?

::: details 정답
고장이 아니라 유니코드 이스케이프이며, 다시 읽으면 한글로 돌아옵니다. 한글 그대로 쓰려면 `ensure_ascii=False`를 주고, 파일에 쓸 때는 `encoding="utf-8"`로 엽니다.
:::

**3.** `{"date": date(2026, 11, 30)}`을 `json.dumps`하면 어떻게 되고, 어떻게 해결하나요?

::: details 정답
`TypeError: Object of type date is not JSON serializable`이 납니다. 저장 전에 `isoformat()`으로 문자열로 바꾸거나, `default=` 인수에 변환 함수를 줍니다(간단히는 `default=str`).
:::

**4.** `{1: "라떼"}`를 JSON으로 저장했다가 다시 읽으면 어떤 모양이 되나요?

::: details 정답
`{'1': '라떼'}`가 됩니다. JSON 객체의 키는 문자열만 가능하므로 정수 키가 문자열로 바뀝니다. `back[1]`은 `KeyError`가 납니다.
:::

**5.** `JSONDecodeError: ... line 3 column 16`의 줄 번호는 무엇을 가리키나요?

::: details 정답
파이썬 소스 파일이 아니라 **읽으려던 JSON 문자열(파일) 안에서의** 3번째 줄 16번째 칸을 가리킵니다. 그 위치 근처에서 마지막 쉼표, 작은따옴표 같은 문법 오류를 찾습니다.
:::

## 정리

- JSON은 언어끼리 데이터를 주고받는 표준 형식으로, 키는 큰따옴표 문자열, `true` / `false` / `null`, 마지막 쉼표 금지 규칙이 있습니다.
- 문자열과는 `dumps` / `loads`, 파일과는 `dump` / `load`로 주고받습니다. 파일은 항상 `encoding="utf-8"`로 엽니다.
- 한글은 `ensure_ascii=False`, 사람이 읽을 파일은 `indent=2`를 줍니다.
- 다시 읽으면 튜플은 리스트, 정수 키는 문자열, 날짜는 문자열이 됩니다.
- `date` · `set` · `Decimal`은 `TypeError`가 나므로 미리 바꾸거나 `default` 함수를 주고, 깨진 JSON은 `JSONDecodeError`의 줄 · 칸 정보로 위치를 찾습니다.

## 다음 단계

Part 4를 마쳤습니다. 이제 예외를 다루고 파일 · CSV · JSON을 읽고 쓸 수 있습니다. 코드가 길어지면 한 파일에 모두 담기 어려워집니다. 다음 파트에서는 코드를 여러 파일(모듈 · 패키지)로 나누고, 표준 라이브러리와 외부 패키지를 쓰는 법을 배웁니다. → [Part 5. 모듈과 패키지](../part5-modules/)
