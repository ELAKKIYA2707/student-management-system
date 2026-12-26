
package com.sms.studentmanagement.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secret;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate JWT with administrator token version
    public String generateToken(String email, long tokenVersion) {

        long expirationTime = 24 * 60 * 60 * 1000;

        return Jwts.builder()
                .subject(email)
                .claim("tokenVersion", tokenVersion)
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + expirationTime)
                )
                .signWith(getSigningKey())
                .compact();
    }

    // Extract email
    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    // Extract token version
    public long extractTokenVersion(String token) {
        Number version = extractAllClaims(token)
                .get("tokenVersion", Number.class);

        return version != null ? version.longValue() : -1;
    }

    // Validate email, expiry and token version
    public boolean isTokenValid(
            String token,
            String email,
            long currentTokenVersion) {

        String extractedEmail = extractEmail(token);

        long tokenVersion = extractTokenVersion(token);

        return extractedEmail.equals(email)
                && tokenVersion == currentTokenVersion
                && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractAllClaims(token)
                .getExpiration()
                .before(new Date());
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
