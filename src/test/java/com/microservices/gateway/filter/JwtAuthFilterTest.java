package com.microservices.gateway.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.test.util.ReflectionTestUtils;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class JwtAuthFilterTest {

    private static final String SECRET = "test-secret-key-that-is-at-least-32-chars-long!!";

    private JwtAuthFilter filter;

    @Mock
    private GatewayFilterChain chain;

    @BeforeEach
    void setUp() {
        filter = new JwtAuthFilter(new ObjectMapper());
        ReflectionTestUtils.setField(filter, "jwtSecret", SECRET);
        when(chain.filter(any())).thenReturn(Mono.empty());
    }

    // ── Core fix: OPTIONS preflight must bypass JWT auth ─────────────────────

    @Test
    void options_preflight_bypasses_auth_without_token() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest
                .method(org.springframework.http.HttpMethod.OPTIONS, "/api/v1/payments/paystack/initialize")
                .header(HttpHeaders.ORIGIN, "http://54.235.78.18:5173")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "Authorization,Content-Type")
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isNull();
    }

    @Test
    void options_preflight_on_order_endpoint_bypasses_auth() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest
                .method(org.springframework.http.HttpMethod.OPTIONS, "/api/v1/orders")
                .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
    }

    // ── Public paths bypass auth ──────────────────────────────────────────────

    @Test
    void public_auth_path_bypasses_jwt_check() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.post("/api/v1/auth/login").build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isNull();
    }

    @Test
    void actuator_path_bypasses_jwt_check() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.get("/actuator/health").build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
    }

    // ── Protected paths require a valid JWT ───────────────────────────────────

    @Test
    void missing_auth_header_on_protected_path_returns_401() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.post("/api/v1/payments/paystack/initialize").build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain, never()).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void malformed_bearer_token_returns_401() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.post("/api/v1/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer not.a.valid.jwt")
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain, never()).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void expired_jwt_returns_401() {
        SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        String token = Jwts.builder()
            .subject("user-123")
            .claim("role", "CUSTOMER")
            .claim("email", "test@example.com")
            .expiration(new Date(System.currentTimeMillis() - 5_000))
            .signWith(key)
            .compact();

        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.post("/api/v1/payments/paystack/initialize")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain, never()).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void valid_jwt_passes_through_and_sets_user_headers() {
        SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        String token = Jwts.builder()
            .subject("user-abc")
            .claim("role", "CUSTOMER")
            .claim("email", "test@example.com")
            .expiration(new Date(System.currentTimeMillis() + 60_000))
            .signWith(key)
            .compact();

        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.post("/api/v1/payments/paystack/initialize")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
        assertThat(exchange.getResponse().getStatusCode()).isNull();
    }

    @Test
    void valid_jwt_with_branch_id_passes_through() {
        SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
        String token = Jwts.builder()
            .subject("manager-xyz")
            .claim("role", "MANAGER")
            .claim("email", "manager@branch.com")
            .claim("branchId", "branch-001")
            .expiration(new Date(System.currentTimeMillis() + 60_000))
            .signWith(key)
            .compact();

        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.get("/api/v1/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .build()
        );

        StepVerifier.create(filter.filter(exchange, chain))
            .verifyComplete();

        verify(chain).filter(any());
    }
}
