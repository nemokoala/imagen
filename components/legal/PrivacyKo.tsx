import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import {
  LegalDocument,
  LegalList,
  LegalSection,
  LegalTable,
} from "./LegalDocument";

// 본문은 코드가 실제로 수집·전송하는 것에 맞춘다. 수집 항목이나 외부 서비스가 바뀌면 이 문서와
// PrivacyEn, 가입 화면의 요약(messages/*/auth.json의 consent.privacy*)을 함께 고치고 LEGAL_VERSION을 올린다.
export function PrivacyKo({ effectiveDate }: { effectiveDate: string }) {
  return (
    <LegalDocument
      title="개인정보 처리방침"
      effectiveDate={`시행일: ${effectiveDate}`}
    >
      <p>
        {LEGAL_OPERATOR.name}(이하 &quot;운영자&quot;)은 AI 이미지 생성 서비스
        ImageGen(이하 &quot;서비스&quot;)을 운영하며, 「개인정보 보호법」에 따라
        이용자의 개인정보를 보호하고 관련 고충을 빠르게 처리하기 위해 다음과
        같이 개인정보 처리방침을 둡니다.
      </p>

      <LegalSection title="1. 처리하는 개인정보와 목적">
        <p>
          운영자는 아래 목적에 필요한 개인정보만 처리합니다. 회원가입에 필요한
          정보는 가입할 때 받은 동의와 서비스 이용계약의 이행을 근거로
          처리합니다.
        </p>
        <LegalTable
          head={["구분", "항목", "목적"]}
          rows={[
            [
              "이메일로 가입",
              "이메일, 닉네임, 비밀번호(일방향 암호화해 저장)",
              "회원 식별, 로그인, 이메일 인증",
            ],
            [
              "카카오로 가입",
              "카카오 회원번호, 닉네임, 이메일·프로필 사진(카카오가 제공하는 경우)",
              "회원 식별, 카카오 로그인",
            ],
            [
              "Google로 가입",
              "Google 계정 ID, 이메일, 이름(닉네임으로 씀), 프로필 사진",
              "회원 식별, Google 로그인",
            ],
            ["프로필 수정", "프로필 사진(올린 경우)", "프로필 표시"],
            [
              "서비스 이용",
              "생성·편집 요청 내용(프롬프트, 편집에 올린 이미지), 생성한 이미지, 댓글, 좋아요, 크레딧·출석 기록, 받은 알림",
              "이미지 생성, 갤러리·댓글·알림 제공, 크레딧 지급과 환불",
            ],
            [
              "자동으로 생성되는 정보",
              "접속 IP 주소, 브라우저 정보, 로그인 실패 기록",
              "로그인 시도 제한, 계정 보호, 부정 이용 방지",
            ],
            [
              "알림을 켠 경우",
              "브라우저 알림 토큰",
              "좋아요·댓글·생성 완료 알림 발송",
            ],
            [
              "선택 동의",
              "서비스 안내 메일 수신 동의 여부와 시각",
              "점검·주요 기능 변경 같은 서비스 안내 메일 발송",
            ],
            [
              "오류가 난 경우",
              "오류 내용, 회원 번호, 브라우저·기기 정보, 오류 직전 화면 동작 기록(화면의 글자·입력값·이미지는 가려서 수집)",
              "오류 원인 파악과 수정",
            ],
            [
              "방문 통계",
              "방문한 페이지, 기기·브라우저 정보, 쿠키 식별자",
              "서비스 이용 통계",
            ],
          ]}
        />
        <p>
          서비스 안내 메일은 동의한 경우에만 보내며 광고는 보내지 않습니다. 인증
          메일, 이용약관·개인정보 처리방침 변경처럼 법령에 따라 알려야 하는
          내용은 수신 동의와 관계없이 보냅니다.
        </p>
      </LegalSection>

      <LegalSection title="2. 보유·이용 기간">
        <LegalList>
          <li>
            회원 정보는 회원 탈퇴 시까지 보유합니다. 탈퇴하면 이메일·닉네임을
            알아볼 수 없는 값으로 바꾸고, 비밀번호·카카오 회원번호·Google 계정
            ID·알림 토큰·프로필 사진·안내 메일 수신 동의를 지웁니다. 로그인
            세션, 인증 메일 기록, 로그인 실패 기록(IP·브라우저 정보), 받은
            알림도 함께 지웁니다.
          </li>
          <li>
            생성한 이미지와 그 프롬프트, 댓글, 좋아요는 갤러리에 공개된
            게시물이라 탈퇴한 뒤에도 남고 작성자는 &quot;탈퇴한 사용자&quot;로
            표시됩니다. 남기고 싶지 않은 게시물은 탈퇴 전에 직접 지울 수
            있습니다.
          </li>
          <li>
            생성 요청·크레딧·출석 기록은 지급과 환불의 근거라 탈퇴한 뒤에도
            남지만, 회원을 알아볼 수 있는 정보와는 연결되지 않습니다.
          </li>
          <li>
            오류 기록과 운영 알림은 아래 위탁받은 회사가 정한 기간 동안
            보관됩니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="3. 개인정보의 제3자 제공">
        <p>
          운영자는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에
          특별한 규정이 있거나 수사기관이 법령에 정한 절차에 따라 요구하는
          경우에는 예외로 합니다.
        </p>
      </LegalSection>

      <LegalSection title="4. 처리 위탁과 국외 이전">
        <p>
          운영자는 서비스를 제공하기 위해 아래 회사에 개인정보 처리를 맡깁니다.
          대한민국 밖의 회사로는 서비스를 이용하는 시점에 인터넷(API)으로
          전송되며, 이는 서비스 이용계약의 이행에 필요한 위탁으로 이 처리방침에
          공개합니다. 각 회사는 위탁 목적을 마치거나 그 회사가 정한 보관 기간이
          지나면 정보를 지웁니다.
        </p>
        <LegalTable
          head={["받는 자(국가)", "항목", "목적", "시기"]}
          rows={[
            [
              "OpenAI, L.L.C.(미국)",
              "생성 프롬프트",
              "DALL-E 3 이미지 생성",
              "해당 모델로 생성할 때",
            ],
            [
              "Google LLC(미국)",
              "생성 프롬프트, 편집 지시문, 편집에 올린 이미지(원본·참고 이미지, 편집 영역)",
              "Google Imagen·Nano Banana 이미지 생성, Nano Banana 이미지 편집, 프롬프트 보정·번역, 갤러리 카테고리 추천",
              "생성·편집을 요청할 때",
            ],
            [
              "TypeSafe AI(미국)",
              "생성 프롬프트, 편집 지시문",
              "갤러리 카테고리 추천, 선정성 프롬프트 검사",
              "생성·편집을 요청할 때",
            ],
            [
              "Google LLC – Firebase(미국)",
              "브라우저 알림 토큰, 알림 내용, 방문 통계 정보",
              "브라우저 알림 발송, 이용 통계",
              "알림을 보낼 때, 페이지를 방문할 때",
            ],
            [
              "Functional Software, Inc.(Sentry, 미국)",
              "오류 정보, 회원 번호, 브라우저·기기 정보",
              "오류 모니터링",
              "오류가 났을 때",
            ],
            [
              "Discord Inc.(미국)",
              "회원 번호, 오류 문구",
              "운영 알림",
              "가입·오류 등이 생겼을 때",
            ],
            [
              "네이버 주식회사(대한민국)",
              "이메일 주소, 닉네임",
              "인증·안내 메일 발송",
              "메일을 보낼 때",
            ],
          ]}
        />
        <p>
          프롬프트는 로컬 모델로 생성할 때도 보정·번역·카테고리 추천을 위해 위
          회사로 전송될 수 있습니다. 프롬프트에는 다른 사람을 알아볼 수 있는
          정보를 넣지 마세요. 국외 이전을 원하지 않으면 회원 탈퇴로 이전을 멈출
          수 있으며, 이 경우 서비스를 이용할 수 없습니다.
        </p>
        <p>
          카카오로 가입하거나 로그인하면 주식회사 카카오에서 카카오
          회원번호·닉네임 등을, Google로 가입하거나 로그인하면 Google LLC에서
          Google 계정 ID·이메일·이름·프로필 사진을 받습니다.
        </p>
      </LegalSection>

      <LegalSection title="5. 파기 절차와 방법">
        <p>
          보유 기간이 끝나거나 회원이 탈퇴하면 지체 없이 개인정보를 파기합니다.
          전자 파일은 복구할 수 없는 방법으로 지우거나 알아볼 수 없는 값으로
          바꿉니다. 종이 문서로는 개인정보를 처리하지 않습니다.
        </p>
      </LegalSection>

      <LegalSection title="6. 이용자의 권리와 행사 방법">
        <p>
          이용자는 언제든지 자신의 개인정보를 열람하고 정정·삭제하거나 처리를
          멈추라고 요구할 수 있습니다.
        </p>
        <LegalList>
          <li>
            닉네임·프로필 사진과 서비스 안내 메일 수신은 프로필 수정에서
            바꿉니다.
          </li>
          <li>회원 탈퇴는 프로필 수정의 회원 탈퇴에서 할 수 있습니다.</li>
          <li>
            그 밖의 요구는 아래 개인정보 보호책임자에게 이메일로 보내 주세요.
            대리인을 통해서도 요구할 수 있으며, 운영자는 지체 없이 조치합니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="7. 만 14세 미만 아동">
        <p>
          서비스는 만 14세 이상만 가입할 수 있습니다. 만 14세 미만이 가입한
          사실을 알게 되면 해당 계정의 개인정보를 지체 없이 파기합니다.
        </p>
      </LegalSection>

      <LegalSection title="8. 쿠키와 방문 통계">
        <p>서비스는 다음 목적으로 쿠키를 씁니다.</p>
        <LegalList>
          <li>로그인 유지와 로그인했던 브라우저 표시(계정 보호)</li>
          <li>언어 설정, 첫 방문 여부</li>
          <li>Google 로그인 요청 확인(로그인 보안, 10분이 지나면 사라짐)</li>
          <li>카카오·Google 가입 진행(가입을 마치거나 30분이 지나면 사라짐)</li>
          <li>
            방문 통계(Google Analytics for Firebase). 방문한 페이지와 기기
            정보를 모아 이용 통계를 내며, 맞춤형 광고에는 쓰지 않습니다.
          </li>
        </LegalList>
        <p>
          브라우저 설정에서 쿠키 저장을 막을 수 있지만, 막으면 로그인이 필요한
          기능을 쓸 수 없습니다. 방문 통계만 막으려면{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline underline-offset-4"
          >
            Google 애널리틱스 차단 부가기능
          </a>
          을 쓸 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="9. 안전성 확보 조치">
        <LegalList>
          <li>비밀번호는 일방향 암호화해 저장하고 원문은 저장하지 않습니다.</li>
          <li>
            로그인 정보는 스크립트가 읽을 수 없는 쿠키에 두고, 전송 구간을
            암호화(HTTPS)합니다.
          </li>
          <li>
            로그인·인증 메일 요청 횟수를 제한하고, 비밀번호를 여러 번 틀리면
            계정을 잠시 잠급니다.
          </li>
          <li>관리자 기능은 관리자 권한이 있는 계정만 쓸 수 있습니다.</li>
          <li>
            오류 기록을 모을 때 화면의 글자·입력값·이미지는 가려서 보냅니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="10. 개인정보 보호책임자">
        <p>
          개인정보 처리에 관한 문의, 불만, 피해 구제는 아래 보호책임자에게
          연락해 주세요.
        </p>
        <LegalList>
          <li>보호책임자: {LEGAL_OPERATOR.name}</li>
          {LEGAL_OPERATOR.contactEmail && (
            <li>
              이메일:{" "}
              <a
                href={`mailto:${LEGAL_OPERATOR.contactEmail}`}
                className="text-foreground underline underline-offset-4"
              >
                {LEGAL_OPERATOR.contactEmail}
              </a>
            </li>
          )}
        </LegalList>
      </LegalSection>

      <LegalSection title="11. 권익침해 구제 방법">
        <p>
          개인정보 침해로 상담이나 구제가 필요하면 아래 기관에 문의할 수
          있습니다.
        </p>
        <LegalList>
          <li>개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)</li>
          <li>개인정보침해신고센터: 118 (privacy.kisa.or.kr)</li>
          <li>대검찰청: 1301 (www.spo.go.kr)</li>
          <li>경찰청: 182 (ecrm.police.go.kr)</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="12. 처리방침의 변경">
        <p>
          이 처리방침은 위 시행일부터 적용합니다. 내용을 바꾸면 시행 7일
          전(이용자에게 불리하거나 중요한 변경은 30일 전)부터 서비스 화면에
          알리고, 중요한 변경은 이메일로도 알립니다. 서비스 이용 조건은{" "}
          <Link
            href="/terms"
            className="text-foreground underline underline-offset-4"
          >
            이용약관
          </Link>
          에서 확인할 수 있습니다.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
