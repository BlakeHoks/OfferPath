#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${1:?Usage: $0 <domain> <email>}"
EMAIL="${2:?Usage: $0 <domain> <email>}"

echo "=== OfferPath VPS Setup ==="
echo "Domain: $DOMAIN"
echo "Email:  $EMAIL"

# ── System updates ────────────────────────────────────────────
apt-get update && apt-get upgrade -y

# ── Swap (safety net for 1-2 GB VPS) ─────────────────────────
if [ ! -f /swapfile ]; then
  fallocate -l 1G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "Swap 1G created"
fi

# ── Docker ────────────────────────────────────────────────────
if ! command -v docker &>/dev/null; then
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
  echo "Docker installed"
fi

# ── Firewall ──────────────────────────────────────────────────
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
echo "Firewall configured (22, 80, 443)"

# ── Certbot ───────────────────────────────────────────────────
apt-get install -y certbot
certbot certonly --standalone -d "$DOMAIN" --email "$EMAIL" --agree-tos --non-interactive
echo "SSL certificate obtained"

# ── Auto-renewal cron ─────────────────────────────────────────
cat > /etc/cron.d/certbot-renew << CRON
0 3 * * * root certbot renew --quiet --pre-hook "docker compose -f /opt/offerpath/docker-compose.prod.yml stop web" --post-hook "docker compose -f /opt/offerpath/docker-compose.prod.yml start web"
CRON
echo "Certbot auto-renewal configured"

# ── Clone repo ────────────────────────────────────────────────
if [ ! -d /opt/offerpath ]; then
  read -rp "GitHub repo URL (e.g. https://github.com/user/offerpath.git): " REPO_URL
  git clone "$REPO_URL" /opt/offerpath
fi

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Next steps:"
echo "  1. Create /opt/offerpath/.env.prod (see .env.prod.example)"
echo "  2. cd /opt/offerpath"
echo "  3. docker compose -f docker-compose.prod.yml build"
echo "  4. docker compose -f docker-compose.prod.yml run --rm api npx prisma migrate deploy"
echo "  5. docker compose -f docker-compose.prod.yml up -d"
