import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import {
  LegalDocument,
  LegalList,
  LegalSection,
  LegalTable,
} from "./LegalDocument";

// PrivacyKo의 번역본이다. 두 문서의 조항을 같이 고친다.
export function PrivacyEn({ effectiveDate }: { effectiveDate: string }) {
  return (
    <LegalDocument
      title="Privacy Policy"
      effectiveDate={`Effective date: ${effectiveDate}`}
    >
      <p>
        {LEGAL_OPERATOR.name} (the &quot;Operator&quot;) runs ImageGen (the
        &quot;Service&quot;), an AI image generation service. This Privacy
        Policy explains how we protect your personal information under the
        Personal Information Protection Act of Korea and how we handle related
        requests. This English version is a translation; if it differs from the
        Korean version, the Korean version prevails.
      </p>

      <LegalSection title="1. What we process and why">
        <p>
          We process only the personal information needed for the purposes
          below. Information needed to sign up is processed based on the consent
          you give when signing up and to perform our service agreement with
          you.
        </p>
        <LegalTable
          head={["When", "What", "Why"]}
          rows={[
            [
              "Signing up with email",
              "Email, nickname, password (stored with one-way encryption)",
              "Identifying you, login, email verification",
            ],
            [
              "Signing up with Kakao",
              "Kakao member ID, nickname, email and profile photo (if Kakao provides them)",
              "Identifying you, Kakao login",
            ],
            [
              "Signing up with Google",
              "Google account ID, email, name (used as your nickname), profile photo",
              "Identifying you, Google login",
            ],
            [
              "Editing your profile",
              "Profile photo (if you upload one)",
              "Showing your profile",
            ],
            [
              "Using the Service",
              "Generation and edit requests (prompts, images you upload for editing), generated images, comments, likes, credit and check-in records, notifications you receive",
              "Generating images, providing the gallery, comments and notifications, granting and refunding credits",
            ],
            [
              "Created automatically",
              "IP address, browser details, failed login records",
              "Limiting login attempts, protecting accounts, preventing abuse",
            ],
            [
              "If you turn on notifications",
              "Browser notification token",
              "Sending like, comment and generation-complete notifications",
            ],
            [
              "Optional consent",
              "Whether and when you agreed to receive service emails",
              "Sending service emails such as maintenance or major feature changes",
            ],
            [
              "When an error occurs",
              "Error details, member number, browser and device details, a recording of the screen just before the error (text, inputs and images are masked)",
              "Finding and fixing the cause of errors",
            ],
            [
              "Visit statistics",
              "Pages visited, device and browser details, cookie identifiers",
              "Service usage statistics",
            ],
          ]}
        />
        <p>
          We send service emails only if you agree, and we never send ads.
          Verification emails and notices required by law, such as changes to
          the Terms of Service or this Privacy Policy, are sent regardless of
          that choice.
        </p>
      </LegalSection>

      <LegalSection title="2. How long we keep it">
        <LegalList>
          <li>
            We keep member information until you delete your account. When you
            do, we replace your email and nickname with unidentifiable values
            and delete your password, Kakao member ID, Google account ID,
            notification token, profile photo and service email consent. Login
            sessions, verification email records, failed login records (IP and
            browser details) and your notifications are deleted as well.
          </li>
          <li>
            Generated images and their prompts, comments and likes are public
            posts in the gallery, so they remain after you delete your account
            and show &quot;탈퇴한 사용자&quot; (deleted user) as the author. You
            can delete any post you don&apos;t want to leave before deleting
            your account.
          </li>
          <li>
            Generation request, credit and check-in records remain as the basis
            for grants and refunds, but they are no longer linked to anything
            that identifies you.
          </li>
          <li>
            Error records and operational notices are kept for the period set by
            the companies listed below.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="3. Sharing with third parties">
        <p>
          We do not share your personal information with third parties, except
          where the law specifically requires it or an investigative agency
          requests it through a legal procedure.
        </p>
      </LegalSection>

      <LegalSection title="4. Processors and transfers abroad">
        <p>
          To provide the Service, we entrust the processing of personal
          information to the companies below. Information is sent to companies
          outside Korea over the internet (API) at the time you use the Service.
          This is necessary to perform our service agreement and is disclosed in
          this policy. Each company deletes the information once the purpose is
          fulfilled or its own retention period ends.
        </p>
        <LegalTable
          head={["Recipient (country)", "What", "Why", "When"]}
          rows={[
            [
              "OpenAI, L.L.C. (USA)",
              "Generation prompts",
              "DALL-E 3 image generation",
              "When you generate with that model",
            ],
            [
              "Google LLC (USA)",
              "Generation prompts, edit instructions, images uploaded for editing (original and reference images, edit area)",
              "Google Imagen and Nano Banana image generation, Nano Banana image editing, prompt enhancement and translation, gallery category suggestions",
              "When you request a generation or edit",
            ],
            [
              "TypeSafe AI (USA)",
              "Generation prompts, edit instructions",
              "Gallery category suggestions, sexual content prompt checks",
              "When you request a generation or edit",
            ],
            [
              "Google LLC – Firebase (USA)",
              "Browser notification token, notification content, visit statistics",
              "Sending browser notifications, usage statistics",
              "When a notification is sent or you visit a page",
            ],
            [
              "Functional Software, Inc. (Sentry, USA)",
              "Error details, member number, browser and device details",
              "Error monitoring",
              "When an error occurs",
            ],
            [
              "Discord Inc. (USA)",
              "Member number, error messages",
              "Operational notices",
              "When a sign-up, error or similar event occurs",
            ],
            [
              "NAVER Corp. (Korea)",
              "Email address, nickname",
              "Sending verification and service emails",
              "When an email is sent",
            ],
          ]}
        />
        <p>
          Prompts may be sent to these companies for enhancement, translation
          and category suggestions even when you generate with a local model.
          Please don&apos;t include information that identifies other people in
          your prompts. If you don&apos;t want your information transferred
          abroad, you can stop it by deleting your account, after which you can
          no longer use the Service.
        </p>
        <p>
          When you sign up or log in with Kakao, we receive your Kakao member
          ID, nickname and similar details from Kakao Corp. When you sign up or
          log in with Google, we receive your Google account ID, email, name and
          profile photo from Google LLC.
        </p>
      </LegalSection>

      <LegalSection title="5. How we destroy it">
        <p>
          When the retention period ends or you delete your account, we destroy
          your personal information without delay. Electronic files are erased
          so they can&apos;t be recovered or replaced with unidentifiable
          values. We don&apos;t process personal information on paper.
        </p>
      </LegalSection>

      <LegalSection title="6. Your rights">
        <p>
          You can ask at any time to access, correct or delete your personal
          information, or to stop processing it.
        </p>
        <LegalList>
          <li>
            Change your nickname, profile photo and service email preference in
            Edit profile.
          </li>
          <li>Delete your account from Edit profile.</li>
          <li>
            For anything else, email the privacy officer below. You can also
            make a request through a representative, and we will act on it
            without delay.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="7. Children under 14">
        <p>
          Only people aged 14 or older can sign up. If we learn that someone
          under 14 has signed up, we destroy that account&apos;s personal
          information without delay.
        </p>
      </LegalSection>

      <LegalSection title="8. Cookies and visit statistics">
        <p>We use cookies to:</p>
        <LegalList>
          <li>
            Keep you logged in and remember browsers you logged in from (account
            protection)
          </li>
          <li>Remember your language and whether you have visited before</li>
          <li>
            Verify Google login requests (login security, removed after 10
            minutes)
          </li>
          <li>
            Continue a Kakao or Google sign-up (removed when you finish or after
            30 minutes)
          </li>
          <li>
            Collect visit statistics (Google Analytics for Firebase). It gathers
            pages visited and device details for usage statistics and is not
            used for personalized ads.
          </li>
        </LegalList>
        <p>
          You can block cookies in your browser settings, but features that need
          login won&apos;t work. To block only visit statistics, use the{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline underline-offset-4"
          >
            Google Analytics opt-out browser add-on
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="9. Security measures">
        <LegalList>
          <li>
            Passwords are stored with one-way encryption; we never store the
            original.
          </li>
          <li>
            Login information is kept in cookies that scripts can&apos;t read,
            and traffic is encrypted (HTTPS).
          </li>
          <li>
            Login and verification email requests are rate-limited, and accounts
            are temporarily locked after repeated wrong passwords.
          </li>
          <li>
            Admin features are available only to accounts with admin rights.
          </li>
          <li>Screen text, inputs and images are masked in error records.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="10. Privacy officer">
        <p>
          For questions, complaints or remedies regarding personal information,
          contact the privacy officer below.
        </p>
        <LegalList>
          <li>Privacy officer: {LEGAL_OPERATOR.name}</li>
          {LEGAL_OPERATOR.contactEmail && (
            <li>
              Email:{" "}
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

      <LegalSection title="11. Remedies">
        <p>
          If you need advice or remedies for a privacy violation, you can
          contact the following Korean agencies.
        </p>
        <LegalList>
          <li>
            Personal Information Dispute Mediation Committee: 1833-6972
            (www.kopico.go.kr)
          </li>
          <li>Privacy Infringement Report Center: 118 (privacy.kisa.or.kr)</li>
          <li>Supreme Prosecutors&apos; Office: 1301 (www.spo.go.kr)</li>
          <li>Korean National Police Agency: 182 (ecrm.police.go.kr)</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="12. Changes to this policy">
        <p>
          This policy applies from the effective date above. If we change it, we
          will announce it in the Service 7 days before it takes effect (30 days
          for changes that are unfavorable to you or significant), and also by
          email for significant changes. See the{" "}
          <Link
            href="/terms"
            className="text-foreground underline underline-offset-4"
          >
            Terms of Service
          </Link>{" "}
          for the conditions of using the Service.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
