# EasyChat Platform Deployment Guide

This guide covers various deployment options for the EasyChat platform, from simple single-server deployments to scalable cloud architectures.

## Prerequisites

- Node.js 18+
- MongoDB database
- Required API keys (see README.md)
- Domain name (for production)
- SSL certificate (for production)

## Deployment Options

### 1. Vercel (Recommended for Getting Started)

Vercel provides the easiest deployment for Next.js applications.

#### Steps:

1. **Fork/Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/easychat-platform.git
   cd easychat-platform
   ```

2. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

3. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to your Vercel dashboard
   - Navigate to your project settings
   - Add all required environment variables from `.env.local`

5. **Set up Database**
   - Use MongoDB Atlas for managed database
   - Update `MONGODB_URI` in Vercel environment variables

#### Vercel Configuration (`vercel.json`):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "redirects": [
    {
      "source": "/api/(.*)",
      "destination": "/api/$1",
      "permanent": false
    }
  ]
}
```

### 2. Docker Deployment

Deploy using Docker for consistent environments across development and production.

#### Build and Run:
```bash
# Build the Docker image
docker build -t easychat-platform .

# Run the container
docker run -p 3000:3000 \
  -e MONGODB_URI="your-mongodb-uri" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e OPENAI_API_KEY="your-openai-key" \
  -e FIRECRAWL_API_KEY="your-firecrawl-key" \
  -e UPSTASH_VECTOR_REST_URL="your-upstash-url" \
  -e UPSTASH_VECTOR_REST_TOKEN="your-upstash-token" \
  easychat-platform
```

#### Docker Compose:
```yaml
version: '3.8'
services:
  easychat:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/easychat
      - NEXTAUTH_SECRET=your-secret
      - OPENAI_API_KEY=your-openai-key
      - FIRECRAWL_API_KEY=your-firecrawl-key
      - UPSTASH_VECTOR_REST_URL=your-upstash-url
      - UPSTASH_VECTOR_REST_TOKEN=your-upstash-token
    depends_on:
      - mongo
      - redis

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  mongo_data:
  redis_data:
```

### 3. AWS Deployment

Deploy on AWS using various services.

#### Option A: AWS App Runner
```bash
# Create apprunner.yaml
service:
  name: easychat-platform
  source:
    image_repository:
      image_identifier: your-ecr-repo/easychat-platform
      image_configuration:
        port: 3000
        runtime_environment_variables:
          NODE_ENV: production
          MONGODB_URI: your-mongodb-atlas-uri
          # Add other environment variables
  instance_configuration:
    cpu: 1 vCPU
    memory: 2 GB
```

#### Option B: ECS with Fargate
```bash
# Create task definition
{
  "family": "easychat-platform",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "taskRoleArn": "arn:aws:iam::account:role/ecsTaskRole",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "easychat-platform",
      "image": "your-ecr-repo/easychat-platform",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "MONGODB_URI",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:mongodb-uri"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/easychat-platform",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### 4. Google Cloud Platform

Deploy on GCP using Cloud Run.

#### Steps:
1. **Build and Push to Container Registry**
   ```bash
   gcloud builds submit --tag gcr.io/your-project/easychat-platform
   ```

2. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy easychat-platform \
     --image gcr.io/your-project/easychat-platform \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars NODE_ENV=production \
     --set-env-vars MONGODB_URI=your-mongodb-uri
   ```

### 5. DigitalOcean App Platform

Deploy using DigitalOcean's App Platform.

#### Configuration (`.do/app.yaml`):
```yaml
name: easychat-platform
services:
- name: web
  source_dir: /
  github:
    repo: your-username/easychat-platform
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
  - key: MONGODB_URI
    value: your-mongodb-uri
  - key: NEXTAUTH_SECRET
    value: your-secret
  http_port: 3000
```

### 6. Railway

Deploy using Railway for a simple deployment experience.

#### Steps:
1. **Connect Repository**
   - Go to Railway dashboard
   - Connect your GitHub repository

2. **Configure Environment Variables**
   - Add all required environment variables

3. **Deploy**
   - Railway will automatically build and deploy

## Production Considerations

### 1. Database Setup

#### MongoDB Atlas (Recommended)
- Create a MongoDB Atlas cluster
- Configure network access
- Create database user
- Get connection string

#### Self-hosted MongoDB
- Use replica sets for high availability
- Configure authentication
- Set up backups
- Monitor performance

### 2. Security

#### Environment Variables
- Never commit secrets to version control
- Use secret management services
- Rotate keys regularly

#### Network Security
- Configure firewalls
- Use HTTPS only
- Implement rate limiting
- Set up monitoring

### 3. Monitoring & Logging

#### Application Monitoring
```javascript
// Add to your Next.js app
import { Analytics } from '@vercel/analytics/react'

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Analytics />
    </>
  )
}
```

#### Error Tracking
```javascript
// Sentry integration
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN
})
```

### 4. Performance Optimization

#### CDN Configuration
- Use Vercel Edge Network
- Configure caching headers
- Optimize images

#### Database Optimization
- Index frequently queried fields
- Use connection pooling
- Monitor query performance

### 5. Backup Strategy

#### Database Backups
```bash
# MongoDB backup
mongodump --uri="your-mongodb-uri" --out=/backup/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR
mongodump --uri="$MONGODB_URI" --out=$BACKUP_DIR
aws s3 cp $BACKUP_DIR s3://your-backup-bucket/mongodb/$(date +%Y%m%d)/ --recursive
```

#### Application Backups
- Version control (Git)
- Environment configurations
- SSL certificates
- Application data

### 6. Scaling Considerations

#### Horizontal Scaling
- Load balancer configuration
- Session storage (Redis)
- Database sharding
- Microservices architecture

#### Auto-scaling
```yaml
# Kubernetes HPA example
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: easychat-platform-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: easychat-platform
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Health Checks

### Application Health Check
```javascript
// pages/api/health.js
export default function handler(req, res) {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version
  })
}
```

### Database Health Check
```javascript
// Check MongoDB connection
import { MongoClient } from 'mongodb'

export async function checkDatabaseHealth() {
  try {
    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    await client.db().admin().ping()
    await client.close()
    return true
  } catch (error) {
    console.error('Database health check failed:', error)
    return false
  }
}
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check environment variables
   - Verify all dependencies are installed
   - Review build logs

2. **Database Connection Issues**
   - Verify connection string
   - Check network access
   - Confirm credentials

3. **API Key Issues**
   - Verify all required API keys are set
   - Check API key permissions
   - Validate API key format

### Debugging Production Issues

```bash
# Check application logs
docker logs easychat-platform

# Monitor resource usage
docker stats easychat-platform

# Check network connectivity
docker exec -it easychat-platform sh
ping mongodb-server
```

## Support

For deployment issues:
- Check our [GitHub Issues](https://github.com/yourusername/easychat-platform/issues)
- Contact support@easychat.com
- Join our Discord community

## Updates

### Rolling Updates
1. Build new version
2. Test in staging
3. Deploy to production
4. Monitor for issues
5. Rollback if necessary

### Database Migrations
```javascript
// Database migration example
const migration = {
  version: '1.0.1',
  up: async (db) => {
    // Add new fields
    await db.collection('chatbots').updateMany(
      {},
      { $set: { newField: 'defaultValue' } }
    )
  },
  down: async (db) => {
    // Remove new fields
    await db.collection('chatbots').updateMany(
      {},
      { $unset: { newField: '' } }
    )
  }
}
``` 