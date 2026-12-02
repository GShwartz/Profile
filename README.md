
# Deployment 
**Clone the repository**:
   ```bash
        git clone https://github.com/GShwartz/Profile.git
        cd Profile
   ```

---
### Dockerfile
1. **Build & Run**
   ```bash
        docker build -t <your-app-name> .
        docker run -d -p <your-port>:8080 --restart unless-stopped <your-app-name>
   ```

2. **Access** 
    <br />
    Navigate to ```http://localhost:<your-port>``` in your browser. The container serves the built site with unprivileged nginx on port **8080**.

---
### Docker-Compose
* The site is published on host port **8080** by default. To use another port, set `HOST_PORT`. <br />
Example:
    ```bash
        HOST_PORT=9090 docker-compose up -d --build
    ```
    The site is then at ```http://localhost:9090```

1. **Build & Run**
    ```bash
        docker-compose up -d --build
    ```

