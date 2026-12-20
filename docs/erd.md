# ERD

`prisma/schema.prisma` 기준의 데이터베이스 구조입니다. Prisma 모델명이 별도로 매핑되지 않은 경우 실제 테이블명은 모델명과 같습니다.

## Table Summary

| Table | Purpose | Primary Key | Main Foreign Keys | Unique Constraints | Indexes |
| --- | --- | --- | --- | --- | --- |
| `User` | 사용자, 인증 제공자, 크레딧, 프로필 정보 | `id` | - | `email`, `nickname`, `kakaoId`, `googleId` | - |
| `EmailVerificationToken` | 이메일 인증 토큰 | `id` | `userId -> User.id` | `tokenHash` | `userId`, `expiresAt` |
| `LoginAttempt` | 비밀번호 실패 이력(로그인·탈퇴 확인). 계정 잠금을 칸(`trusted`)별로 센다 | `id` | `userId -> User.id` | - | `userId` |
| `GeneratedImage` | 생성된 이미지와 프롬프트/모델 정보 | `id` | `userId -> User.id` | - | `userId`, `createdAt`, `model` |
| `ImageLike` | 이미지 좋아요 | `id` | `userId -> User.id`, `imageId -> GeneratedImage.id` | `userId + imageId` | `userId`, `imageId` |
| `ImageComment` | 이미지 댓글과 대댓글 | `id` | `userId -> User.id`, `imageId -> GeneratedImage.id`, `parentId -> ImageComment.id` | - | `userId`, `imageId`, `parentId` |
| `credit_settings` | 모델별 크레딧 비용 설정 | `id` | - | - | - |
| `llm_settings` | LLM 번역/카테고리 설정 | `id` | - | - | - |
| `Category` | 이미지 카테고리 | `id` | - | `name`, `slug` | - |
| `Notification` | 좋아요/댓글 알림 | `id` | `userId -> User.id`, `actorId -> User.id`, `imageId -> GeneratedImage.id`, `commentId -> ImageComment.id` | - | `userId`, `isRead` |
| `CreditTransaction` | 크레딧 원장. `User.credits`가 바뀔 때마다 한 행([크레딧 원장](credits.md)) | `id` | `userId -> User.id`, `imageJobId -> ImageJob.id`, `attendanceCheckInId -> AttendanceCheckIn.id`, `adminId -> User.id` | `imageJobId + type`, `attendanceCheckInId` | `userId + id`, `adminId` |
| `_CategoryToGeneratedImage` | `Category`와 `GeneratedImage`의 Prisma 암시적 N:M 조인 테이블 | `A + B` | `A -> Category.id`, `B -> GeneratedImage.id` | `A + B` | `B` |

## Columns

### User

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `email` | `String` | Yes | - | Unique |
| `password` | `String` | No | - | 로컬 로그인 비밀번호 |
| `nickname` | `String` | Yes | - | Unique |
| `credits` | `Int` | Yes | `100` | 사용자 보유 크레딧. `creditService`만 바꾸고 바꿀 때마다 `CreditTransaction` 행을 남긴다 |
| `creditLedgerStartedAt` | `DateTime` | No | - | 크레딧 원장을 시작한 시각. 비어 있으면 원장 도입 전 계정이라 첫 변경 때 기초 잔액 행을 먼저 남긴다 |
| `role` | `UserRole` | Yes | `user` | `user`, `admin` |
| `provider` | `AuthProvider` | Yes | `local` | `local`, `kakao`, `google` |
| `emailVerified` | `Boolean` | Yes | `true` | 이메일 인증 여부 |
| `emailVerifiedAt` | `DateTime` | No | - | 이메일 인증 시각 |
| `kakaoId` | `String` | No | - | Unique, Kakao 고유 ID |
| `googleId` | `String` | No | - | Unique, Google 계정 고유 ID(ID 토큰의 `sub`) |
| `fcmToken` | `String` | No | - | FCM 토큰 |
| `profileImageUrl` | `String` | No | - | 프로필 이미지 URL |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |
| `deletedAt` | `DateTime` | No | - | 회원 탈퇴 시각. 행은 지우지 않고 개인정보만 지운다(익명화). 값이 있으면 작성자를 "탈퇴한 사용자"로 보인다 |
| `termsAgreedAt` | `DateTime` | No | - | 가입 필수 항목(만 14세 이상, 이용약관, 개인정보 수집·이용) 동의 시각. 이 기능 전에 가입한 계정은 비어 있다. 탈퇴해도 남긴다 |
| `termsVersion` | `VarChar(20)` | No | - | 동의한 약관 문서 버전(`LEGAL_VERSION`, 시행일) |
| `emailNoticeAgreedAt` | `DateTime` | No | - | 서비스 안내 메일 수신 동의 시각(선택). 비어 있으면 동의하지 않은 것. 탈퇴하면 비운다 |

