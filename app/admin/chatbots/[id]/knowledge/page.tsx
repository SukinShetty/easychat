'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Upload, FileText, Globe, Trash2, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'

interface KnowledgeFile {
  id: string
  name: string
  type: 'pdf' | 'txt' | 'csv' | 'json' | 'url'
  size?: number
  status: 'uploading' | 'processing' | 'indexed' | 'failed'
  uploadedAt: string
  documentCount?: number
}

export default function KnowledgeBasePage() {
  const params = useParams()
  const router = useRouter()
  const chatbotId = params.id as string
  
  const [files, setFiles] = useState<KnowledgeFile[]>([])
  const [uploadingFiles, setUploadingFiles] = useState(false)
  const [webUrl, setWebUrl] = useState('')
  const [crawling, setCrawling] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchKnowledgeBase()
  }, [chatbotId])

  const fetchKnowledgeBase = async () => {
    try {
      const res = await fetch(`/api/admin/chatbots/${chatbotId}/knowledge`)
      const data = await res.json()
      setFiles(data.files || [])
    } catch (error) {
      console.error('Error fetching knowledge base:', error)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    setError('')
    setSuccess('')
    setUploadingFiles(true)

    const formData = new FormData()
    Array.from(selectedFiles).forEach(file => {
      formData.append('files', file)
    })

    try {
      const res = await fetch(`/api/admin/chatbots/${chatbotId}/knowledge/upload`, {
        method: 'POST',
        body: formData
      })

      if (!res.ok) throw new Error('Upload failed')
      
      setSuccess('Files uploaded successfully and are being processed')
      fetchKnowledgeBase()
    } catch (error) {
      setError('Failed to upload files. Please try again.')
    } finally {
      setUploadingFiles(false)
    }
  }

  const handleWebCrawl = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!webUrl) return

    setError('')
    setSuccess('')
    setCrawling(true)

    try {
      const res = await fetch(`/api/admin/chatbots/${chatbotId}/knowledge/crawl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webUrl })
      })

      if (!res.ok) throw new Error('Crawl failed')
      
      setSuccess('Website content is being crawled and indexed')
      setWebUrl('')
      fetchKnowledgeBase()
    } catch (error) {
      setError('Failed to crawl website. Please check the URL.')
    } finally {
      setCrawling(false)
    }
  }

  const deleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return

    try {
      await fetch(`/api/admin/chatbots/${chatbotId}/knowledge/${fileId}`, {
        method: 'DELETE'
      })
      fetchKnowledgeBase()
    } catch (error) {
      console.error('Error deleting file:', error)
    }
  }

  const finishSetup = () => {
    router.push(`/admin/widgets/${chatbotId}`)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/admin" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Knowledge Base Setup</CardTitle>
          <CardDescription>
            Upload documents and web content for your chatbot to learn from
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="upload" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">File Upload</TabsTrigger>
              <TabsTrigger value="web">Web Crawl</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <span className="text-primary hover:underline">Click to upload</span>
                  <span className="text-gray-600"> or drag and drop</span>
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  multiple
                  accept=".pdf,.txt,.csv,.json,.doc,.docx"
                  onChange={handleFileUpload}
                  disabled={uploadingFiles}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Supported: PDF, TXT, CSV, JSON, DOC, DOCX (Max 10MB each)
                </p>
              </div>
            </TabsContent>

            <TabsContent value="web" className="space-y-4">
              <form onSubmit={handleWebCrawl} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="webUrl">Website URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="webUrl"
                      type="url"
                      placeholder="https://example.com"
                      value={webUrl}
                      onChange={(e) => setWebUrl(e.target.value)}
                      disabled={crawling}
                      className="flex-1"
                    />
                    <Button type="submit" disabled={crawling || !webUrl}>
                      {crawling ? 'Crawling...' : 'Crawl Website'}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-500">
                    We'll crawl the main page and relevant subpages
                  </p>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          {(error || success) && (
            <Alert variant={error ? 'destructive' : 'default'} className="mt-6">
              <AlertDescription>{error || success}</AlertDescription>
            </Alert>
          )}

          {files.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Uploaded Content</h3>
              <div className="space-y-2">
                {files.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {file.type === 'url' ? (
                        <Globe className="h-5 w-5 text-gray-500" />
                      ) : (
                        <FileText className="h-5 w-5 text-gray-500" />
                      )}
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-500">
                          {file.documentCount ? `${file.documentCount} documents • ` : ''}
                          {new Date(file.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {file.status === 'indexed' ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : file.status === 'failed' ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteFile(file.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end mt-8">
            <Button 
              onClick={finishSetup} 
              disabled={files.length === 0}
              size="lg"
            >
              Continue to Widget Setup
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}