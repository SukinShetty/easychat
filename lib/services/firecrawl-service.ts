import FirecrawlApp from '@mendable/firecrawl-js'

export interface CrawlResult {
  documents: CrawlDocument[]
  metadata: {
    totalPages: number
    crawlTime: number
    baseUrl: string
  }
}

export interface CrawlDocument {
  title: string
  content: string
  url: string
  metadata: {
    description?: string
    keywords?: string[]
    language?: string
    statusCode: number
    contentType: string
  }
}

export class FirecrawlService {
  private static firecrawl: FirecrawlApp

  static initialize() {
    if (!process.env.FIRECRAWL_API_KEY) {
      throw new Error('FIRECRAWL_API_KEY is not configured')
    }
    
    this.firecrawl = new FirecrawlApp({
      apiKey: process.env.FIRECRAWL_API_KEY
    })
  }

  static async crawlWebsite(url: string, options: CrawlOptions = {}): Promise<CrawlResult> {
    if (!this.firecrawl) {
      this.initialize()
    }

    const startTime = Date.now()
    
    try {
      const crawlParams = {
        url,
        limit: options.limit || 50,
        scrapeOptions: {
          formats: ['markdown', 'html'],
          includeTags: ['title', 'meta', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'li', 'div', 'span'],
          excludeTags: ['script', 'style', 'nav', 'footer', 'header', 'aside'],
          onlyMainContent: true,
          removeBase64Images: true,
          ...options.scrapeOptions
        },
        crawlerOptions: {
          includes: options.includes || [],
          excludes: options.excludes || [
            '**/admin/**',
            '**/login/**',
            '**/signup/**',
            '**/cart/**',
            '**/checkout/**',
            '**/*.pdf',
            '**/*.jpg',
            '**/*.png',
            '**/*.gif',
            '**/*.svg'
          ],
          generateImgAltText: true,
          returnOnlyUrls: false,
          maxDepth: options.maxDepth || 3,
          ...options.crawlerOptions
        }
      }

      const result = await this.firecrawl.crawlUrl(crawlParams)
      
      if (!result.success) {
        throw new Error(`Crawl failed: ${result.error}`)
      }

      const documents: CrawlDocument[] = result.data.map((page: any) => ({
        title: page.metadata?.title || this.extractTitleFromContent(page.markdown) || 'Untitled',
        content: this.cleanContent(page.markdown || page.html || ''),
        url: page.metadata?.sourceURL || page.url,
        metadata: {
          description: page.metadata?.description,
          keywords: page.metadata?.keywords?.split(',').map((k: string) => k.trim()) || [],
          language: page.metadata?.language || 'en',
          statusCode: page.metadata?.statusCode || 200,
          contentType: page.metadata?.contentType || 'text/html'
        }
      }))

      const crawlTime = Date.now() - startTime

      return {
        documents: documents.filter(doc => doc.content.length > 100), // Filter out very short pages
        metadata: {
          totalPages: documents.length,
          crawlTime,
          baseUrl: url
        }
      }
    } catch (error) {
      console.error('Firecrawl error:', error)
      throw new Error(`Failed to crawl website: ${error.message}`)
    }
  }

  static async scrapeUrl(url: string, options: ScrapeOptions = {}): Promise<CrawlDocument> {
    if (!this.firecrawl) {
      this.initialize()
    }

    try {
      const result = await this.firecrawl.scrapeUrl(url, {
        formats: ['markdown', 'html'],
        includeTags: ['title', 'meta', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'li', 'div', 'span'],
        excludeTags: ['script', 'style', 'nav', 'footer', 'header', 'aside'],
        onlyMainContent: true,
        removeBase64Images: true,
        ...options
      })

      if (!result.success) {
        throw new Error(`Scrape failed: ${result.error}`)
      }

      const page = result.data

      return {
        title: page.metadata?.title || this.extractTitleFromContent(page.markdown) || 'Untitled',
        content: this.cleanContent(page.markdown || page.html || ''),
        url: page.metadata?.sourceURL || url,
        metadata: {
          description: page.metadata?.description,
          keywords: page.metadata?.keywords?.split(',').map((k: string) => k.trim()) || [],
          language: page.metadata?.language || 'en',
          statusCode: page.metadata?.statusCode || 200,
          contentType: page.metadata?.contentType || 'text/html'
        }
      }
    } catch (error) {
      console.error('Firecrawl scrape error:', error)
      throw new Error(`Failed to scrape URL: ${error.message}`)
    }
  }

  private static extractTitleFromContent(content: string): string | null {
    // Extract title from markdown or HTML content
    const titleMatch = content.match(/^#\s+(.+)$/m) || content.match(/<h1[^>]*>([^<]+)<\/h1>/i)
    return titleMatch ? titleMatch[1].trim() : null
  }

  private static cleanContent(content: string): string {
    // Clean up the content by removing excessive whitespace and formatting
    return content
      .replace(/\n{3,}/g, '\n\n') // Replace 3+ newlines with 2
      .replace(/\s{2,}/g, ' ') // Replace multiple spaces with single space
      .replace(/\t/g, ' ') // Replace tabs with spaces
      .trim()
  }

  static async validateUrl(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, { method: 'HEAD' })
      return response.ok
    } catch {
      return false
    }
  }

  static async getUrlInfo(url: string): Promise<UrlInfo> {
    try {
      const response = await fetch(url, { method: 'HEAD' })
      
      return {
        url,
        accessible: response.ok,
        statusCode: response.status,
        contentType: response.headers.get('content-type') || 'unknown',
        contentLength: parseInt(response.headers.get('content-length') || '0'),
        lastModified: response.headers.get('last-modified') || undefined
      }
    } catch (error) {
      return {
        url,
        accessible: false,
        statusCode: 0,
        contentType: 'unknown',
        contentLength: 0,
        error: error.message
      }
    }
  }

  static estimateCrawlTime(url: string, limit: number = 50): number {
    // Estimate crawl time based on limit (very rough estimate)
    const baseTime = 30 // seconds
    const timePerPage = 2 // seconds
    return baseTime + (limit * timePerPage)
  }

  static getDefaultExcludes(): string[] {
    return [
      '**/admin/**',
      '**/login/**',
      '**/signup/**',
      '**/cart/**',
      '**/checkout/**',
      '**/account/**',
      '**/profile/**',
      '**/dashboard/**',
      '**/*.pdf',
      '**/*.doc',
      '**/*.docx',
      '**/*.xls',
      '**/*.xlsx',
      '**/*.ppt',
      '**/*.pptx',
      '**/*.zip',
      '**/*.rar',
      '**/*.jpg',
      '**/*.jpeg',
      '**/*.png',
      '**/*.gif',
      '**/*.svg',
      '**/*.webp',
      '**/*.mp4',
      '**/*.avi',
      '**/*.mov',
      '**/*.mp3',
      '**/*.wav'
    ]
  }
}

export interface CrawlOptions {
  limit?: number
  maxDepth?: number
  includes?: string[]
  excludes?: string[]
  scrapeOptions?: any
  crawlerOptions?: any
}

export interface ScrapeOptions {
  formats?: string[]
  includeTags?: string[]
  excludeTags?: string[]
  onlyMainContent?: boolean
  removeBase64Images?: boolean
}

export interface UrlInfo {
  url: string
  accessible: boolean
  statusCode: number
  contentType: string
  contentLength: number
  lastModified?: string
  error?: string
} 