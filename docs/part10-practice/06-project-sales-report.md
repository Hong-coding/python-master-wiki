---
title: '실습 프로젝트 1: 한빛 카페 매출 리포트 자동화'
---

# 실습 프로젝트 1: 한빛 카페 매출 리포트 자동화

<LessonMeta level="실전" :minutes="70" prev="FastAPI로 메뉴 API를 만들고 TestClient로 테스트했습니다." />

## 이번에 배울 것

이번 레슨은 새 문법을 배우는 대신 **작은 프로젝트 하나를 처음부터 끝까지** 완성합니다. 한빛 카페 사장님의 요청은 이렇습니다.

> "매달 POS에서 판매 CSV를 받는데, 석 달치를 모아서 월별 추이, 잘 팔리는 메뉴, 매출 좋은 날을 한눈에 보고 싶어요. 엑셀 파일로도 받고 싶고요. 가끔 직원이 수량을 잘못 입력하는데 그것 때문에 멈추지는 않았으면 좋겠어요."

이 요청을 다음 순서로 풀어 갑니다.

- **요구사항** 정리: 요청을 확인할 수 있는 항목으로 바꾸기
- **설계**: 단계와 함수로 나누기(Mermaid 도식)
- **단계별 구현**: 읽기 → 다듬기 → 집계 → 콘솔 출력 → 엑셀 저장 → 명령줄 옵션
- **완성 코드**와 **실행 결과**
- **테스트**(pytest): 임시 폴더에 작은 데이터를 만들어 계산이 맞는지 검증
- **확장 과제**

쓰는 도구는 모두 앞에서 배웠습니다: `pathlib`·`argparse`·`logging`(01), openpyxl 서식(02), pandas 집계(04), pytest fixture(Part 9).

## 먼저 알아 둘 것

- 프로젝트 폴더를 따로 만들고 venv를 켭니다. 필요한 패키지는 `pandas`, `openpyxl`, `pytest`입니다.

::: code-group
```powershell [Windows]
mkdir C:\py-practice\sales_report
cd C:\py-practice\sales_report
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install pandas openpyxl pytest
```

```bash [macOS/Linux]
mkdir -p ~/py-practice/sales_report
cd ~/py-practice/sales_report
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pandas openpyxl pytest
```
:::

- 이 문서는 Python 3.13, pandas 3.1.1, openpyxl 3.1.5, pytest 9.2.0에서 실행했습니다.
- 완성했을 때의 폴더 구조입니다.

```text
sales_report/
├─ data/
│   ├─ sales_2026-09.csv
│   ├─ sales_2026-10.csv
│   └─ sales_2026-11.csv
├─ tests/
│   └─ test_sales_report.py
├─ make_data.py        ← 실습 데이터 만들기
├─ sales_report.py     ← 본 프로그램
└─ pytest.ini
```

## 비유로 이해하기

이 프로젝트는 **회계 담당자의 월말 정리**를 그대로 코드로 옮긴 것입니다.

1. 서랍에서 석 달치 영수증 묶음(CSV 파일들)을 꺼내 **한 상자에 모읍니다**(읽기).
2. 글씨를 알아볼 수 없는 영수증은 **따로 빼 두고 메모**합니다(다듬기, 경고 로그). 그 한 장 때문에 정리를 멈추지는 않습니다.
3. 달별·메뉴별로 **분류해 합계**를 냅니다(집계).
4. 사장님께 **말로 요약**하고(콘솔 보고서), **정리한 장부**를 건넵니다(엑셀).
5. 마지막으로 다른 직원이 **샘플 몇 장으로 계산을 다시 해 보며 검산**합니다(테스트).

## 개념 설명

### 요구사항

사장님의 말을 "되었는지 아닌지 확인할 수 있는" 문장으로 바꿉니다. 이렇게 적어 두면 구현 범위가 분명해지고, 각 항목이 그대로 테스트가 됩니다.

| 번호 | 요구사항 | 확인 방법 |
|---|---|---|
| R1 | 폴더 안의 `sales_*.csv`를 **모두** 읽어 합친다 | 파일 3개 → 행 수 합계 |
| R2 | 수량·단가·날짜가 잘못된 행은 **건너뛰고 경고**를 남긴다(멈추지 않음) | 잘못된 행 1개 → 경고 1줄, 건너뛴 수 1 |
| R3 | 파일이 없거나 필수 열이 없으면 **알아듣기 쉬운 오류**로 끝낸다(종료 코드 1) | 빈 폴더 → 오류 메시지, 종료 코드 1 |
| R4 | 월별 매출·수량·영업일·일평균·**전월 대비**를 계산한다 | 손으로 계산한 값과 비교 |
| R5 | 메뉴별 매출 **순위와 비중**, 분류×월 표, 매출 **상위 날짜**(요일 포함)를 계산한다 | 작은 데이터로 비교 |
| R6 | 콘솔에 요약을 출력한다 | 출력에 제목 포함 |
| R7 | 엑셀에 시트 4개로 저장하고 **머리글 색·원 단위 형식·틀 고정**을 입힌다 | openpyxl로 다시 읽어 확인 |
| R8 | 명령줄 옵션: 데이터 폴더, 출력 경로, 상위 날짜 개수, 엑셀 생략 | `--help` |
| R9 | BOM이 있는 CSV(엑셀에서 "CSV UTF-8"로 저장)도 읽는다 | BOM 파일로 테스트 |

### 설계

```mermaid
flowchart TD
  cli["main(argv)<br/>argparse로 옵션 읽기"] --> load["load_sales(folder)<br/>CSV 모두 읽기 · 합치기"]
  load --> clean["다듬기<br/>to_datetime · to_numeric<br/>잘못된 행 제외 + 경고"]
  clean --> summ["summarize(df)<br/>월별 · 메뉴별 · 분류x월 · 상위 날짜"]
  summ --> sobj[("Summary<br/>(dataclass)")]
  sobj --> con["format_console(s)<br/>문자열 보고서"]
  sobj --> xls["write_excel(s, path)<br/>pandas로 시트 쓰기"]
  xls --> sty["style_workbook(path)<br/>openpyxl로 서식"]
  load -.->|"파일·열 없음"| err["ReportError<br/>→ 종료 코드 1"]
```

프로그램을 **단계마다 함수 하나**로 나눴습니다. `main()`이 옵션을 읽고 `load_sales()`가 읽기와 다듬기를, `summarize()`가 계산을 맡아 결과를 `Summary` 객체 하나에 담습니다. 출력 쪽 함수(`format_console`, `write_excel`)는 `Summary`만 받아 내보냅니다. 입력 문제는 전용 예외 `ReportError`로 알리고, `main()`이 그것을 잡아 종료 코드 1로 끝냅니다.

이렇게 나누면 좋은 점이 세 가지 있습니다.

- **테스트하기 쉽습니다.** `summarize()`는 파일도 화면도 건드리지 않고 DataFrame만 받아 결과를 돌려주므로, 작은 표를 넣어 결과를 바로 비교할 수 있습니다.
- **바꾸기 쉽습니다.** 출력 형식을 PDF로 바꾸고 싶으면 출력 함수만 하나 더 만들면 됩니다. 계산 코드는 건드리지 않습니다.
- **오류 위치가 분명합니다.** 경고와 오류가 어느 단계에서 났는지 함수 이름으로 알 수 있습니다.

