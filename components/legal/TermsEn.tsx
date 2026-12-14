import { Link } from "@/i18n/navigation";
import { LEGAL_OPERATOR } from "@/constants/legal.constants";
import { LegalDocument, LegalList, LegalSection } from "./LegalDocument";

// TermsKo의 번역본이다. 두 문서의 조항을 같이 고친다.
export function TermsEn({ effectiveDate }: { effectiveDate: string }) {
  return (
    <LegalDocument
      title="Terms of Service"
      effectiveDate={`Effective date: ${effectiveDate}`}
    >
      <p>
        This English version is a translation; if it differs from the Korean
        version, the Korean version prevails.
      </p>

      <LegalSection title="Article 1 (Purpose)">
        <p>
          These Terms set out the rights and obligations of{" "}
          {LEGAL_OPERATOR.name} (the &quot;Operator&quot;) and members, and the
          conditions for using ImageGen (the &quot;Service&quot;), an AI image
          generation service provided by the Operator.
        </p>
      </LegalSection>

      <LegalSection title="Article 2 (Definitions)">
        <LegalList ordered>
          <li>
            A &quot;member&quot; is a person who agrees to these Terms, signs up
            and uses the Service.
          </li>
          <li>
            &quot;Credits&quot; are in-service units used to generate and edit
            images.
          </li>
          <li>
            &quot;Content&quot; is everything a member leaves in the Service,
            including prompts, uploaded images, generated images and comments.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 3 (Posting and changes)">
        <LegalList ordered>
          <li>The Operator posts these Terms in the Service.</li>
          <li>
            The Operator may change these Terms within the limits of applicable
            law. Changes and their effective date are announced in the Service 7
            days in advance (30 days for changes unfavorable to members), and
            unfavorable changes are also sent by email.
          </li>
          <li>
            Members who don&apos;t agree with the changes may delete their
            account. Continuing to use the Service after the effective date
            means you agree to the changed Terms.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 4 (Signing up)">
        <LegalList ordered>
          <li>
            Anyone aged 14 or older can sign up with email, a Kakao account or a
            Google account by agreeing to these Terms and to the collection and
            use of personal information. If you sign up with email, you must
            verify it before you can log in.
          </li>
          <li>
            If you sign up with someone else&apos;s information or false
            information, the Operator may cancel the account or restrict its
            use.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 5 (Managing your account)">
        <p>
          You are responsible for your account and password and must not let
          others use them. If you find that your account has been compromised,
          change your password right away and tell the Operator.
        </p>
      </LegalSection>

      <LegalSection title="Article 6 (What the Service offers and changes)">
        <LegalList ordered>
          <li>
            The Service offers AI image generation and editing, a gallery for
            sharing generated images, likes and comments, notifications and
            check-ins.
          </li>
          <li>
            The Service is run by an individual, and some models run on the
            Operator&apos;s personal server. When that server is off, requests
            are queued and processed in order once it is back on, so results may
            be delayed.
          </li>
          <li>
            The Operator may change the models, features, credit costs and
            limits offered, or suspend all or part of the Service. Ending the
            Service will be announced 30 days in advance.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 7 (Credits)">
        <LegalList ordered>
          <li>
            Credits are granted for free, for example on sign-up and check-in.
            They can&apos;t be bought, exchanged for money or transferred to
            another account.
          </li>
          <li>
            Credits are spent when you request a generation or edit and are
            returned if the request fails, is canceled or expires.
          </li>
          <li>
            When you delete your account, remaining credits are lost, and
            unprocessed requests are canceled without returning their credits.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 8 (Publishing and using content)">
        <LegalList ordered>
          <li>
            Images generated with the Service are published in the gallery
            together with their prompts and can be seen by other users and
            search engines. Comments are public as well. You can delete your
            images and comments at any time.
          </li>
          <li>
            You allow the Operator to use your content to the extent needed to
            run and promote the Service (storing, displaying, creating
            thumbnails and appearing in search). This permission ends when you
            delete the content.
          </li>
          <li>
            Rights in AI-generated images follow applicable law and each AI
            model provider&apos;s policies. The Operator doesn&apos;t guarantee
            the accuracy or quality of results or that they don&apos;t infringe
            others&apos; rights, and you must follow applicable law when using
            generated images.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 9 (Prohibited conduct)">
        <p>Members must not:</p>
        <LegalList>
          <li>
            Create or post content that breaks the law or infringes others&apos;
            rights (copyright, portrait rights, reputation, etc.)
          </li>
          <li>
            Create images that sexualize real people, impersonate them or spread
            false information
          </li>
          <li>Create content that sexualizes children or minors</li>
          <li>
            Create or post content that promotes hatred, discrimination or
            violence
          </li>
          <li>
            Put other people&apos;s personal information in prompts or comments
          </li>
          <li>
            Disrupt the Service, for example by sending mass requests with
            automated tools
          </li>
          <li>
            Use someone else&apos;s account, or buy, sell or lend accounts
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 10 (Removing posts and restricting use)">
        <p>
          If a member breaks these Terms, the Operator may delete or hide the
          content and, depending on the severity, restrict the use of the
          Service or suspend the account. Members may raise objections with the
          Operator.
        </p>
      </LegalSection>

      <LegalSection title="Article 11 (Deleting your account)">
        <LegalList ordered>
          <li>You can delete your account at any time from Edit profile.</li>
          <li>
            When you do, your account information is deleted or made
            unidentifiable as described in the{" "}
            <Link
              href="/privacy"
              className="text-foreground underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            . Generated images and comments remain in the gallery with
            &quot;탈퇴한 사용자&quot; (deleted user) as the author, so delete
            anything you don&apos;t want to leave before deleting your account.
          </li>
          <li>
            You can&apos;t delete your account while an image is being
            generated.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 12 (Limitation of liability)">
        <LegalList ordered>
          <li>
            The Service is provided for free. Unless there is intent or gross
            negligence, the Operator is not liable for damages arising from the
            use of the Service.
          </li>
          <li>
            The Operator is not liable when the Service can&apos;t be provided
            for reasons beyond its control, such as natural disasters, outages
            of external AI services or networks, or power failures and
            breakdowns of the Operator&apos;s server.
          </li>
          <li>
            Members are responsible for the content they create and for disputes
            arising from its use.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Article 13 (Notices)">
        <p>
          The Operator notifies members in the Service or by the email used to
          sign up. Notices for all members may be given by posting them in the
          Service for at least 7 days instead of notifying each member.
        </p>
      </LegalSection>

      <LegalSection title="Article 14 (Governing law and jurisdiction)">
        <p>
          These Terms and the use of the Service are governed by the laws of the
          Republic of Korea, and disputes are handled by the competent court
          under the Civil Procedure Act.
        </p>
      </LegalSection>

      <LegalSection title="Addendum">
        <p>These Terms apply from the effective date above.</p>
      </LegalSection>
    </LegalDocument>
  );
}
