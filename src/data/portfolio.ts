// ─────────────────────────────────────────────────────────────
// HYERI PLAYER 콘텐츠
//
// 프로젝트 설명은 각 저장소 코드를 직접 확인하고 작성했습니다.
//   YAKSSOOK  github.com/kimhyeri-hub/3-1-project
//   MYPASS    github.com/kimhyeri-hub/mypass
//   MOABOM    github.com/kimhyeri-hub/moabom
// 기간은 git 커밋 기록 기준이므로 실제 프로젝트 기간과 다르면 고쳐 주세요.
//
// 빈 문자열('')은 "아직 확인되지 않은 값"입니다. 개발 모드(npm run dev)에서는
// '입력 필요'로 표시되고, 배포 빌드에서는 숨겨집니다. 임의로 채우지 마세요.
// ─────────────────────────────────────────────────────────────

/**
 * public/ 폴더의 파일 경로. 배포 주소의 하위 경로(GitHub Pages: /portfolio/)를 자동으로 붙인다.
 * 로컬 개발에서는 '/', 배포 빌드에서는 '/portfolio/' (vite.config.ts 의 base).
 */
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const PROFILE = {
  name: 'KIM HYERI',
  nameKo: '김혜리',
  roles: ['Backend Developer', 'AI Service Builder'],
  intro:
    'AI 기술과 외부 데이터를 실제 서비스 흐름으로 연결하는 백엔드 개발자입니다. 클라우드 기반 API 설계부터 데이터 검증, AI 모델 연동까지 서비스의 전체 흐름을 고려하며, 안정적이고 일관된 결과를 제공하는 시스템을 구현합니다.',
  github: 'https://github.com/kimhyeri-hub',
  email: 'dbjq24@gmail.com', // 공개 이메일 (Footer · Contact 의 mailto)
  // 메인 화면 시스템 모니터 위젯
  status: 'Open to Work',
  slogan: '데이터와 AI로 실제 문제를 해결하는 백엔드 개발자입니다.',
  sloganEm: '데이터와 AI', // 슬로건에서 포인트 컬러로 강조할 부분
  core: ['Java', 'Spring Boot', 'Python', 'LLM'],
  /** MY PROFILE 화면에서 아이팟 액정에 띄울 사진 */
  photo: asset('images/profile.jpg'),
  // 기술 스택 (MY PROFILE 화면)
  skills: [
    { group: 'Backend', items: ['Java', 'Spring Boot', 'Spring Security', 'JWT'] },
    { group: 'Database', items: ['MySQL', 'MariaDB', 'Spring Data JPA'] },
    { group: 'AI', items: ['OpenAI API', 'Amazon Bedrock', 'Google Cloud Vision OCR'] },
    { group: 'Cloud & Infrastructure', items: ['AWS EC2', 'AWS Lambda', 'Amazon RDS', 'Nginx'] },
  ],
  fields: [
    { name: 'Backend Development', detail: 'API 설계, 데이터 모델링, AWS 서버리스(Lambda · DynamoDB)' },
    { name: 'AI Service', detail: 'LLM · OCR을 실제 서비스 흐름에 연결하는 백엔드' },
  ],
  // 핵심 역량: 각 항목은 프로젝트 코드로 확인한 내용입니다.
  // 핵심 강점: 각 항목은 저장소 코드 · 커밋 기록으로 확인한 내용 (projects: 관련 프로젝트)
  strengths: [
    {
      title: '클라우드 기반 백엔드 개발',
      detail:
        'Java와 Spring Boot 기반의 백엔드 API 개발 경험을 바탕으로 서비스 요구사항에 맞는 데이터 처리 구조를 구현했습니다. 약쏘옥에서는 Java 17 기반 AWS Lambda 기능을 개발했으며, MYPASS에서는 AWS EC2와 Nginx를 활용해 서비스를 배포하고 운영 환경을 구성했습니다.',
      projects: ['약쏘옥', 'MYPASS'],
    },
    {
      title: 'AI 서비스 통합 및 활용',
      detail:
        'Amazon Bedrock과 OpenAI API를 연동해 서비스 요구사항에 맞는 AI 기능을 구현했습니다. MYPASS의 AI 기반 면접 질문 생성 및 답변 평가, 약쏘옥의 GPT-4o 기반 OCR 결과 정제, 모아봄의 GPT-4o-mini 기반 지원금 안내 챗봇 등 AI 기능을 실제 서비스 흐름에 통합했습니다.',
      projects: ['MYPASS', '약쏘옥', '모아봄'],
    },
    {
      title: '데이터 처리 및 검증',
      detail:
        'Google Cloud Vision OCR을 활용한 이미지 텍스트 추출과 GPT-4o 기반 정보 정제 기능을 구현했습니다. 식약처 의약품 공공 API를 연동해 의약품 정보를 조회하고, 데이터 수집부터 정제 및 검증까지 이어지는 처리 흐름을 구축했습니다.',
      projects: ['약쏘옥'],
    },
    {
      title: '데이터 기반 비즈니스 로직 설계',
      detail:
        '사용자 자격 검증과 추천 점수 계산 로직을 분리하고, PASS / FAIL / UNKNOWN 기반의 지원 자격 판정 구조를 구현했습니다. 콘텐츠 기반 추천 60%와 사용자 행동 기반 추천 40%를 결합한 하이브리드 추천 로직으로 사용자 조건과 관심 데이터를 반영한 지원금 추천 기능을 개발했습니다.',
      projects: ['모아봄'],
    },
  ],
};

