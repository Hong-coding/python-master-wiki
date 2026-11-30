---
title: pandas 데이터 분석 입문
---

# pandas 데이터 분석 입문

<LessonMeta level="실전" :minutes="60" prev="requests와 httpx로 웹 API를 호출하고, 오류·타임아웃·재시도를 다뤘습니다." />

## 이번에 배울 것

02 레슨에서는 `csv` 모듈과 `defaultdict`로 메뉴별 합계를 직접 계산했습니다. 코드는 30줄쯤 됐습니다. **pandas**를 쓰면 같은 일이 한 줄입니다. pandas는 표 모양 데이터를 다루는 파이썬의 사실상 표준 라이브러리로, 엑셀로 하던 정렬·필터·피벗 테이블을 코드로 할 수 있게 해 줍니다.

- pandas의 두 기본 구조: **Series**(열 하나)와 **DataFrame**(표)
- `read_csv`(인코딩 지정 포함)로 읽고 `head`·`info`·`describe`로 훑어보기
- 고르기: 열 선택, `loc`(이름표 기준)와 `iloc`(위치 기준)
- 거르기: 조건(불리언 마스크), `&`·`|`, `isin`, `query`
- 새 열 만들기, 날짜 다루기(`.dt`)
- 묶어서 계산하기: `groupby` · `agg`, 피벗: `pivot_table`
- 정렬, 결측치(빈 값) 처리, 두 표 합치기(`merge`)
- 저장하기: `to_csv`, `to_excel`
- **pandas 3.x에서 달라진 점**(문자열 dtype, Copy-on-Write)

## 먼저 알아 둘 것

- 실습 폴더 `C:\py-practice`의 venv를 켜고 설치합니다. `to_excel`·`read_excel`에 openpyxl이 필요합니다(02 레슨에서 이미 설치했다면 그대로 씁니다).

::: code-group
```powershell [Windows]
cd C:\py-practice
.venv\Scripts\Activate.ps1
python -m pip install pandas openpyxl
```

```bash [macOS/Linux]
cd ~/py-practice
source .venv/bin/activate
python -m pip install pandas openpyxl
```
:::

- 이 문서는 **pandas 3.1.1**(NumPy 2.5.5)에서 실행했습니다. pandas 2.x를 쓰고 있다면 출력 모양이 조금 다를 수 있습니다. 다른 점은 아래 "pandas 3에서 달라진 점" 절에 모았습니다.
- 데이터는 02 레슨의 `make_sales_csv.py`로 만든 `sales_2026-11.csv`(한빛 카페 11월 판매 210행)를 씁니다. 파일이 없으면 02 레슨의 코드를 복사해 먼저 실행하세요.
- 보조 데이터 두 개를 더 만듭니다.

```python
# make_extra.py
# pandas 실습용 보조 데이터를 만듭니다.
from pathlib import Path

# 메뉴 정보: 캐모마일은 원가가 비어 있고, 에스프레소는 판매 기록에 없는 메뉴입니다
Path("menu_info.csv").write_text(
    "메뉴,원가,담당\n"
    "아메리카노,1200,김하나\n"
    "카페라테,1600,김하나\n"
    "바닐라라테,1900,김하나\n"
    "유자차,1500,이두리\n"
    "캐모마일,,이두리\n"
    "치즈케이크,2800,박세나\n"
    "크루아상,1300,박세나\n"
    "에스프레소,900,김하나\n",
    encoding="utf-8",
)

# 오래된 POS가 내보낸 CP949(한국어 Windows 기본) 인코딩 파일, 빈칸이 섞여 있음
Path("visits_cp949.csv").write_text(
    "날짜,방문객,날씨,비고\n"
    "2026-11-01,310,맑음,\n"
    "2026-11-02,,흐림,POS 점검\n"
    "2026-11-03,180,비,\n"
    "2026-11-04,205,,\n"
    "2026-11-05,198,맑음,단체 예약\n",
    encoding="cp949",
)
print("menu_info.csv, visits_cp949.csv를 만들었습니다.")
```

```text
menu_info.csv, visits_cp949.csv를 만들었습니다.
```

::: tip 주피터 노트북도 좋습니다
pandas는 결과를 보면서 한 줄씩 시험해 보는 일이 많아서 **주피터 노트북(Jupyter Notebook)** 이나 VS Code의 대화형 창과 잘 맞습니다. 이 레슨은 다른 레슨과 같은 방식(파일로 저장해 실행)으로 쓰지만, 노트북에서 셀마다 붙여 넣어 실행해도 결과는 같습니다.
:::

## 비유로 이해하기

- **DataFrame**은 **엑셀 시트**입니다. 열마다 이름(머리글)이 있고, 행마다 왼쪽에 번호표(**인덱스**)가 붙어 있습니다.
- **Series**는 그 시트에서 **열 하나를 잘라 낸 것**입니다. 값들과 번호표가 함께 있습니다.
- `groupby`는 엑셀의 **부분합**, `pivot_table`은 **피벗 테이블**, `merge`는 **VLOOKUP**(다른 표에서 짝을 찾아 붙이기), 불리언 마스크는 **필터**입니다.
- 차이는 이 모든 작업이 **코드로 남는다**는 것입니다. 다음 달 데이터가 오면 같은 코드를 다시 돌리기만 하면 됩니다.

## 개념 설명

### pandas 작업의 흐름

```mermaid
flowchart LR
  rd["읽기<br/>read_csv · read_excel"] --> look["훑어보기<br/>head · info · describe"]
  look --> clean["다듬기<br/>자료형 · 결측치 · 새 열"]
  clean --> pick["고르기·거르기<br/>loc · iloc · 조건"]
  pick --> agg["묶어 계산<br/>groupby · pivot_table · merge"]
  agg --> out["내보내기<br/>to_csv · to_excel"]
```

대부분의 분석은 "읽기 → 훑어보기 → 다듬기 → 고르기 → 묶어 계산 → 내보내기" 순서를 따릅니다. 이 레슨의 절도 이 순서로 배치했습니다.

### Series와 DataFrame

```python
# pd1_series.py
import pandas as pd

print("pandas", pd.__version__)

prices = pd.Series([4500, 5000, 5000], index=["아메리카노", "카페라테", "유자차"], name="가격")
print(prices)
print("카페라테:", prices["카페라테"])
print("평균:", prices.mean())
print(prices * 1.1)          # 모든 값에 한 번에 계산(벡터 연산)
print(prices[prices >= 5000])

df = pd.DataFrame({
    "메뉴": ["아메리카노", "카페라테", "유자차"],
    "분류": ["커피", "커피", "차"],
    "가격": [4500, 5000, 5000],
})
print(df)
print("열 이름:", list(df.columns), "/ 모양:", df.shape)
print(type(df["가격"]).__name__)
```

