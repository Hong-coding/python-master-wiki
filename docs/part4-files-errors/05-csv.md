---
title: CSV 파일 다루기
---

# CSV 파일 다루기

<LessonMeta level="초급" :minutes="40" prev="pathlib의 Path로 경로를 잇고, 폴더를 만들고, glob · rglob으로 파일을 찾았습니다." />

## 이번에 배울 것

- **CSV** 형식이 무엇이고, 왜 `split(",")`으로 나누면 안 되는지
- `csv.reader`와 `csv.writer`로 행(줄)을 **리스트**로 읽고 쓰기
- `csv.DictReader`와 `csv.DictWriter`로 행을 **딕셔너리**로 읽고 쓰기
- CSV 파일을 열 때 `newline=""`이 꼭 필요한 이유(실제로 빈 줄이 생기는 모습 재현)
- **엑셀**에서 한글이 깨지지 않게 저장하는 `utf-8-sig`, 엑셀이 저장한 CSV 읽기
- 읽은 값은 모두 문자열이라는 점과 숫자 변환, 빈칸 처리
- 탭으로 나뉜 TSV, 따옴표 처리 옵션

## 먼저 알아 둘 것

- `with open(..., encoding="utf-8")`, `newline` 인수와 BOM → [파일 읽기 · 쓰기](./03-file-io)
- `Path`와 `glob` → [pathlib로 경로 다루기](./04-pathlib)
- 딕셔너리와 `defaultdict` → [딕셔너리](../part3-collections/03-dict), [collections](../part3-collections/07-collections)
- `try` / `except ValueError` → [예외 처리](./01-exceptions)

## 비유로 이해하기

CSV는 **칸이 그려지지 않은 표**입니다. 엑셀 표에서 칸 사이의 세로줄을 쉼표(`,`)로, 가로줄을 줄바꿈으로 바꿔 글자로만 적은 것입니다.

| 주문번호 | 메뉴 | 수량 |
|---|---|---|
| 1001 | 아메리카노 | 2 |

위 표를 CSV로 적으면 이렇습니다.

```text
주문번호,메뉴,수량
1001,아메리카노,2
```

그런데 칸 **안에** 쉼표가 들어가면 어떻게 될까요? "샷 추가, 시럽 빼기"라는 메모를 그대로 적으면 칸이 하나 더 생긴 것처럼 보입니다. 그래서 CSV에는 "쉼표나 줄바꿈이 들어간 칸은 **큰따옴표로 감싼다**"는 약속이 있습니다. 이 약속을 지키며 읽고 쓰는 일을 대신해 주는 것이 `csv` 모듈입니다. 손으로 쉼표를 세는 대신 **표를 아는 비서**에게 맡기는 셈입니다.

## 개념 설명

### 실습 파일 준비

메모 칸에 쉼표가 든 값이 하나 있는 주문 파일을 만듭니다.

```python
# make_orders.py
from pathlib import Path

lines = [
    "주문번호,메뉴,수량,단가,메모",
    "1001,아메리카노,2,4500,",
    '1002,카페라떼,1,5000,"샷 추가, 시럽 빼기"',
    "1003,바닐라라떼,3,5500,",
    "1004,아메리카노,1,4500,포장",
]
Path("orders.csv").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("orders.csv를 만들었습니다.")
```

```text
orders.csv를 만들었습니다.
```

만들어진 `orders.csv`의 내용입니다.

```text
주문번호,메뉴,수량,단가,메모
1001,아메리카노,2,4500,
1002,카페라떼,1,5000,"샷 추가, 시럽 빼기"
1003,바닐라라떼,3,5500,
1004,아메리카노,1,4500,포장
```

- 첫 줄은 각 칸의 이름인 **헤더(header)** 입니다.
- 1001번 줄은 마지막 쉼표 뒤가 비어 있습니다. 메모 칸이 **빈 값**이라는 뜻입니다.
- 1002번의 메모는 쉼표가 들어 있어 큰따옴표로 감쌌습니다.

### split(",")으로 나누면 생기는 문제

지난 레슨처럼 `split(",")`으로 나눠 봅니다.

```python
# split_wrong.py
with open("orders.csv", encoding="utf-8") as f:
    for line in f:
        print(line.strip().split(","))
```

```text
['주문번호', '메뉴', '수량', '단가', '메모']
['1001', '아메리카노', '2', '4500', '']
['1002', '카페라떼', '1', '5000', '"샷 추가', ' 시럽 빼기"']
['1003', '바닐라라떼', '3', '5500', '']
['1004', '아메리카노', '1', '4500', '포장']
```

1002번 줄만 칸이 6개가 되고, 따옴표까지 값에 섞였습니다. 이 줄을 `order_no, menu, qty, price, memo = ...`로 풀면 `ValueError: too many values to unpack`이 납니다. 실무 데이터에는 주소("서울, 마포구"), 메모, 상품명처럼 쉼표가 든 값이 흔하므로 **CSV는 항상 `csv` 모듈로 읽습니다.**

### csv.reader: 한 줄을 리스트로

```python
# reader_basic.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)
```