### 0단계: 실습 데이터 만들기

02 레슨의 데이터 생성 코드를 석 달치로 늘리고, 차 종류가 날이 추워질수록 잘 팔리도록 하고, 10월 파일에 **잘못 입력된 값**(수량 `열`)을 하나 넣었습니다.

```python
# make_data.py
# 한빛 카페 2026년 9~11월 판매 CSV(가상 데이터)를 data 폴더에 만듭니다.
import csv
import random
from datetime import date, timedelta
from pathlib import Path

MENU = [  # (메뉴, 분류, 단가)
    ("아메리카노", "커피", 4500),
    ("카페라테", "커피", 5000),
    ("바닐라라테", "커피", 5500),
    ("유자차", "차", 5000),
    ("캐모마일", "차", 4800),
    ("치즈케이크", "디저트", 6500),
    ("크루아상", "디저트", 3800),
]
MONTHS = [(2026, 9, 30), (2026, 10, 31), (2026, 11, 30)]


def make_month(year: int, month: int, days: int, rng: random.Random) -> list[list]:
    rows = []
    for d in range(days):
        day = date(year, month, 1) + timedelta(days=d)
        weekend = day.weekday() >= 5
        for name, category, price in MENU:
            base = rng.randint(8, 30) + (10 if weekend else 0)
            if category == "차":
                base += (month - 9) * 3          # 날이 추워질수록 차가 잘 팔림
            rows.append([day.isoformat(), name, category, base, price])
    return rows


def main() -> None:
    rng = random.Random(2026)   # 시드를 고정해 매번 같은 데이터가 나옵니다
    out = Path("data")
    out.mkdir(exist_ok=True)
    for year, month, days in MONTHS:
        rows = make_month(year, month, days, rng)
        if month == 10:
            rows[5][3] = "열"     # 사람이 잘못 입력한 값(검증 실습용)
        path = out / f"sales_{year}-{month:02d}.csv"
        with path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(["날짜", "메뉴", "분류", "수량", "단가"])
            writer.writerows(rows)
        print(f"{path}: {len(rows)}행")


if __name__ == "__main__":
    main()
```

```powershell
python make_data.py
```

```text
data\sales_2026-09.csv: 210행
data\sales_2026-10.csv: 217행
data\sales_2026-11.csv: 210행
```

- `random.Random(2026)`은 시드를 고정한 **나만의 난수 생성기**입니다. 모듈 전체의 `random.seed()`를 바꾸지 않아서 다른 코드에 영향을 주지 않습니다.
- 10월은 31일이라 217행(31일 × 7메뉴)입니다.

### 1단계: 여러 CSV 읽어 합치기

```python
def load_sales(folder: Path, pattern: str = "sales_*.csv") -> tuple[pd.DataFrame, int]:
    files = sorted(folder.glob(pattern))
    if not files:
        raise ReportError(f"{folder}에 {pattern} 파일이 없습니다")
    frames = []
    for path in files:
        df = pd.read_csv(path, encoding="utf-8-sig", dtype={"수량": "str", "단가": "str"})
        missing = [c for c in REQUIRED_COLUMNS if c not in df.columns]
        if missing:
            raise ReportError(f"{path.name}에 필요한 열이 없습니다: {missing}")
        df["파일"] = path.name
        frames.append(df)
    raw = pd.concat(frames, ignore_index=True)
```

- `folder.glob("sales_*.csv")`로 파일 목록을 얻고 `sorted()`로 순서를 고정합니다. 파일이 하나도 없으면 바로 `ReportError`를 일으킵니다(R3). 이 검사가 없으면 `pd.concat([])`에서 알아보기 어려운 오류가 납니다(자주 하는 실수 1번).
- `encoding="utf-8-sig"`는 BOM이 있어도 없어도 UTF-8 파일을 바르게 읽습니다(R9).
- `dtype={"수량": "str", ...}`로 일단 **문자열로** 읽습니다. 숫자로 바로 읽게 두면 `열` 같은 값 때문에 열 전체가 문자열이 되거나 파일마다 자료형이 달라질 수 있어서, 변환은 다음 단계에서 한 번에 통제합니다.
- 필수 열이 빠진 파일이 있으면 **어느 파일의 어느 열**인지 알려 줍니다(R3).
- `df["파일"] = path.name`으로 출처를 남겨 둡니다. 경고 메시지에 "어느 파일의 행인지" 쓰기 위해서입니다.
- `pd.concat(frames, ignore_index=True)`는 DataFrame들을 **위아래로 이어 붙입니다.** `ignore_index=True`는 인덱스를 0부터 새로 매깁니다. 빼면 파일마다 0부터 시작하는 인덱스가 겹칩니다.

### 2단계: 다듬기 — 잘못된 행 골라내기

```python
    clean = raw.copy()
    clean["날짜"] = pd.to_datetime(clean["날짜"], errors="coerce")
    clean["수량"] = pd.to_numeric(clean["수량"], errors="coerce")
    clean["단가"] = pd.to_numeric(clean["단가"], errors="coerce")
    bad = clean[["날짜", "수량", "단가"]].isna().any(axis=1) | (clean["수량"] < 0)
    for _, row in raw[bad].iterrows():
        logger.warning("잘못된 행을 건너뜁니다: %s %s %s 수량=%r",
                       row["파일"], row["날짜"], row["메뉴"], row["수량"])
    clean = clean[~bad].copy()
    clean["수량"] = clean["수량"].astype(int)
    clean["단가"] = clean["단가"].astype(int)
    clean["매출"] = clean["수량"] * clean["단가"]
    clean["월"] = clean["날짜"].dt.strftime("%Y-%m")
    return clean, int(bad.sum())
```

- `pd.to_numeric(..., errors="coerce")`는 숫자로 바꿀 수 없는 값을 **오류 대신 NaN으로** 바꿉니다. `pd.to_datetime`도 같습니다. "coerce"는 "강제로 맞추다"라는 뜻입니다.
- `isna().any(axis=1)`은 "세 열 중 하나라도 빈 값인 행"입니다. 음수 수량도 잘못된 값으로 칩니다.
- 잘못된 행마다 경고를 남기고(R2) 그 행만 빼고 계속 진행합니다. 경고에는 원본(`raw`)의 값을 써서 무엇이 잘못 들어왔는지(`'열'`) 그대로 보여 줍니다.
- 잘못된 행을 뺀 **뒤에** `astype(int)`로 정수로 바꿉니다. NaN이 남아 있으면 정수로 바꿀 수 없기 때문입니다(자주 하는 실수 2번).
- `.copy()`는 걸러 낸 결과를 독립된 DataFrame으로 만듭니다. pandas 3의 Copy-on-Write에서는 없어도 동작하지만, pandas 2.x에서 `SettingWithCopyWarning`을 피하고 "여기서부터 새 표"라는 뜻을 분명히 하려고 넣었습니다.
- 매출과 `"2026-10"` 같은 월 문자열 열을 미리 만들어 두면 집계 코드가 짧아집니다.