```text
pandas 3.1.1
아메리카노    4500
카페라테     5000
유자차      5000
Name: 가격, dtype: int64
카페라테: 5000
평균: 4833.333333333333
아메리카노    4950.0
카페라테     5500.0
유자차      5500.0
Name: 가격, dtype: float64
카페라테    5000
유자차     5000
Name: 가격, dtype: int64
      메뉴  분류    가격
0  아메리카노  커피  4500
1   카페라테  커피  5000
2    유자차   차  5000
열 이름: ['메뉴', '분류', '가격'] / 모양: (3, 3)
Series
```

- `import pandas as pd`는 모두가 쓰는 관례입니다. 자료를 찾아볼 때도 `pd.`로 적혀 있습니다.
- **Series**는 값 + 인덱스(번호표) + 이름 + dtype(자료형)입니다. 인덱스를 따로 주지 않으면 0, 1, 2…가 붙습니다.
- `prices * 1.1`처럼 Series에 계산을 하면 **모든 값에 한 번에** 적용됩니다. 이것을 벡터 연산이라 하며, `for` 문을 돌리는 것보다 훨씬 빠릅니다. pandas 코드에서 `for` 문을 쓰고 있다면 대개 더 좋은 방법이 있습니다.
- `prices[prices >= 5000]`처럼 조건을 넣으면 조건에 맞는 값만 남습니다(뒤에서 자세히 봅니다).
- **DataFrame**은 같은 인덱스를 공유하는 Series 여러 개입니다. 딕셔너리(열 이름 → 값 리스트)로 만들 수 있고, `df["가격"]`으로 열을 꺼내면 Series가 나옵니다.
- `df.shape`는 `(행 수, 열 수)`입니다.

### read_csv와 훑어보기

```python
# pd2_read.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", encoding="utf-8")
print(df.head())            # 앞 5행
print()
print(df.tail(3))           # 뒤 3행
print()
df.info()
print()
print(df.describe())
print()
print(df["분류"].value_counts())
```

```text
           날짜     메뉴  분류  수량    단가
0  2026-11-01  아메리카노  커피  21  4500
1  2026-11-01   카페라테  커피  28  5000
2  2026-11-01  바닐라라테  커피  34  5500
3  2026-11-01    유자차   차  34  5000
4  2026-11-01   캐모마일   차  38  4800

             날짜     메뉴   분류  수량    단가
207  2026-11-30   캐모마일    차   8  4800
208  2026-11-30  치즈케이크  디저트  11  6500
209  2026-11-30   크루아상  디저트  20  3800

<class 'pandas.DataFrame'>
RangeIndex: 210 entries, 0 to 209
Data columns (total 5 columns):
 #   Column  Non-Null Count  Dtype
---  ------  --------------  -----
 0   날짜      210 non-null    str  
 1   메뉴      210 non-null    str  
 2   분류      210 non-null    str  
 3   수량      210 non-null    int64
 4   단가      210 non-null    int64
dtypes: int64(2), str(3)
memory usage: 8.3 KB

               수량           단가
count  210.000000   210.000000
mean    23.190476  5014.285714
std      8.264289   779.084062
min      8.000000  3800.000000
25%     18.000000  4500.000000
50%     23.000000  5000.000000
75%     28.000000  5500.000000
max     40.000000  6500.000000

분류
커피     90
차      60
디저트    60
Name: count, dtype: int64
```

새 데이터를 받으면 먼저 이 다섯 가지로 훑어봅니다.

| 메서드 | 알 수 있는 것 |
|---|---|
| `head(n)` / `tail(n)` | 앞·뒤 n행(기본 5). 열 이름과 값 모양 확인 |
| `info()` | 행 수, 열마다 **빈 값이 아닌 개수**(Non-Null Count)와 **dtype**, 메모리 |
| `describe()` | 숫자 열의 개수·평균·표준편차·최솟값·사분위수·최댓값 |
| `value_counts()` | 열의 값별 개수(많은 순) |
| `shape`, `columns`, `dtypes` | 모양, 열 이름, 열별 자료형 |

- `read_csv`는 숫자로 보이는 열(`수량`, `단가`)을 **알아서 `int64`로** 바꿔 줍니다. `csv` 모듈에서 `int()`를 일일이 부르던 일이 사라졌습니다.
- 문자열 열의 dtype이 `str`로 나옵니다. pandas 3에서 바뀐 점이며, 2.x에서는 `object`로 나왔습니다.
- `날짜` 열은 아직 문자열입니다. 날짜로 읽는 방법은 "새 열 만들기"에서 봅니다.
- `info()`의 Non-Null Count가 행 수(210)보다 작은 열이 있으면 빈 값이 있다는 뜻입니다.

**인코딩.** `read_csv`의 기본 인코딩은 UTF-8입니다. 한국어 Windows의 오래된 프로그램이나 엑셀의 "CSV(쉼표로 분리)" 저장은 **CP949**(EUC-KR을 확장한 한국어 인코딩)로 만드는 경우가 많아, 그때는 `encoding="cp949"`를 줍니다. 엑셀에서 "CSV UTF-8"로 저장한 파일은 BOM이 붙어 있으므로 `encoding="utf-8-sig"`가 안전합니다(자주 하는 실수 1번).

### 열과 행 고르기: loc와 iloc

```python
# pd3_select.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")

print(df["메뉴"].head(3))                 # 열 하나 → Series
print(df[["날짜", "메뉴", "수량"]].head(3))  # 열 여러 개 → DataFrame

print(df.loc[0])                          # 0번 '이름표'의 행
print(df.loc[0:2, ["메뉴", "수량"]])        # loc 슬라이스는 끝(2)을 포함
print(df.iloc[0:2, 1:3])                  # iloc은 위치 번호, 끝은 미포함
print("값 하나:", df.loc[3, "메뉴"], df.iat[3, 1])
```

```text
0    아메리카노
1     카페라테
2    바닐라라테
Name: 메뉴, dtype: str
           날짜     메뉴  수량
0  2026-11-01  아메리카노  21
1  2026-11-01   카페라테  28
2  2026-11-01  바닐라라테  34
날짜    2026-11-01
메뉴         아메리카노
분류            커피
수량            21
단가          4500
Name: 0, dtype: object
      메뉴  수량
0  아메리카노  21
1   카페라테  28
2  바닐라라테  34
      메뉴  분류
0  아메리카노  커피
1   카페라테  커피
값 하나: 유자차 유자차
```

