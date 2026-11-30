---
title: '업무 자동화 1: 파일 정리 스크립트'
---

# 업무 자동화 1: 파일 정리 스크립트

<LessonMeta level="실전" :minutes="50" prev="Part 9에서 pytest·ruff·디버거·패키징 같은 개발 도구를 익혔습니다." />

## 이번에 배울 것

다운로드 폴더는 금방 엉망이 됩니다. 메뉴판 사진, 월별 매출 엑셀, 발주서 PDF, 설치 파일이 한 폴더에 뒤섞이고, 같은 파일을 두 번 받아 "복사본"이 생기기도 합니다. 이번 레슨에서는 이 폴더를 **한 번에 정리하는 스크립트**를 처음부터 끝까지 만듭니다.

- 실습용 "가짜 다운로드 폴더"를 코드로 만들기(언제든 다시 만들 수 있게)
- `pathlib`로 파일 목록·이름·확장자 읽기, `stat()`으로 수정 시각 읽기
- 확장자별 폴더(이미지·문서·압축·기타)로 **옮기기**(`shutil.move`)
- 이름 앞에 수정 날짜를 붙여 **이름 바꾸기**(`2026-11-03_메뉴판.jpg`)
- **중복 처리**: 내용이 같은 파일은 `hashlib`로 찾아 `_중복` 폴더로, 이름만 같은 파일은 ` (1)`을 붙여 살리기
- `argparse`로 명령줄 옵션 받기, 특히 **`--dry-run`(미리보기)** 옵션
- `logging`으로 화면과 파일에 작업 기록 남기기

이 레슨은 Part 4의 [pathlib](../part4-files-errors/04-pathlib), Part 5의 [logging](../part5-modules/05-logging)과 [표준 라이브러리 투어](../part5-modules/03-stdlib-tour)에서 배운 것을 한데 묶습니다. 외부 패키지는 쓰지 않으므로 venv가 없어도 됩니다.

## 먼저 알아 둘 것

