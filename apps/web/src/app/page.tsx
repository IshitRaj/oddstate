import { Footer } from "@/components/footer/footer";
import { footerData } from "@/components/footer/footer-data";
import { CorpusAtlas } from "@/components/home/corpus-atlas";
import { corpusAtlasData } from "@/components/home/corpus-atlas-data";
import { FixtureTransfer } from "@/components/home/fixture-transfer";
import { fixtureTransferSpecimen } from "@/components/home/fixture-transfer-data";
import { Hero } from "@/components/home/hero";
import { heroFaultSpecimen } from "@/components/home/hero-data";
import { NarrativeBridge } from "@/components/home/narrative-bridge";
import { OpenSourceClosing } from "@/components/home/open-source-closing";
import { openSourceData } from "@/components/home/open-source-data";
import { SpecimenBench } from "@/components/home/specimen-bench";
import { emojiLengthSpecimen } from "@/components/home/specimen-data";
import { VerifiedProof } from "@/components/home/verified-proof";
import { verifiedProofData } from "@/components/home/verified-proof-data";
import { Navigation } from "@/components/navigation/navigation";
import { ScrollRevealObserver } from "@/components/scroll-reveal-observer";
import { StructuredData } from "@/components/shared/structured-data";
import { siteAddress, staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/");

export default function HomePage() {
  return (
    <>
      <StructuredData
        data={{ "@type": "WebSite", name: "Oddstate", url: siteAddress("/") }}
      />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Hero specimen={heroFaultSpecimen} />
        <SpecimenBench specimen={emojiLengthSpecimen} />
        <NarrativeBridge />
        <CorpusAtlas atlas={corpusAtlasData} />
        <FixtureTransfer specimen={fixtureTransferSpecimen} />
        <VerifiedProof proof={verifiedProofData} />
        <OpenSourceClosing data={openSourceData} />
      </main>
      <Footer data={footerData} />
      <ScrollRevealObserver />
    </>
  );
}