### 3단계: 집계 — Summary 하나로 묶기

계산 결과가 여러 개라서 `dataclass`(Part 6의 [dataclass](../part6-oop/06-dataclass))로 묶어 돌려줍니다. 튜플로 돌려주면 순서를 외워야 하지만, 이름 붙은 필드는 `s.monthly`처럼 읽을 수 있습니다.

```python
@dataclass
class Summary:
    monthly: pd.DataFrame        # 월별 매출·수량·전월 대비
    by_menu: pd.DataFrame        # 메뉴별 매출 순위
    category_month: pd.DataFrame  # 분류 × 월 매출 표
    top_days: pd.DataFrame       # 매출 상위 날짜
    total_sales: int
    skipped_rows: int
```

월별 집계에서 짚을 곳입니다.

```python
    monthly = (
        df.groupby("월")
        .agg(영업일=("날짜", "nunique"), 수량=("수량", "sum"), 매출=("매출", "sum"))
        .reset_index()
    )
    monthly["일평균매출"] = (monthly["매출"] / monthly["영업일"]).round().astype(int)
    monthly["전월대비"] = monthly["매출"].pct_change().round(4)
```

- `("날짜", "nunique")`는 그 달에 **서로 다른 날짜가 몇 개**인지, 즉 영업일 수입니다. 달마다 일수가 달라서(30일, 31일) 매출 합계만 비교하면 불공평하므로 일평균을 함께 냅니다.
- `pct_change()`는 바로 앞 행 대비 변화율입니다(0.0344 = 3.44% 증가). 첫 달은 비교할 앞 달이 없어 NaN입니다.

메뉴별 순위는 `sort_values(..., ignore_index=True)`로 정렬하며 인덱스를 다시 매기고, `insert(0, "순위", range(1, n+1))`로 맨 앞에 순위 열을 넣습니다. 상위 날짜는 04 레슨처럼 날짜별로 더한 뒤 `nlargest`로 고르고, 요일을 붙이고, 엑셀에서 보기 좋게 날짜를 문자열로 바꿉니다.

### 4단계: 콘솔 보고서

```python
def format_console(s: Summary) -> str:
    lines = ["=" * 44, "한빛 카페 매출 리포트", "=" * 44]
    ...
    for r in s.monthly.itertuples():
        change = "" if pd.isna(r.전월대비) else f"  전월 대비 {r.전월대비:+.1%}"
```

- 화면에 바로 `print`하지 않고 **문자열을 만들어 돌려줍니다.** 그러면 테스트에서 내용을 검사할 수도, 파일이나 메신저로 보낼 수도 있습니다.
- `itertuples()`는 행을 이름 붙은 튜플로 돌려줘 `r.월`, `r.매출`처럼 읽을 수 있습니다. 한글 열 이름도 속성 이름으로 쓸 수 있습니다.
- `:+.1%`는 "부호를 항상 붙이고 소수 첫째 자리까지 백분율"입니다. NaN을 그대로 넣으면 `+nan%`가 찍히므로 `pd.isna()`로 걸러 냅니다(자주 하는 실수 3번).

### 5단계: 엑셀 저장과 서식

pandas는 값을 쓰는 데 편하고, openpyxl은 서식에 강합니다. 그래서 **pandas로 쓰고 → openpyxl로 다시 열어 꾸미는** 두 단계로 나눴습니다.

```python
def write_excel(s: Summary, path: Path) -> None:
    sheets = {"월별": s.monthly, "메뉴별": s.by_menu, "분류x월": s.category_month, "상위날짜": s.top_days}
    with pd.ExcelWriter(path, engine="openpyxl") as writer:
        for name, frame in sheets.items():
            frame.to_excel(writer, sheet_name=name, index=False)
    style_workbook(path)
```

`style_workbook()`은 모든 시트의 1행을 머리글 모양으로 칠하고, **머리글 이름을 보고** 열마다 표시 형식을 정합니다. `매출`·`일평균매출`과 `2026-`으로 시작하는 월 열은 원 단위, `전월대비`·`비중`은 백분율, `수량`은 천 단위 쉼표입니다. 열 위치가 아니라 이름으로 정하기 때문에 나중에 열 순서가 바뀌어도 서식이 맞게 들어갑니다.

### 6단계: 명령줄 옵션과 종료 코드

```python
def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    args = parse_args(argv)
    try:
        df, skipped = load_sales(args.data_dir)
    except ReportError as e:
        logger.error("%s", e)
        return 1
    ...
```

- `ReportError`만 잡습니다. 예상하지 못한 다른 예외(코드 버그)는 일부러 잡지 않아 트레이스백이 그대로 보이게 합니다. 모든 예외를 `except Exception`으로 삼키면 버그를 찾기 어려워집니다.
- `main(argv)`가 종료 코드를 **돌려주기만** 하고 `sys.exit()`는 맨 아래 `if __name__ == "__main__":`에서 부릅니다. 테스트에서 `main([...])`을 불러도 pytest가 종료되지 않게 하기 위해서입니다.

### 완성 코드

