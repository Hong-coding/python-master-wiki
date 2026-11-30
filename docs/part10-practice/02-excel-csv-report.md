---
title: '업무 자동화 2: 엑셀(openpyxl)과 CSV 보고서'
---

# 업무 자동화 2: 엑셀(openpyxl)과 CSV 보고서

<LessonMeta level="실전" :minutes="55" prev="파일을 종류별로 옮기고 이름을 바꾸는 정리 스크립트를 만들었습니다." />

## 이번에 배울 것

한빛 카페 사장님은 매달 말 POS(판매 단말기)에서 판매 기록을 CSV로 내려받아, 엑셀에 붙여 넣고, 메뉴별로 합계를 내고, 색을 칠해 보고서를 만듭니다. 매달 1~2시간씩 걸리는 이 일을 **명령 한 줄**로 끝내 봅니다.

- `openpyxl`로 엑셀 통합 문서(`.xlsx`) 만들기·저장하기·다시 읽기
- 셀에 값 쓰기 세 가지 방법(주소, `append`, `cell(row, column)`)
- 셀 서식: 글꼴·채우기·정렬·테두리·숫자 표시 형식(`4,500원`), 열 너비, 틀 고정, 필터
- 수식(`=SUM(...)`) 넣기와 **openpyxl은 수식을 계산하지 않는다**는 점
- 여러 시트 만들기·순서 바꾸기·지우기·복사하기
- `csv` 모듈과 `openpyxl`의 차이, 엑셀에서 한글이 깨지지 않는 CSV(`utf-8-sig`)
- 실전: 한빛 카페 11월 판매 CSV → 요약·메뉴별·일별·원본 시트가 있는 보고서

Part 4의 [CSV 파일 다루기](../part4-files-errors/05-csv)를 바탕으로 합니다. `csv.DictReader`가 낯설면 그 레슨을 먼저 훑어보세요.

## 먼저 알아 둘 것

- 이 레슨부터는 외부 패키지를 씁니다. 실습 폴더 `C:\py-practice`에 가상 환경(venv)을 만들고 켠 뒤 설치합니다. venv는 Part 5의 [pip와 가상 환경](../part5-modules/06-pip-venv)에서 배웠습니다.

::: code-group
```powershell [Windows]
cd C:\py-practice
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install openpyxl
```

```bash [macOS/Linux]
cd ~/py-practice
python3 -m venv .venv
source .venv/bin/activate
python -m pip install openpyxl
```
:::

- 이 문서의 예제는 **openpyxl 3.1.5**에서 실행했습니다. 설치된 버전은 다음 명령으로 확인합니다.

```powershell
python -c "import openpyxl; print(openpyxl.__version__)"
```

```text
3.1.5
```

- venv를 켜면 Windows에서도 `python` 명령이 venv의 파이썬을 가리킵니다. 이 레슨의 실행 명령은 모두 venv를 켠 상태의 `python`으로 적습니다.
- 엑셀 프로그램이 없어도 됩니다. `openpyxl`은 엑셀 파일 형식을 직접 읽고 쓰는 순수 파이썬 라이브러리입니다. 만든 파일은 엑셀, LibreOffice Calc, 구글 스프레드시트에서 열 수 있습니다. 이 레슨에서는 결과를 **openpyxl로 다시 읽어서** 확인합니다.

## 비유로 이해하기

- **CSV**는 **손으로 쓴 메모장**입니다. 쉼표로 칸을 나눈 글자만 적혀 있습니다. 어디서나 열 수 있고 가볍지만, 굵은 글씨도 색도 없고, `4500`이 숫자인지 글자인지도 적혀 있지 않습니다.
- **엑셀 파일(.xlsx)** 은 **잘 꾸민 바인더**입니다. 여러 장(시트)이 묶여 있고, 각 칸에 값의 종류(숫자·날짜·글자), 글꼴, 색, 계산식까지 함께 들어 있습니다.
- `openpyxl`은 이 바인더를 **엑셀을 켜지 않고** 파이썬이 직접 만들고 고치게 해 주는 도구입니다. 다만 계산기는 들어 있지 않아서, 계산식은 적어 둘 수만 있고 계산은 엑셀이 파일을 열 때 합니다.

## 개념 설명

### 엑셀 파일의 구조

```mermaid
flowchart TD
  wb["Workbook (통합 문서)<br/>report.xlsx"] --> ws1["Worksheet (시트)<br/>요약"]
  wb --> ws2["Worksheet<br/>메뉴별"]
  wb --> ws3["Worksheet<br/>일별"]
  ws2 --> c1["Cell A1<br/>value='메뉴'<br/>font·fill"]
  ws2 --> c2["Cell D2<br/>value=4543500<br/>number_format"]
  ws2 --> c3["Cell E2<br/>value='=D2/D$9'<br/>(수식)"]
```

통합 문서(Workbook) 하나에 시트(Worksheet)가 여러 장 있고, 시트는 셀(Cell)로 이루어집니다. 셀에는 **값(value)** 과 **서식(font, fill, number_format 등)** 이 따로 들어 있습니다. openpyxl의 객체도 이 구조 그대로 `Workbook` → `Worksheet` → `Cell`입니다.

| 용어 | 뜻 | openpyxl |
|---|---|---|
| 통합 문서 | `.xlsx` 파일 하나 | `Workbook()`, `load_workbook()` |
| 시트 | 아래쪽 탭 하나 | `wb.active`, `wb["이름"]`, `wb.create_sheet()` |
| 셀 | 한 칸. 주소는 열 글자 + 행 번호(`B3`) | `ws["B3"]`, `ws.cell(row=3, column=2)` |
| 행·열 번호 | **1부터** 셉니다(파이썬 인덱스와 다름) | `row=1`, `column=1`이 `A1` |

### 1단계: 첫 통합 문서 만들기

```python
# step1_first.py
from openpyxl import Workbook

wb = Workbook()          # 새 통합 문서(시트 1개가 들어 있음)
ws = wb.active           # 지금 선택된 시트
print("처음 시트 이름:", ws.title)
ws.title = "메뉴"

ws["A1"] = "메뉴"         # 셀 주소로 쓰기
ws["B1"] = "가격"
ws.append(["아메리카노", 4500])   # 다음 빈 행에 한 줄 추가
ws.append(["카페라테", 5000])
ws.cell(row=4, column=1, value="유자차")  # 행·열 번호로 쓰기(1부터 셈)
ws.cell(row=4, column=2, value=5000)

wb.save("menu.xlsx")
print("저장했습니다:", wb.sheetnames, "행 수:", ws.max_row)
```

```powershell
python step1_first.py
```

```text
처음 시트 이름: Sheet
저장했습니다: ['메뉴'] 행 수: 4
```