| 방법 | 기준 | 예 | 슬라이스 끝 |
|---|---|---|---|
| `df["열"]` | 열 이름 | `df["메뉴"]` | - |
| `df[["열1", "열2"]]` | 열 이름 목록(대괄호 두 겹) | `df[["메뉴", "수량"]]` | - |
| `df.loc[행, 열]` | **이름표**(인덱스 값·열 이름) | `df.loc[0:2, ["메뉴"]]` | **포함** |
| `df.iloc[행, 열]` | **위치 번호**(0부터) | `df.iloc[0:2, 1:3]` | 미포함(파이썬과 같음) |
| `df.at[행, 열]` / `df.iat[행, 열]` | 값 하나(빠름) | `df.at[3, "메뉴"]` | - |

- 열 여러 개를 고를 때는 **리스트를 넣으므로 대괄호가 두 겹**입니다.
- `loc`와 `iloc`의 가장 큰 차이는 슬라이스 끝입니다. `df.loc[0:2]`는 0, 1, 2 세 행, `df.iloc[0:2]`는 0, 1 두 행입니다. 지금은 인덱스가 0부터의 번호라 둘이 비슷해 보이지만, 필터나 정렬 뒤에는 인덱스 값과 위치가 달라지므로 구별이 중요해집니다.
- `df.loc[0]`처럼 행 하나를 꺼내면 열 이름이 인덱스인 Series가 됩니다. 문자열과 숫자가 섞여 dtype이 `object`(무엇이든 담는 자료형)가 됐습니다.

### 조건으로 거르기

```python
# pd4_filter.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")

mask = df["수량"] >= 38
print(mask.head(4))
print(df[mask])

coffee_weekend = df[(df["분류"] == "커피") & (df["날짜"] == "2026-11-07")]
print(coffee_weekend)

print(df[df["메뉴"].isin(["유자차", "캐모마일"]) & (df["수량"] < 10)])
print(df.query("분류 == '디저트' and 수량 >= 39"))
```

```text
0    False
1    False
2    False
3    False
Name: 수량, dtype: bool
             날짜     메뉴   분류  수량    단가
4    2026-11-01   캐모마일    차  38  4800
46   2026-11-07   캐모마일    차  38  4800
47   2026-11-07  치즈케이크  디저트  40  6500
48   2026-11-07   크루아상  디저트  40  3800
52   2026-11-08    유자차    차  40  5000
92   2026-11-14   카페라테   커피  38  5000
93   2026-11-14  바닐라라테   커피  40  5500
95   2026-11-14   캐모마일    차  39  4800
97   2026-11-14   크루아상  디저트  40  3800
102  2026-11-15   캐모마일    차  39  4800
140  2026-11-21  아메리카노   커피  40  4500
148  2026-11-22   카페라테   커피  38  5000
190  2026-11-28   카페라테   커피  40  5000
195  2026-11-28   크루아상  디저트  39  3800
            날짜     메뉴  분류  수량    단가
42  2026-11-07  아메리카노  커피  27  4500
43  2026-11-07   카페라테  커피  27  5000
44  2026-11-07  바닐라라테  커피  32  5500
             날짜    메뉴 분류  수량    단가
17   2026-11-03   유자차  차   8  5000
24   2026-11-04   유자차  차   8  5000
115  2026-11-17   유자차  차   9  5000
157  2026-11-23   유자차  차   8  5000
207  2026-11-30  캐모마일  차   8  4800
             날짜     메뉴   분류  수량    단가
47   2026-11-07  치즈케이크  디저트  40  6500
48   2026-11-07   크루아상  디저트  40  3800
97   2026-11-14   크루아상  디저트  40  3800
195  2026-11-28   크루아상  디저트  39  3800
```

- `df["수량"] >= 38`은 행마다 `True`/`False`가 든 Series를 만듭니다. 이것을 **불리언 마스크**라고 부릅니다. `df[마스크]`는 `True`인 행만 남깁니다.
- 걸러진 결과의 인덱스(4, 46, 47…)는 원래 번호를 그대로 유지합니다. `loc`와 `iloc`가 달라지는 상황이 바로 이것입니다.
- 조건을 여러 개 묶을 때는 `and`/`or`/`not` 대신 **`&`(그리고) / `|`(또는) / `~`(아님)** 을 쓰고, 조건마다 **괄호**로 감쌉니다. 이유는 자주 하는 실수 2·3번에서 봅니다.
- `isin([...])`은 "목록 중 하나와 같은가"입니다. `(df["메뉴"] == "유자차") | (df["메뉴"] == "캐모마일")`보다 짧습니다.
- `query("문자열")`은 조건을 문자열로 씁니다. 여기서는 `and`를 써도 됩니다. 열 이름이 한글이어도 동작하지만, 공백이 있는 열 이름은 백틱으로 감싸야 합니다(`` `판매 수량` > 10 ``).

### 새 열 만들기와 날짜

```python
# pd5_newcol.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["매출"] = df["수량"] * df["단가"]
df["요일"] = df["날짜"].dt.day_name()
df["주말"] = df["날짜"].dt.day_of_week >= 5
df["규모"] = pd.cut(df["수량"], bins=[0, 15, 30, 100], labels=["적음", "보통", "많음"])
df = df.assign(부가세=lambda d: (d["매출"] / 11).round().astype(int))
print(df.head(3))
print(df.dtypes)
```

```text
          날짜     메뉴  분류  수량    단가      매출      요일    주말  규모    부가세
0 2026-11-01  아메리카노  커피  21  4500   94500  Sunday  True  보통   8591
1 2026-11-01   카페라테  커피  28  5000  140000  Sunday  True  보통  12727
2 2026-11-01  바닐라라테  커피  34  5500  187000  Sunday  True  많음  17000
날짜     datetime64[us]
메뉴                str
분류                str
수량              int64
단가              int64
매출              int64
요일                str
주말               bool
규모           category
부가세             int64
dtype: object
```

- `parse_dates=["날짜"]`를 주면 그 열을 날짜·시각 자료형(`datetime64`)으로 읽습니다. 이미 읽은 열은 `pd.to_datetime(df["날짜"])`으로 바꿉니다.
- `df["새 열"] = 계산식`으로 열을 추가합니다. 열끼리의 계산도 행마다 한 번에 됩니다.
- 날짜 열은 `.dt`를 거쳐 날짜 기능을 씁니다: `.dt.year`, `.dt.month`, `.dt.day`, `.dt.day_of_week`(월=0 … 일=6), `.dt.day_name()`(영어 요일 이름), `.dt.isocalendar().week`(ISO 주차).
- `pd.cut(값, bins=경계, labels=이름)`은 숫자를 구간으로 나눕니다. 0 초과 15 이하는 "적음"입니다. 결과는 `category`(정해진 몇 가지 값만 갖는 자료형)입니다.
- `assign(새열=함수)`은 열을 추가한 **새 DataFrame**을 돌려줍니다. 여러 단계를 메서드 연쇄로 이어 쓸 때 편합니다.
- `datetime64[us]`의 `us`는 마이크로초 단위라는 뜻입니다. pandas 2.x에서는 문자열에서 읽은 날짜가 `datetime64[ns]`(나노초)였는데, 3.x는 이 경우 마이크로초로 읽습니다. 보통의 분석에서는 차이를 느낄 일이 없습니다.

