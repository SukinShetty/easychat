'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Upload, 
  File, 
  Trash2, 
  Download, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Loader2,
  X
} from 'lucide-react'

interface Document {
  id: string
  filename: string
  size: number
  type: string
  chunks: number
  uploadedAt: string
}

interface KnowledgeBaseProps {
  chatbotId: string
  onUploadComplete?: () => void
}

export function KnowledgeBase({ chatbotId, onUploadComplete }: KnowledgeBaseProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
  const [dragActive, setDragActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})

  const fetchKnowledgeBase = useCallback(async () => {
    try {
      const response = await fetch(`/api/chatbots/${chatbotId}/upload`)
      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents)
        setStats({
          totalDocuments: data.totalDocuments,
          totalSize: data.documents.reduce((sum: number, doc: Document) => sum + doc.size, 0),
          totalChunks: data.documents.reduce((sum: number, doc: Document) => sum + doc.chunks, 0)
        })
      }
    } catch (error) {
      console.error('Error fetching knowledge base:', error)
    } finally {
      setLoading(false)
    }
  }, [chatbotId])

  useEffect(() => {
    fetchKnowledgeBase()
  }, [fetchKnowledgeBase])

  const handleUpload = async (files: FileList) => {
    if (!files || files.length === 0) return

    setIsUploading(true)
    const formData = new FormData()
    
    Array.from(files).forEach(file => {
      formData.append('files', file)
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
    })

    try {
      const response = await fetch(`/api/chatbots/${chatbotId}/upload`, {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        // Simulate progress for UI feedback
        for (const file of Array.from(files)) {
          for (let i = 0; i <= 100; i += 10) {
            await new Promise(resolve => setTimeout(resolve, 50))
            setUploadProgress(prev => ({ ...prev, [file.name]: i }))
          }
        }

        await fetchKnowledgeBase()
        onUploadComplete?.()
        
        // Clear progress after successful upload
        setTimeout(() => {
          setUploadProgress({})
        }, 1000)
      } else {
        console.error('Upload failed:', result.error)
        alert(`Upload failed: ${result.error}`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    try {
      const response = await fetch(`/api/chatbots/${chatbotId}/upload?documentId=${documentId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchKnowledgeBase()
        onUploadComplete?.()
      } else {
        alert('Failed to delete document')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete document')
    }
  }

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to delete ALL documents? This action cannot be undone.')) return

    try {
      const response = await fetch(`/api/chatbots/${chatbotId}/upload`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchKnowledgeBase()
        onUploadComplete?.()
      } else {
        alert('Failed to clear knowledge base')
      }
    } catch (error) {
      console.error('Clear error:', error)
      alert('Failed to clear knowledge base')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄'
    if (type.includes('word') || type.includes('document')) return '📝'
    if (type.includes('text')) return '📃'
    if (type.includes('json')) return '🔧'
    return '📁'
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files)
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Documents</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDocuments || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <Upload className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Size</p>
              <p className="text-2xl font-bold text-gray-900">{formatFileSize(stats.totalSize || 0)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Text Chunks</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalChunks || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload className="mx-auto h-12 w-12 text-gray-400" />
        <div className="mt-4">
          <label htmlFor="file-upload" className="cursor-pointer">
            <span className="mt-2 block text-sm font-medium text-gray-900">
              {dragActive ? 'Drop files here' : 'Upload knowledge base documents'}
            </span>
            <span className="mt-1 block text-sm text-gray-600">
              PDF, DOCX, TXT, MD, JSON files up to 10MB each
            </span>
          </label>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            className="sr-only"
            multiple
            accept=".pdf,.docx,.doc,.txt,.md,.json"
            onChange={(e) => e.target.files && handleUpload(e.target.files)}
            disabled={isUploading}
          />
        </div>
        <div className="mt-4">
          <Button
            onClick={() => document.getElementById('file-upload')?.click()}
            disabled={isUploading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Choose Files
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="space-y-2">
          {Object.entries(uploadProgress).map(([filename, progress]) => (
            <div key={filename} className="bg-white p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{filename}</span>
                <span className="text-sm text-gray-500">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Documents List */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Uploaded Documents</h3>
          {documents.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          )}
        </div>
        
        {documents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No documents uploaded</h3>
            <p className="mt-1 text-sm text-gray-500">
              Upload your knowledge base documents to train your chatbot
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {documents.map((doc) => (
              <div key={doc.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getFileIcon(doc.type)}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{doc.filename}</p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(doc.size)} • {doc.chunks} chunks • 
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Knowledge Base Tips</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Upload comprehensive documents that cover all topics your chatbot should know about</li>
                <li>Ensure documents are well-structured with clear headings and sections</li>
                <li>The chatbot will only answer questions based on the uploaded content</li>
                <li>Larger files are automatically split into smaller chunks for better search</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}