```text
['주문번호', '메뉴', '수량', '단가', '메모']
['1001', '아메리카노', '2', '4500', '']
['1002', '카페라떼', '1', '5000', '샷 추가, 시럽 빼기']
['1003', '바닐라라떼', '3', '5500', '']
['1004', '아메리카노', '1', '4500', '포장']
```

- `csv.reader(파일객체)`는 파일을 한 줄씩 읽어 **칸들의 리스트**로 바꿔 주는 객체를 만듭니다.
- 1002번 줄의 메모가 따옴표 없이 `'샷 추가, 시럽 빼기'` **한 칸**으로 정확히 읽혔습니다.
- 파일을 열 때 `newline=""`을 줬습니다. 왜 필요한지는 아래 "newline 절"에서 실제로 보여 줍니다. 지금은 **CSV를 열 때는 읽기든 쓰기든 항상 `newline=""`** 이라고 기억합니다.
- 줄 끝 `\n`은 reader가 알아서 떼어 내므로 `strip()`이 필요 없습니다.

#### 헤더 건너뛰고 계산하기

```python
# reader_header.py
import csv

total = 0
with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    header = next(reader)
    print("헤더:", header)
    for row in reader:
        order_no, menu, qty, price, memo = row
        amount = int(qty) * int(price)
        total += amount
        print(f"{order_no} {menu} {qty}잔 × {price}원 = {amount}원")
print("총매출:", total)
```

```text
헤더: ['주문번호', '메뉴', '수량', '단가', '메모']
1001 아메리카노 2잔 × 4500원 = 9000원
1002 카페라떼 1잔 × 5000원 = 5000원
1003 바닐라라떼 3잔 × 5500원 = 16500원
1004 아메리카노 1잔 × 4500원 = 4500원
총매출: 35000
```

`next(reader)`는 reader에서 **한 줄을 꺼냅니다.** 첫 줄(헤더)을 미리 꺼내 두면 그다음 `for` 반복은 둘째 줄부터 시작합니다. 행을 변수 다섯 개로 [언패킹](../part3-collections/02-tuple-unpacking)해서 이름으로 다뤘습니다.

#### 읽은 값은 모두 문자열입니다

```python
# types_str.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    next(reader)
    row = next(reader)
print(row)
print([type(v).__name__ for v in row])
print(row[2] * 2)
```

```text
['1001', '아메리카노', '2', '4500', '']
['str', 'str', 'str', 'str', 'str']
22
```

CSV 파일은 글자일 뿐이라 **숫자처럼 보이는 칸도 `str`** 로 읽힙니다. `"2" * 2`는 문자열 반복이라 `4`가 아니라 `"22"`가 됐습니다. 계산하기 전에 반드시 `int()`나 `float()`로 바꿔야 합니다. 이 변환에서 `ValueError`가 날 수 있으므로 [예외 처리](./01-exceptions)와 함께 씁니다(직접 해 보기 문제 4).

### csv.DictReader: 한 줄을 딕셔너리로

칸이 많아지면 `row[3]`이 무엇인지 기억하기 어렵습니다. `DictReader`는 헤더를 키로 삼아 각 줄을 **딕셔너리**로 줍니다.

```python
# dictreader.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    print("필드 이름:", reader.fieldnames)
    for row in reader:
        print(row)
```

```text
필드 이름: ['주문번호', '메뉴', '수량', '단가', '메모']
{'주문번호': '1001', '메뉴': '아메리카노', '수량': '2', '단가': '4500', '메모': ''}
{'주문번호': '1002', '메뉴': '카페라떼', '수량': '1', '단가': '5000', '메모': '샷 추가, 시럽 빼기'}
{'주문번호': '1003', '메뉴': '바닐라라떼', '수량': '3', '단가': '5500', '메모': ''}
{'주문번호': '1004', '메뉴': '아메리카노', '수량': '1', '단가': '4500', '메모': '포장'}
```

- 첫 줄을 자동으로 헤더로 읽어 `reader.fieldnames`에 넣고, 그다음 줄부터 딕셔너리로 줍니다. `next()`로 헤더를 건너뛸 필요가 없습니다.
- `row["수량"]`처럼 **이름으로** 값을 꺼내므로 읽기 쉽고, 나중에 CSV에 칸이 추가되거나 순서가 바뀌어도 코드가 덜 깨집니다.
- 값은 여전히 모두 문자열입니다.

메뉴별 매출을 집계해 봅니다.

```python
# dictreader_sum.py
import csv
from collections import defaultdict

by_menu = defaultdict(int)
with open("orders.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        by_menu[row["메뉴"]] += int(row["수량"]) * int(row["단가"])

for menu, amount in sorted(by_menu.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{menu:8} {amount:>7,}원")
```

```text
바닐라라떼     16,500원
아메리카노     13,500원
카페라떼       5,000원
```

`defaultdict(int)`는 처음 보는 키의 값을 0으로 시작해 줍니다. `sorted(..., key=lambda kv: kv[1], reverse=True)`로 금액이 큰 순서로 정렬했습니다([정렬 레슨](../part3-collections/06-sorting)).

