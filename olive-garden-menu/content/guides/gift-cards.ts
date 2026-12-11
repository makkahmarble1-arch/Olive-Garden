import type { GuidePageContent } from "@/lib/types";

/**
 * /gift-cards: "Olive Garden Gift Cards 2026" (2026-12-11, owner approval of
 * topic and outline the same day).
 * Fact log: research/seo/gift-cards/FACT_VERIFICATION.md (F1-F22).
 * Keywords and intent: research/seo/gift-cards/KEYWORD_RESEARCH.md.
 *
 * Rules:
 * - Only facts from Olive Garden's and Darden's official gift card pages, FAQ,
 *   and card terms. Where they differ (redeeming restaurants), the binding terms
 *   (S4) win and the page says the list can change.
 * - Owner decision 2026-12-11: no phone numbers on the page. Buying, balance and
 *   reload steps are plain text (no links); the only external link is the
 *   Olive Garden website in the Sources box.
 * - Never state retailer prices or discounts (Costco, Sam's Club...), tipping or
 *   catering redemption rules, or a holiday bonus offer: none are verified.
 * - Meal examples use the shared menu data (prices last verified November 2026).
 * - SEASONAL UPDATE: the deal status and the Christmas shipping count are for
 *   December 2026. Re-check the official gift card page before each holiday
 *   season and update the fact log, the dates and `verifiedAt`.
 */

const REVIEWED = "2026-12-11";

