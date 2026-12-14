import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import { LegalDocument, LegalList, LegalSection } from "./LegalDocument";

// 서비스 동작(크레딧·탈퇴·공개 범위)이 바뀌면 이 문서와 TermsEn을 함께 고치고 LEGAL_VERSION을 올린다.
export function TermsKo({ effectiveDate }: { effectiveDate: string }) {
  return (
    <LegalDocument title="이용약관" effectiveDate={`시행일: ${effectiveDate}`}>
      <LegalSection title="제1조 (목적)">
        <p>
          이 약관은 {LEGAL_OPERATOR.name}(이하 &quot;운영자&quot;)이 제공하는 AI
          이미지 생성 서비스 ImageGen(이하 &quot;서비스&quot;)을 이용하는 데
          필요한 운영자와 회원의 권리·의무와 이용 조건을 정합니다.
        </p>
      </LegalSection>

      <LegalSection title="제2조 (정의)">
        <LegalList ordered>
          <li>
            &quot;회원&quot;은 이 약관에 동의하고 가입해 서비스를 이용하는
            사람입니다.
          </li>
          <li>
            &quot;크레딧&quot;은 이미지를 생성·편집할 때 쓰는 서비스 안의
            이용권입니다.
          </li>
          <li>
            &quot;콘텐츠&quot;는 회원이 입력한 프롬프트·올린 이미지, 서비스로
            생성한 이미지, 댓글 등 서비스에 남긴 모든 것입니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제3조 (약관의 게시와 변경)">
        <LegalList ordered>
          <li>운영자는 이 약관을 서비스 화면에 게시합니다.</li>
          <li>
            운영자는 관련 법령을 어기지 않는 범위에서 약관을 바꿀 수 있습니다.
            바꿀 때는 시행 7일 전(회원에게 불리한 변경은 30일 전)부터 바뀐
            내용과 시행일을 서비스 화면에 알리고, 불리한 변경은 이메일로도
            알립니다.
          </li>
          <li>
            회원은 바뀐 약관에 동의하지 않으면 탈퇴할 수 있습니다. 시행일
            이후에도 서비스를 계속 쓰면 바뀐 약관에 동의한 것으로 봅니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제4조 (회원가입)">
        <LegalList ordered>
          <li>
            만 14세 이상인 사람은 이 약관과 개인정보 수집·이용에 동의하고
            이메일, 카카오 계정 또는 Google 계정으로 가입할 수 있습니다.
            이메일로 가입하면 이메일 인증을 마쳐야 로그인할 수 있습니다.
          </li>
          <li>
            다른 사람의 정보로 가입하거나 사실과 다른 정보를 넣은 경우 운영자는
            가입을 취소하거나 이용을 제한할 수 있습니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제5조 (계정 관리)">
        <p>
          회원은 자신의 계정과 비밀번호를 직접 관리하며 다른 사람에게 쓰게
          해서는 안 됩니다. 계정이 도용된 것을 알게 되면 바로 비밀번호를 바꾸고
          운영자에게 알려야 합니다.
        </p>
      </LegalSection>

      <LegalSection title="제6조 (서비스의 내용과 변경)">
        <LegalList ordered>
          <li>
            서비스는 AI 이미지 생성·편집, 생성한 이미지를 공유하는 갤러리,
            좋아요·댓글, 알림, 출석 체크 등을 제공합니다.
          </li>
          <li>
            서비스는 개인이 운영하며, 일부 모델은 운영자의 개인 서버에서
            실행됩니다. 이 서버가 꺼져 있으면 요청은 접수해 두었다가 서버가
            켜지면 차례로 처리하므로 결과가 늦어질 수 있습니다.
          </li>
          <li>
            운영자는 제공하는 모델, 기능, 크레딧 비용과 한도를 바꾸거나 서비스의
            전부 또는 일부를 중단할 수 있습니다. 서비스를 끝낼 때는 30일 전에
            알립니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제7조 (크레딧)">
        <LegalList ordered>
          <li>
            크레딧은 가입·출석 체크 등으로 무료로 지급되며 돈으로 사거나 바꿀 수
            없습니다. 다른 계정에 넘길 수 없습니다.
          </li>
          <li>
            생성·편집을 요청할 때 크레딧을 먼저 쓰고, 요청이 실패하거나
            취소·만료되면 돌려줍니다.
          </li>
          <li>
            회원이 탈퇴하면 남은 크레딧은 사라지고, 처리되지 않은 요청은
            취소되며 그 크레딧은 돌려주지 않습니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제8조 (콘텐츠의 공개와 이용)">
        <LegalList ordered>
          <li>
            서비스로 생성한 이미지는 프롬프트와 함께 갤러리에 공개되어 다른
            이용자와 검색 엔진이 볼 수 있습니다. 댓글도 공개됩니다. 회원은
            자신이 생성한 이미지와 댓글을 언제든 지울 수 있습니다.
          </li>
          <li>
            회원은 서비스를 운영·홍보하는 데 필요한 범위(저장, 화면 표시, 썸네일
            생성, 검색 노출)에서 운영자가 회원의 콘텐츠를 쓰도록 허락합니다. 이
            허락은 회원이 콘텐츠를 지우면 끝납니다.
          </li>
          <li>
            AI로 생성한 이미지의 권리 관계는 관련 법령과 각 AI 모델 제공자의
            정책을 따릅니다. 운영자는 생성 결과의 정확성, 품질, 다른 사람의 권리
            침해 여부를 보증하지 않으며, 회원은 생성한 이미지를 쓸 때 관련
            법령을 지켜야 합니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제9조 (금지 행위)">
        <p>회원은 다음 행위를 해서는 안 됩니다.</p>
        <LegalList>
          <li>
            법령에 어긋나거나 다른 사람의 권리(저작권·초상권·명예 등)를 침해하는
            콘텐츠를 만들거나 올리는 행위
          </li>
          <li>
            실제 인물을 성적으로 묘사하거나 사칭·허위 사실을 퍼뜨리기 위한
            이미지를 만드는 행위
          </li>
          <li>아동·청소년을 성적으로 묘사하는 콘텐츠를 만드는 행위</li>
          <li>혐오·차별·폭력을 부추기는 콘텐츠를 만들거나 올리는 행위</li>
          <li>다른 사람의 개인정보를 프롬프트나 댓글에 넣는 행위</li>
          <li>
            자동화 도구로 대량 요청을 보내는 등 서비스 운영을 방해하는 행위
          </li>
          <li>다른 사람의 계정을 쓰거나 계정을 사고팔거나 빌려주는 행위</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제10조 (게시물 삭제와 이용 제한)">
        <p>
          회원이 이 약관을 어기면 운영자는 해당 콘텐츠를 지우거나 공개를 막고,
          위반 정도에 따라 서비스 이용을 제한하거나 계정을 정지할 수 있습니다.
          회원은 이에 이의가 있으면 운영자에게 알릴 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="제11조 (회원 탈퇴)">
        <LegalList ordered>
          <li>회원은 프로필 수정에서 언제든지 탈퇴할 수 있습니다.</li>
          <li>
            탈퇴하면 계정 정보는{" "}
            <Link
              href="/privacy"
              className="text-foreground underline underline-offset-4"
            >
              개인정보 처리방침
            </Link>
            에 따라 지우거나 알아볼 수 없게 바꿉니다. 생성한 이미지와 댓글은
            갤러리에 남고 작성자는 &quot;탈퇴한 사용자&quot;로 표시되므로,
            남기고 싶지 않으면 탈퇴 전에 직접 지워야 합니다.
          </li>
          <li>이미지를 생성하는 중에는 끝날 때까지 탈퇴할 수 없습니다.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제12조 (책임의 제한)">
        <LegalList ordered>
          <li>
            서비스는 무료로 제공됩니다. 운영자는 고의 또는 중대한 과실이 없는 한
            서비스 이용으로 생긴 손해를 책임지지 않습니다.
          </li>
          <li>
            천재지변, 외부 AI 서비스·통신망 장애, 운영자 서버의 정전·고장처럼
            운영자가 막을 수 없는 사유로 서비스를 제공하지 못한 경우 책임을 지지
            않습니다.
          </li>
          <li>
            회원이 만든 콘텐츠와 그 사용으로 생긴 분쟁은 해당 회원이 책임집니다.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="제13조 (알림)">
        <p>
          운영자는 회원에게 알릴 일이 있으면 서비스 화면이나 가입한 이메일로
          알립니다. 전체 회원에게 알릴 일은 서비스 화면에 7일 이상 게시하는
          것으로 개별 알림을 대신할 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection title="제14조 (준거법과 관할)">
        <p>
          이 약관과 서비스 이용에는 대한민국 법을 적용하며, 분쟁이 생기면
          민사소송법에 따른 관할 법원에서 다룹니다.
        </p>
      </LegalSection>

      <LegalSection title="부칙">
        <p>이 약관은 위 시행일부터 적용합니다.</p>
      </LegalSection>
    </LegalDocument>
  );
}