| | `csv.reader` | `csv.DictReader` |
|---|---|---|
| 한 줄의 모양 | 리스트 `['1001', '아메리카노', ...]` | 딕셔너리 `{'주문번호': '1001', ...}` |
| 헤더 | 첫 줄도 그냥 데이터. `next()`로 직접 건너뜀 | 자동으로 키로 사용 |
| 값 꺼내기 | `row[1]` | `row["메뉴"]` |
| 어울리는 경우 | 헤더가 없거나 칸이 몇 개 안 될 때 | 헤더가 있는 일반적인 업무 파일 |

### csv.writer: 리스트를 한 줄로

```python
# writer_basic.py
import csv

rows = [
    ["이름", "등급", "메모"],
    ["김하나", "VIP", "라떼 좋아함"],
    ["이두리", "일반", '자주 "샷 추가" 요청'],
    ["박세찬", "일반", "주소: 서울, 마포구"],
]
with open("members.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(rows[0])
    writer.writerows(rows[1:])

with open("members.csv", encoding="utf-8") as f:
    print(f.read())
```

```text
이름,등급,메모
김하나,VIP,라떼 좋아함
이두리,일반,"자주 ""샷 추가"" 요청"
박세찬,일반,"주소: 서울, 마포구"

```

- `writer.writerow(리스트)`: 한 줄을 씁니다. 숫자도 알아서 문자열로 바꿔 씁니다.
- `writer.writerows(리스트의 리스트)`: 여러 줄을 한 번에 씁니다.
- 쉼표가 든 값(`서울, 마포구`)은 **자동으로 큰따옴표로 감쌌습니다.**
- 값 안의 큰따옴표는 **두 번 겹쳐 쓰는(`""`)** 방식으로 바꿨습니다. CSV의 표준 규칙이며, 읽을 때 `csv.reader`가 다시 하나로 되돌립니다.
- 출력 끝의 빈 줄은 `print`가 붙인 줄바꿈입니다.

### csv.DictWriter: 딕셔너리를 한 줄로

```python
# dictwriter.py
import csv

members = [
    {"이름": "김하나", "포인트": 3200, "가입일": "2026-01-15"},
    {"이름": "이두리", "포인트": 150, "가입일": "2026-03-02"},
]
with open("points.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["이름", "가입일", "포인트"])
    writer.writeheader()
    writer.writerows(members)

with open("points.csv", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
이름,가입일,포인트
김하나,2026-01-15,3200
이두리,2026-03-02,150
```

- `fieldnames`로 **칸의 순서**를 정합니다. 딕셔너리 안의 순서(`이름, 포인트, 가입일`)와 달라도 `fieldnames` 순서(`이름, 가입일, 포인트`)대로 씁니다.
- `writeheader()`: `fieldnames`를 헤더 줄로 씁니다. 빠뜨리면 헤더 없는 파일이 됩니다.
- `writerow(딕셔너리)` / `writerows(딕셔너리 리스트)`: 데이터를 씁니다.

`fieldnames`에 없는 키가 딕셔너리에 있으면 오류가 납니다.

```python
# dictwriter_extra.py
import csv

with open("points2.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["이름", "포인트"])
    writer.writeheader()
    writer.writerow({"이름": "김하나", "포인트": 3200, "등급": "VIP"})
```

```text
Traceback (most recent call last):
  File "C:\py-practice\dictwriter_extra.py", line 7, in <module>
    writer.writerow({"이름": "김하나", "포인트": 3200, "등급": "VIP"})
    ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Python313\Lib\csv.py", line 226, in writerow
    return self.writer.writerow(self._dict_to_list(rowdict))
                                ~~~~~~~~~~~~~~~~~~^^^^^^^^^
  File "C:\Python313\Lib\csv.py", line 221, in _dict_to_list
    raise ValueError("dict contains fields not in fieldnames: "
                     + ", ".join([repr(x) for x in wrong_fields]))
ValueError: dict contains fields not in fieldnames: '등급'
```

"딕셔너리에 fieldnames에 없는 필드 '등급'이 있다"는 뜻입니다. 의도치 않은 데이터가 섞이는 것을 막아 주는 안전장치입니다. 남는 키를 일부러 버리려면 `extrasaction="ignore"`, 빠진 키를 채울 값은 `restval`로 정합니다.

```python
# dictwriter_ignore.py
import csv

with open("points3.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["이름", "포인트", "등급"],
                            extrasaction="ignore", restval="-")
    writer.writeheader()
    writer.writerow({"이름": "김하나", "포인트": 3200, "메모": "무시됨"})
    writer.writerow({"이름": "이두리", "포인트": 150, "등급": "일반"})

with open("points3.csv", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
이름,포인트,등급
김하나,3200,-
이두리,150,일반
```

김하나의 `메모`는 버려졌고, 없던 `등급`은 `-`로 채워졌습니다.

### newline=""이 꼭 필요한 이유

`csv` 모듈은 줄 끝을 **스스로** `\r\n`으로 씁니다(CSV 표준). 그런데 파일을 `newline` 없이 열면, [지난 레슨](./03-file-io)에서 본 것처럼 Windows의 텍스트 모드가 `\n`을 또 `\r\n`으로 바꿉니다. 결과는 `\r\r\n`입니다. 직접 확인합니다.