- `Workbook()`으로 만든 통합 문서에는 `Sheet`라는 시트가 하나 들어 있습니다. `wb.active`로 가져와 `title`로 이름을 바꿉니다.
- 값을 쓰는 방법은 세 가지입니다.
  - `ws["A1"] = 값`: 주소를 알 때.
  - `ws.append([...])`: 표에 한 줄씩 쌓을 때. 지금까지 쓴 마지막 행의 **다음 행**에 들어갑니다. 반복문으로 데이터를 넣을 때 가장 많이 씁니다.
  - `ws.cell(row=, column=, value=)`: 행·열 번호를 계산해서 쓸 때.
- `wb.save("파일 이름")`을 불러야 디스크에 저장됩니다. 같은 이름의 파일이 있으면 **묻지 않고 덮어씁니다.**
- `ws.max_row`는 값이 들어 있는 마지막 행 번호입니다.

::: danger save는 기존 파일을 덮어씁니다
`wb.save("report.xlsx")`는 같은 이름의 파일이 있어도 경고 없이 덮어씁니다. 사람이 손으로 고친 엑셀 파일을 같은 이름으로 저장하면 그 수정이 사라집니다. 자동 생성 보고서는 `report_2026-11.xlsx`처럼 날짜를 넣은 새 이름으로 저장하는 습관을 들이세요.
:::

### 2단계: 기존 파일 읽기

```python
# step2_read.py
from openpyxl import load_workbook

wb = load_workbook("menu.xlsx")
ws = wb["메뉴"]                 # 이름으로 시트 고르기
print("범위:", ws.dimensions, "/ 최대 행:", ws.max_row, "/ 최대 열:", ws.max_column)

print("B2 값:", ws["B2"].value, type(ws["B2"].value))

for row in ws.iter_rows(min_row=2, values_only=True):  # 머리글 다음 행부터 값만
    name, price = row
    print(f"{name}: {price:,}원")

for cell in ws["A"]:            # A열 전체(셀 객체)
    print(cell.coordinate, cell.value)
```

```text
범위: A1:B4 / 최대 행: 4 / 최대 열: 2
B2 값: 4500 <class 'int'>
아메리카노: 4,500원
카페라테: 5,000원
유자차: 5,000원
A1 메뉴
A2 아메리카노
A3 카페라테
A4 유자차
```

- `load_workbook(경로)`가 파일을 엽니다. 시트는 `wb["이름"]`으로 고릅니다.
- 셀 객체의 값은 `.value`로 꺼냅니다. `4500`이 **정수(int)로** 돌아온 점을 기억하세요. 엑셀 파일은 값의 종류를 저장하기 때문입니다. CSV와 가장 큰 차이입니다.
- `iter_rows()`는 행을 하나씩 돌려줍니다. `values_only=True`를 주면 셀 객체 대신 **값의 튜플**을 줘서 다루기 편합니다. 서식을 바꿀 때는 셀 객체가 필요하므로 이 옵션을 빼고 씁니다.
- `ws["A"]`는 A열의 셀들, `ws[1]`은 1행의 셀들입니다. `cell.coordinate`는 `"A2"` 같은 주소 문자열입니다.

### 3단계: 셀 서식, 열 너비, 틀 고정

보고서는 읽기 좋아야 합니다. 머리글을 굵게·색칠하고, 금액에 천 단위 쉼표를 넣고, 열 너비를 맞춥니다.

```python
# step3_style.py
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

wb = Workbook()
ws = wb.active
ws.title = "가격표"
ws.append(["메뉴", "분류", "가격"])
ws.append(["아메리카노", "커피", 4500])
ws.append(["치즈케이크", "디저트", 6500])
ws.append(["크루아상", "디저트", 3800])

header_font = Font(bold=True, color="FFFFFF")
header_fill = PatternFill(fill_type="solid", fgColor="4F6D7A")
thin = Side(style="thin", color="999999")
border = Border(left=thin, right=thin, top=thin, bottom=thin)

for cell in ws[1]:                      # 1행(머리글)의 셀들
    cell.font = header_font
    cell.fill = header_fill
    cell.alignment = Alignment(horizontal="center")

for row in ws.iter_rows(min_row=1, max_row=ws.max_row):
    for cell in row:
        cell.border = border

for cell in ws["C"][1:]:                # C열에서 머리글 뺀 나머지
    cell.number_format = "#,##0\"원\""   # 4500 → 4,500원 으로 보이게

ws.column_dimensions["A"].width = 14    # 열 너비(대략 글자 수)
ws.column_dimensions["C"].width = 12
ws.freeze_panes = "A2"                  # 1행 고정(스크롤해도 머리글이 보임)

wb.save("price_styled.xlsx")
print("저장 완료")
```

```text
저장 완료
```

저장한 서식이 정말 들어갔는지 다시 열어 확인합니다.

```python
# check_style.py
from openpyxl import load_workbook

ws = load_workbook("price_styled.xlsx")["가격표"]
a1 = ws["A1"]
print("A1 굵게:", a1.font.bold, "/ 글자색:", a1.font.color.rgb, "/ 채우기:", a1.fill.fgColor.rgb)
print("C2 값:", ws["C2"].value, "/ 표시 형식:", ws["C2"].number_format)
print("A열 너비:", ws.column_dimensions["A"].width, "/ 고정:", ws.freeze_panes)
```

```text
A1 굵게: True / 글자색: 00FFFFFF / 채우기: 004F6D7A
C2 값: 4500 / 표시 형식: #,##0"원"
A열 너비: 14.0 / 고정: A2
```

| 서식 | 클래스·속성 | 설명 |
|---|---|---|
| 글꼴 | `Font(bold=True, size=14, color="FFFFFF")` | 색은 `RRGGBB` 16진수. 읽으면 앞에 투명도 `00`이 붙은 `00FFFFFF`로 나옵니다 |
| 채우기 | `PatternFill(fill_type="solid", fgColor="4F6D7A")` | `fill_type="solid"`가 없으면 색이 보이지 않습니다 |
| 정렬 | `Alignment(horizontal="center", wrap_text=True)` | 가운데 정렬, 줄 바꿈 |
| 테두리 | `Border(left=Side(style="thin"), ...)` | 네 방향을 각각 지정 |
| 표시 형식 | `cell.number_format = '#,##0"원"'` | **값은 그대로** 두고 보이는 모양만 바꿈 |
| 열 너비 | `ws.column_dimensions["A"].width = 14` | 단위는 대략 "기본 글꼴 글자 수". 한글은 영문보다 넓어서 넉넉히 줍니다 |
| 틀 고정 | `ws.freeze_panes = "A2"` | 지정한 셀의 **위쪽 행과 왼쪽 열**이 고정됩니다 |

표시 형식(number_format)은 엑셀의 "셀 서식 → 사용자 지정"과 같은 문법입니다. 자주 쓰는 것만 정리합니다.

