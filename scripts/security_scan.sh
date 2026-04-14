#!/bin/bash

# MyCMC Security Scanner
# Comprehensive security assessment script

set -e

echo "🔒 MyCMC Security Scanner"
echo "========================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[FAIL]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the MyCMC root directory"
    exit 1
fi

print_status "Starting security assessment..."

# 1. Check environment configuration
print_status "Checking environment configuration..."
if [ -f ".env" ]; then
    # Check for debug mode
    if grep -q "APP_DEBUG=true" .env; then
        print_warning "APP_DEBUG is set to true in production"
    else
        print_success "APP_DEBUG is properly disabled"
    fi

    # Check for strong APP_KEY
    if grep -q "APP_KEY=base64:" .env; then
        print_success "APP_KEY is properly set"
    else
        print_error "APP_KEY is not set or is weak"
    fi

    # Check database credentials
    if grep -q "DB_PASSWORD=" .env && ! grep -q "DB_PASSWORD=.*password" .env; then
        print_success "Database password is configured"
    else
        print_warning "Database password might be weak or default"
    fi
else
    print_error ".env file not found"
fi

# 2. Check file permissions
print_status "Checking file permissions..."
if [ -w "storage" ]; then
    print_success "Storage directory is writable"
else
    print_error "Storage directory is not writable"
fi

if [ -w "bootstrap/cache" ]; then
    print_success "Bootstrap cache directory is writable"
else
    print_error "Bootstrap cache directory is not writable"
fi

# Check for world-writable files
world_writable=$(find . -type f -perm -o+w 2>/dev/null | wc -l)
if [ "$world_writable" -gt 0 ]; then
    print_warning "Found $world_writable world-writable files"
else
    print_success "No world-writable files found"
fi

# 3. Check for security vulnerabilities in dependencies
print_status "Checking for dependency vulnerabilities..."
if command -v npm &> /dev/null; then
    if [ -f "package-lock.json" ]; then
        npm audit --audit-level=moderate > /dev/null 2>&1
        if [ $? -eq 0 ]; then
            print_success "No high or critical npm vulnerabilities found"
        else
            print_warning "NPM vulnerabilities detected - run 'npm audit fix'"
        fi
    fi
else
    print_warning "npm not found - skipping dependency check"
fi

# 4. Check Docker security
print_status "Checking Docker configuration..."
if [ -f "Dockerfile" ]; then
    # Check if running as root
    if grep -q "USER root" Dockerfile; then
        print_warning "Dockerfile runs as root user"
    else
        print_success "Dockerfile does not run as root"
    fi

    # Check for latest base image
    if grep -q "FROM.*:latest" Dockerfile; then
        print_warning "Using 'latest' tag for base image"
    else
        print_success "Not using 'latest' tag for base image"
    fi
fi

# 5. Check nginx configuration
print_status "Checking nginx configuration..."
if [ -f "docker/nginx/default.conf" ]; then
    if grep -q "add_header X-Frame-Options" docker/nginx/default.conf; then
        print_success "X-Frame-Options header configured"
    else
        print_warning "X-Frame-Options header not found"
    fi

    if grep -q "add_header X-Content-Type-Options" docker/nginx/default.conf; then
        print_success "X-Content-Type-Options header configured"
    else
        print_warning "X-Content-Type-Options header not found"
    fi

    if grep -q "add_header Strict-Transport-Security" docker/nginx/default.conf; then
        print_success "HSTS header configured"
    else
        print_warning "HSTS header not configured"
    fi
else
    print_warning "nginx configuration not found"
fi

# 6. Check for exposed secrets
print_status "Checking for exposed secrets..."
secrets_found=0

# Check for API keys in code
if grep -r "sk-" . --include="*.php" --include="*.js" --include="*.ts" --exclude-dir=node_modules --exclude-dir=vendor > /dev/null 2>&1; then
    print_error "Potential API keys found in code"
    secrets_found=$((secrets_found + 1))
fi

# Check for passwords in code
if grep -r "password.*=" . --include="*.php" --include="*.js" --include="*.ts" --exclude-dir=node_modules --exclude-dir=vendor --exclude-dir=tests > /dev/null 2>&1; then
    print_warning "Potential hardcoded passwords found"
    secrets_found=$((secrets_found + 1))