- 실습 폴더는 `C:\py-practice`입니다(macOS/Linux는 `~/py-practice`). 이 레슨의 파일은 모두 이 폴더에 저장하고, 터미널도 이 폴더에서 엽니다.
- 예제 출력의 경로 구분자는 Windows의 역슬래시(`\`)입니다. macOS/Linux에서는 슬래시(`/`)로 찍히는 것 말고는 결과가 같습니다.
- 실행 명령은 `py 파일.py`(Windows) 또는 `python3 파일.py`(macOS/Linux)입니다. Windows에서 `python`으로 실행해도 됩니다.

::: danger 실제 다운로드 폴더에 바로 돌리지 마세요
이 레슨의 스크립트는 파일을 **옮기고 이름을 바꿉니다.** 반드시 아래에서 만드는 `downloads_sample` 같은 실습 폴더로 먼저 확인하고, 실제 폴더에 쓸 때는 `--dry-run`으로 결과를 미리 본 뒤에 실행하세요. 중요한 폴더라면 먼저 복사본을 만들어 두는 것이 가장 안전합니다.
:::

## 비유로 이해하기

파일 정리 스크립트는 **택배 분류 센터**와 같습니다.

- 컨베이어 벨트에 상자(파일)가 하나씩 올라옵니다. 직원은 먼저 **송장(확장자)** 을 보고 "이건 이미지 칸, 이건 문서 칸"으로 보냅니다.
- 보내기 전에 상자에 **도착 날짜 스티커(날짜 접두어)** 를 붙입니다.
- 이미 같은 내용물이 들어온 상자가 있으면(중복) 버리지 않고 **확인 대기 칸(`_중복`)** 에 둡니다. 버리는 것은 사람이 나중에 결정합니다.
- 칸에 같은 송장 번호가 이미 있으면 **(1), (2)** 를 붙여 구별합니다. 덮어쓰면 앞 상자가 사라지기 때문입니다.
- 오늘 처음 온 신입 직원은 실제로 옮기기 전에 **"이 상자는 여기로 보낼 예정입니다"라고 목록만 읽어 보는 연습(dry-run)** 을 합니다.
- 모든 처리는 **작업 일지(로그)** 에 적습니다. 무엇이 어디로 갔는지 나중에 찾을 수 있어야 하니까요.

## 개념 설명

### 전체 흐름

```mermaid
flowchart TD
  start["시작: 폴더 경로와 옵션 받기<br/>(argparse)"] --> list["파일 목록을 리스트로 확정<br/>(오래된 순으로 정렬)"]
  list --> loop{"남은 파일이 있나?"}
  loop -->|"예"| hash["내용 지문 구하기<br/>(hashlib)"]
  hash --> dup{"같은 지문을<br/>본 적 있나?"}
  dup -->|"예"| d1["옮길 곳: _중복"]
  dup -->|"아니오"| d2["옮길 곳: 확장자별 폴더"]
  d1 --> name["날짜 붙인 새 이름<br/>이름 겹치면 (1) 붙이기"]
  d2 --> name
  name --> dry{"dry-run인가?"}
  dry -->|"예"| log1["로그에 '미리보기'만 기록"]
  dry -->|"아니오"| move["폴더 만들고 옮기기<br/>(shutil.move) + 로그"]
  log1 --> loop
  move --> loop
  loop -->|"아니오"| done["요약 로그 남기고 끝"]
```

스크립트는 파일 하나마다 "지문 구하기 → 옮길 폴더 정하기 → 새 이름 정하기 → (미리보기면 기록만, 아니면 실제로 옮기기)"를 반복합니다. 이 흐름을 단계별로 작은 코드로 확인한 뒤 마지막에 한 파일로 합칩니다.

### 1단계: 실습 폴더를 코드로 만들기

실습할 때마다 진짜 파일을 손으로 만들면 번거롭고, 정리하고 나면 원래 모습이 사라집니다. 그래서 **샘플 폴더를 만드는 스크립트**를 먼저 둡니다. 이 스크립트를 다시 돌리면 언제든 처음 상태로 돌아갑니다.

```python
# make_sample.py
# 다운로드 폴더를 흉내 낸 실습용 폴더를 만듭니다.
import os
import shutil
from datetime import datetime
from pathlib import Path

BASE = Path("downloads_sample")

# (파일 이름, 내용, 수정 시각)
SAMPLES = [
    ("메뉴판.jpg", b"JPEG-menu", datetime(2026, 11, 3, 9, 15)),
    ("메뉴판 복사본.jpg", b"JPEG-menu", datetime(2026, 11, 4, 10, 0)),  # 내용이 같은 중복
    ("IMG_0012.PNG", b"PNG-latte", datetime(2026, 10, 28, 18, 30)),
    ("11월_매출.xlsx", b"XLSX-sales-nov", datetime(2026, 11, 28, 17, 5)),
    ("10월_매출.xlsx", b"XLSX-sales-oct", datetime(2026, 10, 31, 17, 40)),
    ("발주서.pdf", b"PDF-order", datetime(2026, 11, 12, 11, 20)),
    ("영수증.pdf", b"PDF-receipt", datetime(2026, 11, 12, 11, 20)),
    ("회의록.txt", "원두 공급처 변경 논의".encode("utf-8"), datetime(2026, 11, 20, 15, 0)),
    ("setup_pos.zip", b"ZIP-setup", datetime(2026, 9, 1, 8, 0)),
    ("직원명단.csv", "이름,역할\n김하나,바리스타\n".encode("utf-8"), datetime(2026, 11, 25, 9, 0)),
    ("README", b"no extension", datetime(2026, 8, 15, 12, 0)),
]


def main() -> None:
    if BASE.exists():
        shutil.rmtree(BASE)  # 실습을 처음부터 다시 하려고 지웁니다
    BASE.mkdir()
    for name, data, when in SAMPLES:
        path = BASE / name
        path.write_bytes(data)
        ts = when.timestamp()
        os.utime(path, (ts, ts))  # (접근 시각, 수정 시각)을 정해 둔 값으로 바꿉니다
    print(f"{BASE}에 파일 {len(SAMPLES)}개를 만들었습니다.")
    for p in sorted(BASE.iterdir()):
        print(" -", p.name)


if __name__ == "__main__":
    main()
```

```powershell
py make_sample.py
```

```text
downloads_sample에 파일 11개를 만들었습니다.
 - 10월_매출.xlsx
 - 11월_매출.xlsx
 - IMG_0012.PNG
 - README
 - setup_pos.zip
 - 메뉴판 복사본.jpg
 - 메뉴판.jpg
 - 발주서.pdf
 - 영수증.pdf
 - 직원명단.csv
 - 회의록.txt
```

- 진짜 사진이나 엑셀일 필요는 없습니다. 정리 스크립트는 **이름·확장자·수정 시각·내용(바이트)** 만 보기 때문에 짧은 바이트 문자열(`b"..."`)로 충분합니다.
- `os.utime(경로, (접근 시각, 수정 시각))`은 파일의 시각을 바꿉니다. 시각은 1970-01-01부터 흐른 초 수(타임스탬프)로 넘기므로 `datetime.timestamp()`로 바꿔 줍니다. 덕분에 날짜가 고정되어 이 문서와 똑같은 결과가 나옵니다.
- `메뉴판.jpg`와 `메뉴판 복사본.jpg`는 이름은 다르지만 **내용이 같은** 파일입니다. 중복 찾기를 확인하려고 일부러 넣었습니다.
- `README`처럼 확장자가 없는 파일도 넣었습니다. 실제 폴더에는 이런 파일이 꼭 있습니다.

::: danger shutil.rmtree는 휴지통을 거치지 않습니다
`shutil.rmtree(BASE)`는 폴더와 그 안의 모든 것을 **즉시, 영구히** 지웁니다. 여기서는 실습 폴더를 초기화하려고 썼습니다. `BASE` 값을 실수로 실제 폴더 경로로 바꾸면 그 폴더가 통째로 사라지니, 이 줄을 다른 곳에 복사해 쓰지 마세요.
:::

### 2단계: 파일 목록과 이름 조각 읽기

`Path.iterdir()`는 폴더 바로 아래 항목(파일과 폴더)을 하나씩 돌려줍니다. 각 항목은 `Path` 객체라서 이름을 조각내 읽을 수 있습니다.

```python
# step1_list.py
from pathlib import Path

folder = Path("downloads_sample")
for p in sorted(folder.iterdir()):
    kind = "폴더" if p.is_dir() else "파일"
    print(f"{kind}  name={p.name!r:22} stem={p.stem!r:18} suffix={p.suffix!r}")
```

```text
파일  name='10월_매출.xlsx'          stem='10월_매출'           suffix='.xlsx'
파일  name='11월_매출.xlsx'          stem='11월_매출'           suffix='.xlsx'
파일  name='IMG_0012.PNG'         stem='IMG_0012'         suffix='.PNG'
파일  name='README'               stem='README'           suffix=''
파일  name='setup_pos.zip'        stem='setup_pos'        suffix='.zip'
파일  name='메뉴판 복사본.jpg'          stem='메뉴판 복사본'          suffix='.jpg'
파일  name='메뉴판.jpg'              stem='메뉴판'              suffix='.jpg'
파일  name='발주서.pdf'              stem='발주서'              suffix='.pdf'
파일  name='영수증.pdf'              stem='영수증'              suffix='.pdf'
파일  name='직원명단.csv'             stem='직원명단'             suffix='.csv'
파일  name='회의록.txt'              stem='회의록'              suffix='.txt'
```

| 속성 | 뜻 | `메뉴판.jpg`의 값 |
|---|---|---|
| `name` | 파일 이름 전체 | `'메뉴판.jpg'` |
| `stem` | 확장자를 뺀 이름 | `'메뉴판'` |
| `suffix` | 마지막 점부터 끝까지(확장자) | `'.jpg'` |

- 한글은 화면에서 영문보다 넓게 보이기 때문에 `:22` 같은 폭 맞춤을 써도 열이 들쭉날쭉합니다. 글자 수로 폭을 세기 때문이며 오류가 아닙니다.
- `IMG_0012.PNG`의 확장자는 **대문자** `.PNG`입니다. 카메라나 휴대폰이 대문자로 저장하는 일이 많습니다. 비교할 때 `.lower()`로 소문자로 바꿔야 하는 이유입니다(자주 하는 실수 3번).
- `README`의 `suffix`는 빈 문자열 `''`입니다. 확장자 표에 없으면 "기타"로 보내게 만듭니다.
- `sorted()`로 감싼 이유는 `iterdir()`가 돌려주는 순서가 운영체제마다 다르기 때문입니다.

### 3단계: 수정 시각으로 날짜 이름 만들기

`Path.stat()`은 파일의 크기·시각 같은 정보를 돌려줍니다. 그중 `st_mtime`이 **마지막 수정 시각**입니다.

```python
# step2_mtime.py
from datetime import datetime
from pathlib import Path

p = Path("downloads_sample") / "메뉴판.jpg"
info = p.stat()
print("크기(바이트):", info.st_size)
print("수정 시각(숫자):", info.st_mtime)
mtime = datetime.fromtimestamp(info.st_mtime)
print("수정 시각(datetime):", mtime)
print("새 이름:", f"{mtime:%Y-%m-%d}_{p.name}")
```

```text
크기(바이트): 9
수정 시각(숫자): 1793664900.0
수정 시각(datetime): 2026-11-03 09:15:00
새 이름: 2026-11-03_메뉴판.jpg
```

- `st_mtime`은 타임스탬프(초)라서 사람이 읽기 어렵습니다. `datetime.fromtimestamp()`가 **내 PC의 시간대** 기준 날짜·시각으로 바꿉니다. 위 숫자 `1793664900.0`은 한국 시간(UTC+9)에서 실행한 값이라, 시간대가 다른 PC에서는 숫자가 다르게 나옵니다. 날짜 이름(`2026-11-03`)은 같습니다.
- f-string 안의 `:%Y-%m-%d`는 `strftime` 형식입니다. `%Y`는 네 자리 연도, `%m`은 두 자리 월, `%d`는 두 자리 일입니다.
- 왜 날짜를 **앞에** 붙일까요? 파일 탐색기에서 이름순으로 정렬하면 곧 날짜순이 되기 때문입니다. `YYYY-MM-DD` 순서로 써야 이 성질이 생깁니다(`11-03-2026`처럼 쓰면 깨집니다).

::: tip 생성 시각이 아니라 수정 시각을 쓰는 이유
Windows에는 "만든 날짜"도 있지만, 파일을 복사하면 만든 날짜가 복사한 시각으로 바뀝니다. 그리고 macOS/Linux에서는 만든 시각을 얻는 방법이 운영체제마다 다릅니다(`st_ctime`의 뜻이 Windows와 다릅니다). 그래서 어디서나 같은 뜻인 `st_mtime`을 씁니다.
:::

### 4단계: 내용 지문(해시)으로 중복 찾기

이름이 달라도 내용이 같으면 같은 파일입니다. 파일 두 개를 바이트 단위로 직접 비교해도 되지만, 파일이 많으면 모든 쌍을 비교해야 해서 느립니다. 대신 각 파일의 **해시(hash, 내용을 요약한 지문 문자열)** 를 한 번씩 구해 비교합니다. 내용이 1바이트만 달라도 지문이 완전히 달라집니다.

```python
# step3_hash.py
import hashlib
from pathlib import Path

folder = Path("downloads_sample")
for name in ["메뉴판.jpg", "메뉴판 복사본.jpg", "IMG_0012.PNG"]:
    data = (folder / name).read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    print(f"{name:14} {digest[:16]}...")
```

```text
메뉴판.jpg        b1f11771e1009c11...
메뉴판 복사본.jpg    b1f11771e1009c11...
IMG_0012.PNG   cf842bfa155bf511...
```

- `hashlib.sha256(바이트)`는 SHA-256 알고리즘으로 지문을 만들고, `.hexdigest()`는 그것을 64글자 16진수 문자열로 돌려줍니다. 여기서는 앞 16글자만 찍었습니다.
- 첫 두 파일의 지문이 같으므로 내용이 같다고 판단합니다.
- `read_bytes()`는 파일 전체를 메모리에 올립니다. 몇 GB짜리 동영상이면 곤란하므로 완성 코드에서는 **조금씩(64KB) 읽어 지문을 이어 붙이는** 방식을 씁니다. 결과는 같습니다.

지문을 "본 적 있는 목록"과 비교하는 데는 딕셔너리가 알맞습니다. 키는 지문, 값은 처음 본 파일입니다.

```python
seen: dict[str, Path] = {}  # 지문 → 처음 본 파일
if digest in seen:
    ...  # 중복: seen[digest]와 내용이 같음
else:
    seen[digest] = src
```

### 5단계: 이름 충돌 피하기

내용은 다른데 **새 이름이 겹치는** 경우도 있습니다. 같은 날 받은 `발주서.pdf`가 두 번째로 들어오면 둘 다 `2026-11-12_발주서.pdf`가 됩니다. 이때 덮어쓰지 않고 Windows 탐색기처럼 ` (1)`, ` (2)`를 붙입니다.

```python
def unique_path(target: Path) -> Path:
    """같은 이름이 이미 있으면 ' (1)', ' (2)'를 붙여 비어 있는 이름을 찾습니다."""
    if not target.exists():
        return target
    n = 1
    while True:
        candidate = target.with_name(f"{target.stem} ({n}){target.suffix}")
        if not candidate.exists():
            return candidate
        n += 1
```

`with_name()`은 폴더는 그대로 두고 이름만 바꾼 새 `Path`를 돌려줍니다. 실제 파일을 바꾸지는 않습니다. 이 함수가 동작하는 모습은 아래 "완성 코드" 뒤의 실행 결과에서 확인합니다.

### 6단계: 옮기기 — shutil.move와 Path.rename

파일을 옮기는 방법은 두 가지입니다.

| 방법 | 특징 |
|---|---|
| `Path.rename(새경로)` | 같은 드라이브 안에서만 동작. Windows에서는 대상이 있으면 `FileExistsError`, macOS/Linux에서는 **말없이 덮어씀** |
| `shutil.move(원본, 대상)` | 다른 드라이브로도 옮김(안에서 복사 후 삭제). 대상이 파일 경로면 운영체제에 따라 덮어쓸 수 있음 |

운영체제마다 덮어쓰기 동작이 달라서 위험합니다. 그래서 이 스크립트는 **옮기기 전에 `unique_path()`로 비어 있는 이름을 먼저 정하고**, 그 이름으로 `shutil.move`를 부릅니다. 덮어쓸 일이 처음부터 생기지 않게 하는 것입니다.

```python
dest_dir.mkdir(exist_ok=True)   # 폴더가 없으면 만들고, 있으면 그냥 넘어감
shutil.move(src, dest)
```

`mkdir(exist_ok=True)`를 빠뜨리면 대상 폴더가 없어서 실패합니다(자주 하는 실수 1번).

### 7단계: argparse로 옵션 받기와 dry-run

`argparse`는 명령줄 인수를 읽어 주는 표준 라이브러리입니다. `py organize.py downloads_sample --dry-run`처럼 실행하면 `folder`와 `dry_run` 값을 꺼내 줍니다.

```python
def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="폴더 안 파일을 종류별로 정리합니다.")
    parser.add_argument("folder", type=Path, help="정리할 폴더")
    parser.add_argument("-n", "--dry-run", action="store_true",
                        help="실제로 옮기지 않고 무엇을 할지 보여 줍니다")
    return parser.parse_args(argv)
