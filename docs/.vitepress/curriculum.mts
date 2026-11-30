// 학습 커리큘럼 단일 정의 파일
// 사이드바·목차·파트 소개 표·진도 체크리스트가 모두 이 파일을 기준으로 만들어지므로, 문서를 추가·이동할 때는 여기만 고칩니다.

export interface Lesson {
  /** 파일 이름(확장자 제외). 예: '01-what-is-python' */
  slug: string
  title: string
  /** 예상 학습 시간(분) */
  minutes: number
}

export interface Part {
  /** 폴더 이름. 예: 'part0-start' */
  dir: string
  no: number
  title: string
  /** 이 파트를 마치면 할 수 있게 되는 것 */
  goal: string
  level: '입문' | '초급' | '중급' | '고급' | '실전' | '마스터'
  lessons: Lesson[]
}


export const curriculum: Part[] = [
  {
    dir: 'part0-start',
    no: 0,
    title: '시작하기',
    goal: 'Python을 설치하고 VS Code와 REPL에서 첫 프로그램을 실행하며, 에러 메시지(트레이스백)를 읽고 어디가 틀렸는지 찾는다.',
    level: '입문',
    lessons: [
      { slug: '01-what-is-python', title: 'Python이란: 프로그램과 프로그래밍 언어', minutes: 25 },
      { slug: '02-install', title: '설치: python.org · winget · py 런처 · PATH', minutes: 45 },
      { slug: '03-vscode', title: 'VS Code 설치와 Python 확장', minutes: 35 },
      { slug: '04-repl', title: 'REPL: 한 줄씩 대화하며 실행하기', minutes: 30 },
      { slug: '05-first-program', title: '첫 프로그램: hello.py 만들고 실행하기', minutes: 35 },
      { slug: '06-read-traceback', title: '에러 메시지(트레이스백) 읽는 법', minutes: 40 },
    ],
  },
  {
    dir: 'part1-basics',
    no: 1,
    title: '기초 문법: 값과 문자열',
    goal: '변수에 숫자·문자열·불리언을 담아 계산하고, f-string으로 원하는 모양의 문장을 만들어 출력하며, 사용자 입력을 받아 처리한다.',
    level: '입문',
    lessons: [
      { slug: '01-variables', title: '변수와 이름 짓기', minutes: 35 },
      { slug: '02-types', title: '자료형: int · float · str · bool · None', minutes: 45 },
      { slug: '03-operators', title: '연산자: 산술 · 비교 · 논리 · 대입', minutes: 40 },
      { slug: '04-strings', title: '문자열 기초: 인덱싱 · 슬라이싱 · 이스케이프', minutes: 45 },
      { slug: '05-string-methods', title: '문자열 메서드와 f-string', minutes: 50 },
      { slug: '06-input-output', title: '입력과 출력: input · print · 형 변환', minutes: 40 },
    ],
  },
  {
    dir: 'part2-flow',
    no: 2,
    title: '흐름 제어와 함수',
    goal: '조건문과 반복문으로 프로그램의 흐름을 바꾸고, 반복되는 코드를 매개변수와 반환값이 있는 함수로 묶으며, 변수가 어디서 보이는지(스코프) 설명한다.',
    level: '입문',
    lessons: [
      { slug: '01-if', title: '조건문: if · elif · else', minutes: 45 },
      { slug: '02-match', title: 'match 문: 구조적 패턴 매칭 (3.10+)', minutes: 35 },
      { slug: '03-while', title: 'while 반복과 break · continue', minutes: 40 },
      { slug: '04-for-range', title: 'for 반복과 range · enumerate · zip', minutes: 50 },
      { slug: '05-functions', title: '함수 만들기: def · 매개변수 · return', minutes: 50 },
      { slug: '06-arguments', title: '인수 심화: 기본값 · 키워드 · *args · **kwargs', minutes: 50 },
      { slug: '07-scope', title: '스코프: 지역 · 전역 · global · nonlocal', minutes: 40 },
    ],
  },
  {
    dir: 'part3-collections',
    no: 3,
    title: '자료구조',
    goal: 'list·tuple·dict·set 중 상황에 맞는 것을 고르고, 컴프리헨션·언패킹·정렬·collections 모듈로 데이터를 짧고 정확하게 가공한다.',
    level: '초급',
    lessons: [
      { slug: '01-list', title: '리스트: 만들기 · 고치기 · 메서드', minutes: 55 },
      { slug: '02-tuple-unpacking', title: '튜플과 언패킹', minutes: 40 },
      { slug: '03-dict', title: '딕셔너리: 키로 찾는 자료', minutes: 55 },
      { slug: '04-set', title: '집합: 중복 제거와 집합 연산', minutes: 35 },
      { slug: '05-comprehension', title: '컴프리헨션: 리스트 · 딕셔너리 · 집합', minutes: 45 },
      { slug: '06-sorting', title: '정렬: sorted · key · lambda', minutes: 40 },
      { slug: '07-collections', title: 'collections: Counter · defaultdict · deque · namedtuple', minutes: 50 },
      { slug: '08-mutability-copy', title: '변경 가능성과 복사: 얕은 복사 · 깊은 복사', minutes: 35 },
    ],
  },
  {
    dir: 'part4-files-errors',
    no: 4,
    title: '예외와 파일',
    goal: '오류가 나도 멈추지 않는 프로그램을 try/except로 만들고, 텍스트·CSV·JSON 파일을 UTF-8로 안전하게 읽고 쓰며, pathlib로 경로를 다룬다.',
    level: '초급',
    lessons: [
      { slug: '01-exceptions', title: '예외 처리: try · except · else · finally', minutes: 50 },
      { slug: '02-raise-custom', title: 'raise와 사용자 정의 예외', minutes: 40 },
      { slug: '03-file-io', title: '파일 읽기 · 쓰기: open · with · 인코딩', minutes: 50 },
      { slug: '04-pathlib', title: 'pathlib로 경로 다루기', minutes: 40 },
      { slug: '05-csv', title: 'CSV 파일 다루기', minutes: 40 },
      { slug: '06-json', title: 'JSON 다루기', minutes: 40 },
    ],
  },
  {
    dir: 'part5-modules',
    no: 5,
    title: '모듈과 패키지',
    goal: '코드를 여러 파일(모듈·패키지)로 나누고, 표준 라이브러리를 골라 쓰며, 가상 환경에 외부 패키지를 설치해 다른 PC에서도 같은 환경을 재현한다.',
    level: '초급',
    lessons: [
      { slug: '01-import', title: 'import와 모듈 만들기', minutes: 40 },
      { slug: '02-main-package', title: '실행 진입점(main 검사)과 패키지 구조', minutes: 40 },
      { slug: '03-stdlib-tour', title: '표준 라이브러리 투어: datetime · random · os · sys', minutes: 55 },
      { slug: '04-re-basics', title: '정규식 기초: re 모듈', minutes: 45 },
      { slug: '05-logging', title: 'logging: print 대신 로그 남기기', minutes: 40 },
      { slug: '06-pip-venv', title: 'pip와 가상 환경(venv), requirements.txt', minutes: 50 },
      { slug: '07-uv', title: '최신 도구: uv로 프로젝트 관리하기', minutes: 40 },
    ],
  },
  {
    dir: 'part6-oop',
    no: 6,
    title: '객체지향 프로그래밍',
    goal: '데이터와 동작을 클래스로 묶고, 상속과 합성을 구별해 쓰며, 특수 메서드·property·dataclass·추상 클래스로 쓰기 좋은 객체를 설계한다.',
    level: '중급',
    lessons: [
      { slug: '01-class-basics', title: '클래스와 인스턴스', minutes: 50 },
      { slug: '02-methods', title: '메서드: 인스턴스 · 클래스 · 정적 메서드', minutes: 40 },
      { slug: '03-inheritance', title: '상속 · super · 합성', minutes: 50 },
      { slug: '04-dunder', title: '특수 메서드(dunder)로 내 객체 꾸미기', minutes: 50 },
      { slug: '05-property', title: '캡슐화와 property', minutes: 40 },
      { slug: '06-dataclass', title: 'dataclass로 짧게 쓰기', minutes: 40 },
      { slug: '07-abc-protocol', title: '추상 클래스와 Protocol', minutes: 40 },
    ],
  },
  {
    dir: 'part7-intermediate',
    no: 7,
    title: '중급 문법',
    goal: '제너레이터·데코레이터·컨텍스트 매니저를 직접 만들고, 타입 힌트와 mypy로 실수를 미리 잡으며, enum과 함수형 도구로 코드를 정리한다.',
    level: '중급',
    lessons: [
      { slug: '01-iterator-generator', title: '이터레이터와 제너레이터', minutes: 55 },
      { slug: '02-decorator', title: '데코레이터', minutes: 55 },
      { slug: '03-context-manager', title: '컨텍스트 매니저와 with', minutes: 40 },
      { slug: '04-type-hints', title: '타입 힌트와 mypy', minutes: 55 },
      { slug: '05-enum', title: 'enum: 정해진 값 묶기', minutes: 30 },
      { slug: '06-functional', title: '함수형 도구: map · filter · functools · itertools', minutes: 45 },
    ],
  },
  {
    dir: 'part8-advanced',
    no: 8,
    title: '고급: 동시성과 정규식 심화',
    goal: '작업 성격(I/O·CPU)에 맞춰 스레드·프로세스·asyncio 중 하나를 고르고, GIL과 free-threaded 빌드를 설명하며, 복잡한 문자열을 정규식으로 다룬다.',
    level: '고급',
    lessons: [
      { slug: '01-concurrency-intro', title: '동시성 개념: 프로세스 · 스레드 · GIL', minutes: 45 },
      { slug: '02-threading', title: 'threading과 concurrent.futures', minutes: 50 },
      { slug: '03-multiprocessing', title: 'multiprocessing과 free-threaded 빌드', minutes: 45 },
      { slug: '04-asyncio-basics', title: 'asyncio 기초: async와 await', minutes: 55 },
      { slug: '05-asyncio-practice', title: 'asyncio 실전: gather · TaskGroup · 타임아웃', minutes: 50 },
      { slug: '06-regex-advanced', title: '정규식 심화: 그룹 · 전후방 탐색 · 플래그', minutes: 50 },
    ],
  },
  {
    dir: 'part9-tools',
    no: 9,
    title: '개발 도구',
    goal: 'pytest로 테스트를 쓰고, ruff로 스타일을 맞추며, 디버거로 버그를 추적하고, pyproject.toml로 내 코드를 설치 가능한 패키지로 만든다.',
    level: '중급',
    lessons: [
      { slug: '01-pytest', title: 'pytest로 테스트 쓰기', minutes: 55 },
      { slug: '02-pytest-advanced', title: 'pytest 심화: fixture · parametrize · mock', minutes: 50 },
      { slug: '03-ruff', title: '코드 스타일: PEP 8과 ruff', minutes: 35 },
      { slug: '04-debugging', title: '디버깅: pdb와 VS Code 디버거', minutes: 45 },
      { slug: '05-packaging', title: '패키징: pyproject.toml과 배포', minutes: 45 },
    ],
  },
  {
    dir: 'part10-practice',
    no: 10,
    title: '실전',
    goal: '파일·엑셀·CSV 업무를 자동화하고, 웹 API를 호출하거나 직접 만들며, pandas로 데이터를 요약하고, 작은 프로젝트를 처음부터 끝까지 완성한다.',
    level: '실전',
    lessons: [
      { slug: '01-file-automation', title: '업무 자동화 1: 파일 정리 스크립트', minutes: 50 },
      { slug: '02-excel-csv-report', title: '업무 자동화 2: 엑셀(openpyxl)과 CSV 보고서', minutes: 55 },
      { slug: '03-http-api', title: '웹 요청: requests · httpx로 API 쓰기', minutes: 50 },
      { slug: '04-pandas', title: 'pandas 데이터 분석 입문', minutes: 60 },
      { slug: '05-fastapi', title: 'FastAPI로 웹 API 만들기', minutes: 60 },
      { slug: '06-project-sales-report', title: '실습 프로젝트 1: 한빛 카페 매출 리포트 자동화', minutes: 70 },
      { slug: '07-project-todo-api', title: '실습 프로젝트 2: 할 일 관리 API 서버', minutes: 70 },
      { slug: '08-project-log-analyzer', title: '실습 프로젝트 3: 로그 분석 CLI 도구', minutes: 70 },
    ],
  },
  {
    dir: 'part11-master',
    no: 11,
    title: '마스터 과정',
    goal: '파이썬다운 코드로 다듬고, 느린 부분을 측정해 고치며, 처음 보는 오류도 스스로 해결하고, 버전별 차이를 알고 다음 공부 방향을 정한다.',
    level: '마스터',
    lessons: [
      { slug: '01-pythonic', title: '파이썬다운 코드: 관용구와 안티패턴', minutes: 55 },
      { slug: '02-performance', title: '성능: 측정 · 프로파일링 · 개선', minutes: 50 },
      { slug: '03-error-dictionary', title: '오류 메시지 사전', minutes: 60 },
      { slug: '04-version-features', title: '버전별 새 기능 정리 (3.8 ~ 3.15)', minutes: 40 },
      { slug: '05-self-assessment', title: '단계별 자가 진단', minutes: 60 },
      { slug: '06-next-steps', title: '다음 단계', minutes: 20 },
    ],
  },
  {
    dir: 'appendix',
    no: 12,
    title: '부록',
    goal: '문법·내장 함수·용어를 빠르게 찾아본다.',
    level: '입문',
    lessons: [
      { slug: '01-cheatsheet', title: '문법 치트시트', minutes: 0 },
      { slug: '02-builtins', title: '내장 함수 표', minutes: 0 },
      { slug: '03-glossary', title: '용어 사전', minutes: 0 },
      { slug: '04-faq', title: '자주 묻는 질문', minutes: 0 },
      { slug: '05-references', title: '참고 자료', minutes: 0 },
    ],
  },
]
