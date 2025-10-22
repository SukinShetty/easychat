const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'CEO, TechStart Inc',
    avatar: '/avatars/sarah.jpg',
    content: 'EasyChat transformed our customer support. We went from 12-hour response times to instant, intelligent responses. Our customer satisfaction increased by 40%.'
  },
  {
    name: 'Michael Rodriguez',
    role: 'Marketing Director, HealthPlus',
    avatar: '/avatars/michael.jpg',
    content: 'The booking integration is incredible. Our appointment bookings increased by 300% after implementing EasyChat. It handles everything automatically.'
  },
  {
    name: 'Lisa Thompson',
    role: 'Owner, Wellness Studio',
    avatar: '/avatars/lisa.jpg',
    content: 'I love how easy it was to set up. Within an hour, I had a chatbot that could book classes and process payments. The ROI was immediate.'
  },
  {
    name: 'David Park',
    role: 'CTO, FinanceFlow',
    avatar: '/avatars/david.jpg',
    content: 'The security features and compliance options made it perfect for our financial services. Plus, the API integration was seamless.'
  },
  {
    name: 'Emma Wilson',
    role: 'E-commerce Manager, StyleHub',
    avatar: '/avatars/emma.jpg',
    content: 'Our conversion rate improved by 25% after adding EasyChat. Customers love getting instant product recommendations and support.'
  },
  {
    name: 'James Foster',
    role: 'Agency Owner, Digital Solutions',
    avatar: '/avatars/james.jpg',
    content: 'I use EasyChat to build chatbots for my clients. The white-label features and customization options are exactly what I needed.'
  }
]

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Loved by businesses worldwide
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Join thousands of businesses that have transformed their customer experience 
            with EasyChat's AI-powered chatbots.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full mr-4"></div>
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
              <p className="text-gray-700 italic">"{testimonial.content}"</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-16 bg-blue-50 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600">1000+</div>
              <div className="text-gray-600">Active Businesses</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">50M+</div>
              <div className="text-gray-600">Messages Processed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">4.9/5</div>
              <div className="text-gray-600">Customer Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
} 