```

- `"folder"`처럼 앞에 `-`가 없으면 **위치 인수**(반드시 줘야 하는 값)입니다. `type=Path`를 주면 문자열을 `Path`로 바꿔 줍니다.
- `"-n", "--dry-run"`은 **선택 옵션**입니다. `action="store_true"`는 "옵션이 있으면 `True`, 없으면 `False`"라는 뜻입니다. 옵션 이름의 `-`는 속성 이름에서 `_`로 바뀌어 `args.dry_run`이 됩니다.
- `argv`를 매개변수로 받아 두면 테스트에서 `main(["폴더", "-n"])`처럼 직접 넣어 볼 수 있습니다. 넘기지 않으면(`None`) 실제 명령줄(`sys.argv`)을 읽습니다.
- `help=` 문구는 `--help`를 주면 자동으로 정리되어 나옵니다.

**dry-run(드라이 런, 마른 연습)** 은 "실제로는 아무것도 바꾸지 않고, 할 일만 보여 주는" 실행입니다. 파일을 옮기거나 지우는 스크립트에는 꼭 넣는 습관을 들이세요. 처음 보는 폴더에 돌리기 전에 결과를 눈으로 확인할 수 있습니다.

### 8단계: logging으로 기록 남기기

`print`는 화면에만 찍히고 사라집니다. `logging`을 쓰면 **화면과 파일에 동시에**, 형식을 다르게 남길 수 있습니다.

```python
def setup_logging(log_file: Path) -> None:
    """화면에는 간단히, 파일에는 시각까지 남깁니다."""
    logger.setLevel(logging.INFO)
    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(logging.Formatter("%(levelname)-7s %(message)s"))
    file = logging.FileHandler(log_file, encoding="utf-8")
    file.setFormatter(logging.Formatter("%(asctime)s %(levelname)-7s %(message)s"))
    logger.addHandler(console)
    logger.addHandler(file)
