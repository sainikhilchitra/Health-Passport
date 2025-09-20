# Stage 1: Build React frontend
FROM node:20 AS frontend-build

# Set working directory
WORKDIR /app

# Copy frontend source code
COPY frontend/package*.json ./ 
COPY frontend/ ./

# Install frontend dependencies
RUN npm install

# Build the frontend
RUN npm run build

# Stage 2: Build backend with frontend included
FROM node:20

# Set working directory
WORKDIR /app

# Copy backend package files and install dependencies
COPY backend/package*.json ./
RUN npm install

# Copy backend source code
COPY backend/ ./

# Copy built frontend from previous stage into backend's public folder
COPY --from=frontend-build /app/build ./public

# Expose the port your backend runs on
EXPOSE 5000

# Start the backend server
CMD ["node", "index.js"]