export const giftCardsGuide: GuidePageContent = {
  slug: "gift-cards",
  name: "Gift Cards",
  status: "published",
  primaryKeyword: "olive garden gift card",
  secondaryKeywords: [
    "olive garden gift cards",
    "olive garden gift card balance",
    "check olive garden gift card balance",
    "olive garden gift card deals",
    "olive garden gift card discount",
    "olive garden gift card online",
    "olive garden egift card",
    "does olive garden gift card expire",
    "can you use olive garden gift card at longhorn",
    "darden gift card",
    "reload olive garden gift card",
    "gift card",
    "egift",
  ],
  searchIntent:
    "Learn how to buy, send, check, reload and use an Olive Garden gift card, whether there is a holiday deal, where else it works, and what it buys.",
  menuTitle: "Olive Garden Gift Cards 2026",
  metaTitle: "Olive Garden Gift Card 2026: Balance, Deals & Where to Use",
  metaDescription:
    "Olive Garden gift cards explained: how to buy and send one, check the balance, the December 2026 deal status, where else it works, and what $25-$100 buys.",
  h1: "Olive Garden Gift Cards 2026: Balance, Deals and Where to Use Them",
  intro: [
    "Olive Garden gift cards come as a physical card or an eGift, never expire, and carry no fees. You can also use them at seven other Darden restaurants, including LongHorn Steakhouse and Cheddar’s Scratch Kitchen.",
    "This guide puts every rule in one place: how to buy and send a card, how long delivery takes, the current deal status, how to check and reload the balance, and what a $25, $50 or $100 card actually buys on today’s menu.",
  ],
  contentReviewedAt: REVIEWED,
  verifiedAt: "2026-12-11",
  heroFacts: [{ label: "Gift card rules", value: "from Olive Garden’s and Darden’s official gift card pages and card terms, USA" }],
  // Owner-supplied illustration; owner decision 2026-12-11 to use it (docs/IMAGE_MANIFEST.md "Guide images").
  photoHero: {
    eyebrow: "Gift Card Guide · Holidays 2026",
    image: {
      src: "/images/guides/olive-garden-gift-card.webp",
      width: 1672,
      height: 941,
      alt: "Illustration of a green gift card with an olive branch on an olive-green envelope",
    },
    caption: "Illustration supplied by the site owner; not an official Olive Garden gift card design.",
  },
  highlights: {
    heading: "Olive Garden Gift Cards at a Glance",
    items: [
      { value: "Never expires", label: "No inactivity, maintenance, or service fees", icon: "calendar", tone: "olive" },
      { value: "8 restaurants", label: "Works at LongHorn, Cheddar’s, Yard House, and more", icon: "store", tone: "sage" },
      { value: "Same-day eGift", label: "Sent by email now, or on a date you choose", icon: "mail", tone: "red" },
      { value: "Up to 3 cards", label: "In one online To Go order", icon: "cart", tone: "gold" },
      { value: "Reloadable", label: "Up to $2,000 per card per day, if it has a PIN", icon: "refresh", tone: "olive" },
      { value: "No bonus offer", label: "On the official gift card page, December 2026", icon: "gift", tone: "red" },
    ],
  },
  jumpLabel: "Jump to the quick answers",
  tableAnchor: "quick-answers",
  tableHeading: "Olive Garden Gift Card Quick Answers",
  tableIntro: ["The questions people ask most, answered from the official card terms and FAQ."],
  mainStaticTableId: "gift-card-quick-answers",
  searchKind: "Guide",
  sections: [
    {
      id: "ways-to-buy",
      heading: "Ways to Buy an Olive Garden Gift Card",
      blocks: [
        {
          type: "paragraph",
          text: "Olive Garden sells gift cards online and in its restaurants. Online, you choose between a digital card sent by email and a physical card sent by mail. Darden also sells the cards through other authorized retailers and distributors.",
        },
        { type: "staticTable", id: "gift-card-types" },
        {
          type: "subheading",
          text: "How to buy one online",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Open the gift cards page on the Olive Garden website.",
            "Choose a digital eGift or a physical card, and pick the amount.",
            "For an eGift, enter the recipient’s email address and choose same-day or a future delivery date. For a physical card, enter the mailing address and a shipping method.",
            "Add a personal message, pay, and keep the order confirmation until the card arrives.",
          ],
        },
        {
          type: "note",
          text: "Gift cards for Olive Garden restaurants in Canada are sold separately and are meant for Canadian locations. This guide covers the U.S. cards.",
        },
      ],
    },
    {
      id: "delivery-times",
      heading: "How Long Does Gift Card Delivery Take?",
      blocks: [
        {
          type: "paragraph",
          text: "An eGift can arrive the same day. Physical cards take longer: according to Olive Garden, orders are fulfilled within about 2 business days and then travel by the shipping method you choose.",
        },
        { type: "staticTable", id: "gift-card-shipping" },
        {
          type: "subheading",
          text: "Need it by Christmas 2026?",
        },
        {
          type: "paragraph",
          text: "Counting 12 business days back from Thursday, December 24, 2026 lands on Wednesday, December 9, before the 2 business days of fulfillment. So in mid-December, standard mail is too slow for a Christmas Eve gift. Choose a UPS shipping option, or send an eGift, which can be delivered the same day or scheduled for Christmas Day.",
        },
        {
          type: "paragraph",
          text: [
            "If you plan to use the card over the holidays, remember that restaurants are closed on Christmas Day. Our ",
            { text: "Olive Garden Christmas hours", href: "/christmas-hours" },
            " guide has the details.",
          ],
        },
      ],
    },
    {
      id: "gift-card-deals",
      heading: "Olive Garden Gift Card Deals in December 2026",
      blocks: [
        {
          type: "paragraph",
          text: "When we checked Olive Garden’s official gift card page in December 2026, it showed no holiday bonus card offer, such as a free bonus card with a gift card purchase. We list a bonus offer here only after Olive Garden announces one.",
        },
        {
          type: "paragraph",
          text: "Two official offers were available when we checked:",
        },
        {
          type: "list",
          items: [
            "Dinner & Movie Combo Pack: $50 buys a $25 Olive Garden gift card plus a $25 Fandango gift card, both sent electronically. It is a bundle, not a discount: you pay the full $50 value.",
            "Bulk discount for businesses: according to Olive Garden’s FAQ, orders of $500 to $999 get 5% off and orders of $1,000 or more get 10% off. Bulk orders go through Olive Garden’s Gift Card Center and are available as digital and physical cards.",
          ],
        },
        { type: "staticTable", id: "gift-card-bulk" },
        {
          type: "paragraph",
          text: "Discounted cards sold by resellers or auction sites are a risk: Darden’s card terms say cards from unauthorized sellers are not valid. See “Avoid gift card scams” below.",
        },
      ],
    },
    {
      id: "check-balance",
      heading: "How to Check an Olive Garden Gift Card Balance",
      blocks: [
        {
          type: "paragraph",
          text: "There are two official ways to check the balance:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Online: enter the card number on Darden’s gift card balance page.",
            "By phone: call the number printed on the back of the card.",
          ],
        },
        {
          type: "paragraph",
          text: "Keep the card until the balance reaches zero: Darden does not replace lost, damaged, or stolen cards.",
        },
      ],
    },
    {
      id: "where-to-use",
      heading: "Where Can You Use an Olive Garden Gift Card?",
      blocks: [
        {
          type: "paragraph",
          text: "Olive Garden gift cards are Darden gift cards, so the same card works at participating Darden restaurants in the United States. Darden’s card terms list eight brands:",
        },
        { type: "staticTable", id: "darden-restaurants" },
        {
          type: "note",
          text: "Darden’s gift card FAQ, updated in August 2026, also names Bahama Breeze and leaves out Ruth’s Chris Steak House. The table follows the card terms, which are the binding rules. The list can change.",
        },
        {
          type: "paragraph",
          text: "The card is accepted for dine-in and To Go orders. Online, you can use up to 3 gift cards in one To Go order.",
        },
      ],
    },
    {
      id: "paying-rules",
      heading: "Rules for Paying with a Gift Card",
      blocks: [
        { type: "staticTable", id: "gift-card-rules" },
        {
          type: "paragraph",
          text: "Got an eGift? The recipient can add it to a Darden account, move its value to an existing card, register it in the restaurant apps, or print it and show it in the restaurant.",
        },
      ],
    },
    {
      id: "reload",
      heading: "Can You Reload an Olive Garden Gift Card?",
      blocks: [
        {
          type: "paragraph",
          text: "Yes, if the card is reloadable. A reloadable card has a 4-digit PIN and says “Reloadable” or “you may add to the balance at any time” on it. You can add money in a participating restaurant, online, or by phone.",
        },
        {
          type: "list",
          items: [
            "Minimum load: typically $5.",
            "Maximum: $2,000 per card per day.",
            "Daily limit: $10,000 for all reloads and new cards together.",
          ],
        },
      ],
    },
    {
      id: "what-it-buys",
      heading: "What Does a $25, $50 or $100 Gift Card Buy?",
      blocks: [
        {
          type: "paragraph",
          text: "Not sure which amount to give? These example orders use the Olive Garden menu prices we verified. Every dinner entrée below comes with soup or salad and breadsticks.",
        },
        { type: "mealExamples", id: "gift-card-examples" },
        {
          type: "list",
          items: [
            [
              "$25 covers one full dinner plate with dessert, or a ",
              { text: "weekday lunch for two", href: "/soups-salad-and-breadsticks" },
              ".",
            ],
            [
              "$50 is a dinner for two. Compare the plates on our ",
              { text: "Olive Garden dinner menu", href: "/dinner-menu" },
              " guide.",
            ],
            [
              "$100 feeds a family of four, in the restaurant or at home with ",
              { text: "Olive Garden family style meals", href: "/family-style-meals" },
              ".",
            ],
          ],
        },
      ],
    },
    {
      id: "stretch-your-card",
      heading: "Tips to Stretch a Gift Card",
      blocks: [
        {
          type: "list",
          items: [
            [
              "Add a $6 Take Home entrée to an entrée and get a second meal for later. How it works: ",
              { text: "Olive Garden Buy One Take One", href: "/buy-one-take-one" },
              ".",
            ],
            [
              "Choose a lighter portion: the smaller plates on our ",
              { text: "Olive Garden lighter portions", href: "/lighter-portions" },
              " page still include soup or salad.",
            ],
            "Use a small leftover balance on dessert or a To Go side. Some states let you ask for cash for a small remaining balance; otherwise the card has no cash value.",
            "Combining cards for an online To Go order? You can use up to 3 in one order.",
            [
              "Plan the order first with our ",
              { text: "nutrition and meal price calculator", href: "/nutrition-calculator" },
              ", which adds up prices before you go.",
            ],
          ],
        },
      ],
    },
    {
      id: "avoid-scams",
      heading: "Avoid Gift Card Scams",
      blocks: [
        {
          type: "list",
          items: [
            "Buy only from Olive Garden, its restaurants, or authorized retailers. Darden’s terms say cards from unauthorized sellers, resellers, or auction sites are not valid, and cards may not be resold.",
            "Never pay a bill, a fine, or a stranger with gift card numbers. Darden’s advice: if anyone insists on payment by gift card, decline and report it to the Federal Trade Commission.",
            "Treat the card like cash. Lost or stolen cards are not replaced, so give the recipient the receipt as well.",
          ],
        },
      ],
    },
  ],
  staticTables: [
    {
      id: "gift-card-quick-answers",
      caption: "Olive Garden gift card facts at a glance",
      firstHeader: "Question",
      headers: ["Answer"],
      rows: [
        { label: "Do they expire?", cells: ["No"] },
        { label: "Any fees?", cells: ["No inactivity, maintenance, or service fees"] },
        { label: "Holiday bonus offer (December 2026)", cells: [{ text: "None shown when we checked", note: true }] },
        { label: "Digital card?", cells: ["Yes, eGift by email, same-day or scheduled"] },
        { label: "Use at LongHorn and other Darden restaurants?", cells: ["Yes, at participating Darden restaurants in the U.S."] },
        { label: "Cards per online To Go order", cells: ["Up to 3"] },
        { label: "Reloadable?", cells: ["Yes, if the card has a 4-digit PIN and says “Reloadable”"] },
        { label: "Cash back?", cells: ["No, except where state law requires it"] },
        { label: "Lost or stolen card replaced?", cells: ["No"] },
      ],
      notes: ["From Darden’s gift card terms and FAQ and Olive Garden’s official gift card page and FAQ."],
    },
    {
      id: "gift-card-types",
      caption: "Olive Garden gift card types compared",
      firstHeader: "Card type",
      headers: ["How it is delivered", "Best for"],
      rows: [
        { label: "eGift (digital)", cells: ["By email, same day or on a date you choose", "Last-minute and long-distance gifts"] },
        { label: "Physical gift card", cells: ["By mail, or bought in a restaurant", "Gifts to hand over in person or put in a card"] },
        { label: "Dinner & Movie Combo Pack", cells: ["By email: $25 Olive Garden + $25 Fandango, for $50", "A dinner-and-a-movie gift"] },
        { label: "Bulk order (over $500)", cells: ["Digital or physical, through the Gift Card Center", "Businesses, employee and client gifts"] },
      ],
    },
    {
      id: "gift-card-shipping",
      caption: "Physical gift card delivery times",
      firstHeader: "Shipping method",
      headers: ["Delivery time Olive Garden lists"],
      rows: [
        { label: "eGift (no shipping)", cells: ["Same day, or on the date you schedule"] },
        { label: "USPS", cells: ["10 to 12 business days"] },
        { label: "UPS 2nd Day", cells: ["4 to 5 business days"] },
        { label: "UPS Next Day", cells: ["About 3 business days"] },
      ],
      notes: [
        "According to Olive Garden’s FAQ, gift card orders are fulfilled within about 2 business days.",
      ],
    },
    {
      id: "gift-card-bulk",
      caption: "Olive Garden bulk gift card discounts",
      firstHeader: "Order total",
      headers: ["Discount"],
      rows: [
        { label: "$500 to $999", cells: ["5%"] },
        { label: "$1,000 or more", cells: ["10%"] },
      ],
      notes: ["From Olive Garden’s FAQ. Darden’s own FAQ says bulk discounts depend on each purchase order."],
    },
    {
      id: "darden-restaurants",
      caption: "Restaurants that accept Olive Garden (Darden) gift cards",
      firstHeader: "Restaurant",
      headers: ["Type of restaurant"],
      rows: [
        { label: "Olive Garden", cells: ["Italian, casual dining"] },
        { label: "LongHorn Steakhouse", cells: ["Steakhouse, casual dining"] },
        { label: "Cheddar’s Scratch Kitchen", cells: ["American, casual dining"] },
        { label: "Yard House", cells: ["American, bar and restaurant"] },
        { label: "Seasons 52", cells: ["Seasonal grill"] },
        { label: "The Capital Grille", cells: ["Steakhouse, fine dining"] },
        { label: "Ruth’s Chris Steak House", cells: ["Steakhouse, fine dining"] },
        { label: "Eddie V’s", cells: ["Seafood and steak, fine dining"] },
      ],
      notes: ["Participating restaurants in the United States, as listed in Darden’s gift card terms. The list can change."],
    },
    {
      id: "gift-card-rules",
      caption: "Olive Garden gift card rules",
      firstHeader: "Rule",
      headers: ["What the card terms say"],
      rows: [
        { label: "Expiration", cells: ["Never expires"] },
        { label: "Fees", cells: ["None"] },
        { label: "Cash value", cells: ["Not refundable or exchangeable for cash, except where law requires"] },
        { label: "Buying other gift cards", cells: ["Not allowed"] },
        { label: "Paying an earlier bill", cells: ["Not allowed"] },
        { label: "Age", cells: ["18 or older, or with a parent’s or guardian’s consent"] },
        { label: "Online To Go orders", cells: ["Up to 3 cards per order"] },
        { label: "Purchase limit", cells: ["$10,000 of gift cards per day"] },
        { label: "Resale", cells: ["Not allowed; cards from unauthorized sellers are not valid"] },
        { label: "Lost, damaged, or stolen", cells: ["Not replaced"] },
      ],
      notes: ["Summary of Darden’s gift card terms and conditions, checked December 2026."],
    },
  ],
  mealExamples: [
    {
      id: "gift-card-examples",
      caption: "What an Olive Garden gift card buys: example orders",
      examples: [
        {
          label: "$25 card: dinner with dessert",
          people: 1,
          items: [{ offeringId: "classic-entrees--spaghetti-with-meat-sauce" }, { offeringId: "desserts--tiramisu" }],
        },
        {
          label: "$25 card: weekday lunch for two",
          people: 2,
          items: [{ offeringId: "soups-salad-and-breadsticks--weekday-lunch-special", quantity: 2 }],
        },
        {
          label: "$50 card: dinner for two",
          people: 2,
          items: [{ offeringId: "classic-entrees--chicken-alfredo" }, { offeringId: "classic-entrees--lasagna-classico" }],
        },
        {
          label: "$100 card: dinner for four",
          people: 4,
          items: [
            { offeringId: "classic-entrees--tour-of-italy" },
            { offeringId: "classic-entrees--chicken-parmigiana" },
            { offeringId: "classic-entrees--lasagna-classico" },
            { offeringId: "classic-entrees--spaghetti-with-meat-sauce" },
            { offeringId: "appetizers--fried-mozzarella" },
          ],
        },
        {
          label: "$100 card: family meal at home",
          people: 4,
          items: [{ offeringId: "family-style-meals--family-style-chicken-alfredo-bundle" }],
        },
      ],
      notes: [
        "Menu prices last verified November 2026. Taxes, tip, and fees are not included, so leave some room on the card.",
        "The weekday lunch offer is served Monday to Friday until 3 PM; the family bundle serves 4 to 6.",
      ],
    },
  ],
  sources: [
    { label: "Olive Garden gift cards (official): online and in-restaurant, digital and physical, bulk over $500, Dinner & Movie Combo Pack, Canadian cards; no bonus offer on 2026-12-11", url: "https://www.olivegarden.com/gift-cards" },
    { label: "Olive Garden FAQs, Gift Cards (official): bulk discounts 5%/10%, fulfillment and shipping times, balance check", url: "https://www.olivegarden.com/faqs" },
    { label: "Darden gift card FAQ (official, modified 2026-08-21): no expiry or fees, reload, scam warning, restaurant list", url: "https://www.darden.com/gift-cards/faqs/" },
    { label: "Darden gift card terms and conditions (official, modified 2026-08-20): binding rules and participating restaurants", url: "https://www.darden.com/gift-cards/terms-and-conditions/" },
  ],
  sourceSummary:
    "Gift card information is based on Olive Garden’s official gift card page and FAQ, plus Darden’s gift card FAQ and terms (named here, not linked). Example order prices come from the menu prices we verified, which may vary by location across the USA.",
  faqs: [
    {
      question: "Do Olive Garden gift cards expire?",
      answer: "No. Olive Garden gift cards never expire, and there are no inactivity, maintenance, or service fees.",
    },
    {
      question: "How do I check my Olive Garden gift card balance?",
      answer:
        "Enter the card number on Darden’s gift card balance page, or call the number printed on the back of the card.",
    },
    {
      question: "Can I use an Olive Garden gift card at LongHorn Steakhouse?",
      answer:
        "Yes. Olive Garden gift cards are Darden gift cards, accepted at participating Darden restaurants in the U.S., including LongHorn Steakhouse, Cheddar’s Scratch Kitchen, Yard House, Seasons 52, The Capital Grille, Ruth’s Chris Steak House, and Eddie V’s.",
    },
    {
      question: "Is there an Olive Garden gift card deal for the 2026 holidays?",
      answer:
        "Not when we checked in December 2026: Olive Garden’s gift card page showed no bonus card offer. The Dinner & Movie Combo Pack ($25 Olive Garden + $25 Fandango for $50) and bulk discounts of 5% to 10% on orders over $500 were available.",
    },
    {
      question: "Can I use an Olive Garden gift card for online orders?",
      answer: "Yes. You can pay for an online To Go order with up to 3 gift cards.",
    },
    {
      question: "Can I get cash back from an Olive Garden gift card?",
      answer:
        "Generally no. The card cannot be refunded or exchanged for cash, except where state law requires it, which some states do for a small remaining balance.",
    },
    {
      question: "What happens if I lose my Olive Garden gift card?",
      answer: "Darden does not replace lost, damaged, or stolen gift cards, so keep the card safe and treat it like cash.",
    },
    {
      question: "How much should I put on an Olive Garden gift card?",
      answer:
        "Based on the menu prices we verified, $25 covers one dinner entrée with dessert, $50 a dinner for two, and $100 a dinner for four or a family-style bundle, before tax and tip.",
    },
  ],
  related: [
    { guide: "dinner-menu", text: "Dinner prices by menu section, to plan what a gift card covers." },
    { categoryId: "family-style-meals", text: "Pans and bundles that feed the whole family at home." },
    { categoryId: "buy-one-take-one", text: "Add a $6 Take Home entrée and get two meals from one visit." },
    { guide: "christmas-hours", text: "When restaurants are open over the Christmas holidays." },
  ],
};