| 형식 문자열 | 4500 또는 0.186의 모습 |
|---|---|
| `#,##0` | `4,500` |
| `#,##0"원"` | `4,500원` |
| `0.0%` | `18.6%` (값 0.186) |
| `yyyy-mm-dd` | 날짜를 `2026-11-01`로 |

::: tip 서식 객체는 공유해도 됩니다
`Font`, `PatternFill` 같은 서식 객체는 한 번 만들어 여러 셀에 대입해도 됩니다. 셀마다 새로 만들 필요가 없습니다. 위 코드도 `header_font` 하나를 세 셀에 썼습니다.
:::

### 4단계: 수식 넣기 — openpyxl은 계산하지 않는다

엑셀 수식은 `=`로 시작하는 **문자열**로 넣습니다.

```python
# step4_formula.py
from openpyxl import Workbook, load_workbook

wb = Workbook()
ws = wb.active
ws.append(["메뉴", "수량", "단가", "매출"])
items = [("아메리카노", 120, 4500), ("카페라테", 80, 5000), ("유자차", 45, 5000)]
for i, (name, qty, price) in enumerate(items, start=2):
    ws.append([name, qty, price, f"=B{i}*C{i}"])   # 수식은 '='로 시작하는 문자열
last = ws.max_row
ws.append(["합계", f"=SUM(B2:B{last})", None, f"=SUM(D2:D{last})"])
wb.save("formula.xlsx")

# 다시 읽기 1: 기본값 → 수식 문자열 그대로
ws1 = load_workbook("formula.xlsx").active
print("D2 (기본):", ws1["D2"].value)
print("D5 (기본):", ws1["D5"].value)

# 다시 읽기 2: data_only=True → 마지막으로 '계산되어 저장된' 값
ws2 = load_workbook("formula.xlsx", data_only=True).active
print("D2 (data_only):", ws2["D2"].value)
print("D5 (data_only):", ws2["D5"].value)
```

```text
D2 (기본): =B2*C2
D5 (기본): =SUM(D2:D4)
D2 (data_only): None
D5 (data_only): None
```

이 결과가 이 레슨에서 가장 중요한 함정입니다.

- openpyxl은 수식을 **적어 둘 뿐 계산하지 않습니다.** 엑셀에서 파일을 열면 그때 엑셀이 계산해서 `540000` 같은 값이 보입니다.
- `load_workbook(..., data_only=True)`는 "수식 대신 **마지막으로 계산되어 파일에 저장된 값**"을 읽습니다. openpyxl로 만들기만 하고 엑셀에서 한 번도 열어 저장하지 않은 파일에는 그 값이 없어서 `None`이 나옵니다.
- 그래서 원칙은 이렇습니다.
  - **파이썬이 숫자를 써야 하는 곳**(다른 계산에 다시 쓰거나, 콘솔에 출력하거나, 테스트하는 값)은 파이썬에서 계산해 **값으로** 넣습니다.
  - **사람이 엑셀에서 숫자를 고쳤을 때 다시 계산되어야 하는 곳**(합계 행, 비중)은 **수식으로** 넣습니다.
- `D$9`처럼 `$`를 붙이면 행 번호가 고정되는 절대 참조입니다. 엑셀에서 수식을 아래로 복사해도 `9`가 바뀌지 않습니다.

### 5단계: 여러 시트 다루기

```python
# step5_sheets.py
from openpyxl import Workbook

wb = Workbook()
wb.active.title = "요약"
ws_coffee = wb.create_sheet("커피")         # 맨 뒤에 추가
ws_tea = wb.create_sheet("차")
ws_first = wb.create_sheet("표지", 0)       # 0번 자리(맨 앞)에 추가
print("시트 순서:", wb.sheetnames)

wb.remove(ws_tea)                           # 시트 지우기
print("지운 뒤:", wb.sheetnames)

ws_coffee.append(["아메리카노", 4500])
copy = wb.copy_worksheet(ws_coffee)         # 같은 통합 문서 안에서 복사
copy.title = "커피(복사)"
print("복사 뒤:", wb.sheetnames, "/ 복사본 A1:", copy["A1"].value)

wb.active = wb.sheetnames.index("요약")      # 열었을 때 보일 시트
wb.save("sheets.xlsx")
```

```text
시트 순서: ['표지', '요약', '커피', '차']
지운 뒤: ['표지', '요약', '커피']
복사 뒤: ['표지', '요약', '커피', '커피(복사)'] / 복사본 A1: 아메리카노
```

- `create_sheet(이름)`은 맨 뒤에, `create_sheet(이름, 위치)`는 그 위치(0부터)에 시트를 넣습니다. 여기서만 위치가 0부터인 점에 주의합니다.
- `wb.remove(시트 객체)`로 지웁니다. 이름이 아니라 **객체**를 넘깁니다(`wb.remove(wb["차"])`).
- `copy_worksheet()`는 같은 통합 문서 안에서만 복사합니다. 다른 파일로 시트를 옮기는 기능은 openpyxl에 없어서, 값을 읽어 새 시트에 다시 써야 합니다.
- `wb.active = 번호`로 파일을 열었을 때 처음 보일 시트를 정합니다.
- 시트 이름은 31자까지이고 `\ / ? * [ ] :`는 쓸 수 없습니다(엑셀 규칙).

### 6단계: csv 모듈과 openpyxl 비교

같은 표를 CSV와 XLSX로 저장하고 다시 읽어 봅니다.

```python
# step6_csv_vs_xlsx.py
import csv
from pathlib import Path

from openpyxl import Workbook, load_workbook

rows = [["메뉴", "가격"], ["아메리카노", 4500], ["카페라테", 5000]]

# CSV: 글자만 저장. 엑셀에서 한글이 깨지지 않게 utf-8-sig(BOM 포함)로 저장
with open("menu.csv", "w", encoding="utf-8-sig", newline="") as f:
    csv.writer(f).writerows(rows)

# XLSX: 값의 자료형·서식·여러 시트를 함께 저장
wb = Workbook()
for r in rows:
    wb.active.append(r)
wb.save("menu2.xlsx")

with open("menu.csv", encoding="utf-8-sig", newline="") as f:
    back_csv = list(csv.reader(f))
back_xlsx = [list(r) for r in load_workbook("menu2.xlsx").active.iter_rows(values_only=True)]
print("CSV로 읽은 값 :", back_csv[1], type(back_csv[1][1]).__name__)
print("XLSX로 읽은 값:", back_xlsx[1], type(back_xlsx[1][1]).__name__)
print("파일 크기  CSV:", Path("menu.csv").stat().st_size, "바이트 / XLSX:", Path("menu2.xlsx").stat().st_size, "바이트")
print("CSV 첫 3바이트:", Path("menu.csv").read_bytes()[:3])
```