```

- **핸들러(handler)** 는 로그를 "어디로 보낼지" 정하는 부품입니다. `StreamHandler`는 화면으로, `FileHandler`는 파일로 보냅니다.
- **포매터(formatter)** 는 한 줄의 모양을 정합니다. 파일에는 `%(asctime)s`(시각)를 넣어 언제 무엇을 했는지 남깁니다.
- `FileHandler`에 `encoding="utf-8"`을 꼭 줍니다. 빠뜨리면 Windows에서 한글 파일 이름이 깨질 수 있습니다.
- 로그 메시지는 `logger.info("%s → %s", a, b)`처럼 자리 표시와 값을 따로 넘깁니다. 로그 수준 때문에 출력하지 않을 메시지는 문자열을 만들지 않아도 되기 때문입니다(Part 5 logging 레슨에서 다뤘습니다).

### 완성 코드

지금까지의 조각을 한 파일로 합칩니다.

```python
# organize.py
# 폴더 안 파일을 종류별 하위 폴더로 옮기고, 이름 앞에 수정 날짜를 붙입니다.
import argparse
import hashlib
import logging
import shutil
import sys
from datetime import datetime
from pathlib import Path

# 확장자(소문자) → 옮길 폴더 이름
CATEGORIES = {
    ".jpg": "이미지", ".jpeg": "이미지", ".png": "이미지", ".gif": "이미지",
    ".xlsx": "문서", ".xls": "문서", ".csv": "문서", ".pdf": "문서", ".txt": "문서",
    ".zip": "압축", ".7z": "압축",
}
OTHER = "기타"
DUPLICATE = "_중복"

logger = logging.getLogger("organize")


def setup_logging(log_file: Path) -> None:
    """화면에는 간단히, 파일에는 시각까지 남깁니다."""
    logger.setLevel(logging.INFO)
    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(logging.Formatter("%(levelname)-7s %(message)s"))
    file = logging.FileHandler(log_file, encoding="utf-8")
    file.setFormatter(logging.Formatter("%(asctime)s %(levelname)-7s %(message)s"))
    logger.addHandler(console)
    logger.addHandler(file)


def file_hash(path: Path) -> str:
    """내용이 같은지 비교하려고 SHA-256 지문을 구합니다."""
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def dated_name(path: Path) -> str:
    """수정 날짜를 이름 앞에 붙입니다. 예: 2026-11-03_메뉴판.jpg"""
    mtime = datetime.fromtimestamp(path.stat().st_mtime)
    return f"{mtime:%Y-%m-%d}_{path.name}"


def unique_path(target: Path) -> Path:
    """같은 이름이 이미 있으면 ' (1)', ' (2)'를 붙여 비어 있는 이름을 찾습니다."""
    if not target.exists():
        return target
    n = 1
    while True:
        candidate = target.with_name(f"{target.stem} ({n}){target.suffix}")
        if not candidate.exists():
            return candidate
        n += 1


def organize(folder: Path, dry_run: bool) -> dict[str, int]:
    counts = {"moved": 0, "duplicate": 0, "skipped": 0}
    seen: dict[str, Path] = {}  # 지문 → 처음 본 파일
    # 옮기는 도중에 폴더 내용이 바뀌므로, 먼저 목록을 리스트로 확정합니다.
    # 오래된 파일부터 처리해야 중복일 때 "먼저 받은 파일"이 원본으로 남습니다.
    files = sorted(
        (p for p in folder.iterdir() if p.is_file()),
        key=lambda p: (p.stat().st_mtime, p.name),
    )
    for src in files:
        if src.name == "organize.log":
            counts["skipped"] += 1
            continue
        digest = file_hash(src)
        if digest in seen:
            dest_dir = folder / DUPLICATE
            reason = f"중복({seen[digest].name}와 내용 같음)"
            counts["duplicate"] += 1
        else:
            seen[digest] = src
            dest_dir = folder / CATEGORIES.get(src.suffix.lower(), OTHER)
            reason = "이동"
            counts["moved"] += 1
        dest = unique_path(dest_dir / dated_name(src))
        rel = dest.relative_to(folder)
        if dry_run:
            logger.info("[미리보기] %s: %s → %s", reason, src.name, rel)
            continue
        dest_dir.mkdir(exist_ok=True)
        shutil.move(src, dest)
        logger.info("%s: %s → %s", reason, src.name, rel)
    return counts


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="폴더 안 파일을 종류별로 정리합니다.")
    parser.add_argument("folder", type=Path, help="정리할 폴더")
    parser.add_argument("-n", "--dry-run", action="store_true",
                        help="실제로 옮기지 않고 무엇을 할지 보여 줍니다")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    folder: Path = args.folder
    if not folder.is_dir():
        print(f"폴더가 없습니다: {folder}", file=sys.stderr)
        return 1
    setup_logging(folder / "organize.log")
    logger.info("시작: %s (dry-run=%s)", folder, args.dry_run)
    counts = organize(folder, args.dry_run)
    logger.info("끝: 이동 %(moved)d개, 중복 %(duplicate)d개, 건너뜀 %(skipped)d개", counts)
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

코드에서 짚어 둘 곳입니다.

