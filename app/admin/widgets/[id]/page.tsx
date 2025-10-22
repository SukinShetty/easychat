'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Copy, Check, Code, Eye } from 'lucide-react'
import Link from 'next/link'

interface Chatbot {
  id: string
  name: string
  clientName: string
  websiteUrl: string
  styling: {
    primaryColor: string
    position: string
    bubbleIcon: string
  }
}

export default function WidgetPage() {
  const params = useParams()
  const chatbotId = params.id as string
  
  const [chatbot, setChatbot] = useState<Chatbot | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChatbot()
  }, [chatbotId])

  const fetchChatbot = async () => {
    try {
      const res = await fetch(`/api/admin/chatbots/${chatbotId}`)
      const data = await res.json()
      setChatbot(data.chatbot)
    } catch (error) {
      console.error('Error fetching chatbot:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!chatbot) {
    return <div className="text-center py-12">Chatbot not found</div>
  }

  const scriptEmbed = `<!-- EasyChat Widget -->
<script>
  (function() {
    var script = document.createElement('script');
    script.src = '${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/api/widget/script.js';
    script.async = true;
    script.setAttribute('data-chatbot-id', '${chatbotId}');
    script.setAttribute('data-position', '${chatbot.styling.position}');
    script.setAttribute('data-primary-color', '${chatbot.styling.primaryColor}');
    script.setAttribute('data-bubble-icon', '${chatbot.styling.bubbleIcon}');
    document.head.appendChild(script);
  })();
</script>
<!-- End EasyChat Widget -->`

  const iframeEmbed = `<!-- EasyChat Widget Iframe -->
<iframe
  src="${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/widget/${chatbotId}"
  style="position: fixed; ${chatbot.styling.position.includes('bottom') ? 'bottom: 20px;' : 'top: 20px;'} ${chatbot.styling.position.includes('right') ? 'right: 20px;' : 'left: 20px;'} width: 400px; height: 600px; border: none; z-index: 9999;"
  allow="microphone; clipboard-write"
></iframe>
<!-- End EasyChat Widget Iframe -->`

  const bubbleOnlyEmbed = `<!-- EasyChat Bubble Only -->
<div id="easychat-bubble" style="position: fixed; ${chatbot.styling.position.includes('bottom') ? 'bottom: 20px;' : 'top: 20px;'} ${chatbot.styling.position.includes('right') ? 'right: 20px;' : 'left: 20px;'} width: 60px; height: 60px; background-color: ${chatbot.styling.primaryColor}; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 8px rgba(0,0,0,0.2); z-index: 9999;">
  <svg width="30" height="30" fill="white" viewBox="0 0 24 24">
    <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3 .97 4.29L1 23l6.71-1.97C9 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.41 0-2.73-.36-3.88-.99l-.28-.15-2.87.84.84-2.87-.15-.28C4.36 14.73 4 13.41 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z"/>
  </svg>
</div>
<script>
  document.getElementById('easychat-bubble').addEventListener('click', function() {
    window.open('${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/widget/${chatbotId}', 'easychat', 'width=400,height=600');
  });
</script>
<!-- End EasyChat Bubble Only -->`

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
          <CardTitle>Widget Installation</CardTitle>
          <CardDescription>
            Choose how to integrate {chatbot.name} into {chatbot.clientName}'s website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
            <AlertDescription>
              <strong>Installation Instructions:</strong> Copy one of the embed codes below and paste it into the HTML of your client's website, just before the closing &lt;/body&gt; tag.
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="script" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="script">Script Embed</TabsTrigger>
              <TabsTrigger value="iframe">Iframe Embed</TabsTrigger>
              <TabsTrigger value="bubble">Bubble Only</TabsTrigger>
            </TabsList>

            <TabsContent value="script" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Recommended: Script Embed</h3>
                <p className="text-sm text-gray-600 mb-4">
                  This method provides the best performance and user experience. The widget loads asynchronously and won't slow down the page.
                </p>
                <div className="relative">
                  <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{scriptEmbed}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(scriptEmbed, 'script')}
                  >
                    {copied === 'script' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="iframe" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Iframe Embed</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Use this method if you need more control over the widget's container or if script tags are not allowed.
                </p>
                <div className="relative">
                  <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{iframeEmbed}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(iframeEmbed, 'iframe')}
                  >
                    {copied === 'iframe' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="bubble" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Bubble Only</h3>
                <p className="text-sm text-gray-600 mb-4">
                  A lightweight option that only shows a chat bubble. Clicking opens the chat in a new window.
                </p>
                <div className="relative">
                  <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{bubbleOnlyEmbed}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(bubbleOnlyEmbed, 'bubble')}
                  >
                    {copied === 'bubble' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-8 pt-8 border-t">
            <h3 className="text-lg font-semibold mb-4">Test Your Widget</h3>
            <div className="flex gap-4">
              <Link href={`/widget/${chatbotId}`} target="_blank">
                <Button variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview Widget
                </Button>
              </Link>
              <Link href={`/api/widget/test?id=${chatbotId}`} target="_blank">
                <Button variant="outline">
                  <Code className="h-4 w-4 mr-2" />
                  Test Page
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}