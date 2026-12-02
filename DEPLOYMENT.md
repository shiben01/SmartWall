# Smart Wall Paint Visualizer - Deployment Guide

This guide provides step-by-step instructions for deploying the **Smart Wall Paint Visualizer** web application across modern cloud infrastructure: **AWS**, **Vercel**, and **Netlify**.

---

## 1. Environment Variables Configuration

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Backend HTTP listening port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@cluster0.mongodb.net/smartwall` |
| `JWT_SECRET` | Secret key used for signing JWT tokens | `smartwall-super-secure-production-secret-key-2025` |
| `JWT_EXPIRES_IN` | JWT token validity duration | `7d` |

---

## 2. Deploying to AWS

### Option A: AWS App Runner / ECS / Elastic Beanstalk (Containerized)
The repository includes a production multi-stage `Dockerfile` and `docker-compose.yml`.

1. **Build and test the Docker container locally:**
   ```bash
   docker build -t smartwall-visualizer .
   docker run -p 5000:5000 -e JWT_SECRET=your_jwt_secret smartwall-visualizer
   ```

2. **Push image to Amazon Elastic Container Registry (ECR):**
   ```bash
   aws ecr get-login-password --region <your-region> | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.<your-region>.amazonaws.com
   docker tag smartwall-visualizer:latest <aws_account_id>.dkr.ecr.<your-region>.amazonaws.com/smartwall-visualizer:latest
   docker push <aws_account_id>.dkr.ecr.<your-region>.amazonaws.com/smartwall-visualizer:latest
   ```

3. **Deploy with AWS App Runner:**
   - Go to AWS Console &rarr; **AWS App Runner** &rarr; **Create Service**.
   - Choose **Container registry** &rarr; **Amazon ECR**.
   - Select `smartwall-visualizer:latest`.
   - Set Port to `5000`.
   - Under Environment variables, add `MONGODB_URI` (AWS DocumentDB or MongoDB Atlas) and `JWT_SECRET`.
   - Click **Create & Deploy**.

### Option B: AWS EC2 (Ubuntu 22.04 / 24.04 LTS)
1. Launch an EC2 instance (t3.small or t3.medium).
2. SSH into the instance:
   ```bash
   sudo apt update && sudo apt install -y nodejs npm git
   git clone <your-repository-url>
   cd SmartWall
   npm run build
   cd backend && npm install --production
   sudo npm install -g pm2
   pm2 start src/server.js --name smartwall
   pm2 startup
   pm2 save
   ```
3. Setup Nginx reverse proxy to forward port 80/443 to `http://localhost:5000`.

---

## 3. Deploying to Vercel

The included `vercel.json` configures Vercel to build the Angular frontend into static assets while routing API requests to the Express serverless functions.

1. Install the Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Link and deploy the project:
   ```bash
   vercel
   ```
3. Configure Environment Variables in Vercel Dashboard:
   - `MONGODB_URI`: Your MongoDB Atlas URI.
   - `JWT_SECRET`: Secure random string.
4. Deploy to production:
   ```bash
   vercel --prod
   ```

---

## 4. Deploying to Netlify

For Netlify, the Angular frontend is published from `frontend/dist/frontend/browser` with redirect rules configured in `netlify.toml`.

1. Push your repository to GitHub / GitLab / Bitbucket.
2. In Netlify Dashboard, select **Add new site** &rarr; **Import an existing project**.
3. Settings:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist/frontend/browser`
4. Update `netlify.toml` with your deployed backend API URL (e.g. on AWS or Render).
5. Deploy site.

---

## 5. Local Zero-Config Startup

The backend includes a zero-latency embedded in-memory MongoDB compatibility engine. If you do not have MongoDB running locally, the server starts instantly with zero dependencies and auto-seeds:
- 30 curated paint colors across 8 shade families
- 5 SVG wall texture patterns (brick, shiplap, geometric, plaster, floral)
- Admin account: `admin@smartwall.com` / `Admin@123`
- Demo user: `demo@smartwall.com` / `Demo@123`

To launch:
```bash
npm start
```
Open [http://localhost:5000](http://localhost:5000) in your browser.