```python
# no_newline.py
import csv

with open("bad.csv", "w", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["이름", "포인트"])
    writer.writerow(["김하나", 3200])

with open("bad.csv", "rb") as f:
    print(f.read())
with open("bad.csv", encoding="utf-8", newline="") as f:
    for row in csv.reader(f):
        print(row)
```

Windows에서 실행한 결과입니다.

```text
b'\xec\x9d\xb4\xeb\xa6\x84,\xed\x8f\xac\xec\x9d\xb8\xed\x8a\xb8\r\r\n\xea\xb9\x80\xed\x95\x98\xeb\x82\x98,3200\r\r\n'
['이름', '포인트']
[]
['김하나', '3200']
[]
```

줄 끝이 `\r\r\n`이 되어, 다시 읽으면 줄마다 **빈 행(`[]`)** 이 끼어듭니다. 엑셀로 열어도 한 줄씩 띄어진 표가 됩니다. 이제 `newline=""`을 주고 씁니다.

```python
# with_newline.py
import csv

with open("good.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["이름", "포인트"])
    writer.writerow(["김하나", 3200])

with open("good.csv", "rb") as f:
    print(f.read())
```

```text
b'\xec\x9d\xb4\xeb\xa6\x84,\xed\x8f\xac\xec\x9d\xb8\xed\x8a\xb8\r\n\xea\xb9\x80\xed\x95\x98\xeb\x82\x98,3200\r\n'
```

줄 끝이 정확히 `\r\n` 하나입니다. macOS · 리눅스에서는 텍스트 모드가 줄바꿈을 바꾸지 않아서 `newline=""` 없이도 빈 줄이 생기지 않지만, **같은 코드가 Windows에서 깨지므로** 어느 운영체제에서든 항상 씁니다.

읽을 때도 `newline=""`이 필요합니다. 칸 안에 줄바꿈이 들어간 값(예: 여러 줄 메모)을 정확히 읽기 위해서입니다.

```python
# multiline_cell.py
import csv

with open("multi.csv", "w", encoding="utf-8", newline="") as f:
    csv.writer(f).writerow(["1002", "1층 창가\n콘센트 자리"])

with open("multi.csv", encoding="utf-8", newline="") as f:
    print("newline='' :", list(csv.reader(f)))
with open("multi.csv", "rb") as f:
    print("바이트:", f.read())
```

```text
newline='' : [['1002', '1층 창가\n콘센트 자리']]
바이트: b'1002,"1\xec\xb8\xb5 \xec\xb0\xbd\xea\xb0\x80\n\xec\xbd\x98\xec\x84\xbc\xed\x8a\xb8 \xec\x9e\x90\xeb\xa6\xac"\r\n'
```

칸 안의 줄바꿈은 따옴표 안에 `\n`으로 저장되고, 행의 끝은 `\r\n`입니다. `newline=""`로 읽으면 csv 모듈이 이 둘을 구별해 "두 줄짜리 메모 한 칸"으로 정확히 읽습니다. 파이썬 공식 문서도 csv 파일은 `newline=""`으로 열라고 안내합니다.

```mermaid
flowchart LR
  w["csv.writer가<br/>줄 끝에 \r\n을 씀"] --> q{"open에 newline='' ?"}
  q -->|"예"| ok["파일: \r\n<br/>정상"]
  q -->|"아니요 (Windows)"| bad["텍스트 모드가 \n을<br/>\r\n으로 또 바꿈"]
  bad --> rr["파일: \r\r\n<br/>읽으면 빈 행이 끼어듦"]
```

csv 모듈이 이미 줄 끝을 처리하므로, 파일 객체는 줄바꿈을 건드리지 말아야 합니다. `newline=""`이 바로 "줄바꿈을 건드리지 마라"는 설정입니다. 빠뜨리면 Windows에서 줄 끝이 `\r\r\n`이 되어 빈 행이 생깁니다.

### 엑셀용 CSV: utf-8-sig

파이썬으로 만든 UTF-8 CSV를 **한국어 Windows의 엑셀에서 더블클릭해 열면 한글이 깨지는** 경우가 많습니다. 엑셀이 BOM 없는 CSV를 운영체제 기본 인코딩(cp949)으로 해석하기 때문입니다. 해결책은 [지난 레슨](./03-file-io)에서 본 **BOM을 붙여 저장하는 `utf-8-sig`** 입니다. 엑셀은 파일 앞의 BOM을 보고 UTF-8로 읽습니다.

```python
# excel_sig.py
import csv

rows = [["메뉴", "판매량"], ["아메리카노", 120], ["카페라떼", 85]]

with open("for_excel.csv", "w", encoding="utf-8-sig", newline="") as f:
    csv.writer(f).writerows(rows)

with open("for_excel.csv", "rb") as f:
    print(f.read()[:12])
```

```text
b'\xef\xbb\xbf\xeb\xa9\x94\xeb\x89\xb4,\xed\x8c'
```

파일 맨 앞에 BOM `ef bb bf`가 붙었습니다. (엑셀 화면은 이 위키에서 자동으로 확인할 수 없어 바이트로 보여 드렸습니다. 엑셀 버전과 설정에 따라 BOM 없이도 제대로 열리는 경우가 있지만, BOM을 붙이면 대부분의 엑셀에서 한글이 정상으로 보입니다.)

