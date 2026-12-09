export const serviceIconNames = [
  'iphone.gen3', 'wand.and.sparkles', 'creditcard', 'checkmark.seal',
  'wrench.and.screwdriver', 'server.rack',
] as const;

export type ServiceIcon = (typeof serviceIconNames)[number];
export type Service = {
  slug: string;
  title: string;
  icon: ServiceIcon;
  featured?: boolean;
  summary: string;
  seoTitle: string;
  description: string;
  heading: string;
  introduction: string;
  scope: Array<{ title: string; text: string }>;
  approach: { title: string; text: string };
  proof: Array<{ slug: string; label: string; text: string }>;
  related: string[];
  contact: string;
};

export const servicePath = (slug: string) => `/services/${slug}/`;

export const services: Service[] = [
  {
    slug: 'mobile-app-development',
    title: 'Mobile app development',
    icon: 'checkmark.seal',
    featured: true,
    summary: 'Build and maintain the whole mobile product, from app UI and backend APIs to payments, release, and production support.',
    seoTitle: 'Mobile App Development & Product Delivery | Dan Kurman',
    description: 'Mobile app development for founders and product teams. Dan Kurman connects native apps, backend APIs, payments, and release work into a working product.',
    heading: 'Mobile app development, from product idea to production.',
    introduction: 'A mobile product needs more than finished screens. Accounts, data, payments, notifications, and release work have to fit together. I help founders and product teams build a first version, extend an existing app, and keep it moving after launch. Native iOS with Swift is my deepest specialization, with broader delivery across mobile and the systems behind it.',
    scope: [
      { title: 'A usable first release', text: 'I turn product requirements and designs into complete user journeys. We define the essential flows, what can wait, and the acceptance checks before implementation. Native iOS is my strongest starting point; when Android or another stack is needed, I assess the existing product and the work required.' },
      { title: 'The systems around the app', text: 'I connect UI, authentication, backend services, REST APIs, payments, notifications, and analytics. That includes the less visible work: keeping app and server state consistent, handling interrupted requests, and making failures understandable to the user.' },
      { title: 'Launch and ongoing development', text: 'I handle testing, release preparation, TestFlight feedback, and App Store delivery work. After launch, I can investigate production issues, improve core flows, and build the next features with the existing product and users in mind.' },
    ],
    approach: { title: 'Start with the product’s next useful milestone', text: 'Bring the current app or designs, the main user journey, and your launch constraints. I first map what exists across mobile and backend, identify dependencies, and agree on a bounded release. You get working increments with clear validation and handoff, whether I am building the product with you or joining your team.' },
    proof: [
      { slug: 'mountainxperience-tracking', label: 'Native iOS, Android, and Firebase', text: 'Built guide tracking across two native apps and a Firebase backend, including background location, map layers, and late-back alerts.' },
      { slug: 'blackville', label: 'Marketplace launch and follow-on work', text: 'Stabilized an inherited iOS/PHP marketplace, rebuilt checkout, and supported the public launch and order fulfillment.' },
      { slug: 'end-of-day', label: 'A focused product from design to release', text: 'Implemented a SwiftUI journaling app from Figma with a one-time StoreKit unlock, TestFlight QA, and App Store release support.' },
    ],
    related: ['ios-app-development', 'mobile-backend-api-integration', 'app-rescue-modernization'],
    contact: 'Tell me what you want to launch, what already exists, and where you need help owning the delivery.',
  },
  {
    slug: 'ios-app-development',
    title: 'Native iOS development',
    icon: 'iphone.gen3',
    featured: true,
    summary: 'My deepest specialization: Swift, SwiftUI, UIKit, Apple frameworks, and SDKs, from implementation through TestFlight and App Store delivery.',
    seoTitle: 'Native iOS App Development, Swift & SwiftUI | Dan Kurman',
    description: 'Native iOS development with Swift, SwiftUI, and UIKit. Dan Kurman builds app flows, integrates Apple frameworks, and supports TestFlight and App Store delivery.',
    heading: 'Native iOS apps built with care for the platform.',
    introduction: 'You may have a Figma design ready to build, an iOS feature your team cannot finish, or a product that needs deeper Apple-platform integration. Native iOS is my strongest specialization. I work in Swift, SwiftUI, and UIKit, taking features through the app’s data, lifecycle, and release behavior as well as the visible interface.',
    scope: [
      { title: 'Native screens and product flows', text: 'I implement onboarding, navigation, forms, content, settings, and purchase flows with reusable components and clear state ownership. SwiftUI suits many new features; UIKit and existing architecture remain practical choices when they fit the codebase.' },
      { title: 'Apple frameworks and app foundations', text: 'I connect persistence, CloudKit sync, StoreKit, notifications, and platform APIs to the product’s behavior. I can also work on native SDKs and Swift packages, with explicit boundaries between application code, networking, and shared services.' },
      { title: 'Validation beyond the preview', text: 'I check permission states, loading and failure paths, data restoration, and purchase behavior alongside the UI. Release work can include signing and entitlement issues, privacy-manifest updates, TestFlight QA, and App Store submission support.' },
    ],
    approach: { title: 'Fit the architecture to the app', text: 'I begin with the supported devices and OS versions, designs, existing code, and acceptance criteria. A focused app should stay easy to understand; a mature app needs changes that respect its established contracts. We choose the smallest maintainable implementation and verify the flows that matter to your users.' },
    proof: [
      { slug: 'end-of-day', label: 'SwiftUI implementation and release', text: 'Built a local-only journaling app with onboarding, daily prompt logic, StoreKit 2, and release support, then fixed a production paywall issue.' },
      { slug: 'stop-overthinking', label: 'Persistence and private cloud sync', text: 'Implemented SwiftData writing history and private CloudKit sync, resolving production schema issues and validating restoration through TestFlight.' },
      { slug: 'kalyan-studio-apps', label: 'Swift integration in a mature codebase', text: 'Introduced StoreKit 2 through a Swift bridge in a multi-target Objective-C/Objective-C++ music app suite.' },
    ],
    related: ['storekit-payments-monetization', 'app-rescue-modernization', 'mobile-app-development'],
    contact: 'Share your iOS app or designs and the feature or release you need to move forward.',
  },
  {
    slug: 'app-rescue-modernization',
    title: 'App rescue & modernization',
    icon: 'wrench.and.screwdriver',
    summary: 'Stabilize inherited apps, fix crashes and broken flows, modernize legacy code, and remove the blockers between your product and launch.',
    seoTitle: 'App Rescue & iOS Modernization | Dan Kurman',
    description: 'Rescue an inherited mobile app or modernize a legacy iOS codebase. Dan Kurman fixes crashes, broken flows, purchase issues, and release blockers.',
    heading: 'Get an inherited or unstable app moving again.',
    introduction: 'The app may be almost ready to launch, but checkout fails, users hit crashes, or each change breaks something else. I investigate the failure across the app and its dependencies, explain what needs attention first, and make targeted repairs. My strongest rescue experience is in native iOS, including older Swift and Objective-C codebases.',
    scope: [
      { title: 'Reproduce and prioritize the failures', text: 'I review the build setup, crash reports, core user journeys, API behavior, and release blockers. The first outcome is a clear explanation of what is failing, what puts users or delivery at risk, and which fixes can be verified independently.' },
      { title: 'Modernize without losing working behavior', text: 'I untangle state and networking issues, improve purchase handling, and clean up architecture where it prevents safe changes. Legacy Objective-C/Objective-C++ projects can adopt Swift and newer Apple APIs incrementally, with existing resources and user access protected.' },
      { title: 'Prepare a stable release', text: 'I work through launch-critical flows, add useful monitoring, and resolve build or App Store validation issues. Fixes need evidence on the affected paths, including recovery states and compatibility with existing users. A rewrite is an option to assess, not the automatic starting point.' },
    ],
    approach: { title: 'Begin with a reproducible problem', text: 'Send the main symptoms, current build status, and any available crash or error reports. I first establish a working baseline and a short repair sequence. We separate release blockers from improvements that can follow, so you can make a practical decision about stabilization, incremental modernization, or replacement.' },
    proof: [
      { slug: 'blackville', label: 'Inherited marketplace stabilization', text: 'Fixed crashes and launch blockers, integrated Crashlytics, and repaired checkout and order flows across the iOS app and PHP backend.' },
      { slug: 'kalyan-studio-apps', label: 'Legacy code and customer access', text: 'Modernized StoreKit handling and reorganized a multi-target music app suite while preserving access for legacy paid-app customers.' },
      { slug: 'snowdon-summit-weather', label: 'Replacing a broken dependency', text: 'Replaced an app affected by a discontinued API with a SwiftUI/WKWebView weather utility and resolved App Store validation issues.' },
    ],
    related: ['storekit-payments-monetization', 'ios-app-development', 'mobile-backend-api-integration'],
    contact: 'Tell me what is broken, who it affects, and whether there is a release deadline.',
  },
  {
    slug: 'storekit-payments-monetization',
    title: 'Payments & monetization',
    icon: 'creditcard',
    summary: 'Build and repair StoreKit purchases, subscriptions, entitlements, and credits, plus Stripe, Apple Pay, and checkout recovery.',
    seoTitle: 'StoreKit 2, App Payments & Monetization | Dan Kurman',
    description: 'StoreKit 2 purchases, entitlements, credits, and mobile checkout. Dan Kurman builds and repairs monetization with StoreKit, Stripe, and Apple Pay.',
    heading: 'Payments that connect purchase, access, and fulfillment.',
    introduction: 'A successful payment is only part of the flow. The app still needs to grant the right access, show the right state after a restart, and recover if the network or app closes at the wrong moment. I build and debug mobile monetization across native purchases and marketplace checkout, using the payment model appropriate to the product.',
    scope: [
      { title: 'StoreKit purchases and entitlement state', text: 'I handle product loading, localized prices, purchase and restore flows, transaction updates, and access checks for one-time unlocks, credit packs, and subscriptions. The UI needs clear pending, cancelled, failed, and completed states, with access derived from the relevant purchase evidence.' },
      { title: 'Migration and existing customers', text: 'Moving from a paid app to freemium is different from restoring an in-app purchase. I investigate legacy ownership, product changes, and cached access before replacing purchase logic. StoreKit 2 can be introduced into an older Objective-C app through a focused Swift bridge.' },
      { title: 'Checkout across app and backend', text: 'For marketplace payments, I connect Stripe PaymentSheet and Apple Pay with server-created payments, order state, and webhook recovery. I check price and address consistency, duplicate operations, and the case where payment succeeds but the app never receives confirmation.' },
    ],
    approach: { title: 'Trace the full money-to-access path', text: 'I start with the product type, purchase setup, current entitlement or order model, and a failing example if one exists. Validation covers the affected purchase and recovery paths. Sandbox and TestFlight limitations are explicit, and any production confirmation is planned separately with you.' },
    proof: [
      { slug: 'kalyan-studio-apps', label: 'StoreKit 2 and legacy paid access', text: 'Migrated the purchase layer and added a separate ownership path for customers who bought the app before its freemium transition.' },
      { slug: 'hashtaggenerator', label: 'Consumable credit packs', text: 'Implemented StoreKit 2 credit purchases with a Keychain-backed local wallet and transaction updates in a delivered SwiftUI project.' },
      { slug: 'blackville', label: 'Stripe, Apple Pay, and order recovery', text: 'Rebuilt checkout around server-side PaymentIntents, Stripe PaymentSheet, address handling, and webhook recovery for order creation.' },
    ],
    related: ['app-rescue-modernization', 'mobile-backend-api-integration', 'ai-mobile-app-integration'],
    contact: 'Describe your purchase model and where payment, access, or order fulfillment breaks down.',
  },
  {
    slug: 'mobile-backend-api-integration',
    title: 'Mobile backend & API integration',
    icon: 'server.rack',
    summary: 'Connect mobile apps to backend services, REST APIs, notifications, analytics, and cloud workflows, with reliable state across the system.',
    seoTitle: 'Mobile Backend & API Integration | Dan Kurman',
    description: 'Connect mobile apps with Firebase, REST APIs, and backend workflows. Dan Kurman handles app/server integration, notifications, payments, and data consistency.',
    heading: 'Make the app and its backend work together.',
    introduction: 'A screen can look finished while its data and backend behavior are still unreliable. Stale state, incomplete API responses, missed notifications, and interrupted checkout often cross repository boundaries. I work across the mobile client and backend integration to make the complete user journey understandable and testable.',
    scope: [
      { title: 'API contracts and app state', text: 'I connect authentication, request and response models, pagination, uploads, and error handling. The app needs a defined response to slow connections, expired sessions, partial data, and retries. I can adapt an existing REST API or implement the backend changes the mobile flow requires.' },
      { title: 'Cloud and operational workflows', text: 'My delivered work includes Firebase authentication, Firestore, Cloud Functions, notifications, and analytics, alongside PHP and Django backends. I can also assess Supabase integration for a product’s needs. Service selection starts with the current data, access rules, and operational constraints.' },
      { title: 'Consistency across system boundaries', text: 'I investigate flows that continue when the app is closed: payment callbacks, background jobs, notification delivery, and scheduled state changes. That includes deciding which system owns the state and how the client recovers when a response is delayed or a request is repeated.' },
    ],
    approach: { title: 'Follow one user journey through the system', text: 'Bring the app, API documentation if available, and the flow that needs to work. I trace it from the interface through the server and back, agree on data and failure behavior, then verify the integration in the appropriate test environment before release work begins.' },
    proof: [
      { slug: 'mountainxperience-tracking', label: 'Mobile tracking and Firebase automation', text: 'Connected native iOS and Android tracking with Firestore session state, Cloud Functions, and late-back notification workflows.' },
      { slug: 'blackville', label: 'Native app and PHP marketplace', text: 'Aligned the iOS checkout with server-side Stripe payments, order records, addresses, and fulfillment emails.' },
      { slug: 'uniclub', label: 'iOS app and Django mobile backend', text: 'Built discovery and booking-request flows with a Django REST backend and asynchronous jobs. The product is now discontinued; the case study documents the delivered work.' },
    ],
    related: ['mobile-app-development', 'storekit-payments-monetization', 'ai-mobile-app-integration'],
    contact: 'Share the app/backend stack and the user journey you need to connect or repair.',
  },
  {
    slug: 'ai-mobile-app-integration',
    title: 'AI feature integration',
    icon: 'wand.and.sparkles',
    summary: 'Turn AI APIs into useful mobile features with native UX, backend integration, saved results, usage limits, payments, and clear failure handling.',
    seoTitle: 'AI Feature Integration for Mobile Apps | Dan Kurman',
    description: 'Add API-powered AI features to a mobile app with native UX, saved results, usage limits, and monetization. See Dan Kurman’s integration and supporting app work.',
    heading: 'Turn an AI API into a feature people can use.',
    introduction: 'Connecting a model endpoint is only the beginning. Users need to supply input, understand waiting and failure states, save useful results, and know what their credits or subscription cover. I implement AI service integration within mobile products, with native iOS as my deepest specialty. My work here is app and API integration, not custom model training.',
    scope: [
      { title: 'A complete native input-to-result flow', text: 'I build text and image input, permissions, request preparation, loading states, result presentation, and history. The interface should make it clear when a request is running, what failed, and whether trying again is useful. Provider responses need validation before the app treats them as usable content.' },
      { title: 'Backend boundaries and failure handling', text: 'I can connect a backend proxy for provider credentials and application-level access controls. We define timeouts, retries, request limits, and what gets persisted. A production feature also needs a clear policy for unavailable services and interrupted requests, including whether usage is charged.' },
      { title: 'Usage and payment behavior', text: 'I integrate credits, paywalls, and StoreKit purchase flows with the feature’s usage model. A local credit wallet and a server-owned balance have different recovery and abuse constraints. We choose that boundary deliberately and test how purchases, generation failures, and saved results interact.' },
    ],
    approach: { title: 'Define the useful result before building the integration', text: 'Bring the user task, selected API or prototype, expected inputs, and usage model. I first check whether the API output supports the intended experience, then build a bounded flow with explicit failure behavior. Scope can include the mobile implementation, backend integration, monetization, and release preparation.' },
    proof: [
      { slug: 'hashtaggenerator', label: 'Direct AI API integration', text: 'Built text/image generation flows against an existing backend, with SwiftData history, a Keychain credit wallet, and StoreKit 2 packs. Delivered as a buildable Xcode project; not an App Store launch or a custom model.' },
      { slug: 'stop-overthinking', label: 'Supporting proof: persistence and paid access', text: 'A non-AI app demonstrating SwiftData history, private CloudKit sync, StoreKit unlocks, and release validation. Relevant to the product foundations around an AI feature, not evidence of AI generation.' },
    ],
    related: ['mobile-backend-api-integration', 'storekit-payments-monetization', 'ios-app-development'],
    contact: 'Tell me what the AI feature should help users do, which API you plan to use, and how access will be paid for or limited.',
  },
  {
    slug: 'workflow-automation', title: 'Workflow automation', icon: 'server.rack',
    summary: 'Connect conversations, business rules, and CRM records.',
    seoTitle: 'Workflow Automation and CRM Integration | Dan Kurman',
    description: 'Turn customer messages into structured inquiries for your team. See how I connected Telegram intake, voice transcription, and Bitrix24 for Kaztour.',
    heading: 'From a customer message to a booking inquiry.',
    introduction: 'When an agent has to read a message, ask for missing details, and type the result into a CRM, the handoff takes time. I build the intake and integration around the information the agent actually needs.',
    scope: [{title:'Capture the request',text:'Start with the customer’s own words. A typed message or voice transcription can supply several fields at once.'},{title:'Ask for missing details',text:'Define which fields the team needs, ask a follow-up when a detail is missing, and give the customer a chance to check the request.'},{title:'Hand off to the team',text:'Map the confirmed details to the destination system so an agent can pick up the inquiry with its context.'}],
    approach:{title:'Start with a real inquiry',text:'Bring a typical message, the follow-up questions your team asks, and the record they need at the end. Those examples define the workflow and its acceptance checks.'},
    proof:[{slug:'kaz-tour-telegram-bot',label:'Travel agency intake',text:'I built a Telegram bot that extracted trip details, asked follow-up questions, and sent the inquiry to a travel agent in Bitrix24.'}],
    related:['mobile-backend-api-integration','ai-mobile-app-integration'],contact:'Tell me which manual handoff you want to improve.',
  },
];