```text
CSV로 읽은 값 : ['아메리카노', '4500'] str
XLSX로 읽은 값: ['아메리카노', 4500] int
파일 크기  CSV: 59 바이트 / XLSX: 4930 바이트
CSV 첫 3바이트: b'\xef\xbb\xbf'
```

(XLSX 크기는 openpyxl 버전에 따라 조금 다를 수 있습니다.)

| 비교 | CSV (`csv` 모듈) | XLSX (`openpyxl`) |
|---|---|---|
| 내용 | 글자만 | 값의 자료형·서식·수식·여러 시트 |
| 읽은 숫자 | **문자열**(`'4500'`) → `int()` 필요 | 숫자 그대로(`4500`) |
| 크기·속도 | 작고 빠름 | 크고 느림(내부는 XML 여러 개를 zip으로 묶은 것) |
| 설치 | 표준 라이브러리 | `pip install openpyxl` |
| 쓰임 | 프로그램 사이 데이터 주고받기, 대용량 | 사람이 읽는 보고서 |

**한글 CSV와 BOM.** 엑셀은 BOM(Byte Order Mark, 파일 맨 앞의 `EF BB BF` 3바이트 표시)이 없는 UTF-8 CSV를 한국어 Windows에서 열면 한글을 CP949로 잘못 읽어 **깨진 글자**로 보여 줍니다. 엑셀에서 열 CSV는 `encoding="utf-8-sig"`로 저장하면 BOM이 붙어 바르게 보입니다. 위 출력의 첫 3바이트가 그 BOM입니다. 반대로 BOM이 붙은 파일을 읽을 때도 `utf-8-sig`로 읽어야 첫 머리글에 `\ufeff`가 붙지 않습니다.

- 정리하면: **데이터는 CSV로 받고, 보고서는 XLSX로 낸다**가 흔한 구성입니다. 이 레슨의 실전 예제도 그렇습니다.

### 실전: 한빛 카페 월간 판매 보고서

#### 요구사항

- 입력: POS에서 내려받은 `sales_2026-11.csv`(열: 날짜, 메뉴, 분류, 수량, 단가)
- 출력: `report_2026-11.xlsx`
  - **요약** 시트: 기간, 영업일 수, 총 수량, 총 매출, 하루 평균, 최고 매출일
  - **메뉴별** 시트: 메뉴별 수량·매출(매출 큰 순), 비중(수식), 합계 행(수식)
  - **일별** 시트: 날짜·요일·수량·매출, 필터 단추
  - **원본** 시트: 계산에 쓴 원본 데이터(매출 열 추가)
- 실행: `python monthly_report.py sales_2026-11.csv report_2026-11.xlsx`

```mermaid
flowchart LR
  csvf["sales_2026-11.csv"] -->|"read_sales()<br/>문자열 → int·date"| rows["행 목록<br/>list[dict]"]
  rows --> s1["write_summary()<br/>요약"]
  rows --> s2["write_by_menu()<br/>메뉴별"]
  rows --> s3["write_by_day()<br/>일별"]
  rows --> s4["write_raw()<br/>원본"]
  s1 --> xl["report_2026-11.xlsx"]
  s2 --> xl
  s3 --> xl
  s4 --> xl
```

CSV를 한 번 읽어 자료형을 바로잡은 행 목록을 만들고, 시트마다 함수 하나가 그 목록으로 자기 시트를 채웁니다. 시트를 추가하고 싶으면 함수를 하나 더 만들면 됩니다.

#### 실습 데이터 만들기

실제 POS 데이터 대신 가상 데이터를 코드로 만듭니다. `random.seed(2026)`으로 시드를 고정했으므로 누가 돌려도 같은 데이터가 나옵니다.

```python
# make_sales_csv.py
# 한빛 카페 2026년 11월 판매 기록(가상 데이터)을 CSV로 만듭니다.
import csv
import random
from datetime import date, timedelta

MENU = [  # (메뉴, 분류, 단가)
    ("아메리카노", "커피", 4500),
    ("카페라테", "커피", 5000),
    ("바닐라라테", "커피", 5500),
    ("유자차", "차", 5000),
    ("캐모마일", "차", 4800),
    ("치즈케이크", "디저트", 6500),
    ("크루아상", "디저트", 3800),
]


def main() -> None:
    random.seed(2026)  # 같은 시드면 매번 같은 "난수"가 나와 결과가 재현됩니다
    start = date(2026, 11, 1)
    rows = []
    for d in range(30):
        day = start + timedelta(days=d)
        weekend = day.weekday() >= 5
        for name, category, price in MENU:
            qty = random.randint(8, 30) + (10 if weekend else 0)
            rows.append([day.isoformat(), name, category, qty, price])
    with open("sales_2026-11.csv", "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["날짜", "메뉴", "분류", "수량", "단가"])
        writer.writerows(rows)
    print(f"sales_2026-11.csv: {len(rows)}행")


if __name__ == "__main__":
    main()
```

```powershell
python make_sales_csv.py
```

```text
sales_2026-11.csv: 210행
```

만든 CSV의 앞부분은 이렇습니다.

```text
날짜,메뉴,분류,수량,단가
2026-11-01,아메리카노,커피,21,4500
2026-11-01,카페라테,커피,28,5000
2026-11-01,바닐라라테,커피,34,5500
2026-11-01,유자차,차,34,5000
```

주말(`weekday() >= 5`, 토·일)에는 수량을 10씩 더해 주말 매출이 높게 나오도록 했습니다.

#### 완성 코드