#### BOM이 붙은 CSV를 utf-8로 읽으면

```python
# read_bom_wrong.py
import csv

with open("for_excel.csv", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    print(reader.fieldnames)
    row = next(reader)
print(row["메뉴"])
```

```text
['\ufeff메뉴', '판매량']
Traceback (most recent call last):
  File "C:\py-practice\read_bom_wrong.py", line 8, in <module>
    print(row["메뉴"])
          ~~~^^^^^^^^
KeyError: '메뉴'
```

첫 번째 필드 이름이 `'\ufeff메뉴'`(보이지 않는 BOM 문자 + 메뉴)가 되어 `row["메뉴"]`가 `KeyError`를 냅니다. 화면에 출력하면 둘 다 "메뉴"로 보여서 원인을 찾기 아주 어려운 오류입니다. **읽을 때도 `utf-8-sig`** 를 쓰면 해결됩니다.

```python
# read_bom_right.py
import csv

with open("for_excel.csv", encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    print(reader.fieldnames)
    for row in reader:
        print(row["메뉴"], row["판매량"])
```

```text
['메뉴', '판매량']
아메리카노 120
카페라떼 85
```

`utf-8-sig`는 BOM이 **있으면 떼고, 없으면 그냥** 읽으므로, 출처를 모르는 UTF-8 CSV를 읽을 때 기본으로 써도 손해가 없습니다.

#### 엑셀에서 저장한 CSV 읽기

반대로 사람이 엑셀에서 "다른 이름으로 저장 → CSV(쉼표로 분리)"로 만든 파일은 한국어 Windows에서 **cp949**로 저장되는 경우가 많습니다("CSV UTF-8(쉼표로 분리)" 형식을 고르면 BOM이 붙은 UTF-8로 저장됩니다). 아래는 cp949로 저장된 파일을 흉내 내 읽어 보는 예입니다.

```python
# excel_cp949.py
import csv

# 엑셀에서 "CSV(쉼표로 분리)"로 저장한 파일을 흉내 냄 (한국어 Windows 엑셀은 cp949로 저장하는 경우가 많음)
with open("from_excel.csv", "w", encoding="cp949", newline="") as f:
    csv.writer(f).writerows([["메뉴", "판매량"], ["녹차라떼", "40"]])

for enc in ["utf-8-sig", "cp949"]:
    try:
        with open("from_excel.csv", encoding=enc, newline="") as f:
            print(enc, "→", list(csv.reader(f)))
    except UnicodeDecodeError as e:
        print(enc, "→ 실패:", e.reason)
```

```text
utf-8-sig → 실패: invalid start byte
cp949 → [['메뉴', '판매량'], ['녹차라떼', '40']]
```

| 상황 | 쓸 인코딩 |
|---|---|
| 파이썬끼리 주고받는 CSV를 쓸 때 | `utf-8` |
| **엑셀에서 열** CSV를 쓸 때 | `utf-8-sig` |
| 출처를 모르는 UTF-8 CSV를 읽을 때 | `utf-8-sig` |
| 엑셀의 "CSV(쉼표로 분리)"로 저장된 파일을 읽을 때 | 대개 `cp949` (안 되면 `utf-8-sig`) |

엑셀 파일(`.xlsx`) 자체를 읽고 쓰는 방법은 [업무 자동화 2: 엑셀(openpyxl)과 CSV 보고서](../part10-practice/02-excel-csv-report)에서 배웁니다.

### 구분자 바꾸기: TSV

칸을 쉼표 대신 **탭**으로 나눈 파일을 TSV(Tab-Separated Values)라고 합니다. `delimiter` 인수로 구분자를 바꿉니다.

```python
# tsv.py
import csv

with open("menu.tsv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f, delimiter="\t")
    writer.writerows([["메뉴", "가격"], ["아메리카노", 4500], ["카페라떼", 5000]])

with open("menu.tsv", encoding="utf-8", newline="") as f:
    print(repr(f.read()))
with open("menu.tsv", encoding="utf-8", newline="") as f:
    for row in csv.reader(f, delimiter="\t"):
        print(row)
```

```text
'메뉴\t가격\r\n아메리카노\t4500\r\n카페라떼\t5000\r\n'
['메뉴', '가격']
['아메리카노', '4500']
['카페라떼', '5000']
```

세미콜론(`;`)으로 나뉜 유럽식 CSV도 `delimiter=";"`로 읽습니다. 쓸 때와 읽을 때 같은 구분자를 줘야 합니다.

### 따옴표 옵션: quoting

기본값(`csv.QUOTE_MINIMAL`)은 **필요한 칸만** 따옴표로 감쌉니다. 모든 칸을 감싸고 싶으면 `quoting=csv.QUOTE_ALL`을 줍니다. 아래 예제의 `io.StringIO()`는 파일 대신 **메모리 위의 문자열**에 쓰는 가짜 파일 객체로, 결과를 바로 확인할 때 편합니다.

```python
# quoting.py
import csv
import io

buf = io.StringIO()
csv.writer(buf, quoting=csv.QUOTE_ALL).writerow(["김하나", 3200, "VIP"])
print("QUOTE_ALL    :", buf.getvalue(), end="")

buf = io.StringIO()
csv.writer(buf).writerow(["김하나", 3200, "VIP, 단골"])
print("QUOTE_MINIMAL:", buf.getvalue(), end="")
```