### EmailVerificationToken

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id`, cascade delete |
| `tokenHash` | `String` | Yes | - | Unique |
| `expiresAt` | `DateTime` | Yes | - | 만료 시각 |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |

### LoginAttempt

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id` |
| `failedAt` | `DateTime` | Yes | `now()` | 실패 시각. 앱이 직접 넣고, 계정 잠금 창(15분)을 이 값으로 센다 |
| `trusted` | `Boolean` | Yes | `false` | 신뢰 칸의 실패인지. 이 계정으로 인증했다는 증거(로그인했던 브라우저의 쿠키, 로그인 세션)가 있는 요청이면 true다. 칸마다 따로 잠근다 |
| `ipAddress` | `String` | No | - | 요청 IP |
| `userAgent` | `String` | No | - | 브라우저/클라이언트 정보 |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### GeneratedImage

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id` |
| `prompt` | `String @db.Text` | Yes | - | 원본 프롬프트 |
| `translatedPrompt` | `String @db.Text` | No | - | 번역 프롬프트 |
| `enhancedPrompt` | `String @db.Text` | No | - | 프롬프트 보정 결과(생성은 묘사, 편집은 지시문). 상세 페이지 본문 |
| `imageUrl` | `String` | Yes | - | 생성 이미지 URL |
| `model` | `String` | Yes | - | 사용 모델 |
| `size` | `String` | Yes | `"1024x1024"` | 이미지 크기 |
| `ratio` | `String` | Yes | `"1:1"` | 이미지 비율 |
| `editData` | `String @db.Text` | No | - | 편집 데이터 |
| `editedImageUrl` | `String` | No | - | 편집 이미지 URL |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### ImageLike

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id`, cascade delete |
| `imageId` | `Int` | Yes | - | FK to `GeneratedImage.id`, cascade delete |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |

