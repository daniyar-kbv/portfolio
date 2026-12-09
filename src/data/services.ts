export const serviceIconNames = [
  'iphone.gen3', 'wand.and.sparkles', 'creditcard', 'checkmark.seal',
  'wrench.and.screwdriver', 'server.rack',
] as const;

export type ServiceIcon = (typeof serviceIconNames)[number];
type ServiceListing = {
  title: string;
  directoryTitle?: string;
  homeDescription: string;
  directoryDescription: string;
  project: { name: string; slug: string; detail: string };
};

type ProjectProof = { slug: string; label: string; text: string };

export type Service = {
  slug: string;
  title: string;
  icon: ServiceIcon;
  listing?: ServiceListing;
  featured?: boolean;
  summary: string;
  seoTitle: string;
  description: string;
  heading: string;
  introduction: string;
  scope: Array<{ title: string; text: string }>;
  scopeTitle: string;
  featuredProof: ProjectProof;
  supportingProof: ProjectProof[];
  related: string[];
  contact: string;
};

export const servicePath = (slug: string) => `/services/${slug}/`;

export const services: Service[] = [
  {
    slug: 'mobile-app-development',
    title: 'Mobile app development for iOS and Android',
    icon: 'iphone.gen3',
    listing: {
      title: 'Mobile product development',
      directoryTitle: 'Mobile product development for iOS and Android',
      homeDescription: 'Build an iOS or Android app from the first design through store submission.',
      directoryDescription: 'I can take a product from requirements and UX/UI design through implementation, testing, and submission to the App Store and Google Play.',
      project: { name: 'UniClub', slug: 'uniclub', detail: 'I built the iOS and Android app parents used to find classes and request a booking.' },
    },
    featured: true,
    summary: 'Build and maintain the whole mobile product, from app UI and backend APIs to payments, release, and production support.',
    seoTitle: 'Mobile App Development & Product Delivery | Dan Kurman',
    description: 'Mobile app development for founders and product teams. Dan Kurman connects native apps, backend APIs, payments, and release work into a working product.',
    heading: "Mobile app development for iOS and Android",
    introduction: "I can take your app from the first design through testing and store submission, or join your team to build a feature. Native iOS is my deepest specialty.",
    scopeTitle: "From design to the first release",
    scope: [
      { title: "Choose the first user journey", text: "I work with you on requirements and UX/UI design around one task someone should be able to finish. For a booking app, that means following the parent all the way from finding a session to hearing that the school received their request." },
      { title: "Build the app and its backend", text: "I can build native apps or share code across iOS and Android. I choose the approach with your team based on the screens, device features and code you already have, then connect the app to the accounts, data and services it needs." },
      { title: "Test, submit and keep improving", text: "I test the main flows on devices, prepare the builds for App Store and Google Play submission, and work through feedback. I can stay involved after release or hand the product over to your team." },
    ],
    featuredProof: { slug: "uniclub", label: "From class search to booking request", text: "Parents could filter classes by age and schedule and request a place. I built the iOS and Android app with React Native and Expo, and the Django and PostgreSQL backend that recorded each request." },
    supportingProof: [
      { slug: "mountainxperience-tracking", label: "Native apps for mountain guides", text: "I built native iOS and Android apps and the Firebase backend that alerted the team when a guide was overdue." },
      { slug: "blackville", label: "Taking over an existing product", text: "I stabilized the inherited marketplace for release, then rebuilt checkout once customers started ordering." },
    ],
    related: ['ios-app-development', 'mobile-backend-api-integration', 'app-rescue-modernization'],
    contact: "Tell me what someone should be able to do in your app and what you already have.",
  },
  {
    slug: 'ios-app-development',
    title: 'Native iOS development',
    icon: 'iphone.gen3',
    featured: true,
    summary: 'My deepest specialization: Swift, SwiftUI, UIKit, Apple frameworks, and SDKs, from implementation through TestFlight and App Store delivery.',
    seoTitle: 'Native iOS App Development, Swift & SwiftUI | Dan Kurman',
    description: 'Native iOS development with Swift, SwiftUI, and UIKit. Dan Kurman builds app flows, integrates Apple frameworks, and supports TestFlight and App Store delivery.',
    heading: "Native iOS development",
    introduction: "I build iPhone apps and work inside existing Swift and Objective-C codebases. I can lead iOS development through a first release or join your team for a feature that needs deeper Apple platform experience.",
    scopeTitle: "Where I can help on iOS",
    scope: [
      { title: "Lead a release", text: "I work with design and backend teams to turn a product flow into an iOS release. That includes agreeing on API behavior, deciding what the app keeps locally, and testing what happens when a request fails." },
      { title: "Extend an existing app", text: "I work in SwiftUI or UIKit to fit the app you have. I can add StoreKit purchases, private CloudKit sync, or a Swift component to an older Objective-C app while preserving access for existing users." },
      { title: "Work through device and release issues", text: "I use device builds and TestFlight to check the things previews miss, including permissions, restored purchases and data after a reinstall. I can also handle signing, entitlements and App Store submission." },
    ],
    featuredProof: { slug: "airbafresh", label: "Leading iOS through the first release", text: "I led iOS development from architecture through the first release. I built the catalog and checkout around the warehouse serving each shopper’s address, so people ordered groceries their warehouse could deliver." },
    supportingProof: [
      { slug: "stop-overthinking", label: "Private journal sync", text: "I built writing history with SwiftData and checked that private CloudKit entries could be restored through TestFlight." },
      { slug: "kalyan-studio-apps", label: "Swift in an Objective-C music app", text: "I introduced StoreKit 2 through a Swift bridge and restored access for musicians who had bought the original paid apps." },
    ],
    related: ['storekit-payments-monetization', 'app-rescue-modernization', 'mobile-app-development'],
    contact: "Tell me about the iOS feature, codebase or release you need help with.",
  },
  {
    slug: 'app-rescue-modernization',
    title: 'App rescue & modernization',
    icon: 'wrench.and.screwdriver',
    summary: 'Stabilize inherited apps, fix crashes and broken flows, modernize legacy code, and remove the blockers between your product and launch.',
    seoTitle: 'App Rescue & iOS Modernization | Dan Kurman',
    description: 'Rescue an inherited mobile app or modernize a legacy iOS codebase. Dan Kurman fixes crashes, broken flows, purchase issues, and release blockers.',
    heading: "App rescue and modernization",
    introduction: "I take over inherited mobile apps, find out why a critical flow is failing, and get the fixes ready for release. My deepest rescue experience is in native iOS.",
    scopeTitle: "What needs fixing before release?",
    scope: [
      { title: "Find the failure", text: "I start with the build you have, an affected device or account, and the steps a user took. I follow the failure through the app and its dependencies to see whether a crash, bad data or a server response is responsible." },
      { title: "Agree on the release blockers", text: "I show you which problems stop someone completing a core task, what can wait, and how we can check each repair. If replacing a dependency is enough, we can keep the parts of the app that already work." },
      { title: "Check existing users can carry on", text: "I test the repaired journey on a fresh install and, where relevant, as an existing user with saved data or purchases. Then I prepare a build for feedback before submission." },
    ],
    featuredProof: { slug: "blackville", label: "Getting an inherited marketplace to release", text: "I took over Blackville’s iOS app, fixed crashes that interrupted shopping, and worked with the founder through TestFlight and App Store release. The checkout rebuild came later, after customers started placing orders." },
    supportingProof: [
      { slug: "snowdon-summit-weather", label: "Replacing a discontinued weather feed", text: "I rebuilt the weather utility after its API was discontinued and worked through App Store validation issues." },
      { slug: "kalyan-studio-apps", label: "Preserving access during a migration", text: "I repaired the purchase layer so musicians who had paid for the original apps could still open their library." },
    ],
    related: ['storekit-payments-monetization', 'ios-app-development', 'mobile-backend-api-integration'],
    contact: "Tell me what is failing, who it affects, and whether you have a release deadline.",
  },
  {
    slug: 'storekit-payments-monetization',
    title: 'Payments & monetization',
    icon: 'creditcard',
    summary: 'Build and repair StoreKit purchases, subscriptions, entitlements, and credits, plus Stripe, Apple Pay, and checkout recovery.',
    seoTitle: 'StoreKit 2, App Payments & Monetization | Dan Kurman',
    description: 'StoreKit 2 purchases, entitlements, credits, and mobile checkout. Dan Kurman builds and repairs monetization with StoreKit, Stripe, and Apple Pay.',
    heading: "Payments and monetization",
    introduction: "I build and repair mobile purchase flows. That can mean unlocking content a customer already owns, selling credits inside an app, or making sure a paid marketplace order reaches the seller.",
    scopeTitle: "What happens after someone pays?",
    scope: [
      { title: "Digital purchases and restores", text: "I connect the paywall to products, transaction updates and access checks. A musician who reinstalls your app should be able to recover their library. Someone buying consumable credits needs a balance that reflects the completed purchase." },
      { title: "Marketplace checkout", text: "For physical goods, checkout has to agree with the backend on the price, address and order. I connect Stripe PaymentSheet and Apple Pay to server-side verification, including recovery when payment succeeds and the app closes before confirmation." },
    ],
    featuredProof: { slug: "kalyan-studio-apps", label: "Musicians could preview and buy new recordings without losing their library.", text: "The client brought me back to rebuild the paywall and add previews and purchases for the Heritage Collection across iOS and Android. I preserved the earlier StoreKit migration and legacy buyer access on iOS, and tested purchases across four Android apps." },
    supportingProof: [
      { slug: "blackville", label: "From a Stripe payment to a marketplace order", text: "I rebuilt the iOS checkout and PHP payment verification so an order could be recovered from the server after an interrupted checkout." },
      { slug: "hashtaggenerator", label: "Buying credits for a mobile AI feature", text: "I connected StoreKit 2 credit packs to the app’s local wallet so people could pay for more generations." },
    ],
    related: ['app-rescue-modernization', 'mobile-backend-api-integration', 'ai-mobile-app-integration'],
    contact: "Tell me what people buy in your app and where payment, access or order fulfillment breaks down.",
  },
  {
    slug: 'mobile-backend-api-integration',
    title: 'Mobile backend & API integration',
    icon: 'server.rack',
    listing: {
      title: 'Backend & API integration',
      directoryTitle: 'Backend development and API integration',
      homeDescription: 'Connect your app to the accounts, data, and payments it depends on.',
      directoryDescription: 'I build the services behind mobile products and connect existing APIs to the screens that depend on them.',
      project: { name: 'Blackville', slug: 'blackville', detail: 'I rebuilt checkout in the iOS app and moved Stripe payment verification to the PHP backend.' },
    },
    summary: 'Connect mobile apps to backend services, REST APIs, notifications, analytics, and cloud workflows, with reliable state across the system.',
    seoTitle: 'Mobile Backend & API Integration | Dan Kurman',
    description: 'Connect mobile apps with Firebase, REST APIs, and backend workflows. Dan Kurman handles app/server integration, notifications, payments, and data consistency.',
    heading: "Backend development and API integration",
    introduction: "I build the services behind mobile products and connect them to the app. I can own a new backend or work through an integration where the screen, server and third-party service disagree.",
    scopeTitle: "Building or repairing the backend",
    scope: [
      { title: "Build around the user’s task", text: "For a booking app, I design the API around the information people need to choose a session and the record staff need to follow up. I can own the data model, endpoints and mobile integration together." },
      { title: "Trace an unreliable integration", text: "I follow one real request from the app to the server and back. For checkout, that means checking what the payment provider confirmed, what the backend stored, and what the customer sees if they reopen the app." },
      { title: "Run work after the app closes", text: "I build the server-side jobs, callbacks and notifications a phone cannot reliably handle alone. I define what happens when a request arrives twice or a device goes offline before receiving an update." },
    ],
    featuredProof: { slug: "blackville", label: "Verifying marketplace orders on the server", text: "After Blackville launched and customers started ordering, I rebuilt checkout across iOS and PHP. I integrated Stripe PaymentSheet and Apple Pay, and moved payment verification to the server so an interrupted checkout could still produce an order." },
    supportingProof: [
      { slug: "uniclub", label: "Django APIs for class bookings", text: "I built the Django and PostgreSQL backend that supplied class schedules and recorded booking requests from parents." },
      { slug: "mountainxperience-tracking", label: "Overdue alerts with Firebase", text: "I connected the native apps to Firestore and Cloud Functions so the team could receive an alert when a guide missed the expected return time." },
    ],
    related: ['mobile-app-development', 'storekit-payments-monetization', 'ai-mobile-app-integration'],
    contact: "Tell me which flow needs to work, what your app calls today, and where it breaks down.",
  },
  {
    slug: 'ai-mobile-app-integration',
    title: 'AI feature integration',
    icon: 'wand.and.sparkles',
    listing: {
      title: 'Mobile AI features',
      homeDescription: 'Turn a keyword or photo into a result people can use inside your app.',
      directoryDescription: 'I connect AI models to mobile apps and build the screens where people enter a prompt, review a result, and use it.',
      project: { name: 'HashtagGenerator', slug: 'hashtaggenerator', detail: 'I built the iPhone app that turned a keyword or photo into hashtags and let users buy more credits.' },
    },
    summary: 'Turn AI APIs into useful mobile features with native UX, backend integration, saved results, usage limits, payments, and clear failure handling.',
    seoTitle: 'AI Feature Integration for Mobile Apps | Dan Kurman',
    description: 'Add API-powered AI features to a mobile app with native UX, saved results, usage limits, and monetization. See Dan Kurman’s integration and supporting app work.',
    heading: "Mobile AI features",
    introduction: "I integrate AI APIs into mobile apps and build the experience around them, from the first text or photo input to a result someone can save, share or use.",
    scopeTitle: "Turning a model response into a mobile feature",
    scope: [
      { title: "Design the input and result", text: "I start with real examples of what people will enter and what a useful answer looks like. I build the input, permissions and result screens around that task, including the option to save or copy a result." },
      { title: "Handle waiting, retries and credits", text: "We decide what happens if generation fails or someone closes the app mid-request. I can connect a backend proxy for provider credentials and usage limits, and integrate credit purchases when generation is paid." },
    ],
    featuredProof: { slug: "hashtaggenerator", label: "From a keyword or photo to hashtags", text: "I built the iPhone app that let people generate hashtags from text or a photo, copy the ones they wanted, and buy more credits. I integrated OpenAI, saved results with SwiftData, and handed the client the buildable Xcode project." },
    supportingProof: [],
    related: ['mobile-backend-api-integration', 'storekit-payments-monetization', 'ios-app-development'],
    contact: "Tell me what people will give the feature and what they should be able to do with the result.",
  },
  {
    slug: 'workflow-automation',
    title: 'Workflow automation',
    icon: 'wrench.and.screwdriver',
    listing: {
      title: 'Standalone workflow automation',
      homeDescription: 'Collect missing details and send customer inquiries to your team’s CRM.',
      directoryDescription: 'I automate the steps between a customer’s message and the software your team uses to follow up.',
      project: { name: 'Kaztour', slug: 'kaz-tour-telegram-bot', detail: 'I built a Telegram bot that asked travelers for missing trip details and sent booking inquiries to Bitrix24.' },
    },
    summary: 'Connect conversations, business rules, and CRM records.',
    seoTitle: 'Workflow Automation and CRM Integration | Dan Kurman',
    description: 'Turn customer messages into structured inquiries for your team. See how I connected Telegram intake, voice transcription, and Bitrix24 for Kaztour.',
    heading: "Standalone workflow automation",
    introduction: "I connect the tools your team already uses so a customer request arrives ready for someone to act on. The workflow can run in a messaging channel or CRM without a separate mobile app.",
    scopeTitle: "How I plan a workflow with your team",
    scope: [
      { title: "Where does the request arrive?", text: "Show me a typical message, email or form submission. I follow it through the tools your team uses today to see where someone copies information or passes it to a colleague." },
      { title: "What information is usually missing?", text: "I look at the questions your team asks before it can move a request forward. The workflow can pick up details the customer already supplied and ask only for what is missing." },
      { title: "What does your team need before it can act?", text: "I work with the person who handles the request to define what they need in their CRM or task list. We test a sample together and check whether they can take the next step without reopening the original conversation." },
    ],
    featuredProof: { slug: "kaz-tour-telegram-bot", label: "Travel inquiries from Telegram to Bitrix24", text: "I built Kaztour’s Telegram bot so travelers could describe a trip and an agent could pick up the booking inquiry in Bitrix24. The bot gathered the missing details before the handoff." },
    supportingProof: [],
    related: ['mobile-backend-api-integration','ai-mobile-app-integration'],
    contact: "Tell me which manual handoff takes time and what the person receiving it needs.",
  },
];

export const serviceListings = services.flatMap(({ slug, icon, listing }) =>
  listing ? [{ slug, icon, ...listing }] : []
);