// ── Projects ─────────────────────────────────────────────────

export type Tech = {
  name: string;
  /** 이 프로젝트에서 실제로 어떻게 썼는지 (코드로 확인한 내용만) */
  usage: string[];
  /** 근거가 되는 저장소 내 경로 */
  source?: string;
};

export type Project = {
  id: string;
  name: string;
  nameKo: string;
  /** LCD에 표시할 한 줄 소개 (짧게) */
  tagline: string;
  summary: string;
  /** 프로젝트 목표 */
  goal: string;
  period: string;
  role: string;
  team: string;
  /** 팀 인원의 근거 등 보조 설명 */
  teamNote?: string;
  stack: Tech[];
  /** PROJECT LIST 카드에 보일 핵심 기술 3개 (stack 중에서) */
  core: string[];
  /** 주요 구현 기능 (프로젝트 전체) */
  highlights: string[];
  /** 내가 맡아 구현한 일 (git 커밋 기준) */
  myWork: string[];
  /** 요청이 흐르는 순서대로 적은 구성 요소 */
  architecture: { name: string; detail: string }[];
  /** 아직 구현/배포되지 않은 부분 등 정직하게 밝혀 둘 사항 */
  notes?: string[];
  repo?: string;
  /**
   * 시연 영상. public/videos/ 아래에 파일을 넣고 경로를 적어 주세요.
   * 예: { src: asset('videos/yakssook.mp4'), poster: asset('videos/yakssook.jpg') }
   * null이면 '영상 준비 중' 화면이 표시됩니다.
   */
  demo: { src: string; poster?: string } | null;
};