### groupby와 agg: 묶어서 계산하기

```python
# pd6_groupby.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["매출"] = df["수량"] * df["단가"]

print(df.groupby("분류")["매출"].sum())
print()
by_menu = (
    df.groupby("메뉴")
    .agg(수량=("수량", "sum"), 매출=("매출", "sum"), 하루평균수량=("수량", "mean"))
    .sort_values("매출", ascending=False)
)
print(by_menu.round(1))
print()
print(df.groupby(["분류", "메뉴"])["수량"].agg(["sum", "min", "max"]).head(4))
print()
daily = df.groupby("날짜", as_index=False)["매출"].sum()
print(daily.nlargest(3, "매출"))
```

```text
분류
디저트     7287100
차       6751400
커피     10346500
Name: 매출, dtype: int64

        수량       매출  하루평균수량
메뉴                         
치즈케이크  699  4543500    23.3
바닐라라테  690  3795000    23.0
유자차    685  3425000    22.8
카페라테   674  3370000    22.5
캐모마일   693  3326400    23.1
아메리카노  707  3181500    23.6
크루아상   722  2743600    24.1

           sum  min  max
분류  메뉴                  
디저트 치즈케이크  699    8   40
    크루아상   722   11   40
차   유자차    685    8   40
    캐모마일   693    8   39

           날짜       매출
13 2026-11-14  1218200
6  2026-11-07  1136900
27 2026-11-28  1134200
```

`groupby`는 **나누기 → 계산하기 → 합치기**(split-apply-combine) 세 단계로 동작합니다.

```mermaid
flowchart LR
  all["전체 210행"] --> g1["커피 90행"]
  all --> g2["차 60행"]
  all --> g3["디저트 60행"]
  g1 -->|"매출 sum"| r1["10346500"]
  g2 -->|"매출 sum"| r2["6751400"]
  g3 -->|"매출 sum"| r3["7287100"]
  r1 --> res["결과 Series<br/>(인덱스 = 분류)"]
  r2 --> res
  r3 --> res
```

분류 값이 같은 행끼리 묶고, 묶음마다 매출을 더한 뒤, 분류를 인덱스로 하는 결과 하나로 합칩니다.

- `df.groupby("분류")["매출"].sum()`: 02 레슨의 `defaultdict` 반복문이 이 한 줄이 됐습니다. 결과는 분류 이름순으로 정렬됩니다.
- `agg(새이름=("열", "함수"))`(이름 붙은 집계)로 여러 계산을 한 번에 하고 결과 열 이름까지 정합니다. 함수 이름으로 `"sum"`, `"mean"`, `"min"`, `"max"`, `"count"`, `"nunique"`(고유 값 개수) 등을 씁니다.
- `groupby(["분류", "메뉴"])`처럼 여러 열로 묶으면 인덱스가 두 단계(MultiIndex)가 됩니다.
- `as_index=False`를 주면 묶은 열이 인덱스가 아니라 일반 열로 남습니다. 결과를 다시 다루거나 저장하기 편합니다.
- `nlargest(3, "열")`은 그 열이 큰 3행입니다. `sort_values("매출", ascending=False).head(3)`과 같습니다.

### 정렬

```python
df.sort_values("매출", ascending=False)          # 한 열, 내림차순
df.sort_values(["분류", "매출"], ascending=[True, False])  # 분류 오름차순, 그 안에서 매출 내림차순
df.sort_index()                                  # 인덱스 순서로
```

`sort_values`도 정렬된 **새 DataFrame**을 돌려주고 원본은 그대로입니다. 결과를 쓰려면 변수에 다시 담습니다(`df = df.sort_values(...)`).

### pivot_table: 피벗 테이블

```python
# pd7_pivot.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["매출"] = df["수량"] * df["단가"]
df["주차"] = df["날짜"].dt.isocalendar().week
df["구분"] = df["날짜"].dt.day_of_week.map(lambda d: "주말" if d >= 5 else "평일")

pt = pd.pivot_table(df, index="분류", columns="구분", values="수량", aggfunc="mean").round(1)
print(pt)
print()
weekly = pd.pivot_table(df, index="주차", columns="분류", values="매출", aggfunc="sum",
                        margins=True, margins_name="합계")
print(weekly)
```

```text
구분     주말    평일
분류             
디저트  31.2  20.5
차    31.4  19.3
커피   30.4  19.8

분류      디저트        차        커피        합계
주차                                      
44   231500   352400    421500   1005400
45  1795500  1519400   2348500   5663400
46  1670700  1818400   2515500   6004600
47  1776600  1429000   2443000   5648600
48  1665300  1493800   2367000   5526100
49   147500   138400    251000    536900
합계  7287100  6751400  10346500  24385000
```

- `index`는 행으로 펼칠 열, `columns`는 열로 펼칠 열, `values`는 계산할 열, `aggfunc`는 계산 방법입니다. 엑셀 피벗 테이블의 "행·열·값" 칸과 같습니다.
- 첫 표에서 주말 평균 수량이 평일보다 10개쯤 많습니다. 가상 데이터를 만들 때 주말에 10을 더했으니 맞게 계산됐습니다.
- `margins=True`는 합계 행·열을 붙입니다.
- 44주와 49주는 11월 1일(일)과 30일(월)만 들어 있는 짧은 주라 값이 작습니다. ISO 주차는 월요일에 시작하기 때문입니다.
- `Series.map(함수)`는 값 하나하나에 함수를 적용합니다.

### 결측치 다루기

빈 칸은 pandas에서 **결측치(missing value)** 라고 하며 `NaN`(Not a Number)으로 표시됩니다.

```python
# pd8_missing.py
import pandas as pd

visits = pd.read_csv("visits_cp949.csv", encoding="cp949")
print(visits)
print()
print(visits.isna().sum())
print()
print("dtypes:", dict(visits.dtypes.astype(str)))
print("방문객 평균(빈칸 제외):", visits["방문객"].mean())
print()
filled = visits.assign(
    방문객=visits["방문객"].fillna(visits["방문객"].median()),
    날씨=visits["날씨"].fillna("미기록"),
)
print(filled)
print()
print(visits.dropna(subset=["방문객"]))
```

