import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import {
  LegalDocument,
  LegalList,
  LegalSection,
  LegalTable,
} from "./LegalDocument";

const linkClassName = "text-foreground underline underline-offset-4";

// 표의 행 순서. 문구는 messages/<언어>/legal.json의 privacy.collect.rows·privacy.processors.rows에 있다.
const COLLECT_ROWS = [
  "emailSignup",
  "kakaoSignup",
  "googleSignup",
  "profile",
  "usage",
  "automatic",
  "notifications",
  "optional",
  "errors",
  "statistics",
] as const;

const PROCESSOR_ROWS = [
  "openai",
  "google",
  "typesafe",
  "firebase",
  "sentry",
  "discord",
  "naver",
] as const;

// 본문은 코드가 실제로 수집·전송하는 것에 맞춘다. 수집 항목이나 외부 서비스가 바뀌면 두 언어의 legal.json과
// 가입 화면의 요약(auth.json의 consent.privacy*)을 함께 고치고 LEGAL_VERSION을 올린다.
export async function PrivacyDocument({
  effectiveDate,
}: {
  effectiveDate: string;
}) {
  const tLegal = await getTranslations("legal");
  const t = await getTranslations("legal.privacy");

  return (
    <LegalDocument
      title={t("title")}
      effectiveDate={tLegal("effectiveDate", { date: effectiveDate })}
      notice={tLegal("translationNotice")}
    >
      <p>{t("intro", { operator: LEGAL_OPERATOR.name })}</p>

      <LegalSection title={t("collect.title")}>
        <p>{t("collect.intro")}</p>
        <LegalTable
          head={[
            t("collect.head.when"),
            t("collect.head.what"),
            t("collect.head.why"),
          ]}
          rows={COLLECT_ROWS.map((row) => [
            t(`collect.rows.${row}.when`),
            t(`collect.rows.${row}.what`),
            t(`collect.rows.${row}.why`),
          ])}
        />
        <p>{t("collect.emailNotice")}</p>
      </LegalSection>

      <LegalSection title={t("retention.title")}>
        <LegalList>
          <li>{t("retention.member")}</li>
          <li>{t("retention.posts")}</li>
          <li>{t("retention.records")}</li>
          <li>{t("retention.processors")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("thirdParty.title")}>
        <p>{t("thirdParty.body")}</p>
      </LegalSection>

      <LegalSection title={t("processors.title")}>
        <p>{t("processors.intro")}</p>
        <LegalTable
          head={[
            t("processors.head.recipient"),
            t("processors.head.what"),
            t("processors.head.why"),
            t("processors.head.when"),
          ]}
          rows={PROCESSOR_ROWS.map((row) => [
            t(`processors.rows.${row}.recipient`),
            t(`processors.rows.${row}.what`),
            t(`processors.rows.${row}.why`),
            t(`processors.rows.${row}.when`),
          ])}
        />
        <p>{t("processors.prompts")}</p>
        <p>{t("processors.socialLogin")}</p>
      </LegalSection>

      <LegalSection title={t("destruction.title")}>
        <p>{t("destruction.body")}</p>
      </LegalSection>

      <LegalSection title={t("rights.title")}>
        <p>{t("rights.intro")}</p>
        <LegalList>
          <li>{t("rights.profile")}</li>
          <li>{t("rights.withdraw")}</li>
          <li>{t("rights.other")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("children.title")}>
        <p>{t("children.body")}</p>
      </LegalSection>

      <LegalSection title={t("cookies.title")}>
        <p>{t("cookies.intro")}</p>
        <LegalList>
          <li>{t("cookies.login")}</li>
          <li>{t("cookies.preferences")}</li>
          <li>{t("cookies.googleState")}</li>
          <li>{t("cookies.socialSignup")}</li>
          <li>{t("cookies.analytics")}</li>
        </LegalList>
        <p>
          {t.rich("cookies.refuse", {
            optout: (chunks) => (
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClassName}
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </LegalSection>

      <LegalSection title={t("security.title")}>
        <LegalList>
          <li>{t("security.password")}</li>
          <li>{t("security.cookies")}</li>
          <li>{t("security.rateLimit")}</li>
          <li>{t("security.admin")}</li>
          <li>{t("security.masking")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("officer.title")}>
        <p>{t("officer.intro")}</p>
        <LegalList>
          <li>{t("officer.name", { name: LEGAL_OPERATOR.name })}</li>
          <li>
            {t.rich("officer.email", {
              email: LEGAL_OPERATOR.contactEmail,
              link: (chunks) => (
                <a
                  href={`mailto:${LEGAL_OPERATOR.contactEmail}`}
                  className={linkClassName}
                >
                  {chunks}
                </a>
              ),
            })}
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("remedies.title")}>
        <p>{t("remedies.intro")}</p>
        <LegalList>
          <li>{t("remedies.kopico")}</li>
          <li>{t("remedies.kisa")}</li>
          <li>{t("remedies.spo")}</li>
          <li>{t("remedies.police")}</li>
        </LegalList>
      </LegalSection>

      <LegalSection title={t("changes.title")}>
        <p>
          {t.rich("changes.body", {
            terms: (chunks) => (
              <Link href="/terms" className={linkClassName}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