export const PROJECTS: Project[] = [
  {
    id: 'yakssook',
    name: 'YAKSSOOK',
    nameKo: '약쏘옥',
    tagline: '약봉투 촬영으로 복약 정보 정리',
    summary:
      '약봉투를 촬영하면 OCR과 AI로 약 이름·성분·복용법을 정리하고, 식약처 공공 데이터로 주의사항과 병용금기를 확인해 주는 복약 관리 앱입니다.',
    goal: '약봉투를 촬영하는 것만으로 성분·복용법·주의사항을 쉬운 말로 확인하고, 식사 후 복용 시각에 맞춰 알림을 받을 수 있게 합니다.',
    period: '2026.03 — 2026.06',
    role: '팀장 · Backend',
    core: ['Spring Boot', 'AWS Lambda', 'Google Vision OCR'],
    team: '3명',
    teamNote: 'git 기여자 기준',
    stack: [
      {
        name: 'Java',
        usage: [
          'Spring Boot 3 API를 Java로 작성했습니다. 분석 요청 한 번이 S3 업로드 → OCR → AI 분석 → 식약처 API 조회 → 저장 순서로 진행됩니다.',
          '이미지가 비었거나 텍스트가 추출되지 않으면 분석 전에 400 응답으로 중단합니다.',
        ],
        source: 'backend/src/main/java/com/yakssok/controller/MedicineController.java',
      },
      {
        name: 'AWS Lambda',
        usage: [
          'aws-serverless-java-container로 Spring Boot 앱을 Lambda 핸들러에 올려 API Gateway HTTP API(v2) 요청을 처리하도록 구성했습니다.',
          'maven-shade-plugin으로 Lambda 배포용 단일 JAR를 만듭니다.',
        ],
        source: 'backend/src/main/java/com/yakssok/LambdaHandler.java',
      },
      {
        name: 'Google Vision OCR',
        usage: [
          '앱에서 base64로 보낸 약봉투 이미지를 Cloud Vision의 DOCUMENT_TEXT_DETECTION으로 읽어 텍스트를 추출합니다.',
        ],
        source: 'backend/src/main/java/com/yakssok/service/OcrService.java',
      },
      {
        name: 'GPT-4o',
        usage: [
          '초기 FastAPI 버전에서 OCR 텍스트를 GPT-4o에 보내 약 이름과 복용 지침을 JSON으로 정형화했습니다.',
          '이후 Java 백엔드로 옮기면서 Amazon Bedrock의 Claude 모델로 교체했습니다.',
        ],
        source: 'backend/app/services/gpt_service.py',
      },
      {
        name: 'MySQL',
        usage: [
          '초기 FastAPI 버전에서 SQLAlchemy로 약 이름·복용 지침·식약처 주의사항을 MySQL에 저장했습니다.',
          '식사 완료 시각에 복용 지침의 "N분"을 더해 복약 알림 시각을 계산했습니다(기본 30분). 서버리스로 전환한 뒤에는 DynamoDB를 사용합니다.',
        ],
        source: 'backend/app/main.py',
      },
      {
        name: 'React Native',
        usage: [
          'Expo 기반 앱에서 약봉투 촬영, 분석 결과, 내 약 목록, 식사 후 복약 알림(expo-notifications) 화면을 구성했습니다.',
        ],
        source: 'MediScan/',
      },
      {
        name: 'Amazon Bedrock',
        usage: [
          'Claude 모델로 성분과 복용법을 쉬운 말로 풀어 쓰고, 기존 복용 약과의 상호작용을 검사합니다.',
          '모델 응답에 섞인 마크다운 코드 펜스를 제거한 뒤 JSON으로 파싱합니다.',
        ],
        source: 'backend/src/main/java/com/yakssok/service/BedrockService.java',
      },
      {
        name: 'DynamoDB',
        usage: [
          '사용자별 약 기록을 저장합니다.',
          '약 이름을 키로 분석 결과를 캐시해, 같은 약을 다시 분석할 때 Bedrock 전체 분석 호출을 생략합니다.',
        ],
        source: 'backend/src/main/java/com/yakssok/service/DynamoDbService.java',
      },
    ],
    highlights: [
      'OCR → AI 분석 → 식약처 공공 API → 저장으로 이어지는 분석 API 설계',
      '약 이름 기준 분석 결과 캐시로 반복 분석 시 AI 호출 절감',
      '식약처 DUR 병용금기 데이터와 AI 검사를 함께 사용해 기존 복용 약과의 충돌 확인 (DUR·낱알식별 연동은 팀원 구현)',
    ],
    myWork: [
      'FastAPI + MySQL로 만든 초기 버전을 Java Spring Boot on Lambda + DynamoDB 구조로 전환',
      'Cloud Vision OCR과 Bedrock(Claude) 분석, 약 이름 기준 DynamoDB 분석 캐시 구현',
      '쉬운 말 복약 설명 프롬프트 설계, 모델 응답 파싱 예외 처리',
    ],
    architecture: [
      { name: 'React Native 앱', detail: '약봉투 촬영 후 이미지를 base64로 전송' },
      { name: 'API Gateway → Lambda', detail: 'Spring Boot 앱 (HTTP API v2 프록시)' },
      { name: 'S3', detail: '원본 이미지 저장' },
      { name: 'Cloud Vision OCR', detail: '약봉투 텍스트 추출' },
      { name: 'DynamoDB 캐시', detail: '약 이름으로 이전 분석 결과 조회' },
      { name: 'Bedrock (Claude)', detail: '캐시가 없을 때 성분·복용법 분석' },
      { name: '식약처 공공 API', detail: '주의사항 · DUR 병용금기 조회' },
      { name: 'DynamoDB', detail: '사용자별 약 기록 저장' },
    ],
    repo: 'https://github.com/kimhyeri-hub/3-1-project',
    demo: null,
  },
  {
    id: 'mypass',
    name: 'MYPASS',
    nameKo: '마이패스',
    tagline: '내 프로젝트로 보는 AI 모의면접',
    summary:
      '사용자가 올린 이력서와 프로젝트 자료를 바탕으로 질문을 만들고, 답변에 따라 꼬리질문과 평가·피드백까지 제공하는 AI 모의면접 웹 서비스입니다.',
    goal: '공부한 지식을 면접에서 설명할 수 있도록, 사용자의 자료로 만든 맞춤 질문과 꼬리질문으로 실제 면접과 비슷한 연습 환경을 제공합니다.',
    period: '2026.09 — 2026.11',
    role: '팀장 · Backend · AI',
    core: ['Spring Boot', 'LangChain4j', 'MariaDB'],
    team: '4명',
    teamNote: 'git 기여자 기준',
    stack: [
      {
        name: 'Java',
        usage: [
          '답변을 보고 다음 질문을 꼬리질문(FOLLOW_UP)으로 할지 새 주제(NEW_TOPIC)로 넘어갈지 AI가 판단하는 로직을 구현했습니다.',
          '꼬리질문은 최대 2단계까지만 이어지고, 이미 한 질문은 다시 묻지 않도록 프롬프트에 함께 전달합니다.',
        ],
        source: 'backend/.../interview/InterviewSessionService.java',
      },
      {
        name: 'Spring Boot',
        usage: [
          'Spring Security + JWT 인증을 쓰고, Swagger(springdoc)에 Bearer 인증 버튼을 추가했습니다.',
          '전역 예외 처리기로 내부 정보가 드러나지 않는 오류 응답을 만들고, CORS 허용 출처와 배포 프로필을 설정값으로 분리했습니다.',
        ],
        source: 'backend/.../error/GlobalExceptionHandler.java',
      },
      {
        name: 'MariaDB',
        usage: [
          'Spring Data JPA로 사용자·프로젝트·면접 세션·질문·답변을 MariaDB에 저장합니다.',
          '질문의 parentQuestionId로 꼬리질문 관계를 표현합니다.',
        ],
        source: 'schema.sql',
      },
      {
        name: 'LangChain4j',
        usage: [
          'langchain4j-open-ai의 OpenAiChatModel로 모델을 호출합니다.',
          'AiService 인터페이스로 Provider를 추상화해, app.ai.provider 설정만 바꾸면 OpenAI 호환 구현과 Bedrock 구현을 전환할 수 있습니다.',
        ],
        source: 'backend/.../ai/AiConfig.java',
      },
      {
        name: 'OpenAI API',
        usage: [
          'OpenAI 호환 API 형식으로 LiteLLM Gateway에 연결해 Bedrock 모델을 호출하도록 구성했습니다.',
          '키와 주소는 설정 파일이 아니라 환경변수로만 주입합니다.',
        ],
        source: 'backend/src/main/resources/application-example.yml',
      },
      {
        name: 'Apache PDFBox',
        usage: ['업로드한 PDF에서 텍스트를 추출해 질문 생성 컨텍스트로 사용합니다.'],
        source: 'backend/.../document/service/PdfService.java',
      },
    ],
    highlights: [
      '질문 → 답변 → 꼬리질문 → 최종 평가로 이어지는 면접 흐름 백엔드',
      '내용·전달력·논리성·구체성 4개 지표로 평가하고, 강점과 약점을 요약',
      '면접 중 필요할 때만 생성하는 모범답안 힌트 API',
    ],
    notes: ['실전(라이브) 면접 모드는 준비 중으로 표시되어 있습니다.'],
    myWork: [
      'AI Provider 추상화 (OpenAI 호환 · Bedrock 설정 전환), LiteLLM Gateway 연동',
      '답변 기반 꼬리질문 / 새 주제 전환 로직, 직무·난이도 설정을 질문 생성에 반영',
      '면접 평가 API, 모범답안 힌트, 전역 예외 처리, CORS · 배포 프로필 구성',
    ],
    architecture: [
      { name: 'React 웹 (Vite · TypeScript)', detail: '면접 설정 · 질문 · 답변 화면' },
      { name: 'Spring Boot API', detail: 'JWT 인증, 면접 세션 · 질문 · 답변 관리' },
      { name: 'PDFBox', detail: '업로드한 PDF에서 텍스트 추출' },
      { name: 'AiService', detail: 'Provider 추상화 (설정으로 구현체 선택)' },
      { name: 'LangChain4j → LiteLLM Gateway', detail: 'OpenAI 호환 API로 Bedrock 모델 호출' },
      { name: 'MariaDB', detail: '세션 · 질문(꼬리질문 관계) · 답변 · 평가 저장' },
    ],
    repo: 'https://github.com/kimhyeri-hub/mypass',
    demo: { src: asset('videos/mypass.mp4'), poster: asset('videos/mypass-poster.jpg') },
  },
  {
    id: 'moabom',
    name: 'MOABOM',
    nameKo: '모아봄',
    tagline: '조건과 관심사로 지원금 추천',
    summary:
      '연령·지역·소득분위 조건과 조회·스크랩 기록을 바탕으로 받을 수 있는 정부·지자체 지원금을 추천하는 서비스입니다.',
    goal: '받을 수 있는 지원금을 일일이 찾아보지 않아도 되도록, 자격 조건과 관심사를 기준으로 지원금을 골라 보여 줍니다.',
    period: '2025.11 — 2026.11',
    role: 'Backend',
    core: ['Java', 'AWS Lambda', 'DynamoDB'],
    team: '',
    stack: [
      {
        name: 'Java',
        usage: [
          'Java Lambda 핸들러로 지원금 조회, 추천, 회원, 행동 기록 API를 작성했습니다.',
          '저장소 인터페이스에 DynamoDB 구현과 인메모리 구현을 분리해, 로컬 API 서버와 테스트에서도 같은 로직을 검증합니다.',
        ],
        source: 'serverless/grants-api/',
      },
      {
        name: 'AWS Lambda',
        usage: [
          'AWS SAM 템플릿에 라우트별 Lambda 함수(12개 경로)와 DynamoDB 테이블을 정의했습니다.',
          '인증이 없는 사용자 API는 매개변수로 막아 두고 기본값을 비활성으로 두었습니다.',
        ],
        source: 'serverless/template.yaml',
      },
      {
        name: 'DynamoDB',
        usage: [
          '지원금(entityType + grantId), 사용자 프로필(userId), 행동 기록(userId + 유형#지원금ID) 테이블을 분리했습니다.',
          '같은 행동은 정렬 키를 고정해 한 건만 저장되도록 했습니다.',
        ],
        source: 'serverless/docs/recommendation-algorithm.md',
      },
      {
        name: 'React',
        usage: [
          '챗봇 화면을 백엔드 API와 연결했습니다.',
          '로그인 상태 관리와, 로그인한 사용자가 추천 프로필을 수정하는 회원 정보 화면을 구현했습니다.',
        ],
        source: 'frontend/src/',
      },
      {
        name: 'Recommendation Algorithm',
        usage: [
          '연령·지역·소득분위를 PASS / FAIL / UNKNOWN으로 판정해, 하나라도 FAIL인 지원금은 제외하고 UNKNOWN이 있으면 "확인 필요"로 남깁니다.',
          '점수는 0.6 × 콘텐츠 유사도(관심 카테고리·키워드 코사인 유사도) + 0.4 × 행동 관심도(조회 1, 스크랩 2)로 계산하고, 동점은 고정 규칙으로 정렬해 결과가 늘 같습니다.',
        ],
        source: 'serverless/grants-api/.../RecommendationScorer.java',
      },
    ],
    highlights: [
      '자격 검증과 점수 계산을 분리한, 결과를 설명할 수 있는 추천 로직',
      '저장소 추상화로 DynamoDB 없이도 로컬 서버와 단위 테스트 실행',
      '공공 지원정책 데이터 필드 매핑 설계 (실제 데이터 연동은 다음 단계)',
    ],
    notes: [
      '추천 가중치는 실험으로 맞춘 값이 아닌 초기 식입니다.',
      'SAM 템플릿은 아직 배포하거나 검증(sam validate)하지 않았습니다.',
    ],
    myWork: [
      '서버리스 지원금 API와 자격 검증 + 점수 기반 추천 알고리즘 구현',
      '저장소 추상화와 로컬 API 서버로 클라우드 없이 테스트 가능한 구조 설계',
      '챗봇 API 연결과 CORS 설정',
    ],
    architecture: [
      { name: 'React 웹', detail: '지원금 목록 · 추천 · 챗봇 화면' },
      { name: 'API 경로 (SAM 정의)', detail: '라우트 12개, 아직 배포 전' },
      { name: 'Java Lambda 핸들러', detail: '조회 · 추천 · 회원 · 행동 기록' },
      { name: '추천 계산', detail: '자격 검증 → 점수 계산 → 고정 규칙 정렬' },
      { name: 'DynamoDB', detail: '지원금 · 프로필 · 행동 기록 테이블' },
      { name: 'Chat Lambda → OpenAI', detail: '챗봇 응답 생성' },
    ],
    repo: 'https://github.com/kimhyeri-hub/moabom',
    demo: null,
  },
];

