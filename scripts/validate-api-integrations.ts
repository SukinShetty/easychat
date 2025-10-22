#!/usr/bin/env ts-node

interface ValidationResult {
  service: string
  status: 'success' | 'error' | 'warning'
  message: string
}

class APIValidator {
  private results: ValidationResult[] = []

  // Validate environment variables
  validateEnvironment(): ValidationResult[] {
    const required = [
      'MONGODB_URI',
      'NEXTAUTH_SECRET',
      'JWT_SECRET'
    ]

    const optional = [
      'OPENAI_API_KEY',
      'ANTHROPIC_API_KEY', 
      'GROQ_API_KEY',
      'FIRECRAWL_API_KEY',
      'UPSTASH_VECTOR_REST_URL',
      'UPSTASH_REDIS_REST_URL',
      'STRIPE_SECRET_KEY'
    ]

    // Check required variables
    for (const env of required) {
      if (!process.env[env]) {
        this.results.push({
          service: 'Environment',
          status: 'error',
          message: `Missing required environment variable: ${env}`
        })
      } else {
        this.results.push({
          service: 'Environment',
          status: 'success',
          message: `${env} is configured`
        })
      }
    }

    // Check optional variables
    let hasAIProvider = false
    for (const env of ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GROQ_API_KEY']) {
      if (process.env[env]) {
        hasAIProvider = true
        this.results.push({
          service: 'AI Provider',
          status: 'success',
          message: `${env} is configured`
        })
      }
    }

    if (!hasAIProvider) {
      this.results.push({
        service: 'AI Provider',
        status: 'warning',
        message: 'No AI provider API keys found. Please configure at least one: OPENAI_API_KEY, ANTHROPIC_API_KEY, or GROQ_API_KEY'
      })
    }

    return this.results
  }

  // Validate MongoDB connection
  async validateMongoDB(): Promise<ValidationResult> {
    try {
      // Dynamic import to avoid issues if MongoDB isn't configured
      const { MongoClient } = await import('mongodb')
      
      if (!process.env.MONGODB_URI) {
        return {
          service: 'MongoDB',
          status: 'error',
          message: 'MONGODB_URI not configured'
        }
      }

      const client = new MongoClient(process.env.MONGODB_URI)
      await client.connect()
      await client.db().admin().ping()
      await client.close()

      return {
        service: 'MongoDB',
        status: 'success',
        message: 'MongoDB connection successful'
      }
    } catch (error) {
      return {
        service: 'MongoDB',
        status: 'error',
        message: `MongoDB connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }
  }

  // Validate AI services
  async validateAIServices(): Promise<ValidationResult[]> {
    const results: ValidationResult[] = []

    // Test OpenAI
    if (process.env.OPENAI_API_KEY) {
      try {
        const { OpenAI } = await import('openai')
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        await openai.models.list()
        results.push({
          service: 'OpenAI',
          status: 'success',
          message: 'OpenAI API connection successful'
        })
      } catch (error) {
        results.push({
          service: 'OpenAI',
          status: 'error',
          message: `OpenAI API validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        })
      }
    }

    // Test Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        const Anthropic = await import('@anthropic-ai/sdk')
        const anthropic = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY })
        // Simple validation - just check if we can create the client
        results.push({
          service: 'Anthropic',
          status: 'success',
          message: 'Anthropic client initialized successfully'
        })
      } catch (error) {
        results.push({
          service: 'Anthropic',
          status: 'error',
          message: `Anthropic validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        })
      }
    }

    // Test Firecrawl
    if (process.env.FIRECRAWL_API_KEY) {
      try {
        const FirecrawlApp = await import('@mendable/firecrawl-js')
        const firecrawl = new FirecrawlApp.default({ apiKey: process.env.FIRECRAWL_API_KEY })
        results.push({
          service: 'Firecrawl',
          status: 'success',
          message: 'Firecrawl client initialized successfully'
        })
      } catch (error) {
        results.push({
          service: 'Firecrawl',
          status: 'error',
          message: `Firecrawl validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        })
      }
    }

    return results
  }

  // Print validation results
  printResults(results: ValidationResult[]) {
    console.log('\n🔍 API Integration Validation Results\n')
    console.log('=' .repeat(50))

    const grouped = results.reduce((acc, result) => {
      if (!acc[result.service]) acc[result.service] = []
      acc[result.service].push(result)
      return acc
    }, {} as Record<string, ValidationResult[]>)

    for (const [service, serviceResults] of Object.entries(grouped)) {
      console.log(`\n📋 ${service}:`)
      
      for (const result of serviceResults) {
        const icon = result.status === 'success' ? '✅' : result.status === 'warning' ? '⚠️' : '❌'
        console.log(`  ${icon} ${result.message}`)
      }
    }

    // Summary
    const totalResults = results.length
    const successCount = results.filter(r => r.status === 'success').length
    const errorCount = results.filter(r => r.status === 'error').length
    const warningCount = results.filter(r => r.status === 'warning').length

    console.log('\n' + '=' .repeat(50))
    console.log('📊 Summary:')
    console.log(`  ✅ Success: ${successCount}`)
    console.log(`  ⚠️  Warnings: ${warningCount}`)
    console.log(`  ❌ Errors: ${errorCount}`)
    console.log(`  📈 Total: ${totalResults}`)

    if (errorCount > 0) {
      console.log('\n🚨 Please fix the errors above before proceeding.')
      process.exit(1)
    } else if (warningCount > 0) {
      console.log('\n⚠️  Some optional services are not configured. The platform will work with limited functionality.')
    } else {
      console.log('\n🎉 All validations passed! Your EasyChat platform is ready to go!')
    }
  }

  // Run all validations
  async runAll() {
    console.log('🚀 Starting API Integration Validation...')
    
    // Environment validation
    const envResults = this.validateEnvironment()
    
    // MongoDB validation
    const mongoResult = await this.validateMongoDB()
    
    // AI services validation
    const aiResults = await this.validateAIServices()
    
    // Combine all results
    const allResults = [...envResults, mongoResult, ...aiResults]
    
    // Print results
    this.printResults(allResults)
  }
}

// Run validation if called directly
if (require.main === module) {
  const validator = new APIValidator()
  validator.runAll().catch(console.error)
}

export default APIValidator 