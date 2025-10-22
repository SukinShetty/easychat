import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Perfect for trying out EasyChat',
    features: [
      '1 chatbot',
      '1,000 messages/month',
      'Basic analytics',
      'Community support',
      'Standard templates'
    ],
    buttonText: 'Get Started Free',
    href: '/auth/signup',
    popular: false
  },
  {
    name: 'Basic',
    price: '$29',
    period: '/month',
    description: 'Great for small businesses',
    features: [
      '5 chatbots',
      '10,000 messages/month',
      'Advanced analytics',
      'Email support',
      'All templates',
      'Booking integration',
      'Basic payment processing'
    ],
    buttonText: 'Start Basic Plan',
    href: '/auth/signup?plan=basic',
    popular: false
  },
  {
    name: 'Pro',
    price: '$99',
    period: '/month',
    description: 'Perfect for growing businesses',
    features: [
      '25 chatbots',
      '100,000 messages/month',
      'Advanced analytics & insights',
      'Priority support',
      'Custom integrations',
      'Advanced booking features',
      'Full payment processing',
      'Lead generation tools',
      'Custom branding'
    ],
    buttonText: 'Start Pro Plan',
    href: '/auth/signup?plan=pro',
    popular: true
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    features: [
      'Unlimited chatbots',
      'Unlimited messages',
      'Custom analytics',
      'Dedicated support',
      'Custom development',
      'SLA guarantees',
      'Advanced security',
      'Multi-region deployment',
      'White-label options'
    ],
    buttonText: 'Contact Sales',
    href: '/contact',
    popular: false
  }
]

export function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that's right for your business. All plans include our core features 
            with no hidden fees.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => (
            <div 
              key={index} 
              className={`bg-white rounded-lg shadow-lg p-8 relative ${plan.popular ? 'ring-2 ring-blue-600' : ''}`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
              )}
              
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <p className="mt-2 text-gray-600">{plan.description}</p>
              </div>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center">
                    <Check className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link href={plan.href}>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.buttonText}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Additional info */}
        <div className="mt-16 text-center">
          <p className="text-gray-600">
            All plans include a 14-day free trial. No credit card required. 
            Cancel anytime.
          </p>
          <div className="mt-4 flex justify-center space-x-6 text-sm text-gray-500">
            <span>✓ 99.9% uptime SLA</span>
            <span>✓ SOC 2 compliant</span>
            <span>✓ GDPR compliant</span>
          </div>
        </div>
      </div>
    </section>
  )
} 