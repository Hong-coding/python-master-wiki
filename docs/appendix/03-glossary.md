---
title: 용어 사전
---

# 용어 사전

이 위키에 나오는 용어를 **한글 용어는 가나다순**, **영문 약어·용어는 알파벳순**으로 정리했습니다. 각 용어의 "더 보기"는 그 용어를 자세히 다루는 레슨입니다. 페이지 내 찾기(Ctrl+F)로 한글이나 영어 어느 쪽으로든 찾을 수 있습니다.

## ㄱ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 가변 객체 | mutable object | 만든 뒤에 내용을 바꿀 수 있는 객체. 리스트·딕셔너리·집합 | [변경 가능성과 복사](../part3-collections/08-mutability-copy) |
| 가비지 컬렉션 | garbage collection | 더 이상 쓰지 않는 객체의 메모리를 자동으로 돌려받는 일 | — |
| 가상 환경 | virtual environment | 프로젝트마다 따로 쓰는 파이썬 패키지 설치 공간. 프로젝트끼리 버전이 섞이지 않게 함 | [pip와 가상 환경](../part5-modules/06-pip-venv) |
| 객체 | object | 값과 그 값으로 할 수 있는 동작(메서드)을 함께 가진 것. 파이썬에서는 숫자·문자열·함수까지 모두 객체 | [클래스와 인스턴스](../part6-oop/01-class-basics) |
| 객체지향 프로그래밍 | object-oriented programming, OOP | 데이터와 동작을 객체로 묶어 프로그램을 짜는 방식 | [Part 6](../part6-oop/) |
| 경로 | path | 파일·폴더의 위치. 절대 경로(`C:\py-practice\a.txt`)와 상대 경로(`data\a.txt`) | [pathlib](../part4-files-errors/04-pathlib) |
| 경쟁 상태 | race condition | 여러 작업의 실행 순서에 따라 결과가 달라지는 문제. 확인과 사용 사이에 상황이 바뀌는 것도 포함 | [threading](../part8-advanced/02-threading) |
| 구조적 패턴 매칭 | structural pattern matching | 값의 모양에 따라 갈래를 나누는 `match` 문(3.10+) | [match 문](../part2-flow/02-match) |
| 기본값 인수 | default argument | 호출할 때 생략하면 쓰이는 매개변수 값. 가변 객체를 기본값으로 쓰면 안 됨 | [인수 심화](../part2-flow/06-arguments) |
| 깊은 복사 | deep copy | 안에 든 객체까지 모두 새로 복사하는 것(`copy.deepcopy`) | [변경 가능성과 복사](../part3-collections/08-mutability-copy) |

## ㄴ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 내장 함수 | built-in function | import 없이 쓸 수 있는 함수(`print`, `len` 등) | [내장 함수 표](./02-builtins) |
| 네임스페이스 | namespace | 이름과 객체를 짝지어 둔 공간. 모듈·함수·클래스마다 따로 있음 | [스코프](../part2-flow/07-scope) |
| 논리 연산자 | logical operator | `and`, `or`, `not` | [연산자](../part1-basics/03-operators) |

## ㄷ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 덕 타이핑 | duck typing | 타입보다 "필요한 메서드가 있는가"로 판단하는 방식 | [추상 클래스와 Protocol](../part6-oop/07-abc-protocol) |
| 데코레이터 | decorator | 함수·클래스를 감싸 기능을 덧붙이는 함수. `@이름`으로 붙임 | [데코레이터](../part7-intermediate/02-decorator) |
| 동시성 | concurrency | 여러 작업을 번갈아 진행해 함께 처리하는 것 | [동시성 개념](../part8-advanced/01-concurrency-intro) |
| 들여쓰기 | indentation | 줄 앞의 공백. 파이썬은 들여쓰기로 블록을 구분하며 4칸이 표준 | [조건문](../part2-flow/01-if) |
| 디버거 | debugger | 프로그램을 한 줄씩 멈추며 변수를 보는 도구(pdb, VS Code) | [디버깅](../part9-tools/04-debugging) |
| 딕셔너리 | dictionary, dict | 키로 값을 찾는 자료구조 | [딕셔너리](../part3-collections/03-dict) |