```python
# sales_report.py
# 한빛 카페 월별 판매 CSV 여러 개를 모아 콘솔·엑셀 보고서를 만듭니다.
import argparse
import logging
import sys
from dataclasses import dataclass
from pathlib import Path

import pandas as pd
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

REQUIRED_COLUMNS = ["날짜", "메뉴", "분류", "수량", "단가"]
WON = '#,##0"원"'
HEADER_FILL = PatternFill(fill_type="solid", fgColor="4F6D7A")
HEADER_FONT = Font(bold=True, color="FFFFFF")

logger = logging.getLogger("sales_report")


class ReportError(Exception):
    """보고서를 만들 수 없는 입력 문제"""


@dataclass
class Summary:
    monthly: pd.DataFrame        # 월별 매출·수량·전월 대비
    by_menu: pd.DataFrame        # 메뉴별 매출 순위
    category_month: pd.DataFrame  # 분류 × 월 매출 표
    top_days: pd.DataFrame       # 매출 상위 날짜
    total_sales: int
    skipped_rows: int


# 1단계: 읽기 ---------------------------------------------------------------
def load_sales(folder: Path, pattern: str = "sales_*.csv") -> tuple[pd.DataFrame, int]:
    """폴더의 CSV를 모두 읽어 하나로 합치고, 잘못된 행은 버립니다.

    돌려주는 값: (정리된 DataFrame, 버린 행 수)
    """
    files = sorted(folder.glob(pattern))
    if not files:
        raise ReportError(f"{folder}에 {pattern} 파일이 없습니다")
    frames = []
    for path in files:
        df = pd.read_csv(path, encoding="utf-8-sig", dtype={"수량": "str", "단가": "str"})
        missing = [c for c in REQUIRED_COLUMNS if c not in df.columns]
        if missing:
            raise ReportError(f"{path.name}에 필요한 열이 없습니다: {missing}")
        df["파일"] = path.name
        frames.append(df)
    raw = pd.concat(frames, ignore_index=True)

    # 2단계: 다듬기 -----------------------------------------------------------
    clean = raw.copy()
    clean["날짜"] = pd.to_datetime(clean["날짜"], errors="coerce")
    clean["수량"] = pd.to_numeric(clean["수량"], errors="coerce")
    clean["단가"] = pd.to_numeric(clean["단가"], errors="coerce")
    bad = clean[["날짜", "수량", "단가"]].isna().any(axis=1) | (clean["수량"] < 0)
    for _, row in raw[bad].iterrows():
        logger.warning("잘못된 행을 건너뜁니다: %s %s %s 수량=%r",
                       row["파일"], row["날짜"], row["메뉴"], row["수량"])
    clean = clean[~bad].copy()
    clean["수량"] = clean["수량"].astype(int)
    clean["단가"] = clean["단가"].astype(int)
    clean["매출"] = clean["수량"] * clean["단가"]
    clean["월"] = clean["날짜"].dt.strftime("%Y-%m")
    return clean, int(bad.sum())


# 3단계: 집계 ---------------------------------------------------------------
def summarize(df: pd.DataFrame, skipped_rows: int = 0, top_n: int = 5) -> Summary:
    monthly = (
        df.groupby("월")
        .agg(영업일=("날짜", "nunique"), 수량=("수량", "sum"), 매출=("매출", "sum"))
        .reset_index()
    )
    monthly["일평균매출"] = (monthly["매출"] / monthly["영업일"]).round().astype(int)
    monthly["전월대비"] = monthly["매출"].pct_change().round(4)

    by_menu = (
        df.groupby(["메뉴", "분류"], as_index=False)
        .agg(수량=("수량", "sum"), 매출=("매출", "sum"))
        .sort_values("매출", ascending=False, ignore_index=True)
    )
    by_menu["비중"] = (by_menu["매출"] / by_menu["매출"].sum()).round(4)
    by_menu.insert(0, "순위", range(1, len(by_menu) + 1))

    category_month = df.pivot_table(index="분류", columns="월", values="매출",
                                    aggfunc="sum", fill_value=0)
    category_month.columns.name = None
    category_month = category_month.reset_index()

    daily = df.groupby("날짜", as_index=False)["매출"].sum()
    top_days = daily.nlargest(top_n, "매출").reset_index(drop=True)
    top_days["요일"] = top_days["날짜"].dt.day_of_week.map(lambda i: "월화수목금토일"[i])
    top_days["날짜"] = top_days["날짜"].dt.strftime("%Y-%m-%d")
    top_days = top_days[["날짜", "요일", "매출"]]

    return Summary(monthly, by_menu, category_month, top_days,
                   int(df["매출"].sum()), skipped_rows)


# 4단계: 내보내기 -------------------------------------------------------------
def format_console(s: Summary) -> str:
    lines = ["=" * 44, "한빛 카페 매출 리포트", "=" * 44]
    lines.append(f"기간 매출 합계: {s.total_sales:,}원 (건너뛴 행 {s.skipped_rows}개)")
    lines.append("")
    lines.append("[월별]")
    for r in s.monthly.itertuples():
        change = "" if pd.isna(r.전월대비) else f"  전월 대비 {r.전월대비:+.1%}"
        lines.append(f"  {r.월}  {r.매출:>12,}원  일평균 {r.일평균매출:>9,}원{change}")
    lines.append("")
    lines.append("[메뉴 TOP 3]")
    for r in s.by_menu.head(3).itertuples():
        lines.append(f"  {r.순위}. {r.메뉴}({r.분류})  {r.매출:,}원  {r.비중:.1%}")
    lines.append("")
    lines.append("[매출 상위 날짜]")
    for r in s.top_days.itertuples():
        lines.append(f"  {r.날짜}({r.요일})  {r.매출:,}원")
    return "\n".join(lines)


def write_excel(s: Summary, path: Path) -> None:
    sheets = {
        "월별": s.monthly,
        "메뉴별": s.by_menu,
        "분류x월": s.category_month,
        "상위날짜": s.top_days,
    }
    with pd.ExcelWriter(path, engine="openpyxl") as writer:
        for name, frame in sheets.items():
            frame.to_excel(writer, sheet_name=name, index=False)
    style_workbook(path)


def style_workbook(path: Path) -> None:
    """pandas가 쓴 파일을 openpyxl로 다시 열어 서식을 입힙니다."""
    wb = load_workbook(path)
    for ws in wb.worksheets:
        headers = [c.value for c in ws[1]]
        for cell in ws[1]:
            cell.font = HEADER_FONT
            cell.fill = HEADER_FILL
        for col_idx, header in enumerate(headers, start=1):
            letter = get_column_letter(col_idx)
            ws.column_dimensions[letter].width = 14
            for cell in ws[letter][1:]:
                if header in ("매출", "일평균매출") or str(header).startswith("20"):
                    cell.number_format = WON
                elif header in ("전월대비", "비중"):
                    cell.number_format = "0.0%"
                elif header == "수량":
                    cell.number_format = "#,##0"
        ws.freeze_panes = "A2"
    wb.save(path)


def parse_args(argv: list[str] | None) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="한빛 카페 매출 리포트를 만듭니다.")
    p.add_argument("data_dir", type=Path, help="월별 판매 CSV가 있는 폴더")
    p.add_argument("-o", "--output", type=Path, default=Path("sales_report.xlsx"),
                   help="엑셀 보고서 경로 (기본: sales_report.xlsx)")
    p.add_argument("--top", type=int, default=5, help="매출 상위 날짜 개수 (기본: 5)")
    p.add_argument("--no-excel", action="store_true", help="엑셀 없이 콘솔에만 출력")
    return p.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    args = parse_args(argv)
    try:
        df, skipped = load_sales(args.data_dir)
    except ReportError as e:
        logger.error("%s", e)
        return 1
    summary = summarize(df, skipped, top_n=args.top)
    print(format_console(summary))
    if not args.no_excel:
        write_excel(summary, args.output)
        logger.info("엑셀 보고서를 저장했습니다: %s", args.output)
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

::: danger 출력 파일은 덮어씁니다
`-o`로 지정한 엑셀 파일이 이미 있으면 묻지 않고 덮어씁니다. 사람이 손으로 고친 보고서와 같은 이름을 주지 마세요. 그 파일을 엑셀에서 열어 둔 상태라면 Windows에서 `PermissionError`로 저장에 실패합니다(02 레슨 자주 하는 실수 2번).
:::

### 실행 결과

```powershell
python sales_report.py --help
```

```text
usage: sales_report.py [-h] [-o OUTPUT] [--top TOP] [--no-excel] data_dir

한빛 카페 매출 리포트를 만듭니다.

positional arguments:
  data_dir             월별 판매 CSV가 있는 폴더

options:
  -h, --help           show this help message and exit
  -o, --output OUTPUT  엑셀 보고서 경로 (기본: sales_report.xlsx)
  --top TOP            매출 상위 날짜 개수 (기본: 5)
  --no-excel           엑셀 없이 콘솔에만 출력
