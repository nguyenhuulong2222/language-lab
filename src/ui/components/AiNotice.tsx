/**
 * The AI label (content-safety rule 3, point a). In every non-English language whose locale file
 * has no named human reviewer, every screen carries this notice: the translation is AI-generated,
 * may contain errors, and the English version is the correct one. It is a compact bar (pass 1b): one
 * short line in the chosen language ("App text translated by AI") with an info icon, the full English
 * sentence under it (it states all three: AI, may have mistakes, English is correct), and "More" with
 * the full sentence in the chosen language and "legal lines stay in English".
 */
import { ENGLISH_MESSAGES, isLocaleReviewed } from "../../i18n";
import { useLanguage, useT } from "../../i18n/react";
import { ArrowRightIcon, InfoIcon } from "./icons";
import "./AiNotice.css";
export function AiNotice() {
  const t = useT();
  const language = useLanguage();
  if (isLocaleReviewed(language)) return null;
  return (
    <div className="ai-notice" role="note">
      <div className="ll-container ai-notice__inner">
        <InfoIcon className="ai-notice__icon" />
        <div className="ai-notice__body">
          <p className="ai-notice__line">{t("aiNotice.short")}</p>
          <p className="ai-notice__english" lang="en">
            {ENGLISH_MESSAGES["aiNotice.text"]}
          </p>
          <details className="ai-notice__more">
            <summary className="ai-notice__summary">
              <ArrowRightIcon className="ai-notice__chevron" />
              <span>{t("aiNotice.more")}</span>
            </summary>
            <p className="ai-notice__detail">{t("aiNotice.text")}</p>
            <p className="ai-notice__detail">{t("aiNotice.legalEnglish")}</p>
          </details>
        </div>
      </div>
    </div>
  );
}
