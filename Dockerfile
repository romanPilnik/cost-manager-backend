# Use official Node.js 20 LTS image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose service ports
EXPOSE 3001 3002 3003 3004

# Default command
CMD ["node", "services/logs-service/index.js"]