```

```powershell
python sales_report.py data -o report_2026Q3.xlsx
```

```text
WARNING 잘못된 행을 건너뜁니다: sales_2026-10.csv 2026-10-01 치즈케이크 수량='열'
============================================
한빛 카페 매출 리포트
============================================
기간 매출 합계: 73,877,100원 (건너뛴 행 1개)

[월별]
  2026-09    24,034,000원  일평균   801,133원
  2026-10    24,860,500원  일평균   801,952원  전월 대비 +3.4%
  2026-11    24,982,600원  일평균   832,753원  전월 대비 +0.5%

[메뉴 TOP 3]
  1. 치즈케이크(디저트)  13,182,000원  17.8%
  2. 유자차(차)  11,680,000원  15.8%
  3. 바닐라라테(커피)  11,555,500원  15.6%

[매출 상위 날짜]
  2026-10-24(토)  1,262,100원
  2026-09-19(토)  1,185,000원
  2026-10-31(토)  1,174,900원
  2026-10-17(토)  1,157,200원
  2026-11-15(일)  1,131,900원
INFO 엑셀 보고서를 저장했습니다: report_2026Q3.xlsx
```

- 로그(`WARNING`, `INFO`)는 표준 오류로, 보고서는 표준 출력으로 나갑니다. 터미널에서는 위처럼 섞여 보이고, `python sales_report.py data > report.txt`처럼 출력만 파일로 돌리면 보고서만 파일에 들어가고 로그는 화면에 남습니다.
- 잘못 입력된 10월 1일 치즈케이크 행이 경고와 함께 빠졌고, 나머지는 정상 처리됐습니다(R2).
- 10월은 일수가 하루 많아 합계는 늘었지만 일평균은 9월과 거의 같습니다. 일평균을 함께 보는 이유입니다.

엑셀 파일을 openpyxl로 다시 열어 확인합니다(R7).

```python
# check_excel.py
from openpyxl import load_workbook

wb = load_workbook("report_2026Q3.xlsx")
print(wb.sheetnames)
for ws in wb.worksheets:
    print(f"\n[{ws.title}] {ws.max_row - 1}행, 고정={ws.freeze_panes}")
    for row in ws.iter_rows(min_row=1, max_row=4, values_only=True):
        print(" ", row)
ws = wb["월별"]
print("\nD2 형식:", ws["D2"].number_format, "/ F3 형식:", ws["F3"].number_format)
```

```text
['월별', '메뉴별', '분류x월', '상위날짜']

[월별] 3행, 고정=A2
  ('월', '영업일', '수량', '매출', '일평균매출', '전월대비')
  ('2026-09', 30, 4800, 24034000, 801133, None)
  ('2026-10', 31, 4932, 24860500, 801952, 0.0344)
  ('2026-11', 30, 5006, 24982600, 832753, 0.0049)

[메뉴별] 7행, 고정=A2
  ('순위', '메뉴', '분류', '수량', '매출', '비중')
  (1, '치즈케이크', '디저트', 2028, 13182000, 0.1784)
  (2, '유자차', '차', 2336, 11680000, 0.1581)
  (3, '바닐라라테', '커피', 2101, 11555500, 0.1564)

[분류x월] 3행, 고정=A2
  ('분류', '2026-09', '2026-10', '2026-11')
  ('디저트', 7184100, 7050200, 6760500)
  ('차', 6653400, 7855800, 8071600)
  ('커피', 10196500, 9954500, 10150500)

[상위날짜] 5행, 고정=A2
  ('날짜', '요일', '매출')
  ('2026-10-24', '토', 1262100)
  ('2026-09-19', '토', 1185000)
  ('2026-10-31', '토', 1174900)

D2 형식: #,##0"원" / F3 형식: 0.0%
```

- 첫 달의 전월대비는 pandas의 NaN이었는데, 엑셀에는 **빈 칸**(`None`)으로 저장됐습니다.
- 분류×월 표에서 차 매출이 9월 665만 원 → 11월 807만 원으로 늘었습니다. 데이터를 만들 때 넣은 "추워질수록 차가 잘 팔린다"는 경향이 보고서에 드러났습니다.

입력 폴더가 잘못되면 종료 코드 1로 끝납니다(R3).

```powershell
python sales_report.py nodata
echo $LASTEXITCODE
```

```text
ERROR nodata에 sales_*.csv 파일이 없습니다
1
```

### 테스트

실제 데이터(637행)로는 결과가 맞는지 손으로 확인하기 어렵습니다. 그래서 테스트에서는 **손으로 계산할 수 있을 만큼 작은 데이터**를 임시 폴더에 만들어 씁니다. pytest의 `tmp_path` fixture는 테스트마다 비어 있는 임시 폴더를 만들어 주고, 테스트가 끝나면 pytest가 관리합니다.

```python
# tests/test_sales_report.py
from pathlib import Path

import pytest
from openpyxl import load_workbook

from sales_report import ReportError, load_sales, main, summarize

HEADER = "날짜,메뉴,분류,수량,단가\n"


@pytest.fixture
def data_dir(tmp_path: Path) -> Path:
    """두 달치 작은 판매 데이터를 임시 폴더에 만듭니다."""
    (tmp_path / "sales_2026-09.csv").write_text(
        HEADER
        + "2026-09-01,아메리카노,커피,10,4500\n"
        + "2026-09-01,유자차,차,4,5000\n"
        + "2026-09-02,아메리카노,커피,6,4500\n",
        encoding="utf-8",
    )
    (tmp_path / "sales_2026-10.csv").write_text(
        HEADER
        + "2026-10-01,아메리카노,커피,20,4500\n"
        + "2026-10-01,유자차,차,열,5000\n"          # 잘못된 수량
        + "2026-10-02,치즈케이크,디저트,3,6500\n",
        encoding="utf-8",
    )
    return tmp_path


def test_load_sales_merges_files_and_skips_bad_rows(data_dir):
    df, skipped = load_sales(data_dir)
    assert len(df) == 5
    assert skipped == 1
    assert df["매출"].sum() == 45000 + 20000 + 27000 + 90000 + 19500


def test_load_sales_no_files(tmp_path):
    with pytest.raises(ReportError, match="파일이 없습니다"):
        load_sales(tmp_path)


def test_load_sales_missing_column(tmp_path):
    (tmp_path / "sales_2026-09.csv").write_text("날짜,메뉴,수량\n2026-09-01,아메리카노,1\n",
                                               encoding="utf-8")
    with pytest.raises(ReportError, match="필요한 열"):
        load_sales(tmp_path)


def test_load_sales_accepts_bom(tmp_path):
    (tmp_path / "sales_2026-09.csv").write_text(HEADER + "2026-09-01,유자차,차,2,5000\n",
                                               encoding="utf-8-sig")
    df, _ = load_sales(tmp_path)
    assert df.loc[0, "매출"] == 10000