```text
           날짜    방문객   날씨      비고
0  2026-11-01  310.0   맑음     NaN
1  2026-11-02    NaN   흐림  POS 점검
2  2026-11-03  180.0    비     NaN
3  2026-11-04  205.0  NaN     NaN
4  2026-11-05  198.0   맑음   단체 예약

날짜     0
방문객    1
날씨     1
비고     3
dtype: int64

dtypes: {'날짜': 'str', '방문객': 'float64', '날씨': 'str', '비고': 'str'}
방문객 평균(빈칸 제외): 223.25

           날짜    방문객   날씨      비고
0  2026-11-01  310.0   맑음     NaN
1  2026-11-02  201.5   흐림  POS 점검
2  2026-11-03  180.0    비     NaN
3  2026-11-04  205.0  미기록     NaN
4  2026-11-05  198.0   맑음   단체 예약

           날짜    방문객   날씨     비고
0  2026-11-01  310.0   맑음    NaN
2  2026-11-03  180.0    비    NaN
3  2026-11-04  205.0  NaN    NaN
4  2026-11-05  198.0   맑음  단체 예약
```

- `encoding="cp949"`로 CP949 파일을 읽었습니다.
- `isna()`는 칸마다 빈 값인지를, `.sum()`은 열마다 그 개수를 줍니다(`True`가 1로 세어짐).
- 정수 열에 빈 칸이 하나라도 있으면 `방문객`처럼 **`float64`** 가 됩니다(`310.0`). NumPy 정수에는 "빈 값"을 나타낼 방법이 없어서입니다. 빈 칸을 채운 뒤 `astype(int)`로 되돌릴 수 있습니다.
- `mean()`, `sum()` 같은 계산은 빈 값을 **빼고** 계산합니다(4개 평균 223.25).
- 처리 방법은 상황에 따라 고릅니다.
  - `fillna(값)`: 채우기. 숫자는 중앙값(`median`)·평균·0, 글자는 "미기록" 같은 표시.
  - `dropna(subset=[열])`: 그 열이 빈 행을 버리기. `subset` 없이 쓰면 **어느 열이든** 빈 행을 모두 버리므로, 이 예에서는 비고가 빈 행까지 사라져 1행만 남습니다.
- 빈 값을 어떻게 처리할지는 **분석 결과를 바꿉니다.** POS 점검으로 기록이 없는 날을 0명으로 채우면 평균이 크게 떨어집니다. 처리 방법을 보고서에 함께 적어 두는 것이 좋습니다.

### merge: 두 표 합치기

```python
# pd9_merge.py
import pandas as pd

sales = pd.read_csv("sales_2026-11.csv")
sales["매출"] = sales["수량"] * sales["단가"]
by_menu = sales.groupby("메뉴", as_index=False).agg(수량=("수량", "sum"), 매출=("매출", "sum"))

info = pd.read_csv("menu_info.csv")
print(info)
print()

inner = by_menu.merge(info, on="메뉴", how="inner")
print("inner 행 수:", len(inner))
outer = by_menu.merge(info, on="메뉴", how="outer", indicator=True)
print(outer[["메뉴", "수량", "원가", "_merge"]])
print()

inner["이익"] = inner["매출"] - inner["수량"] * inner["원가"]
print(inner.sort_values("이익", ascending=False)[["메뉴", "담당", "매출", "이익"]])
```

```text
      메뉴      원가   담당
0  아메리카노  1200.0  김하나
1   카페라테  1600.0  김하나
2  바닐라라테  1900.0  김하나
3    유자차  1500.0  이두리
4   캐모마일     NaN  이두리
5  치즈케이크  2800.0  박세나
6   크루아상  1300.0  박세나
7  에스프레소   900.0  김하나

inner 행 수: 7
      메뉴     수량      원가      _merge
0  바닐라라테  690.0  1900.0        both
1  아메리카노  707.0  1200.0        both
2  에스프레소    NaN   900.0  right_only
3    유자차  685.0  1500.0        both
4  치즈케이크  699.0  2800.0        both
5   카페라테  674.0  1600.0        both
6   캐모마일  693.0     NaN        both
7   크루아상  722.0  1300.0        both

      메뉴   담당       매출         이익
3  치즈케이크  박세나  4543500  2586300.0
0  바닐라라테  김하나  3795000  2484000.0
2    유자차  이두리  3425000  2397500.0
1  아메리카노  김하나  3181500  2333100.0
4   카페라테  김하나  3370000  2291600.0
6   크루아상  박세나  2743600  1805000.0
5   캐모마일  이두리  3326400        NaN
```

`merge`는 공통 열(`on="메뉴"`)의 값이 같은 행끼리 짝지어 옆으로 붙입니다. `how`로 짝이 없는 행을 어떻게 할지 정합니다.

| `how` | 남는 행 | 이 예에서 |
|---|---|---|
| `"inner"` | 양쪽 모두에 있는 것만 | 판매된 7개 메뉴 |
| `"left"` | 왼쪽 표의 모든 행 | 판매된 7개(원가 없으면 NaN) |
| `"right"` | 오른쪽 표의 모든 행 | 메뉴 정보 8개 |
| `"outer"` | 어느 한쪽에라도 있으면 | 8개, 짝 없는 칸은 NaN |

- `indicator=True`를 주면 `_merge` 열에 그 행이 어디서 왔는지(`both`, `left_only`, `right_only`) 적힙니다. 합친 결과가 예상과 다를 때 원인을 찾는 데 아주 유용합니다. 에스프레소는 메뉴 정보에만 있어 `right_only`입니다.
- 원가가 빈 캐모마일은 이익도 `NaN`이 됩니다. **NaN이 섞인 계산은 NaN**이 되기 때문입니다. 정렬하면 맨 뒤로 갑니다.
- 키 열의 값이 한쪽에 중복되어 있으면 행이 불어납니다(한 행이 여러 행과 짝지어짐). 합친 뒤 `len()`을 확인하는 습관을 들이세요.

### 저장하기: to_csv, to_excel

```python
# pd10_save.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["매출"] = df["수량"] * df["단가"]
by_menu = df.groupby("메뉴").agg(수량=("수량", "sum"), 매출=("매출", "sum")).sort_values("매출", ascending=False)
daily = df.groupby("날짜")["매출"].sum().reset_index()

by_menu.to_csv("by_menu.csv", encoding="utf-8-sig")          # 엑셀에서 열 CSV
with pd.ExcelWriter("pandas_report.xlsx", engine="openpyxl") as writer:
    by_menu.to_excel(writer, sheet_name="메뉴별")
    daily.to_excel(writer, sheet_name="일별", index=False)

print(open("by_menu.csv", encoding="utf-8-sig").read().splitlines()[:3])
back = pd.read_excel("pandas_report.xlsx", sheet_name=None)   # 모든 시트를 딕셔너리로
for name, sheet in back.items():
    print(name, sheet.shape)
    print(sheet.head(2))
```

