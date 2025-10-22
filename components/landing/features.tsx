import { 
  MessageSquare, 
  Calendar, 
  CreditCard, 
  Users, 
  BarChart3, 
  Zap,
  Shield,
  Puzzle
} from 'lucide-react'

const features = [
  {
    icon: MessageSquare,
    title: 'AI-Powered Conversations',
    description: 'Advanced RAG-powered chatbots that understand context and provide accurate responses based on your content.'
  },
  {
    icon: Calendar,
    title: 'Appointment Booking',
    description: 'Integrated scheduling system with calendar sync, availability checking, and automated confirmations.'
  },
  {
    icon: CreditCard,
    title: 'Payment Processing',
    description: 'Secure Stripe integration for processing payments, subscriptions, and handling refunds directly in chat.'
  },
  {
    icon: Users,
    title: 'Lead Generation',
    description: 'Automatic lead capture and qualification with CRM integration and intelligent scoring.'
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Comprehensive reporting with conversation insights, conversion tracking, and performance metrics.'
  },
  {
    icon: Zap,
    title: 'Multi-LLM Support',
    description: 'Choose from OpenAI, Anthropic, or Groq models with automatic fallbacks and cost optimization.'
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'SOC 2 compliant with encryption at rest, GDPR compliance, and advanced access controls.'
  },
  {
    icon: Puzzle,
    title: 'Easy Integration',
    description: 'RESTful APIs, webhooks, and OpenAI-compatible endpoints for seamless third-party integrations.'
  }
]

export function Features() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Everything you need to build amazing chatbots
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            From conversational AI to transactional capabilities, our platform provides 
            all the tools you need to create and monetize chatbots.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <feature.icon className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Feature spotlight */}
        <div className="mt-20 bg-gray-50 rounded-2xl p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Built on Proven Technology
              </h3>
              <p className="text-gray-600 mb-6">
                EasyChat is built on the Firestarter framework, a battle-tested foundation 
                used by thousands of developers. We've added transactional capabilities 
                and enterprise features to create the ultimate chatbot platform.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  Vector database for semantic search
                </li>
                <li className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  Multi-tenant architecture
                </li>
                <li className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  Real-time streaming responses
                </li>
                <li className="flex items-center text-gray-600">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  Horizontal scaling ready
                </li>
              </ul>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-sm text-gray-500 mb-2">curl -X POST</div>
              <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm">
                {`{
  "model": "easychat-website",
  "messages": [{
    "role": "user",
    "content": "Book me a meeting"
  }],
  "stream": true
}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
} 