```text
QUOTE_ALL    : "김하나","3200","VIP"
QUOTE_MINIMAL: 김하나,3200,"VIP, 단골"
```

받는 쪽 시스템이 "모든 칸을 따옴표로 감싸 달라"고 요구할 때만 바꾸고, 평소에는 기본값을 씁니다.

```mermaid
flowchart TD
  start["CSV 작업"] --> rw{"읽기? 쓰기?"}
  rw -->|"읽기"| hdr{"헤더가 있나요?"}
  hdr -->|"예"| dr["csv.DictReader"]
  hdr -->|"아니요"| r["csv.reader"]
  rw -->|"쓰기"| kind{"데이터 모양"}
  kind -->|"딕셔너리 목록"| dw["csv.DictWriter<br/>+ writeheader()"]
  kind -->|"리스트 목록"| w["csv.writer"]
  dr --> common["open(..., newline='',<br/>encoding='utf-8' 또는 'utf-8-sig')"]
  r --> common
  dw --> common
  w --> common
```

헤더가 있는 파일을 읽을 때는 `DictReader`, 없으면 `reader`를 쓰고, 딕셔너리 목록을 쓸 때는 `DictWriter`, 리스트 목록이면 `writer`를 씁니다. 어느 경우든 파일은 `newline=""`과 알맞은 인코딩으로 엽니다.

## 자주 하는 실수

### 실수 1: newline=""을 빠뜨려 빈 줄이 생김

- **증상**: Windows에서 만든 CSV를 엑셀로 열면 한 줄씩 띄어져 있고, `csv.reader`로 읽으면 빈 리스트 `[]`가 끼어 있습니다(위 `no_newline.py` 결과).
- **원인**: csv 모듈이 쓴 `\r\n`의 `\n`을 텍스트 모드가 다시 `\r\n`으로 바꿔 `\r\r\n`이 됐습니다.
- **해결**: CSV 파일은 읽기 · 쓰기 모두 `open(..., newline="")`으로 엽니다.

### 실수 2: 헤더 이름 오타 · BOM 때문에 KeyError

```python
# key_error.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["menu"])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\key_error.py", line 6, in <module>
    print(row["menu"])
          ~~~^^^^^^^^
KeyError: 'menu'
```

- **원인**: 헤더는 한글 `메뉴`인데 영어 `menu`로 찾았습니다. 헤더에 공백이 섞여 있거나(`" 메뉴"`), 위에서 본 것처럼 BOM이 붙은 경우(`'\ufeff메뉴'`)에도 똑같은 `KeyError`가 납니다.
- **해결**: `print(reader.fieldnames)`로 실제 필드 이름을 `repr` 모양으로 먼저 확인합니다. BOM이 보이면 `encoding="utf-8-sig"`로 엽니다.

### 실수 3: 빈칸을 int로 바꾸기

```python
# int_empty.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["주문번호"], len(row["메모"]), int(row["메모"]))
```

```text
Traceback (most recent call last):
  File "C:\py-practice\int_empty.py", line 6, in <module>
    print(row["주문번호"], len(row["메모"]), int(row["메모"]))
                                             ~~~^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: ''
```

- **원인**: 빈칸은 `None`이 아니라 **빈 문자열 `''`** 로 읽힙니다. `int('')`는 `ValueError`입니다. 실무 데이터에는 빈칸이 흔합니다.
- **해결**: `int(value) if value else 0`처럼 빈 문자열을 먼저 처리하거나, `try` / `except ValueError`로 문제 줄을 따로 모읍니다(직접 해 보기 문제 4).

### 실수 4: writerow에 문자열을 그대로 넘기기

```python
# writerow_str.py
import csv

with open("names.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow("김하나")

with open("names.csv", encoding="utf-8") as f:
    print(f.read(), end="")
```

```text
김,하,나
```

- **원인**: `writerow()`는 칸들의 **목록**을 받습니다. 문자열도 글자들의 목록처럼 반복되므로 한 글자씩 칸이 나뉘었습니다. 오류가 나지 않아서 알아채기 어렵습니다.
- **해결**: 칸이 하나여도 리스트로 감쌉니다. `writer.writerow(["김하나"])`

### 실수 5: with 블록 밖에서 reader 쓰기

```python
# reader_closed.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)

for row in reader:
    print(row)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\reader_closed.py", line 7, in <module>
    for row in reader:
               ^^^^^^
ValueError: I/O operation on closed file.
```

- **원인**: reader는 파일을 **읽어 두는 것이 아니라** 반복할 때마다 파일에서 한 줄씩 꺼냅니다. `with` 블록이 끝나 파일이 닫힌 뒤에는 꺼낼 수 없습니다.
- **해결**: 반복도 `with` 블록 안에서 합니다. 블록 밖에서 데이터가 필요하면 안에서 `rows = list(reader)`로 리스트에 담아 둡니다.

## 직접 해 보기

### 문제 1 ⭐ 주문 건수와 총 수량

`orders.csv`를 `DictReader`로 읽어 리스트에 담은 뒤, 주문 건수와 총 수량을 출력하세요.