```text
['메뉴,수량,매출', '치즈케이크,699,4543500', '바닐라라테,690,3795000']
메뉴별 (7, 3)
      메뉴   수량       매출
0  치즈케이크  699  4543500
1  바닐라라테  690  3795000
일별 (30, 2)
          날짜       매출
0 2026-11-01  1005400
1 2026-11-02   873700
```

- `to_csv`는 기본으로 **인덱스도 첫 열로** 씁니다. `by_menu`는 메뉴가 인덱스라서 그대로 썼고, 번호 인덱스라면 `index=False`를 줘서 쓸모없는 0, 1, 2 열을 빼는 것이 보통입니다.
- 여러 시트에 쓰려면 `pd.ExcelWriter`를 `with`로 열고 `to_excel(writer, sheet_name=...)`을 여러 번 부릅니다.
- `read_excel(sheet_name=None)`은 모든 시트를 `{시트 이름: DataFrame}` 딕셔너리로 읽습니다.
- pandas는 값만 쓰고 서식(색, 숫자 형식, 열 너비)은 거의 넣지 않습니다. 꾸미고 싶으면 pandas로 저장한 파일을 openpyxl로 다시 열어 02 레슨처럼 서식을 입힙니다. 06 레슨 프로젝트에서 이 방법을 씁니다.

::: danger 같은 이름으로 저장하면 덮어씁니다
`to_csv`와 `to_excel`은 같은 이름의 파일이 있으면 묻지 않고 덮어씁니다. 원본 데이터 파일과 같은 이름으로 저장하지 않도록 주의하세요. 원본이 사라지면 같은 분석을 다시 할 수 없습니다.
:::

### pandas 3에서 달라진 점

pandas 3.0에서 입문자가 체감할 만한 변화가 두 가지 있습니다. 아래 코드로 직접 확인합니다.

```python
# pd11_v3.py
# pandas 3에서 달라진 점 확인
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")
print("메뉴 열 dtype:", df["메뉴"].dtype, "/", repr(df["메뉴"].dtype))

# Copy-on-Write: 꺼낸 것을 고쳐도 원본은 바뀌지 않습니다
sub = df[df["분류"] == "차"]
sub["수량"] = 0
print("원본 첫 차 수량:", df.loc[df["분류"] == "차", "수량"].iloc[0])

# 연쇄 대입(chained assignment)은 원본을 바꾸지 못합니다
df["수량"][0] = 999
print("연쇄 대입 후 df.loc[0, '수량']:", df.loc[0, "수량"])

# 원본을 바꾸려면 loc 한 번으로
df.loc[0, "수량"] = 999
print("loc 대입 후:", df.loc[0, "수량"])
```

```text
C:\py-practice\pd11_v3.py:14: ChainedAssignmentError: A value is being set on a copy of a DataFrame or Series through chained assignment.
Such chained assignment never works to update the original DataFrame or Series, because the intermediate object on which we are setting values always behaves as a copy (due to Copy-on-Write).

Try using '.loc[row_indexer, col_indexer] = value' instead, to perform the assignment in a single step.

See the documentation for a more detailed explanation: https://pandas.pydata.org/docs/dev/user_guide/migration.html#chained-assignment
  df["수량"][0] = 999
메뉴 열 dtype: str / <StringDtype(storage='python', na_value=nan)>
원본 첫 차 수량: 34
연쇄 대입 후 df.loc[0, '수량']: 21
loc 대입 후: 999
```

(경고는 표준 오류로 나가므로 터미널에 따라 일반 출력보다 먼저 보입니다.)

**1. 문자열 전용 dtype이 기본이 됐습니다.** 2.x에서는 문자열 열이 무엇이든 담는 `object` dtype이었지만, 3.x는 `str`(내부적으로 `StringDtype`)으로 읽습니다. 숫자가 섞여 들어가는 실수를 막고 메모리도 아낍니다. `storage='python'`은 PyArrow 패키지가 없을 때의 저장 방식이고, `pyarrow`를 설치하면 `storage='pyarrow'`로 바뀌어 더 빠릅니다. 빈 값은 여전히 `NaN`으로 표시됩니다. 예전 코드에서 `df["메뉴"].dtype == object`로 문자열 열을 찾던 부분은 3.x에서 `False`가 되니 고쳐야 합니다.

**2. Copy-on-Write(CoW, 쓸 때 복사)가 항상 켜집니다.** 필터나 열 선택으로 꺼낸 결과는 언제나 **원본과 따로 노는 사본처럼** 동작합니다.

- `sub = df[조건]` 다음에 `sub`를 고쳐도 `df`는 바뀌지 않습니다. 2.x에서 이 코드는 악명 높은 `SettingWithCopyWarning`을 띄웠는데, 3.x에서는 경고 없이 "사본만 바뀜"으로 동작이 확정됐습니다.
- `df["수량"][0] = 999`처럼 **두 번 이어서 인덱싱한 뒤 대입**(연쇄 대입)하면 원본이 절대 바뀌지 않고 `ChainedAssignmentError` 경고가 납니다. 원본을 고치려면 `df.loc[0, "수량"] = 999`처럼 **`loc` 한 번으로** 씁니다.
- 실제로 복사는 "고칠 때"까지 미뤄지므로 열 선택이 빨라지고 메모리도 아낍니다.

이 밖에 3.x에서는 `info()`가 `<class 'pandas.DataFrame'>`으로 찍히고(2.x는 `pandas.core.frame.DataFrame`), 문자열에서 읽은 날짜가 마이크로초 단위가 되는 등 작은 변화가 있습니다. 2.x에서 3.x로 옮길 때는 공식 문서의 "Migration guide"를 확인하세요.

## 자주 하는 실수

### 실수 1. 인코딩이 다른 파일을 그냥 읽는다

```python
# m1_encoding.py
import pandas as pd

visits = pd.read_csv("visits_cp949.csv")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m1_encoding.py", line 4, in <module>
    visits = pd.read_csv("visits_cp949.csv")
  File "C:\py-practice\.venv\Lib\site-packages\pandas\io\parsers\readers.py", line 1866, in read_csv
    return _read(filepath_or_buffer, kwds)
...
  File "pandas/_libs/parsers.pyx", line 909, in pandas._libs.parsers.TextReader._get_header
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xb3 in position 0: invalid start byte
```

(pandas 내부 단계는 `...`로 줄였습니다.)

- **원인**: 파일은 CP949로 저장됐는데 pandas는 UTF-8로 읽으려 했습니다. 첫 바이트 `0xb3`은 CP949의 한글 "날"의 첫 바이트로, UTF-8에서는 올 수 없는 값입니다.
- **해결**: `pd.read_csv("파일", encoding="cp949")`. 어떤 인코딩인지 모르겠으면 `utf-8` → `utf-8-sig` → `cp949` 순으로 시도합니다. 반대로 UTF-8 파일을 `cp949`로 읽으면 오류 없이 **글자가 깨져서** 읽힐 수 있으니 결과의 `head()`를 꼭 눈으로 확인합니다.