- **목록을 먼저 확정합니다.** `sorted(...)`가 `iterdir()` 결과를 리스트로 만든 뒤에 옮기기 시작합니다. 폴더를 훑는 도중에 파일을 옮기면(새 하위 폴더가 생기는 등) 훑는 결과가 흔들릴 수 있기 때문입니다.
- **오래된 파일부터** 처리합니다. 정렬 키가 `(수정 시각, 이름)`이라 중복일 때 먼저 받은 `메뉴판.jpg`가 원본으로 남고, 나중의 `메뉴판 복사본.jpg`가 `_중복`으로 갑니다. 이름순으로 정렬하면 공백 한 칸이 점(`.`)보다 앞이라 복사본이 원본 취급을 받습니다.
- **중복은 지우지 않고 옮깁니다.** 지문이 같아도 사람이 한 번 보고 지우는 것이 안전합니다.
- `organize.log`는 스크립트가 만든 로그 파일이므로 건너뜁니다. 로그 파일은 정리 대상 폴더 안에 생기고, dry-run일 때도 기록됩니다.
- `main()`은 성공하면 0, 실패하면 1을 돌려주고 `sys.exit()`에 넘깁니다. 이 숫자는 **종료 코드**로, 다른 프로그램(배치 파일, 작업 스케줄러)이 성공 여부를 판단할 때 씁니다.
- 마지막 요약 로그는 딕셔너리 하나를 넘기고 `%(moved)d`처럼 키 이름으로 꺼내는 형식을 썼습니다.

### 실행 결과

먼저 도움말을 봅니다. `argparse`가 자동으로 만들어 줍니다.

```powershell
py organize.py --help
```

```text
usage: organize.py [-h] [-n] folder

폴더 안 파일을 종류별로 정리합니다.

positional arguments:
  folder         정리할 폴더

options:
  -h, --help     show this help message and exit
  -n, --dry-run  실제로 옮기지 않고 무엇을 할지 보여 줍니다
```

샘플 폴더를 새로 만들고 **미리보기**부터 실행합니다.

```powershell
py make_sample.py
py organize.py downloads_sample --dry-run
```

```text
INFO    시작: downloads_sample (dry-run=True)
INFO    [미리보기] 이동: README → 기타\2026-08-15_README
INFO    [미리보기] 이동: setup_pos.zip → 압축\2026-09-01_setup_pos.zip
INFO    [미리보기] 이동: IMG_0012.PNG → 이미지\2026-10-28_IMG_0012.PNG
INFO    [미리보기] 이동: 10월_매출.xlsx → 문서\2026-10-31_10월_매출.xlsx
INFO    [미리보기] 이동: 메뉴판.jpg → 이미지\2026-11-03_메뉴판.jpg
INFO    [미리보기] 중복(메뉴판.jpg와 내용 같음): 메뉴판 복사본.jpg → _중복\2026-11-04_메뉴판 복사본.jpg
INFO    [미리보기] 이동: 발주서.pdf → 문서\2026-11-12_발주서.pdf
INFO    [미리보기] 이동: 영수증.pdf → 문서\2026-11-12_영수증.pdf
INFO    [미리보기] 이동: 회의록.txt → 문서\2026-11-20_회의록.txt
INFO    [미리보기] 이동: 직원명단.csv → 문서\2026-11-25_직원명단.csv
INFO    [미리보기] 이동: 11월_매출.xlsx → 문서\2026-11-28_11월_매출.xlsx
INFO    끝: 이동 10개, 중복 1개, 건너뜀 1개
```

미리보기 뒤에 폴더를 보면 파일은 그대로이고 `organize.log`만 생겼습니다. "건너뜀 1개"가 바로 이 로그 파일입니다(로그 파일을 먼저 만든 뒤 목록을 읽기 때문입니다).

결과가 마음에 들면 `--dry-run` 없이 실제로 실행합니다.

```powershell
py organize.py downloads_sample
```

```text
INFO    시작: downloads_sample (dry-run=False)
INFO    이동: README → 기타\2026-08-15_README
INFO    이동: setup_pos.zip → 압축\2026-09-01_setup_pos.zip
INFO    이동: IMG_0012.PNG → 이미지\2026-10-28_IMG_0012.PNG
INFO    이동: 10월_매출.xlsx → 문서\2026-10-31_10월_매출.xlsx
INFO    이동: 메뉴판.jpg → 이미지\2026-11-03_메뉴판.jpg
INFO    중복(메뉴판.jpg와 내용 같음): 메뉴판 복사본.jpg → _중복\2026-11-04_메뉴판 복사본.jpg
INFO    이동: 발주서.pdf → 문서\2026-11-12_발주서.pdf
INFO    이동: 영수증.pdf → 문서\2026-11-12_영수증.pdf
INFO    이동: 회의록.txt → 문서\2026-11-20_회의록.txt
INFO    이동: 직원명단.csv → 문서\2026-11-25_직원명단.csv
INFO    이동: 11월_매출.xlsx → 문서\2026-11-28_11월_매출.xlsx
INFO    끝: 이동 10개, 중복 1개, 건너뜀 1개
```

정리된 폴더의 모습입니다.

```text
downloads_sample
├─ _중복
│   └─ 2026-11-04_메뉴판 복사본.jpg
├─ 기타
│   └─ 2026-08-15_README
├─ 문서
│   ├─ 2026-10-31_10월_매출.xlsx
│   ├─ 2026-11-12_발주서.pdf
│   ├─ 2026-11-12_영수증.pdf
│   ├─ 2026-11-20_회의록.txt
│   ├─ 2026-11-25_직원명단.csv
│   └─ 2026-11-28_11월_매출.xlsx
├─ 압축
│   └─ 2026-09-01_setup_pos.zip
├─ 이미지
│   ├─ 2026-10-28_IMG_0012.PNG
│   └─ 2026-11-03_메뉴판.jpg
└─ organize.log
```

`organize.log`에는 화면과 같은 내용이 시각과 함께 쌓입니다. 아래는 샘플 폴더를 새로 만들고 바로 실행했을 때의 로그이며, 시각은 실행할 때마다 달라집니다.

```text
2026-11-30 21:37:57,322 INFO    시작: downloads_sample (dry-run=False)
2026-11-30 21:37:57,333 INFO    이동: README → 기타\2026-08-15_README
...
2026-11-30 21:37:57,458 INFO    끝: 이동 10개, 중복 1개, 건너뜀 1개
```

(로그는 앞뒤 몇 줄만 남기고 `...`로 줄였습니다.)

같은 폴더에 다시 돌리면 어떻게 될까요? 하위 폴더는 `is_file()`에서 걸러지므로 아무것도 옮기지 않습니다. 여러 번 돌려도 결과가 망가지지 않는 성질을 **멱등성(idempotency)** 이라고 부르며, 자동화 스크립트가 갖춰야 할 중요한 성질입니다.

