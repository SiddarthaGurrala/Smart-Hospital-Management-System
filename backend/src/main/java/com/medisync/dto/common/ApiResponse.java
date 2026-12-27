package com.medisync.dto.common;

import java.util.Map;

public record ApiResponse<T>(
        boolean success,
        String message,
        T data,
        Map<String, String> errors
) {

    public static <T> ApiResponse<T> success(
            String message, T data) {

        return new ApiResponse<>(
                true, message, data, null);
    }

    public static <T> ApiResponse<T> error(
            String message) {

        return new ApiResponse<>(
                false, message, null, Map.of());
    }

    public static <T> ApiResponse<T> error(
            String message,
            Map<String, String> errors) {

        return new ApiResponse<>(
                false, message, null, errors);
    }
}