```python
# monthly_report.py
# 한빛 카페 월간 판매 CSV를 읽어 요약 엑셀 보고서를 만듭니다.
import csv
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.worksheet import Worksheet

HEADER_FONT = Font(bold=True, color="FFFFFF")
HEADER_FILL = PatternFill(fill_type="solid", fgColor="4F6D7A")
WON = '#,##0"원"'
WEEKDAYS = "월화수목금토일"


def read_sales(path: Path) -> list[dict]:
    """CSV를 읽어 수량·단가는 int로, 날짜는 date로 바꾼 행 목록을 돌려줍니다."""
    rows = []
    with path.open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            qty, price = int(r["수량"]), int(r["단가"])
            rows.append({
                "날짜": date.fromisoformat(r["날짜"]),
                "메뉴": r["메뉴"],
                "분류": r["분류"],
                "수량": qty,
                "단가": price,
                "매출": qty * price,
            })
    return rows


def style_header(ws: Worksheet, widths: list[int]) -> None:
    """1행을 머리글 모양으로 꾸미고 열 너비를 정합니다."""
    for cell in ws[1]:
        cell.font = HEADER_FONT
        cell.fill = HEADER_FILL
        cell.alignment = Alignment(horizontal="center")
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"


def write_summary(wb: Workbook, rows: list[dict]) -> None:
    ws = wb.active
    ws.title = "요약"
    total_sales = sum(r["매출"] for r in rows)
    total_qty = sum(r["수량"] for r in rows)
    days = len({r["날짜"] for r in rows})
    by_day = defaultdict(int)
    for r in rows:
        by_day[r["날짜"]] += r["매출"]
    best_day = max(by_day, key=by_day.get)

    ws["A1"] = "한빛 카페 월간 판매 보고서"
    ws["A1"].font = Font(bold=True, size=14)
    items = [
        ("기간", f"{min(by_day)} ~ {max(by_day)}"),
        ("영업일 수", days),
        ("총 판매 수량", total_qty),
        ("총 매출", total_sales),
        ("하루 평균 매출", round(total_sales / days)),
        ("최고 매출일", f"{best_day} ({WEEKDAYS[best_day.weekday()]})"),
        ("최고 매출일 매출", by_day[best_day]),
    ]
    for i, (label, value) in enumerate(items, start=3):
        ws.cell(row=i, column=1, value=label).font = Font(bold=True)
        cell = ws.cell(row=i, column=2, value=value)
        if label in ("총 매출", "하루 평균 매출", "최고 매출일 매출"):
            cell.number_format = WON
        elif isinstance(value, int):
            cell.number_format = "#,##0"
    ws.column_dimensions["A"].width = 18
    ws.column_dimensions["B"].width = 26


def write_by_menu(wb: Workbook, rows: list[dict]) -> None:
    ws = wb.create_sheet("메뉴별")
    ws.append(["메뉴", "분류", "수량", "매출", "비중"])
    qty = defaultdict(int)
    sales = defaultdict(int)
    category = {}
    for r in rows:
        qty[r["메뉴"]] += r["수량"]
        sales[r["메뉴"]] += r["매출"]
        category[r["메뉴"]] = r["분류"]
    menus = sorted(sales, key=sales.get, reverse=True)  # 매출 큰 순
    first, last = 2, len(menus) + 1
    total_row = last + 1
    for i, m in enumerate(menus, start=first):
        # 비중은 엑셀 수식으로 넣어, 사람이 숫자를 고쳐도 다시 계산되게 합니다
        ws.append([m, category[m], qty[m], sales[m], f"=D{i}/D${total_row}"])
    ws.append(["합계", None, f"=SUM(C{first}:C{last})", f"=SUM(D{first}:D{last})",
               f"=SUM(E{first}:E{last})"])
    for row in ws.iter_rows(min_row=first, max_row=total_row):
        row[2].number_format = "#,##0"
        row[3].number_format = WON
        row[4].number_format = "0.0%"
    for cell in ws[total_row]:
        cell.font = Font(bold=True)
    style_header(ws, [14, 10, 10, 16, 10])


def write_by_day(wb: Workbook, rows: list[dict]) -> None:
    ws = wb.create_sheet("일별")
    ws.append(["날짜", "요일", "수량", "매출"])
    qty = defaultdict(int)
    sales = defaultdict(int)
    for r in rows:
        qty[r["날짜"]] += r["수량"]
        sales[r["날짜"]] += r["매출"]
    for d in sorted(sales):
        ws.append([d, WEEKDAYS[d.weekday()], qty[d], sales[d]])
    for row in ws.iter_rows(min_row=2):
        row[0].number_format = "yyyy-mm-dd"
        row[2].number_format = "#,##0"
        row[3].number_format = WON
    style_header(ws, [12, 6, 10, 16])
    ws.auto_filter.ref = ws.dimensions  # 머리글에 필터 단추


def write_raw(wb: Workbook, rows: list[dict]) -> None:
    ws = wb.create_sheet("원본")
    headers = ["날짜", "메뉴", "분류", "수량", "단가", "매출"]
    ws.append(headers)
    for r in rows:
        ws.append([r[h] for h in headers])
    for row in ws.iter_rows(min_row=2):
        row[0].number_format = "yyyy-mm-dd"
        row[4].number_format = WON
        row[5].number_format = WON
    style_header(ws, [12, 14, 10, 8, 10, 12])
    ws.auto_filter.ref = ws.dimensions


def main(argv: list[str]) -> int:
    if len(argv) != 3:
        print("사용법: python monthly_report.py <판매 CSV> <보고서 XLSX>", file=sys.stderr)
        return 2
    src, dest = Path(argv[1]), Path(argv[2])
    rows = read_sales(src)
    wb = Workbook()
    write_summary(wb, rows)
    write_by_menu(wb, rows)
    write_by_day(wb, rows)
    write_raw(wb, rows)
    wb.save(dest)
    print(f"{src.name} {len(rows)}행 → {dest.name} (시트: {', '.join(wb.sheetnames)})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
```

짚어 둘 곳입니다.

- **읽자마자 자료형을 바로잡습니다.** `read_sales()`가 CSV의 문자열을 `int`와 `date`로 바꿉니다. 이후 함수들은 문자열 걱정 없이 계산만 합니다. "경계에서 한 번 변환"은 데이터 처리 코드의 기본 원칙입니다.
- **집계는 `defaultdict(int)`로** 합니다. 처음 보는 키도 0에서 시작하므로 `if key not in d` 검사가 필요 없습니다(Part 3의 collections 레슨).
- `max(by_day, key=by_day.get)`은 "값이 가장 큰 키"를 찾는 관용구입니다.
- 요약 시트의 숫자는 **파이썬에서 계산한 값**으로, 메뉴별 시트의 비중과 합계는 **수식**으로 넣었습니다. 4단계에서 정한 원칙 그대로입니다.
- `get_column_letter(3)`은 `"C"`를 돌려줍니다. 열 번호로 반복하면서 `column_dimensions["C"]`처럼 글자가 필요할 때 씁니다.
- `ws.auto_filter.ref = ws.dimensions`는 데이터 범위 전체(`A1:D31`)에 필터 단추를 답니다.
- `date` 객체를 그대로 셀에 넣으면 엑셀의 날짜 값으로 저장됩니다. `number_format = "yyyy-mm-dd"`로 보이는 모양을 정합니다.
- 인수 개수가 틀리면 사용법을 표준 오류로 찍고 종료 코드 2로 끝냅니다(명령줄 사용법 오류에 흔히 쓰는 값입니다).

#### 실행 결과

```powershell
python monthly_report.py sales_2026-11.csv report_2026-11.xlsx
```

```text
sales_2026-11.csv 210행 → report_2026-11.xlsx (시트: 요약, 메뉴별, 일별, 원본)
```

인수 없이 실행하면 사용법을 알려 줍니다.

```powershell
python monthly_report.py
```

```text
사용법: python monthly_report.py <판매 CSV> <보고서 XLSX>
```