// ── Career (메뉴별 화면) ─────────────────────────────────────

export type CareerItem = {
  title: string;
  org?: string;
  period?: string;
  detail?: string;
  tags?: string[];
  bullets?: string[];
  /** 졸업 예정처럼 따로 보여줄 정보 항목 (emphasis: 강조 표시) */
  facts?: { label: string; value: string; suffix?: string; emphasis?: boolean }[];
  /** 논문 제목 (원문 그대로) */
  paper?: string;
  /** 카드 오른쪽 위의 역할 뱃지 */
  badge?: string;
  /** 연결된 프로젝트 (파란 포인트 태그) */
  projects?: string[];
  /**
   * 증빙 자료. src: public/ 아래 이미지 경로(모달로 표시), href: 외부 확인 링크(예: Credly 배지).
   * 둘 다 없으면 버튼이 '준비 중'으로 비활성화된다. 가짜 경로를 넣지 말 것.
   */
  proof?: { label: string; src?: string; href?: string };
  /** 자격증 분야 (AI · CLOUD / DATA / DESIGN). 같은 분야끼리 묶어 표시 */
  category?: string;
  /** 직무 연관성이 낮은 보조 이력: 목록에서 한 단계 낮은 강조로 표시 */
  minor?: boolean;
};

export type CareerSection = {
  id: string;
  label: string;
  lead: string;
  items: CareerItem[];
};