### ImageComment

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id`, cascade delete |
| `imageId` | `Int` | Yes | - | FK to `GeneratedImage.id`, cascade delete |
| `content` | `String @db.Text` | Yes | - | 댓글 내용 |
| `parentId` | `Int` | No | - | FK to `ImageComment.id`, cascade delete |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### credit_settings

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `1` | PK, 단일 설정 레코드 용도 |
| `dallE3` | `Int` | Yes | `20` | DALL-E 3 크레딧 비용 |
| `stableDiffusionXl` | `Int` | Yes | `5` | Stable Diffusion XL 크레딧 비용 |
| `googleImagen` | `Int` | Yes | `20` | Google Imagen 크레딧 비용 |
| `nanoBanana` | `Int` | Yes | `20` | Nano Banana 크레딧 비용 |
| `zImage` | `Int` | Yes | `10` | Z-Image 크레딧 비용 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### llm_settings

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `1` | PK, 단일 설정 레코드 용도 |
| `provider` | `String` | Yes | `"ollama"` | LLM 제공자 |
| `geminiModel` | `String` | Yes | `"gemini-2.5-flash-lite"` | Gemini 모델명 |
| `ollamaModel` | `String` | Yes | `"gemma3:4b"` | Ollama 모델명 |
| `translateEnabled` | `Boolean` | Yes | `true` | 쓰지 않음(번역은 늘 돈다). 다음 배포에서 지운다 |
| `promptEnhanceEnabled` | `Boolean` | Yes | `true` | 생성·편집 폼의 프롬프트 보정 허용 여부 |
| `categoryEnabled` | `Boolean` | Yes | `true` | 카테고리 추천 사용 여부 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### Category

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `name` | `String` | Yes | - | Unique |
| `slug` | `String` | Yes | - | Unique, URL-friendly 이름 |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |
| `updatedAt` | `DateTime` | Yes | `@updatedAt` | 수정 시각 |

### Notification

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK |
| `userId` | `Int` | Yes | - | FK to `User.id`, 알림 수신자, cascade delete |
| `actorId` | `Int` | Yes | - | FK to `User.id`, 알림 발생자, cascade delete |
| `type` | `NotificationType` | Yes | - | `LIKE`, `COMMENT` |
| `message` | `String` | No | - | 알림 메시지 |
| `isRead` | `Boolean` | Yes | `false` | 읽음 여부 |
| `imageId` | `Int` | No | - | FK to `GeneratedImage.id`, cascade delete |
| `commentId` | `Int` | No | - | FK to `ImageComment.id`, cascade delete |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |

### CreditTransaction

| Column | Type | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `id` | `Int` | Yes | `autoincrement()` | PK. 사용자별로 이 순서가 잔액이 바뀐 순서다 |
| `userId` | `Int` | Yes | - | FK to `User.id`, restrict delete |
| `type` | `CreditTransactionType` | Yes | - | 변동 종류 |
| `amount` | `Int` | Yes | - | 부호 있는 변동량(차감은 음수) |
| `balanceAfter` | `Int` | Yes | - | 이 행을 반영한 뒤 잔액 |
| `imageJobId` | `Int` | No | - | FK to `ImageJob.id`, restrict delete. 생성·편집 차감과 환불. `(imageJobId, type)` 유니크 |
| `attendanceCheckInId` | `Int` | No | - | FK to `AttendanceCheckIn.id`, restrict delete, Unique. 출석 보상 |
| `adminId` | `Int` | No | - | FK to `User.id`, restrict delete. 관리자 조정을 한 관리자 |
| `memo` | `String(255)` | No | - | 관리자 메모. 관리자 화면에만 보인다 |
| `createdAt` | `DateTime` | Yes | `now()` | 생성 시각 |

## Relationships

| From | To | Cardinality | Field | Delete Rule |
| --- | --- | --- | --- | --- |
| `User` | `EmailVerificationToken` | 1:N | `EmailVerificationToken.userId` | Cascade |
| `User` | `LoginAttempt` | 1:N | `LoginAttempt.userId` | Not specified |
| `User` | `GeneratedImage` | 1:N | `GeneratedImage.userId` | Not specified |
| `User` | `ImageLike` | 1:N | `ImageLike.userId` | Cascade |
| `GeneratedImage` | `ImageLike` | 1:N | `ImageLike.imageId` | Cascade |
| `User` | `ImageComment` | 1:N | `ImageComment.userId` | Cascade |
| `GeneratedImage` | `ImageComment` | 1:N | `ImageComment.imageId` | Cascade |
| `ImageComment` | `ImageComment` | 1:N self relation | `ImageComment.parentId` | Cascade |
| `GeneratedImage` | `Category` | N:M | implicit `_CategoryToGeneratedImage` | Prisma default |
| `User` | `Notification` | 1:N recipient | `Notification.userId` | Cascade |
| `User` | `Notification` | 1:N actor | `Notification.actorId` | Cascade |
| `GeneratedImage` | `Notification` | 1:N optional | `Notification.imageId` | Cascade |
| `ImageComment` | `Notification` | 1:N optional | `Notification.commentId` | Cascade |
| `User` | `CreditTransaction` | 1:N | `CreditTransaction.userId` | Restrict |
| `User` | `CreditTransaction` | 1:N admin | `CreditTransaction.adminId` | Restrict |
| `ImageJob` | `CreditTransaction` | 1:N(종류별 최대 1) | `CreditTransaction.imageJobId` | Restrict |
| `AttendanceCheckIn` | `CreditTransaction` | 1:0..1 | `CreditTransaction.attendanceCheckInId` | Restrict |

## Mermaid ERD

```mermaid
erDiagram
  User ||--o{ EmailVerificationToken : verifies
  User ||--o{ LoginAttempt : has
  User ||--o{ GeneratedImage : creates
  User ||--o{ ImageLike : likes
  User ||--o{ ImageComment : writes
  User ||--o{ Notification : receives
  User ||--o{ Notification : acts
  GeneratedImage ||--o{ ImageLike : has
  GeneratedImage ||--o{ ImageComment : has
  ImageComment ||--o{ ImageComment : replies
  GeneratedImage }o--o{ Category : categorized
  GeneratedImage ||--o{ Notification : triggers
  ImageComment ||--o{ Notification : triggers
  User ||--o{ CreditTransaction : owns
  User ||--o{ CreditTransaction : adjusts

  User {
    Int id PK
    String email UK
    String password
    String nickname UK
    Int credits
    DateTime creditLedgerStartedAt
    UserRole role
    AuthProvider provider
    Boolean emailVerified
    DateTime emailVerifiedAt
    String kakaoId UK
    String googleId UK
    String fcmToken
    String profileImageUrl
    DateTime createdAt
    DateTime updatedAt
  }

  EmailVerificationToken {
    Int id PK
    Int userId FK
    String tokenHash UK
    DateTime expiresAt
    DateTime createdAt
  }

  LoginAttempt {
    Int id PK
    Int userId FK
    DateTime failedAt
    Boolean trusted
    String ipAddress
    String userAgent
    DateTime createdAt
    DateTime updatedAt
  }

  GeneratedImage {
    Int id PK
    Int userId FK
    Text prompt
    Text translatedPrompt
    String imageUrl
    String model
    String size
    String ratio
    Text editData
    String editedImageUrl
    DateTime createdAt
    DateTime updatedAt
  }

  ImageLike {
    Int id PK
    Int userId FK
    Int imageId FK
    DateTime createdAt
  }

  ImageComment {
    Int id PK
    Int userId FK
    Int imageId FK
    Text content
    Int parentId FK
    DateTime createdAt
    DateTime updatedAt
  }

  CreditSettings {
    Int id PK
    Int dallE3
    Int stableDiffusionXl
    Int googleImagen
    Int nanoBanana
    Int zImage
    DateTime updatedAt
  }

  LlmSettings {
    Int id PK
    String provider
    String geminiModel
    String ollamaModel
    Boolean translateEnabled
    Boolean promptEnhanceEnabled
    Boolean categoryEnabled
    DateTime updatedAt
  }

  Category {
    Int id PK
    String name UK
    String slug UK
    DateTime createdAt
    DateTime updatedAt
  }

  Notification {
    Int id PK
    Int userId FK
    Int actorId FK
    NotificationType type
    String message
    Boolean isRead
    Int imageId FK
    Int commentId FK
    DateTime createdAt
  }

  CreditTransaction {
    Int id PK
    Int userId FK
    CreditTransactionType type
    Int amount
    Int balanceAfter
    Int imageJobId FK
    Int attendanceCheckInId FK
    Int adminId FK
    String memo
    DateTime createdAt
  }
```

## Enums

| Enum | Values |
| --- | --- |
| `UserRole` | `user`, `admin` |
| `AuthProvider` | `local`, `kakao`, `google` |
| `NotificationType` | `LIKE`, `COMMENT` |
| `CreditTransactionType` | `OPENING_BALANCE`, `SIGNUP_BONUS`, `GENERATION_CHARGE`, `GENERATION_REFUND`, `ATTENDANCE_REWARD`, `ADMIN_ADJUSTMENT`, `WITHDRAWAL_FORFEIT` |