#### 만든 파일 다시 읽어 확인하기

엑셀을 열지 않고도 openpyxl로 내용을 확인할 수 있습니다. 자동화한 결과는 이렇게 **코드로 한 번 더 확인하는 습관**이 좋습니다.

```python
# check_report.py
# 만든 보고서를 openpyxl로 다시 열어 내용을 확인합니다.
from openpyxl import load_workbook

wb = load_workbook("report_2026-11.xlsx")
print("시트:", wb.sheetnames)

print("\n[요약]")
for label, value in wb["요약"].iter_rows(min_row=3, values_only=True):
    print(f"  {label}: {value}")

print("\n[메뉴별]")
for row in wb["메뉴별"].iter_rows(values_only=True):
    print(" ", row)

ws = wb["일별"]
print("\n[일별] 행 수:", ws.max_row, "/ 필터:", ws.auto_filter.ref, "/ 고정:", ws.freeze_panes)
for row in ws.iter_rows(min_row=1, max_row=4, values_only=True):
    print(" ", row)
print("  A2 표시 형식:", ws["A2"].number_format, "/ D2 표시 형식:", ws["D2"].number_format)
```

```text
시트: ['요약', '메뉴별', '일별', '원본']

[요약]
  기간: 2026-11-01 ~ 2026-11-30
  영업일 수: 30
  총 판매 수량: 4870
  총 매출: 24385000
  하루 평균 매출: 812833
  최고 매출일: 2026-11-14 (토)
  최고 매출일 매출: 1218200

[메뉴별]
  ('메뉴', '분류', '수량', '매출', '비중')
  ('치즈케이크', '디저트', 699, 4543500, '=D2/D$9')
  ('바닐라라테', '커피', 690, 3795000, '=D3/D$9')
  ('유자차', '차', 685, 3425000, '=D4/D$9')
  ('카페라테', '커피', 674, 3370000, '=D5/D$9')
  ('캐모마일', '차', 693, 3326400, '=D6/D$9')
  ('아메리카노', '커피', 707, 3181500, '=D7/D$9')
  ('크루아상', '디저트', 722, 2743600, '=D8/D$9')
  ('합계', None, '=SUM(C2:C8)', '=SUM(D2:D8)', '=SUM(E2:E8)')

[일별] 행 수: 31 / 필터: A1:D31 / 고정: A2
  ('날짜', '요일', '수량', '매출')
  (datetime.datetime(2026, 11, 1, 0, 0), '일', 201, 1005400)
  (datetime.datetime(2026, 11, 2, 0, 0), '월', 174, 873700)
  (datetime.datetime(2026, 11, 3, 0, 0), '화', 119, 585900)
  A2 표시 형식: yyyy-mm-dd / D2 표시 형식: #,##0"원"
```

읽어 볼 점이 몇 가지 있습니다.

- 요약 시트의 값은 **표시 형식과 관계없이 원래 숫자**(`24385000`)로 읽힙니다. 엑셀에서는 `24,385,000원`으로 보입니다.
- 메뉴별 시트의 비중·합계는 수식 문자열로 읽힙니다. 엑셀에서 열면 `18.6%`, `24,385,000원`처럼 계산된 값이 보입니다.
- 일별 시트에 `date`로 넣은 날짜가 `datetime.datetime(2026, 11, 1, 0, 0)`으로 돌아왔습니다. 엑셀 파일은 "날짜만"과 "날짜+시각"을 구별하지 않기 때문입니다. 다시 `date`가 필요하면 `.date()`를 부릅니다(문제 4에서 씁니다).
- 수량은 아메리카노가 가장 많지만(707) 매출은 단가가 높은 치즈케이크가 1위입니다. 이런 것이 보고서로 정리했을 때 보이는 정보입니다.

엑셀에서 열면 요약 시트에 제목과 7개 항목이, 메뉴별 시트에 파란 회색 머리글과 원 단위 금액·백분율이 보이고, 일별·원본 시트에는 머리글에 필터 단추가 달려 있으며 스크롤해도 머리글이 고정됩니다.

## 자주 하는 실수

### 실수 1. data_only=True로 읽었더니 None이 나온다

4단계에서 본 결과입니다.

```text
D2 (data_only): None
D5 (data_only): None
```

- **원인**: openpyxl은 수식을 계산하지 않습니다. `data_only=True`는 엑셀이 계산해서 **저장해 둔** 값을 읽는데, openpyxl로만 만든 파일에는 그 값이 없습니다.
- **해결**: 파이썬에서 숫자가 필요하면 파이썬에서 계산합니다. 사람이 엑셀로 열어 저장한 파일이라면 `data_only=True`로 계산된 값을 읽을 수 있습니다.

::: warning data_only=True로 열어 저장하면 수식이 사라집니다
`data_only=True`로 연 통합 문서를 `save()`하면 수식 대신 값(또는 `None`)만 저장되어 **수식이 영구히 사라집니다.** 값을 읽기만 할 때 쓰고, 고쳐서 저장할 파일은 기본 모드로 엽니다.
:::

### 실수 2. 엑셀에서 열어 둔 파일에 저장한다

엑셀에서 `report.xlsx`를 열어 둔 채로 스크립트가 같은 파일에 저장하면 실패합니다. 아래는 파일을 읽기 전용으로 바꿔 같은 상황을 흉내 낸 코드입니다.

```python
# mistake_perm.py
import os
import stat

from openpyxl import Workbook

wb = Workbook()
wb.active["A1"] = "테스트"
wb.save("locked.xlsx")
os.chmod("locked.xlsx", stat.S_IREAD)   # 읽기 전용으로 바꿔 '잠긴 파일'을 흉내 냅니다
try:
    wb.save("locked.xlsx")
finally:
    os.chmod("locked.xlsx", stat.S_IWRITE | stat.S_IREAD)  # 실습이 끝나면 되돌립니다
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_perm.py", line 12, in <module>
    wb.save("locked.xlsx")
    ~~~~~~~^^^^^^^^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\workbook\workbook.py", line 386, in save
    save_workbook(self, filename)
    ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\writer\excel.py", line 291, in save_workbook
    archive = ZipFile(filename, 'w', ZIP_DEFLATED, allowZip64=True)
  File "C:\...\Python313\Lib\zipfile\__init__.py", line 1367, in __init__
    self.fp = io.open(file, filemode)
              ~~~~~~~^^^^^^^^^^^^^^^^
PermissionError: [Errno 13] Permission denied: 'locked.xlsx'
```

- **원인**: Windows에서 엑셀은 연 파일을 잠급니다. 다른 프로그램이 그 파일에 쓰려고 하면 `PermissionError`가 납니다. 엑셀에서 열어 둔 경우에도 마지막 줄은 같은 `PermissionError: [Errno 13] Permission denied`입니다.
- **해결**: 엑셀에서 파일을 닫고 다시 실행합니다. 스크립트에서는 `try`/`except PermissionError`로 잡아 "파일이 열려 있으면 닫아 주세요" 같은 안내를 찍어 주면 친절합니다.