```text
INFO    시작: downloads_sample (dry-run=False)
INFO    끝: 이동 0개, 중복 0개, 건너뜀 1개
```

**이름 충돌 확인.** 정리가 끝난 뒤, 같은 날짜에 내용이 다른 `발주서.pdf`가 또 들어온 상황을 만들어 봅니다.

```python
# add_more.py
# 정리한 뒤에 같은 이름·같은 날짜인데 내용이 다른 파일이 또 들어온 상황을 만듭니다.
import os
from datetime import datetime
from pathlib import Path

path = Path("downloads_sample") / "발주서.pdf"
path.write_bytes(b"PDF-order-v2")  # 내용이 다릅니다
ts = datetime(2026, 11, 12, 16, 0).timestamp()
os.utime(path, (ts, ts))
print("추가:", path)
```

```powershell
py add_more.py
py organize.py downloads_sample
```

```text
추가: downloads_sample\발주서.pdf
INFO    시작: downloads_sample (dry-run=False)
INFO    이동: 발주서.pdf → 문서\2026-11-12_발주서 (1).pdf
INFO    끝: 이동 1개, 중복 0개, 건너뜀 1개
```

앞서 옮긴 `2026-11-12_발주서.pdf`를 덮어쓰지 않고 `2026-11-12_발주서 (1).pdf`로 들어갔습니다.

**폴더가 없을 때.** 잘못된 경로를 주면 메시지를 표준 오류로 찍고 종료 코드 1로 끝납니다.

```powershell
py organize.py nowhere
echo $LASTEXITCODE
```

```text
폴더가 없습니다: nowhere
1
```

macOS/Linux의 bash에서는 종료 코드를 `echo $?`로 확인합니다.

### 작업 스케줄러에 걸기(참고)

매일 자동으로 돌리고 싶다면 Windows의 "작업 스케줄러"나 macOS/Linux의 `cron`에 `py C:\py-practice\organize.py C:\경로\Downloads` 같은 명령을 등록합니다. 자동 실행은 결과를 실시간으로 보지 못하므로 **로그 파일이 유일한 기록**이 됩니다. 이 레슨에서는 등록 화면까지는 다루지 않습니다.

## 자주 하는 실수

### 실수 1. 대상 폴더를 만들지 않고 옮긴다

```python
# mistake1.py
import shutil
from pathlib import Path

src = Path("downloads_sample") / "메뉴판.jpg"
shutil.move(src, Path("downloads_sample") / "이미지" / src.name)
```

```text
Traceback (most recent call last):
  File "C:\...\Python313\Lib\shutil.py", line 856, in move
    os.rename(src, real_dst)
    ~~~~~~~~~^^^^^^^^^^^^^^^
FileNotFoundError: [WinError 3] 지정된 경로를 찾을 수 없습니다: 'downloads_sample\\메뉴판.jpg' -> 'downloads_sample\\이미지\\메뉴판.jpg'

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "C:\py-practice\mistake1.py", line 6, in <module>
    shutil.move(src, Path("downloads_sample") / "이미지" / src.name)
    ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\...\Python313\Lib\shutil.py", line 876, in move
    copy_function(src, real_dst)
    ~~~~~~~~~~~~~^^^^^^^^^^^^^^^
  File "C:\...\Python313\Lib\shutil.py", line 453, in copy2
    _winapi.CopyFile2(src_, dst_, flags)
    ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^
FileNotFoundError: [WinError 3] 지정된 경로를 찾을 수 없습니다
```

(Python 설치 경로는 `C:\...`로 줄여 적었습니다.)

- **원인**: `이미지` 폴더가 아직 없습니다. `shutil.move`는 먼저 `os.rename`을 시도하고, 실패하자 복사로 다시 시도했지만 역시 실패해 예외가 두 번 연결되어 나왔습니다. "원본 파일이 없다"는 뜻이 아니라 "**대상 경로**가 없다"는 뜻입니다.
- **해결**: 옮기기 직전에 `dest_dir.mkdir(exist_ok=True)`를 부릅니다. 여러 단계 폴더라면 `mkdir(parents=True, exist_ok=True)`를 씁니다.

### 실수 2. 같은 이름이 있는 곳으로 rename 한다

```python
# mistake2.py
from pathlib import Path

folder = Path("downloads_sample")
(folder / "이미지").mkdir(exist_ok=True)
(folder / "이미지" / "메뉴판.jpg").write_bytes(b"old")
(folder / "메뉴판.jpg").rename(folder / "이미지" / "메뉴판.jpg")
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake2.py", line 7, in <module>
    (folder / "메뉴판.jpg").rename(folder / "이미지" / "메뉴판.jpg")
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\...\Python313\Lib\pathlib\_local.py", line 767, in rename
    os.rename(self, target)
    ~~~~~~~~~^^^^^^^^^^^^^^
FileExistsError: [WinError 183] 파일이 이미 있으므로 만들 수 없습니다: 'downloads_sample\\메뉴판.jpg' -> 'downloads_sample\\이미지\\메뉴판.jpg'
```

- **원인**: Windows의 `rename`은 대상 파일이 있으면 거부합니다. 반대로 **macOS/Linux에서는 오류 없이 덮어씁니다.** 같은 코드가 운영체제에 따라 "실패" 또는 "조용한 데이터 손실"이 됩니다. 이쪽이 더 무섭습니다.
- **해결**: 옮기기 전에 `unique_path()`처럼 비어 있는 이름을 먼저 찾습니다. 일부러 덮어쓰려는 경우에만 `Path.replace()`를 씁니다(모든 운영체제에서 덮어씀).

::: danger 덮어쓰기는 되돌릴 수 없습니다
`replace()`나 macOS/Linux의 `rename()`으로 덮어쓴 파일은 휴지통에도 남지 않습니다. 파일을 옮기는 코드를 짤 때는 "대상에 이미 무엇이 있으면?"을 항상 먼저 생각하세요.
:::

### 실수 3. 확장자 대소문자를 구별하지 않는다

```python
# mistake3.py
from pathlib import Path

CATEGORIES = {".jpg": "이미지", ".png": "이미지"}
for p in sorted(Path("downloads_sample").iterdir()):
    if p.is_file():
        print(f"{p.name:16} → {CATEGORIES.get(p.suffix, '기타')}")
```

```text
10월_매출.xlsx      → 기타
11월_매출.xlsx      → 기타
IMG_0012.PNG     → 기타
README           → 기타
```

(앞 네 줄만 옮겼습니다.)

