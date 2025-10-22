# EasyChat Admin Workflow Guide

## Overview

EasyChat has been transformed from a self-service platform to an **admin-only white-label chatbot service**. As the admin, you create and manage customized chatbot widgets for your clients' websites.

## Key Changes from Self-Service Model

1. **No User Registration**: Clients contact you directly for chatbot requests
2. **Admin-Only Access**: Only you can create and manage chatbots
3. **White-Label Service**: Chatbots are branded for each client
4. **Chroma Integration**: Replaced Upstash with open-source Chroma for embeddings
5. **Widget-Based Deployment**: Clients embed chatbots via simple script tags

## Getting Started

### 1. Initial Setup

```bash
# Install dependencies
npm install

# Start Chroma vector database (using Docker)
docker run -p 8000:8000 chromadb/chroma

# Or install locally
pip install chromadb

# Create admin user in MongoDB
npm run create-admin
# Or manually insert in MongoDB:
{
  "email": "admin@easychat.com",
  "password": "$2a$10$...", // bcrypt hash
  "role": "admin",
  "name": "Admin User"
}

# Configure environment variables
cp environment-setup.md .env.local
# Edit .env.local with your credentials

# Start the application
npm run dev
```

### 2. Admin Login

Navigate to `/admin/login` and use your admin credentials.

## Admin Workflow

### Step 1: Create a New Chatbot

1. Click "New Chatbot" from the dashboard
2. Fill in the basic information:
   - **Chatbot Name**: e.g., "Acme Support Bot"
   - **Client Name**: e.g., "Acme Corporation"
   - **Website URL**: Client's website
   - **Description**: Brief purpose description

3. Configure the chatbot:
   - **Template**: Choose from pre-built templates
     - Customer Support
     - Sales Assistant
     - Booking Agent
     - FAQ Bot
     - Custom
   - **AI Model**: Select GPT-4, GPT-3.5, Claude, etc.
   - **Temperature**: Adjust creativity level (0-1)
   - **System Prompt**: Custom instructions for the AI
   - **Messages**: Welcome and fallback messages

4. Customize styling:
   - **Primary Color**: Match client's brand
   - **Position**: Widget placement on page
   - **Icon**: Chat bubble appearance

### Step 2: Upload Knowledge Base

After creating the chatbot, you'll be redirected to the knowledge base upload page.

#### File Upload
- Supported formats: PDF, TXT, CSV, JSON, DOC, DOCX
- Max file size: 10MB each
- Multiple files can be uploaded at once

#### Web Crawl
- Enter the client's website URL
- System will crawl and index relevant pages
- Great for FAQ pages, documentation sites

### Step 3: Generate Widget Code

Once the knowledge base is uploaded:

1. You'll be redirected to the widget generation page
2. Choose from three embed options:

#### Script Embed (Recommended)
```html
<!-- EasyChat Widget -->
<script>
  (function() {
    var script = document.createElement('script');
    script.src = 'https://your-domain.com/api/widget/script.js';
    script.async = true;
    script.setAttribute('data-chatbot-id', 'bot-id-here');
    script.setAttribute('data-position', 'bottom-right');
    script.setAttribute('data-primary-color', '#0066CC');
    document.head.appendChild(script);
  })();
</script>
```

#### Iframe Embed
```html
<iframe
  src="https://your-domain.com/widget/bot-id-here"
  style="position: fixed; bottom: 20px; right: 20px; 
         width: 400px; height: 600px; border: none;"
></iframe>
```

#### Bubble Only
Lightweight option that opens chat in a new window.

### Step 4: Client Integration

1. Send the embed code to your client
2. They paste it before the closing `</body>` tag
3. The chatbot appears on their website immediately

## Managing Chatbots

### View Analytics
- Total messages
- Active conversations
- Popular questions
- Response accuracy

### Update Knowledge Base
1. Navigate to the chatbot in the dashboard
2. Click "Knowledge Base"
3. Add new files or URLs
4. Remove outdated content

### Modify Configuration
1. Click "Edit" on any chatbot
2. Update settings, styling, or prompts
3. Changes reflect immediately

### Delete Chatbot
1. Click the trash icon
2. Confirm deletion
3. Widget stops working on client site

## Advanced Features

### Custom Tools Integration
Chatbots can integrate with:
- Booking systems
- Payment processing (Stripe)
- CRM systems
- Email/SMS notifications

### Multi-Language Support
Configure chatbots to respond in multiple languages based on user input.

### Real-Time Enhancement
Agno integration provides:
- Advanced reasoning
- Multi-step workflows
- Tool orchestration
- Memory/context retention

## Pricing Model Suggestion

### One-Time Setup: $99
- Initial chatbot creation
- Knowledge base setup
- Custom styling
- Widget integration support

### Monthly Maintenance: $29/bot
- Hosting and infrastructure
- Unlimited messages
- Knowledge base updates
- Analytics dashboard
- Technical support

### Add-On Services
- Custom tool integration: $199
- Advanced AI features: $49/month
- Priority support: $99/month
- White-label branding removal: $199

## Security & Isolation

Each chatbot is isolated:
- Unique namespace for vector storage
- Separate knowledge bases
- Client-specific analytics
- No cross-contamination of data

## Troubleshooting

### Widget Not Appearing
1. Check if chatbot status is "active"
2. Verify the embed code is correct
3. Check browser console for errors
4. Ensure CORS is properly configured

### Slow Responses
1. Check Chroma database performance
2. Verify API rate limits
3. Optimize knowledge base size
4. Consider upgrading AI model

### Knowledge Base Issues
1. Ensure files are properly formatted
2. Check file size limits
3. Verify Firecrawl API key is valid
4. Monitor indexing status

## Support

For technical issues:
- Check logs in `/logs` directory
- Monitor API endpoints
- Review Chroma vector database status
- Check MongoDB connections

## Next Steps

1. Set up production environment
2. Configure domain and SSL
3. Set up monitoring (e.g., Sentry)
4. Create backup procedures
5. Develop client onboarding materials

---

Remember: This is now YOUR service. You control all aspects of the chatbots and can customize the platform further based on client needs.