## ㄹ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 라이브러리 | library | 다른 프로그램에서 가져다 쓰도록 만든 코드 묶음 | [표준 라이브러리 투어](../part5-modules/03-stdlib-tour) |
| 람다 | lambda | 이름 없는 한 줄 함수 `lambda x: x * 2` | [정렬](../part3-collections/06-sorting) |
| 런타임 | runtime | 프로그램이 실행되는 동안(또는 실행 환경) | — |
| 리스트 | list | 순서가 있고 바꿀 수 있는 자료구조 `[1, 2, 3]` | [리스트](../part3-collections/01-list) |
| 리터럴 | literal | 코드에 값을 직접 쓴 것. `42`, `"라테"`, `[1, 2]` | [자료형](../part1-basics/02-types) |
| 린터 | linter | 코드의 실수·스타일 문제를 찾아 주는 도구(ruff) | [ruff](../part9-tools/03-ruff) |

## ㅁ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 매개변수 | parameter | 함수를 정의할 때 받을 값의 이름. 호출할 때 넘기는 값은 "인수" | [함수 만들기](../part2-flow/05-functions) |
| 메모이제이션 | memoization | 계산 결과를 기억해 같은 계산을 다시 하지 않는 것(`lru_cache`) | [성능](../part11-master/02-performance) |
| 메서드 | method | 객체에 속한 함수. `"abc".upper()` | [메서드](../part6-oop/02-methods) |
| 모듈 | module | 파이썬 파일 하나. import로 가져다 씀 | [import와 모듈](../part5-modules/01-import) |
| 문자열 | string, str | 글자들의 나열. 따옴표로 씀 | [문자열 기초](../part1-basics/04-strings) |

## ㅂ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 바다코끼리 연산자 | walrus operator | 대입하면서 값을 쓰는 `:=`(3.8+) | [버전별 새 기능](../part11-master/04-version-features) |
| 바이트 | bytes | 0~255 숫자의 나열. 파일·네트워크의 원래 데이터 | [파일 읽기 · 쓰기](../part4-files-errors/03-file-io) |
| 바이트코드 | bytecode | 파이썬 소스를 실행하기 좋게 바꾼 중간 코드(`.pyc`) | [Python이란](../part0-start/01-what-is-python) |
| 반복 가능한 객체 | iterable | `for`로 돌 수 있는 객체. 리스트·문자열·딕셔너리·파일 등 | [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator) |
| 반환값 | return value | 함수가 `return`으로 돌려주는 값. 없으면 `None` | [함수 만들기](../part2-flow/05-functions) |
| 변수 | variable | 값에 붙여 두는 이름표 | [변수와 이름 짓기](../part1-basics/01-variables) |
| 불리언 | boolean, bool | 참(`True`)과 거짓(`False`) | [자료형](../part1-basics/02-types) |
| 불변 객체 | immutable object | 만든 뒤 바꿀 수 없는 객체. 숫자·문자열·튜플·frozenset | [변경 가능성과 복사](../part3-collections/08-mutability-copy) |
| 비동기 | asynchronous | 기다리는 동안 다른 일을 하는 방식(`async`/`await`) | [asyncio 기초](../part8-advanced/04-asyncio-basics) |
| 빅오 표기법 | Big-O notation | 데이터 양에 따라 시간이 늘어나는 정도를 나타내는 표기(O(1), O(n) 등) | [성능](../part11-master/02-performance) |

## ㅅ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 상속 | inheritance | 기존 클래스의 기능을 물려받아 새 클래스를 만드는 것 | [상속 · super · 합성](../part6-oop/03-inheritance) |
| 섀도잉 | shadowing | 같은 이름의 변수가 바깥 이름(내장 함수 등)을 가리는 것 | [파이썬다운 코드](../part11-master/01-pythonic) |
| 스레드 | thread | 한 프로세스 안에서 동시에 실행되는 흐름 | [threading](../part8-advanced/02-threading) |
| 스코프 | scope | 이름이 보이는 범위(지역·전역 등) | [스코프](../part2-flow/07-scope) |
| 슬라이싱 | slicing | 시퀀스의 일부를 잘라 내기 `s[1:4]` | [문자열 기초](../part1-basics/04-strings) |
| 시퀀스 | sequence | 순서가 있어 인덱스로 접근하는 자료형. 리스트·튜플·문자열·range | [리스트](../part3-collections/01-list) |

