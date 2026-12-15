import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import { LegalDocument, LegalList, LegalSection } from "./LegalDocument";

const linkClassName = "text-foreground underline underline-offset-4";

// 문구는 messages/<언어>/legal.json의 terms에 있다. 서비스 동작(크레딧·탈퇴·공개 범위)이 바뀌면
// 두 언어를 함께 고치고 LEGAL_VERSION을 올린다.
export async function TermsDocument({
  effectiveDate,
}: {
  effectiveDate: string;
}) {
  const tLegal = await getTranslations("legal");
  const t = await getTranslations("legal.terms");

  return (
    <LegalDocument
      title={t("title")}
      effectiveDate={tLegal("effectiveDate", { date: effectiveDate })}
      notice={tLegal("translationNotice")}
    >
      <LegalSection title={t("purpose.title")}>
        <p>{t("purpose.body", { operator: LEGAL_OPERATOR.name })}</p>
      </LegalSection>

      <LegalSection title={t("definitions.title")}>
        <LegalList ordered>
          <li>{t("definitions.member")}</li>
          <li>{t("definitions.credit")}</li>
          <li>{t("definitions.content")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("changes.title")}>
        <LegalList ordered>
          <li>{t("changes.posting")}</li>
          <li>{t("changes.notice")}</li>
          <li>{t("changes.disagree")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("signup.title")}>
        <LegalList ordered>
          <li>{t("signup.eligibility")}</li>
          <li>{t("signup.falseInfo")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("account.title")}>
        <p>{t("account.body")}</p>
      </LegalSection>

      <LegalSection title={t("service.title")}>
        <LegalList ordered>
          <li>{t("service.features")}</li>
          <li>{t("service.personalServer")}</li>
          <li>{t("service.changes")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("credits.title")}>
        <LegalList ordered>
          <li>{t("credits.free")}</li>
          <li>{t("credits.refund")}</li>
          <li>{t("credits.withdrawal")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("content.title")}>
        <LegalList ordered>
          <li>{t("content.public")}</li>
          <li>{t("content.license")}</li>
          <li>{t("content.aiRights")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("prohibited.title")}>
        <p>{t("prohibited.intro")}</p>
        <LegalList>
          <li>{t("prohibited.illegal")}</li>
          <li>{t("prohibited.realPeople")}</li>
          <li>{t("prohibited.minors")}</li>
          <li>{t("prohibited.hate")}</li>
          <li>{t("prohibited.personalInfo")}</li>
          <li>{t("prohibited.disruption")}</li>
          <li>{t("prohibited.accounts")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("restriction.title")}>
        <p>{t("restriction.body")}</p>
      </LegalSection>

      <LegalSection title={t("withdrawal.title")}>
        <LegalList ordered>
          <li>{t("withdrawal.anytime")}</li>
          <li>
            {t.rich("withdrawal.data", {
              privacy: (chunks) => (
                <Link href="/privacy" className={linkClassName}>
                  {chunks}
                </Link>
              ),
            })}
          </li>
          <li>{t("withdrawal.generating")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("liability.title")}>
        <LegalList ordered>
          <li>{t("liability.free")}</li>
          <li>{t("liability.forceMajeure")}</li>
          <li>{t("liability.userContent")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("notices.title")}>
        <p>{t("notices.body")}</p>
      </LegalSection>

      <LegalSection title={t("law.title")}>
        <p>{t("law.body")}</p>
      </LegalSection>

      <LegalSection title={t("addendum.title")}>
        <p>{t("addendum.body")}</p>
      </LegalSection>
    </LegalDocument>
  );
}
