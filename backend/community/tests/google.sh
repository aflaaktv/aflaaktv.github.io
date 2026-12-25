#!/bin/sh
# Gives the local sign-in service a stand-in for Google (its own keys, its own certificate), so that the button "Continue with Google" can be tested without Google. Only for the local copy.
set -e; D=${1:-/tmp/aflaak-google}; mkdir -p "$D"; cd "$D"
[ -f ca.pem ] || { openssl req -x509 -newkey rsa:2048 -nodes -days 30 -keyout ca.key -out ca.pem -subj "/CN=AFLAAK test" 2>/dev/null
  openssl req -newkey rsa:2048 -nodes -keyout tls.key -out tls.csr -subj "/CN=accounts.google.com" 2>/dev/null
  printf 'subjectAltName=DNS:accounts.google.com' > ext; openssl x509 -req -in tls.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 30 -extfile ext -out tls.pem 2>/dev/null; chmod 644 ca.pem; }
N=supabase_auth_aflaak; docker inspect $N --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -v '^$\|^GOTRUE_EXTERNAL_GOOGLE\|^SSL_CERT_FILE' > env
printf 'GOTRUE_EXTERNAL_GOOGLE_ENABLED=true\nGOTRUE_EXTERNAL_GOOGLE_CLIENT_ID=test-client.apps.googleusercontent.com\nGOTRUE_EXTERNAL_GOOGLE_SECRET=\nGOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI=http://127.0.0.1:54321/auth/v1/callback\nSSL_CERT_FILE=/ca.pem\n' >> env
I=$(docker inspect $N --format '{{.Config.Image}}'); GW=$(docker inspect $N --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}'); docker rm -f $N >/dev/null
docker run -d --name $N --network supabase_network_aflaak --network-alias auth --add-host accounts.google.com:$GW --env-file env -v "$D/ca.pem:/ca.pem:ro" "$I" auth >/dev/null
