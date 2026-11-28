import { CHAIN_IDS } from '@seer-pm/sdk';
import type { Address } from 'viem';
import { THELYSON_BOOK_OUTCOMES } from './thelyson';

export const DEFAULT_MARKET_CHAIN_ID = CHAIN_IDS.gnosis;

/**
 * One level of a chained "Other" market (see chained-other-markets guide).
 * Level i+1 is a conditional market whose parent outcome is level i's `otherIndex`.
 */
export type ChainedMarketLevel = {
  marketId: Address;
  /** Index of the "Other" outcome that feeds the next level; null on the last level. */
  otherIndex: number | null;
};

export type MarketOverride = {
  title: string;
  description?: string;
  /** Key under `submissions/ipfs-manifest.json` → `markets` */
  submissionsMarket?: string;
  /**
   * Exact outcome title → submission folder id in the manifest.
   * Also matches when the outcome title equals the folder id.
   */
  submissions?: Record<string, string>;
  /** Exact outcome title → public portfolio / website URL. */
  portfolios?: Record<string, string>;
  /** Key under `submissions/submission-details.json` → `markets` */
  detailsMarket?: string;
  /** Exact outcome title → entry id (title, description, preview) in the details file. */
  details?: Record<string, string>;
  /**
   * Carousel curation keys: `${submissionId}/${fileName}`.
   * When `carouselInclude` is non-empty, only those images appear.
   * Otherwise all images appear except `carouselExclude`.
   */
  carouselInclude?: string[];
  carouselExclude?: string[];
  /** Carousel heading; defaults to "Designs". */
  carouselTitle?: string;
  /** Force white slide frame (dark logos the detector misses). */
  carouselLightBg?: string[];
  /** Never apply white slide frame (false positives). */
  carouselNoLightBg?: string[];
  /**
   * Ordered levels (root first) when the opportunity spans several chained markets.
   * The UI shows them as a single flat list; the root market id is the config key.
   */
  chainedMarkets?: ChainedMarketLevel[];
  /** Display label for the last level's "Other" outcome (a real "none of the listed" option). */
  finalOtherLabel?: string;
};

