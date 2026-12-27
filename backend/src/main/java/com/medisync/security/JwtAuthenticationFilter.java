package com.medisync.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication
        .UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority
        .SimpleGrantedAuthority;
import org.springframework.security.core.context
        .SecurityContextHolder;
import org.springframework.security.web.authentication
        .WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.JwtException;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    private static final Set<String> ALLOWED_ROLES =
            Set.of("PATIENT", "DOCTOR", "SUPER_ADMIN");

    public JwtAuthenticationFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader =
                request.getHeader("Authorization");

        if (authHeader != null
                && authHeader.startsWith("Bearer ")
                && SecurityContextHolder.getContext()
                    .getAuthentication() == null) {

            String token = authHeader.substring(7);

            try {

                if (jwtUtil.validateToken(token)) {

                    Long userId =
                            jwtUtil.extractUserId(token);

                    String email =
                            jwtUtil.extractEmail(token);

                    String role =
                            jwtUtil.extractRole(token);

                    if (role != null
                            && ALLOWED_ROLES.contains(role)
                            && email != null) {

                        AuthenticatedUser principal =
                                new AuthenticatedUser(
                                        userId, email, role);

                        var authorities = List.of(
                                new SimpleGrantedAuthority(
                                        "ROLE_" + role));

                        var authentication =
                                new UsernamePasswordAuthenticationToken(
                                        principal,
                                        null,
                                        authorities);

                        authentication.setDetails(
                                new WebAuthenticationDetailsSource()
                                        .buildDetails(request));

                        SecurityContextHolder.getContext()
                                .setAuthentication(authentication);
                    }
                }

            } catch (JwtException | IllegalArgumentException ex) {

                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }
}