### 실수 3. CSV 파일을 load_workbook으로 연다

```python
# mistake_csv_load.py
from openpyxl import load_workbook

wb = load_workbook("sales_2026-11.csv")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_csv_load.py", line 4, in <module>
    wb = load_workbook("sales_2026-11.csv")
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\reader\excel.py", line 346, in load_workbook
    reader = ExcelReader(filename, read_only, keep_vba,
                         data_only, keep_links, rich_text)
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\reader\excel.py", line 123, in __init__
    self.archive = _validate_archive(fn)
                   ~~~~~~~~~~~~~~~~~^^^^
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\reader\excel.py", line 93, in _validate_archive
    raise InvalidFileException(msg)
openpyxl.utils.exceptions.InvalidFileException: openpyxl does not support .csv file format, please check you can open it with Excel first. Supported formats are: .xlsx,.xlsm,.xltx,.xltm
```

- **원인**: openpyxl은 `.xlsx`, `.xlsm`, `.xltx`, `.xltm`만 읽습니다. 엑셀에서 CSV를 열 수 있다고 해서 CSV가 엑셀 파일인 것은 아닙니다. 옛 형식 `.xls`도 읽지 못합니다.
- **해결**: CSV는 `csv` 모듈(또는 다음 다음 레슨의 pandas)로 읽습니다. `.xls`는 엑셀에서 `.xlsx`로 다시 저장해서 씁니다.

### 실수 4. 없는 시트 이름으로 꺼낸다

```python
# mistake_sheet.py
from openpyxl import load_workbook

wb = load_workbook("menu.xlsx")
ws = wb["Sheet1"]
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake_sheet.py", line 5, in <module>
    ws = wb["Sheet1"]
         ~~^^^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\openpyxl\workbook\workbook.py", line 287, in __getitem__
    raise KeyError("Worksheet {0} does not exist.".format(key))
KeyError: 'Worksheet Sheet1 does not exist.'
```

- **원인**: 한국어 엑셀의 새 시트 이름은 `Sheet1`, openpyxl의 새 시트 이름은 `Sheet`이고, 이 파일은 `메뉴`로 이름을 바꿨습니다. 시트 이름은 만든 프로그램마다 다릅니다.
- **해결**: `print(wb.sheetnames)`로 실제 이름을 먼저 확인합니다. 이름을 모르거나 시트가 하나뿐이면 `wb.active`를 씁니다. 있을 수도 없을 수도 있으면 `if "메뉴" in wb.sheetnames:`로 검사합니다.

### 실수 5. CSV에서 읽은 숫자를 바로 더한다

```python
# mistake_str.py
import csv

with open("sales_2026-11.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print(rows[0])
total = sum(r["수량"] for r in rows)
```

```text
{'날짜': '2026-11-01', '메뉴': '아메리카노', '분류': '커피', '수량': '21', '단가': '4500'}
Traceback (most recent call last):
  File "C:\py-practice\mistake_str.py", line 7, in <module>
    total = sum(r["수량"] for r in rows)
            ~~~^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unsupported operand type(s) for +: 'int' and 'str'
```

- **원인**: CSV에서 읽은 값은 모두 문자열입니다(`'21'`). `sum()`은 0부터 더하기 시작하므로 `0 + '21'`에서 실패합니다. 이 문자열을 그대로 엑셀에 넣으면 오류는 안 나지만 **글자로 저장되어** 엑셀의 합계·표시 형식이 먹지 않습니다.
- **해결**: `read_sales()`처럼 읽는 순간 `int()`, `date.fromisoformat()`으로 바꿉니다.

## 직접 해 보기

`make_sales_csv.py`와 `monthly_report.py`를 먼저 실행해 `sales_2026-11.csv`와 `report_2026-11.xlsx`가 있는 상태에서 시작합니다.

### 문제 1 ⭐ 분류별 매출 출력

`sales_2026-11.csv`를 읽어 분류(커피·차·디저트)별 매출을 큰 순으로 출력하고, 마지막에 합계를 출력하세요. 금액은 천 단위 쉼표를 넣고 오른쪽 정렬합니다.

::: details 정답 보기
```python
# ex1_category.py
import csv
from collections import defaultdict

totals = defaultdict(int)
with open("sales_2026-11.csv", encoding="utf-8", newline="") as f:
    for r in csv.DictReader(f):
        totals[r["분류"]] += int(r["수량"]) * int(r["단가"])

for cat, won in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{cat:4} {won:>12,}원")
print(f"합계 {sum(totals.values()):>12,}원")
```

```text
커피     10,346,500원
디저트     7,287,100원
차       6,751,400원
합계   24,385,000원
```

f-string의 `:>12,`는 "12칸 오른쪽 정렬 + 천 단위 쉼표"입니다. 한글 폭 때문에 분류 열은 조금 어긋나 보입니다. 합계가 요약 시트의 총 매출과 같은지 확인해 보세요.
:::

### 문제 2 ⭐⭐ 기존 보고서에 시트 추가하기

`report_2026-11.xlsx`를 열어 **원본** 시트를 읽고, 분류별 매출을 담은 **분류별** 시트를 메뉴별 시트 바로 뒤에 추가해 같은 파일에 저장하세요. 여러 번 실행해도 분류별 시트가 하나만 있어야 합니다. 저장 뒤 다시 열어 확인합니다.

::: details 정답 보기
```python
# ex2_add_sheet.py
# 이미 만든 보고서에 '분류별' 시트를 추가합니다.
from collections import defaultdict

from openpyxl import load_workbook
from openpyxl.styles import Font

wb = load_workbook("report_2026-11.xlsx")
raw = wb["원본"]
totals = defaultdict(int)
for _, _, category, _, _, sales in raw.iter_rows(min_row=2, values_only=True):
    totals[category] += sales

if "분류별" in wb.sheetnames:          # 여러 번 실행해도 시트가 하나만 있게
    wb.remove(wb["분류별"])
ws = wb.create_sheet("분류별", 2)       # 메뉴별 다음 자리
ws.append(["분류", "매출"])
for cell in ws[1]:
    cell.font = Font(bold=True)
for cat, won in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
    ws.append([cat, won])
    ws.cell(row=ws.max_row, column=2).number_format = '#,##0"원"'
wb.save("report_2026-11.xlsx")

check = load_workbook("report_2026-11.xlsx")
print(check.sheetnames)
for row in check["분류별"].iter_rows(values_only=True):
    print(row)
```