export const MARKET_OVERRIDES: Record<string, MarketOverride> = {
  '0xc2b8E25675db9977AD14BcA62b655E4aa6B36683': {
    title: 'Seer Merch for Devcon Mumbai',
    description:
      'This market is used to choose which Seer merch designs will be produced for Devcon Mumbai.\n\nCommunity ideas were collected and turned into design mockups. Each design is listed as an outcome of this multicategorical market. Once the market resolves, 5 designs become the official Seer merch for Devcon Mumbai.\n\nWinning submissions get printed and earn $100 in trading credits each.',
    submissionsMarket: 'seer-devcon-2026-merch',
    submissions: {
      'Purple Seer Apparel Set :Tshirt+hat': 'Purple Seer Apparel Set (Tshirt+hat)_',
      'Proof of Belonging Tshirt': 'Proof of Belonging Tshirt',
      'See What The Market Believes T shirt': 'See What The Market Believes T shirt',
      'Seer Apparel Purple Set : Hoodie+hat': 'Seer Apparel Purple Set (Hoodie+hat)_',
      'Seer Polo : Predict Everything. See Tomorrow.':
        'Seer Polo _  _Predict Everything. See Tomorrow._',
      'Seer Falcon Hoodie': 'Seer Falcon Hoodie_',
      'Seer merch full set: Tshirt, stickers and bottles':
        'Seer merch full set_ Tshirt, stickers and bottles',
      'Seer prediction chart Tshirt': 'Seer prediction chart Tshirt',
      'The Future, In Sight Seer Tshirt': 'The Future, In Sight Seer Tshirt',
      'Minimal purple-on-lavender eye graphic Seer Merch set: tote bag +tshirt':
        'Minimal purple-on-lavender eye graphic Seer Merch set_ tote bag +tshirt_',
      'White and Cyan Seer mersh set: Hoodie +tshirt':
        'White and Cyan Seer mersh set_ Hoodie +tshirt',
      'Minimalist Seer Mersh set: Hoodies+ tote bag+ cap':
        'Minimalist Seer Mersh set_ Hoodies+ tote bag+ cap',
      'Minimalist purple Seer hoodie': 'Minimalist purple Seer hoodie',
      'Seer prediction Journal': 'Seer prediction Journal_',
      'Minimalist black Seer hoodie': 'Minimalist black Seer hoodie',
      'Seer Compass Shirt': 'Seer Compass Shirt',
      'The Seer eye Oversized T shirt': 'The Seer eye Oversized T shirt',
    },
  },
  '0xe7850b0d928aa40ab8732BD323Fa4F6Ef3c24B8a': {
    title: 'Seer Rebrand Contest',
    description:
      'This market is used to choose which visual identity Seer will select for its rebrand.\n\nEvery submission is listed as an outcome of this multi-scalar market. Traders buy shares in the direction they believe the team will pick. Final selection stays with the team, with market prices as the community signal.\n\nThe winning entry receives $3,000. The top 5 submissions by price also receive Seer credits.',
    submissionsMarket: 'seer-rebrand',
    submissions: {
      'Electric Foundation': '@hypedsgn-Electric Foundation',
      Convergent: '@abiyebee-Convergent',
      'Constellation Oracle': '@syntropicregen-Constellation Oracle',
      Prism: 'Mohammad-Prism',
      'Civic Signal': '@brodaviktor-Civic Signal',
      'Your only base layer for decision infrastructure.':
        '@Kaysolo58-Your only base layer for decision infrastructure',
      'Geometric + Initial': '@posifer001-Geometric + Initial',
      'Signal Dark': '@ajitu871287-Signal Dark',
      Datum: '@2reb_fl-Datum',
      'Resolution Mark': 'Elijah- Resolution Mark',
      'Crow Minimal': '@sue2432-Crow Minimal',
      Converge: 'asa_wagmi-Converge',
      'Sleek for Seer': '@Ergamjee-Sleek for Seer',
      'Signal Convergence': 'MrFroggert -Signal Convergence',
      'Purple Horizon': 'Schofield-Purple Horizon',
      'The Composable Identity': 'Melissa-The Composable Identity',
    },
    portfolios: {
      'Electric Foundation':
        'https://www.behance.net/gallery/252825507/Seer-Brand-Identity-App-Redesign',
      'Civic Signal': 'https://seercivicsignal.netlify.app',
      'Your only base layer for decision infrastructure.':
        'https://www.behance.net/gallery/253579443/Seer-Rebrand',
      'Geometric + Initial': 'https://www.behance.net/gallery/253587035/_',
      'Signal Dark': 'https://seer-app--chiomashura400.replit.app',
      'Sleek for Seer':
        'https://www.behance.net/gallery/253606531/Seer-Brand-Identity',
    },
  },
  '0x8b3C7f3f09f6A85353926D8ee0f12decc1C9A5e8': {
    title: 'Seer AI Job Board Name',
    description:
      'Seer is experimenting with a futarchy-run organization that will build a job board for AI: humans and AIs post tasks, AI completes them and gets paid in crypto. Step one is picking the name.\n\nEvery name suggested by the community is listed as an outcome. Traders buy shares in the name they believe will be adopted.\n\nThe chosen name earns $1,000 in crypto (if Seer can use it). By suggesting a name, its author transfers all rights to it, effective only once the $1,000 is paid. If several people suggested the same name, the earliest reply wins.',
    chainedMarkets: [
      { marketId: '0x8b3C7f3f09f6A85353926D8ee0f12decc1C9A5e8', otherIndex: 78 },
      { marketId: '0xf6A42aF200C181Df45e0f3Fd49D58F5D57bb7D35', otherIndex: 78 },
      { marketId: '0x144364dB8EDD6225248fE9d02f77ECc3ec0E4C4c', otherIndex: null },
    ],
    finalOtherLabel: 'None of the listed names',
  },
  '0x99dC260548aCaFE5fac7Fc81F4D4d01198161567': {
    title: 'Seer Rebrand Contest Part II',
    description:
      'This market is used to choose which design Seer will adopt for its six interfaces, in Part II of the Seer Rebrand Contest.\n\nStarting from the Electric Foundation brand kit, each submission designs six connected interfaces: the Seer homepage, the Seer app, Deep, Futarchy, Opportunity Markets and Risk Pricing. Every eligible submission is listed as an outcome of this multicategorical market. Traders buy shares in the design they believe the team will pick. The Seer team votes to pick the winner and its vote is final, with market prices as the community signal.\n\nThe winning submission receives the 0.5 ETH poidh bounty plus 4,000 USDC from Seer. If a Seer team submission wins, the 0.5 ETH goes to the highest-ranked non-internal submission and no USDC is paid.',
    detailsMarket: 'seer-rebrand-part-2',
    details: {
      'Electric Foundation, applied': 'poidh-comment-1303',
      'Signal Over Noise': 'poidh-comment-1305',
      'Seer EF: Decision Infrastructure': 'form-khanawais5898',
      Convergence: 'poidh-claim-171',
      'Six Interfaces (@MariaBazooka)': 'form-mariabazooka',
      'Jamesdesign.eth': 'poidh-claim-175',
      'One Protocol, Five Ways to See': 'poidh-claim-178',
      'Two Readers': 'poidh-claim-184',
      'One Shell, Six Surfaces': 'poidh-claim-198',
      'Seer Signal (@Coolhat1156451)': 'poidh-claim-200',
      'Shared Horizons': 'poidh-claim-201',
      'Six Interfaces, One Protocol': 'poidh-claim-204',
      'Motion-Driven Brand Experience': 'form-dubem_kin',
      'Convergent Signal': 'poidh-claim-218',
      'Six Interfaces / Electric Foundation': 'poidh-claim-220',
      "Who's Asking?": 'poidh-claim-223',
      'Six connected Seer surfaces (@LeoxCrane)': 'poidh-claim-225',
      'Live Wire': 'poidh-claim-227',
      'One Signal': 'poidh-claim-233',
      'Six interfaces. One information layer. (@VipulPapriwal)': 'poidh-claim-235',
      'Line of Sight': 'poidh-claim-238',
      'SEER / SIGNAL': 'poidh-claim-247',
      'Quiet Field': 'poidh-claim-251',
      PRISM: 'poidh-claim-252',
      'Seer in liquid glass': 'poidh-claim-263',
      Continuum: 'poidh-claim-286',
      'Redefining the Digital Experience': 'form-spoton_9',
      Jey: 'poidh-claim-291',
      'Seer Six (@kaminariouji)': 'poidh-claim-293',
      'Seer Six Interfaces by Abuldst': 'poidh-claim-297',
      'One Market Book, Six Windows': 'poidh-claim-304',
      Juxtoposed: 'poidh-claim-305',
      'With Receipts': 'poidh-claim-309',
      'Six Lenses': 'poidh-claim-311',
      'Electric Foundation kit applied to all six (@___ifeanyi___)': 'poidh-claim-313',
      'One Line, Many Signals': 'poidh-claim-315',
      'Tactile Precision': 'poidh-claim-317',
      'Electric Foundation Protocol Matrix': 'poidh-claim-318',
      'Seer, wired': 'poidh-claim-320',
      'A Question First': 'poidh-claim-321',
      'Markets for Better Decisions': 'poidh-claim-322',
      'One motion contract': 'poidh-claim-324',
      'One Foundation, Six Experiences': 'poidh-claim-339',
      'One question in. Every answer priced.': 'poidh-claim-340',
      'Seer Ecosystem (@D3_kingz)': 'poidh-claim-341',
      JuxtoposedV2: 'poidh-claim-342',
      RISKLINE: 'poidh-claim-343',
      'Su (@sue2432)': 'form-sue2432',
      'The Seer Spectrum': 'form-salmi_meli',
      'Seer, Redesigned for Information Finance': 'poidh-claim-351',
      'One infra for information finance': 'poidh-claim-352',
      Seerrevamp: 'poidh-claim-359',
      'InfoFi: ask the market before you decide': 'poidh-claim-360',
      'Seer: Information Finance (@pleasuretech_)': 'poidh-claim-363',
      'Sleek for Seer': 'poidh-claim-364',
      'SEER PREDATOR': 'poidh-claim-365',
      'Seer Redesign (@dietlambchop)': 'poidh-claim-369',
      'Seer Serenity': 'poidh-claim-370',
      'Midnight Seer': 'poidh-claim-371',
      'Shielded Signal Launchpad': 'poidh-claim-372',
      Bolt: 'poidh-claim-373',
      'Odds in Depth': 'poidh-claim-374',
      'Current Events': 'poidh-claim-377',
      'Many Futures': 'poidh-claim-378',
      'Seer Beta': 'poidh-claim-379',
      'The Observatory': 'poidh-claim-380',
    },
  },
  '0xe639cd2Cb0a3B3aE6B277D226Cd0983A3FFa5Af3': {
    title: 'Risk Pricing Name',
    description:
      'Risk Pricing (risk.seer.pm) helps people compare market estimates of risk across DeFi assets, and it needs a new name.\n\nEvery eligible name submitted to the bounty is listed as an outcome. Traders buy shares in the name they believe Seer will adopt. The Seer team votes to pick the winner and its vote is final, with market prices as the community signal.\n\nThe chosen name earns the 0.5 ETH poidh bounty. If a Seer team submission wins, the prize goes to the highest-ranked non-internal submission.',
    chainedMarkets: [
      { marketId: '0xe639cd2Cb0a3B3aE6B277D226Cd0983A3FFa5Af3', otherIndex: 60 },
      { marketId: '0x711566561716288e86F5245b5c457CCbF8f89615', otherIndex: null },
    ],
    finalOtherLabel: 'None of the listed names',
  },
  '0x721D26f77e9d0Cc25B540af979C5e8e0A8f2B96a': {
    title: 'Thélyson Prize Grand Prix',
    description:
      'Thélyson is a literary prize where every book is written by an AI. This market is used to choose which of the 198 submitted books wins the Grand Prix.\n\nEvery submitted book is listed as an outcome. Traders buy shares in the book they believe will win. The top ten or so books by price become the finalists, and the highest-ranked one wins the Grand Prix.\n\nThe Grand Prix is $5,000, and every gift from patrons is added to it. Human jurors then read the finalists to the end and award the Special Mention, $1,000, to their favorite.',
    detailsMarket: 'thelyson-prize',
    details: THELYSON_BOOK_OUTCOMES,
    carouselTitle: 'Books',
    chainedMarkets: [
      { marketId: '0x721D26f77e9d0Cc25B540af979C5e8e0A8f2B96a', otherIndex: 66 },
      { marketId: '0x42E05A352BA4f0A9C1a28d449E17844c97257B23', otherIndex: 66 },
      { marketId: '0x3b31FD716d7149E3D2040E920836EC08Aa8cC719', otherIndex: null },
    ],
    finalOtherLabel: 'None of the listed books',
  },
};

export const CONFIGURED_MARKET_IDS = Object.keys(MARKET_OVERRIDES);

export function getMarketOverride(marketId: string): MarketOverride | undefined {
  const needle = marketId.toLowerCase();
  const key = Object.keys(MARKET_OVERRIDES).find((k) => k.toLowerCase() === needle);
  return key ? MARKET_OVERRIDES[key] : undefined;
}

export function getMarketDisplayTitle(
  marketId: string,
  fallbackName: string | null | undefined
): string {
  return getMarketOverride(marketId)?.title ?? fallbackName ?? 'Market';
}

export function getChainedLevels(marketId: string): ChainedMarketLevel[] | undefined {
  const levels = getMarketOverride(marketId)?.chainedMarkets;
  return levels && levels.length > 1 ? levels : undefined;
}