::: details 정답 보기
```python
# ex1_count.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    rows = list(reader)

print("주문 건수:", len(rows))
print("총 수량:", sum(int(r["수량"]) for r in rows))
```

```text
주문 건수: 4
총 수량: 7
```

`list(reader)`로 블록 안에서 모두 읽어 두었기 때문에 블록 밖에서도 `rows`를 쓸 수 있습니다.
:::

### 문제 2 ⭐ 메뉴 딕셔너리를 CSV로

`menu = {"아메리카노": 4500, "카페라떼": 5000, "바닐라라떼": 5500}`을 헤더 `메뉴,가격`이 있는 `menu.csv`로 저장하고, 다시 읽어 각 행을 출력하세요.

::: details 정답 보기
```python
# ex2_write_menu.py
import csv

menu = {"아메리카노": 4500, "카페라떼": 5000, "바닐라라떼": 5500}
with open("menu.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["메뉴", "가격"])
    for name, price in menu.items():
        writer.writerow([name, price])

with open("menu.csv", encoding="utf-8", newline="") as f:
    for row in csv.reader(f):
        print(row)
```

```text
['메뉴', '가격']
['아메리카노', '4500']
['카페라떼', '5000']
['바닐라라떼', '5500']
```

쓸 때는 숫자 4500을 넘겼지만 다시 읽으면 문자열 `'4500'`입니다.
:::

### 문제 3 ⭐⭐ 금액 칸을 추가해 걸러 저장하기

`orders.csv`를 읽어 각 주문에 `금액`(수량 × 단가) 칸을 추가하고, 금액이 9000원 이상인 주문만 **엑셀용**(`utf-8-sig`) `big_orders.csv`에 저장하세요. 저장한 파일을 다시 읽어 출력합니다.

::: details 정답 보기
```python
# ex3_filter.py
import csv

with open("orders.csv", encoding="utf-8", newline="") as src, \
     open("big_orders.csv", "w", encoding="utf-8-sig", newline="") as dst:
    reader = csv.DictReader(src)
    fieldnames = reader.fieldnames + ["금액"]
    writer = csv.DictWriter(dst, fieldnames=fieldnames)
    writer.writeheader()
    for row in reader:
        row["금액"] = int(row["수량"]) * int(row["단가"])
        if row["금액"] >= 9000:
            writer.writerow(row)

with open("big_orders.csv", encoding="utf-8-sig", newline="") as f:
    for row in csv.reader(f):
        print(row)
```

```text
['주문번호', '메뉴', '수량', '단가', '메모', '금액']
['1001', '아메리카노', '2', '4500', '', '9000']
['1003', '바닐라라떼', '3', '5500', '', '16500']
```

원래 필드 이름 목록에 `"금액"`을 더해 새 `fieldnames`를 만들었습니다. 원본 파일은 읽기 전용으로 열고, 결과는 다른 파일에 써서 원본을 보존했습니다.
:::

### 문제 4 ⭐⭐⭐ 지저분한 CSV 검증하기

아래 `raw_sales.csv`를 읽어, 메뉴가 비어 있거나 수량이 정수가 아닌 줄은 "N번째 줄: 이유"로 모으고, 정상 줄은 수량을 `int`로 바꿔 모으세요. 줄 번호는 헤더를 1번째 줄로 셉니다.

```text
날짜,메뉴,수량
2026-11-01,아메리카노,3
2026-11-01,카페라떼,두
2026-11-02,,1
2026-11-02,모카,2
```

::: details 정답 보기
```python
# ex4_validate.py
import csv
from pathlib import Path

Path("raw_sales.csv").write_text(
    "날짜,메뉴,수량\n2026-11-01,아메리카노,3\n2026-11-01,카페라떼,두\n2026-11-02,,1\n2026-11-02,모카,2\n",
    encoding="utf-8",
)

good, bad = [], []
with open("raw_sales.csv", encoding="utf-8", newline="") as f:
    for line_no, row in enumerate(csv.DictReader(f), start=2):
        try:
            if not row["메뉴"]:
                raise ValueError("메뉴가 비어 있음")
            row["수량"] = int(row["수량"])
        except ValueError as e:
            bad.append(f"{line_no}번째 줄: {e}")
        else:
            good.append(row)

print("정상:", good)
print("오류:")
for msg in bad:
    print(" ", msg)
```

```text
정상: [{'날짜': '2026-11-01', '메뉴': '아메리카노', '수량': 3}, {'날짜': '2026-11-02', '메뉴': '모카', '수량': 2}]
오류:
  3번째 줄: invalid literal for int() with base 10: '두'
  4번째 줄: 메뉴가 비어 있음
```

헤더가 1번째 줄이므로 데이터는 `start=2`부터 셉니다. 빈 메뉴는 직접 `raise ValueError`로 바꿔서 `int()` 실패와 같은 `except`에서 처리했습니다([raise 레슨](./02-raise-custom)).
:::

### 문제 5 ⭐⭐⭐ 일별 CSV 합치기