def test_summarize_monthly(data_dir):
    df, skipped = load_sales(data_dir)
    s = summarize(df, skipped)
    assert s.monthly["월"].tolist() == ["2026-09", "2026-10"]
    assert s.monthly["매출"].tolist() == [92000, 109500]
    assert s.monthly["영업일"].tolist() == [2, 2]
    assert s.monthly.loc[1, "전월대비"] == pytest.approx(0.1902, abs=1e-4)
    assert s.total_sales == 201500


def test_summarize_by_menu_rank(data_dir):
    df, _ = load_sales(data_dir)
    s = summarize(df)
    assert s.by_menu["메뉴"].tolist() == ["아메리카노", "유자차", "치즈케이크"]
    assert s.by_menu["순위"].tolist() == [1, 2, 3]
    assert s.by_menu["비중"].sum() == pytest.approx(1.0, abs=1e-3)


def test_main_writes_excel(data_dir, tmp_path, capsys):
    out = tmp_path / "out.xlsx"
    assert main([str(data_dir), "-o", str(out), "--top", "2"]) == 0
    assert "한빛 카페 매출 리포트" in capsys.readouterr().out
    wb = load_workbook(out)
    assert wb.sheetnames == ["월별", "메뉴별", "분류x월", "상위날짜"]
    assert wb["상위날짜"].max_row == 3            # 머리글 + 2행
    assert wb["월별"]["D2"].number_format == '#,##0"원"'


def test_main_returns_1_when_no_data(tmp_path):
    assert main([str(tmp_path / "없는폴더"), "--no-excel"]) == 1
```

- 기대값은 **손으로 계산해 둔 숫자**입니다. 9월: 10×4500 + 4×5000 + 6×4500 = 92,000원, 10월: 20×4500 + 3×6500 = 109,500원(잘못된 유자차 행 제외), 전월 대비 (109500 − 92000) ÷ 92000 ≈ 0.1902. 프로그램이 낸 값을 그대로 기대값에 복사하면 버그까지 "정답"으로 굳어 버리니 주의합니다.
- 요구사항 표의 R1~R9가 각각 하나 이상의 테스트로 연결됩니다.
- `capsys`는 `print` 출력을 잡아 검사하게 해 주는 pytest 기본 fixture입니다.
- 소수 비교는 `pytest.approx`로 오차를 허용합니다.

`tests` 폴더의 테스트가 프로젝트 폴더의 `sales_report.py`를 import할 수 있도록 설정 파일을 둡니다.

```ini
# pytest.ini
[pytest]
pythonpath = .
testpaths = tests
asyncio_default_fixture_loop_scope = function
```

- `pythonpath = .`은 프로젝트 폴더를 import 경로에 넣습니다(pytest 7부터). 이 줄이 없으면 `ModuleNotFoundError: No module named 'sales_report'`가 날 수 있습니다.
- `testpaths = tests`는 테스트를 찾을 폴더입니다.
- 마지막 줄은 [05 레슨](./05-fastapi)에서 설명한 대로 `pytest-asyncio`가 설치된 환경에서만 필요합니다.

```powershell
python -m pytest -v
```

```text
============================= test session starts =============================
platform win32 -- Python 3.13.3, pytest-9.2.0, pluggy-1.7.0 -- C:\py-practice\sales_report\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: C:\py-practice\sales_report
configfile: pytest.ini
testpaths: tests
plugins: anyio-4.16.0, asyncio-1.5.0
asyncio: mode=Mode.STRICT, debug=False, asyncio_default_fixture_loop_scope=function, asyncio_default_test_loop_scope=function
collecting ... collected 8 items

tests/test_sales_report.py::test_load_sales_merges_files_and_skips_bad_rows PASSED [ 12%]
tests/test_sales_report.py::test_load_sales_no_files PASSED              [ 25%]
tests/test_sales_report.py::test_load_sales_missing_column PASSED        [ 37%]
tests/test_sales_report.py::test_load_sales_accepts_bom PASSED           [ 50%]
tests/test_sales_report.py::test_summarize_monthly PASSED                [ 62%]
tests/test_sales_report.py::test_summarize_by_menu_rank PASSED           [ 75%]
tests/test_sales_report.py::test_main_writes_excel PASSED                [ 87%]
tests/test_sales_report.py::test_main_returns_1_when_no_data PASSED      [100%]

============================== 8 passed in 2.13s ==============================
```

(`plugins:`·`asyncio:` 줄은 설치된 플러그인에 따라 다릅니다. 실행 시간은 매번 다릅니다.)

### 자동으로 매달 돌리기(참고)

매달 1일 아침에 자동으로 보고서를 만들고 싶다면 Windows의 작업 스케줄러나 macOS/Linux의 `cron`에 venv의 파이썬으로 이 스크립트를 등록합니다. 예를 들어 `C:\py-practice\sales_report\.venv\Scripts\python.exe C:\py-practice\sales_report\sales_report.py C:\py-practice\sales_report\data -o C:\py-practice\sales_report\report.xlsx`처럼 **모든 경로를 절대 경로로** 적어야 합니다. 스케줄러는 작업 폴더가 프로젝트 폴더가 아닐 수 있기 때문입니다.

## 자주 하는 실수

### 실수 1. 파일이 하나도 없는데 concat 한다

```python
# m1_concat.py
from pathlib import Path

import pandas as pd

files = sorted(Path("data").glob("sale-*.csv"))
print("찾은 파일:", files)
df = pd.concat([pd.read_csv(p) for p in files])
```

```text
찾은 파일: []
Traceback (most recent call last):
  File "C:\py-practice\sales_report\m1_concat.py", line 8, in <module>
    df = pd.concat([pd.read_csv(p) for p in files])
  File "C:\py-practice\sales_report\.venv\Lib\site-packages\pandas\core\reshape\concat.py", line 426, in concat
    objs, keys, ndims = _clean_keys_and_objs(objs, keys)
                        ~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
  File "C:\py-practice\sales_report\.venv\Lib\site-packages\pandas\core\reshape\concat.py", line 842, in _clean_keys_and_objs
    raise ValueError("No objects to concatenate")
ValueError: No objects to concatenate
```

- **원인**: 파일 이름 패턴(`sale-*.csv`)이 실제 이름(`sales_2026-09.csv`)과 달라 목록이 비었고, 빈 리스트를 `concat`하니 "합칠 것이 없다"는 오류가 났습니다. 메시지만 보면 원인이 파일 패턴이라는 것을 알기 어렵습니다.
- **해결**: `load_sales()`처럼 목록이 비었는지 먼저 확인하고, **폴더와 패턴을 넣은 메시지**로 직접 오류를 냅니다.

::: tip Windows의 glob은 대소문자를 구별하지 않습니다
Windows에서는 `glob("Sales_*.CSV")`도 `sales_2026-09.csv`를 찾습니다. 파일 시스템이 대소문자를 구별하지 않기 때문입니다. macOS(기본 설정)도 비슷하지만 Linux는 구별해서 같은 코드가 빈 목록을 돌려줍니다. 서버(대개 Linux)로 옮길 코드라면 패턴의 대소문자를 실제 파일과 정확히 맞추세요.
:::

### 실수 2. NaN이 남은 채로 astype(int) 한다

```python
# m2_astype.py
import pandas as pd