- **원인**: 오류는 나지 않지만 `IMG_0012.PNG`가 "기타"로 갑니다. 딕셔너리 키는 `.png`(소문자)인데 파일의 확장자는 `.PNG`(대문자)입니다. 오류가 없어서 더 늦게 발견되는 종류의 실수입니다.
- **해결**: `p.suffix.lower()`로 소문자로 바꾼 뒤 찾습니다. 딕셔너리 키도 모두 소문자로 통일합니다.

### 실수 4. 정리된 뒤의 폴더 구조를 가정하고 읽는다

```python
# mistake4.py
from pathlib import Path

target = Path("downloads_sample") / "문서"
for p in target.iterdir():
    print(p)
```

```text
Traceback (most recent call last):
  File "C:\py-practice\mistake4.py", line 5, in <module>
    for p in target.iterdir():
             ~~~~~~~~~~~~~~^^
  File "C:\...\Python313\Lib\pathlib\_local.py", line 575, in iterdir
    with os.scandir(root_dir) as scandir_it:
         ~~~~~~~~~~^^^^^^^^^^
FileNotFoundError: [WinError 3] 지정된 경로를 찾을 수 없습니다: 'downloads_sample\\문서'
```

- **원인**: `make_sample.py`로 폴더를 새로 만든 직후라 `문서` 폴더가 아직 없습니다. `iterdir()`는 없는 폴더에서 바로 실패합니다.
- **해결**: 읽기 전에 `if target.is_dir():`로 확인하거나, `try`/`except FileNotFoundError`로 감쌉니다. 사용자에게 받은 경로는 `main()`처럼 맨 앞에서 한 번 검사하는 습관을 들입니다.

### 실수 5. 실제 폴더에 dry-run 없이 바로 돌린다

이것은 트레이스백이 없는 실수입니다. 분류 표에 빠진 확장자가 있거나 경로를 잘못 주면, 스크립트는 **성공적으로** 엉뚱한 곳에 파일을 옮깁니다. 해결은 단순합니다.

1. 실습 폴더(`downloads_sample`)로 먼저 확인합니다.
2. 실제 폴더에는 `--dry-run`으로 먼저 돌려 출력을 읽습니다.
3. 중요한 폴더면 복사본을 떠 둡니다.
4. 실행 후 로그 파일을 남겨 두어, 문제가 생기면 어디서 어디로 갔는지 추적합니다.

## 직접 해 보기

모든 문제는 `py make_sample.py`로 샘플 폴더를 새로 만든 상태에서 시작합니다.

### 문제 1 ⭐ 확장자별 개수 세기

`downloads_sample` 안 파일을 확장자(소문자)별로 세어 많은 순으로 출력하세요. 확장자가 없으면 `(없음)`으로 셉니다. Part 3의 `Counter`를 쓰면 짧아집니다.

::: details 정답 보기
```python
# ex1_count.py
from collections import Counter
from pathlib import Path

folder = Path("downloads_sample")
counter = Counter(
    (p.suffix.lower() or "(없음)") for p in folder.iterdir() if p.is_file()
)
for ext, n in counter.most_common():
    print(f"{ext:8} {n}개")
```

```text
.xlsx    2개
.jpg     2개
.pdf     2개
.png     1개
(없음)     1개
.zip     1개
.csv     1개
.txt     1개
```

`p.suffix.lower() or "(없음)"`은 확장자가 빈 문자열(거짓)이면 `"(없음)"`을 씁니다. 개수가 같은 항목끼리는 처음 센 순서대로 나옵니다.
:::

### 문제 2 ⭐⭐ 월별 폴더 이름 만들기

확장자 대신 **수정 월**(`2026-11`)로 폴더를 나누고 싶습니다. 파일 경로를 받아 `"2026-11"` 같은 문자열을 돌려주는 `month_folder(path)` 함수를 만들고, 샘플 폴더의 모든 파일에 대해 "파일 이름 → 월 폴더"를 오래된 순으로 출력하세요.

::: details 정답 보기
```python
# ex2_month.py
from datetime import datetime
from pathlib import Path


def month_folder(path: Path) -> str:
    """수정 시각으로 '2026-11' 같은 폴더 이름을 만듭니다."""
    return f"{datetime.fromtimestamp(path.stat().st_mtime):%Y-%m}"


folder = Path("downloads_sample")
for p in sorted(folder.iterdir(), key=lambda p: p.stat().st_mtime):
    print(f"{p.name:16} → {month_folder(p)}")
```

```text
README           → 2026-08
setup_pos.zip    → 2026-09
IMG_0012.PNG     → 2026-10
10월_매출.xlsx      → 2026-10
메뉴판.jpg          → 2026-11
메뉴판 복사본.jpg      → 2026-11
발주서.pdf          → 2026-11
영수증.pdf          → 2026-11
회의록.txt          → 2026-11
직원명단.csv         → 2026-11
11월_매출.xlsx      → 2026-11
```

`organize.py`에서 `CATEGORIES.get(...)` 대신 `month_folder(src)`를 쓰면 월별 정리 스크립트가 됩니다.
:::

### 문제 3 ⭐⭐ 큰 파일 찾기 CLI

`argparse`로 폴더와 `--min-size`(바이트, 기본 10)를 받아, 하위 폴더까지 모두 뒤져(`rglob("*")`) 그 크기 이상인 파일을 큰 순으로 보여 주는 `ex3_large.py`를 만드세요. 마지막 줄에 개수를 찍습니다.

::: details 정답 보기
```python
# ex3_large.py
import argparse
from pathlib import Path

parser = argparse.ArgumentParser(description="큰 파일 찾기")
parser.add_argument("folder", type=Path)
parser.add_argument("--min-size", type=int, default=10, help="이 바이트 이상만 (기본 10)")
args = parser.parse_args()

found = [p for p in args.folder.rglob("*") if p.is_file() and p.stat().st_size >= args.min_size]
for p in sorted(found, key=lambda p: p.stat().st_size, reverse=True):
    print(f"{p.stat().st_size:5}  {p.relative_to(args.folder)}")
print(f"{len(found)}개")
```

```powershell
py ex3_large.py downloads_sample --min-size 12
```

```text
   37  직원명단.csv
   30  회의록.txt
   14  10월_매출.xlsx
   14  11월_매출.xlsx
   12  README
5개
```

`--min-size`처럼 `-`가 들어간 옵션은 `args.min_size`로 읽습니다. `type=int`를 주지 않으면 문자열로 들어와 크기 비교에서 `TypeError`가 납니다. 한글은 UTF-8에서 한 글자가 3바이트라 `회의록.txt`의 내용(한글 9자 + 공백 3개)이 30바이트입니다.
:::

### 문제 4 ⭐⭐⭐ 정리 되돌리기

`organize.py`로 정리한 폴더를 원래대로 되돌리는 `ex4_undo.py`를 만드세요.

