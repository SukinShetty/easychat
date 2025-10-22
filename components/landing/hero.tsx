import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight">
            Build & Sell
            <span className="text-blue-600 block">AI-Powered Chatbots</span>
          </h1>
          
          <p className="mt-6 text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto">
            Create intelligent chatbots with transactional capabilities. 
            Book appointments, process payments, generate leads, and more.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="text-lg px-8 py-4">
                Start Building Free
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                See Features
              </Button>
            </Link>
          </div>

          <div className="mt-12">
            <p className="text-sm text-gray-500 mb-6">Trusted by 1000+ businesses worldwide</p>
            <div className="flex justify-center items-center space-x-8 opacity-60">
              {/* Logo placeholders */}
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>

        {/* Hero Image/Demo */}
        <div className="mt-16 lg:mt-20">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-4xl mx-auto">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              </div>
              <div className="space-y-4">
                <div className="bg-blue-500 text-white p-3 rounded-lg max-w-xs">
                  Hi! I can help you book an appointment, answer questions, or process payments. What would you like to do?
                </div>
                <div className="bg-gray-200 text-gray-800 p-3 rounded-lg max-w-xs ml-auto">
                  I'd like to book a consultation
                </div>
                <div className="bg-blue-500 text-white p-3 rounded-lg max-w-xs">
                  Great! I have availability tomorrow at 2 PM or Thursday at 10 AM. Which works better for you?
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
} 