df = pd.read_csv("data/sales_2026-10.csv")
print(df["수량"].dtype)
qty = pd.to_numeric(df["수량"], errors="coerce")
print("빈 값:", qty.isna().sum())
qty.astype(int)
```

```text
str
빈 값: 1
Traceback (most recent call last):
  File "C:\py-practice\sales_report\m2_astype.py", line 8, in <module>
    qty.astype(int)
    ~~~~~~~~~~^^^^^
  File "C:\py-practice\sales_report\.venv\Lib\site-packages\pandas\core\generic.py", line 6781, in astype
...
pandas.errors.IntCastingNaNError: Cannot convert non-finite values (NA or inf) to integer. Replace or remove non-finite values or cast to an integer type that supports these values (e.g. 'Int64')
```

(pandas 내부 단계는 `...`로 줄였습니다.)

- **원인**: 10월 파일에는 `열`이 하나 있어서 `read_csv`가 수량 열 전체를 **문자열**(`str`)로 읽었습니다. `to_numeric(errors="coerce")`로 바꾸자 `열`이 NaN이 됐고, NaN은 정수로 바꿀 수 없습니다.
- **해결**: 잘못된 행을 먼저 빼고 `astype(int)`를 합니다. 빈 값을 남겨 둬야 한다면 빈 값을 담을 수 있는 pandas의 정수형 `"Int64"`(대문자 I)를 씁니다.

### 실수 3. NaN을 그대로 f-string에 넣는다

```python
# m3_nan_format.py
import pandas as pd

sales = pd.Series([24034000, 24860500, 24982600])
for change in sales.pct_change():
    print(f"전월 대비 {change:+.1%}")
```

```text
전월 대비 +nan%
전월 대비 +3.4%
전월 대비 +0.5%
```

- **원인**: 첫 달의 변화율은 NaN입니다. 오류는 나지 않지만 보고서에 `+nan%`라는 이상한 글자가 찍힙니다.
- **해결**: `pd.isna(change)`로 확인해 빈 문자열이나 "-"로 바꿉니다. 사람이 읽는 출력에는 NaN이 그대로 나가지 않게 합니다.

### 실수 4. 테스트 기대값을 프로그램 출력에서 복사한다

트레이스백이 없는 실수입니다. 프로그램을 돌려 나온 숫자를 그대로 `assert` 기대값에 붙여 넣으면, 테스트는 항상 통과하지만 **계산이 맞는지는 전혀 검증하지 못합니다.** 예를 들어 잘못된 행을 빼는 코드에 버그가 있어 0으로 계산되고 있었다면, 그 틀린 값이 정답으로 굳습니다.

- **해결**: 테스트 데이터를 손으로 계산할 수 있을 만큼 작게 만들고, 기대값은 손으로(또는 코드와 다른 방법으로) 계산합니다. 위 테스트의 `45000 + 20000 + ...`처럼 계산 과정을 그대로 적어 두면 읽는 사람도 검산할 수 있습니다.

## 직접 해 보기

확장 과제입니다. 완성한 `sales_report.py`의 함수를 import해서 씁니다.

### 확장 과제 1 ⭐⭐ 메뉴별 월 매출 추이

메뉴별·월별 매출 표를 만들고, 첫 달 대비 마지막 달의 **증감률** 열을 붙여 증감률이 큰 순으로 출력하세요.

::: details 정답 보기
```python
# ext1_menu_trend.py
# 확장 과제 1: 메뉴별 월 매출 추이 표
from pathlib import Path

from sales_report import load_sales


def menu_trend(df):
    pt = df.pivot_table(index="메뉴", columns="월", values="매출", aggfunc="sum", fill_value=0)
    first, last = pt.columns[0], pt.columns[-1]
    pt["증감률"] = ((pt[last] - pt[first]) / pt[first]).round(3)
    return pt.sort_values("증감률", ascending=False)


df, _ = load_sales(Path("data"))
print(menu_trend(df))
```

```text
월      2026-09  2026-10  2026-11    증감률
메뉴                                     
유자차    3375000  4155000  4150000  0.230
캐모마일   3278400  3700800  3921600  0.196
바닐라라테  3740000  3954500  3861000  0.032
카페라테   3320000  3165000  3405000  0.026
크루아상   2705600  2409200  2698000 -0.003
아메리카노  3136500  2835000  2884500 -0.080
치즈케이크  4478500  4641000  4062500 -0.093
```

(경고 로그 한 줄은 생략했습니다.) 차 두 종류가 20% 넘게 늘었습니다. 겨울 메뉴 준비에 쓸 수 있는 정보입니다.
:::

### 확장 과제 2 ⭐⭐ 요일별 하루 평균 매출

석 달 전체에서 요일별로 **며칠이었는지**와 **하루 평균 매출**을 월요일부터 출력하세요.

::: details 정답 보기
```python
# ext2_weekday.py
# 확장 과제 2: 요일별 하루 평균 매출
from pathlib import Path

import pandas as pd

from sales_report import load_sales


def weekday_average(df: pd.DataFrame) -> pd.DataFrame:
    daily = df.groupby("날짜", as_index=False)["매출"].sum()
    daily["요일번호"] = daily["날짜"].dt.day_of_week
    result = (daily.groupby("요일번호")["매출"].agg(["count", "mean"])
              .rename(columns={"count": "일수", "mean": "평균매출"}))
    result["평균매출"] = result["평균매출"].round().astype(int)
    result.index = [("월화수목금토일")[i] for i in result.index]
    return result


df, _ = load_sales(Path("data"))
print(weekday_average(df))
```

```text
   일수     평균매출
월  13   787231
화  13   687654
수  13   684385
목  13   658654
금  13   731369
토  13  1082508
일  13  1051054
```

(경고 로그 한 줄은 생략했습니다.) 9~11월은 91일이라 요일마다 13일씩입니다. 판매 기록 행을 바로 평균 내면 "메뉴 하나의 평균"이 되므로 날짜별로 먼저 더했습니다. 이 함수를 `summarize()`에 넣고 `Summary`에 필드를 추가하면 엑셀 시트로도 낼 수 있습니다.
:::

### 확장 과제 3 ⭐⭐ 상위 날짜 테스트 추가

`summarize()`의 `top_days`가 매출 큰 순으로 정렬되고 요일이 맞게 붙는지 확인하는 테스트를 `tests/test_top_days.py`에 쓰세요. 파일 없이 DataFrame을 직접 만들어 넣습니다.

::: details 정답 보기
```python
# tests/test_top_days.py
# 확장 과제 3: 상위 날짜 테스트
import pandas as pd

from sales_report import summarize


def make_df(rows):
    df = pd.DataFrame(rows, columns=["날짜", "메뉴", "분류", "수량", "단가"])
    df["날짜"] = pd.to_datetime(df["날짜"])
    df["매출"] = df["수량"] * df["단가"]
    df["월"] = df["날짜"].dt.strftime("%Y-%m")
    return df