```text
['요약', '메뉴별', '분류별', '일별', '원본']
('분류', '매출')
('커피', 10346500)
('디저트', 7287100)
('차', 6751400)
```

두 번째로 실행해도 시트 목록은 `['요약', '메뉴별', '분류별', '일별', '원본']` 그대로입니다. 원본 시트의 매출 열(F열)이 숫자로 저장되어 있어서 `int()` 없이 바로 더할 수 있습니다. 기본 모드로 열고 저장했으므로 메뉴별 시트의 수식도 그대로 남습니다.
:::

### 문제 3 ⭐⭐ 매출 높은 날 칠하기

**일별** 시트에서 매출이 100만 원 이상인 행을 연한 노란색(`FFF2CC`)으로 칠해 저장하고, 해당 날짜를 `11-01(일)` 형식으로 출력하세요.

::: details 정답 보기
```python
# ex3_highlight.py
from openpyxl import load_workbook
from openpyxl.styles import PatternFill

YELLOW = PatternFill(fill_type="solid", fgColor="FFF2CC")
wb = load_workbook("report_2026-11.xlsx")
ws = wb["일별"]
marked = []
for row in ws.iter_rows(min_row=2):
    day, weekday, qty, sales = row
    if sales.value >= 1_000_000:
        for cell in row:
            cell.fill = YELLOW
        marked.append(f"{day.value:%m-%d}({weekday.value})")
wb.save("report_2026-11.xlsx")
print(f"100만 원 이상인 날 {len(marked)}일:", ", ".join(marked))
```

```text
100만 원 이상인 날 8일: 11-01(일), 11-07(토), 11-08(일), 11-14(토), 11-15(일), 11-21(토), 11-28(토), 11-29(일)
```

서식을 바꿔야 하므로 `values_only` 없이 셀 객체를 받았습니다. 모두 주말입니다. 가상 데이터를 만들 때 주말 수량을 늘렸기 때문입니다. `1_000_000`처럼 숫자 사이의 밑줄은 읽기 쉽게 하려는 표기로 값은 `1000000`과 같습니다.
:::

### 문제 4 ⭐⭐⭐ 엑셀 시트를 CSV로 내보내기

**일별** 시트를 `daily_2026-11.csv`로 내보내세요. 엑셀에서 한글이 깨지지 않게 저장하고, 날짜는 `2026-11-01` 형식의 문자열로 씁니다. 다 쓰면 줄 수와 앞 3줄을 출력합니다.

::: details 정답 보기
```python
# ex4_to_csv.py
import csv
from datetime import datetime

from openpyxl import load_workbook

ws = load_workbook("report_2026-11.xlsx")["일별"]
with open("daily_2026-11.csv", "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    for row in ws.iter_rows(values_only=True):
        writer.writerow(
            [v.date().isoformat() if isinstance(v, datetime) else v for v in row]
        )

with open("daily_2026-11.csv", encoding="utf-8-sig") as f:
    lines = f.read().splitlines()
print(len(lines), "줄")
print("\n".join(lines[:3]))
```

```text
31 줄
날짜,요일,수량,매출
2026-11-01,일,201,1005400
2026-11-02,월,174,873700
```

- 날짜 셀은 `datetime`으로 읽히므로 `.date().isoformat()`으로 바꿉니다. 그대로 쓰면 `2026-11-01 00:00:00`이 됩니다.
- `encoding="utf-8-sig"`로 BOM을 붙여 엑셀에서 한글이 바르게 보이게 했습니다.
- `newline=""`을 빼면 Windows에서 줄 사이에 빈 줄이 생깁니다(Part 4 CSV 레슨).
:::

## 확인 퀴즈

**1.** openpyxl로 `ws["D5"] = "=SUM(D2:D4)"`를 넣고 저장한 파일을 `load_workbook(..., data_only=True)`로 읽으면 D5의 값은 무엇인가요? 그 이유는?

::: details 정답
`None`입니다. openpyxl은 수식을 계산하지 않고, `data_only=True`는 엑셀이 계산해 저장해 둔 값을 읽는데 그 값이 없기 때문입니다. 기본 모드로 읽으면 `'=SUM(D2:D4)'` 문자열이 나옵니다.
:::

**2.** `cell.number_format = '#,##0"원"'`을 지정한 셀에 `4500`을 넣고 다시 읽으면 `.value`는 무엇인가요?

::: details 정답
`4500`(정수)입니다. 표시 형식은 보이는 모양만 바꾸고 값은 바꾸지 않습니다. 엑셀에서는 `4,500원`으로 보입니다.
:::

**3.** 같은 표를 CSV와 XLSX로 저장한 뒤 다시 읽었을 때 숫자 열의 자료형은 각각 무엇인가요?

::: details 정답
CSV는 문자열(`'4500'`), XLSX는 숫자(`4500`)입니다. CSV는 글자만 저장하고, XLSX는 값의 자료형을 함께 저장하기 때문입니다.
:::

**4.** 엑셀에서 열 CSV를 저장할 때 `encoding`에 무엇을 주어야 한국어 Windows에서 한글이 깨지지 않나요?

::: details 정답
`"utf-8-sig"`입니다. 파일 맨 앞에 BOM(`EF BB BF`)이 붙어 엑셀이 UTF-8로 알아봅니다.
:::

**5.** 엑셀에서 열어 둔 파일에 `wb.save()`를 하면 Windows에서 어떤 예외가 나나요?

::: details 정답
`PermissionError: [Errno 13] Permission denied`입니다. 엑셀을 닫고 다시 저장하거나 다른 이름으로 저장합니다.
:::

## 정리

- `Workbook()`으로 만들고 `load_workbook()`으로 열며, `ws.append()`로 한 줄씩 쌓고 `wb.save()`로 저장합니다. 저장은 기존 파일을 덮어씁니다.
- 서식(`Font`, `PatternFill`, `Alignment`, `Border`, `number_format`)은 값과 따로 저장되며, 열 너비·틀 고정·필터로 보고서를 읽기 좋게 만듭니다.
- openpyxl은 **수식을 계산하지 않습니다.** 파이썬이 쓸 숫자는 파이썬에서 계산하고, 사람이 고칠 곳만 수식으로 넣습니다.
- CSV는 글자뿐이라 읽자마자 `int()`·`date`로 바꾸고, 엑셀용 CSV는 `utf-8-sig`로 저장합니다.
- "CSV를 읽어 → 자료형을 바로잡고 → 시트별 함수로 채워 → 저장하고 → 다시 읽어 확인"이 보고서 자동화의 기본 흐름입니다.

## 다음 단계

지금까지는 내 PC의 파일을 다뤘습니다. 다음 레슨 [웹 요청: requests · httpx로 API 쓰기](./03-http-api)에서는 네트워크 너머의 서버에 데이터를 요청하고 받아 오는 방법을 배웁니다.
