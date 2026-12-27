
package com.medisync.security;

import com.medisync.entity.User;
import com.medisync.enums.Role;
import com.medisync.enums.DoctorStatus;
import com.medisync.repository.UserRepository;
import com.medisync.repository.PatientRepository;
import com.medisync.repository.DoctorRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authorizationHeader =
                request.getHeader("Authorization");

        if (authorizationHeader == null ||
                !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7);

        if (SecurityContextHolder.getContext()
                .getAuthentication() == null &&
                jwtUtil.validateToken(token)) {

            Long userId = jwtUtil.extractUserId(token);
            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);

            Optional<User> optionalUser =
                    userRepository.findByIdAndActiveTrue(userId);

            if (optionalUser.isPresent()) {

                User user = optionalUser.get();

                boolean validAccount =
                        user.getEmail().equalsIgnoreCase(email)
                        && user.getRole().name().equals(role)
                        && isAccountValid(user);

                if (validAccount) {

                    AuthenticatedUser authenticatedUser =
                            new AuthenticatedUser(
                                    user.getId(),
                                    user.getEmail(),
                                    user.getRole().name()
                            );

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    authenticatedUser,
                                    null,
                                    List.of(
                                            new SimpleGrantedAuthority(
                                                    "ROLE_" +
                                                    user.getRole().name()
                                            )
                                    )
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                }
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean isAccountValid(User user) {

        if (!user.isActive()) {
            return false;
        }

        if (user.getRole() == Role.DOCTOR) {

            return doctorRepository
                    .findByUser_Id(user.getId())
                    .map(doctor ->
                            doctor.getStatus() == DoctorStatus.ACTIVE
                    )
                    .orElse(false);
        }

        if (user.getRole() == Role.PATIENT) {

            return patientRepository.existsByUser_Id(
                    user.getId()
            );
        }

        return user.getRole() == Role.SUPER_ADMIN;
    }
}