def test_top_days_sorted_with_weekday():
    df = make_df([
        ("2026-11-06", "아메리카노", "커피", 1, 4500),   # 금
        ("2026-11-07", "아메리카노", "커피", 3, 4500),   # 토
        ("2026-11-07", "유자차", "차", 1, 5000),
        ("2026-11-08", "아메리카노", "커피", 2, 4500),   # 일
    ])
    s = summarize(df, top_n=2)
    assert s.top_days.to_dict("records") == [
        {"날짜": "2026-11-07", "요일": "토", "매출": 18500},
        {"날짜": "2026-11-08", "요일": "일", "매출": 9000},
    ]
```

```powershell
python -m pytest tests/test_top_days.py -q
```

```text
1 passed in 1.32s
```

(머리말은 생략했습니다.) `summarize()`가 파일을 읽지 않고 DataFrame만 받도록 설계했기 때문에, 이렇게 표를 직접 만들어 넣는 테스트가 가능합니다. `to_dict("records")`는 행마다 딕셔너리인 리스트를 돌려줘 결과 전체를 한 번에 비교하기 좋습니다.
:::

### 확장 과제 4 ⭐⭐⭐ 특정 달만 보고서에 넣기

`--months 2026-10 2026-11`처럼 달을 여러 개 받아 그 달만으로 콘솔 보고서를 만드는 `ext4_month_filter.py`를 만드세요. 데이터에 없는 달을 주면 오류 메시지와 함께 종료 코드 1로 끝냅니다.

::: details 정답 보기
```python
# ext4_month_filter.py
# 확장 과제 4: --months 옵션으로 특정 달만 보고서에 넣기
import argparse
import sys
from pathlib import Path

from sales_report import format_console, load_sales, summarize


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("data_dir", type=Path)
    p.add_argument("--months", nargs="+", metavar="YYYY-MM", help="보고서에 넣을 달")
    args = p.parse_args(argv)

    df, skipped = load_sales(args.data_dir)
    if args.months:
        unknown = sorted(set(args.months) - set(df["월"]))
        if unknown:
            print(f"데이터에 없는 달: {', '.join(unknown)}", file=sys.stderr)
            return 1
        df = df[df["월"].isin(args.months)]
    print(format_console(summarize(df, skipped, top_n=3)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

```powershell
python ext4_month_filter.py data --months 2026-10 2026-11
```

```text
잘못된 행을 건너뜁니다: sales_2026-10.csv 2026-10-01 치즈케이크 수량='열'
============================================
한빛 카페 매출 리포트
============================================
기간 매출 합계: 49,843,100원 (건너뛴 행 1개)

[월별]
  2026-10    24,860,500원  일평균   801,952원
  2026-11    24,982,600원  일평균   832,753원  전월 대비 +0.5%

[메뉴 TOP 3]
  1. 치즈케이크(디저트)  8,703,500원  17.5%
  2. 유자차(차)  8,305,000원  16.7%
  3. 바닐라라테(커피)  7,815,500원  15.7%

[매출 상위 날짜]
  2026-10-24(토)  1,262,100원
  2026-10-31(토)  1,174,900원
  2026-10-17(토)  1,157,200원
```

```powershell
python ext4_month_filter.py data --months 2026-12
```

```text
잘못된 행을 건너뜁니다: sales_2026-10.csv 2026-10-01 치즈케이크 수량='열'
데이터에 없는 달: 2026-12
```

- `nargs="+"`는 "값을 하나 이상 받아 리스트로"입니다.
- 이 스크립트는 `logging.basicConfig()`를 부르지 않아서 경고가 `WARNING` 머리말 없이 찍혔습니다. 설정이 없을 때 파이썬이 경고 이상만 간단한 형식으로 내보내기 때문입니다.
- 집합 차집합(`set(args.months) - set(df["월"])`)으로 없는 달을 한 번에 찾았습니다(Part 3의 집합).
:::

## 확인 퀴즈

**1.** `pd.to_numeric(series, errors="coerce")`는 숫자로 바꿀 수 없는 값을 어떻게 처리하나요? 이 프로젝트에서 그 성질을 어디에 썼나요?

::: details 정답
오류를 내지 않고 NaN으로 바꿉니다. 잘못 입력된 수량(`열`)을 NaN으로 만든 뒤 `isna()`로 골라내 경고를 남기고 제외하는 데 썼습니다.
:::

**2.** 계산 함수 `summarize()`가 파일 경로가 아니라 DataFrame을 받도록 설계하면 무엇이 좋은가요?

::: details 정답
파일 없이 작은 DataFrame을 직접 만들어 넣어 테스트할 수 있고, 데이터의 출처(CSV, 엑셀, DB)가 바뀌어도 계산 코드를 고칠 필요가 없습니다.
:::

**3.** `main()`이 `sys.exit()`를 직접 부르지 않고 종료 코드를 `return`하는 이유는 무엇인가요?

::: details 정답
테스트에서 `main([...])`을 불러 결과를 확인할 수 있게 하기 위해서입니다. `main()` 안에서 `sys.exit()`를 부르면 `SystemExit` 예외가 나서 테스트 흐름이 끊깁니다. 실제 종료는 `if __name__ == "__main__":` 블록에서만 합니다.
:::

**4.** `pd.concat(frames, ignore_index=True)`에서 `ignore_index=True`를 빼면 어떤 문제가 생기나요?

::: details 정답
파일마다 0부터 시작하던 인덱스가 그대로 이어져 같은 인덱스 값이 여러 번 나옵니다. 그러면 `df.loc[0]`이 여러 행을 돌려주는 등 예상과 다르게 동작합니다.
:::

**5.** 테스트의 기대값을 프로그램을 실행해 나온 숫자로 채우면 안 되는 이유는 무엇인가요?

::: details 정답
프로그램에 버그가 있으면 틀린 값이 정답으로 굳어, 테스트가 계산의 정확성을 전혀 검증하지 못하기 때문입니다. 기대값은 손으로 계산할 수 있는 작은 데이터에서 따로 구합니다.
:::

## 정리

- 요청을 **확인 가능한 요구사항 표**로 바꾸면 구현 범위와 테스트 항목이 함께 정해집니다.
- 프로그램을 **읽기·다듬기 → 집계 → 출력** 함수로 나누고, 계산 결과는 dataclass 하나에 담아 출력 함수에 넘깁니다.
- 잘못된 데이터는 `errors="coerce"`로 NaN으로 바꿔 골라내고, **경고를 남기고 계속** 진행합니다. 입력 자체가 없으면 전용 예외로 알아듣기 쉽게 끝냅니다.
- 엑셀은 pandas로 값을 쓰고 openpyxl로 서식을 입히는 두 단계가 편합니다.
- 테스트는 `tmp_path`에 손으로 계산 가능한 작은 데이터를 만들어, 성공 경로와 오류 경로를 모두 검증합니다.

## 다음 단계

다음 프로젝트 [실습 프로젝트 2: 할 일 관리 API 서버](./07-project-todo-api)에서는 05 레슨의 FastAPI에 **저장소**(sqlite3)를 붙여, 서버를 껐다 켜도 데이터가 남는 CRUD API를 만들고 테스트합니다.