export const CAREER: CareerSection[] = [
  {
    id: 'education',
    label: 'EDUCATION',
    lead: '학력 및 교육 이력',
    items: [
      {
        title: '신구대학교',
        org: '컴퓨터소프트웨어과',
        facts: [
          { label: '졸업 예정', value: '2027.02' },
        ],
      },
      // AI · 백엔드 · 클라우드 관련 교육/학습 과정을 여기에 추가하세요.
      // { title: '과정명', org: '기관', period: '2025.01 — 2025.06', detail: '' },
    ],
  },
  {
    id: 'activities',
    label: 'ACTIVITIES',
    lead: '대외활동 · 공모전 · 학술활동',
    items: [
      {
        title: '학생회 홍보부장',
        badge: '콘텐츠 · 홍보 기획',
        period: '2025.03 — 2026.12',
        detail: '학과 행사 홍보 및 콘텐츠 제작, 홍보물 기획·디자인',
      },
      {
        title: '전공 동아리 코딩봇',
        badge: '프로젝트 · 공모전',
        period: '2026.03.02 — 2026.12.31',
        bullets: ['실전 소프트웨어 개발 프로젝트 수행', '소프트웨어 개발 공모전 출품 및 대회 참여', '개발 포트폴리오 작성 역량 향상'],
      },
      {
        title: '코드하나 대외활동',
        badge: 'AI 교육 · 수업 보조',
        period: '2026.03.16 — 2026.07.13',
        detail: 'AI 프로그래밍 방과후 교육 과정 수업 보조',
      },
    ],
  },
  {
    id: 'awards',
    label: 'AWARDS',
    lead: '수상 내역',
    items: [
      {
        title: '우수논문상',
        paper: 'AWS Textract와 GPT-4o를 활용한 AI 기반 약물 자동 등록 및 상호작용 분석 시스템 구현',
        projects: ['약쏘옥'],
        proof: { label: '상장 보기', src: asset('awards/award-2026-05.jpg') },
        facts: [
          { label: '수여기관', value: '(사)한국인공지능융합기술학회' },
          { label: '수상일', value: '2026.05.30' },
        ],
      },
      {
        title: '우수논문상',
        paper: '정보 접근성 향상을 위한 하이브리드 추천 및 AI 챗봇 기반 능동형 지원금 플랫폼',
        projects: ['모아봄'],
        proof: { label: '상장 보기', src: asset('awards/award-2026-11.jpg') },
        facts: [
          { label: '수여기관', value: '(사)한국인공지능융합기술학회' },
          { label: '수상일', value: '2026.11.21' },
        ],
      },
    ],
  },
  {
    id: 'certifications',
    label: 'CERTIFICATIONS',
    lead: '자격증',
    items: [
      // 직무 연관성이 높은 순서: AI · CLOUD → DATA → DESIGN(보조 이력)
      { title: 'AWS Certified AI Practitioner', category: 'AI · CLOUD', period: '2026.07', org: 'Amazon Web Services' },
      { title: 'SQLD (SQL 개발자)', category: 'DATA', period: '2026.11', org: '한국데이터산업진흥원' },
      { title: 'GTQ 2급 (그래픽기술자격)', category: 'DESIGN', period: '2015.08', org: '한국생산성본부(KPC)', minor: true },
    ],
  },
];