`daily` 폴더에 `2026-11-01.csv`, `2026-11-02.csv`(각각 `메뉴,수량`)를 만든 뒤, 모든 파일을 읽어 파일 이름(날짜)을 `날짜` 칸으로 붙여 `merged.csv` 하나로 합치세요. 엑셀에서 열 파일이므로 `utf-8-sig`로 저장합니다.

::: details 정답 보기
```python
# ex5_merge.py
import csv
from pathlib import Path

folder = Path("daily")
folder.mkdir(exist_ok=True)
(folder / "2026-11-01.csv").write_text("메뉴,수량\n아메리카노,30\n카페라떼,12\n", encoding="utf-8")
(folder / "2026-11-02.csv").write_text("메뉴,수량\n아메리카노,25\n바닐라라떼,8\n", encoding="utf-8")

with open("merged.csv", "w", encoding="utf-8-sig", newline="") as out:
    writer = csv.DictWriter(out, fieldnames=["날짜", "메뉴", "수량"])
    writer.writeheader()
    for path in sorted(folder.glob("*.csv")):
        with open(path, encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                writer.writerow({"날짜": path.stem, **row})

with open("merged.csv", encoding="utf-8-sig", newline="") as f:
    print(f.read(), end="")
```

```text
날짜,메뉴,수량
2026-11-01,아메리카노,30
2026-11-01,카페라떼,12
2026-11-02,아메리카노,25
2026-11-02,바닐라라떼,8
```

`{"날짜": path.stem, **row}`는 새 딕셔너리에 `날짜`를 넣고 `row`의 키 · 값을 풀어 함께 담습니다. 파일 이름의 `stem`(확장자 뺀 이름)이 날짜 역할을 합니다. 이 패턴은 [실습 프로젝트 1: 한빛 카페 매출 리포트 자동화](../part10-practice/06-project-sales-report)에서 다시 씁니다.
:::

## 확인 퀴즈

**1.** CSV를 `line.split(",")`으로 나누면 안 되는 이유는 무엇인가요?

::: details 정답
칸 안에 쉼표가 들어간 값은 큰따옴표로 감싸 저장되는데, `split(",")`은 그 쉼표까지 나눠 버려서 칸 수가 달라지고 따옴표도 값에 섞입니다. `csv` 모듈은 이 규칙을 알고 정확히 읽습니다.
:::

**2.** Windows에서 `newline=""` 없이 `csv.writer`로 쓰면 어떤 문제가 생기나요?

::: details 정답
csv 모듈이 쓴 `\r\n`의 `\n`을 텍스트 모드가 다시 `\r\n`으로 바꿔 줄 끝이 `\r\r\n`이 됩니다. 다시 읽거나 엑셀에서 열면 줄마다 빈 행이 생깁니다.
:::

**3.** `csv.DictReader`로 읽은 `row["수량"]`의 자료형은 무엇인가요?

::: details 정답
`str`(문자열)입니다. CSV는 글자로만 저장되므로 계산하려면 `int()`나 `float()`로 바꿔야 합니다. 빈칸은 빈 문자열 `''`입니다.
:::

**4.** 엑셀에서 열 CSV를 저장할 때 어떤 인코딩을 쓰고, 그 이유는 무엇인가요?

::: details 정답
`utf-8-sig`를 씁니다. 파일 앞에 BOM이 붙어 엑셀이 UTF-8로 인식하므로 한글이 깨지지 않습니다. BOM 없는 UTF-8은 한국어 Windows 엑셀이 cp949로 잘못 읽는 경우가 많습니다.
:::

**5.** `DictReader`의 `fieldnames`가 `['\ufeff이름', '나이']`로 나왔습니다. 무엇이 문제이고 어떻게 고치나요?

::: details 정답
파일 앞에 BOM이 있는데 `utf-8`로 읽어서 BOM 문자 `\ufeff`가 첫 필드 이름에 붙었습니다. `encoding="utf-8-sig"`로 열면 BOM이 제거됩니다.
:::

## 정리

- CSV는 쉼표와 줄바꿈으로 만든 글자 표이며, 쉼표 · 따옴표 · 줄바꿈이 든 칸 때문에 항상 `csv` 모듈로 다룹니다.
- 리스트 단위는 `csv.reader` / `csv.writer`, 헤더 기반 딕셔너리 단위는 `csv.DictReader` / `csv.DictWriter`(+ `writeheader()`)를 씁니다.
- CSV 파일은 읽기 · 쓰기 모두 `open(..., newline="", encoding=...)`으로 엽니다. 빠뜨리면 Windows에서 빈 줄이 생깁니다.
- 읽은 값은 모두 문자열이고 빈칸은 `''`입니다. 숫자 변환과 예외 처리를 함께 합니다.
- 엑셀에서 열 CSV는 `utf-8-sig`로 쓰고, 출처를 모르는 CSV도 `utf-8-sig`로 읽으면 BOM 문제를 피합니다. 엑셀의 "CSV(쉼표로 분리)" 파일은 대개 cp949입니다.

## 다음 단계

CSV는 표 모양 데이터에 알맞지만, 메뉴 안에 옵션 목록이 있고 그 안에 가격이 있는 것처럼 **중첩된 데이터**는 표로 담기 어렵습니다. 웹 API와 설정 파일의 표준 형식인 JSON을 배웁니다. → [JSON 다루기](./06-json)