### 실수 2. 조건을 and로 잇는다

```python
# m2_and.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")
print(df[df["분류"] == "커피" and df["수량"] > 35])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\m2_and.py", line 5, in <module>
    print(df[df["분류"] == "커피" and df["수량"] > 35])
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\pandas\core\generic.py", line 1445, in __bool__
    raise ValueError(
    ...<2 lines>...
    )
ValueError: The truth value of a Series is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

- **원인**: 파이썬의 `and`는 양쪽을 **하나의** 참/거짓으로 바꾸려 합니다. 그런데 Series는 값이 210개라 "전체가 참인지" 정할 수 없어서(하나라도 참이면? 모두 참이면?) "애매하다"는 오류를 냅니다. `if df["수량"] > 35:`도 같은 오류가 납니다.
- **해결**: 행마다 따로 계산하는 `&`, `|`, `~`를 쓰고 조건마다 괄호를 칩니다: `df[(df["분류"] == "커피") & (df["수량"] > 35)]`.

### 실수 3. & 를 쓰면서 괄호를 빠뜨린다

```python
# m3_paren.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")
print(df[df["분류"] == "커피" & df["수량"] > 35])
```

```text
Traceback (most recent call last):
  File "C:\py-practice\.venv\Lib\site-packages\pandas\core\ops\array_ops.py", line 377, in na_logical_op
    result = op(x, y)
  File "C:\py-practice\.venv\Lib\site-packages\pandas\core\roperator.py", line 56, in rand_
    return operator.and_(right, left)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^
TypeError: ufunc 'bitwise_and' not supported for the input types, and the inputs could not be safely coerced to any supported types according to the casting rule ''safe''

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
...
TypeError: Cannot perform 'rand_' with a dtyped [int64] array and scalar of type [bool]
```

(중간의 pandas 내부 단계는 `...`로 줄였습니다.)

- **원인**: `&`는 `==`, `>`보다 **먼저** 계산됩니다. 그래서 파이썬은 `"커피" & df["수량"]`을 먼저 하려다 실패합니다. 오류 메시지만으로는 원인을 짐작하기 어려운 대표적인 실수입니다.
- **해결**: 조건마다 괄호: `(df["분류"] == "커피") & (df["수량"] > 35)`. 조건이 복잡하면 `query("분류 == '커피' and 수량 > 35")`도 좋습니다.

### 실수 4. 아직 만들지 않은 열을 쓴다

```python
# m4_key.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")
print(df["매출"].sum())
```

```text
Traceback (most recent call last):
  File "pandas/_libs/hashtable_class_helper.pxi", line 7734, in pandas._libs.hashtable.PyObjectHashTable.get_item
KeyError: '매출'

The above exception was the direct cause of the following exception:

Traceback (most recent call last):
  File "C:\py-practice\m4_key.py", line 5, in <module>
    print(df["매출"].sum())
          ~~^^^^^^^^
  File "C:\py-practice\.venv\Lib\site-packages\pandas\core\frame.py", line 4330, in __getitem__
    indexer = self.columns.get_loc(key)
  File "C:\py-practice\.venv\Lib\site-packages\pandas\core\indexes\base.py", line 3823, in get_loc
    raise KeyError(key) from err
KeyError: '매출'
```

(맨 앞 몇 줄의 pandas 내부 단계는 생략했습니다.)

- **원인**: CSV에는 `매출` 열이 없습니다. 노트북에서 위쪽 셀에서 만든 열을 커널을 다시 시작한 뒤 쓰려 할 때, 또는 열 이름에 공백이 섞였을 때(`"매출 "`)도 같은 오류가 납니다.
- **해결**: `print(list(df.columns))`로 실제 열 이름을 확인합니다. 앞뒤 공백이 의심되면 `df.columns = df.columns.str.strip()`으로 정리합니다.

### 실수 5. 사라질 예정인 이름을 쓴다(pandas 3.1)

```python
# m5_dayofweek.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
print(df["날짜"].dt.dayofweek.head(2).tolist())
```

```text
C:\py-practice\m5_dayofweek.py:5: Pandas4Warning: Series.dt.dayofweek is deprecated and will be removed in a future version. Use Series.dt.day_of_week instead.
  print(df["날짜"].dt.dayofweek.head(2).tolist())
[6, 6]
```

- **원인**: 결과(`[6, 6]`, 일요일)는 맞게 나왔지만, pandas 3.1에서 `dayofweek`라는 이름이 **폐기 예정(deprecated)** 이 되어 경고가 납니다. 인터넷의 예전 예제를 그대로 쓰면 이런 경고를 자주 만납니다. `Pandas4Warning`은 "pandas 4.0에서 없어진다"는 뜻입니다.
- **해결**: 경고가 알려 주는 새 이름 `day_of_week`를 씁니다. 경고는 무시하지 말고 그때그때 고치는 것이 나중에 업그레이드할 때 편합니다.

## 직접 해 보기

`sales_2026-11.csv`와 `menu_info.csv`가 있는 상태에서 풉니다.

### 문제 1 ⭐ 비싼 메뉴의 총 수량

단가가 5,000원 이상인 메뉴의 이름 목록(가나다순)과, 그 메뉴들의 11월 총 판매 수량을 출력하세요.

::: details 정답 보기
```python
# ex1.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv")
expensive = df[df["단가"] >= 5000]
print(sorted(expensive["메뉴"].unique()))
print("총 수량:", expensive["수량"].sum())
```

```text
['바닐라라테', '유자차', '치즈케이크', '카페라테']
총 수량: 2748
```

`unique()`는 고유한 값들을 돌려줍니다. 690 + 685 + 699 + 674 = 2748로, 앞의 메뉴별 집계와 맞습니다.
:::

### 문제 2 ⭐⭐ 요일별 평균 매출

**하루 매출**을 먼저 구한 뒤, 요일별로 평균을 내어 월요일부터 일요일 순으로 출력하세요. 요일은 `월`, `화`… 한 글자로 표시하고 금액은 정수로 반올림합니다.

::: details 정답 보기
```python
# ex2.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["매출"] = df["수량"] * df["단가"]
daily = df.groupby("날짜", as_index=False)["매출"].sum()
daily["요일"] = daily["날짜"].dt.day_of_week          # 월=0 ... 일=6
result = daily.groupby("요일")["매출"].mean().round()
result.index = result.index.map(lambda i: "월화수목금토일"[i])
print(result.astype(int))
```

```text
요일
월     683440
화     650725
수     732875
목     714350
금     709975
토    1144900
일    1031300
Name: 매출, dtype: int64
```

판매 기록은 "메뉴별" 행이라 바로 요일별 평균을 내면 "메뉴 하나의 평균 매출"이 됩니다. 그래서 날짜별로 먼저 더한 뒤 평균을 냈습니다. 숫자 요일(0~6)로 묶어야 월요일부터 순서대로 나오고, 마지막에 인덱스만 한글로 바꿨습니다.
:::

### 문제 3 ⭐⭐ 담당자별 매출

`menu_info.csv`의 `담당` 열을 판매 기록에 붙여(merge) 담당자별 총 매출을 큰 순으로 출력하세요. 합친 뒤 담당이 비어 있는 행이 몇 개인지도 확인합니다.

::: details 정답 보기
```python
# ex3.py
import pandas as pd