// ── Experience (커리어 트랙의 EXPERIENCE 노드) ───────────────
// 본인이 확인해 준 참여 기간 · 역할. 최신순. 기간 표기: YYYY.MM — YYYY.MM
// (프로젝트 상세 화면의 period 값과는 별도로 관리)
export const EXPERIENCE: CareerItem[] = [
  { title: 'MYPASS (마이패스)', org: 'Backend · AI', period: '2026.09 — 2026.12', detail: '내 프로젝트로 보는 AI 모의면접' },
  { title: 'YAKSSOOK (약쏘옥)', org: '팀장 · Backend', period: '2026.03 — 2026.07', detail: '약봉투 촬영으로 복약 정보 정리' },
  { title: 'MOABOM (모아봄)', org: 'Backend', period: '2025.09 — 2025.12', detail: '조건과 관심사로 지원금 추천' },
];

// ── Career Journey (이어폰 케이블 타임라인) ───────────────────
// 케이블은 성장 흐름을 '요약'만 보여준다. 상세 내용 · 상장 이미지는 플레이어(아이팟) 메뉴에서 확인.
// 문구는 타임라인용 요약 표기이고, 날짜 같은 값은 위 데이터에서 그대로 가져온다 (한 곳만 고치면 되도록).
// link: 카드의 '플레이어에서 열기'가 여는 화면 (URL 해시)

