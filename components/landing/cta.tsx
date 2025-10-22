import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

export function CTA() {
  return (
    <section className="py-20 bg-blue-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white">
          Ready to transform your business?
        </h2>
        <p className="mt-4 text-xl text-blue-100 max-w-3xl mx-auto">
          Join thousands of businesses using EasyChat to create intelligent, 
          transactional chatbots that drive results.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-4">
              Start Building Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button size="lg" variant="outline" className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-blue-600">
              Talk to Sales
            </Button>
          </Link>
        </div>

        <div className="mt-8 text-blue-100 text-sm">
          No credit card required • 14-day free trial • Cancel anytime
        </div>
      </div>
    </section>
  )
} 