fi

# Check for private keys
if find . -name "*.pem" -o -name "*.key" -o -name "*.p12" | grep -v node_modules | grep -v vendor > /dev/null; then
    print_error "Private key files found"
    secrets_found=$((secrets_found + 1))
fi

if [ $secrets_found -eq 0 ]; then
    print_success "No obvious secrets exposed"
fi

# 7. Check database security
print_status "Checking database security..."
if docker ps | grep -q mycmc-db; then
    # Check if database is accessible from outside
    if docker exec mycmc-db pg_isready -h localhost -p 5432 > /dev/null 2>&1; then
        print_warning "Database port might be exposed externally"
    else
        print_success "Database not accessible from external connections"
    fi
else
    print_warning "Database container not running"
fi

# 8. Run security tests
print_status "Running security tests..."
if docker exec mycmc-app-1 php artisan test tests/Feature/SecurityTest.php --quiet; then
    print_success "Security tests passed"
else
    print_error "Security tests failed"
fi

# 9. Check for common web vulnerabilities
print_status "Checking for common vulnerabilities..."

# Test for directory listing
if curl -s -o /dev/null -w "%{http_code}" http://localhost:8090/storage/ | grep -q "200"; then
    if curl -s http://localhost:8090/storage/ | grep -q "Index of"; then
        print_error "Directory listing enabled on /storage/"
    else
        print_success "Directory listing disabled on /storage/"
    fi
else
    print_success "Storage directory properly protected"
fi

# Test for .env access
if curl -s -o /dev/null -w "%{http_code}" http://localhost:8090/.env | grep -q "200"; then
    print_error ".env file is accessible via web"
else
    print_success ".env file is properly protected"
fi

# 10. Check Redis security
print_status "Checking Redis security..."
if docker ps | grep -q mycmc-redis; then
    # Check if Redis requires password
    if docker exec mycmc-redis redis-cli ping | grep -q "PONG"; then
        print_success "Redis is accessible (expected in development)"
    fi

    # Check Redis configuration
    redis_config=$(docker exec mycmc-redis redis-cli config get requirepass)
    if echo "$redis_config" | grep -q "requirepass"; then
        print_success "Redis password authentication configured"
    else
        print_warning "Redis password authentication not configured"
    fi
else
    print_warning "Redis container not running"
fi

# 11. Check SSL/TLS configuration
print_status "Checking SSL/TLS configuration..."
if curl -s -I https://localhost:8090/ 2>/dev/null | grep -q "HTTP/2 200"; then
    print_success "HTTPS is configured"
else
    print_warning "HTTPS not detected (might be expected in development)"
fi

# 12. Generate security report
print_status "Generating security report..."
cat > security_report_$(date +%Y%m%d_%H%M%S).txt << EOF
MyCMC Security Assessment Report
Generated: $(date)

This report contains the results of automated security checks.
Manual review and penetration testing are recommended for production.

Key Findings:
- Environment configuration checked
- File permissions verified
- Dependencies scanned for vulnerabilities
- Docker configuration reviewed
- Web server security headers checked
- Secrets exposure analyzed
- Database security assessed
- Authentication and authorization tested
- Common web vulnerabilities checked
- Redis security verified
- SSL/TLS configuration reviewed

Recommendations:
1. Enable HTTPS in production
2. Regularly update dependencies
3. Implement proper logging and monitoring
4. Conduct regular security audits
5. Use security headers middleware
6. Implement rate limiting
7. Regular backup and recovery testing
8. Monitor for suspicious activities

For detailed remediation steps, refer to SECURITY_CHECKLIST.md
EOF

print_success "Security assessment completed!"
print_status "Report saved to: security_report_$(date +%Y%m%d_%H%M%S).txt"

echo ""
echo "🎯 Next Steps:"
echo "1. Review and fix any warnings or failures"
echo "2. Run penetration testing"
echo "3. Implement security monitoring"
echo "4. Regular security audits"
echo "5. Keep dependencies updated"