export type JourneyEntry = {
  title: string;
  /** 제목 옆 보조 표기 (역할 등) */
  meta?: string;
  period?: string;
  facts?: CareerItem['facts'];
};

export type JourneySection = {
  id: string;
  label: string;
  lead: string;
  items: JourneyEntry[];
  link: string;
  linkLabel: string;
};

const careerItem = (section: string, title: string) => CAREER.find((c) => c.id === section)!.items.find((i) => i.title === title)!;
const experienceOf = (prefix: string) => EXPERIENCE.find((e) => e.title.startsWith(prefix))!;

const SCHOOL = careerItem('education', '신구대학교');

export const JOURNEY: JourneySection[] = [
  {
    id: 'education',
    label: 'EDUCATION',
    lead: '학력',
    items: [{ title: `${SCHOOL.title} ${SCHOOL.org}`, facts: SCHOOL.facts }],
    link: '#/education',
    linkLabel: '플레이어에서 열기',
  },
  {
    id: 'experience',
    label: 'EXPERIENCE',
    lead: '프로젝트 개발 경험',
    items: [
      { title: 'MYPASS', meta: 'Backend / AI', period: experienceOf('MYPASS').period },
      { title: 'YAKSSOOK', meta: 'Backend', period: experienceOf('YAKSSOOK').period },
      { title: 'MOABOM', meta: 'Backend', period: experienceOf('MOABOM').period },
    ],
    link: '#/projects',
    linkLabel: '플레이어에서 열기',
  },
  {
    id: 'awards',
    label: 'AWARDS & RECOGNITION',
    lead: '수상',
    // 수상 데이터(AWARDS)의 모든 항목을 그대로 보여준다: 수상명 · 관련 프로젝트 · 수상일
    // 수상일은 교육의 졸업 예정과 같은 정보 항목 형태로 보여 카드 무게를 맞춘다
    items: CAREER.find((c) => c.id === 'awards')!.items.map((a) => {
      const fact = (label: string) => a.facts?.find((f) => f.label === label)?.value;
      const project = PROJECTS.find((p) => p.nameKo === a.projects?.[0]);
      return {
        title: `${(fact('수여기관') ?? '').replace(/^\(사\)/, '')} ${a.title}`.trim(),
        meta: project?.name,
        facts: [{ label: '수상일', value: fact('수상일') ?? a.period ?? '' }],
      };
    }),
    link: '#/awards',
    linkLabel: '플레이어에서 상장 보기',
  },
  {
    id: 'activities',
    label: 'ACTIVITIES',
    lead: '대외활동',
    items: [
      { title: '학생회 홍보부장', period: careerItem('activities', '학생회 홍보부장').period },
      { title: 'AI 프로그래밍 교육 보조강사', period: careerItem('activities', '코드하나 대외활동').period },
      { title: '코딩봇 동아리', period: careerItem('activities', '전공 동아리 코딩봇').period },
    ],
    link: '#/activities',
    linkLabel: '플레이어에서 열기',
  },
];

// ── Main menu (LCD 메인 메뉴) ────────────────────────────────

export type MenuId = 'profile' | 'projects' | 'education' | 'activities' | 'awards' | 'certifications' | 'contact';

export const MENU: { id: MenuId; label: string; desc: string }[] = [
  { id: 'profile', label: 'MY PROFILE', desc: '자기소개, 개발 분야, 핵심 역량' },
  { id: 'projects', label: 'PROJECT LIST', desc: `프로젝트 ${PROJECTS.length}개 — 선택하면 상세 화면으로 들어갑니다` },
  { id: 'education', label: 'EDUCATION', desc: '학력 및 교육 이력' },
  { id: 'activities', label: 'ACTIVITIES', desc: '대외활동, 공모전, 학술활동' },
  { id: 'awards', label: 'AWARDS', desc: '수상 이력' },
  { id: 'certifications', label: 'CERTIFICATIONS', desc: '자격증' },
  { id: 'contact', label: 'CONTACT', desc: '메시지를 작성해 문의하기' },
];