## ㅇ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 안티패턴 | anti-pattern | 흔히 쓰지만 문제를 일으키는 코드 패턴 | [파이썬다운 코드](../part11-master/01-pythonic) |
| 얕은 복사 | shallow copy | 바깥 상자만 새로 만들고 안의 객체는 공유하는 복사 | [변경 가능성과 복사](../part3-collections/08-mutability-copy) |
| 어노테이션 | annotation | 변수·매개변수·반환값에 붙이는 타입 정보 등의 표시 | [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| 언패킹 | unpacking | 묶인 값을 여러 변수에 나눠 담기 `a, b = (1, 2)` | [튜플과 언패킹](../part3-collections/02-tuple-unpacking) |
| 예약어 | keyword | 문법용으로 정해져 이름으로 쓸 수 없는 단어(`if`, `class` 등) | [변수와 이름 짓기](../part1-basics/01-variables) |
| 예외 | exception | 실행 중 생긴 오류를 나타내는 객체. `try`/`except`로 처리 | [예외 처리](../part4-files-errors/01-exceptions) |
| 오버플로 | overflow | 표현할 수 있는 범위를 넘는 것 | [오류 메시지 사전](../part11-master/03-error-dictionary) |
| 이스케이프 | escape | 특별한 글자를 역슬래시로 표현하기 `\n`, `\t` | [문자열 기초](../part1-basics/04-strings) |
| 이터레이터 | iterator | `next()`로 값을 하나씩 꺼내는 객체 | [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator) |
| 인덱스 | index | 시퀀스에서의 위치 번호. 0부터 셈 | [리스트](../part3-collections/01-list) |
| 인수 | argument | 함수를 호출할 때 넘기는 값 | [인수 심화](../part2-flow/06-arguments) |
| 인스턴스 | instance | 클래스로 만든 실제 객체 | [클래스와 인스턴스](../part6-oop/01-class-basics) |
| 인코딩 | encoding | 글자를 바이트로 바꾸는 규칙(UTF-8, CP949 등) | [파일 읽기 · 쓰기](../part4-files-errors/03-file-io) |
| 인터프리터 | interpreter | 소스 코드를 읽어 바로 실행하는 프로그램(`python`) | [Python이란](../part0-start/01-what-is-python) |

## ㅈ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 자료형 | data type | 값의 종류. int·float·str·bool·None 등 | [자료형](../part1-basics/02-types) |
| 재귀 | recursion | 함수가 자기 자신을 부르는 것 | [오류 메시지 사전](../part11-master/03-error-dictionary) |
| 전역 변수 | global variable | 모듈 최상위에서 만든 변수 | [스코프](../part2-flow/07-scope) |
| 정규식 | regular expression | 문자열 패턴을 표현하는 작은 언어(`re` 모듈) | [정규식 기초](../part5-modules/04-re-basics) |
| 제너레이터 | generator | `yield`로 값을 하나씩 만들어 내는 함수(또는 표현식) | [이터레이터와 제너레이터](../part7-intermediate/01-iterator-generator) |
| 조건 표현식 | conditional expression | `값1 if 조건 else 값2` | [조건문](../part2-flow/01-if) |
| 주석 | comment | `#` 뒤에 쓰는 설명. 실행되지 않음 | [첫 프로그램](../part0-start/05-first-program) |
| 지역 변수 | local variable | 함수 안에서 만든 변수. 함수 밖에서는 보이지 않음 | [스코프](../part2-flow/07-scope) |
| 집합 | set | 중복 없고 순서 없는 자료구조 | [집합](../part3-collections/04-set) |

## ㅊ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 추상 클래스 | abstract class | 직접 인스턴스를 만들지 않고 자식이 구현할 메서드를 정해 두는 클래스 | [추상 클래스와 Protocol](../part6-oop/07-abc-protocol) |

## ㅋ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 캡슐화 | encapsulation | 내부 데이터를 숨기고 정해진 방법으로만 다루게 하는 것 | [캡슐화와 property](../part6-oop/05-property) |
| 컨텍스트 매니저 | context manager | `with` 문에서 시작·정리 작업을 자동으로 해 주는 객체 | [컨텍스트 매니저와 with](../part7-intermediate/03-context-manager) |
| 컴프리헨션 | comprehension | `[x * 2 for x in xs]`처럼 반복으로 자료구조를 만드는 짧은 문법 | [컴프리헨션](../part3-collections/05-comprehension) |
| 클래스 | class | 객체를 만드는 설계도 | [클래스와 인스턴스](../part6-oop/01-class-basics) |
| 클로저 | closure | 바깥 함수의 변수를 기억하는 안쪽 함수 | [데코레이터](../part7-intermediate/02-decorator) |
| 키워드 인수 | keyword argument | `이름=값`으로 넘기는 인수 | [인수 심화](../part2-flow/06-arguments) |

## ㅌ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 타입 힌트 | type hint | 변수·함수에 기대하는 타입을 적는 것. 실행에는 영향 없음 | [타입 힌트와 mypy](../part7-intermediate/04-type-hints) |
| 터미널 | terminal | 명령을 글자로 입력하는 창(PowerShell, bash) | [첫 프로그램](../part0-start/05-first-program) |
| 테스트 | test | 코드가 기대대로 동작하는지 자동으로 확인하는 코드 | [pytest](../part9-tools/01-pytest) |
| 튜플 | tuple | 순서가 있고 바꿀 수 없는 자료구조 `(1, 2)` | [튜플과 언패킹](../part3-collections/02-tuple-unpacking) |
| 트레이스백 | traceback | 오류가 났을 때 출력되는 호출 경로와 오류 메시지 | [트레이스백 읽는 법](../part0-start/06-read-traceback) |

## ㅍ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 패키지 | package | 모듈 여러 개를 폴더로 묶은 것. 또는 pip로 설치하는 배포 단위 | [실행 진입점과 패키지 구조](../part5-modules/02-main-package) |
| 패킹 | packing | 여러 값을 하나로 묶는 것. `*args`, `**kwargs` | [인수 심화](../part2-flow/06-arguments) |
| 표준 라이브러리 | standard library | 파이썬을 설치하면 함께 오는 모듈 모음 | [표준 라이브러리 투어](../part5-modules/03-stdlib-tour) |
| 프로세스 | process | 실행 중인 프로그램 하나. 각자 메모리를 따로 가짐 | [multiprocessing](../part8-advanced/03-multiprocessing) |
| 프로파일러 | profiler | 함수마다 걸린 시간과 호출 횟수를 재는 도구(cProfile) | [성능](../part11-master/02-performance) |
| 픽스처 | fixture | 테스트에 필요한 준비물을 만들어 주는 pytest 기능 | [pytest 심화](../part9-tools/02-pytest-advanced) |

## ㅎ

| 용어 | 영문 | 뜻 | 더 보기 |
|---|---|---|---|
| 함수 | function | 이름을 붙여 둔 코드 묶음. 입력을 받아 결과를 돌려줌 | [함수 만들기](../part2-flow/05-functions) |
| 합성 | composition | 다른 객체를 속성으로 가져 기능을 조합하는 것("가지고 있다") | [상속 · super · 합성](../part6-oop/03-inheritance) |
| 해시 | hash | 값을 고정 길이 숫자로 요약한 것. 딕셔너리 키·집합 원소는 해시 가능해야 함 | [딕셔너리](../part3-collections/03-dict) |
| 환경 변수 | environment variable | 운영체제가 프로그램에 넘겨주는 설정 값. 비밀 값 전달에 씀(`os.environ`) | [표준 라이브러리 투어](../part5-modules/03-stdlib-tour) |

## 영문 약어 · 용어

| 용어 | 풀어 쓰면 | 뜻 | 더 보기 |
|---|---|---|---|
| API | Application Programming Interface | 프로그램끼리 기능을 주고받는 약속. 웹 API는 HTTP로 데이터를 주고받음 | [웹 요청](../part10-practice/03-http-api) |
| ASCII | American Standard Code for Information Interchange | 영문·숫자·기호 128자를 정한 오래된 문자 규칙 | [오류 메시지 사전](../part11-master/03-error-dictionary) |
| BOM | Byte Order Mark | 파일 맨 앞에 붙어 인코딩을 알려 주는 표시. 엑셀 UTF-8 CSV에 붙음(`utf-8-sig`) | [CSV](../part4-files-errors/05-csv) |
| CI | Continuous Integration | 코드를 올릴 때마다 테스트·검사를 자동 실행하는 것 | [다음 단계](../part11-master/06-next-steps) |
| CLI | Command-Line Interface | 터미널에서 명령으로 쓰는 프로그램 | [로그 분석 CLI 도구](../part10-practice/08-project-log-analyzer) |
| CP949 | Code Page 949 | 한국어 Windows의 기본 인코딩(EUC-KR 확장) | [파일 읽기 · 쓰기](../part4-files-errors/03-file-io) |
| CPU 위주 작업 | CPU-bound | 계산이 대부분인 작업. 멀티프로세싱이 알맞음 | [동시성 개념](../part8-advanced/01-concurrency-intro) |
| CPython | — | python.org에서 배포하는 공식 파이썬 구현(C로 작성) | [Python이란](../part0-start/01-what-is-python) |
| CSV | Comma-Separated Values | 쉼표로 칸을 나눈 표 형식 텍스트 파일 | [CSV](../part4-files-errors/05-csv) |
| dunder | double underscore | `__init__`처럼 밑줄 두 개로 둘러싼 특수 이름 | [특수 메서드](../part6-oop/04-dunder) |
| EAFP | Easier to Ask for Forgiveness than Permission | 일단 해 보고 실패하면 처리하는 방식 | [파이썬다운 코드](../part11-master/01-pythonic) |
| EOL | End-Of-Life | 지원 종료. 보안 수정도 받지 못하는 상태 | [버전별 새 기능](../part11-master/04-version-features) |
| f-string | formatted string literal | `f"{name}님"`처럼 값을 끼워 넣는 문자열 | [문자열 메서드와 f-string](../part1-basics/05-string-methods) |
| free-threaded | — | GIL 없이 동작하는 파이썬 빌드(3.13 실험, 3.14 정식 지원) | [multiprocessing과 free-threaded 빌드](../part8-advanced/03-multiprocessing) |
| GIL | Global Interpreter Lock | 한 번에 한 스레드만 파이썬 코드를 실행하게 하는 잠금 | [동시성 개념](../part8-advanced/01-concurrency-intro) |
| HTTP | HyperText Transfer Protocol | 웹에서 요청과 응답을 주고받는 규칙 | [웹 요청](../part10-practice/03-http-api) |
| I/O 위주 작업 | I/O-bound | 파일·네트워크 대기가 대부분인 작업. 스레드·asyncio가 알맞음 | [동시성 개념](../part8-advanced/01-concurrency-intro) |
| IDE | Integrated Development Environment | 편집·실행·디버깅을 함께 하는 개발 도구(VS Code 등) | [VS Code](../part0-start/03-vscode) |
| JIT | Just-In-Time compiler | 실행 중에 자주 쓰는 코드를 기계어로 바꿔 빠르게 하는 기술 | [성능](../part11-master/02-performance) |
| JSON | JavaScript Object Notation | 데이터를 주고받는 텍스트 형식. 키는 큰따옴표 | [JSON](../part4-files-errors/06-json) |
| LBYL | Look Before You Leap | 먼저 확인하고 하는 방식 | [파이썬다운 코드](../part11-master/01-pythonic) |
| LRU | Least Recently Used | 가장 오래 안 쓴 것부터 버리는 캐시 방식(`lru_cache`) | [성능](../part11-master/02-performance) |
| MRO | Method Resolution Order | 상속에서 메서드를 찾는 순서 | [상속 · super · 합성](../part6-oop/03-inheritance) |
| ORM | Object-Relational Mapping | DB 테이블을 객체로 다루게 해 주는 도구 | [다음 단계](../part11-master/06-next-steps) |
| PATH | — | 명령을 찾을 폴더 목록을 담은 환경 변수 | [설치](../part0-start/02-install) |
| PEP | Python Enhancement Proposal | 파이썬 기능·규칙 제안 문서. PEP 8은 스타일 가이드 | [PEP 8과 ruff](../part9-tools/03-ruff) |
| pip | — | 파이썬 패키지 설치 도구 | [pip와 가상 환경](../part5-modules/06-pip-venv) |
| PyPI | Python Package Index | 파이썬 패키지 공식 저장소(pypi.org) | [pip와 가상 환경](../part5-modules/06-pip-venv) |
| pyproject.toml | — | 프로젝트 정보·의존성·도구 설정을 적는 파일 | [패키징](../part9-tools/05-packaging) |
| REPL | Read-Eval-Print Loop | 한 줄씩 입력하면 바로 실행해 보여 주는 대화형 환경 | [REPL](../part0-start/04-repl) |
| robots.txt | — | 사이트가 크롤러에게 허용·금지 경로를 알리는 파일 | [다음 단계](../part11-master/06-next-steps) |
| SQL | Structured Query Language | 데이터베이스를 다루는 언어 | [다음 단계](../part11-master/06-next-steps) |
| t-string | template string literal | `t"..."`로 만드는 템플릿 문자열(3.14+) | [버전별 새 기능](../part11-master/04-version-features) |
| TOML | Tom's Obvious Minimal Language | 설정 파일 형식. `tomllib`로 읽음(3.11+) | [버전별 새 기능](../part11-master/04-version-features) |
| UTF-8 | Unicode Transformation Format 8-bit | 전 세계 글자를 표현하는 표준 인코딩. 3.15부터 파이썬 기본 | [파일 읽기 · 쓰기](../part4-files-errors/03-file-io) |
| uv | — | 빠른 파이썬 패키지·프로젝트 관리 도구 | [uv](../part5-modules/07-uv) |
| venv | virtual environment | 표준 라이브러리의 가상 환경 도구 `python -m venv` | [pip와 가상 환경](../part5-modules/06-pip-venv) |