- 하위 폴더의 파일을 모두 최상위로 옮기고, 이름 앞의 `YYYY-MM-DD_`를 정규식으로 지웁니다.
- 최상위에 같은 이름이 이미 있으면 건너뜁니다.
- 비게 된 하위 폴더는 지웁니다(비어 있을 때만).
- `--dry-run`을 주면 옮기지 않고 출력만 합니다.

::: details 정답 보기
```python
# ex4_undo.py
# organize.py가 정리한 폴더를 원래대로 되돌립니다(날짜 접두어 제거).
import re
import shutil
import sys
from pathlib import Path

PREFIX = re.compile(r"^\d{4}-\d{2}-\d{2}_")


def undo(folder: Path, dry_run: bool) -> None:
    for sub in sorted(p for p in folder.iterdir() if p.is_dir()):
        for src in sorted(sub.iterdir()):
            original = PREFIX.sub("", src.name)
            dest = folder / original
            if dest.exists():
                print(f"건너뜀(이미 있음): {dest.name}")
                continue
            print(f"{'[미리보기] ' if dry_run else ''}{src.relative_to(folder)} → {original}")
            if not dry_run:
                shutil.move(src, dest)
        if not dry_run and not any(sub.iterdir()):
            sub.rmdir()  # 빈 폴더만 지웁니다


if __name__ == "__main__":
    undo(Path(sys.argv[1]), dry_run="--dry-run" in sys.argv)
```

```powershell
py make_sample.py
py organize.py downloads_sample
py ex4_undo.py downloads_sample
```

```text
_중복\2026-11-04_메뉴판 복사본.jpg → 메뉴판 복사본.jpg
기타\2026-08-15_README → README
문서\2026-10-31_10월_매출.xlsx → 10월_매출.xlsx
문서\2026-11-12_발주서.pdf → 발주서.pdf
문서\2026-11-12_영수증.pdf → 영수증.pdf
문서\2026-11-20_회의록.txt → 회의록.txt
문서\2026-11-25_직원명단.csv → 직원명단.csv
문서\2026-11-28_11월_매출.xlsx → 11월_매출.xlsx
압축\2026-09-01_setup_pos.zip → setup_pos.zip
이미지\2026-10-28_IMG_0012.PNG → IMG_0012.PNG
이미지\2026-11-03_메뉴판.jpg → 메뉴판.jpg
```

(`organize.py`의 출력은 생략했습니다.) 실행 뒤 폴더에는 원래 파일 11개와 `organize.log`가 남고 하위 폴더는 사라집니다.

- `Path.rmdir()`은 **빈 폴더만** 지우고, 안에 무엇이 있으면 `OSError`를 냅니다. 그래서 `shutil.rmtree()`보다 안전합니다.
- 여기서는 짧게 쓰려고 `sys.argv`를 직접 봤지만, 실무에서는 `organize.py`처럼 `argparse`를 쓰는 편이 도움말과 오류 메시지가 생겨 좋습니다.
- 수정 시각은 옮겨도 그대로 유지되므로, 되돌린 뒤 다시 `organize.py`를 돌려도 같은 결과가 나옵니다.
:::

::: danger 되돌리기 스크립트도 파일을 옮깁니다
되돌리기 역시 파일 이동입니다. 실습 폴더에서만 돌리고, 실제 폴더라면 `--dry-run`으로 먼저 확인하세요.
:::

## 확인 퀴즈

**1.** `Path("IMG_0012.PNG").suffix`의 값과, 분류 표에서 찾기 전에 해야 할 일은 무엇인가요?

::: details 정답
값은 `'.PNG'`입니다. 분류 표의 키가 소문자이므로 `.lower()`로 `'.png'`로 바꾼 뒤 찾아야 합니다.
:::

**2.** 두 파일이 "내용이 같은지" 판단하려고 이 레슨에서 쓴 방법은 무엇이고, 이름을 비교하면 안 되는 이유는 무엇인가요?

::: details 정답
`hashlib.sha256`으로 내용의 지문(해시)을 구해 비교했습니다. 이름은 같은데 내용이 다를 수도 있고(같은 날 받은 두 발주서), 이름은 다른데 내용이 같을 수도 있기(`메뉴판 복사본.jpg`) 때문입니다.
:::

**3.** `argparse`에서 `parser.add_argument("-n", "--dry-run", action="store_true")`로 정의한 옵션은 코드에서 어떤 이름으로 읽고, 옵션을 주지 않으면 값이 무엇인가요?

::: details 정답
`args.dry_run`으로 읽습니다(`-`가 `_`로 바뀜). 옵션을 주지 않으면 `False`, 주면 `True`입니다.
:::

**4.** macOS/Linux에서 `Path.rename()`의 대상 경로에 파일이 이미 있으면 어떻게 되나요? 이 레슨의 스크립트는 이 문제를 어떻게 피하나요?

::: details 정답
오류 없이 덮어씁니다(Windows에서는 `FileExistsError`). 스크립트는 옮기기 전에 `unique_path()`로 비어 있는 이름을 찾아 ` (1)` 같은 번호를 붙이므로 덮어쓸 일이 생기지 않습니다.
:::

**5.** 같은 폴더에 `organize.py`를 두 번 돌려도 결과가 망가지지 않는 이유는 무엇인가요?

::: details 정답
`is_file()`로 최상위의 **파일만** 대상으로 삼기 때문에, 이미 하위 폴더로 옮겨진 파일은 다시 건드리지 않습니다. 여러 번 실행해도 결과가 같은 성질을 멱등성이라고 합니다.
:::

## 정리

- 실습용 데이터를 **코드로 만드는 스크립트**를 두면 언제든 처음 상태로 돌아가 다시 시험할 수 있습니다.
- `pathlib`의 `name`·`stem`·`suffix`·`stat().st_mtime`으로 분류와 이름 짓기에 필요한 정보를 얻습니다. 확장자는 `.lower()`로 통일합니다.
- 중복은 이름이 아니라 **내용의 해시**로 찾고, 지우지 말고 따로 모아 사람이 판단하게 합니다.
- 옮기기 전에 **비어 있는 이름을 먼저 정해** 덮어쓰기를 원천 차단합니다. `mkdir(exist_ok=True)`로 대상 폴더를 먼저 만듭니다.
- 파일을 바꾸는 스크립트에는 `--dry-run`과 **로그 파일**을 꼭 넣습니다.

## 다음 단계

파일을 옮기는 자동화를 해 봤으니, 이번에는 파일의 **내용**을 다룹니다. 다음 레슨 [업무 자동화 2: 엑셀(openpyxl)과 CSV 보고서](./02-excel-csv-report)에서는 한빛 카페의 판매 CSV를 읽어 서식이 갖춰진 엑셀 보고서를 만듭니다.
