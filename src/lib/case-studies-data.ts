export interface CaseStudy {
  slug: string;
  number: string;
  title: string;
  company: string;
  industry: string;
  companySize: string;
  projectDuration: string;
  featured?: boolean;
  heroMetrics: { label: string; value: string }[];
  businessChallenge: string;
  objectives: string[];
  solutionDetails: string;
  results: { metric: string; description: string }[];
  businessImpact: string;
  quote: string;
  author: string;
  authorRole: string;
  role?: string;
  image: string;
}

export const caseStudiesData: CaseStudy[] = [
  {
    slug: 'enterprise-saas-platform',
    number: 'Featured Agency Case Study',
    title: 'Enterprise SaaS Agency: +247% Client AI Citations & 14 New Accounts Closed',
    company: 'Apex Digital Partners (SaaS Client Portfolio)',
    industry: 'Enterprise Software',
    companySize: '25-Person Agency',
    projectDuration: '12 Weeks',
    featured: true,
    heroMetrics: [
      { label: 'Client AI Citations', value: '+247%' },
      { label: 'Close Rate Lift', value: '+182%' },
      { label: 'ChatGPT Brand Mentions', value: '+221%' },
      { label: 'Qualified Demo Leads', value: '+71%' },
    ],
    businessChallenge: `Apex Digital Partners needed a distinct growth offering to expand retainers and stand apart from crowded SEO vendors. Their flagship SaaS clients ranked well on Google yet remained invisible inside ChatGPT, Gemini, Claude, and Perplexity—losing ready-to-buy software evaluators to competitors.`,
    objectives: [
      'Use live prospect AI audits on sales calls to win new recurring accounts',
      'Increase client AI-generated citations across ChatGPT, Perplexity, and Gemini',
      'Strengthen Knowledge Graph entity relationships for enterprise software clients',
      'Generate warmer inbound leads from conversational vendor-shortlist prompts',
      'Prove monthly ROI with executive 9-section PDF reports',
    ],
    solutionDetails: `Apex Digital Partners adopted TangentCore as their core pitch and delivery engine. They ran 60-second prospect audits before every discovery call, deployed automated JSON-LD schema auto-repair, executed competitor displacement briefs, and delivered monthly 6-LLM Share of Voice executive reports.`,
    results: [
      { metric: '247%', description: 'Increase in client AI citations across ChatGPT & Perplexity' },
      { metric: '14', description: 'New recurring GEO engagements closed in 90 days' },
      { metric: '221%', description: 'Increase in ChatGPT vendor shortlist mentions' },
      { metric: '181%', description: 'Increase in Google AI Search Overview visibility' },
      { metric: '71%', description: 'Increase in qualified inbound demo requests' },
    ],
    businessImpact: `Within twelve weeks, the agency added a high-margin AI Visibility tier, boosted client inbound lead volume by 71%, and transformed cold discovery calls into rapid closes.`,
    quote: `Running live TangentCore prospect audits on sales calls completely changed our close rate. Decision-makers immediately see where they are losing demand and sign on.`,
    author: 'Marcus Vance',
    authorRole: 'Managing Partner, Apex Digital Partners',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1000',
  },
  {
    slug: 'global-ecommerce-brand',
    number: 'Agency Case Study 02',
    title: 'Performance E-Commerce Agency: 168% Client Product Citation Growth',
    company: 'Krypton Demand Labs (Retail Client Portfolio)',
    industry: 'Retail & E-Commerce',
    companySize: '40-Person Agency',
    projectDuration: '10 Weeks',
    featured: false,
    heroMetrics: [
      { label: 'AI Product Recs', value: '+168%' },
      { label: 'Client Discoverability', value: '+139%' },
      { label: 'AI Brand Mentions', value: '+94%' },
      { label: 'Client Revenue Lift', value: '+36%' },
    ],
    businessChallenge: `Krypton Demand Labs’ e-commerce clients were seeing rising paid ad CPAs while missing out on ChatGPT Shopping and Perplexity product recommendations during consumer research.`,
    objectives: [
      'Expand agency retainers with an AI Shopping & Agentic Commerce service line',
      'Increase client product recommendations during high-intent buying prompts',
      'Deploy Product and FAQPage JSON-LD schemas across multi-SKU catalogs',
      'Prove incremental non-paid revenue growth to protect client retention',
    ],
    solutionDetails: `Using TangentCore’s Agentic Commerce Inspector and automated schema engine, the agency audited client catalogs, repaired product entity markup, and tracked Share of Voice against top retail competitors.`,
    results: [
      { metric: '168%', description: 'Increase in AI product recommendations for client SKUs' },
      { metric: '139%', description: 'Increase in conversational product discoverability' },
      { metric: '94%', description: 'Increase in AI brand mentions across 6 LLMs' },
      { metric: '36%', description: 'Increase in client organic revenue attributed to AI search' },
    ],
    businessImpact: `Krypton Demand Labs turned AI search into an upsell retainer across 18 existing accounts, lifting client retention to 94% while driving new organic sales.`,
    quote: `Our clients used to question traditional SEO retainers. TangentCore solved their entity mapping in 48 hours and gave us undeniable revenue proof.`,
    author: 'David Chen',
    role: 'VP of Search & AEO',
    authorRole: 'VP of Search & AEO, Krypton Demand Labs',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=800',
  },
  {
    slug: 'healthcare-technology-platform',
    number: 'Agency Case Study 03',
    title: 'Healthcare Growth Consultancy: 214% Lift in Authoritative Client Citations',
    company: 'Northstar Studio (HealthTech Portfolio)',
    industry: 'Healthcare & Life Sciences',
    companySize: '18-Person Consultancy',
    projectDuration: '14 Weeks',
    featured: false,
    heroMetrics: [
      { label: 'Authoritative Citations', value: '+214%' },
      { label: 'E-E-A-T Trust Signals', value: '+152%' },
      { label: 'Clinical Visibility', value: '+81%' },
      { label: 'Qualified Leads', value: '+59%' },
    ],
    businessChallenge: `HealthTech buyers and clinical directors increasingly vet vendors inside AI assistants, yet Northstar’s healthcare clients lacked the E-E-A-T trust signals and structured schemas required for LLM citations.`,
    objectives: [
      'Position the consultancy as the go-to AI visibility partner for HealthTech',
      'Increase authoritative client citations in clinical & procurement queries',
      'Validate MedicalWebPage and Organization schemas across client domains',
      'Drive qualified enterprise healthcare leads from AI search answers',
    ],
    solutionDetails: `Northstar Studio used TangentCore’s E-E-A-T & Entity Trust Index to audit client authority gaps, standardize structured medical schemas, and monitor weekly citation improvements across ChatGPT and Claude.`,
    results: [
      { metric: '214%', description: 'Increase in AI citations across clinical search prompts' },
      { metric: '152%', description: 'Improvement in verified E-E-A-T trust signals' },
      { metric: '81%', description: 'Increase in overall HealthTech client visibility' },
      { metric: '59%', description: 'Increase in qualified commercial sales pipeline' },
    ],
    businessImpact: `Northstar Studio commanded higher consulting fees by delivering verifiable AI authority and measurable inbound lead growth for regulated healthcare brands.`,
    quote: `TangentCore gave our team complete visibility into how AI models cite client research—making every monthly review a win.`,
    author: 'Elena Rostova',
    role: 'Founder & Growth Director',
    authorRole: 'Founder & Growth Director, Northstar Studio',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
  },
  {
    slug: 'financial-services-organisation',
    number: 'Agency Case Study 04',
    title: 'FinTech Demand-Gen Agency: 198% Growth in Client AI Recommendations',
    company: 'Vanguard Growth Agency (FinTech Portfolio)',
    industry: 'Financial Services',
    companySize: '30-Person Agency',
    projectDuration: '11 Weeks',
    featured: false,
    heroMetrics: [
      { label: 'Client AI Mentions', value: '+198%' },
      { label: 'Citation Coverage', value: '+146%' },
      { label: 'Shortlist Freq', value: '+63%' },
      { label: 'Qualified Leads', value: '+52%' },
    ],
    businessChallenge: `Vanguard Growth Agency’s fintech clients struggled to convert paid search clicks while prospects increasingly asked AI assistants for trusted wealth, credit, and payments vendors.`,
    objectives: [
      'Win commercial fintech retainers by auditing AI recommendation gaps',
      'Increase client financial entity authority and compliance signal density',
      'Benchmark competitors across high-value commercial financial prompts',
      'Drive qualified inbound enterprise enquiries directly from AI citations',
    ],
    solutionDetails: `Vanguard Growth Agency deployed TangentCore across client domains to deliver competitor intelligence, structured schema optimization, and continuous 6-LLM citation tracking.`,
    results: [
      { metric: '198%', description: 'Increase in client AI mentions across financial prompts' },
      { metric: '146%', description: 'Growth in citation coverage across Perplexity and Gemini' },
      { metric: '63%', description: 'Increase in vendor shortlist recommendation frequency' },
      { metric: '52%', description: 'Increase in qualified inbound sales enquiries' },
    ],
    businessImpact: `Vanguard turned AI visibility into a flagship demand-generation service, helping clients capture top recommendations within 60 days.`,
    quote: `Our fintech clients captured prime recommendation spots in ChatGPT within 60 days—and expanded their monthly retainers with us.`,
    author: 'Robert Sterling',
    role: 'Managing Partner',
    authorRole: 'Managing Partner, Vanguard Growth Agency',
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=800',
  },
  {
    slug: 'education-technology-company',
    number: 'Agency Case Study 05',
    title: 'EdTech Lead Agency: 176% Growth in Client Citations & Pipeline',
    company: 'Aura Performance Group (EdTech Portfolio)',
    industry: 'Education Technology',
    companySize: '15-Person Agency',
    projectDuration: '9 Weeks',
    featured: false,
    heroMetrics: [
      { label: 'AI References', value: '+176%' },
      { label: 'Course Citations', value: '+104%' },
      { label: 'Organic Visibility', value: '+69%' },
      { label: 'Inbound Lead Signups', value: '+57%' },
    ],
    businessChallenge: `Aura Performance Group’s enterprise and EdTech clients published vast resource hubs that AI assistants rarely cited during corporate training and learning vendor evaluations.`,
    objectives: [
      'Demonstrate fast AI search wins during client onboarding sprints',
      'Increase client references across corporate learning & training prompts',
      'Structure Course and FAQ schemas for accurate LLM retrieval',
      'Convert conversational AI traffic into qualified demo & enrollment leads',
    ],
    solutionDetails: `Using TangentCore’s FAQ & Schema Studio and Prompt Discovery Engine, the agency restructured client knowledge bases and tracked weekly citation lift.`,
    results: [
      { metric: '176%', description: 'Increase in client AI references across LLMs' },
      { metric: '104%', description: 'Increase in structured course & program citations' },
      { metric: '69%', description: 'Growth in organic AI search visibility' },
      { metric: '57%', description: 'Increase in qualified inbound lead registrations' },
    ],
    businessImpact: `Aura Performance Group differentiated itself from generalist SEO shops and boosted average client lifetime value with measurable AI lead attribution.`,
    quote: `Our client’s catalog became the primary citation source in Perplexity, giving us an easy case study to win three more accounts.`,
    author: 'Sarah Jenkins',
    role: 'Head of Client Strategy',
    authorRole: 'Head of Client Strategy, Aura Performance Group',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800',
  },
  {
    slug: 'manufacturing-enterprise',
    number: 'Agency Case Study 06',
    title: 'Industrial Growth Agency: 189% Lift in Client Procurement Visibility',
    company: 'Ironbridge Digital (Manufacturing Portfolio)',
    industry: 'Manufacturing & Industrial',
    companySize: '20-Person Agency',
    projectDuration: '13 Weeks',
    featured: false,
    heroMetrics: [
      { label: 'Technical Visibility', value: '+189%' },
      { label: 'AI References', value: '+143%' },
      { label: 'Procurement Recs', value: '+84%' },
      { label: 'RFQ Enquiries', value: '+46%' },
    ],
    businessChallenge: `Ironbridge’s industrial and manufacturing clients had complex technical specs that AI systems couldn’t parse, costing them high-value procurement enquiries.`,
    objectives: [
      'Win industrial accounts using live technical schema gap audits',
      'Increase client citations in procurement and supplier prompts',
      'Standardize product knowledge graph parsing without heavy dev work',
      'Generate more qualified enterprise RFQ enquiries for clients',
    ],
    solutionDetails: `Ironbridge used TangentCore to convert technical product pages into AI-readable entities, deploy automated JSON-LD schemas, and deliver executive reports to manufacturing VPs.`,
    results: [
      { metric: '189%', description: 'Increase in client technical AI visibility' },
      { metric: '143%', description: 'Increase in AI supplier references' },
      { metric: '84%', description: 'Increase in supplier & procurement recommendations' },
      { metric: '46%', description: 'Increase in qualified enterprise RFQ enquiries' },
    ],
    businessImpact: `Ironbridge turned a traditionally slow sector into a fast-closing client pipeline backed by measurable RFQ lead growth.`,
    quote: `TangentCore enabled our agency to standardize technical schema data across manufacturing clients so ChatGPT recommends them to procurement buyers.`,
    author: 'Hans Weber',
    role: 'Director of Growth',
    authorRole: 'Director of Growth, Ironbridge Digital',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800',
  },
];