sales = pd.read_csv("sales_2026-11.csv")
sales["매출"] = sales["수량"] * sales["단가"]
info = pd.read_csv("menu_info.csv")

merged = sales.merge(info[["메뉴", "담당"]], on="메뉴", how="left")
print("담당 없는 행:", merged["담당"].isna().sum())
result = merged.groupby("담당")["매출"].sum().sort_values(ascending=False)
print(result)
```

```text
담당 없는 행: 0
담당
김하나    10346500
박세나     7287100
이두리     6751400
Name: 매출, dtype: int64
```

`how="left"`로 판매 기록(왼쪽)의 모든 행을 살렸고, 짝이 없는 행이 0개임을 확인했습니다. 담당자가 분류별로 나뉘어 있어서 앞의 분류별 매출과 같은 숫자가 나왔습니다.
:::

### 문제 4 ⭐⭐⭐ 메뉴 × 주차 수량표를 엑셀로

행은 메뉴, 열은 ISO 주차(`44주`, `45주`…), 값은 판매 수량 합계인 표를 만들고, 오른쪽에 `합계` 열을 붙여 합계가 큰 순으로 정렬한 뒤 `weekly_qty.xlsx`의 `주차별 수량` 시트로 저장하세요. 저장한 파일을 다시 읽어 출력합니다.

::: details 정답 보기
```python
# ex4.py
import pandas as pd

df = pd.read_csv("sales_2026-11.csv", parse_dates=["날짜"])
df["주차"] = df["날짜"].dt.isocalendar().week
pt = df.pivot_table(index="메뉴", columns="주차", values="수량", aggfunc="sum", fill_value=0)
pt.columns = [f"{w}주" for w in pt.columns]
pt["합계"] = pt.sum(axis=1)
pt = pt.sort_values("합계", ascending=False)
pt.to_excel("weekly_qty.xlsx", sheet_name="주차별 수량")

back = pd.read_excel("weekly_qty.xlsx", index_col=0)
print(back)
```

```text
       44주  45주  46주  47주  48주  49주   합계
메뉴                                      
크루아상    25  180  154  187  156   20  722
아메리카노   21  175  164  159  176   12  707
치즈케이크   21  171  167  164  165   11  699
캐모마일    38  178  183  130  156    8  693
바닐라라테   34  142  175  155  170   14  690
유자차     34  133  188  161  149   20  685
카페라테    28  156  163  175  128   24  674
```

- `fill_value=0`은 짝이 없는 칸을 NaN 대신 0으로 채웁니다(여기서는 모든 칸에 값이 있습니다).
- `pt.sum(axis=1)`은 **행 방향**(가로)으로 더합니다. `axis=0`(기본)은 세로로 더합니다.
- `read_excel(index_col=0)`은 첫 열을 인덱스로 읽어 저장 전 모양을 되살립니다.
:::

## 확인 퀴즈

**1.** `df.loc[0:2]`와 `df.iloc[0:2]`는 각각 몇 행을 돌려주나요? (인덱스는 0부터의 번호)

::: details 정답
`loc`는 끝을 포함해 3행(0, 1, 2), `iloc`는 끝을 빼고 2행(0, 1)입니다.
:::

**2.** 다음 코드의 문제와 고친 코드를 쓰세요: `df[df["분류"] == "차" or df["수량"] > 30]`

::: details 정답
`or`는 Series에 쓸 수 없어 `ValueError: The truth value of a Series is ambiguous`가 납니다. `df[(df["분류"] == "차") | (df["수량"] > 30)]`처럼 `|`와 괄호를 씁니다.
:::

**3.** 정수 열에 빈 칸이 하나 있는 CSV를 `read_csv`로 읽으면 그 열의 dtype은 무엇이 되나요?

::: details 정답
`float64`입니다. NumPy 정수 자료형은 빈 값(NaN)을 담지 못하기 때문입니다.
:::

**4.** `merge(..., how="outer", indicator=True)`의 `_merge` 열에 `right_only`라고 나온 행은 무엇을 뜻하나요?

::: details 정답
오른쪽 표에만 있고 왼쪽 표에는 짝이 없는 행입니다. 이 레슨에서는 판매 기록이 없는 에스프레소가 그랬습니다.
:::

**5.** pandas 3에서 `df["수량"][0] = 999`를 실행하면 `df`는 바뀌나요? 원본을 바꾸려면 어떻게 쓰나요?

::: details 정답
바뀌지 않습니다. Copy-on-Write 때문에 연쇄 대입은 중간 사본만 고치고 `ChainedAssignmentError` 경고가 납니다. `df.loc[0, "수량"] = 999`처럼 `loc` 한 번으로 대입합니다.
:::

## 정리

- DataFrame은 표, Series는 열 하나입니다. 계산은 `for` 문 대신 열 전체에 한 번에(벡터 연산) 합니다.
- 읽으면 먼저 `head`·`info`·`describe`로 훑어보고, 인코딩 오류는 `encoding="cp949"`나 `"utf-8-sig"`로 해결합니다.
- 고르기는 `loc`(이름표, 끝 포함)와 `iloc`(위치, 끝 미포함), 거르기는 괄호로 감싼 조건을 `&`·`|`·`~`로 잇습니다.
- `groupby().agg()`와 `pivot_table()`이 엑셀의 부분합·피벗 테이블을 대신하고, `merge`는 VLOOKUP을 대신합니다. 합친 뒤에는 행 수와 `_merge`로 결과를 확인합니다.
- 결측치는 `isna`로 세고 `fillna`/`dropna`로 처리하되, 처리 방법이 결과를 바꾼다는 점을 기억합니다.
- pandas 3에서는 문자열 열이 `str` dtype이고 Copy-on-Write가 항상 켜져 있어, 원본은 `loc` 한 번으로만 고칩니다.

## 다음 단계

03 레슨에서는 남이 만든 API를 불러 썼습니다. 다음 레슨 [FastAPI로 웹 API 만들기](./05-fastapi)에서는 그 실습 서버처럼 **내가 API를 직접 만드는** 방법을 배웁니다.
